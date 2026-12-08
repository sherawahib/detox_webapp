# Build Expo web + deploy to Vercel staging (shareable client demo link)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

$env:EXPO_PUBLIC_API_URL = "https://detox-mobile-api.vercel.app"

Write-Host "Exporting web build..." -ForegroundColor Cyan
npx expo export --platform web
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Copy-Item -Force "vercel.staging.json" "dist\vercel.json"

Write-Host "Deploying to Vercel (demowebsitelinks)..." -ForegroundColor Cyan
Push-Location dist
npx vercel --yes --scope demowebsitelinks --name health-challenge-staging
Pop-Location
