# CareEase AI - compile and start.
#   .\run.ps1          Java backend (port 8081) in a new window + React dev server (http://localhost:5173)
#   .\run.ps1 -OnePort build the React app once, then serve everything from Java on http://localhost:8081
#   .\run.ps1 -Test    compile and run the Java self-tests
#   add -Demo          use the fictional demo profile (backend\demo-data) instead of your own data (backend\data)
param([switch]$OnePort, [switch]$Test, [switch]$Demo, [int]$Port = 8081)
$mode = if ($Demo) { '--demo' } else { '' }
Set-Location $PSScriptRoot
$env:Path = "C:\Program Files\nodejs;" + $env:Path

$sources = Get-ChildItem -Recurse backend\src -Filter *.java | ForEach-Object { $_.FullName }
if ($Test) { $sources += Get-ChildItem -Recurse backend\test -Filter *.java | ForEach-Object { $_.FullName } }
if (Test-Path backend\out) { Remove-Item -Recurse -Force backend\out }
javac -encoding UTF-8 --release 21 -d backend\out $sources
if ($LASTEXITCODE -ne 0) { Write-Host "Compilation failed"; exit 1 }

if ($Test) {
    java "-Dstdout.encoding=UTF-8" -cp backend\out careease.SelfTest
    exit $LASTEXITCODE
}

if (-not (Test-Path frontend\node_modules)) { npm --prefix frontend install }

if ($OnePort) {
    npm --prefix frontend run build
    Set-Location backend
    if ($Demo) { java "-Dstdout.encoding=UTF-8" -cp out careease.Main --port $Port --demo }
    else { java "-Dstdout.encoding=UTF-8" -cp out careease.Main --port $Port }
    exit
}

Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$PSScriptRoot\backend'; java '-Dstdout.encoding=UTF-8' -cp out careease.Main --port $Port $mode"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$PSScriptRoot'; `$env:Path = 'C:\Program Files\nodejs;' + `$env:Path; npm --prefix frontend run dev"
Write-Host "Starting... open http://localhost:5173 in a moment."
