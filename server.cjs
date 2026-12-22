const http=require('node:http'),fs=require('node:fs'),zip=require('jszip'),{defaults,run}=require('./model')
const {report,baseOptions}=require('./live.cjs'),{validIntegrated}=require('./integrated'),path=require('path'),cp=require('child_process')
const allowed=['commercial.js','investment.js','exhibits.js','review.js','downloads.js','export-bundle.js','FineVerification.csv','dashboard.js','current/Atlas.xlsx','current/Recommendation.pdf','current/Memo.pdf','current/Memo.docx','current/Committee.pptx','current/Committee.pdf','QuarterVerification.csv','GridVerification.csv','AxisVerification.csv','index.html','quarterUI.js','market.js','integrated.js','optimize.js','scenarios.js','analysis.js','standalone.js','workspace.js','research.js','structures.js','stress.js','quarter.js','snapshot.js','model.js','Atlas.xlsx','Recommendation.pdf','Memo.pdf','Memo.docx','Evidence.md','Verification.csv','ValuationChecks.csv','Memo.md','Committee.pptx','Committee.pdf','SOURCE_REGISTER.csv','VALIDATION_REPORT.md']
http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost'),name=url.pathname.slice(1)||'index.html'
 if(allowed.includes(name)){res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');return res.end(fs.readFileSync(name))}
 const long=['case.pptx','case.docx','case.pdf','slides.pdf']
 if(![...long,'scenario.xlsx','scenario.pptx','brief.html'].includes(name)){res.writeHead(404);return res.end()}
 const a=JSON.parse(url.searchParams.get('case'))
 if(!Object.keys(defaults).every(k=>Number.isFinite(a[k]))||Object.values(a).some(v=>!Number.isFinite(v)||Math.abs(v)>2000)||a.pool<0||a.pool>=100||a.terminal>=15||a.wacc<=0||a.minSponsor>60||a.roll>20||a.wacc<=a.terminal||run(a).sponsor<=0)throw Error()
 const raw=JSON.parse(url.searchParams.get('terms')||'{}')
 const x=Object.fromEntries(Object.keys(baseOptions).map(k=>[k,raw[k]??baseOptions[k]]))
 validIntegrated(a,x)
 if(long.includes(name)){
 const local=path.join(require('os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','python','python.exe')
 const py=process.env.PYTHON||(fs.existsSync(local)?local:process.platform==='win32'?'python':'python3')
 const result=cp.spawnSync(py,['portable.py',name],{input:JSON.stringify(report(a,x)),timeout:60000,maxBuffer:12000000})
 if(result.status!==0)throw Error('Report renderer unavailable')
 res.setHeader('Content-Disposition','attachment; filename='+name)
 return res.end(result.stdout)
 }
 if(name!=='scenario.xlsx'){
 const slides=require('./brief.cjs')(a)
 if(name==='brief.html'){
 res.setHeader('Content-Type','text/html; charset=utf-8')
 return res.end('<style>body{margin:6%;font:16px/1.5 Calibri;color:#16344c}section{break-inside:avoid}h2{color:#00665d}@media print{button{display:none}}</style><button onclick="print()">Print or save PDF</button><h1>ATLAS Capital / Teradata / 18 Dec 2026</h1>'+slides.map(([t,n,l,b])=>'<section><h2>'+t+'</h2><b>'+l+' &nbsp; '+n+'</b><p>'+b+'</p></section>').join(''))
 }
 const file=await zip.loadAsync(fs.readFileSync('ScenarioTemplate.pptx'))
 for(let i=0;i<slides.length;i++){
 let path='ppt/slides/slide'+(i+1)+'.xml',xml=await file.file(path).async('string'),j=0
 file.file(path,xml.replace(/<a:t>[^<]*<[/]a:t>/g,m=>{let k=j++;return k>0&&k<5?'<a:t>'+slides[i][k-1]+'</a:t>':m}))
 if(j!==7)throw Error('Template changed')
 }
 res.setHeader('Content-Disposition','attachment; filename=Scenario.pptx')
 return res.end(await file.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
 }
 const file=await zip.loadAsync(fs.readFileSync('Atlas.xlsx'))
 for(const path of Object.keys(file.files).filter(p=>/^xl\/worksheets\/sheet\d+\.xml$/.test(p))){
 let xml=await file.file(path).async('string')
 const control=path.endsWith('/sheet1.xml')?a:path.endsWith('/sheet21.xml')?x:null
 if(control)Object.keys(control===a?defaults:baseOptions).forEach((k,i)=>{
 let re=new RegExp('(<(?:x:)?c [^>]*r="B'+(i+2)+'"[^>]*><(?:x:)?v>)[^<]+')
 if(!re.test(xml))throw Error('Template input missing '+k)
 xml=xml.replace(re,(_,start)=>start+control[k])
 })
 xml=xml.replace(/(<(?:x:)?f[^>]*>[^<]*<\/(?:x:)?f>)<(?:x:)?v>[^<]*<\/(?:x:)?v>/g,'$1')
 file.file(path,xml)
 }
 res.setHeader('Content-Disposition','attachment; filename=Scenario.xlsx')
 res.end(await file.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
 }catch(e){console.error(e.message);res.writeHead(400);res.end('Unable to export. Check assumptions and workbook template.')}
}).listen(Number(process.env.ATLAS_PORT||8088),'127.0.0.1',()=>console.log('Listening on loopback',process.env.ATLAS_PORT||8088))










