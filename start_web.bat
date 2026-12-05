@echo off
cd /d "%~dp0"
echo Dang khoi dong CCNA 200-301 Pearson VUE Prep Web...
start "" http://localhost:5173
cmd /c "npm.cmd run dev"
pause
