# Run Health Challenge Test mobile against your local Next.js API (port 3002)
# Usage (from repo root):  npm run dev:api   (terminal 1)
#                         npm run dev:mobile (terminal 2)
# Or from mobile/:        .\scripts\run-local.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
  Write-Host "Created mobile/.env from .env.example" -ForegroundColor Yellow
}

$ip = (
  Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.InterfaceAlias -notlike '*Loopback*' -and $_.IPAddress -notlike '169.*' } |
  Select-Object -First 1 -ExpandProperty IPAddress
)

if ($ip) {
  $url = "http://${ip}:3002"
  (Get-Content .env) -replace 'EXPO_PUBLIC_API_URL=.*', "EXPO_PUBLIC_API_URL=$url" | Set-Content .env
  Write-Host "API URL: $url" -ForegroundColor Cyan
  Write-Host "Start backend first: cd ..\.. ; npm run dev:api`n" -ForegroundColor Gray
}

npm start
