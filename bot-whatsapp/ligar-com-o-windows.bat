@echo off
rem Coloca o iniciar-24h.bat no Arranque do Windows: o bot liga sozinho quando o PC liga
set "ALVO=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Bot Noites Tranquilas.bat"
(echo @echo off& echo start "" /min "%~dp0iniciar-24h.bat")> "%ALVO%"
echo.
echo Pronto! O bot vai ligar sozinho sempre que o PC ligar.
echo Para tirar: apague "%ALVO%"
pause
