const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// File path for storing scores
const SCORES_FILE = path.join(__dirname, 'data', 'scores.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize scores file if it doesn't exist
if (!fs.existsSync(SCORES_FILE)) {
  fs.writeFileSync(SCORES_FILE, JSON.stringify({ scores: [] }, null, 2));
}

// Helper function to read scores
function readScores() {
  try {
    const data = fs.readFileSync(SCORES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading scores:', error);
    return { scores: [] };
  }
}

// Helper function to write scores
function writeScores(data) {
  try {
    fs.writeFileSync(SCORES_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing scores:', error);
    return false;
  }
}

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Get all scores (with optional limit)
app.get('/api/scores', (req, res) => {
  try {
    const data = readScores();
    const limit = parseInt(req.query.limit) || data.scores.length;
    
    // Sort by score (descending) and date (most recent first)
    const sortedScores = data.scores
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return new Date(b.timestamp) - new Date(a.timestamp);
      })
      .slice(0, limit);
    
    res.json({ scores: sortedScores });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve scores' });
  }
});

// Get top scores (leaderboard)
app.get('/api/scores/top/:count?', (req, res) => {
  try {
    const count = parseInt(req.params.count) || 10;
    const data = readScores();
    
    // Get unique top scores (one per player name)
    const uniqueScores = [];
    const playersSeen = new Set();
    
    const sortedScores = data.scores.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
    
    for (const score of sortedScores) {
      if (!playersSeen.has(score.playerName)) {
        uniqueScores.push(score);
        playersSeen.add(score.playerName);
        if (uniqueScores.length >= count) break;
      }
    }
    
    res.json({ scores: uniqueScores });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve top scores' });
  }
});

// Get player's personal best
app.get('/api/scores/player/:name', (req, res) => {
  try {
    const playerName = req.params.name;
    const data = readScores();
    
    const playerScores = data.scores
      .filter(s => s.playerName.toLowerCase() === playerName.toLowerCase())
      .sort((a, b) => b.score - a.score);
    
    res.json({
      playerName,
      bestScore: playerScores.length > 0 ? playerScores[0] : null,
      allScores: playerScores,
      totalGames: playerScores.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve player scores' });
  }
});

// Submit a new score
app.post('/api/scores', (req, res) => {
  try {
    const { playerName, score } = req.body;
    
    // Validation
    if (!playerName || typeof playerName !== 'string') {
      return res.status(400).json({ error: 'Player name is required' });
    }
    
    if (typeof score !== 'number' || score < 0) {
      return res.status(400).json({ error: 'Valid score is required' });
    }
    
    const data = readScores();
    
    const newScore = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      playerName: playerName.trim().substring(0, 30), // Limit name length
      score: Math.floor(score), // Ensure integer
      timestamp: new Date().toISOString()
    };
    
    data.scores.push(newScore);
    
    if (writeScores(data)) {
      res.status(201).json({
        message: 'Score saved successfully',
        score: newScore
      });
    } else {
      res.status(500).json({ error: 'Failed to save score' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to save score' });
  }
});

// Delete a score (by ID)
app.delete('/api/scores/:id', (req, res) => {
  try {
    const scoreId = req.params.id;
    const data = readScores();
    
    const initialLength = data.scores.length;
    data.scores = data.scores.filter(s => s.id !== scoreId);
    
    if (data.scores.length < initialLength) {
      writeScores(data);
      res.json({ message: 'Score deleted successfully' });
    } else {
      res.status(404).json({ error: 'Score not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete score' });
  }
});

// Get game statistics
app.get('/api/stats', (req, res) => {
  try {
    const data = readScores();
    
    if (data.scores.length === 0) {
      return res.json({
        totalGames: 0,
        averageScore: 0,
        highestScore: 0,
        totalPlayers: 0
      });
    }
    
    const scores = data.scores.map(s => s.score);
    const uniquePlayers = new Set(data.scores.map(s => s.playerName));
    
    const stats = {
      totalGames: data.scores.length,
      averageScore: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2),
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      totalPlayers: uniquePlayers.size,
      lastUpdated: new Date().toISOString()
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve statistics' });
  }
});

// Clear all scores (for testing/reset)
app.delete('/api/scores', (req, res) => {
  try {
    writeScores({ scores: [] });
    res.json({ message: 'All scores cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear scores' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🎮 Game server running on port ${PORT}`);
  console.log(`📊 API endpoints:`);
  console.log(`   - GET  http://localhost:${PORT}/api/health`);
  console.log(`   - GET  http://localhost:${PORT}/api/scores`);
  console.log(`   - GET  http://localhost:${PORT}/api/scores/top/:count`);
  console.log(`   - GET  http://localhost:${PORT}/api/scores/player/:name`);
  console.log(`   - POST http://localhost:${PORT}/api/scores`);
  console.log(`   - GET  http://localhost:${PORT}/api/stats`);
  console.log(`\n✨ Ready to play!\n`);
});

module.exports = app;
