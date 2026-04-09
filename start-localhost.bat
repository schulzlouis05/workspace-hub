@echo off
setlocal
cd /d "%~dp0"
title Workspace Hub Starter
set "PATH=C:\Program Files\nodejs;%PATH%"
set "PORT=3000"

if not exist "C:\Program Files\nodejs\npm.cmd" (
  echo Node.js bzw. npm wurde nicht gefunden.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installiere Abhaengigkeiten...
  call "C:\Program Files\nodejs\npm.cmd" install
  if errorlevel 1 (
    echo Installation fehlgeschlagen.
    pause
    exit /b 1
  )
)

echo Starte Dev-Server...
start "Workspace Hub Dev Server" "%~dp0RUN-DEV-SERVER.bat"

echo Warte auf http://localhost:3000/hub ...
powershell -NoProfile -Command "$deadline=(Get-Date).AddSeconds(45); do { Start-Sleep -Milliseconds 800; try { $r=Invoke-WebRequest -Uri 'http://localhost:3000/hub' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -ge 200) { exit 0 } } catch { } } while ((Get-Date) -lt $deadline); exit 1"

if errorlevel 1 (
  echo Der Dev-Server wurde gestartet, aber localhost:3000/hub hat noch nicht geantwortet.
  echo Falls noetig, pruefe das Fenster 'Workspace Hub Dev Server'.
  pause
  exit /b 1
)

start "" http://localhost:3000/hub
exit /b 0
