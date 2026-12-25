$ErrorActionPreference='Stop'
node combined.test.cjs
if($LASTEXITCODE){throw "App tests failed"}
$cases=Get-Content QuarterCases.json -Raw | ConvertFrom-Json
$app=New-Object -ComObject Excel.Application
$app.DisplayAlerts=$false
try {
 $book=$app.Workbooks.Open("$PWD\Atlas.xlsx",0,$true)
 $app.Calculation=-4135
 $inputs=$book.Worksheets.Item('Inputs')
 $terms=$book.Worksheets.Item('Terms')
 $out=foreach($case in $cases){
  foreach($pair in @(@($case.a,$inputs),@($case.x,$terms))){
   $j=2
   foreach($p in $pair[0].PSObject.Properties){
    if($pair[1].Cells.Item($j,1).Text -ne $p.Name){throw "Mismatch $($p.Name)"}
    $pair[1].Cells.Item($j,2).Value2=[double]$p.Value
    $j++
   }
  }
  $app.CalculateFullRebuild()
  $end=$book.Worksheets.Item('QExit').Range('B1:C19').Value2
  foreach($k in 0,1){
   $name=@('QBase','QStress')[$k]
   $v=$book.Worksheets.Item($name).Range('A2:AW21').Value2
   $data=foreach($i in 1..$case.results[$k].rows.Count){
    $vals=foreach($c in 6,7,8,9,13,14,15,16,19,20,21,22,23,11,10,24,25,26,29,30,31,28,32,33,34,35,36,37,38,39,40,41,42,43,44,45){$v[$i,$c]}
    ,$vals
   }
   $exitData=foreach($r in 4,8,11,12,13,14,15,16){$end[$r,($k+1)]}
   [pscustomobject]@{case=$case.name;scenario=$name;rows=$data;exit=$exitData;close=@(foreach($n in 2..15){$book.Worksheets.Item("CloseQ").Cells.Item($n,2).Value2});policy=$end[17,($k+1)]}
  }
 }
 $out | ConvertTo-Json -Depth 6 | Set-Content QuarterExcel.json
}finally{if($book){$book.Close($false)};$app.Quit()}
