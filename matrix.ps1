$ErrorActionPreference='Stop'
node cases.cjs
if($LASTEXITCODE){throw "Scenario build failed"}
$cases=Get-Content Cases.json -Raw | ConvertFrom-Json
$app=New-Object -ComObject Excel.Application
$app.DisplayAlerts=$false
try{
 $book=$app.Workbooks.Open("$PWD\Atlas.xlsx",0,$true)
 $app.Calculation=-4135
 if($book.LinkSources(1)){throw 'External link'}
 $sheets=@{}
 foreach($sheet in $book.Worksheets){$sheets[$sheet.Name]=$sheet}
 $results=foreach($case in $cases){
  $j=2
  foreach($prop in $case.a.psobject.Properties){
   $sheets.Inputs.Cells.Item($j,2).Value2=[double]$prop.Value
   $j++
  }
  $app.CalculateFullRebuild()
  if($app.CircularReference){throw 'Circular reference'}
  $v=$sheets.Decision.Range('B1:B23').Value2
  $deal=$sheets.Deal.Range('B1:B11').Value2
  $metrics=@()
  foreach($r in 2,3,4,5,10,11,12){$metrics+=$v[$r,1]}
  $metrics+=$deal[8,1];$metrics+=$deal[9,1]
  $metrics+=$sheets.Base.Range('F21').Value2
  $metrics+=$sheets.Base.Range('F20').Value2
  $metrics+=$sheets.Bridge.Range('B12').Value2
  foreach($name in 'Base','Stress'){
   $data=$sheets[$name].Range('B1:H30').Value2
   foreach($column in 1..7){foreach($row in 2,3,7,9,12,13,14,15,29,24){$metrics+=$data[$row,$column]}}
  }
  $sens=$sheets.ReturnGrid.Range('B2:F7').Value2
  $bad=@()
  foreach($sheet in $sheets.Values){
   $count=$sheet.Evaluate("SUMPRODUCT(--ISERROR("+$sheet.UsedRange.Address()+"))")
   if($count -ne 0){$bad+=$sheet.Name}
  }
  [pscustomobject]@{name=$case.name;figures=$metrics;quarter=$v[16,1];decision=$v[6,1];standalone=@($v[20,1],$v[21,1],$v[22,1],$v[23,1]);grid=@($sens);errors=$bad}
 }
 $results | ConvertTo-Json -Depth 5 | Set-Content ExcelAudit.json
}finally{if($book){$book.Close($false)};$app.Quit()}

