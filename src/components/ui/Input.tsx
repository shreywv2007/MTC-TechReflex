import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label &&
        <label className="block text-sm font-bold text-neon-cyan mb-2 tracking-wider uppercase">
            {label}
          </label>
        }
        <motion.input
          ref={ref}
          className={`
            w-full bg-navy-900/50 border-2 border-electric-blue/30 rounded-xl px-4 py-3
            text-white placeholder-gray-500 outline-none transition-all duration-300
            focus:border-neon-cyan focus:shadow-[0_0_15px_rgba(34,211,238,0.3)]
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-neon-red focus:border-neon-red' : ''}
            ${className}
          `}
          whileFocus={{
            scale: 1.02
          }}
          {...props} />

        {error &&
        <p className="mt-1 text-sm text-neon-red font-semibold">{error}</p>
        }
      </div>);

  }
);
Input.displayName = 'Input';