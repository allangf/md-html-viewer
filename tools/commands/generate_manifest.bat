@echo off
setlocal
set "SCRIPT_DIR=%~dp0"
set "APP_ROOT=%SCRIPT_DIR%..\.."
set "MARKDOWN_DIR=%~1"
set "OUTPUT_FILE=%~2"
if "%MARKDOWN_DIR%"=="" set "MARKDOWN_DIR=%APP_ROOT%\markdown"
if "%OUTPUT_FILE%"=="" set "OUTPUT_FILE=%APP_ROOT%\data\manifest.json"
where python >nul 2>nul
if %ERRORLEVEL%==0 (
  python "%APP_ROOT%\tools\commands\generate_manifest.py" "%MARKDOWN_DIR%" "%OUTPUT_FILE%"
  exit /b %ERRORLEVEL%
)
where py >nul 2>nul
if %ERRORLEVEL%==0 (
  py -3 "%APP_ROOT%\tools\commands\generate_manifest.py" "%MARKDOWN_DIR%" "%OUTPUT_FILE%"
  exit /b %ERRORLEVEL%
)
echo [ERROR] Python 3 was not found in PATH. Install Python 3 and try again. 1>&2
exit /b 2
