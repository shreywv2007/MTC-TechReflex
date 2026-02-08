/**
 * Score Service
 * Handles communication with the backend API for score management
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface ScoreEntry {
  id: string;
  playerName: string;
  score: number;
  rank: string;
  date: string;
}

// Legacy interface for backend compatibility
interface BackendScore {
  id: string;
  playerName: string;
  score: number;
  timestamp: string;
}

const STORAGE_KEY = 'mtc_tech_reflex_scores';

// Simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to convert backend score to frontend format
function convertBackendScore(backendScore: BackendScore, rank: string = '-'): ScoreEntry {
  return {
    id: backendScore.id,
    playerName: backendScore.playerName,
    score: backendScore.score,
    rank: rank,
    date: backendScore.timestamp,
  };
}

export const scoreService = {
  /**
   * Check if backend is available
   */
  async checkBackend(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000), // 3 second timeout
      });
      const data = await response.json();
      return data.status === 'ok';
    } catch (error) {
      console.warn('Backend not available, using local storage');
      return false;
    }
  },

  /**
   * Submit score to backend, fallback to localStorage
   */
  async submitScore(entry: Omit<ScoreEntry, 'id' | 'date'>): Promise<ScoreEntry> {
    const backendAvailable = await this.checkBackend();

    if (backendAvailable) {
      try {
        const response = await fetch(`${API_BASE_URL}/scores`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            playerName: entry.playerName,
            score: entry.score,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to submit score to backend');
        }

        const data = await response.json();
        return convertBackendScore(data.score, entry.rank);
      } catch (error) {
        console.error('Backend submission failed, using localStorage:', error);
      }
    }

    // Fallback to localStorage
    await delay(500);
    const newScore: ScoreEntry = {
      ...entry,
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toISOString(),
    };

    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      const scores: ScoreEntry[] = existing ? JSON.parse(existing) : [];
      scores.push(newScore);
      scores.sort((a, b) => b.score - a.score);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores.slice(0, 100)));
      return newScore;
    } catch (error) {
      console.error('Failed to save score locally', error);
      throw error;
    }
  },

  /**
   * Get top scores from backend, fallback to localStorage
   */
  async getTopScores(limit = 10): Promise<ScoreEntry[]> {
    const backendAvailable = await this.checkBackend();

    if (backendAvailable) {
      try {
        const response = await fetch(`${API_BASE_URL}/scores/top/${limit}`);

        if (!response.ok) {
          throw new Error('Failed to fetch scores from backend');
        }

        const data = await response.json();
        return data.scores.map((score: BackendScore, index: number) =>
          convertBackendScore(score, `#${index + 1}`)
        );
      } catch (error) {
        console.error('Backend fetch failed, using localStorage:', error);
      }
    }

    // Fallback to localStorage
    await delay(300);
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      const scores: ScoreEntry[] = existing ? JSON.parse(existing) : [];
      return scores.sort((a, b) => b.score - a.score).slice(0, limit);
    } catch (error) {
      console.error('Failed to fetch scores locally', error);
      return [];
    }
  },

  /**
   * Get game statistics from backend
   */
  async getStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/stats`);
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
    return null;
  },
};
