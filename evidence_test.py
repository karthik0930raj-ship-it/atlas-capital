from sec_import import review
import csv, math
def records(name):
 with open(name+'.csv',encoding='utf-8-sig') as f:return list(csv.reader(f))[1:]
deals=records('Transactions')
rows=records('TransactionBridge')
assert len(rows)==11 and [a[0] for a in rows]==[a[0] for a in deals]
for r in rows:
 assert len(r)==22 and r[19].startswith('https://')
 if float(r[3]):assert r[20].startswith('https://')
 for j in range(3):
  if r[12+j]:
   a,b,c=map(float,r[2+3*j:5+3*j])
   assert math.isclose(float(r[12+j])+c,a+b,abs_tol=1e-7)
 if r[15]:assert abs(float(r[13])+float(r[14])-float(r[15]))<1e-7
 for j,k in [(16,12),(17,15)]:
  if r[j]:assert abs(float(r[j])-float(r[11])/float(r[k]))<.000006
item=dict(start='2022-01-01',end='2022-03-31',val=1,filed='2022-05-03',accn='a',form='10-Q')
series=[item,item,dict(item,val=2,accn='b'),dict(item,start='2023-01-01',end='2023-03-31',filed='2023-05-01')]
co=dict(cik=816761,facts={'us-gaap':{'OperatingIncomeLoss':dict(units={'USD':series,'EUR':[item]}),'StockSplit':dict(units={'pure':[item]})}})
sub=dict(cik=816761,filings=dict(recent=dict(form=['10-Q/A'],filingDate=['2022-05-05'],accessionNumber=['b'])))
data,flags=review('TDC',co,sub)
assert len(data)==4 and {v[1] for v in flags}=={'Period gap','Unexpected units','Conflicting fact','Duplicate','Review filing','Split disclosure'}
for t,changes in [('BOX',{}),('TDC',{'val':float('inf')}),('TDC',{'start':'2022-04-01'}),('TDC',{'filed':'2021-01-01'})]:
 old=item.copy();item.update(changes)
 try:review(t,co,sub)
 except ValueError:pass
 else:raise AssertionError(changes)
 item.update(old)
print('11 transaction bridges and synthetic SEC importer controls passed')
