import React from 'react';
import { ShoppingBag, UserPlus, FileText, AlertCircle } from 'lucide-react';

import { motion } from 'framer-motion';

const RecentActivity: React.FC = () => {
    const activities = [
        {
            id: 1,
            type: 'sale',
            title: 'New Sale Recorded',
            description: 'Order #1234 sold to Walk-in Customer',
            time: '10 mins ago',
            amount: 'TZS 45,000',
            icon: ShoppingBag,
            color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
        },
        {
            id: 2,
            type: 'user',
            title: 'New Staff Added',
            description: 'Sarah James was added as a Cashier',
            time: '2 hours ago',
            icon: UserPlus,
            color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
        },
        {
            id: 3,
            type: 'ledger',
            title: 'Ledger Entry Updated',
            description: 'Payment received from Supplier X',
            time: '4 hours ago',
            amount: 'TZS 150,000',
            icon: FileText,
            color: 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
        },
        {
            id: 4,
            type: 'alert',
            title: 'Low Stock Alert',
            description: 'Product "Blue T-Shirt" is running low (5 left)',
            time: 'Yesterday',
            icon: AlertCircle,
            color: 'bg-amber-100 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
        },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm h-full"
        >
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Activity</h3>
                <button className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300">View All</button>
            </div>
            <div className="p-6">
                <div className="space-y-6">
                    {activities.map((activity) => (
                        <div key={activity.id} className="flex gap-4">
                            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${activity.color}`}>
                                <activity.icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                        {activity.title}
                                    </p>
                                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                                        {activity.time}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                    {activity.description}
                                </p>
                                {activity.amount && (
                                    <p className="text-xs font-semibold text-gray-900 dark:text-gray-200 mt-1">
                                        {activity.amount}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
};

export default RecentActivity;
