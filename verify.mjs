// Run with Node 22+ using node verify.mjs
import assert from 'node:assert/strict'
import {layout} from './house.js'
import {symbol} from './symbols.js'

const overlap=(a,b)=>Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1)>1e-6&&Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1)>1e-6
function footprint({kind,x,z,w,d,rot=0}){
 const c=Math.abs(Math.cos(rot*Math.PI/180)),s=Math.abs(Math.sin(rot*Math.PI/180))
 const a=(w*c+d*s)/2,b=(w*s+d*c)/2
 return {kind,x1:x-a,x2:x+a,z1:z-b,z2:z+b}
}
function clear(rectangles){
 for(let i=0;i<rectangles.length;i++)for(let j=0;j<i;j++){
  const a=rectangles[i],b=rectangles[j]
  if(overlap(a,b))assert.fail('Overlapping footprints '+JSON.stringify([a,b]))
 }
}
const contains=(a,b)=>a.x1<=b.x1&&a.x2>=b.x2&&a.z1<=b.z1&&a.z2>=b.z2
const defaults=layout().outdoor
assert.equal(defaults.deckArea,456)
assert.equal(defaults.terraceArea,648)
assert.equal(defaults.grossArea,4484)
let checked=0
const symbols=new Set()
for(const beds of [1,2])for(let deck=12;deck<=20;deck++)for(let wrap=6;wrap<=10;wrap++)
for(const projection of [8,10,12])for(const kitchenette of ['wall','island','peninsula']){
 const {walls,rooms,slabs,furniture,outdoor}=layout({beds,deck,wrap,projection,kitchenette})
 const {wingZ,tip,turn,edge,upperArea,grossArea,deckArea,terraceArea,posts,rails}=outdoor
 const room=id=>rooms.find(r=>r.id===id)
 const area=(l,material)=>slabs.filter(s=>s.l===l&&s.material===material).reduce((sum,s)=>sum+(s.x2-s.x1)*(s.z2-s.z1),0)
 assert.equal(rooms.filter(r=>r.id.startsWith('guest')).length,beds)
 assert.equal(new Set(rooms.map(r=>r.id)).size,rooms.length)
 for(const l of [0,1])clear(slabs.filter(s=>s.l===l))
 assert.equal(area(0,'garage'),936)
 assert.equal(area(0,'floor'),3140)
 const opening=room('landing')
 assert.equal(area(1,'floor')+(opening.x2-opening.x1)*(opening.z2-opening.z1),upperArea)
 assert.equal(upperArea,1152+16*projection)
 assert.equal(grossArea,3140+upperArea)
 assert.ok(grossArea>=3500&&grossArea<=4500)
 assert.equal(area(1,'deck'),deckArea+35)
 assert.equal(area(0,'terrace'),terraceArea)
 assert.equal(terraceArea,deckArea+projection*16)
 assert.equal(wingZ,-20-projection)
 assert.equal(tip,wingZ-wrap)
 assert.equal(edge,-20-deck)
 assert.equal(turn,18+wrap)
 assert.equal(walls.flatMap(w=>w.op).filter(op=>op[4]==='bay').length,3)
 for(const wall of walls){
  let end=wall.a
  for(const [a,b,lo,hi] of wall.op){
   assert.ok(a>=end&&a<b&&b<=wall.b&&lo>=0&&lo<hi&&hi<=wall.h)
   end=b
  }
 }
 const glass=walls.filter(w=>w.l===1&&w.op.some(o=>o[4]==='panorama'&&o[2]===0&&o[3]>12))
 assert.equal(glass.length,2)
 assert.equal(glass.find(w=>w.axis==='z').p,17.7)
 assert.equal(glass.find(w=>w.axis==='x').p,wingZ+.3)
 const deckSlabs=slabs.filter(s=>s.material==='deck')
 const onDeck=(x,z)=>deckSlabs.some(a=>a.x1<=x&&a.x2>=x&&a.z1<=z&&a.z2>=z)
 // Every guard borders empty space on one side. No rails across the walking route.
 for(const [x,z,u,v] of rails){
  assert.ok((x===u)!==(z===v))
  for(let i=.5;i<Math.hypot(x-u,z-v);i++){
   const a=x+i*Math.sign(u-x),b=z+i*Math.sign(v-z)
   const dx=x===u?.1:0,dz=z===v?.1:0
   assert.notEqual(onDeck(a+dx,b+dz),onDeck(a-dx,b-dz))
  }
 }
 const supports=posts.map(([x,z])=>footprint({x,z,w:.5,d:.5,kind:'post'}))
 const patio=furniture.filter(f=>!f.l&&f.z< -20).map(footprint)
 const exterior=furniture.filter(f=>f.l&&f.z< -20&&f.kind!=='dining').map(footprint)
 clear([...supports,...patio])
 clear(exterior)
 for(const f of [...supports,...patio])assert.ok(slabs.some(s=>s.material==='terrace'&&contains(s,f)))
 for(const f of exterior)assert.ok(deckSlabs.some(s=>contains(s,f)))
 const cooking=furniture.filter(f=>f.l&&['island','counter','fridge','dining'].includes(f.kind)).map(footprint)
 clear(cooking)
 assert.equal(cooking.length,kitchenette==='wall'?3:4)
 const dining=cooking.find(f=>f.kind==='dining')
 assert.ok(contains({x1:3,x2:17.4,z1:wingZ+.6,z2:-4},dining))
 assert.ok(dining.z1< -20)
 for(const f of furniture){
  const key=[f.kind,f.w,f.d,f.v].join(',')
  if(!symbols.has(key)){
   assert.ok(!/NaN|Infinity|undefined/.test(symbol(f.kind,f.w,f.d,f.v)))
   symbols.add(key)
  }
 }
 checked++
}
console.log('Verified '+checked+' floor layouts and '+symbols.size+' furnishing symbols.')
import {studies,studyFor} from './studies.js'
import {readFileSync} from 'node:fs'
assert.equal(studies.length,48)
assert.equal(new Set(studies.map(s=>s.id)).size,48)
for(const {id,options} of studies){
 assert.equal(studyFor(options).id,id)
 const {grossArea}=layout(options).outdoor
 assert.ok(grossArea>=3500&&grossArea<=4500)
 for(const angle of ['yard','upper']){
  const bytes=readFileSync(new URL('./previews/'+angle+'/'+id+'.webp',import.meta.url))
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
 }
}
console.log('Verified all 48 study IDs and 96 gallery images.')
