import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Store, TrendingUp, Users, Shield } from 'lucide-react';
import AnimatedSection from '../AnimatedSection';
import MouseEffectCard from './MouseEffectCard';

const shopTypes = [
    {
        name: 'Duka la Dawa',
        image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&h=300&fit=crop',
        description: 'Pharmacies managing inventory & prescriptions',
        icon: Store,
        color: 'from-blue-500 to-cyan-500',
    },
    {
        name: 'Electronics Shop',
        image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=300&fit=crop',
        description: 'Track warranties, serial numbers & sales',
        icon: TrendingUp,
        color: 'from-purple-500 to-pink-500',
    },
    {
        name: 'Grocery Stores',
        image: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop',
        description: 'Manage perishables with expiry tracking',
        icon: Users,
        color: 'from-green-500 to-emerald-500',
    },
    {
        name: 'Fashion Boutiques',
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
        description: 'Size variants, seasonal inventory control',
        icon: Shield,
        color: 'from-orange-500 to-red-500',
    },
];

const TanzaniaShopsSection = () => {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

    return (
        <section className="py-20 px-4 bg-light-bg-primary/80 dark:bg-dark-bg-primary/80">
            <div className="">
                < AnimatedSection className="text-center mb-16" >
                    <h2 className="text-4xl md:text-5xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">
                        Built for <span className="text-primary-600 dark:text-primary-400">Tanzanian</span> Businesses
                    </h2>
                    <p className="text-xl text-light-text-secondary dark:text-dark-text-secondary max-w-2xl mx-auto">
                        From Dar es Salaam to Mwanza, thousands of shop owners trust our platform
                    </p>
                </AnimatedSection >

                <div ref={ref} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {shopTypes.map((shop, index) => (
                        <motion.div
                            key={shop.name}
                            initial={{ opacity: 0, y: 50 }}
                            animate={inView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            <MouseEffectCard className="h-full">
                                <div className="card p-6 h-full flex flex-col hover:scale-105 transition-transform duration-300">
                                    {/* Image with gradient overlay */}
                                    <div className="relative mb-4 rounded-lg overflow-hidden h-48">
                                        <img
                                            src={shop.image}
                                            alt={shop.name}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className={`absolute inset-0 bg-gradient-to-br ${shop.color} opacity-20`} />
                                    </div>

                                    {/* Icon */}
                                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${shop.color} flex items-center justify-center mb-4`}>
                                        <shop.icon className="w-6 h-6 text-white" />
                                    </div>

                                    {/* Content */}
                                    <h3 className="text-xl font-bold text-light-text-primary dark:text-dark-text-primary mb-2">
                                        {shop.name}
                                    </h3>
                                    <p className="text-light-text-secondary dark:text-dark-text-secondary text-sm flex-grow">
                                        {shop.description}
                                    </p>
                                </div>
                            </MouseEffectCard>
                        </motion.div>
                    ))}
                </div>
            </div >
        </section >
    );
};

export default TanzaniaShopsSection;