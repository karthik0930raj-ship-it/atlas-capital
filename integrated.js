// Quarterly acquisition underwriting. USD millions. Keep annual legacy results separate.
const integratedDefaults={spot:31.98,shares:91.4,rsu:2.9,options:0,strike:20,performance:0,earned:100,rollover:0,
 uplift:600,life:10,fee:2,debtFee:2,exitFee:2,seasonality:100,domestic:60,usTax:25,foreignTax:25,usLoss:0,foreignLoss:0,nolCap:80,
 amort:2,term:5,strategic:9,secondary:7,ipo:8,strategicWeight:30,secondaryWeight:50,ipoWeight:20,ipoCost:5}
function validIntegrated(a,x){
 if(!Object.values(x).every(Number.isFinite)||Object.values(x).some(v=>v<0||v>1e5)||x.shares<=0||x.spot<=0||x.accessible>432||x.addDebt>x.targetPrice||x.life<5||x.term<1||x.term>5||x.addYear>5||x.addYear>x.term||![x.term,x.life,x.addYear].every(Number.isInteger)||x.ratchet+a.pool>=100||x.rollover>=100-a.minSponsor||Math.abs(x.strategicWeight+x.secondaryWeight+x.ipoWeight-100)>1e-7||['usTax','foreignTax','domestic','nolCap','interestCap','vesting','incrementalMargin','amort','fee','debtFee','exitFee','ipoCost'].some(k=>x[k]>100))throw Error('Check numeric inputs, maturity, tax rates, funding and exit weights (100%).')
}
function consideration(x,p){
 const common=p*x.shares,rsu=p*x.rsu,performance=p*x.performance*x.earned/100,options=x.options*Math.max(0,p-x.strike)
 return {common,rsu,performance,options,total:common+rsu+performance+options}
}
function quarters(a,x,stress=false){
 validIntegrated(a,x)
 let term=a.debt,junior=x.second,mezz=x.mezz,rcf=0,liquid=x.accessible,limitCarry=0
 let losses=[x.usLoss,x.foreignLoss],ppe=183,nwc=299,ia=x.uplift,dtl=ia*a.tax/100,addonGW=0,netIncome=0,addEquity=0
 const rows=[],fail=[],loan=term+junior+mezz
 if(loan>=337*a.leverage||liquid<a.reserve)fail.push('Opening policy')
 const weights=[444,410,399,421],timing=[63,24,15,-102] // centered 2023-25 medians, uses positive
 let lastSales=1674
 for(let y=1;y<=x.term;y++){
  const sales=lastSales*(1+(stress?a.stressGrowth:a.growth)/100)
  const core=sales*(337/1674+(stress?a.stressMargin:a.marginGain*Math.min(1,y/3))/100)-(stress||y!==1?0:12)
  const acquired=x.addYear>0&&y>=x.addYear,ramp=acquired?Math.min(1,(y-x.addYear+1)/2):0
  const addSales=acquired?x.targetSales+x.incrementalSales*ramp:0
  const addProfit=acquired?x.targetEBITDA+ramp*(x.savings+x.incrementalSales*x.incrementalMargin/100):0
  for(let j=0;j<4;j++){
   const i=rows.length,close=acquired&&y===x.addYear&&j===0,w=weights[j]/1674
   if(close){
    term+=x.addDebt;addEquity=x.targetPrice-x.addDebt
    nwc+=x.netAssets;ia+=x.stepUp;dtl+=x.stepUp*a.tax/100;addonGW=x.targetPrice-x.netAssets-x.stepUp*(1-a.tax/100)
    if(addonGW<0)fail.push('Bargain purchase')
   }
   const revenue=sales*w+addSales/4,ebitda=core*w+addProfit/4-(close?x.integration:0)
   const depreciation=sales*96/1674*w+addSales*.03/4,amort=(x.uplift+(acquired?x.stepUp:0))/(4*x.life)
   const capex=revenue*a.capex/100,investment=(sales-lastSales)*.05*w+timing[j]*sales/1674*x.seasonality/100
   const open=term+junior+mezz+rcf,interest=(term*a.rate+junior*x.secondRate+mezz*x.mezzCash+rcf*(x.benchmark+x.spread)+(x.revolver-rcf)*x.unusedFee)/400
   const pik=mezz*x.pik/400,allowed=Math.min(limitCarry+interest+pik,Math.max(0,ebitda*x.domestic*x.interestCap/10000))
   limitCarry+=interest+pik-allowed
   let income=(ebitda-depreciation)*x.domestic/100
   const taxable=[income-allowed,ebitda-depreciation-income]
   let cashTax=0
   for(let k=0;k<2;k++){
    let used=Math.min(losses[k],Math.max(0,taxable[k])*x.nolCap/100)
    losses[k]+=Math.max(0,-taxable[k])-used
    cashTax+=Math.max(0,taxable[k]-used)*(k?x.foreignTax:x.usTax)/100
   }
   const release=amort*a.tax/100,bookTax=cashTax-release,ni=ebitda-depreciation-amort-interest-pik-bookTax
   const cfads=ebitda-cashTax-capex-investment,required=Math.min(term,(a.debt+(acquired?x.addDebt:0))*x.amort/400)
   const start=liquid
   liquid+=cfads-interest-required;term-=required;mezz+=pik
   const draw=Math.min(x.revolver-rcf,Math.max(0,a.reserve-liquid));rcf+=draw;liquid+=draw
   let sweep=Math.min(Math.max(0,liquid-a.reserve),Math.max(0,cfads-interest-required))
   function pay(balance){let paid=Math.min(balance,sweep);liquid-=paid;sweep-=paid;return balance-paid}
   rcf=pay(rcf);term=pay(term);junior=pay(junior);mezz=pay(mezz)
   const debt=term+junior+mezz+rcf,paid=open+draw+pik-debt
   const unamortized=Math.min(loan,term+junior+mezz)*x.debtFee/100*(1-(i+1)/(4*x.term))
   const charge=(i?rows[i-1].unamortized:loan*x.debtFee/100)-unamortized
   ppe+=capex-depreciation;nwc+=investment;ia-=amort;dtl-=release;netIncome+=ni-charge
   let coverageCash=cfads,service=interest+required
   for(let k=Math.max(0,i-3);k<i;k++){coverageCash+=rows[k].cfads;service+=rows[k].interest+rows[k].required}
   const dscr=service?coverageCash/service:999,lev=open/(core+addProfit)
   let breach=liquid<a.reserve-1e-7?'Liquidity':lev>=a.leverage||core+addProfit<=0?'Leverage':i>=3&&dscr<=a.coverage?'Trailing DSCR':''
   if(breach)fail.push('Q'+(i+1)+' '+breach)
   if(Math.abs(liquid-start-cfads+interest+paid-draw)>1e-6)throw Error('Cash movement')
   rows.push({q:i+1,revenue,ebitda,depreciation,amort,interest,pik,allowed,limitCarry,usNOL:losses[0],foreignNOL:losses[1],cashTax,bookTax,ni:ni-charge,unamortized,investment,capex,cfads,required,draw,paid,term,junior,mezz,rcf,debt,liquid,ppe,nwc,ia,dtl,addonGW,netIncome,addEquity,lev,dscr,breach})
   if(liquid<-.00001)return {rows,fail,loan,stopped:true}
  }
  lastSales=sales
 }
 return {rows,fail,loan,stopped:false}
}
function dealAt(a,x,p,z){
 const paid=consideration(x,p),ev=paid.total-336,fees=paid.total*x.fee/100+z.loan*x.debtFee/100
 const uses=paid.total+96+fees,roll=paid.common*x.rollover/100,initial=uses-z.loan-roll
 const gw=paid.total-209-x.uplift*(1-a.tax/100)
 return {paid,ev,fees,uses,roll,initial,gw,valid:initial>0&&initial>=uses*a.minSponsor/100&&gw>=0}
}
function settle(a,x,z,d,turns,cost=x.exitFee){
 const last=z.rows.at(-1),eb=z.rows.slice(-4).reduce((s,r)=>s+r.ebitda,0)
 const sale=z.stopped?0:Math.max(0,Math.min(d.ev/337,turns)*eb)
 let proceeds=z.stopped?0:Math.max(0,sale*(1-cost/100)+last.liquid-a.reserve)
 const lenders=[last.rcf,last.term,last.junior,last.mezz].map(v=>{let pay=Math.min(v,proceeds);proceeds-=pay;return pay})
 const deficit=last.debt-lenders.reduce((s,v)=>s+v,0)
 const sponsor=d.initial+last.addEquity,common=sponsor+d.roll
 const pool=Math.max(0,proceeds-common)*a.pool*x.vesting/10000+Math.max(0,proceeds-2*common)*x.ratchet*x.vesting/10000
 const sponsorExit=common>0?(proceeds-pool)*sponsor/common:0
 const rollover=proceeds-pool-sponsorExit
 const hurdle=d.initial*(1+a.hurdle/100)**x.term+last.addEquity*(1+a.hurdle/100)**(x.term+1-x.addYear)
 return {sale,lenders,deficit,proceeds,pool,sponsorExit,rollover,hurdle,moic:sponsor>0?sponsorExit/sponsor:0}
}
function quarterlyCase(a,x,stress=false,p=x.spot*(1+a.premium/100)){
 const z=quarters(a,x,stress),d=dealAt(a,x,p,z),exit=settle(a,x,z,d,stress?a.stressExit:a.exit)
 if(!d.valid)z.fail.push('Funding')
 if(exit.deficit>1e-6)z.fail.push('Maturity')
 for(const r of z.rows){
  r.assets=r.liquid+432-x.accessible+r.ppe+r.nwc+r.ia+r.addonGW+285+d.gw
  r.liabilities=894+r.debt+r.dtl-r.unamortized
  r.equity=d.initial+d.roll-d.paid.total*x.fee/100+r.netIncome+r.addEquity
  r.error=r.assets-r.liabilities-r.equity
  if(Math.abs(r.error)>1e-6)throw Error('Balance sheet')
 }
 const outcomes=['strategic','secondary','ipo'].map(k=>({route:k,weight:x[k+'Weight'],...settle(a,x,z,d,x[k],k==='ipo'?x.ipoCost:x.exitFee)}))
 const expected=outcomes.reduce((s,r)=>s+r.weight*r.moic/100,0)
 let lo=-1,hi=1000
 for(let t=0;t<70;t++){let v=(lo+hi)/2;if(d.initial*(1+v)**x.term+z.rows.at(-1).addEquity*(1+v)**(x.term+1-x.addYear)<exit.sponsorExit)lo=v;else hi=v}
 return {...z,...d,exit,outcomes,expected,irr:d.initial>0?lo*100:null}
}
if(typeof module!=='undefined')module.exports={validIntegrated,integratedDefaults,quarters,quarterlyCase,settle,dealAt}

