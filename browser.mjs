import JSZip from 'jszip'
import pptxgen from 'pptxgenjs'
import {Document,Paragraph,TextRun,Packer} from 'docx'
import {jsPDF} from 'jspdf'
import makeReport from './report.cjs'

async function workbook(a,x){
 const response=await fetch('Atlas.xlsx')
 if(!response.ok)throw Error('Workbook unavailable')
 const file=await JSZip.loadAsync(await response.arrayBuffer())
 for(const path of Object.keys(file.files).filter(p=>/^xl\/worksheets\/sheet\d+\.xml$/.test(p))){
  let xml=await file.file(path).async('string')
  const obj=path.endsWith('/sheet1.xml')?a:path.endsWith('/sheet21.xml')?x:null
  if(obj) Object.keys(obj===a?defaults:fullDefaults).forEach((key,i)=>{
   const r=new RegExp('(<x:c [^>]*r="B'+(i+2)+'"[^>]*><x:v>)[^<]+')
   if(!r.test(xml)||!Number.isFinite(obj[key]))throw Error('Invalid input '+key)
   xml=xml.replace(r,(_,start)=>start+obj[key])
  })
  file.file(path,xml.replace(/(<x:f[^>]*>[^<]*<\/x:f>)<x:v>[^<]*<\/x:v>/g,'$1'))
 }
 return file.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
const groups=[['Investment decision',0,1,17],['Control and consideration',2,18,19],['Company economics',3,5,6],['Competition and AI',7,8,9],['Earnings and cash',10,11],['Operating plan',12,13,21],['Standalone and market pricing',4,14,15],['Financing and governance',16,20,26],['Returns and impairment',22,23,24],['Exit and conditions',25,27]]
const navy='123549',green='00695B'
function memo(d,word){
 const pdf=new jsPDF({unit:'pt',format:'letter'}),children=[]
 groups.forEach(([heading,...ids],i)=>{
  if(i)pdf.addPage()
  let y=56
  function line(t,size,color=navy,bold=false,space=9,br=false){
   children.push(new Paragraph({pageBreakBefore:br,spacing:{after:space*20},children:[new TextRun({text:t,size:size*2,bold,color,font:'Calibri'})]}))
   pdf.setFont('helvetica',bold?'bold':'normal').setTextColor('#'+color).setFontSize(size)
   const lines=pdf.splitTextToSize(t,510)
   pdf.text(lines,50,y,{lineHeightFactor:1.22}); y+=size*1.22*lines.length+space
  }
  line('ATLAS CAPITAL     /     TERADATA     /     '+d.date+'     /     '+(i+1)+' OF 10',10,green,true,22,i>0)
  line(heading,23,navy,true,16)
  line('Offer $'+d.offer.toFixed(2)+'     |     Base IRR '+(d.base.irr?.toFixed(2)??'N/A')+'%     |     Stress '+d.stress.exit.moic.toFixed(3)+'x     |     '+d.decision,12,green,true,22)
  for(const id of ids){
   const [title,v,label,body]=d.pages[id]
   line(title,15,navy,true,5);line(label+'   /   '+v,11,green,true,6);line(body,11,navy,false,17)
  }
  line('Educational scenario   /   '+ids.map(id=>d.pages[id][4]).join('   /   '),9,green)
  if(y>785)throw Error('Memo exceeds page size')
 })
 return word?Packer.toBlob(new Document({sections:[{properties:{page:{margin:{top:1000,bottom:900,left:1000,right:1000}}},children}]})):pdf.output('blob')
}
function deck(d){
 const ppt=new pptxgen();ppt.layout='LAYOUT_WIDE'
 const b=d.base,s=d.stress,grid=d.grid
 const charts={
  4:['ARR ($m)',{ 'Cloud prior':633,'Cloud now':700,'Other prior':857,'Other now':812}],
  7:['Quarterly revenue ($m)',{'Recurring services':304,Licenses:55,Other:40}],
  14:['EBITDA ($m)',{Entry:337,Base:b.rows.slice(-4).reduce((n,r)=>n+r.ebitda,0),Stress:s.rows.slice(-4).reduce((n,r)=>n+r.ebitda,0)}],
  18:['Price per share ($)',{'Grid limit':grid[0]?.price?Math.floor(grid[0].price*100)/100:null,Reference:d.x.spot,Offer:d.offer}],
  20:['Funding ($m)',{Sponsor:b.initial,Debt:b.loan,Rollover:b.roll}],
  21:['Credit limit ($m)',Object.fromEntries(grid.map(r=>[r.label,r.capacity]))],
  23:['Sponsor cash ($m)',{Invested:b.initial+b.rows.at(-1).addEquity,Base:b.exit.sponsorExit,Stress:s.exit.sponsorExit}],
  24:['Grid ceiling ($)',Object.fromEntries(grid.map(r=>[r.label,r.price]))],
  25:['Sponsor recovery (x)',{Base:b.exit.moic,Stress:s.exit.moic,Minimum:d.a.minMOIC}],
  26:['Exit MOIC (x)',Object.fromEntries(b.outcomes.map(r=>[r.route,r.moic]))],
  27:['Cash ($m)',{Domestic:19,Foreign:413,Reserve:d.a.reserve}]
 }
 d.pages.forEach(([title,num,label,body,ref],i)=>{
  const slide=ppt.addSlide(),chart=charts[i+1]
  function text(t,x,y,w,h,fontSize,bold=false,color=navy){
   slide.addText(t,{x,y,w,h,fontSize,bold,color,fontFace:'Calibri',margin:0,fit:'shrink',valign:'middle'})
  }
  text('ATLAS CAPITAL     /     TERADATA     /     '+d.date,.7,.38,12,.35,14,true,green)
  text(title,.7,1,12,.86,34,true)
  const show=chart&&Object.values(chart[1]).every(Number.isFinite)
  if(show){
   const [name,values]=chart
   text(name,.7,2.22,5.65,.4,16,true)
   slide.addChart(ppt.ChartType.bar,[{name,labels:Object.keys(values),values:Object.values(values)}],{x:.55,y:2.75,w:5.85,h:3.25,barDir:'bar',showValue:true,showLegend:false,chartColors:[green,navy,'B44A32','486A82'],dataLabelFormatCode:'#,##0.00',catAxisLabelFontSize:12,valAxisLabelFontSize:10})
  }
  const left=show?6.85:.7
  text(num,left,show?2.1:2.85,5.6,.87,show?34:48,true,green)
  text(label,left,show?3:3.95,5.6,.64,17,true)
  text(body,6.85,show?3.75:2.3,5.8,show?2.5:3.6,show?17:21)
  text('Educational scenario    /    '+ref,.7,6.77,11,.36,12,false,green)
  text(String(i+1),12,6.77,.6,.36,14,true)
 })
 return ppt.write({outputType:'blob',compression:true})
}
export async function build(ext,a,x){
 validIntegrated(a,x)
 if(ext==='xlsx')return workbook(a,x)
 const d=makeReport({market,quarterlyCase,standalone,optimize:optimizeQuarterly,baseOptions:fullDefaults})(a,x)
 return ext==='pptx'?deck(d):memo(d,ext==='docx')
}
