@echo off
echo ==========================================
echo   REVENUE ENGINE - E2E TEST LAUNCHER
echo ==========================================
echo.
echo [INFO] Restoring dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install dependencies.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [INFO] Running E2E Tests (Playwright)...
call npx playwright test
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] E2E Tests Failed!
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [SUCCESS] All E2E Tests Passed!
pause
