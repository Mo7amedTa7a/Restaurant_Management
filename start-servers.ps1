# FOMO Restaurant Management - Server Startup Script using PM2
# Starts backend and frontend using PM2 process manager

$projectRoot = "E:\FOMO\Restaurant_Management"
Set-Location $projectRoot

Write-Host "Starting servers using PM2..."

# Launch PM2 with ecosystem config
npx.cmd pm2 start ecosystem.config.js

Write-Host "--------------------------------------------------"
Write-Host "PM2 processes started successfully!"
Write-Host "Use 'npx.cmd pm2 status' to view running processes."
Write-Host "Use 'npx.cmd pm2 logs' to view real-time logs."
Write-Host "Use 'npx.cmd pm2 stop ecosystem.config.js' to stop them."
Write-Host "--------------------------------------------------"
