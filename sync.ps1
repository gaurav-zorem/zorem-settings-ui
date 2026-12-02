# Zorem UI sync (PowerShell) — copy this library into every consumer plugin's assets/zui/.
# Usage:  .\sync.ps1
#
# Run from the library root in PowerShell.

$ErrorActionPreference = 'Stop'

$Src     = Split-Path -Parent $MyInvocation.MyCommand.Path
$Parent  = Split-Path -Parent $Src
$Version = (Get-Content -Raw -Path (Join-Path $Src 'VERSION')).Trim()

$Plugins = @(
    'advanced-local-pickup-pro',   # ALP
    'ast-pro'                      # AST PRO
    # 'country-based-restrictions-pro'    # CBR    — TODO: add when present
    # 'customer-email-verification-pro'   # CEV    — TODO: add when present
    # 'zorem-returns-pro'                 # RETURN — TODO: add when present
    # 'sms-notifications-for-woocommerce' # SMS    — TODO: add when present
)

Write-Host "[zui] Syncing zorem-ui v$Version -> $($Plugins.Count) plugins"
Write-Host "[zui] Source: $Src"

$Exclude = @('README.md', 'CHANGELOG.md', 'sync.sh', 'sync.ps1', '.git', '.claude')

foreach ($plugin in $Plugins) {
    $pluginDir = Join-Path $Parent $plugin
    if (-not (Test-Path $pluginDir)) {
        Write-Host "[zui] SKIP  $plugin  (plugin folder not found)"
        continue
    }

    $dest = Join-Path $pluginDir 'assets\zui'
    if (-not (Test-Path $dest)) {
        New-Item -ItemType Directory -Path $dest -Force | Out-Null
    } else {
        Get-ChildItem $dest -Recurse -Force | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
    }

    Get-ChildItem $Src -Force | Where-Object { $Exclude -notcontains $_.Name } | ForEach-Object {
        Copy-Item -Path $_.FullName -Destination $dest -Recurse -Force
    }

    Write-Host "[zui] OK    $plugin  -> assets\zui\  (v$Version)"
}

Write-Host "[zui] Done."
