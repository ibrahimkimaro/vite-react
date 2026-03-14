import { useEffect } from 'react';
import { useChatStore } from '../store/chatStore';

export const useChatListener = () => {
    const { addMessage, addRoom, updateUnreadCount } = useChatStore();

    useEffect(() => {
        const handleShopEvent = (event: any) => {
            const data = event.detail;

            switch (data.type) {
                case 'MESSAGE_SENT':
                    if (data.message) {
                        addMessage(data.message);
                    }
                    break;
                case 'CHATROOM_CREATED':
                    if (data.chatroom) {
                        addRoom(data.chatroom);
                    }
                    break;
                case 'MESSAGE_READ':
                    // We could handle read status updates here if needed
                    break;
                case 'USER_TYPING':
                    // Typing indicators 
                    break;
                default:
                    break;
            }
        };

        window.addEventListener('shop-event', handleShopEvent as EventListener);

        // Initial fetch of unread count
        updateUnreadCount();

        return () => {
            window.removeEventListener('shop-event', handleShopEvent as EventListener);
        };
    }, [addMessage, updateUnreadCount]);
};
function addRoom(chatroom: any) {
    throw new Error('Function not implemented.');
}

