import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
interface GlowButtonProps extends HTMLMotionProps<'button'> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  className?: string;
  onClick?: () => void;
}
export function GlowButton({
  children,
  variant = 'primary',
  className = '',
  onClick,
  ...props
}: GlowButtonProps) {
  const variants = {
    primary:
    'bg-electric-blue text-white shadow-[0_0_15px_rgba(59,130,246,0.5)] hover:shadow-[0_0_25px_rgba(59,130,246,0.8)] border-electric-blue',
    secondary:
    'bg-transparent text-neon-cyan border-neon-cyan shadow-[0_0_10px_rgba(34,211,238,0.2)] hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] hover:bg-neon-cyan/10',
    danger:
    'bg-transparent text-neon-red border-neon-red shadow-[0_0_10px_rgba(248,113,113,0.2)] hover:shadow-[0_0_20px_rgba(248,113,113,0.5)] hover:bg-neon-red/10'
  };
  return (
    <motion.button
      className={`
        relative px-8 py-4 rounded-xl font-bold text-lg tracking-wider uppercase border-2 transition-all duration-300
        ${variants[variant]}
        ${className}
      `}
      whileHover={{
        scale: 1.05
      }}
      whileTap={{
        scale: 0.95
      }}
      onClick={onClick}
      {...props}>

      {children}
      {variant === 'primary' &&
      <div className="absolute inset-0 rounded-xl bg-white/20 blur-md opacity-0 hover:opacity-100 transition-opacity duration-300" />
      }
    </motion.button>);

}