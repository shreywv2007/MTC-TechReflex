import React, { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ParticleBackground } from './components/ParticleBackground';
import { StartScreen } from './components/screens/StartScreen';
import { GameScreen } from './components/screens/GameScreen';
import { ResultScreen } from './components/screens/ResultScreen';
import { useGameLogic } from './hooks/useGameLogic';
import { soundService } from './services/soundService';

export function App() {
  const {
    gameState,
    score,
    timeLeft,
    currentSymbol,
    feedback,
    showCombo,
    startGame,
    setGameState
  } = useGameLogic();

  // Initialize sound service on mount
  useEffect(() => {
    soundService.init();
    
    // Resume audio context on first user interaction
    const resumeAudio = () => {
      soundService.resume();
      document.removeEventListener('click', resumeAudio);
      document.removeEventListener('keydown', resumeAudio);
    };
    
    document.addEventListener('click', resumeAudio);
    document.addEventListener('keydown', resumeAudio);
    
    return () => {
      document.removeEventListener('click', resumeAudio);
      document.removeEventListener('keydown', resumeAudio);
    };
  }, []);
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-navy-900 text-white font-sans selection:bg-neon-cyan selection:text-navy-900">
      {/* Background Layer */}
      <ParticleBackground />

      {/* Content Layer */}
      <AnimatePresence mode="wait">
        {gameState === 'START' &&
        <StartScreen key="start" onStart={startGame} />
        }

        {gameState === 'PLAYING' &&
        <GameScreen
          key="game"
          score={score}
          timeLeft={timeLeft}
          currentSymbol={currentSymbol}
          feedback={feedback}
          showCombo={showCombo} />

        }

        {gameState === 'RESULT' &&
        <ResultScreen
          key="result"
          score={score}
          onPlayAgain={startGame}
          onBackToStart={() => setGameState('START')} />

        }
      </AnimatePresence>
    </div>);

}