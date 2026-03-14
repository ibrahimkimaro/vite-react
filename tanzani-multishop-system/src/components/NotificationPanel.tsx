import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell,
    X,
    CheckCheck,
    ShoppingCart,
    AlertTriangle,
    MessageSquare,
    Info,
    Trash2
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { communicationService } from '../services/communicationService';

interface Notification {
    id: string;
    user: string;
    shop: string;
    type: 'MESSAGE' | 'SALE' | 'LOW_STOCK' | 'SYSTEM';
    chatroom?: string;
    title: string;
    message: string;
    is_read: boolean;
    metadata: any;
    created_at: string;
}

const NotificationPanel: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
    isOpen,
    onClose,
}) => {
    const navigate = useNavigate();
    // const activeShopId = useShopStore(state => state.activeShopId);
    const { shopId } = useParams<{ shopId: string }>();


    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState<'ALL' | 'MESSAGE' | 'SALE' | 'LOW_STOCK' | 'SYSTEM'>('ALL');
    const [unreadCount, setUnreadCount] = useState(0);

    // Fetch notifications
    const fetchNotifications = async () => {
        if (!shopId) return;

        try {
            setLoading(true);
            const data = await communicationService.getNotifications(shopId);
            setNotifications(data as any);

            // Count unread
            const unread = data.filter((n: any) => !n.is_read).length;
            setUnreadCount(unread);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    // Mark notification as read
    const markAsRead = async (notificationId: string) => {
        try {
            await communicationService.markNotificationAsRead(notificationId);

            setNotifications(prev =>
                prev.map(n =>
                    n.id === notificationId ? { ...n, is_read: true } : n
                )
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    // Mark all as read
    const markAllAsRead = async () => {
        try {
            await communicationService.markAllNotificationsAsRead(shopId!);

            setNotifications(prev =>
                prev.map(n => ({ ...n, is_read: true }))
            );
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    // Delete notification
    const deleteNotification = async (notificationId: string) => {
        try {
            await communicationService.deleteNotification(notificationId);
            setNotifications(prev => prev.filter(n => n.id !== notificationId));
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    };

    // Handle notification click
    const handleNotificationClick = (notification: Notification) => {
        markAsRead(notification.id);

        // Navigate based on notification type
        if (notification.type === 'MESSAGE' && notification.chatroom) {
            navigate(`/shopOwner/shop/${shopId}/chat/${notification.chatroom}`);
            onClose();
        } else if (notification.type === 'SALE' && notification.metadata?.sale_id) {
            navigate(`/shopOwner/shop/${shopId}/sales`);
            onClose();
        } else if (notification.type === 'LOW_STOCK' && notification.metadata?.product_id) {
            navigate(`/shopOwner/shop/${shopId}/products`);
            onClose();
        }
    };

    // WebSocket event handler for real-time notifications
    useEffect(() => {
        const handleNotificationEvent = (event: CustomEvent) => {
            const data = event.detail;

            if (data.type === 'NOTIFICATION_CREATED' && data.shop_id === shopId) {
                // Add new notification
                setNotifications(prev => [data.notification, ...prev]);
                setUnreadCount(prev => prev + 1);
            } else if (data.type === 'NOTIFICATION_READ' && data.shop_id === shopId) {
                // Update read status
                setNotifications(prev =>
                    prev.map(n =>
                        n.id === data.notification_id ? { ...n, is_read: true } : n
                    )
                );
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
        };

        window.addEventListener('shop-event', handleNotificationEvent as EventListener);
        return () => window.removeEventListener('shop-event', handleNotificationEvent as EventListener);
    }, [shopId]);

    // Fetch on open
    useEffect(() => {
        if (isOpen && shopId) {
            fetchNotifications();
        }
    }, [isOpen, shopId]);

    // Get icon for notification type
    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'MESSAGE':
                return <MessageSquare className="w-5 h-5" />;
            case 'SALE':
                return <ShoppingCart className="w-5 h-5" />;
            case 'LOW_STOCK':
                return <AlertTriangle className="w-5 h-5" />;
            case 'SYSTEM':
                return <Info className="w-5 h-5" />;
            default:
                return <Bell className="w-5 h-5" />;
        }
    };

    // Get color for notification type
    const getNotificationColor = (type: string) => {
        switch (type) {
            case 'MESSAGE':
                return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
            case 'SALE':
                return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400';
            case 'LOW_STOCK':
                return 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400';
            case 'SYSTEM':
                return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
            default:
                return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400';
        }
    };

    // Format time ago
    const formatTimeAgo = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInMs = now.getTime() - date.getTime();
        const diffInMins = Math.floor(diffInMs / (1000 * 60));
        const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

        if (diffInMins < 1) return 'Just now';
        if (diffInMins < 60) return `${diffInMins}m ago`;
        if (diffInHours < 24) return `${diffInHours}h ago`;
        if (diffInDays < 7) return `${diffInDays}d ago`;
        return date.toLocaleDateString();
    };

    // Filter notifications
    const filteredNotifications = notifications.filter(n =>
        filter === 'ALL' || n.type === filter
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
                        onClick={onClose}
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 20 }}
                        className="fixed right-0 top-0 h-full w-full sm:w-[480px] bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                            <div className="flex items-center gap-3">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    Notifications
                                </h2>
                                {unreadCount > 0 && (
                                    <span className="px-2 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full">
                                        {unreadCount}
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Filters */}
                        <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
                            {['ALL', 'MESSAGE', 'SALE', 'LOW_STOCK', 'SYSTEM'].map((type) => (
                                <button
                                    key={type}
                                    onClick={() => setFilter(type as any)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${filter === type
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                                        }`}
                                >
                                    {type.replace('_', ' ')}
                                </button>
                            ))}
                        </div>

                        {/* Actions */}
                        {unreadCount > 0 && (
                            <div className="px-6 py-3 border-b border-gray-200 dark:border-gray-800">
                                <button
                                    onClick={markAllAsRead}
                                    className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                                >
                                    <CheckCheck className="w-4 h-4" />
                                    Mark all as read
                                </button>
                            </div>
                        )}

                        {/* Notifications List */}
                        <div className="flex-1 overflow-y-auto">
                            {loading ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                                </div>
                            ) : filteredNotifications.length > 0 ? (
                                <div className="divide-y divide-gray-200 dark:divide-gray-800">
                                    {filteredNotifications.map((notification) => (
                                        <motion.div
                                            key={notification.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer ${!notification.is_read ? 'bg-indigo-50/30 dark:bg-indigo-900/10' : ''
                                                }`}
                                            onClick={() => handleNotificationClick(notification)}
                                        >
                                            <div className="flex items-start gap-4">
                                                {/* Icon */}
                                                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getNotificationColor(notification.type)}`}>
                                                    {getNotificationIcon(notification.type)}
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                                                            {notification.title}
                                                        </h3>
                                                        {!notification.is_read && (
                                                            <div className="w-2 h-2 bg-indigo-600 rounded-full flex-shrink-0 mt-1" />
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                                        {notification.message}
                                                    </p>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <span className="text-xs text-gray-500 dark:text-gray-500">
                                                            {formatTimeAgo(notification.created_at)}
                                                        </span>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                deleteNotification(notification.id);
                                                            }}
                                                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-center px-6">
                                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                        <Bell className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                        No notifications
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        You're all caught up! Check back later.
                                    </p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default NotificationPanel;