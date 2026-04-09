@echo off
setlocal
cd /d "%~dp0"
title Workspace Hub Dev Server
set "PATH=C:\Program Files\nodejs;%PATH%"
set "PORT=3000"

call "C:\Program Files\nodejs\npm.cmd" run dev

if errorlevel 1 (
  echo.
  echo Der Dev-Server wurde beendet oder konnte nicht gestartet werden.
  echo.
  pause
)
