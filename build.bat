@echo off
setlocal
rem Build cac file trong scripts.config.js (tru src/main.ts) ra thu muc fw-sff
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo [LOI] Khong tim thay Node.js. Hay cai Node.js truoc.
    exit /b 1
)

if not exist "node_modules\typescript" (
    echo Cai dat dependencies...
    call npm install
    if errorlevel 1 exit /b 1
)

node build.js
if errorlevel 1 (
    echo [LOI] Build that bai.
    exit /b 1
)
endlocal
