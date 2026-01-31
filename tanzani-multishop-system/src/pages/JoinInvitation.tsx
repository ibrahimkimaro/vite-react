import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Store, CheckCircle, XCircle, Loader } from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';

const JoinInvitation = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [invitation, setInvitation] = useState<any>(null);
    const { shopId } = useParams<{ shopId: string }>();

    useEffect(() => {
        // If not authenticated, redirect to login with return URL
        if (!isAuthenticated) {
            navigate(`/register?redirect=/join/${token}`);
            return;
        }

        // Auto-accept invitation
        acceptInvitation();
    }, [isAuthenticated, token]);

    const acceptInvitation = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.post('/api/shops/join/', { token });

            setSuccess(true);
            setInvitation(response.data);

            // Redirect to appropriate dashboard after 2 seconds
            setTimeout(() => {
                const userRole = localStorage.getItem('user_role'); // Or get from auth store
                const redirectPath = userRole === 'WORKER'
                    ? `/worker/shop/${response.data.shop.id}/dashboard`
                    : `/shopOwner/shop/${response.data.shop.id}/dashboard`;
                navigate(redirectPath);
            }, 2000);
        } catch (err: any) {
            setError(
                err.response?.data?.token?.[0] ||
                err.response?.data?.detail ||
                'Failed to accept invitation'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md w-full"
            >
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Store className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Join Shop
                        </h1>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="text-center py-8">
                            <Loader className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto mb-4" />
                            <p className="text-gray-600 dark:text-gray-400">
                                Accepting invitation...
                            </p>
                        </div>
                    )}

                    {/* Success State */}
                    {success && (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                Welcome aboard! 🎉
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                                You've successfully joined {invitation?.shop?.name}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Redirecting to dashboard...
                            </p>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                Oops! Something went wrong
                            </h2>
                            <p className="text-red-600 dark:text-red-400 mb-6">
                                {error}
                            </p>
                            <button
                                onClick={() => navigate(`/worker/${shopId}/dashboard`)}
                                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold"
                            >
                                Go to My Shops
                            </button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default JoinInvitation;