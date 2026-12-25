"""Stand-alone quarterly rebuild. Reads case inputs only until comparison."""
import csv,json,math
from types import SimpleNamespace as N
from pathlib import Path
def read(f):return json.loads(Path(f+'.json').read_text(encoding='utf-8-sig'))
def model(a,x,down):
 price=x.spot*(100+a.premium)/100
 stock=x.shares*price
 eq=stock+price*(x.rsu+x.performance*x.earned*.01)+max(price-x.strike,0)*x.options
 debt=[0,a.debt,x.second,x.mezz]
 loan=sum(debt);fees=.01*(x.debtFee*loan+x.fee*eq)
 roll=stock*x.rollover*.01;uses=eq+96+fees;own=uses-roll-loan
 gw=eq-209-x.uplift*(1-a.tax*.01)
 close=[price,stock,price*x.rsu,price*x.performance*x.earned*.01,max(price-x.strike,0)*x.options,eq,eq-336,loan,fees,uses,roll,own,gw,0]
 cash=x.accessible;carry=0;loss=[x.usLoss,x.foreignLoss]
 fixed=183;work=299;intang=x.uplift;acqgw=extra=0
 equity=own+roll-eq*x.fee*.01
 fee=loan*x.debtFee*.01
 growth=(a.stressGrowth if down else a.growth)/100
 blocked=own<=0 or own<uses*a.minSponsor*.01 or gw<0 or loan>=337*a.leverage or cash<a.reserve
 rows=[];ds=[];free=[]
 for t in range(4*x.term):
  year=t//4+1;j=t%4;scale=(1+growth)**year
  base=[444,410,399,421][j]
  ramp=min(1,(year-x.addYear+1)/2) if x.addYear and year>=x.addYear else 0
  start=bool(ramp and j==0 and year==x.addYear)
  if start:
   extra=x.targetPrice-x.addDebt;debt[1]+=x.addDebt
   work+=x.netAssets;intang+=x.stepUp
   acqgw=extra+x.addDebt-x.netAssets-x.stepUp*(1-a.tax/100)
  added=x.targetSales+ramp*x.incrementalSales if ramp else 0
  delta=x.targetEBITDA+ramp*(x.savings+x.incrementalMargin*x.incrementalSales/100) if ramp else 0
  sales=base*scale+added/4
  annual=scale*(337+16.74*(a.stressMargin if down else a.marginGain*min(year/3,1)))-12*(year==1 and not down)
  op=annual*base/1674+delta/4-start*x.integration
  da=base*scale*96/1674+added*.0075;cap=sales*a.capex*.01
  amort=(x.uplift+(x.stepUp if ramp else 0))/(4*x.life)
  wc=base*.05*growth*(1+growth)**(year-1)+[63,24,15,-102][j]*scale*x.seasonality*.01
  lev=sum(debt)/(annual+delta)
  cost=sum(p*r for p,r in zip(debt,[x.benchmark+x.spread,a.rate,x.secondRate,x.mezzCash]))/400+(x.revolver-debt[0])*x.unusedFee/400
  pik=debt[3]*x.pik/400;debt[3]+=pik
  carry+=cost+pik;ded=min(carry,max(0,op*x.interestCap*x.domestic*.0001));carry-=ded
  tax=0
  for k,share,rate in [(0,x.domestic,x.usTax),(1,100-x.domestic,x.foreignTax)]:
   income=(op-da)*share/100-(ded if k==0 else 0)
   used=min(loss[k],max(income,0)*x.nolCap/100)
   loss[k]-=min(0,income)+used;tax+=max(income-used,0)*rate/100
  cf=op-wc-cap-tax
  principal=min(debt[1],(a.debt+(x.addDebt if ramp else 0))*x.amort/400)
  debt[1]-=principal;ds.append(cost+principal);free.append(cf)
  cash+=cf-ds[-1]
  draw=min(max(0,a.reserve-cash),x.revolver-debt[0]);debt[0]+=draw;cash+=draw
  avail=max(0,min(cash-a.reserve,cf-ds[-1]))
  for k in range(4):
   pay=min(avail,debt[k]);debt[k]-=pay;cash-=pay;avail-=pay
  outstanding=sum(debt)
  newfee=min(loan,sum(debt[1:]))*x.debtFee/100*(4*x.term-t-1)/(4*x.term)
  book=tax-amort*a.tax*.01;net=op-da-amort-cost-pik-book-fee+newfee;fee=newfee
  fixed+=cap-da;work+=wc;intang-=amort;equity+=net
  assets=432-x.accessible+cash+fixed+work+intang+acqgw+285+gw
  dtl=intang*a.tax/100;liab=894+outstanding+dtl-fee
  ratio=sum(free[-4:])/sum(ds[-4:]) if sum(ds[-4:]) else 999
  blocked|=cash<a.reserve-1e-7 or lev>=a.leverage or (t>=3 and ratio<=a.coverage)
  rows.append([sales,op,da,amort,cost,pik,ded,carry,*loss,tax,book,net,wc,cap,cf,principal,draw,*debt[1:],debt[0],outstanding,cash,fixed,work,intang,dtl,acqgw,extra,assets,liab,equity+extra,0,ratio,lev])
 sale=sum(r[1] for r in rows[-4:])*min((eq-336)/337,a.stressExit if down else a.exit)
 residual=max(0,sale*(1-x.exitFee/100)+cash-a.reserve)-outstanding
 common=max(0,residual);basis=own+extra+roll
 bonus=(max(0,common-basis)*a.pool+max(0,common-2*basis)*x.ratchet)*x.vesting*.0001
 holder=(common-bonus)*roll/basis;investor=common-bonus-holder
 hurdle=own*(1+a.hurdle/100)**x.term+extra*(1+a.hurdle/100)**(x.term+1-x.addYear)
 moic=investor/(own+extra)
 blocked|=residual< -1e-6 or (moic<a.minMOIC if down else investor<hurdle)
 return close,rows,[sale,common,bonus,investor,holder,moic,hurdle,max(0,-residual)],'Reject' if blocked else 'Review'

