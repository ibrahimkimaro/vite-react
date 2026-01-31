import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/layout/DashboardLayout';
import { motion } from 'framer-motion';
import {
    Package, ShoppingCart, Users, TrendingUp,
    Clock, CheckCircle, AlertCircle, DollarSign,
    BarChart3, UserPlus, Settings, FileText,
    Shield, Eye, Activity, Percent
} from 'lucide-react';
import api from '../../lib/api';
import LoadingScreen from '../../components/ui/LoadingScreen';
import type { Shop } from '../../types/shop.types';
import { useShopStore } from '../../store/shopStore';

interface ManagerStats {
    total_sales_count: number;
    total_revenue: number;
    total_profit: number;
    active_products: number;
    low_stock_alerts: number;
    profit_margin: number;
    pending_tasks?: number;
    workers_count?: number;
}

interface ShopMembership {
    id: string;
    shop: Shop;
    user: string;
    // owner_details: {
    //     email: string;
    //     phone_number: string;
    //     full_name: string;
    //     role: 'OWNER' | 'MANAGER' | 'WORKER';
    //     is_verified: boolean;
    //     profile_picture: string | null;
    // };
    user_details: {
        email: string;
        phone_number: string;
        full_name: string;
        role: 'OWNER' | 'MANAGER' | 'WORKER';
        is_verified: boolean;
        profile_picture: string | null;
    };
    role: 'OWNER' | 'MANAGER' | 'WORKER';
    is_active: boolean;
    joined_at: string;
}

const ManagerShopDashboard = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [membership, setMembership] = useState<ShopMembership | null>(null);
    const [stats, setStats] = useState<ManagerStats>({
        total_sales_count: 0,
        total_revenue: 0,
        total_profit: 0,
        active_products: 0,
        low_stock_alerts: 0,
        profit_margin: 0,
        pending_tasks: 0,
        workers_count: 0,
    });

    useEffect(() => {
        fetchDashboardData();
    }, [shopId]);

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


    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Fetch current user's membership details
            const membershipResponse = await api.get(`/api/shop/member/`);
            const membershipData: ShopMembership = membershipResponse.data;

            // Security: Verify user has Manager role
            if (membershipData.role !== 'MANAGER') {
                console.error('Access denied: User is not a manager');
                navigate('/unauthorized');
                return;
            }

            // setShopId(membershipData.shop.id);

            setMembership(membershipData);

            // Fetch manager-specific stats (with profit visibility)
            const statsResponse = await api.get(`/api/shops/${shopId}/manager/stats/`);

            if (statsResponse.data && statsResponse.data.stats) {
                setStats(statsResponse.data.stats);
            } else {
                // Fallback to dummy data if endpoint not ready or structure differs
                setStats({
                    total_sales_count: 15,
                    total_revenue: 2450000, // TZS
                    total_profit: 450000,   // TZS
                    active_products: 245,
                    low_stock_alerts: 8,
                    pending_tasks: 3,
                    workers_count: 5,
                    profit_margin: 18.37,
                });
            }
        } catch (error: any) {
            console.error('Error fetching dashboard data:', error);

            // Handle 403 Forbidden
            if (error.response?.status === 403) {
                navigate('/unauthorized');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <LoadingScreen />;
    }

    if (!membership) {
        return null;
    }

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    // Manager has access to profit and cost data
    const statCards = [
        {
            title: "Total Revenue",
            value: `${stats.total_revenue.toLocaleString()} ${membership.shop.currency}`,
            subtitle: `${stats.total_sales_count} sales`,
            icon: DollarSign,
            color: 'from-blue-500 to-cyan-500',
            bgColor: 'bg-blue-100 dark:bg-blue-900/30',
            textColor: 'text-blue-600 dark:text-blue-400',
            permission: true, // Manager can see revenue
        },
        {
            title: "Total Profit",
            value: `${stats.total_profit.toLocaleString()} ${membership.shop.currency}`,
            subtitle: `${stats.profit_margin.toFixed(2)}% margin`,
            icon: TrendingUp,
            color: 'from-green-500 to-emerald-500',
            bgColor: 'bg-green-100 dark:bg-green-900/30',
            textColor: 'text-green-600 dark:text-green-400',
            permission: true, // Manager can see profit
        },
        {
            title: 'Active Products',
            value: stats.active_products.toString(),
            subtitle: `${stats.low_stock_alerts} low stock`,
            icon: Package,
            color: 'from-purple-500 to-pink-500',
            bgColor: 'bg-purple-100 dark:bg-purple-900/30',
            textColor: 'text-purple-600 dark:text-purple-400',
            permission: true,
        },
        {
            title: 'Team Members',
            value: (stats.workers_count || 0).toString(),
            subtitle: 'Active workers',
            icon: Users,
            color: 'from-orange-500 to-red-500',
            bgColor: 'bg-orange-100 dark:bg-orange-900/30',
            textColor: 'text-orange-600 dark:text-orange-400',
            permission: true, // Manager supervises workers
        },
    ];

    const quickActions = [
        {
            title: 'Record Sale',
            description: 'Create new transaction',
            icon: ShoppingCart,
            color: 'indigo',
            action: () => navigate(`/manager/shop/${shopId}/sales`),
            permission: true,
        },
        {
            title: 'Manage Products',
            description: 'Add, update, or delete products',
            icon: Package,
            color: 'purple',
            action: () => navigate(`/manager/shop/${shopId}/products`),
            permission: true, // Manager can manage products
        },
        {
            title: 'View Reports',
            description: 'Sales, profit & expense reports',
            icon: BarChart3,
            color: 'green',
            action: () => navigate(`/manager/shop/${shopId}/reports`),
            permission: true, // Manager has full report access
        },
        {
            title: 'Manage Team',
            description: 'View and manage workers',
            icon: Users,
            color: 'blue',
            action: () => navigate(`/manager/shop/${shopId}/team`),
            permission: true, // Manager can manage workers
        },
        {
            title: 'Invite User',
            description: 'Add new team member',
            icon: UserPlus,
            color: 'pink',
            action: () => navigate(`/manager/shop/${shopId}/invite`),
            permission: true, // Manager can invite users
        },
        {
            title: 'View Ledger',
            description: 'All transactions history',
            icon: FileText,
            color: 'yellow',
            action: () => navigate(`/manager/shop/${shopId}/ledger`),
            permission: true,
        },
    ];

    return (
        <DashboardLayout>
            <div className="container mx-auto px-4 py-6">
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="space-y-8"
                >
                    {/* Manager Header with Role Badge */}
                    <motion.div variants={item}>
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                        {membership.shop.name} Dashboard
                                    </h1>
                                    <span className="px-3 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-semibold rounded-full">
                                        Manager
                                    </span>
                                </div>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Welcome back, {membership.user_details.full_name}
                                </p>
                            </div>

                            {/* Manager Permissions Indicator */}
                            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                                    Full Operational Access
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Stats Grid - Manager sees profit */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {statCards.map((stat, index) => (
                            <motion.div
                                key={stat.title}
                                variants={item}
                                whileHover={{ y: -4, scale: 1.02 }}
                                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-lg transition-all duration-300"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                                        <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                                    </div>
                                    <div className={`px-3 py-1 bg-gradient-to-r ${stat.color} rounded-full`}>
                                        <span className="text-xs font-semibold text-white">Today</span>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{stat.title}</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                                    {stat.value}
                                </p>
                                {stat.subtitle && (
                                    <p className="text-xs text-gray-400 dark:text-gray-500">
                                        {stat.subtitle}
                                    </p>
                                )}
                            </motion.div>
                        ))}
                    </div>

                    {/* Quick Actions - Manager specific */}
                    <motion.div variants={item}>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                            Quick Actions
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {quickActions.filter(action => action.permission).map((action) => (
                                <button
                                    key={action.title}
                                    onClick={action.action}
                                    className={`group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:border-${action.color}-500 transition-all duration-300 text-left`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 bg-${action.color}-100 dark:bg-${action.color}-900/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                            <action.icon className={`w-6 h-6 text-${action.color}-600 dark:text-${action.color}-400`} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">{action.title}</h3>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{action.description}</p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Manager Responsibilities Notice */}
                    <motion.div variants={item}>
                        <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Eye className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                        Manager Responsibilities
                                    </h3>
                                    <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                                        <li>• Run daily operations and supervise workers</li>
                                        <li>• Maintain accurate sales and inventory records</li>
                                        <li>• Update pricing and manage suppliers</li>
                                        <li>• Provide transparent reports to shop owner</li>
                                        <li>• Some system changes require owner approval</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Recent Activity */}
                    <motion.div variants={item}>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                            Recent Activity
                        </h2>
                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                            <div className="p-8 text-center">
                                <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <p className="text-gray-500 dark:text-gray-400">
                                    No recent activity to display
                                </p>
                                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                                    All your actions are logged for accountability
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Shop Info Card */}
                    <motion.div variants={item}>
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-8 text-white">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-2xl font-bold">{membership.shop.name}</h3>
                                        {membership.shop.is_fully_verified && (
                                            <CheckCircle className="w-6 h-6 text-green-300" />
                                        )}
                                    </div>
                                    <p className="text-indigo-100 mb-4">
                                        {membership.shop.description || 'No description'}
                                    </p>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-white rounded-full"></div>
                                            <span>{membership.shop.city}, {membership.shop.country}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-white rounded-full"></div>
                                            <span>Currency: {membership.shop.currency}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-white rounded-full"></div>
                                            <span>Timezone: {membership.shop.timezone}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-white rounded-full"></div>
                                            <span>Joined: {new Date(membership.joined_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>

                                    {/* Owner Info */}
                                    <div className="mt-6 pt-6 border-t border-white/20">
                                        <p className="text-sm text-indigo-200 mb-2">Shop Owner</p>
                                        <div className="flex items-center gap-3">
                                            {membership.shop.owner_details?.profile_picture ? (
                                                <img
                                                    src={membership.shop.owner_details.profile_picture}
                                                    alt={membership.shop.owner_details.full_name}
                                                    className="w-10 h-10 rounded-full border-2 border-white/20"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                                    <Users className="w-5 h-5" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-semibold">{membership.shop.owner}</p>
                                                <p className="text-sm text-indigo-200">{membership.shop.owner_details?.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {membership.shop.logo_url && (
                                    <img
                                        src={membership.shop.logo_url}
                                        alt={membership.shop.name}
                                        className="w-24 h-24 rounded-xl object-cover border-2 border-white/20 ml-6"
                                    />
                                )}
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </DashboardLayout>
    );
};

export default ManagerShopDashboard;