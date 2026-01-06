
Write-Host "🚀 Launching Supreme Autonomous Engine..." -ForegroundColor Cyan
Write-Host "🧠 System: Master Prompt Architecture (v2)" -ForegroundColor Green

# Check for .env
if (-not (Test-Path .env)) {
    Write-Host "Error: .env file missing!" -ForegroundColor Red
    exit 1
}

# Run the Supreme Controller
npx ts-node src/supreme-controller.ts
