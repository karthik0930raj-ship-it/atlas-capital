from rebuild import *
from statistics import median
urls=["https://www.sec.gov/Archives/edgar/data/816761/000081676123000015/tdc-20230331.htm","https://www.sec.gov/Archives/edgar/data/816761/000081676123000019/tdc-20230630.htm","https://www.sec.gov/Archives/edgar/data/816761/000081676123000025/tdc-20230930.htm","https://www.sec.gov/Archives/edgar/data/816761/000081676124000098/tdc-20240331.htm","https://www.sec.gov/Archives/edgar/data/816761/000081676124000146/tdc-20240630.htm","https://www.sec.gov/Archives/edgar/data/816761/000081676124000162/tdc-20240930.htm","https://www.sec.gov/Archives/edgar/data/816761/000081676125000108/tdc-20250331.htm","https://www.sec.gov/Archives/edgar/data/816761/000081676125000182/tdc-20250630.htm","https://www.sec.gov/Archives/edgar/data/816761/000162828025049313/tdc-20250930.htm"]
annual='https://www.sec.gov/Archives/edgar/data/816761/000162828026012671/tdc-20251231.htm'
values=[[23,1,-41,41,-18],[99,-1,-30,-64,-27],[78,0,-9,-104,-18],[78,-5,7,-5,-6],[-25,-3,-30,-6,-4],[38,-9,-64,-53,-26],[39,-3,-37,-97,-22],[52,-5,-1,-70,1],[-73,5,-30,39,-29],[-59,13,-54,11,-13],[-75,13,-66,17,-11],[-17,5,-48,22,-21]]
q=[]
with open('WC_Filings.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow('Year Quarter ReceivablesYTD InventoryYTD PayablesYTD DeferredRevenueYTD OtherYTD TotalYTD QuarterCash Source'.split())
 for i,v in enumerate(values):
  y,j=divmod(i,4)
  q.append(sum(v)-(sum(values[i-1]) if j else 0))
  w.writerow([2023+y,j+1,*v,sum(v),q[-1],annual if j==3 else urls[3*y+j]])
v=next(r for r in json.load(open('data/qcash-flow-statement.json')) if r[0]=='Change in Working Capital')
assert q==list(map(int,v[4:16][::-1])),q
med=[median(q[j::4]) for j in range(4)]
assert [sum(med)/4-i for i in med]==[63,24,15,-102]
c=read('QuarterCases')[0]
for cash in [19,150,432]:
 cl,r,e,g=model(N(**c['a']),N(**dict(c['x'],accessible=cash)),True)
 print(cash,min(z[23] for z in r),max(z[21] for z in r),e[5],g)
print(model(N(**c['a']),N(**c['x']),False)[1][3][22])

