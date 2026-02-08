import React, { Children } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { GlowButton } from '../ui/GlowButton';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
interface StartScreenProps {
  onStart: () => void;
}
export function StartScreen({ onStart }: StartScreenProps) {
  const containerVariants = {
    hidden: {
      opacity: 0
    },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      transition: {
        duration: 0.3
      }
    }
  };
  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0
    }
  };
  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-screen w-full px-4 z-10 relative"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit">

      {/* Logo Area */}
      <motion.div variants={itemVariants} className="mb-6">
        <div className="text-neon-cyan font-bold text-2xl tracking-[0.3em] border-2 border-neon-cyan px-4 py-1 rounded-full bg-neon-cyan/10 box-glow">
          MTC
        </div>
      </motion.div>

      {/* Main Title */}
      <motion.h1
        variants={itemVariants}
        className="text-5xl md:text-7xl font-black text-center text-white mb-2 text-glow-strong tracking-tight">

        TECH REFLEX
      </motion.h1>

      <motion.p
        variants={itemVariants}
        className="text-gray-400 text-xl md:text-2xl mb-12 tracking-wide font-light">

        React Fast. Think Faster.
      </motion.p>

      {/* Instructions Card */}
      <motion.div variants={itemVariants} className="w-full max-w-2xl mb-12">
        <GlassCard className="p-8">
          <h2 className="text-2xl font-bold text-electric-blue mb-6 text-center">
            HOW TO PLAY
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-gray-200">
                <span className="w-8 h-8 rounded-full bg-electric-blue flex items-center justify-center font-bold">
                  1
                </span>
                <span>Match the symbol to the arrow key</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-200">
                <span className="w-8 h-8 rounded-full bg-electric-blue flex items-center justify-center font-bold">
                  2
                </span>
                <span>You have 30 seconds</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-200">
                <span className="w-8 h-8 rounded-full bg-electric-blue flex items-center justify-center font-bold">
                  3
                </span>
                <span>
                  Correct ={' '}
                  <span className="text-neon-green font-bold">+1 Point</span>
                </span>
              </div>
              <div className="flex items-center space-x-3 text-gray-200">
                <span className="w-8 h-8 rounded-full bg-electric-blue flex items-center justify-center font-bold">
                  4
                </span>
                <span>
                  Wrong ={' '}
                  <span className="text-neon-red font-bold">-1 Point</span>
                </span>
              </div>
            </div>

            {/* Visual Mapping */}
            <div className="bg-navy-900/50 rounded-xl p-4 grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center justify-center p-2 bg-white/5 rounded-lg">
                <span className="text-2xl mb-1">🤖</span>
                <ArrowUp className="text-neon-cyan w-5 h-5" />
              </div>
              <div className="flex flex-col items-center justify-center p-2 bg-white/5 rounded-lg">
                <span className="text-2xl mb-1">🔒</span>
                <ArrowLeft className="text-neon-cyan w-5 h-5" />
              </div>
              <div className="flex flex-col items-center justify-center p-2 bg-white/5 rounded-lg">
                <span className="text-2xl mb-1">🌐</span>
                <ArrowRight className="text-neon-cyan w-5 h-5" />
              </div>
              <div className="flex flex-col items-center justify-center p-2 bg-white/5 rounded-lg">
                <span className="text-2xl mb-1">📊</span>
                <ArrowDown className="text-neon-cyan w-5 h-5" />
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Start Button */}
      <motion.div variants={itemVariants}>
        <GlowButton
          onClick={onStart}
          className="text-xl px-12 py-6 animate-pulse-fast">

          START GAME
        </GlowButton>
      </motion.div>
    </motion.div>);

}