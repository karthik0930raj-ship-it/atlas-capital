const {defaults,run,solve}=require('./model'),fs=require('fs')
let tests={Default:{},Base:{},Upside:{growth:5,marginGain:2,exit:9},Downside:{growth:-5,marginGain:-3,exit:6},Severe:{growth:-10,marginGain:-5,exit:4,rate:12},Rate:{rate:12},Growth:{growth:-1},Capex:{capex:8},Price:{premium:10},Multiple:{exit:6},Loan:{debt:800},Equity:{minSponsor:50},Pool:{pool:20},Execution:{marginGain:0},Unlevered:{debt:0},Impossible:{hurdle:90},Maturity:{debt:1200,stressGrowth:-20,stressExit:1},ZeroRoll:{roll:0},QuarterFail:{debt:1060},Nonmonotonic:{stressGrowth:6,stressMargin:1,minMOIC:1.2},Bid:{debt:800,premium:100*(12.64/33.07-1)}}
let results=[]
for(let [name,changes] of Object.entries(tests)){
 let a={...defaults,...changes},b=run(a),s=run(a,true),o=solve(a)
 let figures=[b.exit.irr,b.exit.moic,s.exit.moic,b.dcf,o.best?.price||0,o.best?.debt||0,o.capacity??-1,b.sponsor,b.goodwill,b.exit.net>0?b.sponsor*b.exit.moic:0,b.exit.incentive,0]
 for(let m of [b,s])for(let r of m.rows){
 if(Math.abs(r.check)>1e-7)throw Error(name)
 figures.push(r.sales,r.eb,r.interest,r.ni,r.cf,r.paid,r.debt,r.cash,r.check,r.fcf)
 }
 results.push({name,a,figures})
}
fs.writeFileSync('Cases.json',JSON.stringify(results,null,1))
