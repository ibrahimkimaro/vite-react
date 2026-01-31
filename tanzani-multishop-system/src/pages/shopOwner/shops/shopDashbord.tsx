import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    TrendingUp,
    AlertCircle,
    Calendar,
    Filter,
    Download,
    Clock,
    ArrowRight
} from 'lucide-react';
import api from '../../../lib/api';
import DashboardLayout from '../../../components/dashboard/layout/DashboardLayout';
import WelcomeSection from '../../../components/dashboard/widgets/WelcomeSection';
import KPICards from '../../../components/dashboard/widgets/KPICards';
import ChartsSection from '../../../components/dashboard/widgets/ChartsSection';
import RecentActivity from '../../../components/dashboard/widgets/RecentActivity';
import AlertsSection from '../../../components/dashboard/widgets/AlertsSection';
import SubscriptionWidget from '../../../components/dashboard/widgets/SubscriptionWidget';
import type { ShopWithSubscription } from '../../../types/subscription.types';
import LoadingScreen from '../../../components/ui/LoadingScreen';
import { useShopStore } from '../../../store/shopStore';


const ShopDashboard: React.FC = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const navigate = useNavigate();
    const [shop, setShop] = useState<ShopWithSubscription | null>(null);
    const [loading, setLoading] = useState(true);

    const getTrialDaysRemaining = () => {

        if (!shop?.active_subscription?.is_in_trial || !shop?.active_subscription?.trial_end) return 0;
        const trialEnd = new Date(shop.active_subscription.trial_end);
        const now = new Date();
        const diffTime = trialEnd.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return Math.max(0, diffDays);
    };
    const connect = useShopStore(state => state.connect);


    useEffect(() => {
        if (!shopId) return;
        connect(shopId);

        const handleShopEvent = (event: any) => {
            const data = event.detail;
            if (data.type === 'SALE_CREATED' || data.type === 'SALE_PENDING_CONFIRMATION') {
                // fetchSales();
            } else if (data.type === 'SALE_CONFIRMED') {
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
        const fetchShopDetails = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/api/shops/${shopId}/`);
                setShop(response.data);
            } catch (error) {
                console.error('Error fetching shop details:', error);
            } finally {
                setLoading(false);
            }
        };

        if (shopId) {
            fetchShopDetails();
        }
    }, [shopId]);

    if (loading) {
        return <LoadingScreen />;
    }

    return (
        <DashboardLayout>

            <div className="space-y-8">
                {/* Dashboard Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                            <Calendar className="w-4 h-4" />
                            <span>Today, Jan 24, 2026</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{shop?.name.toUpperCase()}</h1>
                    </div>

                    <div className="flex items-center gap-2">
                        <button className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                            <Filter className="w-4 h-4" />
                            Filter
                        </button>
                        <button className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-lg shadow-indigo-500/20 transition-all">
                            <Download className="w-4 h-4" />
                            Export Report
                        </button>
                    </div>
                </div>

                {/* Trial Alert */}
                {shop?.active_subscription?.is_in_trial && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-linear-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-4 sm:p-6"
                    >
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center shrink-0">
                                    <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="text-base sm:text-lg font-bold text-blue-900 dark:text-blue-100">
                                        Trial Period: {getTrialDaysRemaining()} Days Remaining
                                    </h3>
                                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                                        Your {shop.active_subscription.plan_details.name} trial ends on{' '}
                                        {shop.active_subscription.trial_end && new Date(shop.active_subscription.trial_end).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => navigate(`/shopOwner/shop/${shopId}/subscription`)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-sm"
                            >
                                View Plans
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Welcome & Quick Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-3">
                        <WelcomeSection />
                    </div>
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="h-full p-6 bg-linear-to-br from-indigo-600 to-indigo-800 rounded-3xl text-white flex flex-col justify-between shadow-xl shadow-indigo-500/20"
                        >
                            <div>
                                <p className="text-indigo-100 text-sm font-medium">Daily Target</p>
                                <h3 className="text-2xl font-bold mt-1">75% Achieved</h3>
                            </div>
                            <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: '75%' }}
                                    transition={{ duration: 1, delay: 0.5 }}
                                    className="h-full bg-white"
                                />
                            </div>
                            <p className="text-xs text-indigo-100 mt-4">TSh 1.5M / TSh 2.0M</p>
                        </motion.div>
                    </div>
                </div>

                {/* KPI Cards */}
                <KPICards />

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Left Column - Charts & Alerts */}
                    <div className="xl:col-span-2 space-y-8">
                        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-1 shadow-sm">
                            <ChartsSection />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="font-bold text-gray-900 dark:text-white">Inventory Alerts</h3>
                                    <AlertCircle className="w-5 h-5 text-amber-500" />
                                </div>
                                <AlertsSection />
                            </div>

                            <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="font-bold text-gray-900 dark:text-white">Recent Activity</h3>
                                    <TrendingUp className="w-5 h-5 text-indigo-500" />
                                </div>
                                <RecentActivity />
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Subscription & Top Products */}
                    <div className="xl:col-span-1 space-y-8">
                        <SubscriptionWidget />

                        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-6">Top Selling Category</h3>
                            <div className="space-y-4">
                                {[
                                    { name: 'Smartphones', sales: 'TSh 4.2M', color: 'bg-blue-500' },
                                    { name: 'Laptops', sales: 'TSh 3.8M', color: 'bg-purple-500' },
                                    { name: 'Accessories', sales: 'TSh 1.5M', color: 'bg-amber-500' }
                                ].map((cat) => (
                                    <div key={cat.name} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${cat.color}`} />
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{cat.name}</span>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900 dark:text-white">{cat.sales}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ShopDashboard;
