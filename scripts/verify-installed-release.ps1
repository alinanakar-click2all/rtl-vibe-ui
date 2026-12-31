param([string]$Installed = "$HOME/.codex/skills/rtl-vibe-ui", [string]$Python = "python")
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot)
try {
    $version = (Get-Content skills/rtl-vibe-ui/manifest.json -Raw | ConvertFrom-Json).version
    if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Unexpected version' }
    $tag = "v$version"
    $commit = git rev-parse --verify "refs/tags/$tag^{commit}"
    if ($LASTEXITCODE) { throw "Fetch tag $tag first" }
    git diff --quiet $commit -- LICENSE skills/rtl-vibe-ui
    if ($LASTEXITCODE) { throw "Local source differs from $tag" }
    $dir = Join-Path 'browser-check/artifacts' ([guid]::NewGuid().ToString())
    New-Item -ItemType Directory -Path $dir | Out-Null
    $file = "rtl-vibe-ui-$version.zip"
    foreach ($asset in @($file, 'SHA256SUMS.txt')) {
        Invoke-WebRequest "https://github.com/alinanakar-click2all/rtl-vibe-ui/releases/download/$tag/$asset" -OutFile "$dir/$asset" -MaximumRetryCount 2
    }
    $hash = (Get-FileHash "$dir/$file" -Algorithm SHA256).Hash
    if ((Get-Content "$dir/SHA256SUMS.txt" -Raw).Trim() -ne "$hash  $file") { throw 'Release checksum mismatch' }
    & $Python scripts/package-skill.py --archive "$dir/$file" --out "$dir/checked"
    if ($LASTEXITCODE) { throw 'Release archive differs from local source' }
    & $Python scripts/package-skill.py --verify $Installed
    if ($LASTEXITCODE) { throw 'Installation differs from local source' }
    Write-Output "Verified $tag $commit $hash"
} finally { Pop-Location }
