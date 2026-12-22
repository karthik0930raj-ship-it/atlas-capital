function assess(a,x,b,s,engine=quarterlyCase){
 const end=b.rows.at(-1),exit=b.exit,sum=k=>b.rows.slice(-4).reduce((n,r)=>n+r[k],0)
 const sales=sum('revenue'),profit=sum('ebitda'),entry=b.ev/337,turns=Math.min(entry,a.exit)
 const bridge=[['Opening sponsor equity',b.initial],['Rollover at entry',b.roll],['Closing costs',-b.fees],['Sales growth at entry margin',(sales-1674)*337/1674*entry],['Margin and business mix',(profit-sales*337/1674)*entry],['Exit repricing',exit.sale-profit*entry],['Net debt principal reduction',b.loan-end.debt],['Cash change',end.liquid-x.accessible],['Unavailable cash',x.accessible-432],['Required cash',-a.reserve],['Selling costs',-exit.sale*x.exitFee/100],['Management incentive',-exit.pool],['Rollover proceeds',-exit.rollover]]
 const gap=exit.sponsorExit-bridge.reduce((t,r)=>t+r[1],0)
 if(Math.abs(gap)>1e-6)bridge.push(['Default / limited liability adjustment',gap])
 function solveFor(ok,l,h){
  if(!ok(h))return null
  for(let i=0;i<55;i++){let m=(l+h)/2;if(ok(m))h=m;else l=m}
  return h
 }
 const gross=solveFor(p=>{
  const sponsor=b.initial+end.addEquity,c=sponsor+b.roll
  const pool=x.vesting/10000*(a.pool*Math.max(0,p-c)+x.ratchet*Math.max(0,p-2*c))
  return (p-pool)*sponsor/c>=exit.hurdle
 },0,1e9)
 const need=gross!=null&&x.exitFee<100?Math.max(0,(gross+end.debt-end.liquid+a.reserve)/(1-x.exitFee/100)):null
 const shortfall=gross==null?null:gross-exit.proceeds
 const test=(k,v)=>{let t=engine({...a,[k]:v},x);return !t.fail.length&&t.exit.sponsorExit>=t.exit.hurdle}
 const rev=solveFor(v=>test('growth',v),-50,100),margin=solveFor(v=>test('marginGain',v),-20,50)
 return {bridge,sales,profit,entry,turns,need,shortfall,gross,rev,margin,requiredEBITDA:turns>0&&need!=null?need/turns:null,requiredMultiple:profit>0&&need!=null?need/profit:null}
}
if(typeof module!=='undefined')module.exports=assess

