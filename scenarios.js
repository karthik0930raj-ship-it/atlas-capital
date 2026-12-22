const saved=JSON.parse(localStorage.atlasSaved||'[]')
const container=document.createElement('details')
container.innerHTML='<summary>Saved cases and comparison</summary><button id="saveCase">Save a copy</button><div id="cases"></div>'
document.querySelector('nav').before(container)
function compare(){
 localStorage.atlasSaved=JSON.stringify(saved)
 cases.innerHTML=table([['Case','Saved','Quarterly offer','Total debt','Base IRR %','Stress MOIC','Load','Rename'],...saved.map((item,i)=>{
 let x={...fullDefaults,...item.current},b=quarterlyCase(item.a,x)
 return ['Case '+(i+1),item.date,x.spot*(1+item.a.premium/100),b.loan,b.irr,quarterlyCase(item.a,x,true).exit.moic,'<button onclick="restore('+i+')">Load</button>','<button onclick="renameCase('+i+')">Rename</button>']
 })])
 saved.forEach((item,i)=>cases.querySelectorAll('tr')[i+1].cells[0].textContent=item.name)
}
function restore(i){current={...fullDefaults,...saved[i].current};localStorage.quarterly=JSON.stringify(current);recordChange(saved[i].a);opts={...structureDefaults,...saved[i].opts};localStorage.financing=JSON.stringify(opts);a={...saved[i].a};localStorage.atlas=JSON.stringify(a);inputs();draw()}
function renameCase(i){let name=prompt('Case name',saved[i].name);if(name){saved[i].name=name;compare()}}
saveCase.onclick=()=>{let name=prompt('Case name');if(name){saved.push({name,current:{...current},opts:{...opts},a:{...a},date:new Date().toLocaleString()});compare()}}
compare()

