$ErrorActionPreference='Stop'
$app=New-Object -ComObject Excel.Application
$app.DisplayAlerts=$false
try{
 $book=$app.Workbooks.Open("$PWD\current\Atlas.xlsx",0,$true)
 $app.Calculation=-4135
 $terms=$book.Worksheets.Item('Terms')
 $gate=$book.Worksheets.Item('CloseQ').Range('B16')
 $app.CalculateFull()
 if($gate.Value2 -ne 'Valid'){throw "Default gate failed $($gate.Text)"}
 foreach($i in 1,21){
 $sheet=$book.Worksheets.Item($i)
 $last=if($i -eq 1){22}else{54}
 foreach($row in 2..$last){
 $cell=$sheet.Cells.Item($row,2)
 $value=$cell.Value2
 $cell.Value2=[double]123456
 $app.Calculate()
 if($gate.Value2 -ne 'Block'){throw "Missed $i B$row"}
 $cell.Value2=$value
 }
 }
 $app.CalculateFull()
 if($gate.Value2 -ne 'Valid'){throw "Failed reset"}
 Write-Output 'All 74 out-of-range paste checks passed'
}finally{if($book){$book.Close($false)};$app.Quit()}
