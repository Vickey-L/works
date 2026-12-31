@echo off
setlocal
cd /d "%~dp0"
python -X utf8 "PC-Agent\server.py"
if errorlevel 1 pause
endlocal
