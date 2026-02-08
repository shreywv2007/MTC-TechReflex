import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { SymbolItem } from '../../hooks/useGameLogic';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
interface GameScreenProps {
  score: number;
  timeLeft: number;
  currentSymbol: SymbolItem | null;
  feedback: 'correct' | 'wrong' | null;
  showCombo: boolean;
}
export function GameScreen({
  score,
  timeLeft,
  currentSymbol,
  feedback,
  showCombo
}: GameScreenProps) {
  const getDirectionIcon = (direction: string) => {
    switch (direction) {
      case 'Up':
        return <ArrowUp className="w-8 h-8" />;
      case 'Down':
        return <ArrowDown className="w-8 h-8" />;
      case 'Left':
        return <ArrowLeft className="w-8 h-8" />;
      case 'Right':
        return <ArrowRight className="w-8 h-8" />;
      default:
        return null;
    }
  };
  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-screen w-full relative z-10"
      initial={{
        opacity: 0
      }}
      animate={{
        opacity: 1
      }}
      exit={{
        opacity: 0
      }}>

      {/* Feedback Flash Overlay */}
      <AnimatePresence>
        {feedback === 'correct' &&
        <motion.div
          initial={{
            opacity: 0
          }}
          animate={{
            opacity: 0.2
          }}
          exit={{
            opacity: 0
          }}
          className="absolute inset-0 bg-neon-green pointer-events-none z-0" />

        }
        {feedback === 'wrong' &&
        <motion.div
          initial={{
            opacity: 0
          }}
          animate={{
            opacity: 0.2
          }}
          exit={{
            opacity: 0
          }}
          className="absolute inset-0 bg-neon-red pointer-events-none z-0" />

        }
      </AnimatePresence>

      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-20 bg-navy-900/80 backdrop-blur-md border-b border-white/5">
        <div className="flex flex-col">
          <span className="text-gray-400 text-sm uppercase tracking-wider">
            Score
          </span>
          <span className="text-3xl font-bold text-white font-mono">
            {score}
          </span>
        </div>

        <div className="hidden md:block text-neon-cyan font-bold tracking-widest opacity-50">
          MTC TECH REFLEX
        </div>

        <div className="flex flex-col items-end">
          <span className="text-gray-400 text-sm uppercase tracking-wider">
            Time
          </span>
          <motion.span
            className={`text-3xl font-bold font-mono ${timeLeft <= 5 ? 'text-neon-red' : 'text-white'}`}
            animate={
            timeLeft <= 5 ?
            {
              scale: [1, 1.2, 1]
            } :
            {}
            }
            transition={{
              repeat: timeLeft <= 5 ? Infinity : 0,
              duration: 0.5
            }}>

            {timeLeft}s
          </motion.span>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="relative flex flex-col items-center justify-center w-full max-w-md px-4">
        {/* Combo Text */}
        <AnimatePresence>
          {showCombo &&
          <motion.div
            initial={{
              scale: 0,
              opacity: 0,
              y: 50
            }}
            animate={{
              scale: 1.5,
              opacity: 1,
              y: -100
            }}
            exit={{
              opacity: 0,
              scale: 2
            }}
            className="absolute z-30 font-black text-neon-cyan text-6xl text-glow-strong pointer-events-none">

              COMBO!
            </motion.div>
          }
        </AnimatePresence>

        {/* Symbol Card */}
        <AnimatePresence mode="wait">
          {currentSymbol &&
          <GlassCard
            key={currentSymbol.id}
            className="w-full aspect-square flex flex-col items-center justify-center p-8 relative overflow-hidden"
            intensity="high"
            initial={{
              scale: 0.5,
              opacity: 0
            }}
            animate={{
              scale: 1,
              opacity: 1
            }}
            exit={{
              scale: 0.9,
              opacity: 0
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 20
            }}>

              {/* Symbol */}
              <motion.div
              className="text-[120px] md:text-[160px] leading-none mb-4 filter drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]"
              initial={{
                scale: 0.5
              }}
              animate={{
                scale: 1
              }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 15
              }}>

                {currentSymbol.char}
              </motion.div>

              {/* Label */}
              <div className="text-2xl font-bold text-electric-blue mb-6 tracking-wide uppercase">
                {currentSymbol.label}
              </div>

              {/* Hint */}
              <div className="flex items-center space-x-2 text-gray-400 bg-navy-900/50 px-4 py-2 rounded-full border border-white/10">
                <span className="uppercase text-sm font-semibold">Press</span>
                <div className="text-neon-cyan">
                  {getDirectionIcon(currentSymbol.direction)}
                </div>
              </div>
            </GlassCard>
          }
        </AnimatePresence>
      </div>
    </motion.div>);

}