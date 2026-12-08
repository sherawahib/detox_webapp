# Build mobile web demo as a standalone root site (for app-preview-*.vercel.app)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

$env:EXPO_PUBLIC_API_URL = "https://detox-mobile-api.vercel.app"
Remove-Item Env:EXPO_WEB_BASE_PATH -ErrorAction SilentlyContinue
$env:EXPO_WEB_BASE_PATH = ""

Write-Host "Exporting standalone web build (root paths) ..." -ForegroundColor Cyan
if (Test-Path dist-standalone) { Remove-Item -Recurse -Force dist-standalone -ErrorAction SilentlyContinue }
npx expo export --platform web --output-dir dist-standalone
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$target = Join-Path (Get-Location) "dist-standalone"

# Vercel blocks URLs containing "node_modules" and "@" — flatten asset paths.
$nodeModules = Join-Path $target "assets\node_modules"
if (Test-Path $nodeModules) {
  $vendor = Join-Path $target "assets\vendor"
  if (Test-Path $vendor) { Remove-Item -Recurse -Force $vendor }
  Rename-Item -LiteralPath $nodeModules -NewName "vendor"
}

$vendorPath = Join-Path $target "assets\vendor"
if (Test-Path $vendorPath) {
  Get-ChildItem $vendorPath -Directory | Where-Object { $_.Name -like '@*' } | ForEach-Object {
    $newName = '_at_' + $_.Name.Substring(1)
    Rename-Item -LiteralPath $_.FullName -NewName $newName
    Write-Host "Renamed $($_.Name) -> $newName" -ForegroundColor DarkGray
  }
}

$jsRoot = Join-Path $target "_expo\static\js\web"
if (Test-Path $jsRoot) {
  Get-ChildItem $jsRoot -Filter "*.js" | ForEach-Object {
    $text = [IO.File]::ReadAllText($_.FullName)
    $patched = $text `
      -replace '/assets/node_modules/', '/assets/vendor/' `
      -replace '/assets/vendor/@expo-google-fonts/', '/assets/vendor/_at_expo-google-fonts/' `
      -replace '/assets/vendor/@react-navigation/', '/assets/vendor/_at_react-navigation/' `
      -replace '/assets/vendor/@expo/', '/assets/vendor/_at_expo/'
    if ($patched -ne $text) {
      [IO.File]::WriteAllText($_.FullName, $patched)
      Write-Host "Patched $($_.Name)" -ForegroundColor DarkGray
    }
  }
}

$iconFonts = Join-Path $target "assets\vendor\_at_expo\vector-icons\build\vendor\react-native-vector-icons\Fonts"
if (Test-Path $iconFonts) {
  Get-ChildItem $iconFonts -Filter "*.ttf" | Where-Object { $_.Name -notlike "Ionicons*" } | Remove-Item -Force
}

@"
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
"@ | Set-Content (Join-Path $target "vercel.json") -Encoding utf8

Write-Host "Standalone export ready in dist-standalone" -ForegroundColor Green
