import React, { useEffect } from 'react';
import { CheckCircle2, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const SubscriptionWidget: React.FC = () => {

    useEffect(() => {

    }, [])


    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 text-white shadow-lg h-full relative overflow-hidden"
        >
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-indigo-500 rounded-full opacity-20 blur-xl" />
            <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-purple-500 rounded-full opacity-20 blur-xl" />

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-500/20 rounded-lg">
                            <Zap className="w-5 h-5 text-indigo-400" />
                        </div>
                        <span className="font-semibold text-lg">Pro Plan</span>
                    </div>
                    <span className="px-2 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-medium rounded-full border border-indigo-500/30">
                        Active
                    </span>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Billing Cycle</span>
                        <span className="font-medium">Monthly</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Expires On</span>
                        <span className="font-medium">Jan 28, 2026</span>
                    </div>

                    <div className="pt-4 border-t border-gray-700">
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-400">Users</span>
                            <span className="font-medium">8 / 10</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-1.5">
                            <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: '80%' }} />
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-400">Products</span>
                            <span className="font-medium">1,240 / 2,000</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-1.5">
                            <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '62%' }} />
                        </div>
                    </div>
                </div>

                <button className="w-full py-2.5 bg-white text-gray-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2">
                    Upgrade Plan
                </button>
            </div>
        </motion.div>
    );
};

export default SubscriptionWidget;
