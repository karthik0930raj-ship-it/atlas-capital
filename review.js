const headings=['Overview','Screen','Business','Financials','Integrated buyout','Returns','Downloads']
const repo='https://github.com/karthik0930raj-ship-it/atlas-capital/blob/main/'
const doc=(n,t)=>'<a href="'+repo+n+'" target="_blank" rel="noopener">'+t+'</a>'
const num=n=>Number.isFinite(n)?fmt(n):'—',price=n=>'$'+num(n),cent=n=>Math.floor(n*100)/100
function chart(rows,water=false){
 const total=rows.reduce((t,r)=>t+r[1],0)
 let t=0,series=rows.map(([k,v])=>{let start=water?t:0;t+=v;return [k,v,start,start+v]})
 if(water)series.push(['Sponsor proceeds',total,0,total])
 let vals=series.flatMap(r=>r.slice(2)),low=Math.min(0,...vals),scale=100/(Math.max(1,...vals)-low)
 return '<div class="plot">'+series.map(([k,v,l,h])=>'<div><span>'+k+'</span><div><i style="margin-left:'+((Math.min(l,h)-low)*scale)+'%;width:'+Math.abs(v)*scale+'%;background:'+(v<0?'#b24b32':l?'#017967':'#264d68')+'"></i></div><b>'+num(v)+'</b></div>').join('')+'</div>'
}
function draw(){
 const x=current,b=quarterlyCase(a,x),s=quarterlyCase(a,x,true),g=optimizeQuarterly(a,x),w=g[0],fine=w?.price?optimizeQuarterly(a,x,w)[0]:null
 const o=x.spot*(1+a.premium/100),bad=b.fail.length||s.fail.length||b.irr<a.hurdle||s.exit.moic<a.minMOIC
 const bid=fine?.price?price(cent(fine.price)):'None',irr=r=>num(r.irr)+'%',moic=r=>num(r.exit.moic)+'×'
 const explain=[...new Set([...b.fail,...s.fail])].slice(0,2)
 if(b.irr<a.hurdle)explain.push('Base IRR below '+a.hurdle+'%')
 if(s.exit.moic<a.minMOIC)explain.push('Downside recovery below '+a.minMOIC+'×')
 flag.textContent=(bad?'REJECT   /   '+explain.join(' · '):'REVIEW   /   Economics pass. Funding and consents remain open.')
 flag.style.color=bad?'#9b3923':'#00695b'
 kpis.innerHTML=[['Offer',price(o)],['Refined bid',bid],['Debt at offer',price(b.loan)+'m'],['Base IRR',irr(b)],['Base MOIC',moic(b)],['Stress MOIC',moic(s)]].map(([k,v])=>'<article>'+k+'<strong>'+v+'</strong></article>').join('')
 document.querySelector('main small').textContent=market.date+'   /   QUARTERLY CASE   /   USD MILLIONS EXCEPT PER SHARE'
 tabs.innerHTML=headings.map((n,i)=>'<button class="'+(i===active?'active':'')+'" onclick="active='+i+';draw()">'+n+'</button>').join('')
 const scenarios=()=>table([['Path','Sponsor at close','Exit EV','Proceeds to sponsor','IRR','MOIC','Credit and funding'],...[[b,'Base'],[s,'Stress'],[quarterlyCase({...a,growth:a.growth+2,marginGain:a.marginGain+1},x),'Upside¹']].map(([r,k])=>[k,r.initial,r.exit.sale,r.exit.sponsorExit,irr(r),moic(r),r.fail[0]||'Pass'])])+'<small>¹ Illustrative upside adds 2 percentage points of growth and 1 point of margin improvement. Credit tests are separate from return hurdles.</small>'
 const summary='<p id="fine">'+(fine?.price?'Refined limit <b style="display:inline">'+bid+'</b> with '+price(fine.debt)+'m of '+fine.label.toLowerCase()+' financing. The $10m grid supports '+price(cent(w.price))+' at '+price(w.debt)+'m. Refinement tests $0.1m steps within $10m of that loan.':'No passing structure on the tested grid.')+'</p>'
 let h=''
 if(active===0){
 h='<div class="thesis"><h2>'+(bad?'The offer fails underwriting':'The case warrants further diligence')+'</h2><p>Cloud ARR rose $67m, yet recurring gross profit fell $11m year over year in Q3. The purchase depends on profitable renewals. '+(b.stopped?'Cash runs out before exit.':('At '+num(b.ev/337)+'× entry and '+num(Math.min(b.ev/337,a.exit))+'× exit EBITDA, enterprise value moves from '+price(b.ev)+'m to '+price(b.exit.sale)+'m. Sponsor proceeds of '+price(b.exit.sponsorExit)+'m compare with '+price(b.exit.hurdle)+'m required.'))+'</p><p>Revisit pricing after validating customer renewals, access to offshore cash and committed debt.</p><button class="jump" onclick="active=2;draw()">Test margin recovery</button> <button onclick="active=5;draw()">Trace sponsor returns</button></div>'+overview(b,s,fine?.price?[fine]:g)+summary+scenarios()+'<p><button onclick="active=5;draw()">What would make this work?</button> <button onclick="active=6;draw()">Committee materials</button></p>'
 }
 if(active===1){
 const scores=research.ScoreReview.slice(1).map(r=>r.map((v,i)=>i>0&&i<4?Number(v):v)).sort((l,r)=>r[1]-l[1])
 h='<h2>Teradata narrowly leads the screen</h2><p>The lead over Paycom is '+num(scores[0][1]-scores[1][1])+' points. Missing retention disclosures score zero. This ranks diligence priorities and cannot establish acquisition feasibility.</p>'+table([research.ScoreReview[0],...scores])+'<h2>December 21 market comparison</h2><p>Frozen shares and debt. Reconcile Box preferred redemption and Progress’s Domo acquisition before relying on multiples.</p>'+table(market.rows.map(r=>r.slice(0,9)))+doc('Ownership.md','Voting power and settlement risks')+'<h2>Precedent transactions</h2>'+table(market.transactions.map(r=>r.slice(0,6)))+doc('PrecedentReview.md','Deal financing and premium definitions')
 }
 if(active===2)h=commercialPanel()
 if(active===3)h=financials(b,s,x,o)
 if(active===4)h=summary+quarterlyPanel()+'<h2>Credit capacity versus bid-maximizing debt · $10m grid</h2>'+chart(g.flatMap(r=>[[r.label+' capacity',r.capacity??0],[r.label+' bid debt',r.debt??0]]))+'<p>Capacity ignores the sponsor return hurdles. A missing result in the table is plotted at zero.</p>'
 if(active===5)h=scenarios()+returnsView(a,x,b,s,o)
 if(active===6){
 h=(location.protocol==='file:'?'<a href="https://karthik0930raj-ship-it.github.io/atlas-capital/">Open online to export</a>':exportPanel())+'<p>Published files use the original quarterly assumptions. For edited figures use the export buttons above.</p>'+Object.entries({'Recommendation.pdf':'One-page decision','Memo.pdf':'Committee memorandum','Memo.docx':'Editable memorandum','Committee.pptx':'Editable slides','Committee.pdf':'Slide PDF','Atlas.xlsx':'Workbook · Terms and QExit'}).map(([f,t])=>'<a class="file" href="current/'+f+'">'+t+'</a>').join('')+'<h2>Evidence and verification</h2>'+[['SOURCE_REGISTER.csv','Sources'],['VALIDATION_REPORT.md','Calculation review'],['OPEN_ISSUES.md','Outstanding diligence'],['FineVerification.csv','Refined debt verification'],['RECRUITER.md','Recruiter walkthrough']].map(r=>doc(...r)).join(' · ')+archive()
 if(location.hostname==='127.0.0.1')h+='<details><summary>Local server tools including historical annual summaries</summary>'+reportLinks()+'</details>'
 }
 view.innerHTML=h;if(active===2)previewMargin()
}
function archive(){return '<details><summary>Historical comparison · fixed defaults only</summary><p>The December 18 annual case used a $33.07 mark, 91.4m shares, 3% rollover and annual debt service. December 21 uses $31.98, 94.3m equivalent shares, no rollover and quarterly repayment. Different pricing and timing change the return. The two $12.64 figures come from different loans.</p>'+table([['Published case','Offer','Base IRR','Bid','Loan at bid','Senior credit test'],['Dec 18 annual','$41.34','1.73%','$12.64',800,'1,060 annual / 1,040 overlay'],['Dec 21 quarterly','$39.98','1.86%','$12.63',820,'990 coarse'],['Dec 21 refined','$39.98','1.86%','$12.64',820.2,'995.8 fine']])+'<p>The workbook retains annual teaching sheets. Use Terms, CloseQ, QBase, QStress and QExit for the quarterly case.</p></details>'}
