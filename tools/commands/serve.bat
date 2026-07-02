@echo off
setlocal EnableExtensions
set "SCRIPT_DIR=%~dp0"
set "APP_ROOT=%SCRIPT_DIR%..\.."
if "%PORT%"=="" set "PORT=8080"
if "%HOST%"=="" set "HOST=127.0.0.1"
if "%MARKDOWN_DIR%"=="" set "MARKDOWN_DIR=%APP_ROOT%\markdown"

if not exist "%MARKDOWN_DIR%" (
  echo [ERROR] Markdown directory not found: %MARKDOWN_DIR% 1>&2
  exit /b 2
)

echo [OK] Local server: http://%HOST%:%PORT%
echo [OK] Markdown directory: %MARKDOWN_DIR%
echo [INFO] To stop / Para encerrar: press Ctrl+C
cd /d "%APP_ROOT%"
where python >nul 2>nul
if %ERRORLEVEL%==0 (
  python "tools\server.py" --host "%HOST%" --port "%PORT%"
  if "%ERRORLEVEL%"=="130" exit /b 0
  exit /b %ERRORLEVEL%
)
where py >nul 2>nul
if %ERRORLEVEL%==0 (
  py -3 "tools\server.py" --host "%HOST%" --port "%PORT%"
  if "%ERRORLEVEL%"=="130" exit /b 0
  exit /b %ERRORLEVEL%
)
echo [ERROR] Python 3 was not found in PATH. Install Python 3 and try again. 1>&2
exit /b 2
