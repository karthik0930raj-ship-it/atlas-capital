from pathlib import Path
import json,csv,hashlib
data=json.loads(Path('current/model.json').read_text())
with open('QuarterlyAssumptions.csv','w',newline='') as f:
 w=csv.writer(f);w.writerow(['Terms cell','Control','Value','Unit','Basis'])
 for i,(k,v) in enumerate(data['x'].items(),2):
  unit='percentage points'
  if k in 'spot strike'.split():unit='USD per share'
  if k in 'life term addYear'.split():unit='years'
  if k in 'rsu options performance shares'.split():unit='million shares'
  if k in 'second mezz revolver accessible targetPrice targetSales targetEBITDA addDebt incrementalSales savings integration netAssets stepUp uplift usLoss foreignLoss'.split():unit='USD millions'
  if k in 'strategic secondary ipo'.split():unit='multiple'
  basis={'spot':'data/2026-12-21/Market.csv TDC','shares':'October 23 approximate shares from September 10-Q','rsu':'Dilution proxy pending award register','accessible':'Assumes all cash accessible','benchmark':'Reference rate assumption'}.get(k,'Illustrative underwriting assumption')
  w.writerow(['B'+str(i),k,v,unit,basis])
files=['Verification.csv','ValuationChecks.csv','AxisVerification.csv','QuarterVerification.csv','GridVerification.csv']
for p,count in zip(files,[7014,147,228,18064,4]):
 rows=list(csv.reader(open(p)))[1:]
 assert len(rows)==count and all('FAIL' not in r for r in rows),p
assert all(r[-1]=='PASS' for r in rows)
for grid,ref in zip(data['grid'],rows,strict=True):
 assert grid['label']==ref[0] and abs(grid['price']-float(ref[1]))<1e-7 and grid['debt']==float(ref[4]) and grid['capacity']==float(ref[5])
assert abs(data['base']['initial']-((91.4+2.9)*31.98*1.25*1.02+96-650*.98))<1e-7
assert data['decision']=='Reject' and 12.63<data['grid'][0]['price']<12.64
paths=[Path(p) for p in files+['IC_tests.csv','ThreeWay.csv','CashAccess.csv','WC_Filings.csv','IndependentFrontier.csv','IndependentReturns.csv','Atlas.xlsx','FineVerification.csv','TransactionBridge.csv','QuarterlyAssumptions.csv']]+sorted(Path('current').glob('*'))
Path('SHA256SUMS.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.as_posix()+'\n' for p in paths if p.is_file() and not p.name.startswith('~')))
print('Release checks passed')
