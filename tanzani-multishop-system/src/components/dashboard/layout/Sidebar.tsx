import React from 'react';
import { NavLink, useParams } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    BookOpen,
    Users,
    CreditCard,
    Settings,
    X,
    Store,
    ArrowLeft,
    BarChart3,
    UserPlus,
    LogOut,
    User,
    MessageSquare
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
    role: 'OWNER' | 'MANAGER' | 'WORKER';
}

const RoleBasedSidebar: React.FC<SidebarProps> = ({ isOpen, onClose, role }) => {
    const { shopId } = useParams<{ shopId: string }>();
    const { logout, useProfile } = useAuth();
    const { data: profile } = useProfile();

    const getNavGroups = () => {
        const basePrefix = role === 'OWNER' ? 'shopOwner' : role === 'MANAGER' ? 'manager' : 'worker';

        const mainItems = [
            { icon: LayoutDashboard, label: 'Dashboard', path: `/${basePrefix}/shop/${shopId}/dashboard` },
            { icon: ShoppingCart, label: role === 'WORKER' ? 'Record Sale' : 'Sales', path: `/${basePrefix}/shop/${shopId}/sales` },
            { icon: Package, label: 'Products', path: `/${basePrefix}/shop/${shopId}/products` },
            // { icon: MessageSquare, label: 'Chat', path: `/${basePrefix}/shop/${shopId}/chat` },
        ];

        const operationsItems = [];
        if (role === 'OWNER' || role === 'MANAGER') {
            operationsItems.push({ icon: BookOpen, label: 'Ledger', path: `/${basePrefix}/shop/${shopId}/ledger` });
            operationsItems.push({ icon: BarChart3, label: 'Reports', path: `/${basePrefix}/shop/${shopId}/reports` });
            operationsItems.push({ icon: Users, label: role === 'OWNER' ? 'Staff / Users' : 'Team', path: `/${basePrefix}/shop/${shopId}/${role === 'OWNER' ? 'users' : 'team'}` });
            operationsItems.push({ icon: MessageSquare, label: 'Chat', path: `/${basePrefix}/shop/${shopId}/chat` });
        }
        if (role === 'MANAGER' || role === 'OWNER') {
            operationsItems.push({ icon: UserPlus, label: 'Invite Worker', path: `/${basePrefix}/shop/${shopId}/invite` });

        }

        const settingsItems = [];
        if (role === 'OWNER' || role === 'MANAGER') {
            settingsItems.push({ icon: Settings, label: 'Shop Details', path: `/${basePrefix}/shop/${shopId}/settings` });
        }
        if (role === 'OWNER') {
            settingsItems.push({ icon: CreditCard, label: 'Billing', path: `/${basePrefix}/shop/${shopId}/subscription` });
        }

        return [
            { title: 'Main', items: mainItems },
            { title: 'Operations', items: operationsItems },
            { title: 'System', items: settingsItems },
        ];
    };

    const navGroups = getNavGroups();

    const SidebarContent = (
        <div className="flex flex-col h-full bg-white dark:bg-gray-900 overflow-hidden">
            {/* Logo Section */}
            <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                        <Store className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-lg tracking-tight text-gray-900 dark:text-white">ShopMaster</span>
                </div>
                <button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden text-gray-500"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Navigation Section */}
            <nav className="flex-1 overflow-y-auto p-4 space-y-8 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800">
                {navGroups.map((group, idx) => group.items.length > 0 && (
                    <div key={idx} className="space-y-2">
                        <h3 className="px-4 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                            {group.title}
                        </h3>
                        <div className="space-y-1">
                            {group.items.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => window.innerWidth < 1024 && onClose()}
                                    className={({ isActive }) => `
                                        flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group
                                        ${isActive
                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                                            : 'text-gray-600 dark:text-gray-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400'
                                        }
                                    `}
                                >
                                    <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110`} />
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer Section - Profile & Actions */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
                <div className="flex flex-col gap-2">
                    <NavLink
                        to={role === 'OWNER' ? '/shopOwner/dashboard' : '/manager/dashboard'}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Switch Shop</span>
                    </NavLink>

                    <button
                        onClick={() => logout()}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                    </button>

                    <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-800">
                        <NavLink
                            to={`/${role === 'OWNER' ? 'shopOwner' : 'manager'}/settings/user`}
                            className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                        >
                            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 overflow-hidden group-hover:scale-110 transition-transform">
                                {profile?.profile_picture ? (
                                    <img src={profile.profile_picture} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-4 h-4" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                    {profile?.full_name || 'User'}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    Account Settings
                                </p>
                            </div>
                        </NavLink>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile Sidebar (Slide-over) */}
            <div className={`
                fixed inset-0 z-50 lg:hidden transition-opacity duration-300
                ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
            `}>
                <div
                    className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                    onClick={onClose}
                />
                <aside className={`
                    absolute top-0 left-0 h-full w-72 max-w-[80vw] shadow-2xl transition-transform duration-300 ease-in-out
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}>
                    {SidebarContent}
                </aside>
            </div>

            {/* Desktop Sidebar (Persistent) */}
            <aside className="hidden lg:block w-72 h-screen sticky top-0 border-r border-gray-200 dark:border-gray-800 shrink-0">
                {SidebarContent}
            </aside>
        </>
    );
};

export default RoleBasedSidebar;