import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import TopNav from './TopNav';
import RoleBasedSidebar from './Sidebar';
import { useAuth } from '../../../hooks/useAuth';
import { useShopStore } from '../../../store/shopStore';
import { useChatListener } from '../../../hooks/useChatListener';
import type { Shop, ShopMembership } from '../../../types/shop.types';

interface DashboardLayoutProps {
    children: React.ReactNode;
    hideSidebar?: boolean;
    hideTopNav?: boolean;
    noPadding?: boolean;
    noMaxWidth?: boolean;
    membership?: ShopMembership | null;
    shop?: Shop;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
    children,
    hideSidebar = false,
    shop,
    hideTopNav = false,
    noPadding = false,
    noMaxWidth = false,
}) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user } = useAuth();
    const { shopId } = useParams<{ shopId: string }>();
    const role = user?.role || 'WORKER';

    // Initialize global chat listener
    useChatListener();

    // WebSocket connection management
    const setActiveShop = useShopStore(state => state.setActiveShop);
    const clearActiveShop = useShopStore(state => state.clearActiveShop);

    /**
     * 🎯 GLOBAL WEBSOCKET CONNECTION
     * Connects when entering a shop and persists across navigation
     */
    useEffect(() => {
        if (!shopId) {
            // No shop selected, clear active shop
            clearActiveShop();
            return;
        }

        // Set this shop as active and connect
        const shopName = shop?.name || 'Shop';

        console.log(`🏪 Entering shop: ${shopName} (${shopId})`);

        // setActiveShop will automatically handle connection
        setActiveShop(shopId, shopName);

        // Cleanup: disconnect when leaving ALL shop pages (going back to homepage)
        return () => {
            // Don't disconnect here - only disconnect when completely leaving shop area
            // This allows connection to persist when navigating between pages
        };
    }, [shopId, shop?.name, setActiveShop, clearActiveShop]); // Include all dependencies

    /**
     * Handle window focus - reconnect if connection dropped
     */
    useEffect(() => {
        const handleFocus = () => {
            const { activeShopId: activeShop, activeShopName, isConnected, connect } = useShopStore.getState();

            // If we have an active shop but no connection, reconnect
            if (activeShop && !isConnected()) {
                console.log('🔄 Window focused - checking connection...');
                const authToken = localStorage.getItem('access_token') || '';
                connect(activeShop, activeShopName || undefined, authToken);
            }
        };

        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, []); // No dependencies needed - uses getState()

    return (
        <div className="min-h-screen w-screen bg-gray-50 dark:bg-gray-950 flex overflow-hidden transition-colors duration-200">
            {/* Role-Based Sidebar - Hidden for Workers */}
            {!hideSidebar && user && user.role !== 'WORKER' && (
                <RoleBasedSidebar
                    isOpen={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                    role={role as any}
                />
            )}

            {/* Main Content Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 min-h-screen relative overflow-y-auto">
                {!hideTopNav && (
                    <TopNav
                        onMenuClick={() => setSidebarOpen(true)}
                        hideMenuButton={hideSidebar || user?.role === 'WORKER'}
                    />
                )}

                <main className={`flex-1 ${noPadding ? 'p-0' : 'sm:p-6 p-8'}`}>
                    <div className={`${noMaxWidth ? 'w-full' : 'max-w-[1600px] mx-auto'} space-y-6`}>
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;