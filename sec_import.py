"""Validate local EDGAR companyfacts and submissions JSON exports without network access."""
from pathlib import Path
from datetime import date
import json,csv,math
issuers={'DBX':1467623,'BOX':1372612,'PRGS':876167,'QLYS':1107843,'TDC':816761,'PAYC':1590955}
def review(t,company,sub):
 if int(company['cik'])!=issuers[t] or int(sub['cik'])!=issuers[t]:raise ValueError('Wrong issuer')
 facts=[];flags=[];seen={};periods=set()
 recent=sub['filings']['recent']
 for i,form in enumerate(recent['form']):
  if form.endswith('/A') or form in ('8-K','SC 13D','SCHEDULE 13D','DEFM14A','DEF 14A','25','S-4','SC TO-T','PREM14A'):
   flags.append([t,'Review filing',form,recent['filingDate'][i],recent['accessionNumber'][i]])
 for namespace,tags in company['facts'].items():
  for tag,series in tags.items():
   for unit,entries in series['units'].items():
    if tag in ('Assets','OperatingIncomeLoss','Revenues','NetIncomeLoss','GrossProfit','Liabilities','RevenueFromContractWithCustomerExcludingAssessedTax') and unit!='USD':
     flags.append([t,'Unexpected units',tag,unit,'Excluded']);continue
    if tag=='EntityCommonStockSharesOutstanding' and unit!='shares':flags.append([t,'Share unit',tag,unit,'Excluded']);continue
    for item in entries:
     if item['end']<'2020-01-01':continue
     dt=date.fromisoformat(item['end']);start=item.get('start','');value=item['val'];accession=item['accn']
     duration=(dt-date.fromisoformat(start)).days+1 if start else 0
     if (start and duration<=0) or not math.isfinite(value) or item['filed']<item['end']:raise ValueError('Invalid dates or amount')
     key=(namespace,tag,unit,start,item['end'])
     if key in seen:
      if seen[key][0]!=value:flags.append([t,'Conflicting fact',tag,item['end'],accession])
      elif seen[key][1]==accession:flags.append([t,'Duplicate',tag,item['end'],accession]);continue
     if 'Split' in tag:flags.append([t,'Split disclosure',tag,item['end'],accession])
     if tag=='EntityCommonStockSharesOutstanding' and value<=0:flags.append([t,'Invalid count',tag,item['end'],accession])
     if tag=='OperatingIncomeLoss' and 78<=duration<=105:periods.add(dt)
     seen[key]=value,accession
     facts.append([t,namespace,tag,value,unit,start,item['end'],duration,item.get('fy'),item.get('fp'),item['filed'],item['form'],accession])
 p=sorted(periods)
 for l,r in zip(p,p[1:]):
  if (r-l).days>205:flags.append([t,'Period gap','OperatingIncomeLoss',l,r])
 if not p:flags.append([t,'Quarter coverage unknown','','',''])
 return facts,flags
if __name__=='__main__':
 root=Path('refresh/sec');root.mkdir(parents=True,exist_ok=True)
 rows=[];issues=[]
 for t in issuers:
  files=[root/(t+'-'+key+'.json') for key in ('facts','filings')]
  if not all(p.is_file() for p in files):
   issues.append([t,'Missing local export','','','']);continue
  data,exceptions=review(t,*[json.loads(p.read_bytes()) for p in files])
  rows.extend(data);issues.extend(exceptions)
 for name,header,items in [('Facts','Ticker Namespace Concept Amount Unit Start End Days FY FP Filed Form Accession',rows),('Flags','Ticker Reason Field Period Detail',issues)]:
  with open(root/(name+'.csv'),'w',newline='',encoding='utf-8') as out:
   w=csv.writer(out);w.writerow(header.split());w.writerows(items)
 print(len(rows),'facts',len(issues),'review items. No changes to frozen inputs.')

