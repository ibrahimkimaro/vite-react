import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import HeroSection from '../components/landing/HeroSection';
import TanzaniaShopsSection from '../components/landing/TanzaniaShopsSection';
import BentoShowcase from '../components/landing/BentoShowcase';
import TweetCard from '../components/landing/TweetCard';
import PricingSection from '../components/landing/PricingSection';
import CTASection from '../components/landing/CTASection';
import ThemeToggle from '../providers/ThemeToggle';

const LandingPage = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Lock body scroll when menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isMobileMenuOpen]);

    const navLinks = [
        { name: 'Features', href: '#features' },
        { name: 'Pricing', href: '#pricing' },
    ];

    return (
        <div className="min-h-screen w-screen bg-light-bg-primary dark:bg-dark-bg-primary">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-light-bg-primary/80 dark:bg-dark-bg-primary/80 backdrop-blur-lg border-b border-light-border dark:border-dark-border">
                <div className="mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <span className="text-white font-bold text-xl">S</span>
                        </div>
                        <span className="font-bold text-xl text-light-text-primary dark:text-dark-text-primary">
                            ShopManager
                        </span>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-6">
                        {navLinks.map((link) => (
                            <a
                                key={link.name}
                                href={link.href}
                                className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                            >
                                {link.name}
                            </a>
                        ))}
                        <Link to="/login" className="text-sm font-medium text-light-text-secondary dark:text-dark-text-secondary hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                            Login
                        </Link>
                        <Link to="/register">
                            <button className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold text-sm transition-all shadow-lg shadow-primary-600/20">
                                Sign Up
                            </button>
                        </Link>
                        <div className="pl-2 border-l border-light-border dark:border-dark-border">
                            <ThemeToggle />
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 text-light-text-primary dark:text-dark-text-primary hover:bg-light-bg-secondary dark:hover:bg-dark-bg-secondary rounded-lg transition-colors"
                        onClick={() => setIsMobileMenuOpen(true)}
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 bottom-0 w-[280px] bg-light-bg-primary dark:bg-dark-bg-primary border-l border-light-border dark:border-dark-border z-50 md:hidden shadow-2xl"
                        >
                            <div className="flex flex-col h-full p-6">
                                <div className="flex items-center justify-between mb-8">
                                    <span className="font-bold text-xl text-light-text-primary dark:text-dark-text-primary">
                                        Menu
                                    </span>
                                    <button
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="p-2 text-light-text-secondary dark:text-dark-text-secondary hover:bg-light-bg-secondary dark:hover:bg-dark-bg-secondary rounded-lg transition-colors"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                <div className="flex flex-col gap-4">
                                    {navLinks.map((link) => (
                                        <a
                                            key={link.name}
                                            href={link.href}
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="text-lg font-medium text-light-text-secondary dark:text-dark-text-secondary hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                        >
                                            {link.name}
                                        </a>
                                    ))}
                                    <Link
                                        to="/login"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="text-lg font-medium text-light-text-secondary dark:text-dark-text-secondary hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                    >
                                        Login
                                    </Link>
                                </div>

                                <div className="mt-auto pt-6 border-t border-light-border dark:border-dark-border flex flex-col gap-4">
                                    <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                                        <button className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-primary-600/20">
                                            Sign Up Free
                                        </button>
                                    </Link>
                                    <div className="flex items-center justify-between px-2">
                                        <span className="text-sm text-light-text-secondary dark:text-dark-text-secondary">
                                            Switch Theme
                                        </span>
                                        <ThemeToggle />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Sections */}
            <div className="pt-20">
                <HeroSection />
                <TanzaniaShopsSection />
                <BentoShowcase />
                <TweetCard />
                <PricingSection />
                <CTASection />
            </div>

            {/* Footer */}
            <footer className="bg-light-bg-secondary dark:bg-dark-bg-secondary border-t border-light-border dark:border-dark-border py-12 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <p className="text-light-text-secondary dark:text-dark-text-secondary">
                        © 2024 ShopManager. Built with ❤️ for Tanzania.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
