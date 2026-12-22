const {run,solve}=require('./model'),{standalone}=require('./standalone'),quarter=require('./quarter')
module.exports=function(a){
 const b=run(a),s=run(a,true),v=standalone(a),limit=quarter(a),o=solve(a).best
 const f=x=>x.toFixed(2)
 const failed=!b.ok||!s.ok||b.exit.irr<a.hurdle||s.exit.moic<a.minMOIC||b.sponsor/b.uses<a.minSponsor/100||a.debt>limit
 return [
 ['Teradata scenario decision',failed?'Reject':'Review','Annual sponsor model','The scenario tests a $'+f(b.price)+' offer against a '+f(a.hurdle)+'% return hurdle and '+f(a.minMOIC)+'x minimum stress recovery. Ownership, replacement facilities and awards require diligence.'],
 ['Consideration and funding','$'+f(b.ev)+'m','Entry enterprise value','Cash uses of $'+f(b.uses)+'m require $'+f(a.debt)+'m senior borrowing, $'+f(b.roll)+'m assumed rollover and $'+f(b.sponsor)+'m of sponsor equity. No acquired cash is used to fund closing.'],
 ['Standalone economics','$'+f(v.diluted),'Per share using proxy dilution','At '+f(a.wacc)+'% WACC and '+f(a.terminal)+'% terminal growth, a 15% terminal ROIC yields $'+f(v.ev)+'m of enterprise value. The basic share case is $'+f(v.basic)+'. Sponsor savings are excluded.'],
 ['Sponsor proceeds',f(b.exit.irr)+'%','Five-year annualized return','The base case compounds sales at '+f(a.growth)+'% annually. Year five EBITDA reaches $'+f(b.exit.eb)+'m. After sale fees, debt, reserves and incentives the sponsor receives $'+f(b.exit.moic*b.sponsor)+'m, equivalent to '+f(b.exit.moic)+'x.'],
 ['Downside protection',f(s.exit.moic)+'x','Stress multiple','At '+f(a.stressGrowth)+'% annual growth and a '+f(a.stressMargin)+' point margin change, year five EBITDA reaches $'+f(s.exit.eb)+'m. The quarterly reference-price debt ceiling is '+(limit===null?'infeasible':'$'+limit+'m')+'.'],
 ['Price discipline',o?'$'+f(o.price):'None','Annual bid ceiling per share',o?'The best annual grid case uses $'+o.debt+'m of debt. It must separately pass seasonal liquidity and diligence tests. The 18 December close was $33.07. No offer is authorized.':'No tested financing mix meets both annual return constraints and credit tests. Do not authorize a bid.']
 ]
}
