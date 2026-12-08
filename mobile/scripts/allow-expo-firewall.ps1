# Run PowerShell as Administrator, then:
#   cd f:\detox\mobile
#   .\scripts\allow-expo-firewall.ps1

$rules = @(
  @{ Name = "Health Challenge Test Expo Metro 8081"; Port = 8081 },
  @{ Name = "Health Challenge Test Expo Metro 8082"; Port = 8082 },
  @{ Name = "Health Challenge Test API 3002"; Port = 3002 }
)

foreach ($r in $rules) {
  $existing = Get-NetFirewallRule -DisplayName $r.Name -ErrorAction SilentlyContinue
  if ($existing) {
    Write-Host "Rule already exists: $($r.Name)" -ForegroundColor Yellow
    continue
  }
  New-NetFirewallRule -DisplayName $r.Name -Direction Inbound -Action Allow -Protocol TCP -LocalPort $r.Port | Out-Null
  Write-Host "Added firewall rule: $($r.Name) (TCP $($r.Port))" -ForegroundColor Green
}

Write-Host ""
Write-Host "Done. Restart Expo (npm start) and scan the QR code again." -ForegroundColor Cyan
