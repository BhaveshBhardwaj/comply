# Certify AI - Frontend Startup Script
Write-Host "🎨 Starting Certify AI Frontend..." -ForegroundColor Cyan
Write-Host ""

# Add Node.js to PATH
$env:Path += ";C:\Program Files\nodejs"

# Check if node_modules exists
if (!(Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

# Start Next.js development server
Write-Host "✓ Starting Next.js development server on port 3000..." -ForegroundColor Green
Write-Host ""
npm run dev
