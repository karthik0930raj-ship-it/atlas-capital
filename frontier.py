"""Independent default grid. Calculate feasible sponsor capital from exit proceeds.
Use a monotone cent search analytically bounded by the return slopes for this dataset only."""
import csv,json,math,statistics
from pathlib import Path
data=next(x[1:] for x in json.load(open('data/qcash-flow-statement.json')) if x[0]=='Change in Working Capital')
med=[statistics.median(int(x) for x in data[i:i+12:4]) for i in (6,5,4,3)]
season=[sum(med)/4-m for m in med]
assert season==[63,24,15,-102]
def operate(d,j,m,stress,growth=2,gain=1):
 balances=[d*(1-j-m),d*j,d*m]
 cash=432
 principal=balances[0]
 carry=0
 g=.95 if stress else 1+growth/100
 service=[];operating=[]
 for t in range(1,6):
  volume=g**t
  profit=337*volume+1674*volume*(-.03 if stress else gain*min(t,3)/300)-(12 if t==1 and not stress else 0)
  for weight,shift in zip([444,410,399,421],season):
   if sum(balances)>=profit*4:return
   coupon=(balances[0]*.09+balances[1]*.12+balances[2]*.06+.5)/4
   acc=balances[2]*.015
   balances[2]+=acc
   earnings=profit*weight/1674
   deductible=min(earnings*.18,carry+coupon+acc)
   carry=carry+coupon+acc-deductible
   tax=(earnings-96*volume*weight/1674-deductible)*.25
   op=earnings-tax-.05*weight*volume-shift*volume-.05*weight*(volume-volume/g)
   required=min(principal*.005,balances[0])
   service.append(coupon+required);operating.append(op)
   if len(service)>=4 and sum(operating[-4:])<=1.5*sum(service[-4:]):return
   cash+=op-coupon-required
   balances[0]-=required
   if cash<150:raise ArithmeticError('RCF needed outside default search')
   surplus=min(cash-150,max(0,op-coupon-required))
   for k in range(3):
    paid=min(surplus,balances[k])
    balances[k]-=paid;surplus-=paid;cash-=paid
 return profit,cash-150-sum(balances)
def search(j,m,tenths=False):
 top=(-1,0);capacity=0
 for units in range(0,13500,1 if tenths else 100):
  debt=units/10
  if debt>=337*4:continue
  b=operate(debt,j,m,False);s=operate(debt,j,m,True)
  if not b or not s:continue
  def values(p):
   entry=(p*94.3-336)/337
   return [min(turns,entry)*.98*eb+net for turns,(eb,net) in [(8,b),(6,s)]]
  if min(values(31.98*1.25))>=0:capacity=debt
  def passes(p):
   cost=p*94.3*1.02+96+.02*debt
   if p*94.3<659 or cost*.7<debt:return False
   base,stress=values(p)
   return min(base/(1+(1.2**5-1)/.9),stress)>=cost-debt
  low=max(659,(debt/.7-96-.02*debt)/1.02)/94.3+1e-8
  if not passes(low):continue
  high=100
  for _ in range(60):
   mid=(low+high)/2
   if passes(mid):low=mid
   else:high=mid
  top=max(top,(low,debt))
 return (*top,capacity)
front=json.load(open('Frontier.json'))
with open('GridVerification.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['Structure','Python price','App price','Error','Debt','Capacity','Status'])
 for name,j,m in [('Senior',0,0),('Second lien',.2,0),('Mezzanine',0,.2),('Mixed',.15,.1)]:
  p,d,c=search(j,m)
  actual=next(x for x in front if x['label']==name)
  print(name,p,d,c)
  assert abs(actual['price']-p)<1e-6 and actual['debt']==d and actual['capacity']==c
  w.writerow([name,p,actual['price'],p-actual['price'],d,c,'PASS'])
fine=json.load(open("Fine.json"))
with open("FineVerification.csv","w",newline="") as f:
 w=csv.writer(f);w.writerow(["Structure","Full Python scan","Local JS price","Debt","Full grid capacity","Status"])
 for row,(j,m) in zip(fine,[(0,0),(.2,0),(0,.2),(.15,.1)],strict=True):
  p,d,c=search(j,m,True)
  assert abs(row["price"]-p)<1e-7 and row["debt"]==d
  w.writerow([row["label"],p,row["price"],d,c,"PASS"])
