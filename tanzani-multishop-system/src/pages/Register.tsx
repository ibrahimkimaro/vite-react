import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Phone, Lock, ArrowRight, CheckCircle2, ChevronLeft } from 'lucide-react';
import Input from '../components/ui/Input';
import ThemeToggle from '../providers/ThemeToggle';
import BackgroundPaths from '../components/landing/BackgroundPaths';
import SocialLoginButtons from '../components/auth/SocialLoginButtons';
import CompleteProfileModal from '../components/auth/CompleteProfileModal';
import { useAuth } from '../hooks/useAuth';

const UserRole = {
    OWNER: "OWNER",
    MANAGER: "MANAGER",
    WORKER: "WORKER"
} as const;

type RoleType = typeof UserRole[keyof typeof UserRole];

interface RegisterData {
    fullName: string;
    email: string;
    phone: string;
    role: RoleType;
    password: string;
    password_confirm: string;
}

const Register = () => {


    const [step, setStep] = useState<1 | 2>(1);
    const [formData, setFormData] = useState<RegisterData>({
        fullName: '',
        email: '',
        phone: '',
        role: UserRole.OWNER,
        password: '',
        password_confirm: ''
    });
    const [passwordError, setPasswordError] = useState('');
    const [isValidatingEmail, setIsValidatingEmail] = useState(false);
    const [emailError, setEmailError] = useState('');

    // OAuth Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [oauthData, setOauthData] = useState<{
        name: string;
        email: string;
        credential: string;
        provider: 'google' | 'apple';
    } | null>(null);

    const { register, isLoading } = useAuth();

    const decodeGoogleJWT = (token: string) => {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));

            return JSON.parse(jsonPayload);
        } catch (error) {
            console.error("Error decoding JWT:", error);
            return null;
        }
    };

    const handleOAuthSuccess = (credential: string, provider: 'google' | 'apple') => {
        if (provider === 'google') {
            const userData = decodeGoogleJWT(credential);
            if (userData) {
                setOauthData({
                    name: userData.name || '',
                    email: userData.email || '',
                    credential,
                    provider
                });
                setIsModalOpen(true);
            }
        }
    };

    const handleEmailValidation = async (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setEmailError('Please enter a valid email address');
            return;
        }

        setIsValidatingEmail(true);
        setEmailError('');

        try {
            const apiKey = import.meta.env.VITE_HUNTER_API_KEY;
            const response = await fetch(`https://api.hunter.io/v2/email-verifier?email=${encodeURIComponent(email)}&api_key=${apiKey}`);
            const result = await response.json();

            if (result.data) {
                const { status, disposable, block, gibberish } = result.data;

                if (block) {
                    setEmailError('This email domain is blocked.');
                    setIsValidatingEmail(false);
                    return;
                }

                if (disposable) {
                    setEmailError('Disposable email addresses are not allowed.');
                    setIsValidatingEmail(false);
                    return;
                }

                if (gibberish) {
                    setEmailError('This email address looks like gibberish.');
                    setIsValidatingEmail(false);
                    return;
                }

                // If status is valid or accept_all, we proceed
                // accept_all means the server accepts all emails for the domain, common in business
                if (status === 'valid' || status === 'accept_all') {
                    setStep(2);
                } else {
                    setEmailError(`This email is ${status}. Please use a valid email.`);
                }
            } else {
                setEmailError('Failed to verify email. Please try again.');
            }
        } catch (error) {
            console.error('Email verification error:', error);
            setEmailError('Verification service unavailable. Please try again later.');
        } finally {
            setIsValidatingEmail(false);
        }
    };

    function formatTzPhoneNUmber(phone: string) {
        phone = phone.replace(/\D/g, '');
        if (phone.startsWith("0")) {
            return "+255" + phone.slice(1)
        }
        if (phone.startsWith("255")) {
            return "+" + phone;
        }
        if (phone.startsWith("")) {
            return "+255" + phone;
        }
        if (phone.startsWith("+255")) {
            return phone;
        }
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {

        e.preventDefault();

        if (formData.password !== formData.password_confirm) {
            setPasswordError('Passwords do not match');
            return;
        }

        setPasswordError('');
        const phone_formatted = formatTzPhoneNUmber(formData.phone) || formData.phone;

        register({
            full_name: formData.fullName,
            email: formData.email,
            phone_number: phone_formatted,
            role: formData.role,
            password: formData.password,
            password_confirm: formData.password_confirm
        });

    };

    const LiquidButton = ({ onClick, disabled, loading, text, type = "button" }: any) => (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className="relative w-full group overflow-hidden rounded-xl p-px focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
        >
            <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
            <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-xl bg-slate-950 px-8 py-3 text-sm font-medium text-white backdrop-blur-3xl transition-all group-hover:bg-slate-900">
                {loading ? (
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Processing...</span>
                    </div>
                ) : (
                    <span className="flex items-center gap-2">
                        {text} <ArrowRight className="w-4 h-4" />
                    </span>
                )}
            </span>
        </button>
    );

    return (
        <div className="min-h-screen w-screen flex items-center justify-center p-4 relative overflow-hidden">
            <BackgroundPaths />

            <div className="absolute top-4 right-4 z-20">
                <ThemeToggle />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-lg relative z-10"
            >
                <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700/50 p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                            Create Account
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400">
                            Join INTAAZ – Multi-Shop Sales & Ledger Management Platform today
                        </p>
                    </div>

                    <AnimatePresence mode="wait">
                        {step === 1 ? (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-6"
                            >
                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Email Address
                                    </label>
                                    <Input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => {
                                            setFormData({ ...formData, email: e.target.value });
                                            setEmailError('');
                                        }}
                                        placeholder="seanfuckingwallace@company.com"
                                        icon={<Mail className="w-4 h-4" />}
                                        autoFocus
                                        error={emailError}
                                    />
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        We'll verify your email before proceeding.
                                    </p>
                                </div>

                                <LiquidButton
                                    onClick={() => handleEmailValidation(formData.email)}
                                    text="Continue"
                                    loading={isValidatingEmail}
                                />

                                <SocialLoginButtons onSuccess={handleOAuthSuccess} />
                            </motion.div>
                        ) : (
                            <motion.form
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onSubmit={handleSubmit}
                                className="space-y-4"
                            >
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="flex items-center text-sm text-slate-500 hover:text-primary-600 mb-4 transition-colors"
                                >
                                    <ChevronLeft className="w-4 h-4 mr-1" />
                                    Back to Email
                                </button>

                                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-2 mb-4">
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                    <span className="text-sm text-green-700 dark:text-green-300 font-medium">
                                        {formData.email} is valid
                                    </span>
                                </div>

                                <Input
                                    label="Full Name"
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    placeholder="Sean Wallace"
                                    icon={<User className="w-4 h-4" />}
                                    required
                                />

                                <Input
                                    label="Phone Number"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+255..."
                                    icon={<Phone className="w-4 h-4" />}
                                    required
                                />

                                <div className="space-y-1">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Role
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {Object.values(UserRole).map((role) => (
                                            <button
                                                key={role}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, role })}
                                                className={`px-2 py-2 text-xs font-small rounded-lg border transition-all ${formData.role === role
                                                    ? 'bg-primary-600 text-white border-primary-600'
                                                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-primary-500'
                                                    }`}
                                            >
                                                {role}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <Input
                                    label="Password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder="••••••••"
                                    icon={<Lock className="w-4 h-4" />}
                                    required
                                />

                                <Input
                                    label="Confirm Password"
                                    type="password"
                                    value={formData.password_confirm}
                                    onChange={(e) => setFormData({ ...formData, password_confirm: e.target.value })}
                                    placeholder="••••••••"
                                    icon={<Lock className="w-4 h-4" />}
                                    required
                                    error={passwordError}
                                />

                                <div className="pt-4">
                                    <LiquidButton
                                        type="submit"
                                        text="Create Account"
                                        loading={isLoading}
                                    />
                                </div>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    <div className="mt-8 text-center">
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold transition-colors"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* OAuth Completion Modal */}
            {oauthData && (
                <CompleteProfileModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    userData={{ name: oauthData.name, email: oauthData.email }}
                    credential={oauthData.credential}
                    provider={oauthData.provider}
                />
            )}
        </div>
    );
};

export default Register;

