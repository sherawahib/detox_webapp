# Health Challenge Test — first EAS build (Android APK, no Apple account needed)
# Run from: mobile/
#   .\scripts\first-build.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

Write-Host "`n=== Step 1: Expo login ===" -ForegroundColor Cyan
npx eas-cli whoami 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Not logged in. Opening browser for Expo login..." -ForegroundColor Yellow
  npx eas-cli login
}

Write-Host "`n=== Step 2: Link EAS project (writes projectId to app.json) ===" -ForegroundColor Cyan
if ((Get-Content app.json -Raw) -match "REPLACE_AFTER_eas_init") {
  npx eas-cli init --non-interactive
} else {
  Write-Host "Project already linked." -ForegroundColor Green
}

Write-Host "`n=== Step 3: Android preview APK build (install on any phone) ===" -ForegroundColor Cyan
npx eas-cli build --profile preview --platform android

Write-Host "`nDone. Download the APK from the link above and install on your Android device." -ForegroundColor Green
Write-Host "After testing, deploy backend: vercel --prod (from repo root)`n" -ForegroundColor Gray
