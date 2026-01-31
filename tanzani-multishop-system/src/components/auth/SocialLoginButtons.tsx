import { useEffect, useState } from 'react';
import { Apple, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

declare global {
    interface Window {
        google: any;
    }
}

interface SocialLoginButtonsProps {
    onSuccess?: (credential: string, provider: 'google' | 'apple') => void;
}

const SocialLoginButtons = ({ onSuccess }: SocialLoginButtonsProps) => {
    const { googleAuth } = useAuth();
    const [error, setError] = useState<string | null>(null);
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    useEffect(() => {
        const initializeGIS = () => {
            if (window.google && googleClientId) {
                try {
                    window.google.accounts.id.initialize({
                        client_id: googleClientId,
                        callback: handleGoogleResponse,
                        auto_select: false,
                        cancel_on_tap_outside: true,
                        itp_support: true,
                    });

                    // Render the invisible Google button to use its click handler
                    window.google.accounts.id.renderButton(
                        document.getElementById("google-button-hidden"),
                        { theme: "outline", size: "large", width: "100%" }
                    );
                } catch (err) {
                    console.error("GIS Initialization Error:", err);
                    setError("Failed to initialize Google Login");
                }
            }
        };

        // Wait for the script to load if it hasn't already
        if (window.google) {
            initializeGIS();
        } else {
            const interval = setInterval(() => {
                if (window.google) {
                    initializeGIS();
                    clearInterval(interval);
                }
            }, 100);
            return () => clearInterval(interval);
        }
    }, [googleClientId]);

    const handleGoogleResponse = (response: any) => {
        if (response.credential) {
            if (onSuccess) {
                onSuccess(response.credential, 'google');
            } else {
                googleAuth({ credential: response.credential });
            }
        } else {
            setError("Google login failed. Please try again.");
        }
    };

    const handleGoogleLogin = () => {
        setError(null);
        if (window.google && googleClientId) {
            // Try to trigger the popup directly
            const googleButton = document.getElementById("google-button-hidden")?.querySelector('div[role="button"]') as HTMLElement;
            if (googleButton) {
                googleButton.click();
            } else {
                // Fallback to prompt
                window.google.accounts.id.prompt((notification: any) => {
                    if (notification.isNotDisplayed()) {
                        console.warn("GIS Prompt not displayed:", notification.getNotDisplayedReason());
                        // Final fallback to redirect
                        window.location.href = 'http://127.0.0.1:8001/api/accounts/google/login/';
                    }
                });
            }
        } else {
            window.location.href = 'http://127.0.0.1:8001/api/accounts/google/login/';
        }
    };

    const handleAppleLogin = () => {
        window.location.href = 'http://127.0.0.1:8001/api/accounts/apple/login/';
    };

    return (
        <div className="space-y-3 w-full">
            {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                </div>
            )}

            <div className="relative flex items-center justify-center py-2">
                <div className="grow border-t border-slate-200 dark:border-slate-700"></div>
                <span className="shrink mx-4 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Or continue with
                </span>
                <div className="grow border-t border-slate-200 dark:border-slate-700"></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <button
                    onClick={handleGoogleLogin}
                    className="flex items-center justify-center gap-3 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200 group shadow-sm relative"
                >
                    <div id="google-button-hidden" className="absolute inset-0 opacity-0 pointer-events-none"></div>
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                        />
                        <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                        />
                        <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                        />
                        <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                        />
                    </svg>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Google</span>
                </button>

                <button
                    onClick={handleAppleLogin}
                    className="flex items-center justify-center gap-3 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-200 group shadow-sm"
                >
                    <Apple className="w-5 h-5 text-slate-900 dark:text-white" />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Apple</span>
                </button>
            </div>
        </div>
    );
};

export default SocialLoginButtons;
