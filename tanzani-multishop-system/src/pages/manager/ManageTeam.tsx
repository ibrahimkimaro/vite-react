import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users,
    UserMinus,
    Shield,
    Mail,
    Phone,
    Calendar,
    Search,
    RefreshCw,
    AlertTriangle,
    CheckCircle2,
    ShieldCheck,
    Briefcase,
} from 'lucide-react';
import api from '../../lib/api';
import DashboardLayout from '../../components/dashboard/layout/DashboardLayout';
import LoadingScreen from '../../components/ui/LoadingScreen';
import type { ShopMembership } from '../../types/shop.types';

const ManageTeam: React.FC = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const [loading, setLoading] = useState(true);
    const [members, setMembers] = useState<ShopMembership[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [removingMember, setRemovingMember] = useState<ShopMembership | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        fetchMembers();
    }, [shopId]);

    const fetchMembers = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/shops/${shopId}/members/`);
            setMembers(response.data);
        } catch (error) {
            console.error('Error fetching members:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveMember = async () => {
        if (!removingMember) return;
        try {
            setActionLoading(true);
            await api.delete(`/api/shops/${removingMember.shop.id}/members/${removingMember.user_details.email}/`);
            // NOTE: The endpoint in Django backend was <uuid:user_id>. 
            // Wait, looking at tenants/urls.py: path('shops/<uuid:shop_id>/members/<uuid:user_id>/', RemoveMemberView.as_view(), name='member_remove'),
            // I should use the user's ID, not email.
            // Let me check ShopMembership type again. user_details has email, phone_number, etc. but does it have id?
            // UserDetails in shop.types.tsx does NOT have id. ShopMembership has id (which is membership id) and user (which is user id string).

            await api.delete(`/api/shops/${shopId}/members/${removingMember.user}/`);
            setMembers(members.filter(m => m.id !== removingMember.id));
            setRemovingMember(null);
        } catch (error) {
            console.error('Error removing member:', error);
        } finally {
            setActionLoading(false);
        }
    };

    const filteredMembers = members.filter(m =>
        m.user_details.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.user_details.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <LoadingScreen />;

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Team Management</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your shop staff and their permissions</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchMembers}
                            className="p-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 rounded-xl hover:bg-gray-50 transition-all"
                        >
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-[2rem] shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Team</p>
                                <p className="text-2xl font-black text-gray-900 dark:text-white">{members.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-[2rem] shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Managers</p>
                                <p className="text-2xl font-black text-gray-900 dark:text-white">
                                    {members.filter(m => m.role === 'MANAGER').length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-[2rem] shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                <Briefcase className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Workers</p>
                                <p className="text-2xl font-black text-gray-900 dark:text-white">
                                    {members.filter(m => m.role === 'WORKER').length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-3xl shadow-sm flex items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Find member by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none dark:text-white"
                        />
                    </div>
                </div>

                {/* Team List */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AnimatePresence mode="popLayout">
                        {filteredMembers.map((member) => (
                            <motion.div
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                key={member.id}
                                className="group relative bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[2.5rem] p-6 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="relative">
                                        <div className="w-16 h-16 rounded-[2rem] bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border-2 border-white dark:border-gray-800 shadow-xl overflow-hidden">
                                            {member.user_details.profile_picture ? (
                                                <img src={member.user_details.profile_picture} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <Users className="w-8 h-8" />
                                            )}
                                        </div>
                                        <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-lg flex items-center justify-center text-white shadow-lg ${member.role === 'MANAGER' ? 'bg-amber-500' : 'bg-emerald-500'
                                            }`}>
                                            {member.role === 'MANAGER' ? <Shield className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
                                        </div>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-black text-gray-900 dark:text-white truncate text-lg">{member.user_details.full_name}</h3>
                                            {member.user_details.is_verified && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                                            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                                                <Mail className="w-3 h-3" /> {member.user_details.email}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                                                <Phone className="w-3 h-3" /> {member.user_details.phone_number}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                            <Calendar className="w-3 h-3" />
                                            Joined {new Date(member.joined_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <button
                                        disabled={member.role === 'OWNER'} // Cannot remove owner
                                        onClick={() => setRemovingMember(member)}
                                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                        <UserMinus className="w-4 h-4" />
                                        Remove
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {filteredMembers.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-gray-50 dark:bg-gray-900/50 rounded-[3rem] border border-dashed border-gray-200 dark:border-gray-800">
                            <div className="w-20 h-20 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
                                <Users className="w-10 h-10 text-gray-300" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">No Team Members Found</h3>
                            <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto mt-2">
                                {searchTerm ? "No results match your search query." : "You haven't added any team members to this shop yet."}
                            </p>
                        </div>
                    )}
                </div>

                {/* Remove Confirmation Modal */}
                <AnimatePresence>
                    {removingMember && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                                onClick={() => !actionLoading && setRemovingMember(null)}
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                className="relative w-full max-w-md bg-white dark:bg-gray-950 rounded-[3rem] p-8 shadow-2xl border border-gray-200 dark:border-gray-800"
                            >
                                <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-[2rem] flex items-center justify-center text-red-600 dark:text-red-400 mx-auto mb-6">
                                    <AlertTriangle className="w-10 h-10" />
                                </div>
                                <h2 className="text-2xl font-black text-center text-gray-900 dark:text-white mb-2">Remove Member?</h2>
                                <p className="text-center text-gray-500 dark:text-gray-400 mb-8 px-4">
                                    Are you sure you want to remove <span className="font-bold text-gray-900 dark:text-white">{removingMember.user_details.full_name}</span> from the team? This action cannot be undone.
                                </p>

                                <div className="flex gap-4">
                                    <button
                                        disabled={actionLoading}
                                        onClick={() => setRemovingMember(null)}
                                        className="flex-1 py-4 font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-2xl transition-all active:scale-95"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={actionLoading}
                                        onClick={handleRemoveMember}
                                        className="flex-2 py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl shadow-xl shadow-red-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                                    >
                                        {actionLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <UserMinus className="w-5 h-5" />}
                                        Remove Member
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
};

export default ManageTeam;
