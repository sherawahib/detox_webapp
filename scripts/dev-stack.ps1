# Start backend API + Expo mobile with auto-detected LAN IP
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

$ip = (
  Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.InterfaceAlias -notlike '*Loopback*' -and $_.IPAddress -notlike '169.*' } |
  Select-Object -First 1 -ExpandProperty IPAddress
)

if ($ip) {
  $apiUrl = "http://${ip}:3002"
  $envContent = @"
# Auto-updated by dev:stack — backend API on this PC
EXPO_PUBLIC_API_URL=$apiUrl
"@
  Set-Content -Path "mobile\.env" -Value $envContent -Encoding utf8
  Write-Host "Mobile API URL: $apiUrl" -ForegroundColor Cyan
} else {
  Write-Host "Could not detect LAN IP — using mobile/.env as-is" -ForegroundColor Yellow
}

Write-Host "Starting backend on 0.0.0.0:3002 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev:api"

Start-Sleep -Seconds 3

Write-Host "Starting Expo (LAN mode) ..." -ForegroundColor Green
Set-Location mobile
& powershell -ExecutionPolicy Bypass -File ./scripts/start-expo-phone.ps1 --lan
