# Prints the Expo Go URL (tunnel if running, else LAN)
$ip = (
  Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.InterfaceAlias -notlike '*Loopback*' -and $_.IPAddress -notlike '169.*' } |
  Select-Object -First 1 -ExpandProperty IPAddress
)

$tunnelUrl = $null
try {
  $tunnels = (Invoke-RestMethod "http://127.0.0.1:4040/api/tunnels" -TimeoutSec 3).tunnels
  $https = $tunnels | Where-Object { $_.public_url -like "https://*.exp.direct" } | Select-Object -First 1
  if ($https) {
    $hostName = ($https.public_url -replace "^https://", "")
    $tunnelUrl = "exp://$hostName"
  }
} catch {
  # ngrok not running
}

$port = "8082"
$url = if ($tunnelUrl) { $tunnelUrl } else { "exp://$($ip):$port" }
$mode = if ($tunnelUrl) { "TUNNEL" } else { "LAN" }

Write-Host ""
Write-Host "========================================"
Write-Host "  OPEN IN EXPO GO - $mode"
Write-Host "========================================"
Write-Host ""
Write-Host "  $url"
Write-Host ""
Write-Host "  Expo Go: Enter URL manually or scan QR in terminal"
Write-Host ""
