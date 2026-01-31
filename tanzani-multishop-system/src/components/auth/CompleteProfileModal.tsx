import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, X, CheckCircle2, ArrowRight } from 'lucide-react';
import Input from '../ui/Input';
import { useAuth } from '../../hooks/useAuth';

const UserRole = {
    OWNER: "OWNER",
    MANAGER: "MANAGER",
    WORKER: "WORKER"
} as const;

type RoleType = typeof UserRole[keyof typeof UserRole];

interface CompleteProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    userData: {
        name: string;
        email: string;
    };
    credential: string;
    provider: 'google' | 'apple';
}

const CompleteProfileModal = ({ isOpen, onClose, userData, credential, provider }: CompleteProfileModalProps) => {
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState<RoleType>(UserRole.OWNER);
    const { googleAuth, isLoading } = useAuth();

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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const phone_formatted = formatTzPhoneNUmber(phone) || phone;

        if (provider === 'google') {
            googleAuth({
                credential,
                role,
                phone_number: phone_formatted
            });
        }
        // Apple logic would go here
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700/50 overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                    Complete Your Profile
                                </h2>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5 text-slate-500" />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="p-4 bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/50 rounded-xl flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                                        <CheckCircle2 className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                                            {userData.name}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {userData.email}
                                        </p>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <Input
                                        label="Phone Number"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="+255..."
                                        icon={<Phone className="w-4 h-4" />}
                                        required
                                        autoFocus
                                    />

                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                            Choose Your Role
                                        </label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {Object.values(UserRole).map((r) => (
                                                <button
                                                    key={r}
                                                    type="button"
                                                    onClick={() => setRole(r)}
                                                    className={`px-2 py-2.5 text-xs font-semibold rounded-xl border transition-all duration-200 ${role === r
                                                        ? 'bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-500/20'
                                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-primary-500'
                                                        }`}
                                                >
                                                    {r}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-4">
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="relative w-full group overflow-hidden rounded-xl p-px focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                                        >
                                            <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#E2CBFF_0%,#393BB2_50%,#E2CBFF_100%)]" />
                                            <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-xl bg-slate-950 px-8 py-3 text-sm font-medium text-white backdrop-blur-3xl transition-all group-hover:bg-slate-900">
                                                {isLoading ? (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                        <span>Processing...</span>
                                                    </div>
                                                ) : (
                                                    <span className="flex items-center gap-2">
                                                        Complete Registration <ArrowRight className="w-4 h-4" />
                                                    </span>
                                                )}
                                            </span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CompleteProfileModal;
