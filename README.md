# 🎮 Tech Reflex - Arrow Key Reaction Game

A fast-paced reaction game built with React, TypeScript, and Express. Test your reflexes by matching symbols to arrow key directions!

## ✨ Features

- 🎵 **Sound Effects** - Immersive audio feedback for all game actions
- 🏆 **Leaderboard** - Backend API with persistent score storage
- 🎨 **Modern UI** - Beautiful glassmorphism design with animations
- ⚡ **Real-time Feedback** - Instant visual and audio responses
- 🌐 **Full Stack** - React frontend with Express backend
- 💾 **Dual Storage** - Backend database with localStorage fallback

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone or extract the project**

2. **Install frontend dependencies:**
```bash
npm install
```

3. **Install backend dependencies:**
```bash
cd server
npm install
cd ..
```

### Running the Game

You need to run both the frontend and backend servers.

#### Option 1: Using Two Terminals (Recommended)

**Terminal 1 - Backend Server:**
```bash
cd server
npm start
```
The backend will start on `http://localhost:3001`

**Terminal 2 - Frontend Development Server:**
```bash
npm run dev
```
The frontend will start on `http://localhost:5173`

#### Option 2: Using npm-run-all (Advanced)

Install concurrently:
```bash
npm install -g concurrently
```

Add this script to root package.json:
```json
"scripts": {
  "dev:all": "concurrently \"npm run dev\" \"cd server && npm start\""
}
```

Then run:
```bash
npm run dev:all
```

### 🎮 How to Play

1. Click "Start Game" to begin
2. Watch for the tech symbol that appears
3. Press the corresponding arrow key:
   - 🤖 AI → **↑ Up Arrow**
   - 🔒 Cybersecurity → **← Left Arrow**
   - 🌐 Cloud → **→ Right Arrow**
   - 📊 Data → **↓ Down Arrow**
4. Score points for correct answers!
5. Build a 5+ streak for a special combo bonus
6. Game lasts 30 seconds
7. Submit your score to the leaderboard!

## 📄 License

MIT License - Feel free to use this project however you'd like!

## 🎉 Have Fun!

Enjoy playing Tech Reflex! Try to beat your high score and compete with friends on the leaderboard! 🚀
