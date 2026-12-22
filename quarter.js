function quarterLimit(a){
let highest=null
for(let d=0;d<=Math.min(2000,337*a.leverage);d+=10){
 let ok=d<337*a.leverage
 for(let stress of [true,false]){
 let debt=d,cash=432
 const m=(typeof module==='undefined'?run:require('./model').run)(a,stress,33.07,d)
 for(let row of m.rows.slice(0,5)){
 for(let weight of [444,410,399,421]){
 let share=weight/1674,interest=debt*a.rate/400,scheduled=Math.min(debt,.005*d)
 let available=(row.eb-row.invest-row.wc)*share-Math.max(0,(row.eb-row.da)*share-interest)*a.tax/100
 let paid=Math.min(debt,Math.max(scheduled,available-interest))
 cash+=available-interest-paid
 ok&&=row.eb>0&&debt/row.eb<a.leverage&&cash>=a.reserve&&(!debt||available>a.coverage*(interest+scheduled))
 debt-=paid
 }
 }
 ok&&=m.exit.sale*.98+cash-a.reserve>=debt
 }
 if(ok)highest=d
}
return highest
}
if(typeof module!='undefined')module.exports=quarterLimit

