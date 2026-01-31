import React from 'react';
import {
    DollarSign,
    TrendingUp,
    Package,
    AlertTriangle,
    Wallet,
    Users
} from 'lucide-react';

import { motion } from 'framer-motion';

const KPICards: React.FC = () => {
    const kpis = [
        {
            title: "Today's Sales",
            value: "TZS 450,000",
            change: "+12.5%",
            trend: "up",
            icon: DollarSign,
            color: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-50 dark:bg-emerald-900/20",
            badgeColor: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20"
        },
        {
            title: "Monthly Revenue",
            value: "TZS 12.5M",
            change: "+8.2%",
            trend: "up",
            icon: TrendingUp,
            color: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-50 dark:bg-blue-900/20",
            badgeColor: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20"
        },
        {
            title: "Total Products",
            value: "1,240",
            change: "+24 new",
            trend: "neutral",
            icon: Package,
            color: "text-indigo-600 dark:text-indigo-400",
            bg: "bg-indigo-50 dark:bg-indigo-900/20",
            badgeColor: "text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800"
        },
        {
            title: "Low Stock Items",
            value: "12",
            change: "Requires attention",
            trend: "down",
            icon: AlertTriangle,
            color: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-50 dark:bg-amber-900/20",
            badgeColor: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20"
        },
        {
            title: "Outstanding Balance",
            value: "TZS 850,000",
            change: "-5.4%",
            trend: "down", // Good for debt to go down
            icon: Wallet,
            color: "text-rose-600 dark:text-rose-400",
            bg: "bg-rose-50 dark:bg-rose-900/20",
            badgeColor: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20"
        },
        {
            title: "Active Users",
            value: "8",
            change: "All active",
            trend: "neutral",
            icon: Users,
            color: "text-purple-600 dark:text-purple-400",
            bg: "bg-purple-50 dark:bg-purple-900/20",
            badgeColor: "text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800"
        },
    ];

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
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
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
        >
            {kpis.map((kpi, index) => (
                <motion.div
                    key={index}
                    variants={item}
                    className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow"
                >
                    <div className="flex items-start justify-between">
                        <div className={`p-2 rounded-lg ${kpi.bg}`}>
                            <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                        </div>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${kpi.badgeColor}`}>
                            {kpi.change}
                        </span>
                    </div>

                    <div className="mt-4">
                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{kpi.title}</h3>
                        <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">{kpi.value}</p>
                    </div>
                </motion.div>
            ))}
        </motion.div>
    );
};

export default KPICards;
