import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Package, ShoppingCart, TrendingUp,
    Clock, AlertCircle, Search,
    History, Plus, User,
    Settings,
    MessageCircle
} from 'lucide-react';
import api from '../../../lib/api';
import LoadingScreen from '../../../components/ui/LoadingScreen';
import type { Shop } from '../../../types/shop.types';
import { useAuth } from '../../../hooks/useAuth';
import TopNav from '../../../components/dashboard/layout/TopNav';
import { useShopStore } from '../../../store/shopStore';

interface DashboardStats {
    today_sales: number;
    products_count: number;
    low_stock_items: number;
    pending_tasks: number;
}

const WorkerDashboard = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const connect = useShopStore(state => state.connect);
    const [shop, setShop] = useState<Shop | null>(null);
    const [stats, setStats] = useState<DashboardStats>({
        today_sales: 0,
        products_count: 0,
        low_stock_items: 0,
        pending_tasks: 0,
    });

    useEffect(() => {
        if (shopId) {
            fetchDashboardData();
        }
    }, [shopId]);


    useEffect(() => {
        if (!shopId) return;
        connect(shopId);

        const handleShopEvent = (event: any) => {
            const data = event.detail;
            if (data.type === 'SALE_CONFIRMED') {
                // setSales(prev => prev.map(s =>
                //     s.id === data.sale_id
                //         ? { ...s, status: 'COMPLETED', payment_status: 'COMPLETED' }
                //         : s
                // ));
            }
        };

        window.addEventListener('shop-event', handleShopEvent);
        return () => window.removeEventListener('shop-event', handleShopEvent);
    }, [shopId, connect]);

    useEffect(() => {
        // fetchData();
    }, [shopId]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [shopResponse, salesResponse, productsResponse] = await Promise.all([
                api.get(`/api/shops/${shopId}/`),
                api.get(`/api/shop/sales_ledger/${shopId}/`),
                api.get(`/api/shop/product/all/${shopId}/`)
            ]);

            setShop(shopResponse.data);

            const allSales = salesResponse.data || [];
            const allProducts = productsResponse.data || [];

            const today = new Date().toDateString();
            const todaySales = allSales.filter((s: any) => new Date(s.created_at).toDateString() === today);
            const lowStock = allProducts.filter((p: any) => p.stock <= p.min_stock_level);

            setStats({
                today_sales: todaySales.length,
                products_count: allProducts.length,
                low_stock_items: lowStock.length,
                pending_tasks: 0, // Placeholder for future task system
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingScreen />;


    return (
        <div className="min-h-screen w-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            {/* Header / TopNav */}
            <TopNav onMenuClick={() => { }} hideMenuButton={true} />

            {/* Main Content */}
            <main className="pt-24 pb-12">
                <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Welcome Section */}
                    <div className="mb-10">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-6"
                        >
                            <div>
                                <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                                    {shop?.name} <span className="text-indigo-600 dark:text-indigo-400">Portal</span>
                                </h1>
                                <p className="text-slate-500 dark:text-slate-400 font-medium mt-2 flex items-center gap-2">
                                    <User className="w-4 h-4" />
                                    Active Session: <span className="font-bold text-slate-900 dark:text-slate-200">{user?.full_name}</span>
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => navigate(`/worker/shop/${shopId}/sales`)}
                                    className="flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-lg shadow-2xl shadow-indigo-500/40 transition-all hover:scale-105 active:scale-95 group"
                                >
                                    <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
                                    RECORD NEW SALE
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* Stats Summary - Focused on Individual Performance */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        {/* My Sales Today */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white dark:bg-slate-900 p-8 rounded-3xl border-2 border-transparent hover:border-indigo-500/30 transition-all shadow-sm"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl">
                                    <ShoppingCart className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-[10px] font-black text-indigo-600 dark:text-indigo-400 rounded-lg uppercase tracking-widest">Personal</span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">My Sales Today</h3>
                            <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">{stats.today_sales}</p>
                        </motion.div>

                        {/* Active Stock */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white dark:bg-slate-900 p-8 rounded-3xl border-2 border-transparent hover:border-emerald-500/30 transition-all shadow-sm"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl">
                                    <Package className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-[10px] font-black text-emerald-600 dark:text-emerald-400 rounded-lg uppercase tracking-widest">Global</span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Store Products</h3>
                            <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">{stats.products_count}</p>
                        </motion.div>

                        {/* Low Stock Alert */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white dark:bg-slate-900 p-8 rounded-3xl border-2 border-rose-500/20 transition-all shadow-sm"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-rose-50 dark:bg-rose-900/20 rounded-2xl">
                                    <AlertCircle className="w-6 h-6 text-rose-600 dark:text-rose-400" />
                                </div>
                                <span className="px-2 py-1 bg-rose-100 dark:bg-rose-900/40 text-[10px] font-black text-rose-600 dark:text-rose-400 rounded-lg uppercase tracking-widest">Action Needed</span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Low Stock Items</h3>
                            <p className="text-4xl font-black text-rose-600 dark:text-rose-400 mt-1">{stats.low_stock_items}</p>
                        </motion.div>

                        {/* Performance */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white dark:bg-slate-900 p-8 rounded-3xl border-2 border-transparent hover:border-amber-500/30 transition-all shadow-sm"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-2xl">
                                    <TrendingUp className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                                </div>
                                <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/40 text-[10px] font-black text-amber-600 dark:text-amber-400 rounded-lg uppercase tracking-widest">Growth</span>
                            </div>
                            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Efficiency</h3>
                            <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">98%</p>
                        </motion.div>
                    </div>

                    {/* Quick Access Cards */}
                    <div className="mb-12">
                        <h2 className="text-xs font-black text-slate-400 dark:text-slate-500 mb-6 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></span>
                            Portal Services
                            <span className="h-px bg-slate-200 dark:bg-slate-800 flex-1"></span>
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {/* SALES MANAGEMENT */}
                            <button
                                onClick={() => navigate(`/worker/shop/${shopId}/sales`)}
                                className="group relative bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200 dark:border-gray-800 hover:border-indigo-500 dark:hover:border-indigo-500 shadow-sm hover:shadow-2xl transition-all duration-300 text-left overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                                <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <ShoppingCart className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Manage Sales</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-relaxed">
                                    Record new transactions and manage your daily sales records.
                                </p>
                                <div className="mt-8 flex items-center text-indigo-600 dark:text-indigo-400 font-black text-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                    Open Terminal →
                                </div>
                            </button>

                            {/* INVENTORY */}
                            <button
                                onClick={() => navigate(`/worker/shop/${shopId}/products`)}
                                className="group relative bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200 dark:border-gray-800 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-sm hover:shadow-2xl transition-all duration-300 text-left overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                                <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <Package className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Inventory</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-relaxed">
                                    Browse available stock, check prices, and monitor stock levels.
                                </p>
                                <div className="mt-8 flex items-center text-emerald-600 dark:text-emerald-400 font-black text-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                    View Stock →
                                </div>
                            </button>

                            {/* LEDGER */}
                            <button
                                onClick={() => navigate(`/worker/shop/${shopId}/sales?tab=history`)}
                                className="group relative bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200 dark:border-gray-800 hover:border-amber-500 dark:hover:border-amber-500 shadow-sm hover:shadow-2xl transition-all duration-300 text-left overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                                <div className="w-14 h-14 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <History className="w-7 h-7 text-amber-600 dark:text-amber-400" />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Daily Ledger</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-relaxed">
                                    Check your personal transaction history and daily balance.
                                </p>
                                <div className="mt-8 flex items-center text-amber-600 dark:text-amber-400 font-black text-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                    View Ledger →
                                </div>
                            </button>

                            {/* SHOP SETTINGS */}
                            <button
                                onClick={() => navigate(`/worker/shop/${shopId}/settings`)}
                                className="group relative bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200 dark:border-gray-800 hover:border-violet-500 dark:hover:border-violet-500 shadow-sm hover:shadow-2xl transition-all duration-300 text-left overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                                <div className="w-14 h-14 bg-violet-100 dark:bg-violet-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <Settings className="w-7 h-7 text-violet-600 dark:text-violet-400" />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Shop Settings</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-relaxed">
                                    Configure terminal preferences and basic shop information.
                                </p>
                                <div className="mt-8 flex items-center text-violet-600 dark:text-violet-400 font-black text-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                    Configure →
                                </div>
                            </button>

                            {/* ACCOUNT */}
                            <button
                                onClick={() => navigate('/worker/settings/user')}
                                className="group relative bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200 dark:border-gray-800 hover:border-rose-500 dark:hover:border-rose-500 shadow-sm hover:shadow-2xl transition-all duration-300 text-left overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                                <div className="w-14 h-14 bg-rose-100 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <User className="w-7 h-7 text-rose-600 dark:text-rose-400" />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">My Account</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-relaxed">
                                    Update your profile, change password, and app preferences.
                                </p>
                                <div className="mt-8 flex items-center text-rose-600 dark:text-rose-400 font-black text-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                    Edit Settings →
                                </div>
                            </button>
                            <button
                                onClick={() => navigate(`/worker/shop/${shopId}/chat`)}
                                className="group relative bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-200 dark:border-gray-800 hover:border-rose-500 dark:hover:border-rose-500 shadow-sm hover:shadow-2xl transition-all duration-300 text-left overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                                <div className="w-14 h-14 bg-rose-100 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <MessageCircle className="w-7 h-7 text-rose-600 dark:text-rose-400" />
                                </div>
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Chat & Communication</h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-relaxed">
                                    Chat with your manager and get notified of new messages.
                                </p>
                                <div className="mt-8 flex items-center text-rose-600 dark:text-rose-400 font-black text-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                    Chat & Communication →
                                </div>

                            </button>
                        </div>
                    </div>

                    {/* Recent Activities Section (Full Width) */}
                    <div>
                        <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6 uppercase tracking-widest flex items-center gap-3">
                            <Clock className="w-6 h-6 text-indigo-500" />
                            Recent Activities
                        </h2>
                        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
                            <div className="p-12 text-center">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="w-20 h-20 bg-gray-50 dark:bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-6"
                                >
                                    <Search className="w-10 h-10 text-gray-300 dark:text-gray-700" />
                                </motion.div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No recent records found</h3>
                                <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                                    Start recording sales to see your activity history here. Your daily performance is tracked in real-time.
                                </p>
                                <button
                                    onClick={() => navigate(`/worker/shop/${shopId}/sales`)}
                                    className="mt-8 px-8 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl font-bold transition-all"
                                >
                                    Record First Sale
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default WorkerDashboard;