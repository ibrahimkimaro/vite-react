import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import BackgroundPaths from './BackgroundPaths';

const HeroSection = () => {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4">
            <BackgroundPaths />

            <div className="w-screen mx-auto text-center z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-6"
                >
                    <Sparkles className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                        Trusted by 500+ Shops in Tanzania
                    </span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-5xl md:text-7xl font-bold text-light-text-primary dark:text-dark-text-primary mb-6"
                >
                    Manage Your Shop{' '}
                    <span className="bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                        The Smart Way
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="text-xl md:text-2xl text-light-text-secondary dark:text-dark-text-secondary mb-12 max-w-3xl mx-auto"
                >
                    All-in-one platform for inventory, sales, and customer management.
                    Built specifically for Tanzanian businesses.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                >
                    <Link to="/register">
                        <button className="group px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2">
                            Start Free Trial
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </Link>

                    <button className="px-8 py-4 bg-light-bg-secondary dark:bg-dark-bg-secondary text-white  border-2 border-light-border dark:border-dark-border rounded-xl font-semibold text-lg hover:border-primary-500 transition-all duration-300">
                        Watch Demo
                    </button>
                </motion.div>

                {/* Floating Dashboard Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.8 }}
                    className="mt-20 relative"
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-light-bg-primary dark:from-dark-bg-primary to-transparent z-10 h-40 bottom-0" />
                    <img
                        src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=600&fit=crop"
                        alt="Dashboard Preview"
                        className="rounded-2xl shadow-2xl border border-light-border dark:border-dark-border mx-auto max-w-5xl w-full"
                    />
                </motion.div>
            </div>
        </section>
    );
};

export default HeroSection;