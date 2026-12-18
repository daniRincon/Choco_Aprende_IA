@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instala Node.js 24 LTS desde https://nodejs.org/en/download
  pause
  exit /b 1
)
if not exist node_modules\ (
  call npm.cmd ci
  if errorlevel 1 (
    echo No se pudieron instalar las dependencias. Revisa la conexion y el mensaje anterior.
    pause
    exit /b 1
  )
)
echo Abre http://127.0.0.1:3000 en tu navegador.
call npm.cmd run dev
pause
