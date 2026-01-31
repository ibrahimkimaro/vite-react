import { create } from 'zustand';
import { useNotificationStore } from './notificationStore';

interface WebSocketEvent {
    type: 'SALE_CREATED' | 'SALE_PENDING_CONFIRMATION' | 'SALE_CONFIRMED';
    shop_id: string;
    product_name?: string;
    total_amount?: number;
    payment_method?: string;
    sale_id?: string;
    created_by?: string;
}

interface ShopStore {
    socket: WebSocket | null;
    currentShopId: string | null;
    connect: (shopId: string) => void;
    disconnect: () => void;
}

export const useShopStore = create<ShopStore>((set, get) => ({
    socket: null,
    currentShopId: null,

    connect: (shopId: string) => {
        const { socket, currentShopId } = get();

        // If already connected to this shop, do nothing
        if (socket && currentShopId === shopId && socket.readyState === WebSocket.OPEN) {
            return;
        }

        // Close existing connection
        if (socket) {
            socket.close();
        }

        const wsUrl = `ws://localhost:8080/ws?shop_id=${shopId}`;
        const newSocket = new WebSocket(wsUrl);

        newSocket.onopen = () => {
            console.log('***************************************')
            console.log(`Connected to WebSocket for shop: ${shopId}`);
            console.log('***************************************')
            set({ socket: newSocket, currentShopId: shopId });
        };

        newSocket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data) as WebSocketEvent;
                const { showToast } = useNotificationStore.getState();

                if (data.type === 'SALE_CREATED') {
                    showToast(`New sale: ${data.product_name} (${data.total_amount?.toLocaleString()})`, 'info');
                } else if (data.type === 'SALE_PENDING_CONFIRMATION') {
                    showToast(`Payment Confirmation Required: ${data.product_name}`, 'warning');
                } else if (data.type === 'SALE_CONFIRMED') {
                    showToast('Payment confirmed!', 'success');
                }

                // Dispatch a custom event so components can listen if they need to refresh data
                window.dispatchEvent(new CustomEvent('shop-event', { detail: data }));

            } catch (err) {
                console.error('WS Message Error:', err);
            }
        };

        newSocket.onclose = () => {
            console.log('WebSocket connection closed');
            set({ socket: null, currentShopId: null });
        };

        newSocket.onerror = (error) => {
            console.error('WebSocket Error:', error);
        };
    },

    disconnect: () => {
        const { socket } = get();
        if (socket) {
            socket.close();
        }
        set({ socket: null, currentShopId: null });
    }
}));
