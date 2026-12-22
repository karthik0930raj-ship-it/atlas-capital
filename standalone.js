function standalone(a,{growth=2,margin=337/1674,roic=15,mid=false,awards=2.9,multiple=8}={}){
 if(a.wacc<=a.terminal||roic<=a.terminal||a.wacc<=0||growth<=-100||awards<0)throw Error('Invalid DCF assumptions')
 const at=Date.UTC(2026,11,18),time=y=>(Date.UTC(2026+y,11,31)-at)/31536000000
 const forecast=[],rate=a.wacc/100,g=a.terminal/100
 let pv=0
 for(let y=0;y<=7;y++){
 const fraction=y?1:13/365,sales=1674*(1+growth/100)**y
 const profit=sales*margin,da=sales*96/1674,nopat=(profit-da)*(1-a.tax/100)
 const investment=sales*a.capex/100+(y?.05*(sales-sales/(1+growth/100)):0)
 const fcff=fraction*(nopat+da-investment)
 const date=mid?(time(y)+(y?time(y-1):0))/2:time(y)
 const discounted=fcff/(1+rate)**date
 pv+=discounted;forecast.push({year:2026+y,fraction,sales:sales*fraction,ebitda:profit*fraction,nopat:nopat*fraction,fcff,date,discounted})
 }
 const last=forecast[7],terminal=last.nopat*(1+g)*(1-a.terminal/roic)/(rate-g)
 const factor=(1+rate)**(-time(7)),ev=pv+terminal*factor,equity=ev+336-a.reserve
 return {forecast,ev,equity,basic:equity/91.4,diluted:equity/(91.4+awards),exitMethod:(pv+multiple*last.ebitda*factor+336-a.reserve)/(91.4+awards),share:terminal*factor/ev,turns:terminal/last.ebitda}
}
function reverseDCF(a,key){
 let low=0,high=key==='margin'?1:50
 for(let j=0;j<60;j++){
 let mid=(low+high)/2
 if(standalone(a,{[key]:mid}).diluted<33.07)low=mid;else high=mid
 }
 return key==='margin'?100*low:low
}
if(typeof module!=='undefined')module.exports={standalone,reverseDCF}
