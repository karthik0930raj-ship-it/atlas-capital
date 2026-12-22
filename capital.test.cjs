const {structure}=require('./structures'),{defaults:a}=require('./model'),assert=require('node:assert/strict')
const tie=(x,y)=>assert(Math.abs(x-y)<1e-7)
const fail=structure({...a,rate:30,debt:1100},{accessible:150,revolver:10})
assert(fail.breaches.includes('Q1 Revolver limit'))
tie(fail.log[0].draw,10)
tie(fail.log[1].interest,(fail.log[0].senior*.30+10*.0917)/4)
const loss=structure({...a,growth:-18,exit:1,debt:1200})
assert(loss.breaches.includes('Maturity shortfall'))
tie(loss.shortfall,569.9425424172099)
tie(loss.moic,0)
for(let option of [{},{addYear:2},{mezz:50,second:100,pik:6},{accessible:150,revolver:200,second:200},{vesting:0},{ratchet:10}]){
 for(let stress of [false,true]){
 const m=structure(a,option,stress)
 let start=650+(option.mezz||0)+(option.second||0)
 for(let r of m.log){
 if(r.quarter===5&&option.addYear===2)start+=20
 const end=r.senior+r.second+r.mezz+r.rcf
 tie(start+r.pik+r.draw-r.paid,end)
 assert(Math.min(r.senior,r.second,r.mezz,r.rcf,r.carry)>=-1e-7)
 start=end
 }
 if(m.moic>0)tie(m.flows.reduce((sum,v,j)=>sum+v/(1+m.irr/100)**(j/4),0),0)
 }
}
console.log('12 alternative cash flows, revolving limit, drawn interest and maturity loss passed')
