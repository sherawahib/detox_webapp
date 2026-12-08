# Kill every Metro / Expo listener on common dev ports
$ports = 8081, 8082, 8083, 8084, 8085, 19000, 19001

foreach ($port in $ports) {
  Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
    ForEach-Object {
      Write-Host "Stopping PID $($_.OwningProcess) on port $port" -ForegroundColor Gray
      Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
    }
}

Start-Sleep -Seconds 3

$stillBusy = @()
foreach ($port in $ports) {
  if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
    $stillBusy += $port
  }
}

if ($stillBusy.Count -gt 0) {
  Write-Host "Ports still in use: $($stillBusy -join ', ')" -ForegroundColor Red
  exit 1
}

Write-Host "All Metro ports cleared." -ForegroundColor Green
exit 0
