@echo off
title BOT NOITES TRANQUILAS - NAO FECHAR
cd /d "%~dp0"
rem Impede o PC de dormir quando esta ligado a corrente (o bot para se o PC dormir)
powercfg /change standby-timeout-ac 0 >/dev/null 2>&1
powercfg /change hibernate-timeout-ac 0 >/dev/null 2>&1
if not exist node_modules call npm install
:inicio
echo.
echo [%date% %time%] A ligar o bot...
node index.js
echo.
echo [%date% %time%] O bot parou. Volta a ligar em 5 segundos...
timeout /t 5 /nobreak >nul
goto inicio
