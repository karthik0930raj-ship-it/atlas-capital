$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force refresh | Out-Null
$app=New-Object -ComObject PowerPoint.Application
foreach($file in 'current/Committee.pptx','test-case.pptx'){
 if(!(Test-Path $file)){continue}
 $deck=$app.Presentations.Open((Resolve-Path $file).Path,-1,0,0)
 try{
 $count=0
 foreach($slide in $deck.Slides){
 foreach($shape in $slide.Shapes){
 if($shape.HasChart -eq -1){$count++}
 if($shape.HasTextFrame -eq -1 -and $shape.TextFrame.HasText -eq -1){
 $text=$shape.TextFrame.TextRange
 if($text.BoundHeight -gt ($shape.Height+1) -or $text.BoundWidth -gt ($shape.Width+2)){throw "Overflow $file slide $($slide.SlideIndex) $($shape.Name)"}
 }
 }
 }
 if($deck.Slides.Count -ne 28 -or $count -ne 11){throw "Unexpected slide or chart count $count"}
 if($file.StartsWith('current')){$deck.SaveAs((Join-Path $PWD 'refresh/Office.pdf'),32)}
 Write-Output "$file 28 slides and $count charts passed"
 }finally{$deck.Close()}
}

