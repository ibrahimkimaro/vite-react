import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useNotificationStore } from './notificationStore';

interface WebSocketEvent {
    type: 'SALE_CREATED' | 'SALE_PENDING_CONFIRMATION' | 'SALE_CONFIRMED' | 'MESSAGE_SENT' | 'MESSAGE_READ' | 'USER_TYPING';
    shop_id: string;
    event_id?: string;
    timestamp?: number;
    shop_name?: string;
    product_name?: string;
    total_amount?: number;
    payment_method?: string;
    sale_id?: string;
    created_by?: string;
    // Chat specific fields
    chatroom_id?: string;
    message?: any;
    message_id?: string;
    user_id?: string;
    user_name?: string;
    is_typing?: boolean;
}

interface ShopStore {
    socket: WebSocket | null;
    activeShopId: string | null; // Currently monitoring shop
    activeShopName: string | null;
    isConnecting: boolean;
    reconnectAttempts: number;
    maxReconnectAttempts: number;
    reconnectDelay: number;
    eventHandlers: Set<string>;

    // Actions
    setActiveShop: (shopId: string, shopName: string) => void;
    clearActiveShop: () => void;
    connect: (shopId?: string, shopName?: string, authToken?: string) => void;
    disconnect: () => void;
    isConnected: () => boolean;
}

const WS_CONFIG = {
    MAX_RECONNECT_ATTEMPTS: 5,
    RECONNECT_DELAY: 3000,
    PING_INTERVAL: 30000,
    CONNECTION_TIMEOUT: 10000,
};

// Get WebSocket URL from environment or default to localhost
const getWebSocketUrl = (shopId: string, authToken?: string): string => {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = import.meta.env.VITE_WS_HOST || window.location.hostname;
    const wsPort = import.meta.env.VITE_WS_PORT || '8080';

    let url = `${wsProtocol}//${wsHost}:${wsPort}/ws?shop_id=${encodeURIComponent(shopId)}`;

    if (authToken) {
        url += `&token=${encodeURIComponent(authToken)}`;
    }

    return url;
};

export const useShopStore = create<ShopStore>()(
    persist(
        (set, get) => ({
            socket: null,
            activeShopId: null,
            activeShopName: null,
            isConnecting: false,
            reconnectAttempts: 0,
            maxReconnectAttempts: WS_CONFIG.MAX_RECONNECT_ATTEMPTS,
            reconnectDelay: WS_CONFIG.RECONNECT_DELAY,
            eventHandlers: new Set<string>(),

            /**
             * Set the active shop that user is currently monitoring
             * This will trigger a reconnection to the new shop
             */
            setActiveShop: (shopId: string, shopName: string) => {
                const { activeShopId, socket } = get();

                console.log(`📍 Setting active shop: ${shopName} (${shopId})`);

                // If already connected to this shop, do nothing
                if (activeShopId === shopId && socket?.readyState === WebSocket.OPEN) {
                    console.log(`✅ Already monitoring ${shopName}`);
                    return;
                }

                // Close existing connection if different shop
                if (socket && activeShopId !== shopId) {
                    console.log(`🔄 Switching from ${get().activeShopName} to ${shopName}`);
                    socket.close();
                }

                // Update state and reconnect
                set({ activeShopId: shopId, activeShopName: shopName });

                // Auto-connect to new active shop
                const authToken = localStorage.getItem('access_token') || '';
                get().connect(shopId, shopName, authToken);
            },

            /**
             * Clear active shop and disconnect
             */
            clearActiveShop: () => {
                const { socket } = get();
                console.log('🔴 Clearing active shop');

                if (socket) {
                    socket.close();
                }

                set({
                    socket: null,
                    activeShopId: null,
                    activeShopName: null,
                    isConnecting: false,
                    reconnectAttempts: 0,
                    eventHandlers: new Set<string>(),
                });
            },

            /**
             * Connect to WebSocket for a specific shop
             * If shopId is not provided, uses activeShopId from state
             */
            connect: (shopId?: string, shopName?: string, authToken?: string) => {
                const state = get();

                // Use provided shopId or fall back to activeShopId
                const targetShopId = shopId || state.activeShopId;
                const targetShopName = shopName || state.activeShopName;

                // Validate shopId
                if (!targetShopId || targetShopId.trim() === '') {
                    console.error('❌ No shop ID provided for WebSocket connection');
                    return;
                }

                // If already connected to this shop with an active connection, do nothing
                if (
                    state.socket &&
                    state.activeShopId === targetShopId &&
                    state.socket.readyState === WebSocket.OPEN
                ) {
                    console.log(`✅ Already connected to ${targetShopName || targetShopId}`);
                    return;
                }

                // If currently connecting, prevent duplicate connection attempts
                if (state.isConnecting) {
                    console.log('⏳ Connection attempt already in progress');
                    return;
                }

                // Close existing connection if switching shops or reconnecting
                if (state.socket) {
                    console.log('🔄 Closing existing WebSocket connection');
                    state.socket.close();
                }

                set({ isConnecting: true });

                const wsUrl = getWebSocketUrl(targetShopId, authToken);
                console.log(`🔌 Connecting to WebSocket for ${targetShopName || targetShopId}...`);

                let newSocket: WebSocket;
                let pingInterval: number | null = null;  // Changed from NodeJS.Timeout to number
                let connectionTimeout: number | null = null;  // Changed from NodeJS.Timeout to number

                try {
                    newSocket = new WebSocket(wsUrl);

                    // Connection timeout
                    connectionTimeout = window.setTimeout(() => {
                        if (newSocket.readyState !== WebSocket.OPEN) {
                            console.error('⏱️ WebSocket connection timeout');
                            newSocket.close();
                            set({ isConnecting: false });

                            // Attempt reconnection
                            const { reconnectAttempts, maxReconnectAttempts } = get();
                            if (reconnectAttempts < maxReconnectAttempts) {
                                window.setTimeout(() => {
                                    set({ reconnectAttempts: reconnectAttempts + 1 });
                                    get().connect(targetShopId, targetShopName || undefined, authToken);
                                }, WS_CONFIG.RECONNECT_DELAY);
                            }
                        }
                    }, WS_CONFIG.CONNECTION_TIMEOUT);

                    newSocket.onopen = () => {
                        console.log('═══════════════════════════════════════');
                        console.log(`✅ WebSocket Connected`);
                        console.log(`   Shop: ${targetShopName || targetShopId}`);
                        console.log(`   ID: ${targetShopId}`);
                        console.log('═══════════════════════════════════════');

                        if (connectionTimeout) {
                            window.clearTimeout(connectionTimeout);
                        }

                        set({
                            socket: newSocket,
                            activeShopId: targetShopId,
                            activeShopName: targetShopName || undefined,
                            isConnecting: false,
                            reconnectAttempts: 0,
                        });

                        // Show connection notification
                        const { showToast } = useNotificationStore.getState();
                        showToast(`Connected: ${targetShopName || 'shop'}`, 'success');

                        // Start ping/pong to keep connection alive
                        pingInterval = window.setInterval(() => {
                            if (newSocket.readyState === WebSocket.OPEN) {
                                newSocket.send(JSON.stringify({ type: 'ping' }));
                            }
                        }, WS_CONFIG.PING_INTERVAL);
                    };

                    newSocket.onmessage = (event) => {
                        try {
                            const data = JSON.parse(event.data) as WebSocketEvent;
                            console.log('📬 WebSocket Message Received:', data);

                            // Ignore pong messages
                            if ((data as any).type === 'pong') {
                                return;
                            }

                            // Create unique event ID to prevent duplicate notifications
                            // Use backend event_id if available, otherwise fallback to local generation
                            const eventId = data.event_id || `${data.type}-${data.sale_id || data.message_id || 'no-id'}-${Date.now()}`;
                            const { eventHandlers } = get();

                            // Check if we've already processed this event recently (within 5 seconds)
                            if (eventHandlers.has(eventId)) {
                                console.log('⚠️ Duplicate event ignored:', eventId);
                                return;
                            }

                            // Add to handlers and auto-remove after 5 seconds
                            eventHandlers.add(eventId);
                            window.setTimeout(() => {
                                eventHandlers.delete(eventId);
                                set({ eventHandlers: new Set(eventHandlers) });
                            }, 5000);

                            const { showToast } = useNotificationStore.getState();

                            // Handle different event types with shop context
                            switch (data.type) {
                                case 'SALE_CREATED':
                                    showToast(
                                        `New sale: ${data.product_name}`,
                                        'info'
                                    );
                                    break;
                                case 'SALE_PENDING_CONFIRMATION':
                                    showToast(
                                        `Pending: ${data.product_name}`,
                                        'warning'
                                    );
                                    break;
                                case 'SALE_CONFIRMED':
                                    showToast(
                                        `Payment confirmed`,
                                        'success'
                                    );
                                    break;
                                default:
                                    console.log('❓ Unknown event type:', data.type);
                            }

                            // Dispatch custom event for components to listen
                            window.dispatchEvent(
                                new CustomEvent('shop-event', { detail: data })
                            );
                        } catch (err) {
                            console.error('❌ WebSocket Message Error:', err);
                        }
                    };

                    newSocket.onclose = (event) => {
                        console.log('🔌 WebSocket connection closed', {
                            code: event.code,
                            reason: event.reason,
                            wasClean: event.wasClean,
                        });

                        if (pingInterval) {
                            window.clearInterval(pingInterval);
                        }

                        if (connectionTimeout) {
                            window.clearTimeout(connectionTimeout);
                        }

                        set({
                            socket: null,
                            isConnecting: false
                        });

                        // Auto-reconnect if connection was not closed cleanly
                        // AND we still have an activeShopId (user hasn't logged out)
                        const { reconnectAttempts, maxReconnectAttempts, activeShopId } = get();
                        if (!event.wasClean && activeShopId && reconnectAttempts < maxReconnectAttempts) {
                            const delay = WS_CONFIG.RECONNECT_DELAY * Math.pow(2, reconnectAttempts);
                            console.log(`🔄 Reconnecting in ${delay}ms (attempt ${reconnectAttempts + 1}/${maxReconnectAttempts})`);

                            window.setTimeout(() => {
                                set({ reconnectAttempts: reconnectAttempts + 1 });
                                get().connect(targetShopId, targetShopName || undefined, authToken);
                            }, delay);
                        } else if (reconnectAttempts >= maxReconnectAttempts) {
                            const { showToast } = useNotificationStore.getState();
                            showToast('Connection lost. Please refresh the page.', 'error');
                        }
                    };

                    newSocket.onerror = (error) => {
                        console.error('❌ WebSocket Error:', error);

                        // Show user-friendly error notification on final attempt
                        const { reconnectAttempts } = get();
                        if (reconnectAttempts >= WS_CONFIG.MAX_RECONNECT_ATTEMPTS - 1) {
                            const { showToast } = useNotificationStore.getState();
                            showToast('Unable to connect to real-time updates', 'error');
                        }
                    };

                } catch (error) {
                    console.error('❌ Failed to create WebSocket:', error);
                    set({ isConnecting: false });
                }
            },

            /**
             * Manually disconnect WebSocket
             */
            disconnect: () => {
                const { socket } = get();
                if (socket) {
                    console.log('🔴 Manually disconnecting WebSocket');
                    socket.close(1000, 'Client disconnecting');
                }
                set({
                    socket: null,
                    isConnecting: false,
                    reconnectAttempts: 0,
                    eventHandlers: new Set<string>(),
                });
            },

            /**
             * Check if WebSocket is currently connected
             */
            isConnected: () => {
                const { socket } = get();
                return socket !== null && socket.readyState === WebSocket.OPEN;
            },
        }),
        {
            name: 'shop-websocket-storage',
            // Only persist activeShopId and activeShopName, not the socket itself
            partialize: (state) => ({
                activeShopId: state.activeShopId,
                activeShopName: state.activeShopName,
            }),
        }
    )
);