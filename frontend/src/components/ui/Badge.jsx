import React from 'react';
import { cn } from '@/lib/utils';

const Badge = React.forwardRef(({ className, variant = 'default', ...props }, ref) => {
  const variants = {
    default: "bg-midnight-abyss text-arctic-mist border border-slate-dew",
    premium: "bg-[rgba(186,214,247,0.1)] text-celestial-light border border-celestial-light/30 shadow-[0_0_10px_rgba(182,217,252,0.2)]",
    success: "bg-green-900/30 text-green-300 border border-green-700/50",
    danger: "bg-red-900/30 text-red-300 border border-red-700/50",
    warning: "bg-yellow-900/30 text-yellow-300 border border-yellow-700/50",
  };

  return (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variants[variant],
        className
      )}
      {...props}
    />
  );
});

Badge.displayName = "Badge";

export { Badge };
