@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (
  echo Instale o Node.js 24 com npm e abra este arquivo novamente.
  pause
  exit /b 1
)
node iniciar.mjs
if errorlevel 1 pause
