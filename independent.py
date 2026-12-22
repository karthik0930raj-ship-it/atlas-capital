"""No app imports or cached workbook values. Compare a fresh Excel COM capture and Node results."""
import csv,json,math
from types import SimpleNamespace
from pathlib import Path
from zipfile import ZipFile
from hashlib import sha256
def read(name):return json.loads(Path(name+'.json').read_text(encoding='utf-8-sig'))
rows=[]
def compare(label,expected,actual,engine):
 assert isinstance(actual,(float,int)),(name,label,actual)
 delta=abs(expected-actual)
 rows.append([name,engine,label,expected,actual,delta,1e-6,'PASS' if delta<=1e-6 else 'FAIL'])
def operating(stress,d):
 g=1+(a.stressGrowth if stress else a.growth)/100
 cash=432
 principal=d
 schedule=[]
 passed=d<337*a.leverage
 for t in range(1,8):
  vol=g**t
  sales=1674*vol
  profit=337*vol+sales*(a.stressMargin if stress else a.marginGain*min(t,3)/3)/100-(12 if t==1 and not stress else 0)
  expense=94*vol
  coupon=principal*a.rate/100
  taxable=profit-expense-coupon
  ct=max(taxable,0)*a.tax/100
  ni=taxable-45-ct
  spend=sales*a.capex/100+83.7*(vol-g**(t-1))
  flow=profit-coupon-ct-spend
  amort=min(principal,d/50)
  repayment=amort+min(principal-amort,max(0,flow-amort))
  cash+=flow-repayment
  service=amort+coupon
  if t<=5:
   passed &= cash>=a.reserve and profit>0 and principal<a.leverage*profit and (not service or flow+coupon>a.coverage*service)
  principal-=repayment
  unlevered=profit-spend-(profit-expense)*a.tax/100
  schedule.append([sales,profit,coupon,ni,flow,repayment,principal,cash,0,unlevered])
 return passed,schedule
def exit_value(row,price,turns):
 return max(0,min((price-336)/337,turns)*row[1]*.98+row[7]-row[6]-a.reserve)
def returns(row,p,x):
 initial=96+1.02*p-.98*a.debt
 residual=exit_value(row,p,x)
 promote=max(residual-initial,0)*a.pool/100
 ratio=(residual-promote)/initial
 return 100*(ratio**.2-1),ratio,promote
def optimize():
 # Intersect the two straight-line constraints for each scenario over all equity prices.
 winner=(0,0)
 capacity=-1
 for d in range(0,2001,10):
  if d>=a.leverage*337:break
  stress,s=operating(True,d)
  base,b=operating(False,d)
  if not(stress and base):continue
  capacity=d
  lower=666
  upper=math.inf
  common=96-.98*d
  lines=[(1.02*(1-a.minSponsor/100)-a.roll/100,common-(96+.02*d)*a.minSponsor/100)]
  for sc,turns,required in [(s,a.stressExit,a.minMOIC),(b,a.exit,(1+a.hurdle/100)**5)]:
   mult=required+max(0,required-1)*a.pool/(100-a.pool)
   sales=.98*sc[4][1]
   net=sc[4][7]-sc[4][6]-a.reserve-mult*common
   lines.extend([(-1.02*mult,net+sales*turns),(sales/337-1.02*mult,net-sales*336/337)])
  for slope,intercept in lines:
   if slope<0: upper=min(upper,-intercept/slope)
   elif slope>0:lower=max(lower,-intercept/slope)
   elif intercept<0:upper=-1
  if upper>=lower and upper/91.4>winner[0]:winner=(upper/91.4,d)
 return [*winner,capacity]
def check_history():
 hist=list(csv.reader(open('history.csv')))
 prior=533
 for j,r in enumerate(list(csv.reader(open('Filed.csv')))[1:],1):
  year,sales,gp,op,ni,da,cfo,cfi,cff,fx,start,end,restricted,assets,liab,equity=map(int,r[:-1])
  assert start==prior and end==start+cfo+cfi+cff+fx and assets==liab+equity
  assert [sales,ni,cfo,assets,liab,equity]==[float(hist[j][k]) for k in (1,4,5,9,10,11)]
  prior=end
check_history()
cases=read('Cases')
capture=read('ExcelAudit')
assert len(cases)==len(capture)>=21
for case,excel in zip(cases,capture):
 name=case['name']
 assert excel['name']==name and not excel['errors'],(name,excel['errors'])
 a=SimpleNamespace(**case['a'])
 b=operating(False,a.debt)[1];s=operating(True,a.debt)[1]
 p=3022.598*(1+a.premium/100)
 sponsor=96+p*(1.02-a.roll/100)-.98*a.debt
 irr,moic,carry=returns(b[4],p,a.exit)
 pv=sum(r[-1]/(1+a.wacc/100)**t for t,r in enumerate(b,1))
 tv=b[-1][-1]*(100+a.terminal)/(a.wacc-a.terminal)/(1+a.wacc/100)**7
 figures=[irr,moic,returns(s[4],p,a.stressExit)[1],(pv+tv+336-a.reserve)/91.4,*optimize(),sponsor,p-666,sponsor*moic,carry,0]
 labels='IRR MOIC Recovery DCF Bid OptimalDebt AnnualDebt Sponsor Goodwill Proceeds Pool Bridge'.split()
 for key,schedule in [('Base',b),('Stress',s)]:
  for year,vals in enumerate(schedule,1):
   figures.extend(vals)
   labels.extend(f'{key}.{year}.{v}' for v in 'Sales EBITDA Interest NI Flow Paid Debt Cash Balance FCFF'.split())
 for engine,data in [('Excel',excel),('App',case)]:
  assert len(figures)==len(data['figures'])
  for k,e,v in zip(labels,figures,data['figures']):compare(k,e,v,engine)
 for i,value in enumerate(excel['grid']):
  premium=[-60,-40,0,15,25,35][i//5];turns=4+i%5*2
  price=3022.598*(1+premium/100)
  if 96+price*(1.02-a.roll/100)-.98*a.debt<=0:
   assert value=='No equity';continue
  compare(f'Grid.{premium}.{turns}',returns(b[4],price,turns)[0],value,'Excel')
with open('Verification.csv','w',newline='') as f:
 writer=csv.writer(f);writer.writerow('Case Engine Test Expected Actual AbsoluteError Tolerance Status'.split());writer.writerows(rows)
failed=[r for r in rows if r[-1]=='FAIL']
print(len(rows),'checks',len(failed),'failures',failed[:3])
if failed:raise SystemExit(1)
print('Maximum error',max(r[5] for r in rows))
print('Workbook SHA256',sha256(Path('Atlas.xlsx').read_bytes()).hexdigest())
