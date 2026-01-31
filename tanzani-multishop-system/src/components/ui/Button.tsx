import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: 'primary' | 'secondary' | 'ghost';
    isLoading?: boolean;
}

const Button = ({
    children,
    variant = 'primary',
    isLoading = false,
    className,
    disabled,
    ...props
}: ButtonProps) => {
    return (
        <button
            disabled={disabled || isLoading}
            className={clsx(
                'px-4 py-2 rounded-lg font-medium transition-all duration-200',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                variant === 'primary' && 'btn-primary',
                variant === 'secondary' && 'btn-secondary',
                variant === 'ghost' && 'hover:bg-light-bg-tertiary dark:hover:bg-dark-bg-tertiary',
                className
            )}
            {...props}
        >
            {isLoading ? (
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Loading...</span>
                </div>
            ) : (
                children
            )}
        </button>
    );
};

export default Button;