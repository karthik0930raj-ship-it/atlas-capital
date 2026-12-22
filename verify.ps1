param([string]$FileName='Atlas.xlsx')
$ErrorActionPreference='Stop'
$excel=New-Object -ComObject Excel.Application
$excel.DisplayAlerts=$false
try {
 $book=$excel.Workbooks.Open("$PWD\$FileName",0,$true)
 $book.Application.CalculateFull()
 foreach($name in 'Decision','Base','Stress','Screen'){
 $sheet=$book.Worksheets.Item($name)
 $range=switch($name){Decision{'B2:B12'} Screen{'B3:B8'} default{'F21:F30'}}
 foreach($cell in $sheet.Range($range).Cells){Write-Output "$name $($cell.Address()) $($cell.Value2)"}
 }
} finally {if($book){$book.Close($false)};$excel.Quit()}


