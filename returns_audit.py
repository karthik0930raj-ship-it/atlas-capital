from rebuild import *
import subprocess,statistics
cases=read('QuarterCases')
results=[]
for c in cases:
 for k in range(2):
  x=N(**c['x']);cl,r,e,g=model(N(**c['a']),x,k)
  lo,hi=0,100
  for i in range(110):
   m=(lo+hi)/2
   if cl[11]*m**x.term+r[-1][29]*m**(x.term+1-x.addYear)<e[3]:lo=m
   else:hi=m
  results.append([c['name'],k,(m-1)*100,e[5],min(v[23] for v in r),min(v[34] for v in r[3:]),max(v[35] for v in r),r[-1][22],cl[5],cl[9],cl[11],cl[12]])
app=json.loads(subprocess.check_output(['node','-e',"""console.log(JSON.stringify(require('./QuarterCases.json').flatMap(({a,x})=>[false,true].map(k=>{let t=require('./integrated').quarterlyCase(a,x,k);return [t.irr,t.paid.total,t.uses,t.initial,t.gw]}))))"""]))
with open('IndependentReturns.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow('Case Stress IRR_pct MOIC MinimumCash MinimumDSCR PeakLeverage EndDebt Purchase Uses Sponsor Goodwill AppIRR_pct MaxError'.split())
 for row,js in zip(results,app,strict=True):
  err=max(abs(l-r) for l,r in zip([row[2],*row[-4:]],js))
  w.writerow(row+[js[0],err]);assert err<1e-6,(row,js)
rows=list(csv.DictReader(open('ThreeWay.csv')))
assert sum(int(r['Quarter & exit metrics']) for r in rows)==18064
assert all(r['Excel policy']==r['Rebuilt policy'] and max(float(i) for i in list(r.values())[-3:])<1e-6 for r in rows)
print(max(float(i) for r in rows for i in list(r.values())[-3:]))
assert all(abs(float(r['Price error']))<1e-6 for r in csv.DictReader(open('IndependentFrontier.csv')))

