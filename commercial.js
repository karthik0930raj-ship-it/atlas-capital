function marginTest(a,x,move,engine=quarterlyCase){
 const gain=a.marginGain+move/100*1489/1674
 if(gain>50||gain< -30)return null
 const r=engine({...a,marginGain:gain},x)
 return {gain,irr:r.irr,moic:r.exit.moic,exit:r.exit.sale,blocked:r.fail.length>0}
}
if(typeof module!=='undefined')module.exports=marginTest
function commercialPanel(){
 const items=[['Public cloud',633,700],['Subscription',765,744],['Maintenance and upgrades',92,68],['Total ARR',1490,1512]]
 return '<h2>Cloud grew. Recurring profit fell.</h2><p>Only $22m of the $67m cloud increase appeared in total ARR. Customers can move between categories, so the $45m contraction elsewhere cannot be classified as churn.</p><div class="evidence"><section><h3>Contract value · September</h3>'+table([['ARR ($m)','2025','2026','Change'],...items.map(([k,l,r])=>[k,l,r,(r>l?"+":"")+(r-l)])])+'<p>Cloud share rose from 42.5% to 46.3%. Management cites both migration and erosion. Request a customer-level bridge separating new sales, expansion, migration and cancellation.</p></section><section><h3>Recurring gross profit · Q3 ($m)</h3>'+chart([['Q3 2025',250],['Revenue effect',-7*250/366],['Margin effect',239-359*250/366]],true).replace("Sponsor proceeds","Q3 2026")+'<p>Recurring revenue fell from $366m to $359m. At the prior margin this cost $4.78m of profit. Lower margin explains the other $6.22m. Cloud mix and infrastructure timing matter. Standalone cloud margin is undisclosed.</p></section></div><p><a href="https://www.sec.gov/Archives/edgar/data/816761/000162828026071377/tdc-20260930.htm" target="_blank" rel="noopener">Teradata Q3 2026 10-Q · ARR and gross profit tables</a> · ARR measures annualized contract value. Profit uses recognized quarterly revenue.</p><div class="experiment"><h2>Would better cloud economics change the decision?</h2><p>Test a further decline or reversal of the reported 170 bp recurring margin decline. The model holds the trailing recurring sales mix at 88.95% and passes the change through to EBITDA over three years. The stress case stays fixed.</p><label style="width:100%">Recurring margin change in basis points <input type="range" id="basis" min="-170" max="170" step="10" value="170" oninput="previewMargin()"></label><div id="trial" aria-live="polite"></div><button id="applyTrial" onclick="adoptTrial()">Use tested margin in the model</button><p><small>The slider previews an incremental change. Applying it updates the base margin and exports. Reset all inputs to return to published figures.</small></p></div>' +business()
}
function previewMargin(){
 const n=Number(document.querySelector('#basis').value),r=marginTest(a,current,n)
 document.querySelector('#trial').innerHTML=r?table([['Increment','EBITDA gain (pp)','Base IRR','Base MOIC','Exit EV ($m)'],[(n>0?'+':'')+n+' bp',r.gain.toFixed(3),num(r.irr)+'%',num(r.moic)+'×',r.exit]])+'<p>'+(r.blocked?'Funding fails':r.irr<a.hurdle?'Below the '+a.hurdle+'% hurdle':'Base hurdle met. Check stress recovery.')+'</p>':'Outside model bounds'
 document.querySelector('#applyTrial').disabled=!r||!n
}
function adoptTrial(){
 const r=marginTest(a,current,Number(document.querySelector('#basis').value))
 if(!r)return
 const el=fields.querySelector('[name=marginGain]')
 el.value=r.gain;active=0;el.dispatchEvent(new Event('change',{bubbles:true}));window.scrollTo(0,0)
}
