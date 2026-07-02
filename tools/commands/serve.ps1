[CmdletBinding()]
param(
  [int]$Port = 8080,
  [string]$HostAddress = '127.0.0.1',
  [string]$MarkdownDir
)

$ErrorActionPreference = 'Stop'
$AppRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
if (-not $MarkdownDir) { $MarkdownDir = Join-Path $AppRoot 'markdown' }

try {
  $MarkdownDir = (Resolve-Path $MarkdownDir).Path
} catch {
  Write-Error "Markdown directory not found: $MarkdownDir"
  exit 2
}

$Python = Get-Command python -ErrorAction SilentlyContinue
if (-not $Python) { $Python = Get-Command py -ErrorAction SilentlyContinue }
if (-not $Python) {
  Write-Error 'Python 3 was not found in PATH. Install Python 3 and try again.'
  exit 2
}

$env:MARKDOWN_DIR = $MarkdownDir
Write-Host "[OK] Local server: http://${HostAddress}:$Port"
Write-Host "[OK] Markdown directory: $env:MARKDOWN_DIR"
Write-Host "[INFO] To stop / Para encerrar: press Ctrl+C"
Push-Location $AppRoot
try {
  if ($Python.Name -eq 'py.exe' -or $Python.Name -eq 'py') {
    & $Python.Source -3 (Join-Path $AppRoot 'tools\server.py') --host $HostAddress --port $Port
  } else {
    & $Python.Source (Join-Path $AppRoot 'tools\server.py') --host $HostAddress --port $Port
  }
  if ($LASTEXITCODE -eq 130) { exit 0 }
  exit $LASTEXITCODE
} catch [System.Management.Automation.PipelineStoppedException] {
  Write-Host "`n[OK] Application stopped by user without error. / Aplicação encerrada pelo usuário sem erro."
  exit 0
} finally {
  Pop-Location
}
