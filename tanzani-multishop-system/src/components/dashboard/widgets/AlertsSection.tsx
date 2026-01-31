import React from 'react';
import { AlertTriangle, CreditCard, RefreshCw } from 'lucide-react';

import { motion } from 'framer-motion';

const AlertsSection: React.FC = () => {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.5
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
            {/* Low Stock Warning */}
            <motion.div variants={item} className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/40 rounded-lg text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-amber-900 dark:text-amber-200">Low Stock Warning</h4>
                        <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                            12 items are below safety stock levels.
                        </p>
                    </div>
                </div>
                <button className="mt-4 w-full py-2 bg-white dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-200 font-medium rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors text-sm">
                    Restock Now
                </button>
            </motion.div>

            {/* Subscription Expiring */}
            <motion.div variants={item} className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg text-indigo-600 dark:text-indigo-400">
                        <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-indigo-900 dark:text-indigo-200">Subscription Renewal</h4>
                        <p className="text-sm text-indigo-700 dark:text-indigo-400 mt-1">
                            Your Pro plan expires in 5 days.
                        </p>
                    </div>
                </div>
                <button className="mt-4 w-full py-2 bg-indigo-600 dark:bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-700 transition-colors text-sm">
                    Renew Plan
                </button>
            </motion.div>

            {/* Ledger Reconciliation */}
            <motion.div variants={item} className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-rose-100 dark:bg-rose-900/40 rounded-lg text-rose-600 dark:text-rose-400">
                        <RefreshCw className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-rose-900 dark:text-rose-200">Unreconciled Ledger</h4>
                        <p className="text-sm text-rose-700 dark:text-rose-400 mt-1">
                            3 pending transactions need review.
                        </p>
                    </div>
                </div>
                <button className="mt-4 w-full py-2 bg-white dark:bg-rose-900/30 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-200 font-medium rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors text-sm">
                    Review Ledger
                </button>
            </motion.div>
        </motion.div>
    );
};

export default AlertsSection;
