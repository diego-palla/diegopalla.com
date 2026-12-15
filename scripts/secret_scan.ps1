# Scans the repository for high-confidence secret patterns.
# Prints file names only, never the matching values.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $root

$pattern = 'ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AGE-SECRET-KEY-[A-Z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|glpat-[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9]{20,}'

$hits = @()
$tracked = git grep -lE $pattern -- . 2>$null
if ($LASTEXITCODE -eq 0 -and $tracked) { $hits += $tracked }
$hits += Get-ChildItem -Recurse -File -Force |
    Where-Object { $_.FullName -notmatch '\\\.git\\|\\\.venv\\|\\node_modules\\|\\dist\\|\\__pycache__\\|\\\.mypy_cache\\|\\\.ruff_cache\\|\\\.pytest_cache\\' } |
    Where-Object { $_.Name -notmatch '^\.env($|\.)' -or $_.Name -eq '.env.example' } |
    Where-Object { Select-String -Path $_.FullName -Pattern $pattern -Quiet }
$hits = $hits | Select-Object -Unique

if ($hits) {
    'SECRET_SCAN=HITS'
    $hits
    exit 1
}
'SECRET_SCAN=CLEAN'
