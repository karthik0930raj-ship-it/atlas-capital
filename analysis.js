function analysis(a,table){
const turns=[6,8,10,12],loans=[0,400,650,800,1000],prices=[0,15,25,35],growth=[-5,0,2,5],gain=[-3,0,1,3]
const m=(z={},y=5)=>run({...a,...z}).rows[y-1].irr
const prem=x=>100*((337*x+336)/(91.4*33.07)-1)
let result='<p>Annualized sponsor IRR in percent except where labeled. Rows are the first variable. Columns are the second. Changes apply to the active assumptions. Entry caps apply. Grids show economics before policy filters.</p>'
function grid(title,rows,cols,fn){
result+='<h2>'+title+'</h2>'+table([['Row / column',...cols],...rows.map(x=>[x,...cols.map(y=>fn(x,y))])])
}
grid('Entry multiple / exit multiple',turns,turns,(x,exit)=>m({premium:prem(x),exit}))
grid('Entry multiple / loan in USD m',turns,loans,(x,debt)=>m({premium:prem(x),debt}))
grid('Growth % / margin gain in points',growth,gain,(growth,marginGain)=>m({growth,marginGain}))
grid('Margin gain / exit multiple',gain,turns,(marginGain,exit)=>m({marginGain,exit}))
grid('Interest % / loan in USD m',[7,9,11,13],loans,(rate,debt)=>m({rate,debt}))
grid('Years / exit multiple',[3,4,5],turns,(y,exit)=>m({exit},y))
grid('Margin gain / premium %',gain,prices,(marginGain,premium)=>m({marginGain,premium}))
grid('Churn % / pricing % without new logos',[0,3,6,9],[0,2,4,6],(x,y)=>m({growth:100*((1-x/100)*(1+y/100)-1)}))
grid('Common funding % / premium %',[70,80,90,100],prices,(x,premium)=>{let k=1-x/100;return m({premium,debt:k*(1.02*33.07*91.4*(1+premium/100)+96)/(1-.02*k)})})
grid('Investment % / growth %',[3,5,7,9],growth,(capex,growth)=>m({capex,growth}))
grid('Pool % / exit multiple',[0,5,10,15],turns,(pool,exit)=>m({pool,exit}))
grid('Premium % / exit multiple',prices,turns,(premium,exit)=>m({premium,exit}))
grid('Stress growth % / debt · minimum DSCR cushion in turns',growth,loans.slice(1),(stressGrowth,debt)=>Math.min(...run({...a,stressGrowth,debt},true).rows.slice(0,5).map(r=>r.dscr))-a.coverage)
grid('Stress exit / stress growth % · annual debt ceiling in USD m',[1,2,4,6],growth,(stressExit,stressGrowth)=>solve({...a,stressGrowth,stressExit}).capacity??'None')
return result
}
function attribution(a,table){
const b=run(a),r=b.exit,share=b.sponsor/b.common,entry=b.ev/337
let changes=[['Opening sponsor capital',b.sponsor],['Sales at initial margin',(r.sales-1674)*337/1674*entry],['Margin change',(r.eb-r.sales*337/1674)*entry],['Multiple change',r.sale-r.eb*entry],['Principal reduction',a.debt-r.debt],['Cash change',r.cash-432],['Reserve',-a.reserve],['Entry fees',-b.fees],['Sale fees',-.02*r.sale],['Incentives',-r.incentive],['Limited liability',Math.max(0,-r.net)]]
let values=changes.map(([k,v],i)=>[k,i?v*share:v])
let total=values.reduce((t,v)=>t+v[1],0)
return '<h2>Sponsor proceeds bridge</h2>'+table([['Contribution','USD m'],...values,['Exit sponsor proceeds',total],['Residual',total-r.moic*b.sponsor]])+'<p>Sequential bridge. Growth uses entry margin and multiple. Margin uses ending sales. Repricing uses ending EBITDA. All changes reflect sponsor ownership.</p>'
}
