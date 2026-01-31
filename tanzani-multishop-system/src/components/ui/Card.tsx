import type { ReactNode } from 'react';
import { clsx } from 'clsx';

interface CardProps {
    children: ReactNode;
    className?: string;
    hover?: boolean;
}

const Card = ({ children, className, hover = false }: CardProps) => {
    return (
        <div
            className={clsx(
                'card p-6',
                hover && 'hover:shadow-lg hover:scale-[1.02] transition-all duration-200 cursor-pointer',
                className
            )}
        >
            {children}
        </div>
    );
};

export default Card;