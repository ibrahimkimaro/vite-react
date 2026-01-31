import React, { useState } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Legend
} from 'recharts';

const data = [
    { name: 'Mon', sales: 4000, profit: 2400, expense: 1600 },
    { name: 'Tue', sales: 3000, profit: 1398, expense: 1602 },
    { name: 'Wed', sales: 2000, profit: 9800, expense: 2200 },
    { name: 'Thu', sales: 2780, profit: 3908, expense: 2000 },
    { name: 'Fri', sales: 1890, profit: 4800, expense: 2181 },
    { name: 'Sat', sales: 2390, profit: 3800, expense: 2500 },
    { name: 'Sun', sales: 3490, profit: 4300, expense: 2100 },
];

import { motion } from 'framer-motion';
import { useTheme } from '../../../providers/themeProviders';

const ChartsSection: React.FC = () => {
    const [timeRange, setTimeRange] = useState('Weekly');
    const { actualTheme } = useTheme();
    const isDark = actualTheme === 'dark';

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sales Trend Chart */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm"
            >
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Sales Trend</h3>
                    <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                        {['Daily', 'Weekly', 'Monthly'].map((range) => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range)}
                                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${timeRange === range
                                    ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                            >
                                {range}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#374151" : "#f3f4f6"} />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 12 }}
                                tickFormatter={(value) => `TZS ${value}`}
                            />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '8px',
                                    border: 'none',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                    backgroundColor: isDark ? '#1f2937' : '#fff',
                                    color: isDark ? '#fff' : '#000'
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey="sales"
                                stroke="#4f46e5"
                                strokeWidth={3}
                                dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
                                activeDot={{ r: 6 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>

            {/* Profit vs Expenses Chart */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm"
            >
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Profit vs Expenses</h3>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#374151" : "#f3f4f6"} />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 12 }}
                                tickFormatter={(value) => `TZS ${value}`}
                            />
                            <Tooltip
                                cursor={{ fill: isDark ? '#374151' : '#f9fafb' }}
                                contentStyle={{
                                    borderRadius: '8px',
                                    border: 'none',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                    backgroundColor: isDark ? '#1f2937' : '#fff',
                                    color: isDark ? '#fff' : '#000'
                                }}
                            />
                            <Legend iconType="circle" />
                            <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} name="Profit" />
                            <Bar dataKey="expense" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Expenses" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>
        </div>
    );
};

export default ChartsSection;
