@echo off
echo 🎮 Starting Tech Reflex Game...
echo.

REM Check if node_modules exists in root
if not exist "node_modules" (
    echo 📦 Installing frontend dependencies...
    call npm install
)

REM Check if node_modules exists in server
if not exist "server\node_modules" (
    echo 📦 Installing backend dependencies...
    cd server
    call npm install
    cd ..
)

echo.
echo 🚀 Starting servers...
echo.
echo Backend will run on: http://localhost:3001
echo Frontend will run on: http://localhost:5173
echo.
echo Press Ctrl+C to stop all servers
echo.

REM Start both servers
npx concurrently --names "BACKEND,FRONTEND" --prefix-colors "blue,green" "cd server && npm start" "npm run dev"
