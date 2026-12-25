$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$py=if($env:PYTHON){$env:PYTHON}elseif(Test-Path "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe"){"$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe"}else{'python'}
function Invoke-AtlasTest($program,$file){
 & $program $file
 if($LASTEXITCODE){throw "Failed $file"}
}
if(Test-Path quarters.py){Invoke-AtlasTest $py 'quarters.py'}
Invoke-AtlasTest $py 'offline.py'
Invoke-AtlasTest node 'capital.test.cjs'
Invoke-AtlasTest node 'test.cjs'
Invoke-AtlasTest node 'exports.test.cjs'
./matrix.ps1
./verify.ps1 | Set-Content validation.txt
if(Test-Path audit.py){Invoke-AtlasTest $py 'audit.py'}
Invoke-AtlasTest $py 'independent.py'
Invoke-AtlasTest $py 'valuation_check.py'
./axes.ps1
if($LASTEXITCODE){throw "Sensitivity test failed"}
./combined.ps1
Invoke-AtlasTest $py 'compare_quarters.py'
Invoke-AtlasTest $py 'integrity.py'
Get-FileHash Atlas.xlsx | Select-Object -ExpandProperty Hash

Invoke-AtlasTest $py 'evidence_test.py'
foreach($step in 'filing_bridge.py','cash_access.py','check_rebuild.py','returns_audit.py','ic_review.py','release_check.py'){
 Invoke-AtlasTest $py $step
}
./guard-test.ps1
./check-deck.ps1
Invoke-AtlasTest $py 'investment_check.py'
