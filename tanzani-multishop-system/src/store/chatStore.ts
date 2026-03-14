import { create } from 'zustand';
import type { ChatRoom, Message } from '../types/communication.types';
import { communicationService } from '../services/communicationService';
import { useNotificationStore } from './notificationStore';

interface ChatStore {
    rooms: ChatRoom[];
    activeRoom: ChatRoom | null;
    messages: Message[];
    loading: boolean;
    error: string | null;
    unreadCount: number;

    // Actions
    fetchRooms: (shopId: string) => Promise<void>;
    fetchMessages: (chatroomId: string) => Promise<void>;
    setActiveRoom: (room: ChatRoom | null) => void;
    sendMessage: (chatroomId: string, content: string, attachment?: File) => Promise<void>;
    markRoomAsRead: (chatroomId: string) => Promise<void>;
    addMessage: (message: Message) => void;
    addRoom: (room: ChatRoom) => void;
    updateUnreadCount: () => Promise<void>;
}

export const useChatStore = create<ChatStore>((set, get) => ({
    rooms: [],
    activeRoom: null,
    messages: [],
    loading: false,
    error: null,
    unreadCount: 0,

    fetchRooms: async (shopId: string) => {
        set({ loading: true, error: null });
        try {
            const rooms = await communicationService.getChatRooms(shopId);
            set({ rooms, loading: false });
        } catch (error) {
            set({ error: 'Failed to fetch chat rooms', loading: false });
        }
    },

    fetchMessages: async (chatroomId: string) => {
        set({ loading: true, error: null });
        try {
            const messages = await communicationService.getMessages(chatroomId);
            set({ messages, loading: false });
        } catch (error) {
            set({ error: 'Failed to fetch messages', loading: false });
        }
    },

    setActiveRoom: (room: ChatRoom | null) => {
        set({ activeRoom: room });
        if (room) {
            get().fetchMessages(room.id);
            get().markRoomAsRead(room.id);
        }
    },

    sendMessage: async (chatroomId: string, content: string, attachment?: File) => {
        try {
            const newMessage = await communicationService.sendMessage({
                chatroom_id: chatroomId,
                content,
                attachment
            });
            // The message will be added via WebSocket event, but we can also add it optimistically or just wait for the event.
            // Following the logic in the prompt, we should append it to the UI.
            set(state => ({
                messages: [...state.messages, newMessage]
            }));
        } catch (error) {
            set({ error: 'Failed to send message' });
        }
    },

    markRoomAsRead: async (chatroomId: string) => {
        try {
            await communicationService.markChatRoomAsRead(chatroomId);

            // Get current unread notifications and filter out those for this chatroom
            const shopId = get().activeRoom?.shop;
            if (shopId) {
                const notifications = await communicationService.getNotifications(shopId);
                const relatedNotifications = notifications.filter(n => n.type === 'MESSAGE' && n.chatroom === chatroomId && !n.is_read);

                // Mark each related notification as read
                for (const notification of relatedNotifications) {
                    await communicationService.markNotificationAsRead(notification.id);
                }
            }

            // Update the room's unread count locally
            set(state => ({
                rooms: state.rooms.map(room =>
                    room.id === chatroomId ? { ...room, unread_count: 0 } : room
                )
            }));
            await get().updateUnreadCount();
        } catch (error) {
            console.error('Failed to mark room as read:', error);
        }
    },

    addMessage: (message: Message) => {
        const { activeRoom } = get();
        const chatroomId = message.chatroom_id || (message as any).chatroom;

        // Only append to messages if it's for the currently active room
        if (activeRoom && chatroomId === activeRoom.id) {
            set(state => {
                // Prevent duplicates (e.g. from optimistic update or multiple listeners)
                const exists = state.messages.some(msg => msg.id === message.id);
                if (exists) return state;
                return { messages: [...state.messages, message] };
            });
        }

        // Update the room list last message and unread count
        set(state => ({
            rooms: state.rooms.map(room => {
                if (room.id === chatroomId) {
                    const isFromActiveRoom = activeRoom?.id === room.id;
                    return {
                        ...room,
                        last_message: message,
                        unread_count: isFromActiveRoom ? 0 : (room.unread_count || 0) + 1
                    };
                }
                return room;
            })
        }));

        // Show global notification if not in the room and it's from someone else
        const chatroomId_v2 = message.chatroom_id || (message as any).chatroom;
        if (!activeRoom || chatroomId_v2 !== activeRoom.id) {
            const currentUserId = localStorage.getItem('user_id');
            // Check sender ID safety
            if (message.sender?.id && message.sender.id !== currentUserId) {
                const { showToast } = useNotificationStore.getState();
                showToast(`New message from ${message.sender?.full_name || 'Team'}: ${message.content.substring(0, 30)}...`, 'info');
            }
            get().updateUnreadCount();
        }
    },

    addRoom: (room: ChatRoom) => {
        set(state => {
            const exists = state.rooms.some(r => r.id === room.id);
            if (exists) return state;
            return { rooms: [room, ...state.rooms] };
        });
    },

    updateUnreadCount: async () => {
        try {
            const { unread_count } = await communicationService.getUnreadNotificationsCount();
            set({ unreadCount: unread_count });
        } catch (error) {
            console.error('Failed to update unread count:', error);
        }
    }
}));
