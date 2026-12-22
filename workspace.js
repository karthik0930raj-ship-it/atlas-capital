let opts={...structureDefaults,...JSON.parse(localStorage.financing||'{}')}
function changeOptions(e){
 const next={...opts,[e.name]:e.valueAsNumber}
 try{structure(a,next);opts=next;localStorage.financing=JSON.stringify(opts)}
 catch{alert('Check amounts. Acquisition year must be 0–5, borrowing cannot exceed cost and rollover must leave positive sponsor cash.')}
 draw()
}
function financing(){
 try{
 const comb=structure(a,opts),comparison=[['Case','Sponsor','Cash interest + fees','MOIC','IRR %','Lender recovery','First failure']]
 for(let [label,d,opt,stress] of [['All equity',0,{revolver:0}],['Conservative',350,{}],['Reference',a.debt,{}],['Aggressive',1050,{}],['Selected without add-on',a.debt,{...opts,addYear:0}],['Selected',a.debt,opts],['Selected stress',a.debt,opts,true]]){
 let r=structure({...a,debt:d},opt,stress)
 comparison.push([label,r.sponsor,r.costs,r.moic,r.irr,r.recovery,r.breaches[0]||'—'])
 }
 return '<h2>Quarterly financing alternatives</h2><p>Separate from annual bid underwriting. Opening senior debt comes from the main assumptions. SOFR is the December 17 observation. All spreads, facilities and add-on economics are hypothetical. Unavailable cash receives no recovery credit.</p>'+table(comparison)+'<h2>Capital structure and optional acquisition</h2><p>Set addYear to 1–5 to acquire an illustrative business at the start of that year. Zero disables it. Dollars in millions and rates in points. New sponsor cash earns pro rata participation. The ratchet applies above 2×. Goodwill estimate $'+fmt(comb.goodwill)+'m.</p>'+Object.entries(opts).map(([k,v])=>'<label>'+k+'<input type=number step=any onchange="changeOptions(this)" name="'+k+'" value="'+v+'"></label>').join('')+'<button onclick="opts={...structureDefaults};localStorage.removeItem(\'financing\');draw()">Reset structure</button><h2>Quarterly waterfall</h2>'+table([Object.keys(comb.log[0]),...comb.log.map(Object.values)])
 }catch{return '<p>Selected terms are infeasible.</p><button onclick="opts={...structureDefaults};localStorage.removeItem(\'financing\');draw()">Reset structure</button>'}
}
function pages(b,s,o){
 if(active===9)return financing()
 if(active===10)return '<h2>Reported financials</h2><p>Filed USD millions. Closing cash includes restricted cash. The History tab retains standardized vendor figures.</p>'+table(research.Filed)+'<h2>Quarterly reported bridge</h2>'+table(research.ReportedQuarterly)+'<h2>Quarterly vendor comparison</h2>'+table(research.QuarterHistory)+'<h2>Trailing bridge</h2>'+table(research.primary)
 if(active===11)return valuationPanel(a)+'<h2>Valuation evidence</h2><p>Qatalyst transaction analysis in the 2024 Smartsheet merger proxy. Forward multiples include acquisition pricing and different growth expectations. They are unsuitable as a direct exit assumption.</p>'+table(research.Precedents)+'<h2>DCF per share</h2>'+table([['WACC / perpetual growth',0,1,2],...[9,10,11,12,13].map(wacc=>[wacc,...[0,1,2].map(terminal=>standalone({...a,wacc,terminal}).diluted)])])
 if(active===12)return '<h2>Underwriting risks</h2>'+table(research.Risks)
 if(active===13)return '<h2>Sources</h2>'+table(research.SOURCE_REGISTER)
 if(active===14)return '<h2>Model diagnostics</h2>'+table([['Test','Result'],['Closing gap',b.sponsor+b.roll+a.debt-b.uses],['Largest balance difference',Math.max(...b.rows.concat(s.rows).map(r=>Math.abs(r.check)))],['Terminal share %',b.terminalShare*100],['Downside loan at sale',s.exit.debt],['Sponsor equity %',100*b.sponsor/b.uses],['Annual bid loan',o.best?.debt??'None'],['Quarterly capacity',quarterLimit(a)]])+'<h2>Assumption changes</h2>'+table([['Time','Input','From','To'],...JSON.parse(localStorage.trail||'[]').reverse()])
}
function recordChange(next){
 let log=JSON.parse(localStorage.trail||'[]')
 for(let k in defaults)if(next[k]!==a[k])log.push([new Date().toISOString(),k,a[k],next[k]])
 localStorage.trail=JSON.stringify(log.slice(-500))
}

function valuationPanel(a){
 const d=standalone(a)
 return '<h2>Standalone without sponsor savings</h2><p>2% sales growth, 15% terminal ROIC, 13-day stub and 2.9m incremental shares as a dilution sensitivity. Quarterly weighted awards are not closing consideration.</p>'+table([['Metric','Result'],['Enterprise value',d.ev],['Basic USD',d.basic],['Dilution proxy USD',d.diluted],['Terminal %',100*d.share],['Implied turns',d.turns],['Midyear USD',standalone(a,{mid:true}).diluted],['8× alternative USD',d.exitMethod],['Implied annual growth %',reverseDCF(a,'growth')],['Implied EBITDA margin %',reverseDCF(a,'margin')]])+table([Object.keys(d.forecast[0]),...d.forecast.map(Object.values)])
}

