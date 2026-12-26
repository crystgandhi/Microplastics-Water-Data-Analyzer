@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python build.py) else (py -3 build.py)
if errorlevel 1 goto finish
start "" "public\index.html"
:finish
pause
