@echo off
echo Starting PM2 servers...
cd /d "E:\FOMO\Restaurant_Management"
call npx.cmd pm2 start ecosystem.config.js
timeout /t 2 /nobreak >nul
taskkill /F /IM chrome.exe /T 2>nul
timeout /t 1 /nobreak >nul

if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" http://localhost:5173
) else if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" http://localhost:5173
) else (
    start http://localhost:5173
)
