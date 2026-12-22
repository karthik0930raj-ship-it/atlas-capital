const assert=require('node:assert/strict')
;(async()=>{
const browser=await require('playwright').chromium.launch({channel:'msedge'})
try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').resolve('index.html')).href)
 const tabs=p.locator('nav button')
 assert.equal(await tabs.count(),7)
 for(const width of [1440,390]){
 await p.setViewportSize({width,height:880})
 for(const [i,key] of ['3,623.82','59.59','First 100 days','2.54','Quarterly bid optimization','21.35','Published'].entries()){
 await tabs.nth(i).click()
 const t=await p.innerText('#view')
 assert(t.includes(i===3?'Annual totals':key),key+' missing')
 assert(!/undefined|NaN|Infinity/.test(t),key)
 assert((await p.innerText('#kpis')).includes('$12.64'))
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 }
 await tabs.nth(2).click()
 assert((await p.innerText('#trial')).includes('3.36%'))
 await p.click('#applyTrial')
 assert((await p.innerText('#kpis')).includes('3.36%'))
 await p.reload()
 assert((await p.innerText('#kpis')).includes('3.36%'))
 await p.locator('summary').first().click()
 await p.click('#reset')
 await p.locator('summary').first().click()
 await tabs.nth(0).click()
 await p.locator('summary').first().click()
 await p.fill('[name=premium]','10');await p.keyboard.press('Tab')
 for(const tab of await tabs.all()){await tab.click();assert((await p.innerText('#kpis')).includes('$35.18'))}
 assert.deepEqual(errors,[])
 console.log('Seven sections passed desktop, mobile and edited pricing')
}finally{await browser.close()}
})()
