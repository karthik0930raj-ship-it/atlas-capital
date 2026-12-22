"""Portable edition. No COM or internal authoring packages required.
Rehydrate the published OOXML formula template with a new primary control vector.
"""
from pathlib import Path
import sys,json,subprocess,zipfile,re,os
os.chdir(Path(__file__).resolve().parent)
def run(*args):subprocess.run(args,check=True)
def template(data):
 with zipfile.ZipFile('Atlas.xlsx') as z,zipfile.ZipFile('current/Atlas.xlsx','w',zipfile.ZIP_DEFLATED) as dest:
  for path in z.namelist():
   blob=z.read(path)
   if re.fullmatch(r'xl/worksheets/sheet\d+.xml',path):
    xml=blob.decode()
    values={'xl/worksheets/sheet1.xml':data['a'],'xl/worksheets/sheet21.xml':data['x']}.get(path,{})
    for i,(key,val) in enumerate(values.items(),2):
     pattern=r'(<x:c [^>]*r="B'+str(i)+r'"[^>]*><x:v>)[^<]+'
     xml,n=re.subn(pattern,lambda mat:mat.group(1)+str(val),xml)
     assert n==1,(path,key,n)
    xml=re.sub(r'(<x:f[^>]*>[^<]*</x:f>)<x:v>[^<]*</x:v>',r'\1',xml)
    blob=xml.encode()
   dest.writestr(path,blob)
if __name__=='__main__':
 for file in ([] if not Path('screen.py').exists() else ['screen.py','quarters.py','filed_history.py','diligence.py','market.py','dataset.py','research.py','coverage.py']):
  run(sys.executable,file)
 for file in ['cases.cjs','capital.test.cjs','combined.test.cjs']:
  run('node',file)
 run(sys.executable,'frontier.py')
 run(sys.executable,'portable.py')
 template(json.loads(Path('current/model.json').read_text()))
 print('Offline model built. Excel scenario comparisons require verify-all.ps1 to refresh the independent captures.')
