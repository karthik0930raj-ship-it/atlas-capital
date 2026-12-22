const {quarterlyCase,integratedDefaults}=require('./integrated'),{structureDefaults}=require('./structures'),optimize=require('./optimize'),{standalone}=require('./standalone'),fs=require('node:fs')
const baseOptions={...structureDefaults,...integratedDefaults}
const market=JSON.parse(fs.readFileSync('market.js','utf8').trim().slice(13,-1))
baseOptions.spot=market.rows[5][2]
const report=require('./report.cjs')({market,quarterlyCase,standalone,optimize,baseOptions})
module.exports={baseOptions,report}
