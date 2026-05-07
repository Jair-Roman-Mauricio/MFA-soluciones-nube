import React from 'react';
import { cn } from '@/lib/utils';

const Button = React.forwardRef(({ className, variant = 'primary', size = 'default', children, ...props }, ref) => {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-celestial-light disabled:opacity-50 disabled:pointer-events-none";
  
  const variants = {
    primary: "bg-[rgba(186,214,247,0.06)] text-ghost-white border border-ghost-white/20 rounded-full hover:bg-[rgba(186,214,247,0.12)]",
    cta: "bg-neon-violet text-ghost-white rounded-md hover:brightness-110 border-transparent",
    solid: "bg-neon-violet text-ghost-white rounded-md hover:brightness-110 border-transparent",
    secondary: "bg-transparent text-arctic-mist border border-[rgba(186,215,247,0.12)] rounded-full hover:bg-[rgba(186,215,247,0.06)]",
    ghost: "bg-transparent text-arctic-mist hover:text-ghost-white hover:bg-[rgba(186,215,247,0.06)] rounded-md border-transparent",
  };

  const sizes = {
    default: "px-4 py-2 text-sm",
    sm: "px-3 py-1.5 text-xs",
    lg: "px-6 py-3 text-base",
    icon: "h-10 w-10",
  };

  return (
    <button
      ref={ref}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button';

export { Button };
