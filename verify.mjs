// Run with Node 22+ using node verify.mjs
import assert from 'node:assert/strict'
import {layout} from './house.js'
import {symbol} from './symbols.js'
for (const beds of [1,2]) for(const deck of [12,14,20]){
 const {walls,rooms,slabs,furniture}=layout({beds,deck})
 const upper=rooms.filter(r=>r.id.startsWith('guest'))
 assert.equal(upper.length,beds)
 const area=(l,material)=>slabs.filter(s=>s.l===l&&s.material===material).reduce((sum,s)=>sum+(s.x2-s.x1)*(s.z2-s.z1),0)
 assert.equal(area(0,'garage'),936)
 assert.equal(area(0,'floor'),3140)
 const opening=rooms.find(r=>r.id==='landing')
 assert.equal(area(1,'floor')+(opening.x2-opening.x1)*(opening.z2-opening.z1),1152)
 assert.equal(area(1,'deck'),deck*36+35)
 assert.equal(area(0,'terrace'),deck*36)
 assert.equal(new Set(rooms.map(r=>r.id)).size,rooms.length)
 assert.equal(walls.flatMap(w=>w.op).filter(op=>op[4]==='bay').length,3)
 for(const wall of walls){
  let end=wall.a
  for(const [a,b,lo,hi] of wall.op){
   assert.ok(a>=end&&a<b&&b<=wall.b&&lo>=0&&lo<hi&&hi<=wall.h)
   end=b
  }
 }
 for(const f of furniture)assert.ok(!/NaN|Infinity|undefined/.test(symbol(f.kind,f.w,f.d,f.v)))
 console.log('Verified',beds,'upper bedroom(s) and',deck,'ft deck')
}
