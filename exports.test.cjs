const child=require('node:child_process'),assert=require('node:assert/strict'),fs=require('node:fs'),zip=require('jszip')
const service=child.spawn(process.execPath,['server.cjs'],{env:{...process.env,ATLAS_PORT:'18088'}})
service.stderr.pipe(process.stderr)
;(async()=>{let browser
try{
 await require('events').once(service.stdout,'data')
 browser=await require('playwright').chromium.launch({channel:'msedge'})
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:18088')
 await page.locator('summary').first().click()
 await page.fill('[name=premium]','10');await page.keyboard.press('Tab')
 await page.getByRole('button',{name:'Downloads'}).click()
 for(let name of ['scenario.xlsx','scenario.pptx','brief.html']){
 let link=await page.locator('a[href^="/'+name+'"]').getAttribute('href')
 let r=await fetch('http://127.0.0.1:18088'+link)
 assert.equal(r.status,200)
 if(name.endsWith('html'))assert((await r.text()).includes('4.57%'))
 else{
 let buf=Buffer.from(await r.arrayBuffer()),doc=await zip.loadAsync(buf)
 let slide=name.endsWith('pptx')
 let source=await doc.file(slide?'ppt/slides/slide4.xml':'xl/worksheets/sheet1.xml').async('string')
 assert(source.includes(slide?'4.57%':'>10</x:v>'))
 fs.writeFileSync('test-'+name,buf)
 }
 }
 for(const name of ['case.pdf','slides.pdf','case.pptx','case.docx']){
  const link=await page.locator('a[href^="/'+name+'"]').getAttribute('href')
  const result=await fetch('http://127.0.0.1:18088'+link)
  assert.equal(result.status,200)
  const raw=Buffer.from(await result.arrayBuffer())
  if(name.endsWith('pdf'))assert(raw.subarray(0,4).toString()==='%PDF')
  else{
   const pack=await zip.loadAsync(raw),key=name.endsWith('docx')?'word/document.xml':'ppt/slides/slide3.xml'
   const source=await pack.file(key).async('string')
   const amount=(require('./live.cjs').baseOptions.spot*1.1*94.3).toFixed(2)
   assert(source.includes(amount))
  }
  fs.writeFileSync('test-'+name,raw)
 }
 assert.deepEqual(errors,[])
 console.log('Browser downloads and updated memo passed')
}finally{if(browser)await browser.close();service.kill()}
})()


