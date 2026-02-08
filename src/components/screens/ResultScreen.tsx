import React, { useEffect, useState, Children } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { GlowButton } from '../ui/GlowButton';
import { Input } from '../ui/Input';
import { Trophy, Medal, Star, Zap, Loader2 } from 'lucide-react';
import { scoreService, ScoreEntry } from '../../services/scoreService';
interface ResultScreenProps {
  score: number;
  onPlayAgain: () => void;
  onBackToStart: () => void;
}
export function ResultScreen({
  score,
  onPlayAgain,
  onBackToStart
}: ResultScreenProps) {
  const [playerName, setPlayerName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [topScores, setTopScores] = useState<ScoreEntry[]>([]);
  const [isLoadingScores, setIsLoadingScores] = useState(false);
  const getRank = (score: number) => {
    if (score > 30)
    return {
      title: 'TECH LEGEND',
      color: 'text-yellow-400',
      icon: <Trophy className="w-12 h-12 text-yellow-400" />
    };
    if (score > 20)
    return {
      title: 'MTC PRO',
      color: 'text-neon-cyan',
      icon: <Star className="w-12 h-12 text-neon-cyan" />
    };
    if (score > 10)
    return {
      title: 'TECH ROOKIE',
      color: 'text-electric-blue',
      icon: <Medal className="w-12 h-12 text-electric-blue" />
    };
    return {
      title: 'BEGINNER',
      color: 'text-gray-400',
      icon: <Zap className="w-12 h-12 text-gray-400" />
    };
  };
  const rank = getRank(score);
  useEffect(() => {



    // Load scores initially if already submitted (unlikely on fresh mount but good practice)
    // or if we decide to show leaderboard immediately.
    // For now, we'll load them after submission or if user skips.
  }, []);const handleSubmitScore = async () => {if (!playerName.trim()) return;setIsSubmitting(true);
    try {
      await scoreService.submitScore({
        playerName: playerName.trim(),
        score,
        rank: rank.title
      });
      setHasSubmitted(true);
      loadLeaderboard();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };
  const loadLeaderboard = async () => {
    setIsLoadingScores(true);
    try {
      const scores = await scoreService.getTopScores(5);
      setTopScores(scores);
    } finally {
      setIsLoadingScores(false);
    }
  };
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
      opacity: 0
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
      className="flex flex-col items-center justify-center min-h-screen w-full px-4 z-10 relative py-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit">

      <motion.h2
        variants={itemVariants}
        className="text-5xl md:text-6xl font-black text-white mb-6 text-glow-strong">

        TIME UP!
      </motion.h2>

      <div className="flex flex-col md:flex-row gap-6 w-full max-w-4xl items-start justify-center">
        {/* Score Card */}
        <motion.div variants={itemVariants} className="w-full max-w-md flex-1">
          <GlassCard className="p-8 flex flex-col items-center text-center h-full">
            <div className="mb-2 text-gray-400 uppercase tracking-widest text-sm">
              Final Score
            </div>
            <div className="text-8xl font-black text-white mb-8 font-mono text-glow">
              {score}
            </div>

            <div className="w-full h-px bg-white/10 mb-8" />

            <div className="flex flex-col items-center mb-8">
              <div className="mb-4 p-4 bg-white/5 rounded-full border border-white/10 box-glow">
                {rank.icon}
              </div>
              <div className="text-gray-400 text-sm uppercase tracking-widest mb-1">
                Rank Achieved
              </div>
              <div
                className={`text-3xl font-bold ${rank.color} tracking-wider`}>

                {rank.title}
              </div>
            </div>

            {!hasSubmitted ?
            <div className="w-full space-y-4">
                <Input
                placeholder="ENTER YOUR NAME"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={15}
                className="text-center uppercase font-bold tracking-widest"
                autoFocus />

                <GlowButton
                onClick={handleSubmitScore}
                disabled={!playerName.trim() || isSubmitting}
                className="w-full">

                  {isSubmitting ?
                <Loader2 className="animate-spin mx-auto" /> :

                'SUBMIT SCORE'
                }
                </GlowButton>
              </div> :

            <div className="text-neon-green font-bold text-xl animate-pulse">
                SCORE SUBMITTED!
              </div>
            }
          </GlassCard>
        </motion.div>

        {/* Leaderboard (Only shows after submit) */}
        <AnimatePresence>
          {hasSubmitted &&
          <motion.div
            initial={{
              opacity: 0,
              x: 20
            }}
            animate={{
              opacity: 1,
              x: 0
            }}
            className="w-full max-w-md flex-1">

              <GlassCard className="p-6 h-full">
                <h3 className="text-xl font-bold text-electric-blue mb-4 flex items-center">
                  <Trophy className="w-5 h-5 mr-2" />
                  TOP PLAYERS
                </h3>

                {isLoadingScores ?
              <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 text-neon-cyan animate-spin" />
                  </div> :

              <div className="space-y-3">
                    {topScores.map((entry, index) =>
                <motion.div
                  key={entry.id || index}
                  initial={{
                    opacity: 0,
                    x: -10
                  }}
                  animate={{
                    opacity: 1,
                    x: 0
                  }}
                  transition={{
                    delay: index * 0.1
                  }}
                  className={`
                          flex justify-between items-center p-3 rounded-lg border
                          ${entry.playerName === playerName ? 'bg-electric-blue/20 border-electric-blue' : 'bg-white/5 border-white/5'}
                        `}>

                        <div className="flex items-center space-x-3">
                          <span
                      className={`
                            font-mono font-bold w-6 text-center
                            ${index === 0 ? 'text-yellow-400' : index === 1 ? 'text-gray-300' : index === 2 ? 'text-amber-600' : 'text-gray-500'}
                          `}>

                            #{index + 1}
                          </span>
                          <span className="font-bold text-white uppercase">
                            {entry.playerName}
                          </span>
                        </div>
                        <span className="font-mono text-neon-cyan font-bold">
                          {entry.score}
                        </span>
                      </motion.div>
                )}

                    {topScores.length === 0 &&
                <div className="text-center text-gray-500 py-4">
                        No scores yet. Be the first!
                      </div>
                }
                  </div>
              }
              </GlassCard>
            </motion.div>
          }
        </AnimatePresence>
      </div>

      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row gap-4 w-full max-w-md mt-8">

        <GlowButton onClick={onPlayAgain} className="flex-1" variant="primary">
          PLAY AGAIN
        </GlowButton>
        <GlowButton
          onClick={onBackToStart}
          className="flex-1"
          variant="secondary">

          BACK TO START
        </GlowButton>
      </motion.div>
    </motion.div>);

}