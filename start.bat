@echo off
cd /d "%~dp0"
echo Sabinam - Virtual Ayiqcha Olami ishga tushmoqda...
start "" http://localhost:8765
python -m http.server 8765
