$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
if(-not $env:ATLAS_PORT){$env:ATLAS_PORT='8088'}
if([int]$env:ATLAS_PORT -lt 1024 -or [int]$env:ATLAS_PORT -gt 65535){throw 'Choose a port between 1024 and 65535'}
Write-Host "Open http://127.0.0.1:$env:ATLAS_PORT in your browser. Press Ctrl+C to stop the server."
node server.cjs
