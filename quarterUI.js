const fullDefaults={...structureDefaults,...integratedDefaults,spot:market.rows.find(r=>r[0]==='TDC')[2]}
let current={...fullDefaults,...JSON.parse(localStorage.quarterly||'{}')}
function applyQ(next){
 try{
 validIntegrated(a,next)
 if(next.term<next.addYear||next.uplift>5000||next.rollover>=100-a.minSponsor)throw Error('Check acquisition and equity assumptions')
 current=next;localStorage.quarterly=JSON.stringify(current);draw()
 }catch(err){alert(err.message);draw()}
}
function quarterlyPanel(){
 const b=quarterlyCase(a,current),s=quarterlyCase(a,current,true),grid=optimizeQuarterly(a,current)
 const header=['Structure','Credit ceiling','Max share','Whole cents','Debt','Senior','Junior','Mezz','Sponsor','Base ×','Stress ×']
 const rows=grid.map(v=>[v.label,v.capacity??'—',v.price?.toFixed(5)??'None',v.price?Math.floor(v.price*100)/100:'—',v.debt,v.term,v.junior,v.mezz,v.sponsor,v.base,v.stress].map(t=>t??'—'))
 const tr=r=>[r.route,r.weight,r.sale,r.proceeds,r.pool,r.sponsorExit,r.moic]
 const test=u=>u.fail.length?u.fail[0]:'Passed'
 let body=overview(b,s,grid)+'<h2>Integrated quarterly case · '+market.date+'</h2><p>Selected mark $'+fmt(current.spot)+' · Offer $'+fmt(current.spot*(1+a.premium/100))+' · '+current.term+' years · No committed funding. Issued shares and awards are dated proxies. Senior principal, pricing and operating assumptions use the main controls. Terms below replace rollover and legacy financing assumptions.</p>'
 body+=table([['Case','Sponsor at close','IRR %','MOIC','Weighted MOIC','Funding / credit','Maturity shortfall'],...[[b,'Base'],[s,'Stress']].map(([v,label])=>[label,v.initial,v.irr,v.exit.moic,v.expected,test(v),v.exit.deficit])])
 body+='<h2>Quarterly bid optimization</h2><p>Each row tests $10m increments. The credit ceiling tests the reference offer without return constraints. The winning bid tests both paths at the capped exit multiple. All senior, 20% second lien, 20% mezzanine, and 15% second lien plus 10% mezzanine are compared. Custom holds selected junior balances fixed.</p>'+table([header,...rows])
 if(grid[0]?.price){
 const fine=optimizeQuarterly(a,current,grid[0])[0]
 if(fine?.price)body+='<p id="fine">Finer test · '+fine.label+' debt in $0.1m steps within $10m of the winning amount supports $'+fmt(Math.floor(fine.price*100)/100)+' per share with $'+fmt(fine.debt)+'m debt. The headline uses $10m increments.</p>'
 }
 body+='<details><summary>Edit acquisition, tax, capital and exit terms</summary>'+Object.keys(fullDefaults).map(k=>'<label>'+k+'<input type=number step=any name="q_'+k+'" value="'+current[k]+'"></label>').join('')+'<p>Enter rates as percentages. Strategic, secondary and IPO weights must total 100%.</p><button onclick="commitTerms()">Apply all terms</button> <button onclick="applyQ({...fullDefaults})">Restore quarterly terms</button><button onclick="applyQ({...current,spot:fullDefaults.spot})">Use refreshed price</button></details>'
 body+='<h2>Consideration and funding</h2>'+table([['USD m','Amount'],...Object.entries(b.paid),...['ev','fees','uses','loan','roll','initial','gw'].map(k=>[k,b[k]])])
 body+='<h2>Exit alternatives</h2>'+table([['Route','Weight %','EV','Equity','Promote','Sponsor','MOIC'],...b.outcomes.map(tr)])
 for(let [label,result] of [['Base',b],['Stress',s]]){
 body+='<details><summary>'+label+' quarterly statements and lender priority</summary>'+table([['Revolver','Term','Second','Mezzanine'],result.exit.lenders])+table([Object.keys(result.rows[0]),...result.rows.map(Object.values)])+'</details>'
 }
 body+='<h2>Price refresh</h2><p>Share counts, trailing data and net debt remain fixed for a like-for-like comparison. Box preferred rights and the Progress Domo acquisition need separate adjustments.</p>'+table(market.rows.map(r=>r.slice(0,9)))+'<h2>Transaction references</h2>'+table(market.transactions.map(r=>r.slice(0,6)))
 return body
}
function activeQuery(){return '?case='+encodeURIComponent(JSON.stringify(a))+'&terms='+encodeURIComponent(JSON.stringify(current))}
function reportLinks(){
 return ['scenario.xlsx','scenario.pptx','brief.html','case.pptx','case.docx','case.pdf','slides.pdf'].map((s,i)=>'<a target="_blank" href="/'+s+activeQuery()+'">'+['Full workbook','Annual summary slides','Annual summary memo','Quarterly deck','Quarterly Word memo','Quarterly PDF memo','Quarterly slide PDF'][i]+'</a>').join(' · ')
}
