import api from '../lib/api';
import type {
    ChatRoom,
    Message,
    Notification,
    CreateChatRoomRequest,
    SendMessageRequest
} from '../types/communication.types';

const BASE_URL = '/api/communication';

export const communicationService = {
    // Chat Rooms
    getChatRooms: async (shopId: string): Promise<ChatRoom[]> => {
        const response = await api.get(`${BASE_URL}/chatrooms/?shop=${shopId}`);
        return response.data;
    },

    createChatRoom: async (data: CreateChatRoomRequest): Promise<ChatRoom> => {
        const response = await api.post(`${BASE_URL}/chatrooms/`, data);
        return response.data;
    },

    getChatRoomDetails: async (id: string): Promise<ChatRoom> => {
        const response = await api.get(`${BASE_URL}/chatrooms/${id}/`);
        return response.data;
    },

    getShopMembers: async (shopId: string): Promise<any[]> => {
        const response = await api.get(`/api/shops/${shopId}/members/`);
        // Handle potential pagination `{ results: [...] }`
        if (response.data && response.data.results) {
            return response.data.results;
        }
        return Array.isArray(response.data) ? response.data : [];
    },

    addParticipant: async (chatroomId: string, userId: string): Promise<void> => {
        await api.post(`${BASE_URL}/chatrooms/${chatroomId}/add_participant/`, { user_id: userId });
    },

    // Messages
    getMessages: async (chatroomId: string): Promise<Message[]> => {
        const response = await api.get(`${BASE_URL}/messages/?chatroom_id=${chatroomId}`);
        return response.data;
    },

    sendMessage: async (data: SendMessageRequest): Promise<Message> => {
        if (data.attachment) {
            const formData = new FormData();
            formData.append('chatroom_id', data.chatroom_id);
            if (data.content) formData.append('content', data.content);
            formData.append('attachment', data.attachment);

            const response = await api.post(`${BASE_URL}/messages/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        }
        const response = await api.post(`${BASE_URL}/messages/`, data);
        return response.data;
    },

    markMessageAsRead: async (id: string): Promise<void> => {
        await api.patch(`${BASE_URL}/messages/${id}/mark_as_read/`);
    },

    markChatRoomAsRead: async (chatroomId: string): Promise<void> => {
        await api.post(`${BASE_URL}/messages/mark_chatroom_as_read/`, { chatroom_id: chatroomId });
    },

    // Notifications
    getNotifications: async (shopId?: string): Promise<Notification[]> => {
        const url = shopId ? `${BASE_URL}/notifications/?shop=${shopId}` : `${BASE_URL}/notifications/`;
        const response = await api.get(url);
        return response.data;
    },

    markNotificationAsRead: async (id: string): Promise<void> => {
        await api.patch(`${BASE_URL}/notifications/${id}/mark_as_read/`);
    },

    markAllNotificationsAsRead: async (shopId: string): Promise<void> => {
        await api.post(`${BASE_URL}/notifications/mark_all_read/`, { shop: shopId });
    },

    deleteNotification: async (id: string): Promise<void> => {
        await api.delete(`${BASE_URL}/notifications/${id}/`);
    },

    getUnreadNotificationsCount: async (): Promise<{ unread_count: number }> => {
        const response = await api.get(`${BASE_URL}/notifications/unread_count/`);
        return response.data;
    }
};
