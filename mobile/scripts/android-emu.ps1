# Launch Health Challenge Test on Android Studio emulator
# Prereq: start emulator once in Android Studio → Device Manager → LivingWill_API30 (Play ▶)
# Usage: from mobile/ →  .\scripts\android-emu.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

function Find-AndroidSdk {
  $candidates = @(
    $env:ANDROID_HOME,
    $env:ANDROID_SDK_ROOT,
    "$env:LOCALAPPDATA\Android\Sdk",
    "F:\AndroidSdk",
    "F:\androidstudio1",
    "C:\Android\Sdk"
  ) | Where-Object { $_ -and (Test-Path $_) }

  foreach ($sdk in $candidates) {
    if (Test-Path "$sdk\platform-tools\adb.exe") { return $sdk }
  }

  $adb = (Get-Command adb -ErrorAction SilentlyContinue)?.Source
  if ($adb) {
    return (Split-Path (Split-Path $adb))
  }
  return $null
}

# Emulator API URL (10.0.2.2 = host localhost from Android emulator)
@"
EXPO_PUBLIC_API_URL=http://10.0.2.2:3002
"@ | Set-Content .env -Encoding utf8
Write-Host "mobile/.env → http://10.0.2.2:3002 (emulator → local API)" -ForegroundColor Cyan

$sdk = Find-AndroidSdk
if ($sdk) {
  $env:ANDROID_HOME = $sdk
  $env:ANDROID_SDK_ROOT = $sdk
  $env:PATH = "$sdk\platform-tools;$sdk\emulator;$env:PATH"
  Write-Host "ANDROID_HOME=$sdk" -ForegroundColor Green
} else {
  Write-Host "ANDROID_HOME not found. Install SDK in Android Studio:" -ForegroundColor Yellow
  Write-Host "  Settings → Languages & Frameworks → Android SDK → set path e.g. C:\Users\$env:USERNAME\AppData\Local\Android\Sdk" -ForegroundColor Gray
  Write-Host "  SDK Platforms: Android 14+  |  SDK Tools: Android Emulator, Platform-Tools`n" -ForegroundColor Gray
}

if (Get-Command adb -ErrorAction SilentlyContinue) {
  $devices = & adb devices 2>&1 | Select-String "device$"
  if (-not $devices) {
    Write-Host "No emulator running." -ForegroundColor Yellow
    if ($sdk -and (Test-Path "$sdk\emulator\emulator.exe")) {
      Write-Host "Starting LivingWill_API30 …" -ForegroundColor Cyan
      Start-Process "$sdk\emulator\emulator.exe" -ArgumentList "-avd", "LivingWill_API30" -WindowStyle Normal
      Write-Host "Waiting for emulator boot (up to 90s)…" -ForegroundColor Gray
      & adb wait-for-device 2>$null
      Start-Sleep -Seconds 15
    } else {
      Write-Host "Open Android Studio → Device Manager → ▶ LivingWill_API30" -ForegroundColor Yellow
      Write-Host "Then re-run: .\scripts\android-emu.ps1`n" -ForegroundColor Yellow
      exit 1
    }
  }
  & adb devices
} else {
  Write-Host "adb not in PATH. Run: winget install Google.PlatformTools" -ForegroundColor Red
  exit 1
}

Write-Host "`nStarting Expo on Android …" -ForegroundColor Cyan
Write-Host "Ensure backend is running: cd f:\detox ; npm run dev:api`n" -ForegroundColor Gray
npx expo start --android --clear
