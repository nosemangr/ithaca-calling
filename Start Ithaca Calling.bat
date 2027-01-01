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

"%NODE%" "app\port.cjs" check
if errorlevel 2 goto open
if errorlevel 1 (
  pause
  exit /b 1
)
start "Ithaca Calling server - close this window to stop" "%NODE%" "app\server.cjs"

:open
"%NODE%" "app\port.cjs" open
if errorlevel 1 (
  pause
  exit /b 1
)
endlocal
