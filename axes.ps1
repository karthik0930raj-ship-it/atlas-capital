$ErrorActionPreference='Stop'
$app=New-Object -ComObject Excel.Application
$app.DisplayAlerts=$false
try{
 $book=$app.Workbooks.Open("$PWD\Atlas.xlsx",0,$true)
 $app.CalculateFullRebuild()
 $v=$book.Worksheets.Item('Sensitivity').UsedRange.Value2
 $items=foreach($i in 2..$v.GetLength(0)){
  if($v[$i,1] -is [double]){
   for($j=2;$j -le 6;$j++){if($null -ne $v[$i,$j]){$v[$i,$j]}}
  }
 }
 $items | ConvertTo-Json | Set-Content AxisExcel.json
}finally{if($book){$book.Close($false)};$app.Quit()}
node axis-test.cjs
