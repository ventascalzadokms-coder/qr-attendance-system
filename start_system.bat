@echo off
echo Starting QR Attendance System...

cd backend
start "QR Backend (Port 3000)" cmd /k "node index.js"
cd ..

cd frontend
start "QR Frontend (Port 5173)" cmd /k "npm run dev"
cd ..

echo Services started! 
echo Backend running on http://localhost:3000
echo Frontend running on http://localhost:5173
echo.
echo Use Ctrl+C in the windows to stop them.
