import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Store,
    ChevronRight,
    Save,
    CheckCircle2,
    Building2,
    MapPin,
    Smartphone,
    ArrowLeft
} from 'lucide-react';
import DashboardLayout from '../../../components/dashboard/layout/DashboardLayout';
import { useNavigate } from 'react-router-dom';
// import DashboardLayout from '../../components/dashboard/layout/DashboardLayout';

const ShopSettings: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'details' | 'address'>('details');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const navigate = useNavigate();

    const tabs = [
        { id: 'details', label: 'Business Profile', icon: Store },
        { id: 'address', label: 'Store Location', icon: MapPin },
    ] as const;

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }, 1500);
    };

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <DashboardLayout>
            <button
                onClick={handleBack}
                className="flex items-center gap-2 px-4 py-2 border-b-emerald-950 border-b-2 text-gray-950 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all font-bold group"
            >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                Go Back
            </button>
            <div className="max-w-9xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 dark:text-white">Shop Settings</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Configure your business location information</p>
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
                                    <h2 className="text-xl font-black text-gray-900 dark:text-white capitalize">Shop {activeTab}</h2>
                                </div>

                                <div className="p-8 space-y-8">
                                    {activeTab === 'details' && (
                                        <div className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Shop Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Enter shop name"
                                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Registration No (BRELA)</label>
                                                    <div className="relative">
                                                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. 123456789"
                                                            className="w-full pl-12 pr-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Business Category</label>
                                                    <select className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white appearance-none">
                                                        <option>Retail & Wholesale</option>
                                                        <option>Electronics</option>
                                                        <option>Groceries</option>
                                                        <option>Fashion</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">TRA TIN Number</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Enter TIN Number"
                                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'address' && (
                                        <div className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">City</label>
                                                    <input
                                                        type="text"
                                                        defaultValue="Dar es Salaam"
                                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Region / District</label>
                                                    <input
                                                        type="text"
                                                        defaultValue="Ilala"
                                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                    />
                                                </div>
                                                <div className="col-span-full space-y-2">
                                                    <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">Full Physical Address</label>
                                                    <textarea
                                                        rows={3}
                                                        className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-white"
                                                        placeholder="Vingunguti Area, near the market..."
                                                    />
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
            </div>
        </DashboardLayout>
    );
};

export default ShopSettings;
