#requires -Version 7.3
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
& "$PSScriptRoot/workbench/setup.ps1"
Push-Location -LiteralPath "$PSScriptRoot/workbench"
try {
    node release.cjs --built
} finally {
    Pop-Location
}
