from rebuild import *
cases=read('QuarterCases');excel=read('QuarterExcel')
with open('ThreeWay.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['Case','Path','Excel policy','Rebuilt policy','Quarter & exit metrics','Max Excel delta','Max app delta','Closing delta'])
 for n,c in enumerate(cases):
  for k in range(2):
   close,rows,end,gate=model(N(**c['a']),N(**c['x']),k)
   e=excel[n*2+k];j=c['results'][k]
   def err(z):return max(abs(l-r) for L,R in zip(rows+[end],z['rows']+[z['exit']],strict=True) for l,r in zip(L,R,strict=True))
   er=[err(e),err(j),max(abs(l-r) for l,r in zip(close,e['close'],strict=True))]
   w.writerow([c['name'],k,e['policy'],gate,len(rows)*36+8,*er])
   assert gate==e['policy'] and max(er)<1e-6,(c['name'],k,er,gate,e['policy'])
a=cases[0]['a'];x=cases[0]['x']
with open('IndependentFrontier.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['Structure','Borrowing','Bid','Credit capacity','Price error'])
 for j,m,ref in zip([0,.2,0,.15],[0,0,.2,.1],csv.DictReader(open('FineVerification.csv')),strict=True):
  best=(0,0);cap=0
  for n in range(13480):
   loan=n/10;params=N(**dict(a,debt=loan*(1-j-m),minMOIC=0,hurdle=0))
   opts=N(**dict(x,mezz=m*loan,second=j*loan))
   paths=[model(params,opts,k) for k in [False,True]]
   if any(any(r[23]<150-1e-7 or r[35]>=4 or (i>=3 and r[34]<=1.5) for i,r in enumerate(rows)) or end[-1]>1e-6 for _,rows,end,_ in paths):continue
   cap=loan
   upper=1e6;lower=max(659,(loan/.7-96-.02*loan)/1.02)
   for (_,rows,_,_),multiple,factor in zip(paths,[8,6],[1+(1.2**5-1)/.9,1]):
    unit=sum(r[1] for r in rows[-4:])*.98/factor
    offset=(rows[-1][23]-150-rows[-1][22])/factor-96+.98*loan
    upper=min(upper,(unit*multiple+offset)/1.02)
    slope=1.02-unit/337
    bound=(offset-336*unit/337)/slope
    if slope>0:upper=min(upper,bound)
    else:lower=max(lower,bound)
   if upper>=lower:best=max(best,(upper/94.3,loan))
  diff=best[0]-float(ref['Full Python scan'])
  assert abs(diff)<1e-6,(best,cap,diff)
  print(ref['Structure'],best,cap,diff)
  w.writerow([ref['Structure'],best[1],best[0],cap,diff])
  assert abs(diff)<1e-6 and best[1]==float(ref['Debt']) and cap==float(ref['Full grid capacity'])
