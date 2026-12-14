$ErrorActionPreference = "Stop"

$sourceRoot = Join-Path (Split-Path -Parent $PSScriptRoot) "skills"
$destRoot = Join-Path $env:USERPROFILE ".agents\skills"

if (-not (Test-Path $destRoot)) {
    New-Item -ItemType Directory -Path $destRoot -Force | Out-Null
}

Get-ChildItem -Directory $sourceRoot | ForEach-Object {
    $skillName = $_.Name
    $src = $_.FullName
    $dst = Join-Path $destRoot $skillName

    if (Test-Path $dst) {
        $item = Get-Item -Force $dst
        if ($item.LinkType) {
            $item.Delete()
        } else {
            Remove-Item -Path $dst -Recurse -Force
        }
    }

    Copy-Item -Path $src -Destination $dst -Recurse -Force
    Write-Output "Synced $skillName -> $dst"
}
