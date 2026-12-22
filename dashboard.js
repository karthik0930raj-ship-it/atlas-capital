let curve='debt'
function overview(b,s,grid){
 const winner=grid.find(t=>t.price>0),max=winner?Math.floor(winner.price*100)/100:0,offer=current.spot*(1+a.premium/100)
 const values=[['Offer',offer],['Reference',current.spot],['Bid limit',max]],peak=Math.max(...values.map(v=>v[1]))
 const bars=values.map(([name,val],i)=>'<div class="bar"><span>'+name+'</span><div><i style="width:'+100*val/peak+'%;background:'+['#b54b32','#234d65','#00786c'][i]+'"></i></div><b>'+(val?'$'+fmt(val):'None')+'</b></div>').join('')
 let data=[b,s].map(t=>t.rows.map(r=>curve==='headroom'?r.liquid-a.reserve:r[curve])),hi=Math.max(1,...data.flat()),lo=Math.min(0,...data.flat())
 let x=i=>50+i*412/(4*current.term-1),y=v=>12+94*(hi-v)/(hi-lo)
 const axis=[hi,(hi+lo)/2,lo].map(v=>'<path d="M50 '+y(v)+'H468" stroke="#d8e5e8"/><text x="43" text-anchor="end" y="'+(y(v)+4)+'">'+Math.round(v)+'</text>').join('')
 const lines=data.map((row,i)=>'<polyline fill="none" stroke="'+(i?'#b54b32':'#00786c')+'" stroke-width="3" '+(i?'stroke-dasharray="6 3"':'')+' points="'+row.map((v,j)=>x(j)+','+y(v)).join(' ')+'"/>'+row.map((v,j)=>'<circle cx="'+x(j)+'" cy="'+y(v)+'" r="3" fill="'+(i?'#b54b32':'#00786c')+'"><title>'+(i?'Stress':'Base')+' Q'+(j+1)+' · $'+fmt(v)+'m</title></circle>').join('')).join('')
 let ticks=Array.from({length:current.term},(_,i)=>'<text x="'+x(i*4+3)+'" y="126" text-anchor="middle">Y'+(i+1)+'</text>').join('')
 return '<div class="overview"><section><h3>Price per share</h3>'+bars+'<small>'+(winner?winner.label+' financing · $'+winner.debt+'m debt at the bid limit':'No passing bid on this grid')+'</small></section><section><h3>Quarterly trends <select aria-label="Chart metric" onchange="curve=this.value;draw()">'+[['debt','Debt'],['liquid','Available cash'],['ebitda','EBITDA'],['revenue','Sales'],['term','Senior loan'],['junior','Second lien'],['mezz','Mezzanine'],['rcf','Revolver'],['headroom','Cash headroom']].map(([k,l])=>'<option value="'+k+'" '+(curve===k?'selected':'')+'>'+l+' ($m)</option>').join('')+'</select></h3><svg role="img" aria-label="Base and stress by quarter" viewBox="0 0 488 134">'+axis+lines+ticks+'</svg><small><b style="color:#00786c">━ Base</b> &nbsp; <b style="color:#a63b22">┄ Stress</b> &nbsp; · &nbsp; '+(b.stopped||s.stopped?'Forecast stops at cash depletion':'At the selected offer')+'</small></section></div>'
}
function commitTerms(){
 const next=Object.fromEntries(Object.keys(fullDefaults).map(k=>[k,document.getElementsByName('q_'+k)[0].valueAsNumber]))
 try{validIntegrated(a,next);if(next.uplift>5000)throw Error('Maximum uplift is $5,000m.')}catch(e){alert(e.message);return}
 applyQ(next)
}
