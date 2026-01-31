import { motion } from 'framer-motion';
import { Star, MessageCircle, Repeat2, Heart } from 'lucide-react';
import AnimatedSection from '../AnimatedSection';

const testimonials = [
    {
        name: 'Izack AUle',
        handle: 'poormillioner@gmail.com',
        role: 'Electronics Shop Owner',
        avatar: 'https://i.pravatar.cc/150?img=12',
        content: 'Switched to this platform 3 months ago. Sales tracking is now effortless! The custom ledger feature lets me track warranties and serial numbers perfectly. 🚀',
        likes: 234,
        retweets: 45,
        verified: true,
    },
    {
        name: 'Densis Dismas',
        handle: 'denisdismas@gmail.com',
        role: 'Pharmacy Manager',
        avatar: 'https://i.pravatar.cc/150?img=45',
        content: 'Finally, a system that understands Tanzanian businesses! Expiry tracking saved me from TZS 2M in losses last month alone. Highly recommended! 💊',
        likes: 189,
        retweets: 32,
        verified: true,
    },
    {
        name: 'Micktune Enter ',
        handle: 'micktuneenterprises@gmail.com',
        role: 'Grocery Chain Owner',
        avatar: 'https://i.pravatar.cc/150?img=33',
        content: 'Running 5 locations across Dar. The multi-tenant system is a game changer. Real-time inventory sync between all shops. Customer support is top-notch! 🏪',
        likes: 412,
        retweets: 78,
        verified: true,
    },
];

const TweetCard = () => {
    return (
        <section className="py-20 px-4 bg-light-bg-secondary dark:bg-dark-bg-primary">
            <div className="w-screen mx-auto">
                <AnimatedSection className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold text-light-text-primary dark:text-dark-text-primary mb-4">
                        Loved by Shop Owners Across Tanzania
                    </h2>
                    <p className="text-xl text-light-text-secondary dark:text-dark-text-secondary">
                        See what our users are saying
                    </p>
                </AnimatedSection>

                <div className="grid md:grid-cols-3 gap-6">
                    {testimonials.map((tweet, index) => (
                        <AnimatedSection key={index} delay={index * 0.1}>
                            <motion.div
                                whileHover={{ y: -8 }}
                                className="card p-6 cursor-pointer hover:shadow-xl transition-all duration-300"
                            >
                                {/* Header */}
                                <div className="flex items-start gap-3 mb-4">
                                    <img
                                        src={tweet.avatar}
                                        alt={tweet.name}
                                        className="w-12 h-12 rounded-full border-2 border-primary-500"
                                    />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold text-light-text-primary dark:text-dark-text-primary">
                                                {tweet.name}
                                            </h4>
                                            {tweet.verified && (
                                                <div className="w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                                                    <span className="text-white text-xs">✓</span>
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-sm text-light-text-tertiary dark:text-dark-text-tertiary">
                                            {tweet.handle} · {tweet.role}
                                        </p>
                                    </div>
                                </div>

                                {/* Content */}
                                <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4 leading-relaxed">
                                    {tweet.content}
                                </p>

                                {/* Actions */}
                                <div className="flex items-center gap-6 text-light-text-tertiary dark:text-dark-text-tertiary">
                                    <div className="flex items-center gap-2 hover:text-blue-500 transition-colors cursor-pointer">
                                        <MessageCircle className="w-4 h-4" />
                                        <span className="text-sm">{Math.floor(tweet.likes / 10)}</span>
                                    </div>
                                    <div className="flex items-center gap-2 hover:text-green-500 transition-colors cursor-pointer">
                                        <Repeat2 className="w-4 h-4" />
                                        <span className="text-sm">{tweet.retweets}</span>
                                    </div>
                                    <div className="flex items-center gap-2 hover:text-red-500 transition-colors cursor-pointer">
                                        <Heart className="w-4 h-4" />
                                        <span className="text-sm">{tweet.likes}</span>
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatedSection>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TweetCard;