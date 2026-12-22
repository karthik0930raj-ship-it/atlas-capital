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
