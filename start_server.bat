@echo off
echo ======================================
echo  CancerSense AI - Starting Server...
echo ======================================
echo.
echo Backend: http://localhost:8000
echo.
cd /d "%~dp0backend"
python main.py
pause
