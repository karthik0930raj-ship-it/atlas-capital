// Alternative capital stacks. All amounts in millions. Draws settle at quarter end.
const structureDefaults={second:0,secondRate:12,mezz:0,mezzCash:6,pik:6,revolver:100,benchmark:4.17,spread:5,unusedFee:.5,accessible:432,interestCap:30,vesting:100,ratchet:0,addYear:0,targetPrice:60,targetSales:20,targetEBITDA:4,addDebt:20,incrementalSales:2,incrementalMargin:50,savings:1,integration:4,netAssets:5,stepUp:15}
function structure(a,options={},down=false){
 const x={...structureDefaults,...options}
 if(Object.values(x).some(v=>!Number.isFinite(v)||v<0)||x.accessible>432||x.addDebt>x.targetPrice||x.pik>100||x.vesting>100||x.ratchet+a.pool>=100||x.interestCap>100||x.addYear>5||!Number.isInteger(x.addYear)||x.incrementalMargin>100)throw Error('Invalid assumptions')
 const base=(typeof module==='undefined'?run:require('./model').run)(a,down)
 const total=a.debt+x.second+x.mezz
 const uses=base.uses+.02*(x.second+x.mezz)
 let invested=uses-total,sponsor=invested-base.roll
 if(sponsor<=0)throw Error('Negative sponsor check')
 let senior=a.debt,second=x.second,mezz=x.mezz,rcf=0,cash=x.accessible,carry=0,costs=0
 const log=[],flows=[-sponsor],breaches=[]
 let adjusted=0
 if(sponsor/uses<a.minSponsor/100)breaches.push('Opening equity')
 if(total>=337*a.leverage)breaches.push('Opening leverage')
 if(cash<a.reserve)breaches.push('Opening liquidity')
 for(let i=0;i<20;i++){
 const yr=1+Math.floor(i/4),m=base.rows[yr-1],w=[444,410,399,421][i%4]/1674
 const buy=x.addYear>0&&yr>=x.addYear,close=buy&&yr===x.addYear&&i%4===0
 const ramp=buy?Math.min(1,(yr-x.addYear+1)*.5):0
 const newSales=buy?x.targetSales+x.incrementalSales*ramp:0
 const increment=buy?x.targetEBITDA+ramp*(x.savings+x.incrementalSales*x.incrementalMargin/100):0
 if(close){
 const equity=x.targetPrice-x.addDebt
 senior+=x.addDebt;invested+=equity;sponsor+=equity
 flows[i]=(flows[i]||0)-equity
 }
 const initialDebt=senior+second+mezz+rcf
 const interest=(senior*a.rate+second*x.secondRate+mezz*x.mezzCash+rcf*(x.benchmark+x.spread)+(x.revolver-rcf)*x.unusedFee)/400
 const pik=mezz*x.pik/400
 const profit=m.eb*w+increment/4-(close?x.integration:0)
 const depreciation=m.da*w+newSales*.03/4
 const allowable=Math.min(interest+pik+carry,Math.max(0,profit*x.interestCap/100))
 carry+=interest+pik-allowable
 const cashTax=Math.max(0,profit-depreciation-allowable)*a.tax/100
 const after=profit-cashTax-(m.wc+m.invest)*w-newSales*a.capex/400
 const required=Math.min(senior,.005*(a.debt+(buy?x.addDebt:0)))
 const start=cash
 cash+=after-interest-required
 senior-=required;mezz+=pik
 const draw=Math.min(x.revolver-rcf,Math.max(0,a.reserve-cash))
 rcf+=draw;cash+=draw
 let sweep=Math.min(Math.max(0,cash-a.reserve),Math.max(0,after-interest-required))
 const repay=v=>{let paid=Math.min(v,sweep);cash-=paid;sweep-=paid;return v-paid}
 rcf=repay(rcf);senior=repay(senior);second=repay(second);mezz=repay(mezz)
 const ending=rcf+senior+second+mezz,paid=initialDebt+pik+draw-ending
 const dscr=interest+required?after/(interest+required):Infinity,lev=initialDebt/(m.eb+increment)
 const issue=cash<a.reserve-1e-7?'Revolver limit':lev>=a.leverage||lev<0?'Leverage':dscr<=a.coverage?'Service':''
 if(issue)breaches.push('Q'+(i+1)+' '+issue)
 const residual=cash-start-after+interest-draw+paid
 if(Math.abs(residual)>1e-6||rcf>x.revolver+1e-6)throw Error('Cash waterfall error')
 log.push({quarter:i+1,sales:m.sales*w+newSales/4,profit,interest,pik,cashTax,carry,after,required,draw,paid,senior,second,mezz,rcf,cash,dscr,lev,issue})
 flows.push(0);costs+=interest
 adjusted=m.eb+increment
 if(cash< -1e-6)return {log,breaches,sponsor,costs,moic:0,irr:-100,recovery:0,shortfall:-cash}
 }
 const sale=Math.max(0,adjusted*Math.min(base.ev/337,down?a.stressExit:a.exit))
 const funds=Math.max(0,sale*.98+cash-a.reserve)
 const principal=senior+rcf+second+mezz
 const shortfall=Math.max(0,principal-funds)
 if(shortfall>0)breaches.push('Maturity shortfall')
 const residual=Math.max(0,funds-principal)
 const promote=(Math.max(0,residual-invested)*a.pool+Math.max(0,residual-2*invested)*x.ratchet)*x.vesting/10000
 flows[20]=(residual-promote)*sponsor/invested
 let low=-.9999,high=1
 const npv=r=>flows.reduce((v,f,i)=>v+f/(1+r)**(i/4),0)
 while(npv(high)>0)high*=2
 for(let j=0;j<70;j++){let mid=(low+high)/2;if(npv(mid)>0)low=mid;else high=mid}
 return {sponsor,moic:flows[20]/sponsor,irr:flows[20]?100*low:-100,promote,costs,shortfall,recovery:principal?Math.min(1,funds/principal):1,log,breaches,flows,goodwill:x.addYear?x.targetPrice-x.netAssets-x.stepUp*(1-a.tax/100):0}
}
if(typeof module!=='undefined')module.exports={structure,structureDefaults}
