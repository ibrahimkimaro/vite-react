import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import {
    Database, Zap, Shield, BarChart3,
    Cloud, Smartphone, Globe, Lock
} from 'lucide-react';
import AnimatedSection from '../AnimatedSection';

const features = [
    {
        title: 'Custom Ledger System',
        description: 'Define your own data fields. Track anything from vehicle details to customer preferences.',
        icon: Database,
        gradient: 'from-blue-500 to-cyan-500',
        size: 'large',
    },
    {
        title: 'Lightning Fast',
        description: 'Go microservices handle 10,000+ transactions per second.',
        icon: Zap,
        gradient: 'from-yellow-500 to-orange-500',
        size: 'small',
    },
    {
        title: 'Bank-Level Security',
        description: 'End-to-end encryption, role-based access, audit logs.',
        icon: Shield,
        gradient: 'from-green-500 to-emerald-500',
        size: 'small',
    },
    {
        title: 'Real-Time Analytics',
        description: 'Track sales, inventory, and customer behavior in real-time dashboards.',
        icon: BarChart3,
        gradient: 'from-purple-500 to-pink-500',
        size: 'medium',
    },
    {
        title: 'Cloud Backup',
        description: 'Never lose data. Automatic backups every hour.',
        icon: Cloud,
        gradient: 'from-indigo-500 to-blue-500',
        size: 'small',
    },
    {
        title: 'Mobile Ready',
        description: 'Manage your shop from anywhere with our mobile app.',
        icon: Smartphone,
        gradient: 'from-pink-500 to-rose-500',
        size: 'small',
    },
    {
        title: 'Multi-Language',
        description: 'Swahili, English, and more. Built for Tanzania.',
        icon: Globe,
        gradient: 'from-teal-500 to-cyan-500',
        size: 'medium',
    },
];

const BentoShowcase = () => {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

    const getGridClass = (size: string) => {
        switch (size) {
            case 'large':
                return 'md:col-span-2 md:row-span-2';
            case 'medium':
                return 'md:col-span-2';
            default:
                return 'md:col-span-1';
        }
    };

    return (
        <section className="py-20 px-4">
            <div className="w-screen mx-auto">
                <AnimatedSection className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">
                        Everything You Need to{' '}
                        <span className="bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                            Grow Your Business
                        </span>
                    </h2>
                </AnimatedSection>

                <div ref={ref} className="grid md:grid-cols-3 gap-4 auto-rows-fr">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={inView ? { opacity: 1, scale: 1 } : {}}
                            transition={{ duration: 0.5, delay: index * 0.05 }}
                            className={`${getGridClass(feature.size)} group`}
                        >
                            <div className="card p-6 h-full flex flex-col justify-between hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-primary-500">
                                {/* Icon with gradient */}
                                <div className="mb-4">
                                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                                        <feature.icon className="w-7 h-7 text-white" />
                                    </div>
                                </div>

                                {/* Content */}
                                <div>
                                    <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mb-3">
                                        {feature.title}
                                    </h3>
                                    <p className="text-light-text-secondary dark:text-dark-text-secondary">
                                        {feature.description}
                                    </p>
                                </div>

                                {/* Decorative element */}
                                <div className={`mt-6 h-1 bg-gradient-to-r ${feature.gradient} rounded-full transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500`} />
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default BentoShowcase;