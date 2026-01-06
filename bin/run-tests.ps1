Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  REVENUE ENGINE - E2E TEST LAUNCHER" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[INFO] Restoring dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Failed to install dependencies." -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "[INFO] Running E2E Tests (Playwright)..." -ForegroundColor Yellow
npx playwright test
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] E2E Tests Failed!" -ForegroundColor Red
    Read-Host "Press Enter to exit..."
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "[SUCCESS] All E2E Tests Passed!" -ForegroundColor Green
Read-Host "Press Enter to exit..."
