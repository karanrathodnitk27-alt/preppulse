@echo off
title PrepPulse Launcher
cd /d "%~dp0"

echo ==================================================
echo   PrepPulse - Placement ^& Spaced Repetition App
echo ==================================================
echo.

powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $p = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue; if ($p -and $p.ProcessName -eq 'node') { Write-Host ('Stopping previous PrepPulse Node process (PID ' + $p.Id + ')...'); Stop-Process -Id $p.Id -Force } }"

if not exist ".next\BUILD_ID" (
  echo Building production bundle for fast PC ^& phone performance...
  call npm run build
  if errorlevel 1 (
    echo Build failed.
    pause
    exit /b 1
  )
)

for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notmatch 'Loopback|vEthernet' -and $_.IPAddress -notlike '169.254.*' } | Select-Object -First 1 -ExpandProperty IPAddress)"`) do set LAN_IP=%%i

echo   PC App URL:    http://localhost:3000
if not "%LAN_IP%"=="" (
  echo   Phone App URL: http://%LAN_IP%:3000
) else (
  echo   Phone App URL: Check your PC IPv4 via ipconfig
)
echo.
echo   Running optimized production server (fast on phone!).
echo   Keep this window open while practicing locally.
echo ==================================================
echo.

start "" "http://localhost:3000"
npm run start -- -H 0.0.0.0
pause
