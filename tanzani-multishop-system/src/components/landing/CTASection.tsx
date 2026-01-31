import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const CTASection = () => {
    return (
        <section className="py-20 px-4 relative overflow-hidden">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-purple-700 opacity-10 dark:opacity-20" />

            <div className="max-w-4xl mx-auto text-center relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="text-4xl md:text-5xl font-bold text-light-text-primary dark:text-dark-text-primary mb-6">
                        Ready to Transform Your Business?
                    </h2>
                    <p className="text-xl text-light-text-secondary dark:text-dark-text-secondary mb-8">
                        Join 500+ Tanzanian shops already using our platform
                    </p>

                    {/* Benefits */}
                    <div className="flex flex-wrap justify-center gap-6 mb-10">
                        {['No credit card required', '14-day free trial', 'Cancel anytime'].map((benefit) => (
                            <div key={benefit} className="flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-green-500" />
                                <span className="text-light-text-secondary dark:text-dark-text-secondary">
                                    {benefit}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* CTA Button */}
                    <Link to="/register">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="group px-10 py-5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-xl transition-all duration-300 shadow-2xl hover:shadow-primary-500/50 flex items-center gap-3 mx-auto"
                        >
                            Get Started Free
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                        </motion.button>
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};

export default CTASection;