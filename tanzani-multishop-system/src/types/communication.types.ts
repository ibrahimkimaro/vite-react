import type { User } from './auth.types.tsx';

export interface ChatRoom {
    id: string;
    shop: string;
    name: string;
    participants: User[];
    participant_ids?: string[];
    created_at: string;
    updated_at: string;
    is_active: boolean;
    last_message: Message | null;
    unread_count: number;
}

export interface Message {
    id: string;
    chatroom_id: string;
    sender: User;
    content: string;
    created_at: string;
    is_read: boolean;
    read_by: string[];
    is_deleted: boolean;
    file_url?: string;
    file_name?: string;
    file_type?: string;
    metadata?: any;
}

export interface Notification {
    id: string;
    type: 'MESSAGE' | 'SYSTEM' | 'SALE' | 'LOW_STOCK';
    title?: string;
    message?: string;
    content: string;
    is_read: boolean;
    created_at: string;
    chatroom?: string;
    metadata?: any;
    data?: any;
}

export interface CreateChatRoomRequest {
    name: string;
    shop: string;
    participants: string[];
}

export interface SendMessageRequest {
    chatroom_id: string;
    content?: string;
    attachment?: File;
}
