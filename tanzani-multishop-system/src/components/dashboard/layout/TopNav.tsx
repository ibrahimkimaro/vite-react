import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Bell,
    Menu,
    ChevronDown,
    User,
    Store,
    Check,
    Settings,
    Palette,
    LogOut,
    Moon,
    Sun,
    Monitor,
    MessageSquare
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ThemeToggle from '../../../providers/ThemeToggle';
import { useAuth } from '../../../hooks/useAuth';
import { useTheme } from '../../../providers/themeProviders';
import api from '../../../lib/api';
import NotificationPanel from '../../NotificationPanel';
import { useChatStore } from '../../../store/chatStore';

interface TopNavProps {
    onMenuClick: () => void;
    hideMenuButton?: boolean;
}

interface Shop {
    id: string;
    name: string;
    city: string;
}



const TopNav: React.FC<TopNavProps> = ({ onMenuClick, hideMenuButton = false }) => {
    const { useProfile, logout } = useAuth();
    const { theme, setTheme } = useTheme();
    const { data: profile } = useProfile();
    const navigate = useNavigate();
    const { shopId } = useParams();
    const [shops, setShops] = useState<Shop[]>([]);
    const [isShopSelectorOpen, setIsShopSelectorOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const shopDropdownRef = useRef<HTMLDivElement>(null);
    const profileDropdownRef = useRef<HTMLDivElement>(null);
    const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);

    const getBasePrefix = () => {
        if (profile?.role === 'OWNER') return 'shopOwner';
        if (profile?.role === 'MANAGER') return 'manager';
        if (profile?.role === 'WORKER') return 'worker';
        return 'dashboard';
    };
    const basePrefix = getBasePrefix();
    const isWorker = profile?.role === 'WORKER';
    const currentShop = shops.find(s => s.id === shopId) || shops[0];
    const { unreadCount, updateUnreadCount } = useChatStore();

    // Removal of loading and fetchNotifications as they were unused or duplicated
    useEffect(() => {
        if (!shopId) return;
        updateUnreadCount();
    }, [shopId, updateUnreadCount]);

    useEffect(() => {
        const fetchShops = async () => {
            try {
                const response = await api.get('/api/shops/');
                setShops(response.data);
            } catch (error) {
                console.error('Error fetching shops:', error);
            }
        };
        fetchShops();

        const handleClickOutside = (event: MouseEvent) => {
            if (shopDropdownRef.current && !shopDropdownRef.current.contains(event.target as Node)) {
                setIsShopSelectorOpen(false);
            }
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleShopSelect = (selectedShopId: string) => {
        setIsShopSelectorOpen(false);
        navigate(`/shop/${selectedShopId}/dashboard`);
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };


    const openNotificationPanel = () => {
        setIsNotificationPanelOpen(true);
    };

    return (
        <>
            {
                isNotificationPanelOpen && (
                    <NotificationPanel isOpen={isNotificationPanelOpen} onClose={function (): void {
                        setIsNotificationPanelOpen(false);
                    }} />
                )
            }


            <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-200">

                <div className="flex items-center gap-4">
                    {!hideMenuButton && (
                        <button
                            onClick={onMenuClick}
                            className="p-2 -ml-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden text-gray-600 dark:text-gray-400 transition-colors"
                            aria-label="Open Menu"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                    )}



                    {/* Shop Selector Dropdown - Hidden for Workers */}
                    {!isWorker && (
                        <div className="relative" ref={shopDropdownRef}>
                            <button
                                onClick={() => setIsShopSelectorOpen(!isShopSelectorOpen)}
                                className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all group"
                            >
                                <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                                    <Store className="w-3.5 h-3.5" />
                                </div>
                                <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate max-w-[120px]">
                                    {currentShop?.name || 'Loading...'}
                                </span>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isShopSelectorOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isShopSelectorOpen && (
                                <div className="absolute top-full mt-2 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl py-2 overflow-hidden animate-in fade-in slide-in-from-top-2">
                                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Switch Shop</span>
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto">
                                        {shops.map((shop) => (
                                            <button
                                                key={shop.id}
                                                onClick={() => handleShopSelect(shop.id)}
                                                className={`w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left ${shop.id === shopId ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''}`}
                                            >
                                                <div className="flex flex-col">
                                                    <span className={`text-sm font-bold ${shop.id === shopId ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-200'}`}>
                                                        {shop.name}
                                                    </span>
                                                    <span className="text-xs text-gray-500 dark:text-gray-500">{shop.city}</span>
                                                </div>
                                                {shop.id === shopId && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Search - Hidden for Workers */}
                {!isWorker && (
                    <div className="flex-1 max-w-xl mx-4 hidden md:block">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search dashboard..."
                                className="w-full pl-10 pr-4 py-2 bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 dark:text-gray-200 transition-all"
                            />
                        </div>
                    </div>
                )}

                {/* Right Actions */}
                <div className="flex items-center gap-2 sm:gap-4">
                    {!isWorker && (
                        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-full">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shadow-sm shadow-amber-500/50" />
                            <span className="text-xs font-bold text-amber-700 dark:text-amber-400">PRO PLAN</span>
                        </div>
                    )}

                    <div className="flex items-center gap-2 sm:gap-4">

                        <div className="relative group">
                            <button
                                onClick={() => navigate(`/shop/${shopId}/chat`)}
                                className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all"
                            >
                                <MessageSquare className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="relative group">
                            <button className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all"
                                onClick={openNotificationPanel}
                            >
                                <Bell className="w-6 h-6" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1.5 flex items-center justify-center bg-red-600 text-white text-[10px] font-bold rounded-full border-2 border-white dark:border-gray-900 shadow-sm animate-in fade-in zoom-in">
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </button>
                        </div>

                        <div className="h-8 w-px bg-gray-200 dark:bg-gray-800 hidden sm:block"></div>

                        <div className="relative" ref={profileDropdownRef}>
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className={`flex items-center gap-3 p-1 pr-3 rounded-xl transition-all group ${isProfileOpen ? 'bg-indigo-50 dark:bg-indigo-900/20' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                            >
                                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform overflow-hidden shadow-sm">
                                    {profile?.profile_picture ? (
                                        <img src={profile.profile_picture} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-4 h-4" />
                                    )}
                                </div>
                                <div className="hidden md:block text-left">
                                    <p className="text-xs font-bold text-gray-900 dark:text-white truncate max-w-[100px]">
                                        {profile?.full_name?.split(' ')[0] || 'User'}
                                    </p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1">
                                        Account <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
                                    </p>
                                </div>
                            </button>

                            <AnimatePresence>
                                {isProfileOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl py-2 overflow-hidden"
                                    >
                                        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                                            <p className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest leading-none mb-1">Signed in as</p>
                                            <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{profile?.email}</p>
                                        </div>

                                        <div className="p-2 space-y-1">
                                            <button
                                                onClick={() => { navigate(`/${basePrefix}/settings/user`); setIsProfileOpen(false); }}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-gray-400 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition-all group"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center group-hover:bg-white dark:group-hover:bg-gray-700">
                                                    <User className="w-4 h-4" />
                                                </div>
                                                User Account
                                            </button>

                                            <button
                                                onClick={() => { navigate(`/${basePrefix}/settings/app`); setIsProfileOpen(false); }}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-gray-400 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition-all group"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center group-hover:bg-white dark:group-hover:bg-gray-700">
                                                    <Palette className="w-4 h-4" />
                                                </div>
                                                App Preferences
                                            </button>

                                            {shopId && (
                                                <button
                                                    onClick={() => { navigate(`/${basePrefix}/shop/${shopId}/settings`); setIsProfileOpen(false); }}
                                                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-gray-400 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition-all group"
                                                >
                                                    <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center group-hover:bg-white dark:group-hover:bg-gray-700">
                                                        <Settings className="w-4 h-4" />
                                                    </div>
                                                    Shop Settings
                                                </button>
                                            )}
                                        </div>

                                        <div className="hidden sm:block">
                                            <ThemeToggle />
                                        </div>

                                        <div className="p-2 mt-1 border-t border-gray-100 dark:border-gray-800 sm:hidden">
                                            <div className="px-3 py-2">
                                                <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Display Theme</p>
                                                <div className="grid grid-cols-3 gap-1 p-1 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                                                    {[
                                                        { id: 'light', icon: Sun, label: 'Light' },
                                                        { id: 'dark', icon: Moon, label: 'Dark' },
                                                        { id: 'system', icon: Monitor, label: 'System' }
                                                    ].map((t) => (
                                                        <button
                                                            key={t.id}
                                                            onClick={() => setTheme(t.id as any)}
                                                            className={`flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${theme === t.id
                                                                ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                                                : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                                                                }`}
                                                        >
                                                            <t.icon className="w-4 h-4" />
                                                            <span className="text-[9px] font-bold">{t.label}</span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-2 mt-1 border-t border-gray-100 dark:border-gray-800">
                                            <button
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all group"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center group-hover:bg-white dark:group-hover:bg-gray-700">
                                                    <LogOut className="w-4 h-4" />
                                                </div>
                                                Sign Out
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </header>
        </>
    );
};

export default TopNav;
