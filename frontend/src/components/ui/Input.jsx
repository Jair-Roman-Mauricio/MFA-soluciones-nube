import React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-sm border border-ghost-white/20 bg-[rgba(199,211,234,0.06)] px-3 py-2 text-sm text-ghost-white placeholder-whisper-blue transition-colors duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium focus:border-celestial-light focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});

Input.displayName = 'Input';

export { Input };
