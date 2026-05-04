param(
    [string]$Source = "dist/build/h5",
    [string]$Target = "android-wrapper/app/src/main/assets"
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$sourcePath = Join-Path $repoRoot $Source
$targetPath = Join-Path $repoRoot $Target

if (-not (Test-Path $sourcePath)) {
    throw "Source path not found: $sourcePath"
}

New-Item -ItemType Directory -Force -Path $targetPath | Out-Null

Get-ChildItem -LiteralPath $targetPath -Force | Where-Object {
    $_.Name -ne ".gitkeep"
} | Remove-Item -Recurse -Force

Copy-Item -Path (Join-Path $sourcePath "*") -Destination $targetPath -Recurse -Force
Write-Output "Synced web assets to $targetPath"
