#requires -Version 7.3
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Push-Location -LiteralPath $PSScriptRoot
try {
    npm.cmd ci --no-audit --no-fund
    node node_modules/electron/install.js
    npm.cmd run build
} finally {
    Pop-Location
}
