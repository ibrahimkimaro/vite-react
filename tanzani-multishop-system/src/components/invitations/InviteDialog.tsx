import { useState } from 'react';
import { X, Mail, Phone, Link as LinkIcon, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import type { Invitation } from '../../types/invitation.types';




interface InviteDialogProps {
    isOpen: boolean;
    onClose: () => void;
    shopId: string;
    onSuccess: (invitation: Invitation) => void;
}

const ROLES = [
    { value: 'MANAGER', label: 'Manager', description: 'Can manage shop and invite users' },
    { value: 'CASHIER', label: 'Cashier', description: 'Can record sales and manage products' },
    { value: 'WORKER', label: 'Worker', description: 'Basic shop access' },
];

const InviteDialog = ({ isOpen, onClose, shopId, onSuccess }: InviteDialogProps) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [inviteType, setInviteType] = useState<'DIRECT' | 'LINK'>('DIRECT');
    const [formData, setFormData] = useState({
        email: '',
        phone_number: '',
        role: 'WORKER',
        max_uses: 1,
        expires_at: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const payload = {
                invite_type: inviteType,
                role: formData.role,
                ...(inviteType === 'DIRECT' && {
                    email: formData.email || undefined,
                    phone_number: formData.phone_number || undefined,
                    // max_uses: formData.max_uses,
                    expires_at: formData.expires_at,
                }),
                ...(inviteType === 'LINK' && {
                    email: formData.email || undefined,
                    phone_number: formData.phone_number || undefined,
                    max_uses: formData.max_uses,
                    expires_at: formData.expires_at,
                }),
            };

            const response = await api.post(
                `/api/shops/${shopId}/invites/create/`,
                payload
            );

            onSuccess(response.data);
            onClose();

            // Reset form
            setFormData({
                email: '',
                phone_number: '',
                role: 'WORKER',
                max_uses: 1,
                expires_at: ''
            });
            setInviteType('DIRECT');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to create invitation');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
                                        <UserPlus className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Invite Team Member
                                        </h2>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Add someone to your shop
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                {error && (
                                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                                        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                                    </div>
                                )}

                                {/* Invite Type */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Invitation Type
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setInviteType('DIRECT')}
                                            className={`p-4 rounded-xl border-2 transition-all ${inviteType === 'DIRECT'
                                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                                : 'border-gray-200 dark:border-gray-700'
                                                }`}
                                        >
                                            <Mail className="w-6 h-6 mx-auto mb-2 text-indigo-600 dark:text-indigo-400" />
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">Direct</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Email or Phone</p>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setInviteType('LINK')}
                                            className={`p-4 rounded-xl border-2 transition-all ${inviteType === 'LINK'
                                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                                : 'border-gray-200 dark:border-gray-700'
                                                }`}
                                        >
                                            <LinkIcon className="w-6 h-6 mx-auto mb-2 text-indigo-600 dark:text-indigo-400" />
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">Link</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Shareable</p>
                                        </button>
                                    </div>
                                </div>

                                {/* Direct Invite Fields */}
                                {inviteType === 'DIRECT' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Email Address
                                            </label>
                                            <input
                                                type="email"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                placeholder="user@example.com"
                                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>

                                        <div className="text-center text-sm text-gray-500 dark:text-gray-400">OR</div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Phone Number
                                            </label>
                                            <input
                                                type="tel"
                                                value={formData.phone_number}
                                                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                                                placeholder="+255712345678"
                                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                    </>
                                )}

                                {/* Link Invite Fields */}
                                {inviteType === 'LINK' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Maximum Uses
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="100"
                                            value={formData.max_uses}
                                            onChange={(e) => setFormData({ ...formData, max_uses: parseInt(e.target.value) })}
                                            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        />
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            How many people can use this link
                                        </p>
                                    </div>
                                )}

                                {/* Role Selection */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Role
                                    </label>
                                    <div className="space-y-2">
                                        {ROLES.map((role) => (
                                            <label
                                                key={role.value}
                                                className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.role === role.value
                                                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                                    : 'border-gray-200 dark:border-gray-700'
                                                    }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="role"
                                                    value={role.value}
                                                    checked={formData.role === role.value}
                                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                                    className="mt-1"
                                                />
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-900 dark:text-white">{role.label}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{role.description}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Expiration date & time
                                        </label>

                                        <input
                                            type="datetime-local"
                                            value={formData.expires_at}
                                            onChange={(e) =>
                                                setFormData({ ...formData, expires_at: e.target.value })
                                            }
                                            className="
                                            w-full
                                            rounded-xl
                                            border border-gray-300 dark:border-gray-700
                                            bg-white dark:bg-gray-900
                                            px-4 py-2.5
                                            text-sm text-gray-900 dark:text-gray-100
                                            shadow-sm
                                            focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30
                                            transition
                                            "
                                        />
                                    </div>

                                </div>

                                {/* Buttons */}
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold disabled:opacity-50"
                                    >
                                        {loading ? 'Creating...' : 'Create Invitation'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};
export default InviteDialog;



