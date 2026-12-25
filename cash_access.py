"""Stress the proposed transaction with progressively larger usable cash balances."""
from rebuild import model, read, N, csv
c=read("QuarterCases")[0]
a=N(**c["a"])
def stress(amount):
    _,rows,end,_=model(a,N(**dict(c["x"],accessible=amount)),True)
    return [amount,amount-19,max(0,a.reserve-amount),min(r[23] for r in rows),max(r[21] for r in rows),end[5]]
with open('CashAccess.csv','w',newline='') as out:
    w=csv.writer(out)
    w.writerow(['Accessible','Foreign needed','Opening shortfall','Quarterly low','Peak draw','Stress MOIC'])
    for v in (19,150,200,300,432):
        r=stress(v)
        print(r)
        w.writerow(r)
assert stress(19)[3]<82 and stress(150)[3]>=150 and stress(432)[4]==0
assert all(stress(i)[2]>0 for i in range(19,150))
