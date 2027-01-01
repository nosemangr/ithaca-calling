@echo off
setlocal
title Ithaca Calling
cd /d "%~dp0"

set "NODE=%~dp0app\node\node.exe"
if not exist "%NODE%" set "NODE=C:\Program Files\nodejs\node.exe"
if not exist "%NODE%" set "NODE=node"
"%NODE%" --version >nul 2>&1
if errorlevel 1 (
  echo Node.js was not found.
  pause
  exit /b 1
)

netstat -ano | findstr /r /c:"127.0.0.1:8794 .*LISTENING" >nul
if errorlevel 1 (
  start "Ithaca Calling server - close this window to stop" "%NODE%" "app\server.cjs"
  timeout /t 2 /nobreak >nul
) else (
  echo The Ithaca Calling server is already running.
)

start "" "http://127.0.0.1:8794/"
endlocal
