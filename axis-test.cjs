const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),model=require('./model')
let values=[]
const scope=vm.createContext({...model,fmt:x=>x,table:t=>{for(let r of t.slice(1))values.push(...r.slice(1));return ''}})
vm.runInContext(fs.readFileSync('analysis.js','utf8')+';analysis(defaults,table)',scope)
let excel=require('./AxisExcel.json'),errors=[]
assert.equal(values.length,excel.length)
let lines=['Cell,App,Excel,AbsError,Status']
values.forEach((v,i)=>{let e=excel[i],diff=Math.abs(parseFloat(v)-e);if(!(diff<1e-6))errors.push([i,v,e]);lines.push([i+1,v,e,diff,diff<1e-6?'PASS':'FAIL'].join(','))})
fs.writeFileSync('AxisVerification.csv',lines.join('\n'))
console.log(values.length,errors.length,errors.slice(0,5))
assert.equal(errors.length,0)
