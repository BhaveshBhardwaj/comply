# Certify AI - Backend Startup Script
Write-Host "🚀 Starting Certify AI Backend..." -ForegroundColor Cyan
Write-Host ""

# Activate virtual environment if it exists
if (Test-Path ".venv\Scripts\Activate.ps1") {
    Write-Host "✓ Activating virtual environment..." -ForegroundColor Green
    & .venv\Scripts\Activate.ps1
} else {
    Write-Host "⚠ No virtual environment found. Using system Python..." -ForegroundColor Yellow
}

# Start Flask API server
Write-Host "✓ Starting Flask API server on port 5000..." -ForegroundColor Green
Write-Host ""
python api_server.py
