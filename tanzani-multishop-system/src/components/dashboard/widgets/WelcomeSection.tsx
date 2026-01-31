import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../../store/authStore';

const WelcomeSection: React.FC = () => {
    const { user } = useAuthStore();

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) return 'Good morning';
        if (hour >= 12 && hour < 17) return 'Good afternoon';
        if (hour >= 17 && hour < 21) return 'Good evening';
        return 'Good night';
    };

    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {getGreeting()}, {user?.full_name || 'User'} 👋
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Here's what's happening with your shop today.
                </p>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{currentDate}</span>
                </div>
                <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
                <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>Last sync: 2 mins ago</span>
                </div>
            </div>
        </motion.div>
    );
};

export default WelcomeSection;
