function exportPanel(){
 return '<section id="custom"><h2 style="flex-basis:100%;margin-bottom:0">Export your scenario</h2><p style="flex-basis:100%">Quarterly case · Offer $'+fmt(current.spot*(1+a.premium/100))+' · '+current.term+' years. Apply pending terms before exporting. Excel recalculates when opened.</p>'+Object.entries({xlsx:'Excel workbook',pptx:'PowerPoint deck',docx:'Word memo',pdf:'PDF memo'}).map(([ext,name])=>'<button data-format="'+ext+'" onclick="downloadAtlas(this)">'+name+'</button>').join('')+'<p role="status" style="flex-basis:100%"></p></section><h2>Published files and checks</h2>'
}
async function downloadAtlas(button){
 const panel=button.closest('section'),status=panel.querySelector('[role=status]'),ext=button.dataset.format
 const inputs={...a},terms={...current}
 panel.querySelectorAll('button').forEach(b=>b.disabled=true)
 status.textContent='Preparing '+ext.toUpperCase()+'…'
 try{
  const {build}=await import('./export-bundle.js')
  const file=await build(ext,inputs,terms)
  const url=URL.createObjectURL(file),link=document.createElement('a')
  link.href=url;link.download='ATLAS-Teradata-'+(terms.spot*(1+inputs.premium/100)).toFixed(2)+'.'+ext
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
  status.textContent='Download requested · '+link.download
 }catch(err){status.textContent='Export failed. '+err.message}
 finally{panel.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
