@echo off
chcp 65001 >nul
cd /d "%~dp0public"
echo Открываю открытку в браузере...
start "" "index.html"
