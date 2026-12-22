const assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await require('playwright').chromium.launch({channel:'msedge'})
 try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(process.argv[2]||'https://karthik0930raj-ship-it.github.io/atlas-capital/')
 await page.locator('summary').first().click()
 await page.fill('[name=premium]','10');await page.keyboard.press('Tab')
 await page.getByRole('button',{name:'Integrated buyout'}).click();await page.locator('summary').filter({hasText:'Edit acquisition'}).click()
 await page.fill('[name=q_rsu]','4')
 await page.getByRole('button',{name:'Apply all terms'}).click()
 await page.getByRole('button',{name:'Downloads'}).click()
 await page.waitForSelector('#custom',{timeout:5000})
 fs.mkdirSync('refresh',{recursive:true})
 for(const ext of ['xlsx','pptx','docx','pdf']){
 const pending=page.waitForEvent('download',{timeout:15000})
 await page.click('[data-format='+ext+']')
 const dl=await Promise.race([pending,page.waitForFunction(()=>document.querySelector('#custom [role=status]').innerText.includes('failed'),null,{timeout:15000}).then(async()=>{throw Error(await page.innerText('#custom'))})])
 assert(dl.suggestedFilename().includes('35.18'))
 await dl.saveAs('refresh/browser.'+ext);console.log(dl.suggestedFilename())
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
