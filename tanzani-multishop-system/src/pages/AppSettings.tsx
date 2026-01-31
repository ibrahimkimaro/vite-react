import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell,
    Palette,
    ChevronRight,
    Save,
    CheckCircle2,
    Smartphone,
    Moon,
    Sun,
    Volume2,
    ArrowLeft,
    User,
    Monitor,
    Paintbrush,
    Check
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../providers/themeProviders';
import ThemeToggle from '../providers/ThemeToggle';

const AppSettings: React.FC = () => {
    const { useProfile } = useAuth();
    const { theme, setTheme } = useTheme();
    const { data: profile } = useProfile();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'notifications' | 'appearance'>('notifications');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [accentColor, setAccentColor] = useState('indigo');

    const handleBack = () => {
        navigate(-1);
    };

    const tabs = [
        { id: 'notifications', label: 'Push & Email', icon: Bell },
        { id: 'appearance', label: 'Theme & Design', icon: Palette },
    ] as const;

    const accentColors = [
        { id: 'indigo', name: 'Royal Indigo', color: 'bg-indigo-600' },
        { id: 'blue', name: 'Ocean Blue', color: 'bg-blue-600' },
        { id: 'emerald', name: 'Emerald Forest', color: 'bg-emerald-600' },
        { id: 'rose', name: 'Rose Petal', color: 'bg-rose-600' },
        { id: 'amber', name: 'Golden Amber', color: 'bg-amber-600' },
    ];

    const handleSave = () => {
        setSaving(true);
        // Simulate saving to backend/localstorage
        localStorage.setItem('app_accent_color', accentColor);
        setTimeout(() => {
            setSaving(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }, 1500);
    };

    useEffect(() => {
        const savedAccent = localStorage.getItem('app_accent_color');
        if (savedAccent) setAccentColor(savedAccent);
    }, []);

    return (
        <div className="min-h-screen w-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
            {/* Focused Header */}
            <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
                <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <button
                        onClick={handleBack}
                        className="flex items-center gap-2 px-4 py-2 text-gray-600 border-b-emerald-950 border-b-2 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all font-bold group"
                    >
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        Go Back
                    </button>

                    <div className="flex items-center gap-4">
                        <div className="hidden sm:block">
                            <ThemeToggle />
                        </div>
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

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">App Preferences</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">Personalize your experience and system behavior</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    <aside className="w-full lg:w-80 space-y-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`w-full flex items-center justify-between px-6 py-4 rounded-[1.5rem] text-sm font-bold transition-all duration-300 ${activeTab === tab.id
                                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/30 active:scale-[0.98]'
                                    : 'text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <tab.icon className={`w-6 h-6 ${activeTab === tab.id ? 'animate-pulse' : ''}`} />
                                    {tab.label}
                                </div>
                                <ChevronRight className={`w-5 h-5 transition-transform duration-300 ${activeTab === tab.id ? 'rotate-90' : ''}`} />
                            </button>
                        ))}
                    </aside>

                    <main className="flex-1">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[3rem] shadow-xl overflow-hidden"
                            >
                                <div className="p-10 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                                    <h2 className="text-2xl font-black text-gray-900 dark:text-white capitalize tracking-tight">{activeTab} Details</h2>
                                </div>

                                <div className="p-10 space-y-12">
                                    {activeTab === 'notifications' && (
                                        <div className="space-y-6">
                                            {[
                                                { title: 'Email Notifications', desc: 'Receive daily sales summaries and critical alerts via email', icon: Bell },
                                                { title: 'Push Notifications', desc: 'Get instant browser alerts for stock updates and sales', icon: Smartphone },
                                                { title: 'System Sounds', desc: 'Play audible feedback on successful transactions', icon: Volume2 },
                                            ].map((item, i) => (
                                                <div key={i} className="flex items-center justify-between p-6 bg-gray-50/50 dark:bg-gray-800/50 rounded-3xl border border-gray-100 dark:border-gray-700 hover:border-indigo-100 dark:hover:border-indigo-900/30 transition-colors group">
                                                    <div className="flex items-center gap-6">
                                                        <div className="w-14 h-14 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                                            <item.icon className="w-7 h-7 text-indigo-600" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-lg font-bold text-gray-900 dark:text-white">{item.title}</h4>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm">{item.desc}</p>
                                                        </div>
                                                    </div>
                                                    <label className="relative inline-flex items-center cursor-pointer scale-110">
                                                        <input type="checkbox" className="sr-only peer" defaultChecked={i < 2} />
                                                        <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 shadow-inner"></div>
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {activeTab === 'appearance' && (
                                        <div className="space-y-12">
                                            <section>
                                                <div className="flex items-center gap-2 mb-6 text-indigo-600 dark:text-indigo-400">
                                                    <Monitor className="w-5 h-5" />
                                                    <h3 className="text-sm font-black uppercase tracking-[0.2em]">Interface Theme</h3>
                                                </div>
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                                    {[
                                                        { id: 'light', icon: Sun, label: 'Light Mode', desc: 'Crisp and clean' },
                                                        { id: 'dark', icon: Moon, label: 'Dark Mode', desc: 'Sleek and easy' },
                                                        { id: 'system', icon: Monitor, label: 'System Default', desc: 'Match your OS' },
                                                    ].map((t) => (
                                                        <button
                                                            key={t.id}
                                                            onClick={() => setTheme(t.id as any)}
                                                            className={`flex flex-col items-center gap-5 p-8 rounded-[2.5rem] transition-all border-2 group ${theme === t.id
                                                                ? 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-600 shadow-lg shadow-indigo-600/10'
                                                                : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                                                                }`}
                                                        >
                                                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${theme === t.id ? 'bg-indigo-600 text-white' : 'bg-gray-50 dark:bg-gray-900 text-gray-400 group-hover:scale-110'}`}>
                                                                <t.icon className="w-8 h-8" />
                                                            </div>
                                                            <div className="text-center">
                                                                <h4 className="font-black text-gray-900 dark:text-white">{t.label}</h4>
                                                                <p className="text-xs text-gray-500 mt-1">{t.desc}</p>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            </section>

                                            <section>
                                                <div className="flex items-center gap-2 mb-6 text-indigo-600 dark:text-indigo-400">
                                                    <Paintbrush className="w-5 h-5" />
                                                    <h3 className="text-sm font-black uppercase tracking-[0.2em]">Design Accents</h3>
                                                </div>
                                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                                                    {accentColors.map((color) => (
                                                        <button
                                                            key={color.id}
                                                            onClick={() => setAccentColor(color.id)}
                                                            className={`relative group p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 ${accentColor === color.id
                                                                ? 'border-indigo-600 bg-indigo-50/30 dark:bg-indigo-900/10 shadow-lg'
                                                                : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'
                                                                }`}
                                                        >
                                                            <div className={`w-12 h-12 rounded-2xl ${color.color} flex items-center justify-center text-white shadow-lg shadow-${color.id}-600/30 transition-transform group-hover:scale-110`}>
                                                                {accentColor === color.id && <Check className="w-6 h-6 stroke-3" />}
                                                            </div>
                                                            <span className={`text-[10px] font-bold uppercase tracking-wider ${accentColor === color.id ? 'text-indigo-600' : 'text-gray-400'}`}>
                                                                {color.id}
                                                            </span>
                                                        </button>
                                                    ))}
                                                </div>
                                            </section>
                                        </div>
                                    )}

                                    <div className="pt-10 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-6">
                                        <button className="px-8 py-4 text-sm font-black text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all uppercase tracking-widest">
                                            Discard Changes
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            className="relative flex items-center justify-center gap-4 px-12 py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black shadow-2xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-1 active:scale-95 transition-all disabled:opacity-50 disabled:translate-y-0"
                                        >
                                            {saved ? (
                                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-3">
                                                    <CheckCircle2 className="w-6 h-6" />
                                                    Preferences Saved
                                                </motion.div>
                                            ) : (
                                                <>
                                                    {saving ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Smartphone className="w-6 h-6" /></motion.div> : <Save className="w-6 h-6" />}
                                                    Apply Preferences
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

export default AppSettings;
