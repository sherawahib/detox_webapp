# Log in to Expo on this PC (required for iPhone Expo Go to see your dev server)
# Option A: interactive (opens prompts in this window)
#   cd f:\detox\mobile
#   .\scripts\expo-login.ps1
#
# Option B: access token — create at https://expo.dev/settings/access-tokens
#   Add to mobile/.env:  EXPO_TOKEN=your_token_here
#   Then run this script again.

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

if (Test-Path .env) {
  Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*EXPO_TOKEN=(.+)$') {
      $env:EXPO_TOKEN = $matches[1].Trim().Trim('"')
    }
  }
}

if ($env:EXPO_TOKEN) {
  Write-Host "Using EXPO_TOKEN from mobile/.env …" -ForegroundColor Cyan
  npx expo whoami
  if ($LASTEXITCODE -eq 0) {
    Write-Host "`nLogged in. Starting dev server …`n" -ForegroundColor Green
    npx expo start --lan
    exit 0
  }
}

Write-Host "Opening Expo login in this terminal …" -ForegroundColor Cyan
Write-Host "Use the SAME account as on your iPhone.`n" -ForegroundColor Gray
npx expo login

if ($LASTEXITCODE -eq 0) {
  npx expo whoami
  Write-Host "`nSuccess. Now run: npm start`n" -ForegroundColor Green
}
