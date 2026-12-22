from datetime import date
from statistics import median
import csv,json,subprocess
def evaluate(a):
 # Explicit cash flows from the filed unlevered operating base
 start=date(2026,12,18)
 pv=0
 for i in range(8):
  years=(date(2026+i,12,31)-start).days/365
  df=(1+a['wacc']*.01)**(-years)
  scale=1.02**i
  earnings=241*scale*(1-a['tax']/100)
  wc=1674*.001*1.02**(i-1) if i else 0
  pv+=df*((earnings+96*scale-1674*scale*a['capex']/100)*(1 if i else 13/365)-wc)
 terminal=earnings*(1+a['terminal']/100)*(15-a['terminal'])/15*100/(a['wacc']-a['terminal'])*df
 beta=median([float(next(v[1] for v in json.load(open('data/'+r[0]+'statistics.json')) if v[0]=='Beta (5Y)'))/(1+(1-a['tax']/100)*float(r[15])/float(r[13])) for r in list(csv.reader(open('screen.csv')))[1:] if r[0]!='TDC'])
 wacc=.8*(4.9+5*beta*(1+.25*(1-a['tax']/100)))+.2*a['rate']*(1-a['tax']/100)
 return [(pv+terminal+336-a['reserve'])/94.3,terminal/(pv+terminal),(pv+337*scale*8*df+336-a['reserve'])/94.3,wacc]
def verify():
 cases=json.load(open('Cases.json'))
 excel=json.load(open('ExcelAudit.json',encoding='utf-8-sig'))
 node=json.loads(subprocess.check_output(['node','-e',"""const f=require('./standalone').standalone;console.log(JSON.stringify(require('./Cases.json').map(({a})=>{let d=f(a);return [d.diluted,d.share,d.exitMethod]})))"""]))
 with open('ValuationChecks.csv','w',newline='') as file:
  w=csv.writer(file);w.writerow(['Scenario','Measure','Expected','Engine','Actual','Difference','Tolerance','Status'])
  for inp,result,js in zip(cases,excel,node,strict=True):
   expected=evaluate(inp['a'])
   for engine,vals in [('Excel',result['standalone']),('JS',js)]:
    for label,e,v in zip(['Standalone','Terminal share','Exit method','WACC'],expected,vals):
     assert abs(e-v)<1e-6,(label,e,v)
     w.writerow([inp['name'],label,e,engine,v,v-e,1e-6,'PASS'])
 print('Standalone valuation checks passed')
if __name__=='__main__':verify()
