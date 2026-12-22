function stressPanel(a,table){
const cases=[['Base',{}],...[-5,-10,-20].map(g=>['Sales '+g+'% pa',{growth:g}]),...[-2,-5,-10].map(g=>['Margin ramp '+g+' pts',{marginGain:g}]),...[1,2,3].map(g=>['Rate +'+g+' pts',{rate:a.rate+g}]),...[1,2,3].map(g=>['Exit −'+g+' turns',{exit:Math.max(0,a.exit-g)}]),['No savings',{marginGain:0}],['AI price pressure',{growth:-3,marginGain:-3}],['Severe combined',{growth:-10,marginGain:-5,rate:a.rate+3,exit:4}]]
const results=cases.map(([label,z])=>{
let b=run({...a,...z}),r=b.rows.slice(0,5),v=b.exit
return [label,v.irr,v.moic,Math.min(...r.map(x=>x.cash)),r.find(x=>x.eb<=0||x.dscr<=a.coverage||x.lev>=a.leverage||x.cash<a.reserve)?.y??'—',Math.max(0,v.net),Math.max(0,1-v.moic)*b.sponsor]
})
let b=run(a),v=b.exit
function threshold(k,l,h,reverse=false){
const pass=x=>run({...a,[k]:x}).exit.moic>=1
if(pass(l)===pass(h))return 'Outside grid'
for(let n=0;n<45;n++){let x=(l+h)/2;if(pass(x)===reverse)l=x;else h=x}
return (l+h)/2
}
return '<h2>Impairment scenarios</h2>'+table([['Shock','IRR %','MOIC','Minimum cash','Breach year','Net equity','Sponsor loss'],...results])+'<h2>Break-even at 1× common recovery</h2>'+table([['Variable','Threshold'],['Required sale multiple',(b.common+v.debt-v.cash+a.reserve)/(.98*v.eb)],['Annual growth %',threshold('growth',-25,30)],['Margin change pts',threshold('marginGain',-15,20)],['Interest rate %',threshold('rate',0,60,true)]])+'<p>One factor at a time. Annual tests omit intra-year troughs. A break-even threshold does not establish compliance with lender limits.</p>'
}
