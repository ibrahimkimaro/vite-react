import { useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';

interface MouseEffectCardProps {
    children: React.ReactNode;
    className?: string;
}

const MouseEffectCard = ({ children, className = '' }: MouseEffectCardProps) => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePosition({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    return (
        <div
            className={`relative overflow-hidden ${className}`}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Spotlight effect */}
            {isHovered && (
                <motion.div
                    className="pointer-events-none absolute -inset-px opacity-0 transition duration-300"
                    style={{
                        background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59, 130, 246, 0.15), transparent 40%)`,
                        opacity: isHovered ? 1 : 0,
                    }}
                />
            )}

            {/* Card content */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
};

export default MouseEffectCard;