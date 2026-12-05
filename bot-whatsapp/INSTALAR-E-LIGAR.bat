@echo off
chcp 65001 >nul
title BOT NOITES TRANQUILAS - INSTALAR E LIGAR
cd /d "%~dp0"
echo ==================================================
echo    BOT NOITES TRANQUILAS - INSTALAR E LIGAR 24H
echo ==================================================
echo  (nao apaga nada: a ligacao do WhatsApp e a chave
echo   da IA que ja tens ficam guardadas)
echo.

rem ---- 1) Node.js ----
where node >nul 2>&1
if errorlevel 1 if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"
where node >nul 2>&1
if errorlevel 1 (
  echo [1/4] Node.js nao encontrado. A instalar...
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  set "PATH=%ProgramFiles%\nodejs;%PATH%"
)
where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo  Nao consegui instalar o Node.js sozinho.
  echo  Instale em https://nodejs.org ^(botao LTS^), depois de 2 cliques neste ficheiro outra vez.
  pause
  exit /b
)
echo [1/4] Node.js OK

rem ---- 2) Dependencias ----
echo [2/4] A instalar o bot (pode demorar 1-2 minutos)...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo  Erro no npm install. Verifique a internet e tente de novo.
  pause
  exit /b
)
echo [2/4] Bot instalado OK

rem ---- 3) PC nao dorme + liga com o Windows ----
powercfg /change standby-timeout-ac 0 >nul 2>&1
powercfg /change hibernate-timeout-ac 0 >nul 2>&1
set "ARRANQUE=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Bot Noites Tranquilas.bat"
(echo @echo off& echo start "" /min "%~dp0iniciar-24h.bat")> "%ARRANQUE%"
echo [3/4] PC nao dorme na corrente + bot liga sozinho com o Windows OK

rem ---- 4) Ligar ----
echo [4/4] A ligar o bot...
echo.
echo  Se for a 1a vez: escolha a IA, cole a chave e escreva o numero do bot
echo  para receber o codigo de pareamento.
echo  Depois disso NAO FECHE a janela do bot - pode minimizar.
echo.
call "%~dp0iniciar-24h.bat"
