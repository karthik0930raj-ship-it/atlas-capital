import json,math,csv
from pathlib import Path
def read(file):return json.loads(Path(file+'.json').read_text(encoding='utf-8-sig'))
excel=read('QuarterExcel')
cases=read('QuarterCases')
assert len(excel)==2*len(cases)==26
metrics='Sales Profit DA Amort Interest PIK Allowed Carry USNOL ForeignNOL CashTax BookTax NI WC Investment CFADS Required Draw Senior Second Mezz Revolver Debt Cash PPE CurrentAssets Intangibles DTL NewGoodwill AddEquity Assets Liabilities Equity Error DSCR Leverage'.split()
errors=[]
with open('QuarterVerification.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['Case','Path','Period','Metric','JS','Excel','Abs error','Tolerance','Result'])
 for i,e in enumerate(excel):
  c=cases[i//2]
  assert c['name']==e['case']
  b=c['results'][i%2]
  for j,(left,right) in enumerate(zip(b['rows']+[b['exit']],e['rows']+[e['exit']],strict=True)):
   labels=metrics if j<len(b['rows']) else 'Sale Residual Pool Proceeds Rollover Multiple Hurdle Deficit'.split()
   for k,expected,actual in zip(labels,left,right,strict=True):
    diff=abs(expected-actual)
    status='PASS' if diff<1e-6 else 'FAIL'
    w.writerow([e['case'],e['scenario'],j+1 if labels==metrics else 'Exit',k,expected,actual,diff,1e-6,status])
    if status=='FAIL':errors.append([e['case'],e['scenario'],j,k,expected,actual])
print('Differences',len(errors),errors[:4])
assert not errors
for e in excel:
 if e['case'] in ('FineBid','AboveFine','NewBid'):
  assert e['policy']==('Reject' if e['case']=='AboveFine' else 'Review')

