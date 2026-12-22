const defaults={premium:25,debt:650,rate:9,growth:2,marginGain:1,exit:8,stressGrowth:-5,stressMargin:-3,stressExit:6,tax:25,capex:5,wacc:11,terminal:1,hurdle:20,minMOIC:1,minSponsor:30,leverage:4,coverage:1.5,reserve:150,roll:3,pool:10}
function run(a,down=false,price=33.07*(1+a.premium/100),loan=a.debt){
 const purchase=price*91.4,ev=purchase-336,fees=.02*purchase+.02*loan,uses=purchase+96+fees,common=uses-loan,roll=purchase*a.roll/100,sponsor=common-roll
 const goodwill=purchase-(613-397+600-150),rows=[]
 let sales=1674,cash=432,debt=loan,equity=common-fees,assets=1603-432-397+600+goodwill,liabs=990-96+150,pv=0,ok=loan<337*a.leverage&&goodwill>=0,fcf,eb
 for(let y=1;y<=7;y++){
 let prior=sales
 sales*=1+(down?a.stressGrowth:a.growth)/100
 eb=sales*(337/1674+(down?a.stressMargin:a.marginGain*Math.min(y/3,1))/100)-(down?0:y===1?12:0)
 let da=sales*94/1674,ebit=eb-da-60,interest=debt*a.rate/100,cashTax=Math.max(0,ebit+60-interest)*a.tax/100,tax=cashTax-15,ni=ebit-interest-tax,wc=(sales-prior)*.05,invest=sales*a.capex/100,cf=ni+da+60-15-wc-invest
 fcf=(ebit+60)*(1-a.tax/100)+da-wc-invest
 pv+=fcf/(1+a.wacc/100)**y
 let mandatory=Math.min(debt,.02*loan),service=interest+mandatory,dscr=service?(cf+interest)/service:Infinity,lev=debt/eb
 let paid=Math.min(debt,Math.max(mandatory,cf))
 cash+=cf-paid;debt-=paid;liabs-=15;equity+=ni;assets+=wc+invest-da-60
 let check=assets+cash-liabs-debt-equity
 let multiple=Math.min(down?a.stressExit:a.exit,ev/337),sale=eb*multiple,net=sale*.98+cash-a.reserve-debt,proceeds=Math.max(0,net),incentive=Math.max(0,proceeds-common)*a.pool/100,moic=(proceeds-incentive)/common
 rows.push({y,sales,eb,da,ebit,interest,cashTax,tax,ni,wc,invest,cf,paid,debt,cash,assets,liabs,equity,check,lev,dscr,fcf,sale,net,incentive,moic,irr:100*(moic**(1/y)-1)})
 if(y<=5)ok&&=cash>=a.reserve&&lev<a.leverage&&dscr>a.coverage&&eb>0
 }
 let tv=fcf*(100+a.terminal)/(a.wacc-a.terminal)/(1+a.wacc/100)**7
 return {price,ev,uses,fees,common,sponsor,roll,goodwill,rows,ok:ok&&rows[4].net>=0,exit:rows[4],dcf:(pv+tv+336-a.reserve)/91.4,terminalShare:tv/(pv+tv)}
}
function solve(a){
 let best=null,capacity=null,grid=[]
 for(let d=0;d<=Math.min(2000,337*a.leverage);d+=10){
 let lo=(d*(.98+.02*(a.minSponsor/100))-96*(1-a.minSponsor/100))/(91.4*(1.02*(1-a.minSponsor/100)-a.roll/100))
 lo=Math.max(lo,666/91.4)+.000001
 // A concave piecewise-linear surplus can peak above a failing low bid.
 const base=run(a,false,lo,d),stress=run(a,true,lo,d)
 const targets=[(1+a.hurdle/100)**5,a.minMOIC]
 if(337*a.leverage<=d)continue
 function surplus(p){
 const price=p*91.4,common=1.02*price+96-.98*d
 return Math.min(...[base,stress].map((m,i)=>{
 let t=targets[i],required=t<=1?t:1+(t-1)/(1-a.pool/100)
 return .98*m.exit.eb*Math.min(i?a.stressExit:a.exit,(price-336)/337)+m.exit.cash-a.reserve-m.exit.debt-required*common
 }))
 }
 let hi=Math.max(lo+1,(Math.max(a.exit,a.stressExit)*337+336)/91.4+1)
 while(surplus(hi)>0)hi*=2
 function passes(p){
 let b=run(a,false,p,d),s=run(a,true,p,d)
 return b.ok&&s.ok&&b.sponsor>=a.minSponsor*b.uses/100&&b.exit.irr>=a.hurdle&&s.exit.moic>=a.minMOIC
 }
 if(run(a,true,33.07,d).ok&&run(a,false,33.07,d).ok)capacity=d
 if(!passes(lo)){
 let l=lo,h=hi
 for(let j=0;j<70;j++){
 let u=(2*l+h)/3,v=(l+2*h)/3
 if(surplus(u)>surplus(v))h=v;else l=u
 }
 lo=(l+h)/2
 if(!passes(lo))continue
 }
 for(let i=0;i<45;i++){let mid=(hi+lo)/2;if(passes(mid))lo=mid;else hi=mid}
 let item={price:lo,debt:d}
 grid.push(item)
 if(!best||best.price<lo)best=item
 }
 return {best,capacity,grid}
}
if(typeof module!='undefined')module.exports={defaults,run,solve}

