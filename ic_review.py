"""Counterfactuals for the frozen case. No application imports."""
from rebuild import model,read,N,csv
c=read('QuarterCases')[0]
a,x=c['a'],c['x']
def run(down=False,**changes):
    p=N(**{k:changes.get(k,v) for k,v in a.items()})
    q=N(**{k:changes.get(k,v) for k,v in x.items()})
    assert changes.keys()<=a.keys()|x.keys()
    return model(p,q,down)
tests=[]
with open('IC_tests.csv','w',newline='') as f:
 w=csv.writer(f)
 w.writerow('Test,Initial equity,Base IRR pct,Base pool,Stress MOIC,Stress low cash,Stress minimum DSCR,Stress peak leverage,Stress end debt'.split(','))
 for label,kw in [('Offer',{}),('No premium',dict(premium=0)),('Flat operations',dict(growth=0,marginGain=0)),('Revenue declines 3pct',dict(growth=-3,marginGain=0)),('Higher capex',dict(capex=7)),('Entry exit parity',dict(exit=11)),('Low exit',dict(exit=6)),('No incentives',dict(pool=0)),('15pct pool',dict(pool=15)),('No awards',dict(rsu=0)),('Higher debt',dict(debt=990)),('Rate shock',dict(rate=12)),('Compound downside',dict(stressGrowth=-8,stressMargin=-5,stressExit=5,accessible=150,rate=12,capex=7)),('Bid',dict(premium=(12.64/31.98-1)*100,debt=820.2)),('Bid limited cash',dict(premium=(12.64/31.98-1)*100,debt=820.2,accessible=150))]:
    close,_,b,_=run(**kw)
    _,r,s,_=run(True,**kw)
    row=[close[11],100*(b[5]**.2-1),b[2],s[5],min(v[23] for v in r),min(v[34] for v in r[3:]),max(v[35] for v in r),r[-1][22]]
    tests.append((label,kw,row))
    w.writerow([label,*[round(v,6) for v in row]])
    if label=='Offer': assert abs(row[1]-1.864849)<1e-6
    if label=='Compound downside': print('Minimum cash before any assumed rescue',row[4])
# Relax only the no-expansion rule, retain 8x/6x, 20% IRR and 1x recovery.
# The two price constraints become linear at fixed loan balances.
best=(0,0)
for i in range(13480):
 d=i/10
 limit=1e9
 for k,m,h in [(False,8,1+(1.2**5-1)/.9),(True,6,1)]:
    _,r,_,_=run(k,debt=d)
    if any(z[23]<150-1e-7 or z[35]>=4 or (t>=3 and z[34]<=1.5) for t,z in enumerate(r)):break
    cash=m*.98*sum(z[1] for z in r[-4:])+r[-1][23]-150-r[-1][22]
    limit=min(limit,(cash/h-96+.98*d)/1.02)
 else:
    if limit>=659 and d<=.7*(limit*1.02+96+.02*d):best=max(best,(limit/94.3,d))
print('Fixed 8x and 6x senior ceiling',best)
assert abs(best[0]-20.6510920272)<1e-6 and best[1]==784.7

# Compare independent results with application outputs only after solving.
import subprocess,json
js='''const c=require('./QuarterCases.json')[0], q=require('./integrated').quarterlyCase
const results=JSON.parse(process.argv[1]).map(changes=>{
 const a={...c.a},x={...c.x}
 for (const [key,val] of Object.entries(changes)) (key in a?a:x)[key]=val
 const b=q(a,x),s=q(a,x,true),r=s.rows
 return [b.initial,b.irr,b.exit.pool,s.exit.moic,Math.min(...r.map(v=>v.liquid)),Math.min(...r.slice(3).map(v=>v.dscr)),Math.max(...r.map(v=>v.lev)),r.at(-1).debt]
})
console.log(JSON.stringify(results))'''
app=json.loads(subprocess.check_output(['node','-e',js,json.dumps([v[1] for v in tests])]))
for (name,_,expected),actual in zip(tests,app,strict=True):
    assert all(abs(x-y)<1e-6 for x,y in zip(expected,actual,strict=True)),(name,expected,actual)
print('120 challenge comparisons passed')
