import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useChatStore } from '../store/chatStore';
import type { Message } from '../types/communication.types';
import {
    ArrowLeft,
    Check,
    CheckCheck,
    FileIcon,
    MoreVertical,
    Paperclip,
    Phone,
    Search,
    Send,
    Smile,
    Video,
    X
} from 'lucide-react';

interface MessageChatProps {
    chatroom_id: string;
}

const MessageChat: React.FC<MessageChatProps> = ({ chatroom_id }) => {
    const { user } = useAuth();
    const {
        messages,
        activeRoom,
        sendMessage,
        loading,
        markRoomAsRead
    } = useChatStore();

    const navigate = useNavigate();
    const { shopId } = useParams<{ shopId: string }>();
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [typingUsers, setTypingUsers] = useState<string[]>([]);

    // File upload state
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Emoji picker state
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const emojiPickerRef = useRef<HTMLDivElement>(null);
    const commonEmojis = ['😊', '😂', '🔥', '👍', '❤️', '🙌', '🎉', '💡', '✅', '🚀', '😢', '😍', '🤔', '👋', '🌟'];

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messageInputRef = useRef<HTMLInputElement>(null);

    // Scroll to bottom of messages
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Send message
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!newMessage.trim() && !selectedFile) || sending) return;

        try {
            setSending(true);
            await sendMessage(chatroom_id, newMessage.trim(), selectedFile || undefined);
            setNewMessage('');
            setSelectedFile(null);
            setFilePreview(null);
            scrollToBottom();
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setSending(false);
        }
    };

    // Mark as read when messages change
    useEffect(() => {
        if (chatroom_id) {
            markRoomAsRead(chatroom_id);
        }
    }, [chatroom_id, messages.length, markRoomAsRead]);

    // Handle file selection
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => setFilePreview(reader.result as string);
                reader.readAsDataURL(file);
            } else {
                setFilePreview(null);
            }
        }
    };

    // Close emoji picker when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Handle back button on mobile
    const handleBack = () => {
        const basePrefix = user?.role === 'OWNER' ? 'shopOwner' : (user?.role === 'MANAGER' ? 'manager' : 'worker');
        navigate(`/${basePrefix}/shop/${shopId}/chat`);
    };

    // Listen for typing events (local state for now)
    useEffect(() => {
        const handleTypingEvent = (event: CustomEvent) => {
            const data = event.detail;
            if (data.type === 'USER_TYPING' && data.chatroom_id === chatroom_id) {
                if (data.user_id !== user?.id) {
                    setTypingUsers(prev => {
                        if (data.is_typing && !prev.includes(data.user_name)) {
                            return [...prev, data.user_name];
                        } else if (!data.is_typing) {
                            return prev.filter(name => name !== data.user_name);
                        }
                        return prev;
                    });
                }
            }
        };

        window.addEventListener('shop-event', handleTypingEvent as EventListener);
        return () => window.removeEventListener('shop-event', handleTypingEvent as EventListener);
    }, [chatroom_id, user?.id]);

    // Format timestamp
    const formatMessageTime = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 48) {
            return 'Yesterday ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    const isMessageRead = (message: Message) => {
        if (!activeRoom || !activeRoom.participants || !message.sender) return false;
        const otherParticipants = activeRoom.participants.filter(p => p && String(p.id) !== String(message.sender.id));
        return otherParticipants.every(p => message.read_by?.includes(p.id));
    };

    // Helper to get the other participant in a 1-on-1 chat
    const getOtherParticipant = () => {
        if (!activeRoom?.participants) return null;

        const currentUserId = user?.id || localStorage.getItem('user_id');
        const currentUserEmail = user?.email;
        const currentUserPhone = user?.phone_number;

        // Find the first participant who IS NOT me
        return activeRoom.participants.find((p: any) => {
            const pId = p.id || p.pk || p.user_id;
            const pEmail = p.email;
            const pPhone = p.phone_number;

            const isMe = (pId && currentUserId && String(pId) === String(currentUserId)) ||
                (pEmail && currentUserEmail && pEmail === currentUserEmail) ||
                (pPhone && currentUserPhone && pPhone === currentUserPhone);

            return !isMe;
        }) || null;
    };

    if (loading && messages.length === 0) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-900 overflow-hidden">
            {/* Chat Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
                <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
                    {/* Back Button - Mobile Only */}
                    <button
                        onClick={handleBack}
                        className="md:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                        {(() => {
                            const other = getOtherParticipant();
                            if (other) {
                                return (
                                    <div className="w-10 h-10 rounded-full overflow-hidden bg-linear-to-br from-indigo-500 to-purple-600 shrink-0">
                                        {other.profile_picture ? (
                                            <img
                                                src={other.profile_picture}
                                                alt={other.full_name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-white font-bold">
                                                {other.full_name?.charAt(0).toUpperCase() || '?'}
                                            </div>
                                        )}
                                    </div>
                                );
                            }
                            return (
                                <div className="flex -space-x-2 shrink-0">
                                    {activeRoom?.participants?.slice(0, 3).map((participant) => (
                                        <div
                                            key={participant?.id}
                                            className="w-10 h-10 rounded-full border-2 border-white dark:border-gray-900 overflow-hidden bg-linear-to-br from-indigo-500 to-purple-600"
                                        >
                                            {participant?.profile_picture ? (
                                                <img
                                                    src={participant.profile_picture}
                                                    alt={participant.full_name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-white font-bold text-xs">
                                                    {participant?.full_name?.charAt(0).toUpperCase() || '?'}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            );
                        })()}
                        <div className="min-w-0">
                            <h2 className="font-bold text-gray-900 dark:text-white truncate">
                                {getOtherParticipant()?.full_name || activeRoom?.name}
                            </h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {activeRoom?.participants?.length || 0} participants
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hidden sm:block">
                        <Phone className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors hidden sm:block">
                        <Video className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                        <Search className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                        <MoreVertical className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 min-h-0 bg-gray-50 dark:bg-gray-900/50">
                <AnimatePresence initial={false}>
                    {messages.map((message, index) => {
                        if (!message || !message.sender) return null;

                        const senderId = message.sender?.id || (message.sender as any)?.pk || (message.sender as any)?.user_id;
                        const senderEmail = message.sender?.email;
                        const senderPhone = message.sender?.phone_number;

                        const currentUserId = user?.id || localStorage.getItem('user_id');
                        const currentUserEmail = user?.email;
                        const currentUserPhone = user?.phone_number;

                        // Identify if this is "Me" using multiple fallbacks (ID, Email, or Phone)
                        const isOwnMessage = Boolean(
                            (senderId && currentUserId && String(senderId) === String(currentUserId)) ||
                            (senderEmail && currentUserEmail && senderEmail === currentUserEmail) ||
                            (senderPhone && currentUserPhone && senderPhone === currentUserPhone)
                        );

                        const prevSenderId = index > 0 ? messages[index - 1]?.sender?.id : null;
                        const isFirstInGroup = index === 0 || prevSenderId !== senderId;
                        const showAvatar = isFirstInGroup && !isOwnMessage;
                        const showName = !isOwnMessage && isFirstInGroup && message.sender?.full_name;

                        return (
                            <motion.div
                                key={message.id || index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex w-full gap-2 sm:gap-3 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                            >
                                {!isOwnMessage && (
                                    <div className="shrink-0 w-8 sm:w-10">
                                        {showAvatar ? (
                                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-linear-to-br from-indigo-500 to-purple-600 overflow-hidden border-2 border-white dark:border-gray-800 shadow-xs shrink-0">
                                                {message.sender.profile_picture ? (
                                                    <img
                                                        src={message.sender.profile_picture}
                                                        alt={message.sender.full_name || ''}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-white text-[10px] sm:text-xs font-bold capitalize">
                                                        {(message.sender.full_name || '?').charAt(0)}
                                                    </div>
                                                )}
                                            </div>
                                        ) : null}
                                    </div>
                                )}

                                <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} max-w-[85%] sm:max-w-[75%]`}>
                                    {showName && (
                                        <div className="flex items-center gap-2 mb-1 ml-1">
                                            <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300">
                                                {message.sender.full_name}
                                            </span>
                                        </div>
                                    )}
                                    <div
                                        className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl shadow-xs transition-colors ${isOwnMessage
                                            ? 'bg-indigo-600 text-white mr-1 sm:mr-2 rounded-tr-none'
                                            : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-tl-none'
                                            }`}
                                    >
                                        {message.file_url && (
                                            <div className="mb-2 max-w-sm rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700">
                                                {message.file_type?.startsWith('image/') ? (
                                                    <img
                                                        src={message.file_url}
                                                        alt={message.file_name}
                                                        className="w-full h-auto max-h-64 object-cover cursor-pointer"
                                                        onClick={() => window.open(message.file_url, '_blank')}
                                                    />
                                                ) : (
                                                    <div
                                                        className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 cursor-pointer"
                                                        onClick={() => window.open(message.file_url, '_blank')}
                                                    >
                                                        <FileIcon className="shrink-0 w-8 h-8 text-indigo-500" />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-xs font-medium truncate">{message.file_name}</p>
                                                            <p className="text-[10px] text-gray-500">Click to view</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap wrap-break-word">
                                            {message.content}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-1 px-1">
                                        <span className="text-[9px] sm:text-[10px] text-gray-400 dark:text-gray-500">
                                            {message.created_at ? formatMessageTime(message.created_at) : ''}
                                        </span>
                                        {isOwnMessage && (
                                            <div className="flex items-center">
                                                {message.is_read || isMessageRead(message) ? (
                                                    <CheckCheck className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-indigo-400" />
                                                ) : (
                                                    <Check className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-gray-300 dark:text-gray-600" />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>

                {/* Typing Indicator */}
                {typingUsers.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-3 px-1"
                    >
                        <div className="flex gap-1">
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                        <span className="text-[11px] text-gray-500 dark:text-gray-400">
                            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
                        </span>
                    </motion.div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="px-4 sm:px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
                {/* File Preview */}
                <AnimatePresence>
                    {selectedFile && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-between gap-4"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                {filePreview ? (
                                    <div className="w-12 h-12 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden shrink-0">
                                        <img src={filePreview} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                ) : (
                                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center shrink-0">
                                        <FileIcon className="w-6 h-6 text-indigo-600" />
                                    </div>
                                )}
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {selectedFile.name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {(selectedFile.size / 1024).toFixed(1)} KB
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setSelectedFile(null);
                                    setFilePreview(null);
                                }}
                                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleSendMessage} className="flex items-end gap-2 sm:gap-3">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl relative">
                            {/* Hidden File Input */}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                className="hidden"
                            />

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="p-1 text-gray-500 hover:text-indigo-600 transition-colors"
                            >
                                <Paperclip className="w-5 h-5" />
                            </button>

                            <input
                                ref={messageInputRef}
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onFocus={() => setShowEmojiPicker(false)}
                                placeholder="Type a message..."
                                className="flex-1 bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400 text-sm"
                                disabled={sending}
                            />

                            <div className="relative" ref={emojiPickerRef}>
                                <button
                                    type="button"
                                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                    className={`p-1 transition-colors ${showEmojiPicker ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}
                                >
                                    <Smile className="w-5 h-5" />
                                </button>

                                {showEmojiPicker && (
                                    <div className="absolute bottom-full right-0 mb-4 p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 min-w-[200px]">
                                        <div className="grid grid-cols-5 gap-2">
                                            {commonEmojis.map(emoji => (
                                                <button
                                                    key={emoji}
                                                    type="button"
                                                    onClick={() => {
                                                        setNewMessage(prev => prev + emoji);
                                                        messageInputRef.current?.focus();
                                                    }}
                                                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors text-xl"
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={(!newMessage.trim() && !selectedFile) || sending}
                        className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:text-gray-400 dark:disabled:text-gray-600 text-white rounded-full transition-colors shadow-md shrink-0 flex items-center justify-center h-10 sm:h-11 w-10 sm:w-11"
                    >
                        <Send className="w-4 sm:w-5 h-4 sm:h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default MessageChat;