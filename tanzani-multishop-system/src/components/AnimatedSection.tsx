import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import type { ReactNode } from 'react';

interface AnimatedSectionProps {
    children: ReactNode;
    className?: string;
    delay?: number;
}

const AnimatedSection = ({
    children,
    className = '',
    delay = 0
}: AnimatedSectionProps) => {
    const [ref, inView] = useInView({
        triggerOnce: false,  // ✅ Animation happens every time it comes into view
        threshold: 0.1,
        // ✅ Add these to prevent scroll lock
        rootMargin: '0px 0px -100px 0px',
    });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{
                duration: 0.6,
                delay,
                ease: 'easeOut'  // ✅ Smooth easing
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

export default AnimatedSection;