import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Package,
    ShoppingCart,
    History,
    Search,
    Plus,
    Minus,
    Check,
    ArrowLeft,
    RefreshCw,
    DollarSign,
    Calendar,
    CreditCard,
    Smartphone,
    Wallet,
    Banknote,
    Tag,
    AlertCircle,
    ChevronRight,
} from 'lucide-react';
import api from '../../../lib/api';
import type { Product } from '../../../types/product.types';
import type { Sale, CreateSaleData, PaymentMethod } from '../../../types/sale.types';
import DashboardLayout from '../../../components/dashboard/layout/DashboardLayout';
import LoadingScreen from '../../../components/ui/LoadingScreen';
import { useNotificationStore } from '../../../store/notificationStore';

const PAYMENT_METHODS = [
    { id: 'CASH', label: 'Cash', icon: Banknote, color: 'emerald' },
    { id: 'MOBILE_MONEY', label: 'Mobile Money', icon: Smartphone, color: 'indigo' },
    { id: 'LIPA_NUMBER', label: 'Lipa Number', icon: Smartphone, color: 'blue' },
    { id: 'CARD', label: 'Card', icon: CreditCard, color: 'blue' },
    { id: 'BANK_TRANSFER', label: 'Bank', icon: Wallet, color: 'violet' },
    { id: 'CREDIT', label: 'Credit', icon: Tag, color: 'amber' },
] as const;

const ManageSales: React.FC = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialTab = (searchParams.get('tab') as 'record' | 'history') || 'record';
    const [loading, setLoading] = useState(true);
    const [sales, setSales] = useState<Sale[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [activeTab, setActiveTab] = useState<'record' | 'history'>(initialTab);

    // Form state
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [discount, setDiscount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
    const [paymentNumber, setPaymentNumber] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [formLoading, setFormLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(false);

    const showToast = useNotificationStore(state => state.showToast);

    // Track if we've already shown toast for this sale submission
    const lastSaleIdRef = useRef<string | null>(null);
    const isSubmittingRef = useRef<boolean>(false);

    // Sync activeTab with URL
    useEffect(() => {
        setSearchParams({ tab: activeTab }, { replace: true });
    }, [activeTab, setSearchParams]);

    // Note: WebSocket connection is handled globally by DashboardLayout
    // No need to connect/disconnect here

    // Handle WebSocket events
    useEffect(() => {
        if (!shopId) return;

        const handleShopEvent = (event: CustomEvent) => {
            const data = event.detail;

            console.log('Received shop event:', data);

            // Update sales list based on event type
            if (data.type === 'SALE_CONFIRMED' && data.sale_id) {
                setSales(prev => prev.map(s =>
                    s.id === data.sale_id
                        ? { ...s, status: 'COMPLETED', payment_status: 'COMPLETED' }
                        : s
                ));
            } else if (data.type === 'SALE_CREATED' && data.sale_id) {
                // Only add to list if this isn't our own submission
                if (lastSaleIdRef.current !== data.sale_id) {
                    fetchData(); // Refresh to get the new sale
                }
            }
        };

        window.addEventListener('shop-event', handleShopEvent as EventListener);

        return () => {
            window.removeEventListener('shop-event', handleShopEvent as EventListener);
        };
    }, [shopId]);

    useEffect(() => {
        fetchData();
    }, [shopId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [salesRes, productsRes] = await Promise.all([
                api.get(`/api/shop/sales_ledger/${shopId}/`),
                api.get(`/api/shop/product/all/${shopId}/`)
            ]);

            // Sort sales by most recent first
            const sortedSales = (salesRes.data || []).sort((a: Sale, b: Sale) =>
                new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            );

            setSales(sortedSales);
            setProducts(productsRes.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
            showToast('Failed to load data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleRecordSale = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct || isSubmittingRef.current) return;

        try {
            isSubmittingRef.current = true;
            setFormLoading(true);

            const totalAmount = (Number(selectedProduct.price) * quantity) - discount;
            const costAmount = Number(selectedProduct.cost_price) * quantity;
            const isCash = paymentMethod === 'CASH';

            const saleData: CreateSaleData = {
                product: selectedProduct.id,
                quantity,
                total_amount: totalAmount,
                cost_amount: costAmount,
                discount,
                payment_method: paymentMethod,
                payment_number: isCash ? undefined : paymentNumber,
                payment_status: isCash ? 'COMPLETED' : 'PENDING',
                status: isCash ? 'COMPLETED' : 'PENDING'
            };

            const response = await api.post(`/api/shop/sales_ledger/${shopId}/`, saleData);

            // Store the sale ID to prevent duplicate notifications
            lastSaleIdRef.current = response.data.id;

            // Add to sales list immediately
            setSales([response.data, ...sales]);

            // Success state
            setSuccessMessage(true);
            setTimeout(() => setSuccessMessage(false), 3000);

            // IMPORTANT: Only show toast for non-cash sales
            // Cash sales complete immediately, no need for notification
            // The WebSocket will handle notifications from server for other users
            if (!isCash) {
                showToast('Sale pending manager confirmation', 'info');
            } else {
                showToast('Sale completed successfully', 'success');
            }

            // Reset form
            setSelectedProduct(null);
            setQuantity(1);
            setDiscount(0);
            setPaymentNumber('');
            setProductSearch('');
            setPaymentMethod('CASH');

        } catch (error: any) {
            console.error('Error recording sale:', error);
            showToast(
                error.response?.data?.message || 'Failed to record sale',
                'error'
            );
        } finally {
            setFormLoading(false);
            // Clear the submission flag after a short delay
            setTimeout(() => {
                isSubmittingRef.current = false;
                lastSaleIdRef.current = null;
            }, 2000);
        }
    };

    const filteredProducts = useMemo(() => {
        if (!productSearch.trim()) return products;
        const search = productSearch.toLowerCase();
        return products.filter(p =>
            p.name.toLowerCase().includes(search) ||
            p.sku?.toLowerCase().includes(search)
        );
    }, [products, productSearch]);

    const totalValue = useMemo(() => {
        return selectedProduct
            ? (Number(selectedProduct.price) * quantity) - discount
            : 0;
    }, [selectedProduct, quantity, discount]);

    if (loading) return <LoadingScreen />;

    return (
        <DashboardLayout>
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-4 mb-2">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
                            Sales Management
                        </h1>
                        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">
                            Record and track transactions
                        </p>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-3 mb-8">
                <button
                    onClick={() => setActiveTab('record')}
                    className={`flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider transition-all ${activeTab === 'record'
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                        : 'bg-white dark:bg-gray-900 text-gray-600 border border-gray-200 dark:border-gray-800 hover:bg-gray-50'
                        }`}
                >
                    <ShoppingCart className="w-5 h-5" />
                    Record Sale
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider transition-all ${activeTab === 'history'
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                        : 'bg-white dark:bg-gray-900 text-gray-600 border border-gray-200 dark:border-gray-800 hover:bg-gray-50'
                        }`}
                >
                    <History className="w-5 h-5" />
                    Sales History
                </button>
            </div>

            {/* Content */}
            <div className="relative">
                <AnimatePresence mode="wait">
                    {activeTab === 'record' && (
                        <motion.div
                            key="record"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                        >
                            {/* Form Column */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Product Selection */}
                                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[2.5rem] p-8 shadow-sm">
                                    <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight mb-6">
                                        Select Product
                                    </h3>

                                    <div className="relative mb-6">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            value={productSearch}
                                            onChange={(e) => setProductSearch(e.target.value)}
                                            placeholder="Search products..."
                                            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl text-sm font-medium outline-none"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                                        {filteredProducts.map((product) => (
                                            <button
                                                key={product.id}
                                                onClick={() => setSelectedProduct(product)}
                                                className={`p-5 rounded-2xl border-2 text-left transition-all ${selectedProduct?.id === product.id
                                                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                                                    : 'border-gray-200 dark:border-gray-800 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shrink-0">
                                                        <Package className="w-6 h-6 text-white" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-black text-gray-900 dark:text-white uppercase tracking-tight truncate">
                                                            {product.name}
                                                        </p>
                                                        <p className="text-sm font-bold text-indigo-600 mt-1">
                                                            {Number(product.price).toLocaleString()} TSH
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            Stock: {product.stock}
                                                        </p>
                                                    </div>
                                                    {selectedProduct?.id === product.id && (
                                                        <Check className="w-5 h-5 text-indigo-600 shrink-0" />
                                                    )}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Quantity and Discount */}
                                {selectedProduct && (
                                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[2.5rem] p-8 shadow-sm">
                                        <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight mb-6">
                                            Sale Details
                                        </h3>

                                        <div className="grid grid-cols-2 gap-6">
                                            {/* Quantity */}
                                            <div>
                                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                                                    Quantity
                                                </label>
                                                <div className="flex items-center gap-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                        className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-colors"
                                                    >
                                                        <Minus className="w-5 h-5" />
                                                    </button>
                                                    <input
                                                        type="number"
                                                        value={quantity}
                                                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                                        className="flex-1 text-center text-2xl font-black bg-gray-50 dark:bg-gray-800 rounded-xl py-3 outline-none"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setQuantity(quantity + 1)}
                                                        className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-colors"
                                                    >
                                                        <Plus className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Discount */}
                                            <div>
                                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                                                    Discount (TSH)
                                                </label>
                                                <input
                                                    type="number"
                                                    value={discount}
                                                    onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                                                    className="w-full text-center text-2xl font-black bg-gray-50 dark:bg-gray-800 rounded-xl py-3 outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Payment Method */}
                                {selectedProduct && (
                                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[2.5rem] p-8 shadow-sm">
                                        <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight mb-6">
                                            Payment Method
                                        </h3>

                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                                            {PAYMENT_METHODS.map((method) => {
                                                const Icon = method.icon;
                                                return (
                                                    <button
                                                        key={method.id}
                                                        type="button"
                                                        onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                                                        className={`p-4 rounded-2xl border-2 transition-all ${paymentMethod === method.id
                                                            ? `border-${method.color}-600 text-${method.color}-600 bg-${method.color}-50 dark:bg-${method.color}-900/20`
                                                            : 'border-gray-200 text-gray-600 dark:border-gray-800 hover:border-gray-300'
                                                            }`}
                                                    >
                                                        <Icon className="w-6 h-6 mx-auto mb-2" />
                                                        <p className="text-xs font-black uppercase tracking-wide">
                                                            {method.label}
                                                        </p>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Payment Reference Number */}
                                        {paymentMethod !== 'CASH' && (
                                            <div>
                                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                                                    Payment Reference Number
                                                </label>
                                                <input
                                                    type="text"
                                                    value={paymentNumber}
                                                    onChange={(e) => setPaymentNumber(e.target.value)}
                                                    placeholder="Enter reference number"
                                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl font-medium outline-none"
                                                    required
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Summary Column */}
                            <div className="space-y-6">
                                {/* Summary Card */}
                                <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-[2.5rem] p-8 text-white shadow-lg sticky top-8">
                                    <h3 className="text-lg font-black uppercase tracking-tight mb-6">
                                        Sale Summary
                                    </h3>

                                    {selectedProduct ? (
                                        <div className="space-y-4">
                                            <div className="pb-4 border-b border-white/20">
                                                <p className="text-sm font-bold opacity-80 mb-1">Product</p>
                                                <p className="font-black uppercase">{selectedProduct.name}</p>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="flex justify-between">
                                                    <span className="text-sm font-bold opacity-80">Unit Price</span>
                                                    <span className="font-black">{Number(selectedProduct.price).toLocaleString()}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm font-bold opacity-80">Quantity</span>
                                                    <span className="font-black">{quantity}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm font-bold opacity-80">Subtotal</span>
                                                    <span className="font-black">
                                                        {(Number(selectedProduct.price) * quantity).toLocaleString()}
                                                    </span>
                                                </div>
                                                {discount > 0 && (
                                                    <div className="flex justify-between text-emerald-300">
                                                        <span className="text-sm font-bold">Discount</span>
                                                        <span className="font-black">-{discount.toLocaleString()}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pt-4 border-t border-white/20">
                                                <div className="flex justify-between items-baseline">
                                                    <span className="text-sm font-bold opacity-80">Total</span>
                                                    <span className="text-3xl font-black">{totalValue.toLocaleString()}</span>
                                                </div>
                                                <p className="text-xs font-bold opacity-60 mt-1">TSH</p>
                                            </div>

                                            <button
                                                onClick={handleRecordSale}
                                                disabled={formLoading || (paymentMethod !== 'CASH' && !paymentNumber)}
                                                className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black uppercase tracking-wider hover:bg-gray-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                                            >
                                                {formLoading ? 'Processing...' : 'Complete Sale'}
                                            </button>

                                            {successMessage && (
                                                <div className="flex items-center gap-2 bg-emerald-500/20 px-4 py-3 rounded-xl">
                                                    <Check className="w-5 h-5" />
                                                    <span className="text-sm font-bold">Sale recorded successfully!</span>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-center py-12 opacity-60">
                                            <Package className="w-12 h-12 mx-auto mb-4" />
                                            <p className="text-sm font-bold">Select a product to continue</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'history' && (
                        <motion.div
                            key="history"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-6"
                        >
                            {/* Filters */}
                            <div className="flex gap-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Filter by product name or SKU..."
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl text-sm font-medium outline-none"
                                    />
                                </div>
                                <button
                                    onClick={fetchData}
                                    className="p-3 bg-gray-50 dark:bg-gray-800 text-gray-500 rounded-2xl hover:bg-gray-100 transition-all shrink-0"
                                >
                                    <RefreshCw className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Sales Table */}
                            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[2.5rem] overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 dark:bg-gray-800/30 border-b border-gray-100 dark:border-gray-800">
                                            <tr>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Transaction</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Payment</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Amount</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Status</th>
                                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Details</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                            {sales.map((sale) => (
                                                <tr key={sale.id} className="group hover:bg-gray-50/50 dark:hover:bg-gray-800/10 transition-colors">
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-5">
                                                            <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-sm border border-gray-100 dark:border-gray-700">
                                                                <Package className="w-6 h-6 text-gray-400" />
                                                            </div>
                                                            <div>
                                                                <p className="font-black text-gray-900 dark:text-white uppercase tracking-tight">{sale.product.name}</p>
                                                                <p className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                                                                    <Calendar className="w-3 h-3" />
                                                                    {new Date(sale.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="space-y-1.5">
                                                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${PAYMENT_METHODS.find(m => m.id === sale.payment_method)?.color === 'emerald' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                                PAYMENT_METHODS.find(m => m.id === sale.payment_method)?.color === 'indigo' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' :
                                                                    PAYMENT_METHODS.find(m => m.id === sale.payment_method)?.color === 'blue' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                                        PAYMENT_METHODS.find(m => m.id === sale.payment_method)?.color === 'violet' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' :
                                                                            'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                                                }`}>
                                                                {React.createElement(PAYMENT_METHODS.find(m => m.id === sale.payment_method)?.icon || Banknote, { className: "w-2.5 h-2.5" })}
                                                                {sale.payment_method.replace('_', ' ')}
                                                            </div>
                                                            {sale.payment_number && (
                                                                <p className="text-[10px] font-mono text-gray-400 truncate max-w-[120px]" title={sale.payment_number}>
                                                                    Ref: {sale.payment_number}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <p className="font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                                                            {(Number(sale.total_amount)).toLocaleString()}
                                                        </p>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-[10px] font-bold text-gray-400 uppercase">Qty: {sale.quantity}</span>
                                                            {Number(sale.discount) > 0 && (
                                                                <span className="text-[10px] font-bold text-emerald-600 uppercase">-{Number(sale.discount).toLocaleString()}</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="flex flex-col gap-1.5">
                                                            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest w-fit ${sale.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                                sale.status === 'PENDING' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                                    'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                                                                }`}>
                                                                {sale.status === 'COMPLETED' ? <Check className="w-2.5 h-2.5" /> : <AlertCircle className="w-2.5 h-2.5" />}
                                                                Sale: {sale.status}
                                                            </div>
                                                            <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest w-fit border ${sale.payment_status === 'COMPLETED' ? 'border-emerald-500/20 text-emerald-600' :
                                                                sale.payment_status === 'PENDING' ? 'border-amber-500/20 text-amber-600' :
                                                                    'border-rose-500/20 text-rose-600'
                                                                }`}>
                                                                Pay: {sale.payment_status}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6 text-right">
                                                        <button className="p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                                                            <ChevronRight className="w-5 h-5" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {sales.length === 0 && (
                                                <tr>
                                                    <td colSpan={5} className="px-8 py-20 text-center">
                                                        <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                                            <History className="w-10 h-10 text-gray-300" />
                                                        </div>
                                                        <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">No transactions recorded yet</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
};

export default ManageSales;