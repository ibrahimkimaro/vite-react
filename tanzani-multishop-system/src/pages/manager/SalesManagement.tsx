
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    History,
    Search,
    RefreshCw,
    Calendar,
    ArrowLeft,
    Check,
    AlertCircle,
    Smartphone,
    CreditCard,
    Banknote,
    Wallet,
    Tag,
    Filter,
    CheckCircle2,
    Clock
} from 'lucide-react';
import api from '../../lib/api';
import LoadingScreen from '../../components/ui/LoadingScreen';
import DashboardLayout from '../../components/dashboard/layout/DashboardLayout';
import type { Sale } from '../../types/sale.types';
// import { useShopStore } from '../../store/shopStore';
import { useNotificationStore } from '../../store/notificationStore';


const PAYMENT_METHODS = [
    { id: 'CASH', label: 'Cash', icon: Banknote, color: 'emerald' },
    { id: 'MOBILE_MONEY', label: 'Mobile Money', icon: Smartphone, color: 'indigo' },
    { id: 'LIPA_NUMBER', label: 'Lipa Number', icon: Smartphone, color: 'blue' },
    { id: 'CARD', label: 'Card', icon: CreditCard, color: 'blue' },
    { id: 'BANK_TRANSFER', label: 'Bank', icon: Wallet, color: 'violet' },
    { id: 'CREDIT', label: 'Credit', icon: Tag, color: 'amber' },
] as const;


const SalesManagement: React.FC = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const navigate = useNavigate();
    const [sales, setSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [confirmingId, setConfirmingId] = useState<string | null>(null);
    // const connect = useShopStore(state => state.connect);
    const showToast = useNotificationStore(state => state.showToast);

    // WebSocket Connection via Global Store
    // useEffect(() => {
    //     if (!shopId) return;
    //     connect(shopId);

    //     const handleShopEvent = (event: any) => {
    //         const data = event.detail;
    //         if (data.type === 'SALE_CREATED' || data.type === 'SALE_PENDING_CONFIRMATION') {
    //             fetchSales();
    //         } else if (data.type === 'SALE_CONFIRMED') {
    //             setSales(prev => prev.map(s =>
    //                 s.id === data.sale_id
    //                     ? { ...s, status: 'COMPLETED', payment_status: 'COMPLETED' }
    //                     : s
    //             ));
    //         }
    //     };

    //     window.addEventListener('shop-event', handleShopEvent);
    //     return () => window.removeEventListener('shop-event', handleShopEvent);
    // }, [shopId, connect]);

    // Fetch initial data
    useEffect(() => {
        fetchSales();
    }, [shopId]);

    const fetchSales = async () => {
        try {
            const response = await api.get(`/api/shop/sales_ledger/${shopId}/`);
            setSales(response.data || []);
            // showToast('cleared to fetch sales', 'success');
        } catch (error) {
            console.error('Error fetching sales:', error);
            showToast('Failed to fetch sales', 'warning');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmSale = async (saleId: string) => {
        try {
            setConfirmingId(saleId);
            await api.post(`/api/shop/sales_ledger/${shopId}/${saleId}/confirm/`, {});
            // Optimistic update
            setSales(prev => prev.map(s =>
                s.id === saleId
                    ? { ...s, status: 'COMPLETED', payment_status: 'COMPLETED' }
                    : s
            ));
            showToast('Payment confirmed', 'success');
        } catch (error) {
            console.error('Error confirming sale:', error);
            showToast('Failed to confirm payment', 'warning');
        } finally {
            setConfirmingId(null);
        }
    };

    // Separate pending and history
    const { pendingSales, historySales } = useMemo(() => {
        let filtered = sales;
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            filtered = sales.filter(s =>
                s.product.name.toLowerCase().includes(q) ||
                s.payment_number?.toLowerCase().includes(q) ||
                s.status.toLowerCase().includes(q)
            );
        }

        // Sort by date desc
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        return {
            pendingSales: filtered.filter(s => s.status === 'PENDING'),
            historySales: filtered.filter(s => s.status !== 'PENDING')
        };
    }, [sales, searchQuery]);

    if (loading) return <LoadingScreen />;

    return (
        <DashboardLayout hideSidebar={false}>
            <div className="max-w-9xl mx-auto space-y-8 ">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <button
                            onClick={() => navigate(-1)}
                            className="group flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors mb-2 font-bold text-sm"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Return
                        </button>
                        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Sales Ledger</h1>
                        <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">
                            Monitor transactions and approve payments
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search sales..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-11 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 w-64 shadow-sm"
                            />
                        </div>
                        <button
                            onClick={fetchSales}
                            className="p-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors shadow-sm"
                        >
                            <RefreshCw className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Payment Requests Section */}
                <AnimatePresence>
                    {pendingSales.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-4"
                        >
                            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-500">
                                <AlertCircle className="w-5 h-5 fill-amber-100 dark:fill-amber-900/30" />
                                <h3 className="text-lg font-black uppercase tracking-tight">Payment Requests</h3>
                                <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs px-2 py-0.5 rounded-full font-bold">
                                    {pendingSales.length}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {pendingSales.map(sale => (
                                    <motion.div
                                        key={sale.id}
                                        layout
                                        initial={{ scale: 0.95, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.95, opacity: 0 }}
                                        className="bg-white dark:bg-gray-900 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-5 shadow-lg shadow-amber-500/5 relative overflow-hidden group"
                                    >
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400" />

                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pl-2">
                                            {/* Info */}
                                            <div className="flex items-center gap-5">
                                                <div className="w-14 h-14 bg-amber-50 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center border border-amber-100 dark:border-amber-800 text-amber-600">
                                                    <Smartphone className="w-7 h-7" />
                                                </div>
                                                <div>
                                                    <h3 className="font-black text-gray-900 dark:text-white uppercase tracking-tight text-lg">{sale.product.name}</h3>
                                                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                                                        <Clock className="w-3 h-3" />
                                                        {new Date(sale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        <span className="text-gray-300">|</span>
                                                        <span className="text-indigo-500">{sale.created_by?.first_name || 'Worker'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Amount & Method */}
                                            <div className="flex-1 grid grid-cols-2 lg:grid-cols-2 gap-x-8 gap-y-2">
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Amount Due</p>
                                                    <p className="font-black text-xl text-gray-900 dark:text-white">
                                                        {Number(sale.total_amount).toLocaleString()} <span className="text-xs text-gray-500">TSH</span>
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Reference No.</p>
                                                    <p className="font-mono text-base font-bold text-gray-700 dark:text-gray-300 tracking-wide select-all">
                                                        {sale.payment_number || 'N/A'}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Action */}
                                            <button
                                                onClick={() => handleConfirmSale(sale.id)}
                                                disabled={confirmingId === sale.id}
                                                className="w-full md:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
                                            >
                                                {confirmingId === sale.id ? (
                                                    <RefreshCw className="w-5 h-5 animate-spin" />
                                                ) : (
                                                    <Check className="w-5 h-5" />
                                                )}
                                                Confirm Payment
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Sales History Section */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-800 pb-2">
                        <History className="w-5 h-5 text-gray-400" />
                        <h3 className="text-lg font-black uppercase tracking-tight">Recent Transactions</h3>
                    </div>

                    <div className="space-y-3">
                        <AnimatePresence>
                            {historySales.map((sale) => (
                                <motion.div
                                    key={sale.id}
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors"
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-center text-gray-400">
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 dark:text-white text-sm">{sale.product.name}</h4>
                                                <p className="text-xs text-gray-500 flex items-center gap-2">
                                                    {new Date(sale.created_at).toLocaleString()}
                                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase ${PAYMENT_METHODS.find(m => m.id === sale.payment_method)?.color === 'emerald' ? 'bg-emerald-100 text-emerald-700' :
                                                        'bg-indigo-100 text-indigo-700'
                                                        }`}>
                                                        {sale.payment_method.replace('_', ' ')}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black text-gray-900 dark:text-white">
                                                {Number(sale.total_amount).toLocaleString()}
                                            </p>
                                            <p className="text-[10px] font-bold text-emerald-600 uppercase">Paid & Verified</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {historySales.length === 0 && pendingSales.length === 0 && (
                            <div className="text-center py-20">
                                <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <Filter className="w-8 h-8 text-gray-300" />
                                </div>
                                <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">No sales found</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* NotificationToast is now handled globally in App.tsx */}
        </DashboardLayout>
    );
};

export default SalesManagement;
