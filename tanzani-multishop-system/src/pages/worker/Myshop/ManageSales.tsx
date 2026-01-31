
import React, { useEffect, useState, useMemo } from 'react';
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
import { useShopStore } from '../../../store/shopStore';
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

    // Sync activeTab with URL
    useEffect(() => {
        setSearchParams({ tab: activeTab }, { replace: true });
    }, [activeTab, setSearchParams]);

    // Form state
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [discount, setDiscount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
    const [paymentNumber, setPaymentNumber] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [formLoading, setFormLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(false);
    const connect = useShopStore(state => state.connect);
    const showToast = useNotificationStore(state => state.showToast);

    // WebSocket Connection via Global Store
    useEffect(() => {
        if (!shopId) return;
        connect(shopId);

        const handleShopEvent = (event: any) => {
            const data = event.detail;
            if (data.type === 'SALE_CONFIRMED') {
                setSales(prev => prev.map(s =>
                    s.id === data.sale_id
                        ? { ...s, status: 'COMPLETED', payment_status: 'COMPLETED' }
                        : s
                ));
            }
        };

        window.addEventListener('shop-event', handleShopEvent);
        return () => window.removeEventListener('shop-event', handleShopEvent);
    }, [shopId, connect]);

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

            // Sort sales
            const sortedSales = (salesRes.data || []).sort((a: Sale, b: Sale) =>
                new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            );

            setSales(sortedSales);
            setProducts(productsRes.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRecordSale = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;

        try {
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
            setSales([response.data, ...sales]);

            // Success state
            setSuccessMessage(true);
            setTimeout(() => setSuccessMessage(false), 3000);

            // Show toast for non-cash sales
            if (!isCash) {
                showToast('Sale pending manager confirmation', 'info');
            }

            // Reset form
            setSelectedProduct(null);
            setQuantity(1);
            setDiscount(0);
            setPaymentNumber('');
            setProductSearch('');
            setPaymentMethod('CASH'); // Reset payment method to cash
        } catch (error: any) {
            console.error('Error recording sale:', error);
            alert(error.response?.data?.message || 'Failed to record sale. Please check stock levels.');
        } finally {
            setFormLoading(false);
        }
    };

    const filteredProducts = useMemo(() => {
        if (!productSearch) return [];
        return products.filter(p =>
            p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
            p.sku.toLowerCase().includes(productSearch.toLowerCase())
        ).slice(0, 5);
    }, [products, productSearch]);

    if (loading) return <LoadingScreen />;

    return (
        <DashboardLayout hideSidebar>
            <div className="max-w-9xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <button
                            onClick={() => navigate(-1)}
                            className="group flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors mb-2 font-bold text-sm"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Return to Dashboard
                        </button>
                        <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Sales Management</h1>
                        <p className="text-gray-500 dark:text-gray-400 font-medium">Capture transactions and monitor shop performance</p>
                    </div>

                    {/* Tab Switcher */}
                    <div className="flex p-1.5 bg-gray-100 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                        <button
                            onClick={() => setActiveTab('record')}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'record'
                                ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-xl shadow-black/5'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <ShoppingCart className="w-4 h-4" />
                            Record Sale
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'history'
                                ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-xl shadow-black/5'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <History className="w-4 h-4" />
                            Sales History
                        </button>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {activeTab === 'record' ? (
                        <motion.div
                            key="record"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                        >
                            {/* Record Form */}
                            <div className="lg:col-span-3 space-y-8">
                                <form onSubmit={handleRecordSale} className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-200 dark:border-gray-800 shadow-sm space-y-8">
                                    {/* Product Selection */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between ml-1">
                                            <label className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest">Select Product</label>
                                            {selectedProduct && (
                                                <button
                                                    type="button"
                                                    onClick={() => { setSelectedProduct(null); setProductSearch(''); }}
                                                    className="text-xs font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
                                                >
                                                    <RefreshCw className="w-3 h-3" /> Change Product
                                                </button>
                                            )}
                                        </div>

                                        {!selectedProduct ? (
                                            <div className="relative">
                                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                <input
                                                    type="text"
                                                    placeholder="Search by name or scan SKU..."
                                                    value={productSearch}
                                                    onChange={(e) => setProductSearch(e.target.value)}
                                                    className="w-full pl-14 pr-6 py-5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-[1.5rem] text-lg font-medium outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                                />

                                                {/* Search Results Dropdown */}
                                                <AnimatePresence>
                                                    {productSearch && filteredProducts.length > 0 && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: 10 }}
                                                            className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-2xl overflow-hidden z-20"
                                                        >
                                                            {filteredProducts.map(product => (
                                                                <button
                                                                    key={product.id}
                                                                    type="button"
                                                                    onClick={() => setSelectedProduct(product)}
                                                                    className="w-full p-4 flex items-center justify-between hover:bg-indigo-50 dark:hover:bg-indigo-900/10 transition-colors text-left border-b last:border-0 border-gray-100 dark:border-gray-800"
                                                                >
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
                                                                            <Package className="w-6 h-6 text-gray-400" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="font-black text-gray-900 dark:text-white uppercase tracking-tight">{product.name}</p>
                                                                            <p className="text-xs font-mono text-gray-400">{product.sku}</p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        <p className="font-black text-indigo-600 dark:text-indigo-400">{Number(product.price).toLocaleString()}</p>
                                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{product.stock} in stock</p>
                                                                    </div>
                                                                </button>
                                                            ))}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        ) : (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="p-6 bg-indigo-50/30 dark:bg-indigo-950/20 border-2 border-indigo-500/20 rounded-3xl flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-5">
                                                    <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-sm">
                                                        <Package className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight">{selectedProduct.name}</h3>
                                                        <p className="text-sm font-mono text-gray-500 uppercase tracking-widest">{selectedProduct.sku}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{Number(selectedProduct.price).toLocaleString()}</p>
                                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Unit Price</p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>

                                    {/* Quantity, Discount & Total */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                        {/* Quantity Selector */}
                                        <div className="space-y-4">
                                            <label className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest ml-1">Quantity</label>
                                            <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-950 p-2 rounded-2xl border border-gray-200 dark:border-gray-800">
                                                <button
                                                    type="button"
                                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                    className="w-14 h-14 flex items-center justify-center bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:text-indigo-600 transition-colors"
                                                >
                                                    <Minus className="w-6 h-6" />
                                                </button>
                                                <input
                                                    type="number"
                                                    value={quantity}
                                                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                                    className="flex-1 bg-transparent text-center text-2xl font-black outline-none w-16"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setQuantity(quantity + 1)}
                                                    className="w-14 h-14 flex items-center justify-center bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:text-indigo-600 transition-colors"
                                                >
                                                    <Plus className="w-6 h-6" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Discount Input */}
                                        <div className="space-y-4">
                                            <label className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest ml-1">Discount (TSH)</label>
                                            <div className="flex items-center px-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl h-[72px]">
                                                <Tag className="w-5 h-5 text-gray-400 mr-3" />
                                                <input
                                                    type="number"
                                                    value={discount}
                                                    onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value) || 0))}
                                                    className="w-full bg-transparent text-xl font-black outline-none"
                                                    placeholder="0"
                                                />
                                            </div>
                                        </div>

                                        {/* Total Preview */}
                                        <div className="space-y-4">
                                            <label className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest ml-1">Total to Pay</label>
                                            <div className="h-[72px] flex flex-col justify-center px-6 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-500/20 rounded-2xl">
                                                <div className="flex items-center">
                                                    <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-2" />
                                                    <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                                        {(selectedProduct ? (Number(selectedProduct.price) * quantity) - discount : 0).toLocaleString()}
                                                    </span>
                                                </div>
                                                {discount > 0 && (
                                                    <p className="text-[10px] font-bold text-emerald-600/60 uppercase tracking-tighter">
                                                        Saved: {discount.toLocaleString()}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Payment Methods & Details */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {/* Payment Methods */}
                                        <div className="space-y-4">
                                            <label className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest ml-1">Payment Selection</label>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                                {PAYMENT_METHODS.map(method => (
                                                    <button
                                                        key={method.id}
                                                        type="button"
                                                        onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                                                        className={`group flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all duration-300 ${paymentMethod === method.id
                                                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-600/30'
                                                            : 'bg-white dark:bg-gray-950 border-gray-100 dark:border-gray-800 text-gray-500 hover:border-indigo-500/30'
                                                            }`}
                                                    >
                                                        <method.icon className={`w-5 h-5 mb-1 transition-transform group-hover:scale-110`} />
                                                        <span className="text-[9px] font-black uppercase tracking-widest">{method.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Reference Number / Payment Details */}
                                        <div className="space-y-4">
                                            <label className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest ml-1">
                                                {paymentMethod === 'CASH' ? 'Note (Optional)' : 'Payment Reference / Number'}
                                            </label>
                                            <div className="relative h-[116px]">
                                                <div className="absolute inset-x-0 bottom-0 top-0 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl">
                                                    <textarea
                                                        value={paymentNumber}
                                                        onChange={(e) => setPaymentNumber(e.target.value)}
                                                        placeholder={paymentMethod === 'CASH' ? 'Add a small note if needed...' : 'Enter transaction ID, phone number, or slip reference...'}
                                                        className="w-full h-full bg-transparent p-4 text-sm font-medium outline-none resize-none"
                                                    />
                                                </div>
                                                {paymentMethod !== 'CASH' && (
                                                    <div className="absolute -top-2 right-4 px-2 py-0.5 bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-400 text-[10px] font-black rounded-full uppercase tracking-widest border border-amber-200 dark:border-amber-800">
                                                        Required
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="pt-4">
                                        <button
                                            disabled={!selectedProduct || formLoading}
                                            type="submit"
                                            className="w-full py-6 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xl rounded-3xl shadow-2xl shadow-indigo-600/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                                        >
                                            {formLoading ? (
                                                <RefreshCw className="w-6 h-6 animate-spin" />
                                            ) : (
                                                <Check className="w-7 h-7" />
                                            )}
                                            Complete Transaction
                                        </button>

                                        <AnimatePresence>
                                            {successMessage && (
                                                <motion.p
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0 }}
                                                    className="text-center mt-4 text-emerald-600 font-bold flex items-center justify-center gap-2"
                                                >
                                                    <Check className="w-5 h-5" /> Sale recorded successfully!
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </form>
                            </div>

                            {/* Summary / Tip Card */}
                            <div className="space-y-6">
                                {/* <div className="bg-amber-50 dark:bg-amber-950/10 p-8 rounded-[2.5rem] border border-amber-200/50 dark:border-amber-800/20">
                                    <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6">
                                        <AlertCircle className="w-7 h-7 text-amber-600" />
                                    </div>
                                    <h3 className="text-xl font-black text-amber-900 dark:text-amber-400 mb-3 tracking-tight">Pro Tip</h3>
                                    <p className="text-amber-800/70 dark:text-amber-500/70 leading-relaxed font-medium">
                                        Always double-check the <strong>Quantity</strong> before completing a sale, especially for multiple items of the same product.
                                    </p>
                                </div> */}

                                {/* <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-indigo-600/30 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                                    <h3 className="text-2xl font-black mb-1">Terminal Status</h3>
                                    <p className="text-indigo-100/70 text-sm mb-6">Device is synced with server</p>

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-3 bg-white/10 rounded-2xl">
                                            <span className="text-xs font-bold uppercase tracking-widest opacity-70">Total Today</span>
                                            <span className="font-black">{(sales.filter(s => new Date(s.created_at).toDateString() === new Date().toDateString()).reduce((acc, curr) => acc + Number(curr.total_amount), 0)).toLocaleString()}</span>
                                        </div>
                                        <div className="flex items-center justify-between p-3 bg-white/10 rounded-2xl">
                                            <span className="text-xs font-bold uppercase tracking-widest opacity-70">Sales Count</span>
                                            <span className="font-black">{sales.filter(s => new Date(s.created_at).toDateString() === new Date().toDateString()).length}</span>
                                        </div>
                                    </div>
                                </div> */}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="history"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-6"
                        >
                            {/* History Filters */}
                            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-3xl flex flex-col md:flex-row gap-4 items-center">
                                <div className="relative flex-1">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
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

                            {/* Sales Table / List */}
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
                                                            {/* Sale Status */}
                                                            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest w-fit ${sale.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                                sale.status === 'PENDING' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                                    'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                                                                }`}>
                                                                {sale.status === 'COMPLETED' ? <Check className="w-2.5 h-2.5" /> : <AlertCircle className="w-2.5 h-2.5" />}
                                                                Sale: {sale.status}
                                                            </div>
                                                            {/* Payment Status */}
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

            {/* NotificationToast is now handled globally in App.tsx */}
        </DashboardLayout>
    );
};

export default ManageSales;
