@echo off
title OPTIMUS RSUD AL-MULK - Server Online (https://optimus.rsudalmulkmobile.xyz)
color 0A
cd /d "%~dp0"

echo ====================================================================
echo         OPTIMUS RSUD AL-MULK - KONEKSI ONLINE CLOUDFLARE
echo              https://optimus.rsudalmulkmobile.xyz
echo ====================================================================
echo.

echo [1/2] Memeriksa server OPTIMUS pada port 3002...
netstat -ano | findstr ":3002 " | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo     - Server OPTIMUS pada port 3002 sudah aktif.
) else (
    echo     - Menjalankan server produksi OPTIMUS pada port 3002...
    start "OPTIMUS Server (Port 3002)" /min cmd /c "cd /d "%~dp0" && node node_modules\next\dist\bin\next start -p 3002 -H 0.0.0.0"
)

echo [2/2] Memeriksa Cloudflare Tunnel smartppi...
powershell -NoProfile -Command "if (Get-CimInstance Win32_Process -Filter \"Name='cloudflared.exe'\" | Where-Object { $_.CommandLine -match '69117cf9-7e37-4509-99e1-aba89293f8fe|--token' }) { exit 0 } else { exit 1 }"
if %errorlevel%==0 (
    echo     - Cloudflare Tunnel smartppi sudah berjalan.
) else (
    echo     - Menjalankan Cloudflare Tunnel smartppi (C:\Users\User\.cloudflared\config.yml)...
    start "Cloudflare Tunnel smartppi" /min "C:\Program Files (x86)\cloudflared\cloudflared.exe" --config "%USERPROFILE%\.cloudflared\config.yml" tunnel --protocol http2 run 69117cf9-7e37-4509-99e1-aba89293f8fe
)

echo.
echo ====================================================================
echo  Aplikasi OPTIMUS siap diakses di:
echo  - Online : https://optimus.rsudalmulkmobile.xyz
echo  - Lokal  : http://localhost:3002
echo ====================================================================
echo.
pause
