import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Store,
    Users,
    User,
    Shield,
    Mail,
    Phone,
    MapPin,
    CheckCircle,
    XCircle,
    Search,
    LogOut,
    Bell,
    Settings,
    Briefcase,
    Activity,
    ArrowRight,
    Calendar,
    Palette
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from '../../providers/ThemeToggle';

interface UserProfile {
    id: string;
    email: string;
    phone_number: string;
    full_name: string;
    role: string;
    is_verified: boolean;
    profile_picture: string | null;
    created_at: string;
}

interface Shop {
    id: string;
    name: string;
    email: string;
    phone_number: string;
    city: string;
    country: string;
    address: string;
    status: string;
    subscription_plan: string;
    is_verified_brela: boolean;
    is_verified_tra: boolean;
    created_at: string;
}

interface ShopMember {
    id: string;
    shop: string;
    shop_name: string;
    user: string;
    user_details: {
        full_name: string;
        email: string;
        phone_number: string;
        profile_picture: string | null;
    };
    role: string;
    is_active: boolean;
    joined_at: string;
}

const ShopOwnerHomePage = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [shops, setShops] = useState<Shop[]>([]);
    const [members, setMembers] = useState<ShopMember[]>([]);
    const [activeTab, setActiveTab] = useState<'shops' | 'team'>('shops');

    // Filtering states for Team Members
    const [memberSearch, setMemberSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<string>('ALL');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [shopFilter, setShopFilter] = useState<string>('ALL');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            // Load user profile
            const profileRes = await api.get('/api/auth/profile/');
            const userData = profileRes.data;
            setProfile(userData);

            // Load user's shops
            const shopsRes = await api.get('/api/shops/');
            setShops(shopsRes.data);

            // Load team members using owner_id
            if (userData?.id) {
                const membersRes = await api.get(`/api/owners/${userData.id}/members/`);
                setMembers(membersRes.data);
            }
        } catch (err: any) {
            console.error('Error loading data:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredMembers = useMemo(() => {
        return members.filter(member => {
            const matchesSearch = member.user_details.full_name.toLowerCase().includes(memberSearch.toLowerCase()) ||
                member.user_details.email.toLowerCase().includes(memberSearch.toLowerCase()) ||
                member.shop_name.toLowerCase().includes(memberSearch.toLowerCase());
            const matchesRole = roleFilter === 'ALL' || member.role === roleFilter;
            const matchesStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? member.is_active : !member.is_active);
            const matchesShop = shopFilter === 'ALL' || member.shop_name === shopFilter;

            return matchesSearch && matchesRole && matchesStatus && matchesShop;
        });
    }, [members, memberSearch, roleFilter, statusFilter, shopFilter]);

    const uniqueShops = useMemo(() => {
        const shopNames = new Set(members.map(m => m.shop_name));
        return Array.from(shopNames);
    }, [members]);

    if (loading) {
        return (
            <div className="min-h-screen w-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative w-20 h-20 mx-auto mb-6">
                        <div className="absolute inset-0 border-4 border-blue-600/20 rounded-full" />
                        <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                        <Store className="absolute inset-0 m-auto w-8 h-8 text-blue-600" />
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 font-medium animate-pulse">Loading your business empire...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
            {/* Custom Premium Topbar */}
            <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
                <div className="w-screen mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-linear-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <Store className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-none mb-1">INTAAZ</h1>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Owner Dashboard</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-6">
                        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                            <Activity className="w-4 h-4 text-green-500" />
                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">System Online</span>
                        </div>

                        <ThemeToggle />

                        <button className="relative p-2.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-4 ring-white dark:ring-gray-900" />
                        </button>

                        <div className="h-10 w-px bg-gray-200 dark:border-gray-800" />

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-gray-900 dark:text-white">{profile?.full_name}</p>
                                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">Premium Owner</p>
                            </div>
                            <button
                                onClick={logout}
                                className="p-2.5 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all group"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Hero Section / Profile Card */}
                {profile && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative overflow-hidden bg-linear-to-br from-blue-600 via-indigo-600 to-purple-700 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl"
                    >
                        {/* Decorative Elements */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full -ml-32 -mb-32 blur-3xl" />

                        <div className="relative flex flex-col md:flex-row items-center gap-8 md:gap-12">
                            <div className="relative group">
                                <div className="absolute -inset-1 bg-linear-to-r from-white/50 to-white/20 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
                                {profile.profile_picture ? (
                                    <img
                                        src="https://lh3.googleusercontent.com/a/ACg8ocJWVFkz4fuyL6ezSrkvTTa9vBqS1IDHvKkhXpcym02iosYNslo=s96-c"
                                        alt={profile.full_name}
                                        className="relative w-32 h-32 md:w-40 md:h-40 rounded-3xl object-cover border-4 border-white/20 shadow-2xl transition-transform duration-500 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-white/20 backdrop-blur-xl border-4 border-white/20 flex items-center justify-center shadow-2xl transition-transform duration-500 group-hover:scale-105">
                                        <span className="text-5xl font-bold">
                                            {profile.full_name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                {profile.is_verified && (
                                    <div className="absolute -bottom-3 -right-3 w-10 h-10 bg-green-500 rounded-2xl flex items-center justify-center border-4 border-indigo-600 shadow-xl">
                                        <CheckCircle className="w-6 h-6 text-white" />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 text-center md:text-left space-y-4">
                                <div>
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                                        <h2 className="text-4xl md:text-5xl font-black tracking-tight">{profile.full_name}</h2>
                                        <span className="px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-sm font-bold border border-white/30 uppercase tracking-widest">
                                            {profile.role}
                                        </span>
                                    </div>
                                    <p className="text-blue-100 text-lg font-medium opacity-90">Managing {shops.length} business locations across Tanzania</p>
                                </div>

                                <div className="flex flex-wrap justify-center md:justify-start gap-6 text-white/80">
                                    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-colors cursor-default">
                                        <Mail className="w-4 h-4" />
                                        <span className="text-sm font-medium">{profile.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/20 transition-colors cursor-default">
                                        <Phone className="w-4 h-4" />
                                        <span className="text-sm font-medium">{profile.phone_number}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 min-w-[200px]">
                                <div className="p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-center">
                                    <p className="text-xs font-bold text-blue-200 uppercase tracking-widest mb-1">Subscription</p>
                                    <p className="text-xl font-black">PROFESSIONAL</p>
                                </div>
                                <button
                                    onClick={() => navigate(`/shopOwner/settings/user`)}
                                    className="w-full py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <User className="w-4 h-4" /> Account Settings
                                </button>
                                <button
                                    onClick={() => navigate(`/shopOwner/settings/app`)}
                                    className="w-full py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <Palette className="w-4 h-4" /> App Preferences
                                </button>
                                <button
                                    onClick={() => navigate(`/shopOwner/shop/${shops[0]?.id}/subscription`)}
                                    className="w-full py-3 bg-white text-indigo-600 rounded-2xl font-bold shadow-xl shadow-black/10 hover:bg-blue-50 transition-all active:scale-95 flex items-center justify-center gap-2"
                                >
                                    Manage Plan <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Navigation Tabs */}
                <div className="flex items-center gap-2 p-1.5 bg-gray-100 dark:bg-gray-900 rounded-2xl w-fit border border-gray-200 dark:border-gray-800">
                    <button
                        onClick={() => setActiveTab('shops')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'shops'
                            ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-md'
                            : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                            }`}
                    >
                        <Store className="w-4 h-4" />
                        My Shops
                    </button>
                    <button
                        onClick={() => setActiveTab('team')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'team'
                            ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-md'
                            : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                            }`}
                    >
                        <Users className="w-4 h-4" />
                        Team Members
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {activeTab === 'shops' ? (
                        <motion.div
                            key="shops-tab"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-6"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900 dark:text-white">Business Locations</h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage and monitor your active shops</p>
                                </div>
                                <button
                                    onClick={() => navigate('/create-shop')}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/25 transition-all hover:scale-105 active:scale-95"
                                >
                                    <Plus className="w-5 h-5" />
                                    Register New Shop
                                </button>
                            </div>

                            {shops.length === 0 ? (
                                <div className="bg-white dark:bg-gray-900 rounded-[2rem] p-16 text-center border-2 border-dashed border-gray-200 dark:border-gray-800">
                                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                        <Store className="w-10 h-10 text-gray-400" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Shops Registered</h3>
                                    <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-sm mx-auto">
                                        Start your journey by registering your first shop location to begin managing sales and inventory.
                                    </p>
                                    <button
                                        onClick={() => navigate('/create-shop')}
                                        className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold transition-all shadow-xl shadow-blue-500/20"
                                    >
                                        Create Your First Shop
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {shops.map((shop, index) => (
                                        <motion.div
                                            key={shop.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="group bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-500"
                                        >
                                            <div className="p-6 space-y-6">
                                                <div className="flex items-start justify-between">
                                                    <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-500">
                                                        <Store className="w-7 h-7" />
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${shop.status === 'ACTIVE'
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                                                        }`}>
                                                        {shop.status}
                                                    </span>
                                                </div>

                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1 group-hover:text-blue-600 transition-colors">
                                                        {shop.name}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                                                        <MapPin className="w-3.5 h-3.5" />
                                                        <span>{shop.city}, {shop.country}</span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-100 dark:border-gray-800">
                                                    <div>
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Plan</p>
                                                        <p className="text-sm font-bold text-gray-900 dark:text-white">{shop.subscription_plan}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Verification</p>
                                                        <div className="flex gap-1">
                                                            <div title="BRELA Verified" className={`w-5 h-5 rounded-md flex items-center justify-center ${shop.is_verified_brela ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                                <Shield className="w-3 h-3" />
                                                            </div>
                                                            <div title="TRA Verified" className={`w-5 h-5 rounded-md flex items-center justify-center ${shop.is_verified_tra ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                                <Activity className="w-3 h-3" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => navigate(`/shop/${shop.id}/dashboard`)}
                                                        className="flex-1 py-3 bg-gray-900 dark:bg-white dark:text-gray-900 text-white rounded-xl font-bold text-sm hover:bg-blue-600 dark:hover:bg-blue-50 transition-all active:scale-95"
                                                    >
                                                        Dashboard
                                                    </button>
                                                    <button
                                                        onClick={() => navigate(`/shopOwner/shop/${shop.id}/settings`)}
                                                        className="p-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                                                    >
                                                        <Settings className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="team-tab"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900 dark:text-white">Team Management</h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Monitor and manage your staff across all shops</p>
                                </div>
                                <button
                                    onClick={() => navigate('/invite-member')}
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95"
                                >
                                    <Plus className="w-5 h-5" />
                                    Invite Member
                                </button>
                            </div>

                            {/* Filters */}
                            <div className="bg-white dark:bg-gray-900 p-4 rounded-3xl border border-gray-200 dark:border-gray-800 flex flex-wrap items-center gap-4">
                                <div className="relative flex-1 min-w-[240px]">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search by name, email or shop..."
                                        value={memberSearch}
                                        onChange={(e) => setMemberSearch(e.target.value)}
                                        className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    />
                                </div>

                                <div className="flex items-center gap-3 flex-wrap">
                                    <select
                                        value={roleFilter}
                                        onChange={(e) => setRoleFilter(e.target.value)}
                                        className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    >
                                        <option value="ALL">All Roles</option>
                                        <option value="MANAGER">Managers</option>
                                        <option value="WORKER">Workers</option>
                                    </select>

                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    >
                                        <option value="ALL">All Status</option>
                                        <option value="ACTIVE">Active</option>
                                        <option value="INACTIVE">Inactive</option>
                                    </select>

                                    <select
                                        value={shopFilter}
                                        onChange={(e) => setShopFilter(e.target.value)}
                                        className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    >
                                        <option value="ALL">All Shops</option>
                                        {uniqueShops.map(shop => (
                                            <option key={shop} value={shop}>{shop}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Members Table/Grid */}
                            {filteredMembers.length === 0 ? (
                                <div className="bg-white dark:bg-gray-900 rounded-[2rem] p-16 text-center border border-gray-200 dark:border-gray-800">
                                    <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">No members found</h3>
                                    <p className="text-gray-500 dark:text-gray-400">Try adjusting your filters or search terms</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredMembers.map((member, index) => (
                                        <motion.div
                                            key={member.id}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6 hover:shadow-xl transition-all group"
                                        >
                                            <div className="flex items-center gap-4 mb-6">
                                                <div className="relative">
                                                    {member.user_details.profile_picture ? (
                                                        <img
                                                            src={member.user_details.profile_picture}
                                                            alt={member.user_details.full_name}
                                                            className="w-14 h-14 rounded-2xl object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xl">
                                                            {member.user_details.full_name.charAt(0)}
                                                        </div>
                                                    )}
                                                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-gray-900 ${member.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-gray-900 dark:text-white truncate">{member.user_details.full_name}</h4>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{member.user_details.email}</p>
                                                </div>
                                            </div>

                                            <div className="space-y-3 mb-6">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                                        <Briefcase className="w-4 h-4" /> Role
                                                    </span>
                                                    <span className="font-bold text-gray-900 dark:text-white">{member.role}</span>
                                                </div>
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                                        <Store className="w-4 h-4" /> Shop
                                                    </span>
                                                    <span className="font-bold text-blue-600 dark:text-blue-400">{member.shop_name}</span>
                                                </div>
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                                        <Calendar className="w-4 h-4" /> Joined
                                                    </span>
                                                    <span className="font-medium text-gray-700 dark:text-gray-300">
                                                        {new Date(member.joined_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <button className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
                                                    View Profile
                                                </button>
                                                <button className="p-2.5 text-gray-400 hover:text-red-500 transition-colors">
                                                    <XCircle className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default ShopOwnerHomePage;