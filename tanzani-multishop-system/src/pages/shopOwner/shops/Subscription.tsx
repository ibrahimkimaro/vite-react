import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../../../components/dashboard/layout/DashboardLayout';
import { motion } from 'framer-motion';
import { Check, Users, Package, Store, TrendingUp, Clock } from 'lucide-react';
import api from '../../../lib/api';
import LoadingScreen from '../../../components/ui/LoadingScreen';
import type { Plan, ShopWithSubscription } from '../../../types/subscription.types';
import PaymentMethodDialog from '../../../components/subscription/paymentMethod';
import type { PaymentMethod } from '../../../types/subscription.types';
const Subscription = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const [loading, setLoading] = useState(true);
    const [shop, setShop] = useState<ShopWithSubscription | null>(null);
    const [plans, setPlans] = useState<Plan[]>([]);



    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    const [showPaymentDialog, setShowPaymentDialog] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
    const [subscribing, setSubscribing] = useState(false);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' }>({ show: false, message: '', type: 'success' });


    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const shopResponse = await api.get(`/api/shops/${shopId}/`);
                setShop(shopResponse.data);

                const plansResponse = await api.get('/api/subscription/plans/');
                setPlans(plansResponse.data);



                // Fetch payment methods
                const paymentResponse = await api.get(`/api/subscription/payment-methods/${shopId}/`);
                setPaymentMethods(paymentResponse.data);
                console.log(paymentResponse.data)

            } catch (error) {
                console.error('Error fetching subscription data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (shopId) {
            fetchData();
        }
    }, [shopId]);

    const handleSubscribe = async (plan: Plan) => {
        setSelectedPlan(plan);

        // If paid plan and no payment methods, show payment dialog directly
        if (plan.price > 0 && paymentMethods.length === 0) {
            setShowPaymentDialog(true);
            return;
        }

        // Show confirmation dialog
        setShowConfirmDialog(true);
    };

    const createSubscription = async (plan: Plan) => {
        try {
            setSubscribing(true);
            setShowConfirmDialog(false);

            const defaultPayment = paymentMethods.find(pm => pm.is_default);

            const response = await api.post('/api/subscription/subscribe/', {
                shop_id: shopId,
                plan_id: plan.id,
                payment_method_id: defaultPayment?.id || null,
                auto_renew: true,
            });

            // Refresh shop data
            const shopResponse = await api.get(`/api/shops/${shopId}/`);
            setShop(shopResponse.data);

            // Show success toast
            setToast({ show: true, message: 'Subscription activated successfully!', type: 'success' });
            setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
        } catch (error: any) {
            console.error('Subscription error:', error);
            setToast({ show: true, message: error.response?.data?.error || 'Failed to create subscription', type: 'error' });
            setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 3000);
        } finally {
            setSubscribing(false);
        }
    };

    const handlePaymentMethodAdded = async (paymentMethod: PaymentMethod) => {
        setPaymentMethods([...paymentMethods, paymentMethod]);
        setShowPaymentDialog(false);

        // If we were waiting to subscribe, do it now
        if (selectedPlan) {
            await createSubscription(selectedPlan);
            setSelectedPlan(null);
        }
    };

    const handleConfirmSubscription = () => {
        if (selectedPlan) {
            createSubscription(selectedPlan);
        }
    };

    const handleAddNewPaymentMethod = () => {
        setShowConfirmDialog(false);
        setShowPaymentDialog(true);
    };



    if (loading) {
        return <LoadingScreen />;
    }

    // Group plans by base name (Standard and Premium, ignoring yearly/monthly)
    const groupedPlans = plans.reduce((acc, plan) => {
        const baseName = plan.name.replace(' Yearly', '').replace(' Monthly', '');
        if (!acc[baseName]) {
            acc[baseName] = [];
        }
        acc[baseName].push(plan);
        return acc;
    }, {} as Record<string, Plan[]>);

    if (!shop || !shop.active_subscription) {
        return (
            <DashboardLayout>
                {/* <PaymentMethodDialog
                    isOpen={showPaymentDialog}
                    onClose={() => setShowPaymentDialog(false)}
                    shopId={shopId!}
                    onSuccess={handlePaymentMethodAdded}
                /> */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-8"
                >
                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subscription Management</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your plan and billing details.</p>
                    </div>

                    {/* No Active Subscription Alert */}
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-xl flex items-center justify-center shrink-0">
                                <Store className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100">
                                    No Active Subscription
                                </h3>
                                <p className="text-amber-700 dark:text-amber-300 mt-1">
                                    You currently don't have an active subscription plan. Choose a plan below to unlock all features and start managing your shop efficiently.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Available Plans */}
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Choose a Plan to Get Started</h2>
                        <div className="space-y-8">
                            {Object.entries(groupedPlans).map(([baseName, planVariants]) => (
                                <div key={baseName}>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{baseName}</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {planVariants.map((plan) => {
                                            const isPopular = plan.name === 'Standard';

                                            return (
                                                <div
                                                    key={plan.id}
                                                    className={`relative bg-white dark:bg-gray-800 rounded-xl border ${isPopular ? 'border-indigo-500 dark:border-indigo-500 shadow-indigo-100 dark:shadow-none ring-2 ring-indigo-500' : 'border-gray-200 dark:border-gray-700'} shadow-sm p-6 flex flex-col`}
                                                >
                                                    {isPopular && (
                                                        <div className="absolute top-0 right-0 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">
                                                            POPULAR
                                                        </div>
                                                    )}
                                                    <div className="flex items-center justify-between mb-2">
                                                        <h4 className="text-base font-bold text-gray-900 dark:text-white">
                                                            {plan.billing_cycle === 'yearly' ? 'Annual' : 'Monthly'}
                                                        </h4>
                                                        {plan.billing_cycle === 'yearly' && (
                                                            <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full font-semibold">
                                                                2 months free
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{plan.description}</p>

                                                    <div className="mb-6">
                                                        <span className="text-3xl font-bold text-gray-900 dark:text-white">TZS {plan.price.toLocaleString()}</span>
                                                        <span className="text-gray-500 dark:text-gray-400">/{plan.billing_cycle === 'yearly' ? 'year' : 'month'}</span>
                                                    </div>

                                                    <ul className="space-y-2 mb-6 flex-1">
                                                        <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                            <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                                            <span>{plan.max_users} {plan.max_users === 1 ? 'User' : 'Users'}</span>
                                                        </li>
                                                        <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                            <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                                            <span>{plan.max_products.toLocaleString()} Products</span>
                                                        </li>
                                                        <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                            <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                                            <span>{plan.max_shops} {plan.max_shops === 1 ? 'Shop' : 'Shops'}</span>
                                                        </li>
                                                        <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                            <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                                            <span>{plan.max_monthly_sales.toLocaleString()} Monthly Sales</span>
                                                        </li>
                                                    </ul>

                                                    <button
                                                        onClick={() => handleSubscribe(plan)}
                                                        disabled={subscribing}
                                                        className="w-full py-2.5 rounded-lg font-semibold transition-colors bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm disabled:opacity-50"
                                                    >
                                                        {subscribing ? 'Processing...' : 'Choose Plan'}
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </DashboardLayout>
        );
    }

    const subscription = shop.active_subscription;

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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
            case 'trial': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800';
            case 'past_due': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800';
            case 'suspended':
            case 'expired':
            case 'canceled': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
            default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700';
        }
    };

    const getTrialDaysRemaining = () => {
        if (!subscription.is_in_trial || !subscription.trial_end) return 0;
        const trialEnd = new Date(subscription.trial_end);
        const now = new Date();
        const diffTime = trialEnd.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return Math.max(0, diffDays);
    };

    const trialDaysRemaining = getTrialDaysRemaining();

    return (
        <DashboardLayout>
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-8"
            >
                {/* Header */}
                <motion.div variants={item}>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subscription Management</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your plan, billing details, and usage limits.</p>
                </motion.div>
                <PaymentMethodDialog
                    isOpen={showPaymentDialog}
                    onClose={() => setShowPaymentDialog(false)}
                    shopId={shopId!}
                    onSuccess={handlePaymentMethodAdded}
                />

                {/* Trial Alert */}
                {subscription.is_in_trial && (
                    <motion.div
                        variants={item}
                        className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6"
                    >
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center shrink-0">
                                <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100">
                                    Trial Period Active
                                </h3>
                                <p className="text-blue-700 dark:text-blue-300 mt-1">
                                    You have <span className="font-bold">{trialDaysRemaining} days</span> remaining in your {subscription.plan_details.name} plan trial.
                                    {subscription.trial_end && (
                                        <span className="block mt-1 text-sm">
                                            Trial ends on {new Date(subscription.trial_end).toLocaleDateString()}
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Current Subscription Details */}
                <motion.div variants={item} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Current Plan: {subscription.plan_details.name}</h2>
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(subscription.status)} capitalize`}>
                                    {subscription.status.replace('_', ' ')}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Billing Cycle: <span className="font-medium text-gray-900 dark:text-gray-200 capitalize">{subscription.billing_cycle}</span>
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                {subscription.currency} {subscription.amount.toLocaleString()}
                                <span className="text-sm font-normal text-gray-500 dark:text-gray-400">/{subscription.billing_cycle === 'monthly' ? 'mo' : 'yr'}</span>
                            </p>
                            {!subscription.is_in_trial && subscription.next_billing_date && (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Next billing: {new Date(subscription.next_billing_date).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Usage Stats */}
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><Users className="w-4 h-4" /> Users</span>
                                <span className="font-medium text-gray-900 dark:text-gray-200">0 / {subscription.max_users}</span>
                            </div>
                            <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `0%` }}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><Package className="w-4 h-4" /> Products</span>
                                <span className="font-medium text-gray-900 dark:text-gray-200">0 / {subscription.max_products}</span>
                            </div>
                            <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `0%` }}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><Store className="w-4 h-4" /> Shops</span>
                                <span className="font-medium text-gray-900 dark:text-gray-200">1 / {subscription.max_shops}</span>
                            </div>
                            <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `${(1 / subscription.max_shops) * 100}%` }}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Monthly Sales</span>
                                <span className="font-medium text-gray-900 dark:text-gray-200">0 / {subscription.max_monthly_sales}</span>
                            </div>
                            <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `0%` }}
                                />
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Available Plans */}
                <motion.div variants={item}>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Available Plans</h2>
                    <div className="space-y-8">
                        {Object.entries(groupedPlans).map(([baseName, planVariants]) => (
                            <div key={baseName}>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{baseName}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {planVariants.map((plan) => {
                                        const isCurrentPlan = subscription.plan_details.name === plan.name;
                                        const isPopular = plan.name === 'Standard';

                                        return (
                                            <div
                                                key={plan.id}
                                                className={`relative bg-white dark:bg-gray-800 rounded-xl border ${isPopular ? 'border-indigo-500 dark:border-indigo-500 shadow-indigo-100 dark:shadow-none ring-1 ring-indigo-500' : 'border-gray-200 dark:border-gray-700'} shadow-sm p-6 flex flex-col`}
                                            >
                                                {isPopular && (
                                                    <div className="absolute top-0 right-0 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">
                                                        POPULAR
                                                    </div>
                                                )}
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="text-base font-bold text-gray-900 dark:text-white">
                                                        {plan.billing_cycle === 'yearly' ? 'Annual' : 'Monthly'}
                                                    </h4>
                                                    {plan.billing_cycle === 'yearly' && (
                                                        <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full font-semibold">
                                                            2 months free
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{plan.description}</p>

                                                <div className="mb-6">
                                                    <span className="text-3xl font-bold text-gray-900 dark:text-white">TZS {plan.price.toLocaleString()}</span>
                                                    <span className="text-gray-500 dark:text-gray-400">/{plan.billing_cycle === 'yearly' ? 'year' : 'month'}</span>
                                                </div>

                                                <ul className="space-y-2 mb-6 flex-1">
                                                    <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                        <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                                        <span>{plan.max_users} {plan.max_users === 1 ? 'User' : 'Users'}</span>
                                                    </li>
                                                    <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                        <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                                        <span>{plan.max_products.toLocaleString()} Products</span>
                                                    </li>
                                                    <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                        <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                                        <span>{plan.max_shops} {plan.max_shops === 1 ? 'Shop' : 'Shops'}</span>
                                                    </li>
                                                    <li className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                        <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                                                        <span>{plan.max_monthly_sales.toLocaleString()} Monthly Sales</span>
                                                    </li>
                                                </ul>

                                                <button
                                                    onClick={() => handleSubscribe(plan)}
                                                    // disabled={subscribing}
                                                    className={`w-full py-2.5 rounded-lg font-semibold transition-colors ${isCurrentPlan
                                                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                                                        }`}
                                                    disabled={isCurrentPlan}
                                                >
                                                    {isCurrentPlan ? 'Current Plan' : 'Upgrade'}
                                                </button>
                                            </div>
                                        );
                                    })}

                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>


                {/* Confirmation Dialog */}
                {showConfirmDialog && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4 p-6"
                        >
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                                Confirm Subscription Upgrade
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                {paymentMethods.length > 0 ? (
                                    <>
                                        Would you like to use your saved payment method to upgrade to <span className="font-semibold">{selectedPlan?.name}</span>?
                                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Payment Method:</h2>
                                        <span className="block mt-2 text-sm text-gray-500 dark:text-gray-400">
                                            account name: {paymentMethods.find(pm => pm.is_default)?.id ? `${paymentMethods.find(pm => pm.is_default)?.account_name}` : 'Default method'}
                                        </span>
                                        <span className="block mt-2 text-sm text-gray-500 dark:text-gray-400">
                                            Account number: {paymentMethods.find(pm => pm.is_default)?.id ? `${paymentMethods.find(pm => pm.is_default)?.phone_number}` : 'Default method'}
                                        </span>

                                        <span className="block mt-2 font-bold text-lg text-gray-500 dark:text-gray-400">
                                            Amount to Pay: {Math.round(selectedPlan?.price!)} {selectedPlan?.currency}
                                        </span>
                                    </>
                                ) : (
                                    'You need to add a payment method to upgrade your subscription.'
                                )}
                            </p>
                            <div className="flex gap-3">
                                {paymentMethods.length > 0 && (
                                    <button
                                        onClick={handleConfirmSubscription}
                                        disabled={subscribing}
                                        className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
                                    >
                                        {subscribing ? 'Processing...' : 'Use Saved Method'}
                                    </button>
                                )}
                                <button
                                    onClick={handleAddNewPaymentMethod}
                                    disabled={subscribing}
                                    className="flex-1 py-2.5 px-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold transition-colors disabled:opacity-50"
                                >
                                    {paymentMethods.length > 0 ? 'Add New Method' : 'Add Payment Method'}
                                </button>
                                {paymentMethods.length > 0 && (
                                    <button
                                        onClick={() => setShowConfirmDialog(false)}
                                        disabled={subscribing}
                                        className="py-2.5 px-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold transition-colors disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Toast Notification */}
                {toast.show && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 px-6 py-4 rounded-lg shadow-lg ${toast.type === 'success'
                            ? 'bg-green-600 text-white'
                            : 'bg-red-600 text-white'
                            }`}
                    >
                        <p className="font-semibold">{toast.message}</p>
                    </motion.div>
                )}
            </motion.div>
        </DashboardLayout>
    );
};

export default Subscription;
