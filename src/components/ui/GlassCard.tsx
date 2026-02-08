import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
}
export function GlassCard({
  children,
  className = '',
  intensity = 'medium',
  ...props
}: GlassCardProps) {
  const bgOpacity = {
    low: 'bg-white/5',
    medium: 'bg-white/10',
    high: 'bg-white/20'
  };
  return (
    <motion.div
      className={`
        backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl
        ${bgOpacity[intensity]}
        ${className}
      `}
      initial={{
        opacity: 0,
        y: 20
      }}
      animate={{
        opacity: 1,
        y: 0
      }}
      exit={{
        opacity: 0,
        y: -20
      }}
      transition={{
        duration: 0.4
      }}
      {...props}>

      {children}
    </motion.div>);

}