import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Store,
    User,
    Shield,
    Mail,
    Phone,
    MapPin,
    CheckCircle,
    Search,
    LogOut,
    Bell,
    Activity,
    ArrowRight,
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

const WorkerHomePage = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [shops, setShops] = useState<Shop[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            // Load user profile
            const profileRes = await api.get('/api/auth/profile/');
            setProfile(profileRes.data);

            // Load shops the worker belongs to
            const shopsRes = await api.get('/api/shops/');
            setShops(shopsRes.data);
        } catch (err: any) {
            console.error('Error loading data:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredShops = useMemo(() => {
        return shops.filter(shop =>
            shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            shop.city.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [shops, searchTerm]);

    if (loading) {
        return (
            <div className="min-h-screen w-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative w-20 h-20 mx-auto mb-6">
                        <div className="absolute inset-0 border-4 border-indigo-600/20 rounded-full" />
                        <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                        <Store className="absolute inset-0 m-auto w-8 h-8 text-indigo-600" />
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 font-medium animate-pulse">Accessing Worker Portal...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            {/* Custom Premium Topbar */}
            <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
                <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-linear-to-br from-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Store className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 dark:text-white leading-none mb-1">INTAAZ</h1>
                            <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Worker Portal</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-6">
                        <ThemeToggle />

                        <button className="relative p-2.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-4 ring-white dark:ring-slate-900" />
                        </button>

                        <div className="h-10 w-px bg-slate-200 dark:bg-slate-800" />

                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-slate-900 dark:text-white">{profile?.full_name}</p>
                                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">Verified Worker</p>
                            </div>
                            <button
                                onClick={logout}
                                className="p-2.5 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all group"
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
                        className="relative overflow-hidden bg-linear-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl border border-white/5"
                    >
                        {/* Decorative Elements */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full -mr-48 -mt-48 blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-500/10 rounded-full -ml-32 -mb-32 blur-3xl" />

                        <div className="relative flex flex-col md:flex-row items-center gap-8 md:gap-12">
                            <div className="relative group">
                                <div className="absolute -inset-1 bg-linear-to-r from-indigo-500 to-violet-500 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
                                {profile.profile_picture ? (
                                    <img
                                        src={profile.profile_picture}
                                        alt={profile.full_name}
                                        className="relative w-32 h-32 md:w-36 md:h-36 rounded-3xl object-cover border-4 border-white/10 shadow-2xl"
                                    />
                                ) : (
                                    <div className="relative w-32 h-32 md:w-36 md:h-36 rounded-3xl bg-white/5 backdrop-blur-xl border-4 border-white/10 flex items-center justify-center shadow-2xl">
                                        <span className="text-5xl font-black text-indigo-400">
                                            {profile.full_name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                {profile.is_verified && (
                                    <div className="absolute -bottom-3 -right-3 w-10 h-10 bg-indigo-500 rounded-2xl flex items-center justify-center border-4 border-slate-900 shadow-xl">
                                        <CheckCircle className="w-6 h-6 text-white" />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 text-center md:text-left space-y-4">
                                <div>
                                    <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-2">
                                        Welcome, <span className="text-indigo-400">{profile.full_name.split(' ')[0]}</span>!
                                    </h2>
                                    <p className="text-slate-400 text-lg font-medium opacity-90">
                                        You are assigned to <span className="text-white font-bold">{shops.length} business locations</span>.
                                    </p>
                                </div>

                                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                    <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                                        <Mail className="w-4 h-4 text-indigo-400" />
                                        <span className="text-sm font-medium">{profile.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                                        <Phone className="w-4 h-4 text-indigo-400" />
                                        <span className="text-sm font-medium">{profile.phone_number}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 min-w-[200px]">
                                <button
                                    onClick={() => navigate(`/worker/settings/user`)}
                                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <User className="w-4 h-4" /> My Profile
                                </button>
                                <button
                                    onClick={() => navigate(`/worker/settings/app`)}
                                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <Palette className="w-4 h-4" /> Preferences
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Shop Board Header */}
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                                <Store className="w-7 h-7 text-indigo-600" />
                                Assigned Shops
                            </h2>
                            <p className="text-slate-500 dark:text-slate-400 font-medium">Select a shop to open your sales terminal</p>
                        </div>

                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search assigned shops..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                            />
                        </div>
                    </div>

                    <AnimatePresence mode="popLayout">
                        {filteredShops.length === 0 ? (
                            <motion.div
                                key="no-shops"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800"
                            >
                                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                    <Store className="w-10 h-10 text-slate-300" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No Shops Found</h3>
                                <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                                    You haven't been assigned to any shops yet. Please contact your manager or shop owner.
                                </p>
                            </motion.div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {filteredShops.map((shop, index) => (
                                    <motion.div
                                        key={shop.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ delay: index * 0.05 }}
                                        layout
                                        className="group relative bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 p-8"
                                    >
                                        <div className="flex items-start justify-between mb-8">
                                            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform duration-500">
                                                <Store className="w-8 h-8" />
                                            </div>
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${shop.status === 'ACTIVE'
                                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                }`}>
                                                {shop.status}
                                            </span>
                                        </div>

                                        <div className="mb-8">
                                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 transition-colors">
                                                {shop.name}
                                            </h3>
                                            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-bold">
                                                <MapPin className="w-4 h-4" />
                                                <span>{shop.city}, {shop.country}</span>
                                            </div>
                                        </div>

                                        <div className="space-y-4 mb-8">
                                            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-white dark:bg-slate-900 rounded-lg flex items-center justify-center shadow-sm">
                                                        <Shield className="w-4 h-4 text-indigo-500" />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Security Check</span>
                                                </div>
                                                <CheckCircle className="w-5 h-5 text-emerald-500" />
                                            </div>
                                            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-white dark:bg-slate-900 rounded-lg flex items-center justify-center shadow-sm">
                                                        <Activity className="w-4 h-4 text-emerald-500" />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Terminal Access</span>
                                                </div>
                                                <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Enabled</span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => navigate(`/worker/shop/${shop.id}/dashboard`)}
                                            className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black shadow-xl shadow-black/10 hover:bg-indigo-600 dark:hover:bg-indigo-50 transition-all active:scale-95 flex items-center justify-center gap-3 group/btn"
                                        >
                                            OPEN TERMINAL
                                            <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
};

export default WorkerHomePage;