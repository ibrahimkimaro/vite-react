import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageSquare,
    Search,
    Plus,
    X,
    Check,
} from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import { useNotificationStore } from '../store/notificationStore';
import { communicationService } from '../services/communicationService';
import DashboardLayout from '../components/dashboard/layout/DashboardLayout';
import MessageChat from './messageChat';
import type { ShopMembership } from '../types/shop.types';
import { useAuth } from '../hooks/useAuth';

const ChatPage: React.FC = () => {
    const { shopId, chatroomId } = useParams<{ shopId: string; chatroomId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const {
        rooms,
        activeRoom,
        fetchRooms,
        setActiveRoom,
        loading
    } = useChatStore();

    const [searchQuery, setSearchQuery] = useState('');
    const [showNewChat, setShowNewChat] = useState(false);
    const [availableUsers, setAvailableUsers] = useState<ShopMembership[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [newChatName, setNewChatName] = useState('');
    const [creating, setCreating] = useState(false);

    // Fetch available users for new chat
    const fetchAvailableUsers = async () => {
        if (!shopId) return;
        try {
            const data = await communicationService.getShopMembers(shopId);
            setAvailableUsers(data || []);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    useEffect(() => {
        if (shopId) {
            fetchRooms(shopId);
            fetchAvailableUsers();
        }
    }, [shopId]); // Only fetch when shopId changes

    // Sync activeRoom with URL parameter
    useEffect(() => {
        if (chatroomId && rooms.length > 0) {
            const room = rooms.find(r => r.id === chatroomId);
            if (room && activeRoom?.id !== room.id) {
                setActiveRoom(room);
            }
        } else if (!chatroomId && activeRoom) {
            setActiveRoom(null);
        }
    }, [chatroomId, rooms, setActiveRoom]);

    // Create new chatroom
    const handleCreateChat = async () => {
        if (!newChatName.trim() || selectedUsers.length === 0 || !shopId) {
            return;
        }

        try {
            setCreating(true);
            const newRoom = await communicationService.createChatRoom({
                shop: shopId,
                name: newChatName.trim(),
                participant_ids: selectedUsers,
            } as any);

            // Reset form
            setShowNewChat(false);
            setNewChatName('');
            setSelectedUsers([]);

            // Refresh rooms list first
            await fetchRooms(shopId);

            // Navigate to the new room - the sync useEffect will handle setActiveRoom
            const basePrefix = user?.role === 'OWNER' ? 'shopOwner' : (user?.role === 'MANAGER' ? 'manager' : 'worker');
            navigate(`/${basePrefix}/shop/${shopId}/chat/${newRoom.id}`);
        } catch (error) {
            // console.error('Error creating chatroom:', error);
            const { showToast } = useNotificationStore.getState();
            showToast('Failed to create conversation', 'error');
        } finally {
            setCreating(false);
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

        if (diffInMins < 1) return 'now';
        if (diffInMins < 60) return `${diffInMins}m`;
        if (diffInHours < 24) return `${diffInHours}h`;
        if (diffInDays < 7) return `${diffInDays}d`;
        return date.toLocaleDateString();
    };

    // List of users available for chat (excluding current user)
    const filteredUsers = Array.isArray(availableUsers)
        ? availableUsers.filter(membership => {
            const userId = membership?.user_details?.id || membership?.user;
            // Use String() comparison to be safe with mixed string/number IDs
            const isSelf = userId && user?.id && String(userId) === String(user.id);
            return userId && !isSelf;
        })
        : [];

    // Filter rooms by search
    const filteredRooms = rooms.filter(room =>
        room.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Helper to get the other participant in a 1-on-1 chat
    const getOtherParticipant = (room: any) => {
        if (!room.participants || room.participants.length !== 2) return null;
        return room.participants.find((p: any) => String(p.id) !== String(user?.id)) || null;
    };

    return (
        <DashboardLayout>
            <div className="flex h-[calc(100vh-8rem)] sm:h-[calc(100vh-6rem)] bg-white dark:bg-gray-900 md:rounded-2xl md:border border-gray-200 dark:border-gray-800 overflow-hidden min-h-0">
                {/* Left Sidebar - Conversations List */}
                <div className={`${activeRoom ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-96 border-r border-gray-200 dark:border-gray-800`}>
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                        <div className="flex  items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Messages</h2>
                            <button
                                onClick={() => setShowNewChat(true)}
                                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search conversations..."
                                className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border-0 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 outline-none"
                            />
                        </div>
                    </div>

                    {/* Conversations List */}
                    <div className="flex-1 overflow-y-auto">
                        {loading ? (
                            <div className="flex items-center justify-center h-full">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                            </div>
                        ) : filteredRooms.length > 0 ? (
                            <div className="divide-y divide-gray-200 dark:divide-gray-800">
                                {filteredRooms.map((room) => (
                                    <button
                                        key={room.id}
                                        onClick={() => {
                                            const basePrefix = user?.role === 'OWNER' ? 'shopOwner' : (user?.role === 'MANAGER' ? 'manager' : 'worker');
                                            navigate(`/${basePrefix}/shop/${shopId}/chat/${room.id}`);
                                        }}
                                        className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${activeRoom?.id === room.id ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Avatar */}
                                            {(() => {
                                                const other = getOtherParticipant(room);
                                                if (other) {
                                                    return (
                                                        <div className="w-12 h-12 bg-linear-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shrink-0 overflow-hidden">
                                                            {other.profile_picture ? (
                                                                <img src={other.profile_picture} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                other.full_name?.charAt(0).toUpperCase() || '?'
                                                            )}
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <div className="w-12 h-12 bg-linear-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                                                        {room.name.charAt(0).toUpperCase()}
                                                    </div>
                                                );
                                            })()}

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <h3 className={`font-semibold truncate ${room.unread_count > 0 ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
                                                        }`}>
                                                        {getOtherParticipant(room)?.full_name || room.name}
                                                    </h3>
                                                    {room.last_message && (
                                                        <span className="text-xs text-gray-500 ml-2">
                                                            {formatTimeAgo(room.last_message.created_at)}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <p className={`text-sm truncate ${room.unread_count > 0 ? 'font-medium text-gray-900 dark:text-white' : 'text-gray-500'
                                                        }`}>
                                                        {room.last_message ? (
                                                            <>
                                                                <span className="font-semibold">{room.last_message.sender?.id === user?.id ? 'You: ' : `${room.last_message.sender?.full_name?.split(' ')[0] || 'User'}: `}</span>
                                                                {room.last_message.content}
                                                            </>
                                                        ) : 'No messages yet'}
                                                    </p>
                                                    {room.unread_count > 0 && (
                                                        <span className="ml-2 px-2 py-0.5 bg-indigo-600 text-white text-xs font-bold rounded-full">
                                                            {room.unread_count}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-center px-6">
                                <MessageSquare className="w-16 h-16 text-gray-300 mb-4" />
                                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                    No conversations
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                    Start a new conversation with your team
                                </p>
                                <button
                                    onClick={() => setShowNewChat(true)}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    New Conversation
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Side - Chat Area */}
                <div className="flex-1 flex flex-col">
                    {activeRoom ? (
                        <MessageChat chatroom_id={activeRoom.id} />
                    ) : (
                        <div className="flex items-center justify-center h-full bg-gray-50 dark:bg-gray-900">
                            <div className="text-center">
                                <MessageSquare className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                    Select a conversation
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Choose a conversation from the list to start messaging
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* New Chat Modal */}
            <AnimatePresence>
                {showNewChat && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                            onClick={() => setShowNewChat(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        >
                            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-hidden">
                                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                        New Conversation
                                    </h3>
                                    <button
                                        onClick={() => setShowNewChat(false)}
                                        className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="p-6 space-y-4 overflow-y-auto max-h-[60vh]">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Conversation Name
                                        </label>
                                        <input
                                            type="text"
                                            value={newChatName}
                                            onChange={(e) => setNewChatName(e.target.value)}
                                            placeholder="e.g., Team Discussion"
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Add Participants
                                            </label>
                                            <span className="text-xs text-gray-500">
                                                {selectedUsers.length} selected
                                            </span>
                                        </div>



                                        <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                            {filteredUsers.length > 0 ? (
                                                filteredUsers.map((membership) => (
                                                    <button
                                                        key={membership.id}
                                                        onClick={() => {
                                                            const userId = membership?.user_details?.id || membership?.user;
                                                            if (!userId) return;
                                                            const sId = String(userId);
                                                            if (selectedUsers.includes(sId)) {
                                                                setSelectedUsers(selectedUsers.filter(id => id !== sId));
                                                            } else {
                                                                setSelectedUsers([...selectedUsers, sId]);
                                                            }
                                                        }}
                                                        className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${(() => {
                                                            const sId = membership?.user_details?.id || membership?.user;
                                                            return sId && selectedUsers.includes(String(sId));
                                                        })()
                                                            ? 'bg-indigo-50 dark:bg-indigo-900/20 ring-2 ring-indigo-600'
                                                            : 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                            }`}
                                                    >
                                                        <div className="w-10 h-10 bg-linear-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                                                            {membership?.user_details?.profile_picture ? (
                                                                <img src={membership.user_details.profile_picture} alt="" className="w-full h-full rounded-full object-cover" />
                                                            ) : (
                                                                (membership?.user_details?.full_name || 'U').charAt(0).toUpperCase()
                                                            )}
                                                        </div>
                                                        <div className="flex-1 text-left min-w-0">
                                                            <p className="font-semibold text-gray-900 dark:text-white truncate">
                                                                {membership?.user_details?.full_name || 'Unknown Member'}
                                                            </p>
                                                            <p className="text-xs text-gray-500 truncate">
                                                                {membership?.user_details?.email || ''}
                                                            </p>
                                                        </div>
                                                        {(() => {
                                                            const sId = membership?.user_details?.id || membership?.user;
                                                            return sId && selectedUsers.includes(String(sId));
                                                        })() && (
                                                                <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                                                                    <Check className="w-3 h-3 text-white" />
                                                                </div>
                                                            )}
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="text-center py-4 text-gray-500 text-sm">
                                                    No members found
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-6 border-t border-gray-200 dark:border-gray-800">
                                    <button
                                        onClick={() => setShowNewChat(false)}
                                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleCreateChat}
                                        disabled={!newChatName.trim() || selectedUsers.length === 0 || creating}
                                        className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
                                    >
                                        {creating ? 'Creating...' : 'Create'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default ChatPage;