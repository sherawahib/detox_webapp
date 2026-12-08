# Build mobile web demo → public/app-preview (public URL, no Vercel login wall)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

$env:EXPO_PUBLIC_API_URL = "https://detox-mobile-api.vercel.app"
$env:EXPO_WEB_BASE_PATH = "/app-preview"

Write-Host "Exporting web build for /app-preview ..." -ForegroundColor Cyan
if (Test-Path dist-preview) { Remove-Item -Recurse -Force dist-preview -ErrorAction SilentlyContinue }
npx expo export --platform web --output-dir dist-preview
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$target = Join-Path (Resolve-Path "$PSScriptRoot\..\..").Path "public\app-preview"
if (Test-Path $target) { Remove-Item -Recurse -Force $target -ErrorAction SilentlyContinue }
New-Item -ItemType Directory -Path $target -Force | Out-Null
Copy-Item -Recurse -Force "dist-preview\*" $target

# Vercel blocks URLs containing "node_modules" and "@" — flatten asset paths.
$nodeModules = Join-Path $target "assets\node_modules"
$vendor = Join-Path $target "assets\vendor"
if (Test-Path $nodeModules) {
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

# Patch JS after renames so URLs match files on disk.
# Order matters: node_modules → vendor first, then @scope → _at_scope.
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

# Keep only fonts the app actually uses (Ionicons + DM Sans + Fraunces weights we load).
$iconFonts = Join-Path $target "assets\vendor\_at_expo\vector-icons\build\vendor\react-native-vector-icons\Fonts"
if (Test-Path $iconFonts) {
  Get-ChildItem $iconFonts -Filter "*.ttf" | Where-Object { $_.Name -notlike "Ionicons*" } | Remove-Item -Force
  Write-Host "Pruned unused icon fonts" -ForegroundColor DarkGray
}

Write-Host "Copied to public/app-preview" -ForegroundColor Green
Write-Host "Client URL: https://detoxchallange.vercel.app/app-preview" -ForegroundColor Green
