# Start Expo on port 8082 ONLY — kills other Metro ports first
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

& "$PSScriptRoot\kill-metro.ps1"
if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$useTunnel = $args -contains "--tunnel"
$port = 8082
$lanIp = (
  Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.InterfaceAlias -notlike '*Loopback*' -and $_.IPAddress -notlike '169.*' } |
  Select-Object -First 1 -ExpandProperty IPAddress
)

$env:RCT_METRO_PORT = "$port"
$env:EXPO_DEV_SERVER_PORT = "$port"
$env:EXPO_PACKAGER_PORT = "$port"

if ($useTunnel) {
  Write-Host "Starting Expo TUNNEL on port $port" -ForegroundColor Yellow
  $env:CI = "1"
  if ($lanIp) { $env:REACT_NATIVE_PACKAGER_HOSTNAME = $lanIp }
  npx expo start --tunnel --port $port --clear
} else {
  Write-Host "Starting Expo LAN on port $port" -ForegroundColor Cyan
  Remove-Item Env:CI -ErrorAction SilentlyContinue
  if ($lanIp) {
    $env:REACT_NATIVE_PACKAGER_HOSTNAME = $lanIp
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  OPEN IN EXPO GO" -ForegroundColor Green
    Write-Host "  exp://${lanIp}:$port" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
  }
  npx expo start --lan --port $port --clear
}
