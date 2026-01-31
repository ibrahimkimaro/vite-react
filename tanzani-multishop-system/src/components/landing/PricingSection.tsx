import { motion } from 'framer-motion';
import { Check, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import AnimatedSection from '../AnimatedSection';
import MouseEffectCard from './MouseEffectCard';

const plans = [
    {
        name: 'Starter',
        price: '0',
        period: 'Forever Free',
        description: 'Perfect for small shops getting started',
        features: [
            'Up to 100 products',
            '1 shop location',
            'Basic ledger (5 custom fields)',
            'Mobile app access',
            'Email support',
        ],
        cta: 'Start Free',
        popular: false,
    },
    {
        name: 'Professional',
        price: '49,000',
        period: 'per month',
        description: 'For growing businesses',
        features: [
            'Unlimited products',
            'Up to 5 shop locations',
            'Advanced ledger (unlimited fields)',
            'Real-time analytics',
            'Priority support',
            'API access',
            'Multi-user (up to 10)',
        ],
        cta: 'Start Trial',
        popular: true,
    },
    {
        name: 'Enterprise',
        price: 'Custom',
        period: 'contact us',
        description: 'For large chains and franchises',
        features: [
            'Everything in Professional',
            'Unlimited locations',
            'Dedicated account manager',
            'Custom integrations',
            'Advanced security features',
            'SLA guarantee',
            'On-premise option',
        ],
        cta: 'Contact Sales',
        popular: false,
    },
];

const PricingSection = () => {
    return (
        <section className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <AnimatedSection className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">
                        Simple, Transparent Pricing
                    </h2>
                    <p className="text-xl text-light-text-secondary dark:text-dark-text-secondary">
                        Start free, upgrade when you need more
                    </p>
                </AnimatedSection>

                <div className="grid md:grid-cols-3 gap-8">
                    {plans.map((plan, index) => (
                        <AnimatedSection key={plan.name} delay={index * 0.1}>
                            <MouseEffectCard className="h-full">
                                <motion.div
                                    whileHover={{ y: -8 }}
                                    className={`card p-8 h-full flex flex-col relative ${plan.popular ? 'border-2 border-primary-500 shadow-xl' : ''
                                        }`}
                                >
                                    {/* Popular badge */}
                                    {plan.popular && (
                                        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                            <div className="bg-gradient-to-r from-primary-600 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                                                <Zap className="w-4 h-4" />
                                                Most Popular
                                            </div>
                                        </div>
                                    )}

                                    {/* Plan name */}
                                    <h3 className="text-2xl font-bold text-light-text-primary dark:text-dark-text-primary mb-2">
                                        {plan.name}
                                    </h3>

                                    {/* Price */}
                                    <div className="mb-4">
                                        <div className="flex items-baseline gap-1">
                                            {plan.price !== 'Custom' && (
                                                <span className="text-light-text-tertiary dark:text-dark-text-tertiary">
                                                    TZS
                                                </span>
                                            )}
                                            <span className="text-5xl font-bold text-light-text-primary dark:text-dark-text-primary">
                                                {plan.price}
                                            </span>
                                        </div>
                                        <p className="text-light-text-secondary dark:text-dark-text-secondary">
                                            {plan.period}
                                        </p>
                                    </div>

                                    {/* Description */}
                                    <p className="text-light-text-secondary dark:text-dark-text-secondary mb-6">
                                        {plan.description}
                                    </p>

                                    {/* Features */}
                                    <ul className="space-y-3 mb-8 flex-grow">
                                        {plan.features.map((feature) => (
                                            <li key={feature} className="flex items-start gap-3">
                                                <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                                <span className="text-light-text-secondary dark:text-dark-text-secondary">
                                                    {feature}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    {/* CTA */}
                                    <Link to="/register" className="block">
                                        <button
                                            className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 ${plan.popular
                                                ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-lg hover:shadow-xl'
                                                : 'bg-light-bg-tertiary dark:bg-dark-bg-tertiary text-light-text-primary dark:text-dark-text-primary hover:bg-primary-100 dark:hover:bg-primary-900/30'
                                                }`}
                                        >
                                            {plan.cta}
                                        </button>
                                    </Link>
                                </motion.div>
                            </MouseEffectCard>
                        </AnimatedSection>
                    ))}
                </div>
            </div>
        </section>

    );
};


export default PricingSection;