[CmdletBinding()]
param(
  [string]$MarkdownDir,
  [string]$OutputFile
)

$ErrorActionPreference = 'Stop'
$AppRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
if (-not $MarkdownDir) { $MarkdownDir = Join-Path $AppRoot 'markdown' }
if (-not $OutputFile) { $OutputFile = Join-Path $AppRoot 'data\manifest.json' }

$Python = Get-Command python -ErrorAction SilentlyContinue
if (-not $Python) { $Python = Get-Command py -ErrorAction SilentlyContinue }
if (-not $Python) { throw 'Python 3 was not found in PATH. Install Python 3 and try again.' }

& $Python.Source (Join-Path $AppRoot 'tools\commands\generate_manifest.py') $MarkdownDir $OutputFile
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
