$ErrorActionPreference = 'Stop'
$cwd='C:\Users\harsh\Desktop\FEEDX WEBSITE\FEEDX-MAIN-main'
Set-Location $cwd
if (-not (Test-Path .localnode)) {
  $zipUrl='https://nodejs.org/dist/v18.18.1/node-v18.18.1-win-x64.zip'
  $out=Join-Path $env:TEMP 'node-v18.zip'
  if (Test-Path $out) { Remove-Item $out -Force }
  try {
    Write-Output "Downloading $zipUrl to $out"
    Start-BitsTransfer -Source $zipUrl -Destination $out -ErrorAction Stop
    Write-Output "Extracting $out"
    Expand-Archive -Path $out -DestinationPath "$PWD\.localnode" -Force
    Remove-Item $out -Force
  } catch {
    Write-Error "Download or extract failed: $_"
    exit 1
  }
}
$nodeDir=(Get-ChildItem .localnode -Directory | Select-Object -First 1).FullName
Write-Output "Using Node at: $nodeDir"
$env:PATH = "$nodeDir;$env:PATH"
Write-Output "node version: "
node -v
Write-Output "npm version: "
npm -v
# kill node processes
Get-Process node -ErrorAction SilentlyContinue | ForEach-Object { $_.Kill() }
# remove node_modules and package-lock.json
if (Test-Path node_modules) { Remove-Item node_modules -Recurse -Force -ErrorAction SilentlyContinue }
if (Test-Path package-lock.json) { Remove-Item package-lock.json -Force -ErrorAction SilentlyContinue }
# install deps
npm install --no-audit --no-fund
