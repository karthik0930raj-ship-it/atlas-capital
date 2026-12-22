"""Test the sponsor bridge and both sides of each reverse threshold."""
import subprocess,json,csv
from frontier import operate
js="""const d=require('./current/model.json'),f=require('./investment'),q=require('./integrated').quarterlyCase
console.log(JSON.stringify(f(d.a,d.x,d.base,d.stress,q)))"""
v=json.loads(subprocess.check_output(['node','-e',js]))
entry=31.98*1.25*94.3-336
check=(entry+336)*1.02+96-650*.98
gross=check*(1+(1.2**5-1)/.9)
profit,net=operate(650,0,0,False)
needed=(gross-net)/.98
sale=profit*8
expected=(sale*.98+net)*.9+.1*check
outputs=[]
def compare(name,actual,ref):
 assert abs(actual-ref)<1e-6,(name,actual,ref)
 outputs.append([name,actual,ref,'PASS'])
compare('Sponsor equity',v['bridge'][0][1],check)
compare('Operating contribution',sum(i[1] for i in v['bridge'][3:5]),entry*(profit/337-1))
compare('Repricing',v['bridge'][5][1],sale-entry*profit/337)
compare('Sponsor proceeds',sum(i[1] for i in v['bridge']),expected)
compare('Exit EV',v['need'],needed)
compare('Required multiple',v['requiredMultiple'],needed/profit)
compare('Required EBITDA',v['requiredEBITDA'],needed/8)
for key in ['rev','margin']:
 def cash(x):
  e,n=operate(650,0,0,False,**{('growth' if key=='rev' else 'gain'):x})
  return e*8*.98+n
 assert cash(v[key]-.001)<gross<cash(v[key]+.001)
 compare(key+' threshold proceeds',cash(v[key]),gross)
with open('InvestmentChecks.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['Metric','Dashboard','Independent','Result']);w.writerows(outputs)
print('Sponsor bridge and hurdle checks passed')

raw=json.loads(subprocess.check_output(['node','-e',"""const d=require('./current/model.json'),q=require('./integrated').quarterlyCase
console.log(JSON.stringify(Array.from({length:35},(_,i)=>require('./commercial')(d.a,d.x,i*10-170,q))))"""]))
with open('ReportedQuarterly.csv') as f:
 rows=list(csv.reader(f))[1:]
sales=sum(float(row[1]) for row in rows[-4:])
recurring=sum(float(row[2]) for row in rows[-4:])
assert (sales,recurring)==(1674,1489)
assert 700+744+68==1512 and 633+765+92==1490
assert 239-250==-11 and round(100*239/359,1)==66.6 and round(100*250/366,1)==68.3
with open('CommercialChecks.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['Margin bp','Gain pp','Exit EV','MOIC','IRR %','Max difference'])
 for bp,row in zip(range(-170,171,10),raw,strict=True):
  gain=1+bp*recurring/(100*sales)
  profit,net=operate(650,0,0,False,gain=gain)
  equity=profit*8*.98+net
  multiple=(equity-max(0,equity-check)*.1)/check
  irr=(multiple**.2-1)*100
  values=[gain,profit*8,multiple,irr]
  delta=max(abs(row[k]-v) for k,v in zip(['gain','exit','moic','irr'],values))
  assert delta<1e-6 and not row['blocked']
  w.writerow([bp,*values,delta])
print('140 commercial comparisons passed')
