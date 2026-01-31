import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User,
    Shield,
    ChevronRight,
    Camera,
    Save,
    CheckCircle2,
    Smartphone,
    ArrowLeft
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../providers/ThemeToggle';

const UserSettings: React.FC = () => {
    const { useProfile } = useAuth();
    const { data: profile } = useProfile();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);


    const handleBack = () => {
        navigate(-1);
    };

    const tabs = [
        { id: 'profile', label: 'Personal Profile', icon: User },
        { id: 'security', label: 'Security & Privacy', icon: Shield },
    ] as const;

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
            {/* Focused Header */}
            <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
                <div className="w-screen mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <button
                        onClick={handleBack}
                        className="flex items-center gap-2 px-4 py-2 border-b-emerald-950 border-b-2 text-gray-950 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all font-bold group"
                    >
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        Go Back
                    </button>

                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <div className="h-8 w-px bg-gray-200 dark:bg-gray-800" />
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-gray-900 dark:text-white">{profile?.full_name}</p>
                                <p className="text-[10px] font-medium text-blue-600 dark:text-blue-400 uppercase tracking-widest">{profile?.role}</p>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 overflow-hidden shadow-sm">
                                {profile?.profile_picture ? (
                                    <img src={profile.profile_picture} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-5 h-5" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className=" mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 dark:text-white">User Account</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your personal information and account security</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    <aside className="w-full lg:w-72 space-y-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 ${activeTab === tab.id
                                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20 active:scale-95'
                                    : 'text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'animate-pulse' : ''}`} />
                                    {tab.label}
                                </div>
                                <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${activeTab === tab.id ? 'rotate-90' : ''}`} />
                            </button>
                        ))}
                    </aside>

                    <main className="flex-1">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[2.5rem] shadow-sm overflow-hidden"
                            >
                                <div className="p-8 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                                    <h2 className="text-xl font-black text-gray-900 dark:text-white capitalize">{activeTab} Details</h2>
                                </div>

                                <div className="p-8 space-y-8">
                                    {activeTab === 'profile' && (
                                        <div className="space-y-8">
                                            <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-3xl border border-indigo-100/50 dark:border-indigo-800/30">
                                                <div className="relative group">
                                                    <div className="w-24 h-24 rounded-[2rem] bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border-4 border-white dark:border-gray-800 shadow-xl overflow-hidden">
                                                        {profile?.profile_picture ? (
                                                            <img src={profile.profile_picture} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <User className="w-10 h-10" />
                                                        )}
                                                    </div>
                                                    <button className="absolute -bottom-2 -right-2 p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg border-2 border-white dark:border-gray-800 hover:scale-110 active:scale-95 transition-all">
                                                        <Camera className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <div className="text-center sm:text-left">
                                                    <h3 className="text-lg font-black text-gray-900 dark:text-white">Profile Picture</h3>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">JPG, GIF or PNG. 1MB Max.</p>
                                                    <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
                                                        <button className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg shadow-lg hover:shadow-indigo-500/30 transition-all">Upload New</button>
                                                        <button className="px-4 py-2 text-xs font-bold text-gray-500 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">Remove</button>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Full Name</label>
                                                    <input
                                                        type="text"
                                                        defaultValue={profile?.full_name || ''}
                                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Email Address</label>
                                                    <input
                                                        type="email"
                                                        disabled
                                                        defaultValue={profile?.email || ''}
                                                        className="w-full px-5 py-4 bg-gray-100 dark:bg-gray-800 border-none rounded-2xl text-sm font-bold text-gray-400 dark:text-gray-600 cursor-not-allowed"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Phone Number</label>
                                                    <input
                                                        type="tel"
                                                        defaultValue={profile?.phone_number || ''}
                                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'security' && (
                                        <div className="space-y-8">
                                            <div className="p-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30 rounded-3xl text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-3">
                                                <Shield className="w-5 h-5 transition-transform" />
                                                Two-factor authentication is highly recommended.
                                            </div>
                                            <div className="grid grid-cols-1 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Current Password</label>
                                                    <input
                                                        type="password"
                                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">New Password</label>
                                                        <input
                                                            type="password"
                                                            className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Confirm New Password</label>
                                                        <input
                                                            type="password"
                                                            className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-8 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-4">
                                        <button className="px-6 py-3.5 text-sm font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-all">
                                            Reset Changes
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="relative flex items-center justify-center gap-2 px-10 py-3.5 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-600/20 hover:shadow-indigo-600/40 hover:-translate-y-1 active:scale-95 transition-all disabled:opacity-50 disabled:translate-y-0"
                                        >
                                            {saved ? (
                                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                                                    <CheckCircle2 className="w-5 h-5" />
                                                    Changes Saved!
                                                </motion.div>
                                            ) : (
                                                <>
                                                    {saving ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Smartphone className="w-5 h-5" /></motion.div> : <Save className="w-5 h-5" />}
                                                    Save Changes
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </main>
                </div>
            </main>
        </div>
    );
};

export default UserSettings;
