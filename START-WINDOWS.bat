@echo off
echo Installing dependencies...
call npm install
if errorlevel 1 pause & exit /b 1
echo Starting Next.js development server...
call npm run dev
pause
