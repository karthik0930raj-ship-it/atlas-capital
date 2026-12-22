const {integratedDefaults,quarterlyCase}=require('./integrated'),{structureDefaults}=require('./structures'),{defaults}=require('./model'),optimize=require('./optimize')
const fs=require('node:fs'),assert=require('node:assert/strict')
const scenarios={Revised:{},Conservative:{debt:350},AllEquity:{debt:0,revolver:0},Aggressive:{debt:1050},Mixed:{second:120,mezz:80,rollover:3,options:5,strike:10,performance:1.5,earned:80,vesting:75,ratchet:5},Acquisition:{addYear:2,term:4,usLoss:40,foreignLoss:30,usTax:24,foreignTax:19},Stress:{stressGrowth:-10,stressMargin:-6,rate:12},Liquidity:{accessible:150,revolver:30,interestCap:15},EarlySale:{term:3,fee:1,life:8,exitFee:4,uplift:550},NoAwards:{rsu:0},FineBid:{debt:820.2,premium:100*(12.64/31.98-1)},AboveFine:{debt:820.2,premium:100*(12.65/31.98-1)},NewBid:{debt:820,premium:100*(12.63/31.98-1)}}
let list=[]
for(let [name,edit] of Object.entries(scenarios)){
 const change=base=>Object.fromEntries(Object.entries(base).map(([k,v])=>[k,edit[k]??v]))
 const a=change(defaults),x=change({...structureDefaults,...integratedDefaults})
 const results=[false,true].map(s=>{
 const b=quarterlyCase(a,x,s)
 for(const r of b.rows)assert(Math.abs(r.error)<1e-6)
 return {rows:b.rows.map(r=>[r.revenue,r.ebitda,r.depreciation,r.amort,r.interest,r.pik,r.allowed,r.limitCarry,r.usNOL,r.foreignNOL,r.cashTax,r.bookTax,r.ni,r.investment,r.capex,r.cfads,r.required,r.draw,r.term,r.junior,r.mezz,r.rcf,r.debt,r.liquid,r.ppe,r.nwc,r.ia,r.dtl,r.addonGW,r.addEquity,r.assets,r.liabilities,r.equity,r.error,r.dscr,r.lev]),exit:[b.exit.sale,b.exit.proceeds,b.exit.pool,b.exit.sponsorExit,b.exit.rollover,b.exit.moic,b.exit.hurdle,b.exit.deficit]}
 })
 list.push({name,a,x,results})
}
fs.writeFileSync('QuarterCases.json',JSON.stringify(list))
let {a,x}=list[0],grid=optimize(a,x)
fs.writeFileSync('Frontier.json',JSON.stringify(grid,null,2))
for(let r of grid){
 let aa={...a,debt:r.term},xx={...x,second:r.junior,mezz:r.mezz}
 let pass=p=>[false,true].every(d=>{let b=quarterlyCase(aa,xx,d,p);return !b.fail.length&&(d?b.exit.moic>=1-1e-8:b.irr>=20-1e-7)})
 assert(pass(r.price));assert(!pass(r.price+.001))
}
const fine=grid.map(r=>optimize(a,x,r)[0])
assert.equal(fine[0].debt,820.2)
for(const p of [12.64,12.65]){
 const paths=[false,true].map(s=>quarterlyCase({...a,debt:820.2},x,s,p))
 assert.equal(paths[0].irr>=20&&paths[1].exit.moic>=1&&paths.every(q=>!q.fail.length),p===12.64)
}
fs.writeFileSync('Fine.json',JSON.stringify(fine))
console.log('Quarterly grid boundary tests passed')
