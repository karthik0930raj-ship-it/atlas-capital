// At fixed funding, operations are price independent. The exit waterfall is
// piecewise linear. Multiplying by common capital gives quadratic constraints.
function optimizeQuarterly(a,x,local=null){
 const {quarters,dealAt,settle}=typeof module==='undefined'?globalThis:require('./integrated')
 const families=[['Senior',0,0],['Second lien',.2,0],['Mezzanine',0,.2],['Mixed',.15,.1]]
 if(x.second+x.mezz>0)families.push(['Custom',x.second,x.mezz])
 const summary=[]
 for(const [label,j,m] of families){
  if(local&&local.label!==label)continue
  let bid=null,capacity=null
  for(let unit=local?Math.max(0,Math.round(local.debt*10)-100):0;unit<=(local?Math.round(local.debt*10)+100:20000);unit+=local?1:100){
   const debt=unit/10;if(debt>Math.min(2000,337*a.leverage))break
   const junior=label==='Custom'?j:debt*j,mezz=label==='Custom'?m:debt*m
   if(debt<junior+mezz)continue
   const inputs={...a,debt:debt-junior-mezz},opts={...x,second:junior,mezz}
   const paths=[quarters(inputs,opts,false),quarters(inputs,opts,true)]
   if(paths.some(q=>q.fail.length||q.stopped))continue
   const at=p=>dealAt(inputs,opts,p,paths[0])
   const pay=(k,d)=>settle(inputs,opts,paths[k],d,k?a.stressExit:a.exit)
   const ref=at(x.spot*(1+a.premium/100))
   if([0,1].every(k=>pay(k,ref).deficit<1e-6))capacity=debt
   let ceiling=1
   while(at(ceiling).ev<337*Math.max(a.exit,a.stressExit)||at(ceiling).initial<1)ceiling*=2
   while(pay(0,at(ceiling)).sponsorExit>=pay(0,at(ceiling)).hurdle)ceiling*=2
   const cuts=[0,ceiling]
   if(x.strike>0&&x.strike<ceiling)cuts.push(x.strike)
   const split=fn=>{
    cuts.sort((a,b)=>a-b)
    for(let t=cuts.length-1;t>0;t--){
     const l=cuts[t-1],h=cuts[t],u=fn(at(l)),v=fn(at(h))
     if(u*v<0)cuts.push(l-(h-l)*u/(v-u))
    }
   }
   split(d=>d.gw);split(d=>d.initial-d.uses*a.minSponsor/100)
   for(let k of [0,1]){
    split(d=>d.ev-337*(k?a.stressExit:a.exit))
    split(d=>pay(k,d).proceeds-pay(k,d).deficit)
    for(let n of [1,2])split(d=>pay(k,d).proceeds-n*(d.initial+d.roll+paths[k].rows.at(-1).addEquity))
   }
   cuts.sort((a,b)=>a-b)
   const surplus=(k,p)=>{
    const d=at(p),r=pay(k,d),capital=d.initial+paths[k].rows.at(-1).addEquity
    return (r.proceeds-r.pool)*capital-(k?a.minMOIC*capital:r.hurdle)*(capital+d.roll)
   }
   const candidates=[...cuts]
   for(let t=1;t<cuts.length;t++){
    const l=cuts[t-1],h=cuts[t]
    if(h-l<1e-9||!at((l+h)/2).valid)continue
    for(let k of [0,1]){
     const c=surplus(k,l),v=surplus(k,h),q=2*(c+v-2*surplus(k,(l+h)/2)),r=v-c-q
     const det=r*r-4*q*c
     if(det<0)continue
     const u=-.5*(r+Math.sign(r||1)*Math.sqrt(det))
     for(const root of [u/q,c/u])if(root>=0&&root<=1)candidates.push(l+root*(h-l))
    }
   }
   for(const p of candidates.sort((a,b)=>b-a)){
    if(p<=(bid?.price||0))break
    const d=at(p),b=pay(0,d),s=pay(1,d)
    if(!d.valid||b.deficit>1e-6||s.deficit>1e-6||b.sponsorExit+1e-7<b.hurdle||s.moic+1e-9<a.minMOIC)continue
    bid={price:p,debt,term:inputs.debt,junior,mezz,sponsor:d.initial,base:b.moic,stress:s.moic}
    break
   }
  }
  summary.push({label,...(local?{}:{capacity}),...bid})
 }
 return summary.sort((a,b)=>(b.price||0)-(a.price||0))
}
if(typeof module!=='undefined')module.exports=optimizeQuarterly

