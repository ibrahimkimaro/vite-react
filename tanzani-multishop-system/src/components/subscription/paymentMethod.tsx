import { useState } from 'react';
import { X, CreditCard, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';
import type { PaymentMethod, MobileMoneyProvider } from '../../types/subscription.types';

interface PaymentMethodDialogProps {
    isOpen: boolean;
    onClose: () => void;
    shopId: string;
    onSuccess: (paymentMethod: PaymentMethod) => void;
}

const PROVIDERS: { value: MobileMoneyProvider; label: string; color: string }[] = [
    { value: 'MPESA', label: 'M-Pesa (Vodacom)', color: 'bg-red-500' },
    { value: 'TIGOPESA', label: 'Tigo Pesa', color: 'bg-blue-500' },
    { value: 'AIRTELMONEY', label: 'Airtel Money', color: 'bg-red-600' },
    { value: 'HALOPESA', label: 'HaloPesa (Halotel)', color: 'bg-purple-500' },
];

const PaymentMethodDialog = ({ isOpen, onClose, shopId, onSuccess }: PaymentMethodDialogProps) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        provider: 'MPESA' as MobileMoneyProvider,
        phone_number: '',
        account_name: '',
        is_default: true,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post(
                `/api/subscription/payment-methods/${shopId}/`,
                formData
            );

            onSuccess(response.data);
            onClose();

            // Reset form
            setFormData({
                provider: 'MPESA',
                phone_number: '',
                account_name: '',
                is_default: true,
            });
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to add payment method');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    {/* Dialog */}
                    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
                                        <CreditCard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Add Payment Method
                                        </h2>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Mobile money for subscription billing
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                {/* Error Message */}
                                {error && (
                                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                                        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                                    </div>
                                )}

                                {/* Provider Selection */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Mobile Money Provider
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {PROVIDERS.map((provider) => (
                                            <button
                                                key={provider.value}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, provider: provider.value })}
                                                className={`relative p-4 rounded-xl border-2 transition-all ${formData.provider === provider.value
                                                    ? 'border-indigo-500 text-blue-500'
                                                    : 'border-gray-200 bg-cyan-900  hover:border-gray-300 dark:hover:border-gray-600'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 ${provider.color} rounded-lg flex items-center justify-center`}>
                                                        <span className="font-bold text-lg">
                                                            {provider.label.charAt(0)}
                                                        </span>
                                                    </div>
                                                    <span className="text-sm font-medium ">
                                                        {provider.label}
                                                    </span>
                                                </div>
                                                {formData.provider === provider.value && (
                                                    <div className="absolute top-2 right-2">
                                                        <Check className="w-5 h-5 text-red-700 dark:text-indigo-400" />
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Phone Number */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={formData.phone_number}
                                        onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                                        placeholder="+255712345678 or 0712345678"
                                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Enter the number registered with your mobile money wallet
                                    </p>
                                </div>

                                {/* Account Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Account Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.account_name}
                                        onChange={(e) => setFormData({ ...formData, account_name: e.target.value })}
                                        placeholder="Sean Wallace"
                                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Name registered with the mobile money account
                                    </p>
                                </div>

                                {/* Default checkbox */}
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_default}
                                        onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                                        className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">
                                        Set as default payment method
                                    </span>
                                </label>

                                {/* Buttons */}
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? 'Adding...' : 'Add Payment Method'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};

export default PaymentMethodDialog;