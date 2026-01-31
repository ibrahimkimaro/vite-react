import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    UserPlus, Link as LinkIcon, Mail, Phone, Copy, Check,
    Trash2, Calendar, Users, MessageCircle, ExternalLink
} from 'lucide-react';
import LoadingScreen from '../../../components/ui/LoadingScreen';
import DashboardLayout from '../../../components/dashboard/layout/DashboardLayout';
import type { Invitation } from '../../../types/invitation.types';
import InviteDialog from '../../../components/invitations/InviteDialog';
import api from '../../../lib/api';

const Invitations = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const [loading, setLoading] = useState(true);
    const [invitations, setInvitations] = useState<Invitation[]>([]);
    const [showInviteDialog, setShowInviteDialog] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => {
        fetchInvitations();
    }, [shopId]);

    const fetchInvitations = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/shops/${shopId}/invites/`);
            setInvitations(response.data);
        } catch (error) {
            console.error('Error fetching invitations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCopyLink = async (inviteUrl: string, inviteId: string) => {
        try {
            await navigator.clipboard.writeText(inviteUrl);
            setCopiedId(inviteId);
            setTimeout(() => setCopiedId(null), 2000);
        } catch (error) {
            console.error('Failed to copy:', error);
        }
    };

    const handleOpenWhatsApp = (whatsappUrl: string) => {
        window.open(whatsappUrl, '_blank');
    };

    const handleRevokeInvite = async (inviteId: string) => {
        if (!confirm('Are you sure you want to revoke this invitation?')) return;

        try {
            await api.delete(`/api/shops/${shopId}/invites/${inviteId}/`);
            setInvitations(invitations.filter(inv => inv.id !== inviteId));
        } catch (error) {
            console.error('Error revoking invitation:', error);
            alert('Failed to revoke invitation');
        }
    };

    const handleInviteCreated = (newInvite: Invitation) => {
        setInvitations([newInvite, ...invitations]);
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            pending: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800',
            accepted: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800',
            expired: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700',
            revoked: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800',
        };
        return badges[status as keyof typeof badges] || badges.pending;
    };

    const getRoleBadge = (role: string) => {
        const badges = {
            OWNER: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
            MANAGER: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            CASHIER: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
            WORKER: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
        };
        return badges[role as keyof typeof badges] || badges.WORKER;
    };

    if (loading) {
        return <LoadingScreen />;
    }

    const pendingInvites = invitations.filter(inv => inv.status === 'pending' && inv.is_usable);
    const usedInvites = invitations.filter(inv => inv.status === 'accepted');
    const expiredInvites = invitations.filter(inv => ['expired', 'revoked'].includes(inv.status));

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Team Invitations
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Invite team members to join your shop
                        </p>
                    </div>
                    <button
                        onClick={() => setShowInviteDialog(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                    >
                        <UserPlus className="w-5 h-5" />
                        Invite Member
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {pendingInvites.length}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                                <Check className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Accepted</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {usedInvites.length}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                                <Calendar className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Expired</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {expiredInvites.length}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Pending Invitations */}
                {pendingInvites.length > 0 && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                            Pending Invitations
                        </h2>
                        <div className="space-y-4">
                            {pendingInvites.map((invite) => (
                                <motion.div
                                    key={invite.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadge(invite.role)}`}>
                                                    {invite.role}
                                                </div>
                                                <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(invite.status)}`}>
                                                    {invite.status}
                                                </div>
                                                {invite.invite_type === 'LINK' && (
                                                    <div className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                                        <LinkIcon className="w-3 h-3 inline mr-1" />
                                                        Shareable Link
                                                    </div>
                                                )}
                                            </div>

                                            {invite.invite_type === 'DIRECT' ? (
                                                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                                                    {invite.email && (
                                                        <div className="flex items-center gap-2">
                                                            <Mail className="w-4 h-4" />
                                                            <span>{invite.email}</span>
                                                        </div>
                                                    )}
                                                    {invite.phone_number && (
                                                        <div className="flex items-center gap-2">
                                                            <Phone className="w-4 h-4" />
                                                            <span>{invite.phone_number}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    Anyone with the link can join ({invite.used_count}/{invite.max_uses} used)
                                                </p>
                                            )}

                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                                Expires: {new Date(invite.expires_at).toLocaleDateString()}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {/* Copy Link */}
                                            <button
                                                onClick={() => handleCopyLink(invite.invite_url, invite.id)}
                                                className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                            >
                                                {copiedId === invite.id ? (
                                                    <>
                                                        <Check className="w-4 h-4 text-green-600" />
                                                        <span>Copied!</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-4 h-4" />
                                                        <span>Copy Link</span>
                                                    </>
                                                )}
                                            </button>

                                            {/* WhatsApp Share */}
                                            <button
                                                onClick={() => handleOpenWhatsApp(invite.whatsapp_url)}
                                                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                                            >
                                                <MessageCircle className="w-4 h-4" />
                                                <span>WhatsApp</span>
                                            </button>

                                            {/* View Link */}
                                            <a
                                                href={invite.invite_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                                <span>Open</span>
                                            </a>

                                            {/* Revoke */}
                                            <button
                                                onClick={() => handleRevokeInvite(invite.id)}
                                                className="flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                                <span>Revoke</span>
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Accepted Invitations */}
                {usedInvites.length > 0 && (
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                            Accepted Invitations
                        </h2>
                        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">User</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Accepted</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {usedInvites.map((invite) => (
                                        <tr key={invite.id}>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {invite.accepted_by_name || 'Unknown'}
                                                    </p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                                        {invite.email || invite.phone_number}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadge(invite.role)}`}>
                                                    {invite.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                                {invite.accepted_at && new Date(invite.accepted_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {invitations.length === 0 && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                            <UserPlus className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            No invitations yet
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">
                            Start building your team by inviting members
                        </p>
                        <button
                            onClick={() => setShowInviteDialog(true)}
                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold"
                        >
                            Send First Invitation
                        </button>
                    </div>
                )}
            </div>

            {/* Invite Dialog */}
            <InviteDialog
                isOpen={showInviteDialog}
                onClose={() => setShowInviteDialog(false)}
                shopId={shopId!}
                onSuccess={handleInviteCreated}
            />
        </DashboardLayout>
    );
};

export default Invitations;