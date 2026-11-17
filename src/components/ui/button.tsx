import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'accent' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', fullWidth = false, children, ...props }, ref) => {
    const variantStyles = {
      primary: 'bg-primary text-white hover:bg-dark border-transparent',
      secondary: 'bg-surface-gray text-dark hover:bg-primary hover:text-white border-transparent',
      outline: 'bg-transparent text-dark border-surface-border hover:border-primary hover:bg-primary hover:text-white',
      ghost: 'bg-transparent text-dark hover:bg-surface-gray border-transparent',
      accent: 'bg-accent text-dark font-bold hover:bg-dark hover:text-white border-transparent',
      dark: 'bg-dark text-white hover:bg-primary border-transparent',
    };

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-5 py-2.5 text-xs',
      lg: 'px-7 py-3 text-sm',
      icon: 'p-2.5 w-10 h-10',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold uppercase tracking-wider transition-all duration-300 border focus:outline-none disabled:opacity-50 disabled:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
