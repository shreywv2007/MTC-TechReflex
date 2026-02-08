import { useState, useEffect, useCallback, useRef } from 'react';
import { soundService } from '../services/soundService';

export type GameState = 'START' | 'PLAYING' | 'RESULT';

export interface SymbolItem {
  id: string;
  char: string;
  label: string;
  key: string;
  direction: 'Up' | 'Down' | 'Left' | 'Right';
}

export const SYMBOLS: SymbolItem[] = [
{ id: 'ai', char: '🤖', label: 'AI', key: 'ArrowUp', direction: 'Up' },
{
  id: 'cyber',
  char: '🔒',
  label: 'Cybersecurity',
  key: 'ArrowLeft',
  direction: 'Left'
},
{
  id: 'cloud',
  char: '🌐',
  label: 'Cloud',
  key: 'ArrowRight',
  direction: 'Right'
},
{
  id: 'data',
  char: '📊',
  label: 'Data',
  key: 'ArrowDown',
  direction: 'Down'
}];


export function useGameLogic() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [currentSymbol, setCurrentSymbol] = useState<SymbolItem | null>(null);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showCombo, setShowCombo] = useState(false);

  // Refs for intervals/timeouts to clear them properly
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const symbolTimerRef = useRef<NodeJS.Timeout | null>(null);
  const feedbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  const generateSymbol = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * SYMBOLS.length);
    setCurrentSymbol({ ...SYMBOLS[randomIndex], id: Math.random().toString() }); // New ID forces re-render/animation
  }, []);

  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setStreak(0);
    setGameState('PLAYING');
    generateSymbol();
    // Play game start sound
    soundService.play('gameStart', 0.6);
  };

  const endGame = useCallback(() => {
    setGameState('RESULT');
    if (timerRef.current) clearInterval(timerRef.current);
    if (symbolTimerRef.current) clearInterval(symbolTimerRef.current);
    // Play time up sound
    soundService.play('timeUp', 0.7);
    // Followed by game end sound
    setTimeout(() => soundService.play('gameEnd', 0.5), 400);
  }, []);

  const handleInput = useCallback(
    (key: string) => {
      if (gameState !== 'PLAYING' || !currentSymbol) return;

      // Clear existing feedback timer
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);

      if (key === currentSymbol.key) {
        // Correct
        setScore((s) => s + 1);
        setStreak((s) => {
          const newStreak = s + 1;
          if (newStreak === 5) {
            setShowCombo(true);
            setTimeout(() => setShowCombo(false), 1500);
            // Play combo sound
            soundService.play('combo', 0.8);
          }
          return newStreak;
        });
        setFeedback('correct');
        // Play correct sound
        soundService.play('correct', 0.5);
        generateSymbol(); // Immediate next symbol on correct press
      } else {
        // Wrong
        setScore((s) => Math.max(0, s - 1));
        setStreak(0);
        setFeedback('wrong');
        // Play wrong sound
        soundService.play('wrong', 0.4);
      }

      // Reset feedback after short delay
      feedbackTimerRef.current = setTimeout(() => {
        setFeedback(null);
      }, 200);
    },
    [gameState, currentSymbol, generateSymbol]
  );

  // Game Timer
  useEffect(() => {
    if (gameState === 'PLAYING') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            endGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, endGame]);

  // Symbol Auto-Refresh (Speed increases in last 10s)
  useEffect(() => {
    if (gameState === 'PLAYING') {
      // Normal: 1500ms
      // Last 10s: 950ms
      const intervalTime = timeLeft <= 10 ? 950 : 1500;

      symbolTimerRef.current = setInterval(() => {
        generateSymbol();
      }, intervalTime);
    }
    return () => {
      if (symbolTimerRef.current) clearInterval(symbolTimerRef.current);
    };
  }, [gameState, timeLeft, generateSymbol]);

  // Keyboard Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault(); // Prevent scrolling
        handleInput(e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput]);

  return {
    gameState,
    score,
    timeLeft,
    currentSymbol,
    streak,
    feedback,
    showCombo,
    startGame,
    setGameState // Exposed for "Back to Start"
  };
}