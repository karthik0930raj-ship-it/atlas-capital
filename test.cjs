const assert=require('node:assert/strict'),{defaults:a,run,solve}=require('./model')
let result=solve(a),p=result.best.price
assert.equal(result.best.debt,800);assert.equal(result.capacity,1060)
for(let down of [true,false])for(let d of [0,650,800,1060]){
 const m=run(a,down,33.07,d)
 assert(Math.abs(m.sponsor+m.roll+d-m.uses)<1e-6)
 for(let r of m.rows)assert(Math.abs(r.check)<1e-6&&r.debt>=0&&r.incentive<=Math.max(0,r.net))
}
assert(run(a,true,p+.01,800).exit.moic<1)
assert(run(a,false,p,800).exit.irr>=20)
assert(!run(a,true,33.07,1070).ok)
;(async()=>{
let browser=await require('playwright').chromium.launch({channel:'msedge'});try{
let page=await browser.newPage({viewport:{width:1360,height:890}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
assert.deepEqual(errors,[])
await page.screenshot({path:'dashboard.png'})
assert((await page.innerText('#fine')).includes('$12.64'))
await page.selectOption('select[aria-label="Chart metric"]','liquid')
assert.equal(await page.locator('.overview circle').count(),40)
await page.setViewportSize({width:390,height:844})
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await page.setViewportSize({width:1360,height:890})
await page.getByRole('button',{name:'Integrated buyout',exact:true}).click();await page.locator('summary').filter({hasText:'Edit acquisition'}).click()
await page.fill('[name=q_strategicWeight]','40')
await page.fill('[name=q_secondaryWeight]','40')
await page.getByRole('button',{name:'Apply all terms'}).click()
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.quarterly).strategicWeight),40)
await page.getByRole('button',{name:'Integrated buyout',exact:true}).click();await page.locator('summary').filter({hasText:'Edit acquisition'}).click()
await page.getByRole('button',{name:'Restore quarterly terms'}).click()
for(let btn of await page.locator('nav button').all())await btn.click()
await page.getByRole('button',{name:'Overview',exact:true}).click();await page.locator('summary').first().click();await page.fill('[name=premium]','10');await page.keyboard.press('Tab');await page.reload()
assert((await page.innerText('#kpis')).includes('35.18'));assert.deepEqual(errors,[])
console.log('Passed model, navigation and persistence tests')
}finally{await browser.close()}
})()

assert.equal(require('./quarter')(a),1040)

