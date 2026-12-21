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

import {studies,studyFor,summary} from './studies.js'
import {forms,profiles} from './forms.js'
import {planView} from './plans.js'
import {ceiling} from './roofs.js'
import {treadCount} from './stairs.js'
import {build} from './architecture.js'
import {readFileSync} from 'node:fs'

const area=r=>(r.x2-r.x1)*(r.z2-r.z1)
const sum=rects=>rects.reduce((s,r)=>s+area(r),0)
const at=(list,x,z)=>list.some(r=>x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)
const covered=(r,list)=>Math.abs(area(r)-list.reduce((n,s)=>n+
 Math.max(0,Math.min(s.x2,r.x2)-Math.max(s.x1,r.x1))*
 Math.max(0,Math.min(s.z2,r.z2)-Math.max(s.z1,r.z1)),0))<1e-6
// Separating-axis test for turned chairs next to rectangular tables.
function clearFurniture(items){
 const axes=f=>{
  const a=f.rot*Math.PI/180
  return [[Math.cos(a),-Math.sin(a)],[Math.sin(a),Math.cos(a)]]
 }
 const dot=([x,y],[a,b])=>x*a+y*b
 const span=(f,v)=>axes(f).reduce((s,u,i)=>s+.5*(i?f.d:f.w)*Math.abs(dot(u,v)),0)
 for(let i=0;i<items.length;i++)for(let j=0;j<i;j++){
  const a=items[i],b=items[j]
  const apart=v=>Math.abs(dot([a.x-b.x,a.z-b.z],v))>=span(a,v)+span(b,v)-1e-6
  assert.ok([...axes(a),...axes(b)].some(apart),'Overlap '+JSON.stringify([a,b]))
 }
}
function checkStudy(s,data){
 const {walls,rooms,slabs,furniture,outdoor:o}=data
 const deck=slabs.filter(r=>r.material==='deck'),patio=slabs.filter(r=>r.material==='terrace')
 const floor=l=>slabs.filter(r=>r.material==='floor'&&r.l===l)
 assert.equal(new Set(rooms.map(r=>r.id)).size,rooms.length)
 for(const r of [...slabs,...rooms])assert.ok(r.x1<r.x2&&r.z1<r.z2)
 for(const l of [0,1])clear(slabs.filter(r=>r.l===l))
 assert.equal(sum(floor(0)),3140)
 assert.equal(sum(floor(1))+area(rooms.find(r=>r.id==='landing')),o.upperArea)
 assert.equal(o.grossArea,o.upperArea+3140)
 assert.ok(o.grossArea>=3500&&o.grossArea<=4500)
 assert.equal(sum(deck),o.deckArea+(o.modern?0:35))
 assert.equal(sum(deck),s.area)
 assert.equal(sum(patio),o.terraceArea)
 for(const n of [s.east,s.west])assert.ok(n>=0&&n<=100)
 for(const w of walls){
  assert.ok(w.b>w.a&&w.h>0&&w.t>0)
  let end=w.a
  for(const [a,b,lo,hi] of w.op){
   assert.ok(a>=end&&b>a&&b<=w.b&&lo>=0&&hi>lo&&hi<=w.h)
   end=b
  }
 }
 // +Z is north. Compare the outer faces opposite the upper bedroom wall,
 // excluding the projecting garage and the five-foot entry recess.
 const street=l=>Math.max(...walls.filter(w=>w.l===l&&w.axis==='x'&&w.a<=20&&w.b>=20).map(w=>w.p+w.t/2))
 assert.equal(street(0),20)
 assert.equal(street(1),12)
 assert.equal(street(0)-street(1),8)
 assert.ok(street(1)<Math.max(...floor(0).map(r=>r.z2)))
 if(!o.modern)return

 const form=forms[s.id]
 if(form.sw){
  assert.ok(o.sw)
  const g=data.garage
  assert.equal(g.x2,-42)
  assert.equal(g.x1,-78)
  assert.equal(g.z1,form.garageZ)
  assert.equal(g.z2,g.z1+26)
  assert.equal(sum(slabs.filter(s=>s.material==='garage')),936)
  assert.deepEqual(walls.flatMap(w=>w.op.filter(t=>t[4]==='bay').map(([a,b])=>[w.axis,w.p,(a+b)/2,b-a])),[-72,-60,-48].map(x=>['x',g.z2-.5,x,9]))
  assert.ok(furniture.filter(f=>f.kind==='car').every(c=>c.rot===0&&covered(footprint(c),[g])))
  const west=walls.find(w=>w.l&&w.axis==='z'&&w.p===37.5)
  assert.equal(west.mat,'timber')
  assert.ok(west.op.every(([a,b,y,h])=>y===0&&h>(o.pond?8.4:10)))
  assert.ok(west.op.reduce((t,a)=>t+a[1]-a[0],0)>.95*(west.b-west.a))
  for(const v of o.volumes){
   const south=walls.find(w=>w.l===1&&w.axis==='x'&&w.p===v.z1+.3&&w.a===v.x1&&w.b===v.x2)
   assert.equal(south.mat,'timber')
   assert.ok(south.op.some(([a,b,y,h])=>y===0&&h>(o.pond?8.4:10)&&b-a>.8*(v.x2-v.x1)))
   assert.ok(covered({x1:v.x1,x2:v.x2,z1:v.z1-5,z2:v.z1},deck))
  }
  assert.ok(covered({x1:38,x2:46,z1:o.volumes.at(-1).z1-6,z2:12},deck))
  assert.ok(covered({x1:38,x2:46,z1:-20,z2:12},patio))
  assert.ok(at(deck,o.cameras['West deck'].eye[0],o.cameras['West deck'].eye[2]))
  assert.ok(at(o.volumes,o.cameras['SW corner'].eye[0],o.cameras['SW corner'].eye[2]))
 }
 // Independently integrate width × projection, including both side platforms.
 const east=form.east??2
 let last=east
 const apron=form.edges.reduce((n,[end,d])=>{const part=((o.pond?Math.max(d,31):d)-20)*(end-last);last=end;return n+part},0)
 const sides=form.sides.reduce((n,[a,b,h,t])=>n+(b-a)*(t-h),0)
 assert.equal(o.terraceArea,apron+sides)
 assert.equal(o.upperArea,sum(o.volumes)-(2-east)*16)
 const floorInYard=(38-east)*16+36*16
 const extraPaving=o.pond?form.edges.reduce((t,[x,d],i)=>t+(x-(i?form.edges[i-1][0]:east))*Math.max(0,31-d),0):0
 assert.equal(o.deckArea,o.terraceArea-extraPaving+floorInYard-o.upperArea)
 assert.equal(o.side,form.side)
 assert.ok(o.profile in profiles)
 for(const v of o.volumes){
  assert.ok(walls.some(w=>w.l===1&&w.axis==='x'&&w.a===v.x1&&w.b===v.x2&&w.p===v.z1+.3&&w.op.some(t=>t[2]===0)))
  for(const x of [v.x1,(v.x1+v.x2)/2,v.x2])for(const z of [v.z1,-4,12]){
   const h=ceiling(data,x,z)
   assert.ok(h>=(o.pond?20.45:22.5)&&h<42,'Roof falls below an upper wall or exceeds the study range')
  }
 }
 for(const key of ['Dining','Kitchenette','Lounge','Terrace']){
  const {eye,target}=o.cameras[key]
  assert.ok([...eye,...target].every(Number.isFinite))
  assert.ok(at(key==='Terrace'?deck:o.volumes,eye[0],eye[2]),key+' camera outside its floor')
 }
 for(const beds of [1,2])for(const kitchenette of ['wall','island','peninsula']){
  const test=layout({...s.options,beds,kitchenette})
  assert.equal(test.rooms.filter(r=>r.id.startsWith('guest')).length,beds)
  const inside=test.furniture.filter(f=>f.l&&f.z<0&&f.v!==3&&f.kind!=='rug')
  clear(inside.map(footprint))
  for(const f of inside)assert.ok(covered(footprint(f),o.volumes))
  assert.equal(inside.filter(f=>f.kind==='island').length,kitchenette==='wall'?0:1)
  assert.equal(inside.filter(f=>f.kind==='dining'&&f.v===4).length,1)
 }
 const supports=o.posts.map(([x,z])=>footprint({kind:'post',x,z,w:.63,d:.63}))
 const ground=furniture.filter(f=>!f.l&&f.v===3).map(footprint)
 clear(supports)
 for(const p of supports)for(const f of ground)assert.ok(!overlap(p,f),'Post through '+JSON.stringify(f))
 for(const level of [0,1])clearFurniture(furniture.filter(f=>f.l===level&&f.v===3))
 for(const f of [...supports,...ground])assert.ok(covered(f,patio),'Outside patio '+JSON.stringify(f))
 for(const f of furniture.filter(f=>f.l&&f.v===3))assert.ok(covered(footprint(f),deck),'Outside deck '+JSON.stringify(f))
 checkStairs(o,deck,form.heads)
}

function checkStairs({stairs,landings,rails,volumes},deck,heads){
 const top=stairs.filter(f=>f.y===11.5),bottom=stairs.filter(f=>f.Y===-.55)
 assert.equal(top.length,heads.length)
 assert.equal(bottom.length,heads.length+heads.filter(h=>h[3]==='split').length)
 const flights=[]
 for(const f of stairs){
  const {x,z,y,X,Z,Y,width}=f
  const length=Math.hypot(X-x,Z-z),dx=Math.sign(X-x),dz=Math.sign(Z-z)
  const n=treadCount(f)
  assert.ok((x===X)!==(z===Z))
  assert.ok(y>Y&&width>=6)
  assert.equal(length/n,.9)
  assert.ok(Math.abs((y-Y)/length-12.05/18)<1e-8,'Inconsistent flight slope')
  const a=Math.abs(dz)*width/2,b=Math.abs(dx)*width/2
  flights.push({x1:Math.min(x,X)-a,x2:Math.max(x,X)+a,z1:Math.min(z,Z)-b,z2:Math.max(z,Z)+b})
  if(y===11.5)assert.ok(heads.some(([u,d,w])=>x===u&&z===-d&&width===w))
  // Sample across the full width at the upper and lower edges, including
  // split and quarter-turn landings. Test both contact and guard openings.
  for(let t=-width/2+.05;t<width/2;t+=.25){
   const u=x-t*dz,v=z+t*dx
   const origin=y===11.5?deck:landings.filter(r=>r.y===y)
   assert.ok(at(origin,u-.05*dx,v-.05*dz),'Disconnected upper stair end')
   if(Y>0)assert.ok(at(landings.filter(r=>r.y===Y),X-t*dz+.05*dx,Z+t*dx+.05*dz),'Disconnected lower stair end')
   if(y===11.5)assert.ok(!rails.some(([a,b,c,d])=>u>=Math.min(a,c)&&u<=Math.max(a,c)&&v>=Math.min(b,d)&&v<=Math.max(b,d)),'Guard across stair')
  }
 }
 clear([...deck,...volumes,...flights,...landings])
 for(const [x,z,X,Z] of rails){
  assert.ok((x===X)!==(z===Z))
  const dx=Math.sign(X-x),dz=Math.sign(Z-z)
  for(let t=.125;t<Math.hypot(X-x,Z-z);t+=.25){
   const a=x+dx*t,b=z+dz*t
   assert.notEqual(at(deck,a-.03*dz,b+.03*dx),at(deck,a+.03*dz,b-.03*dx),'Guard off deck or across seam')
   assert.ok(!at(volumes,a-.03*dz,b+.03*dx)&&!at(volumes,a+.03*dz,b-.03*dx),'Guard across wall')
  }
 }
}

// Exercise actual SVG drawing, projection, and plan selection without a browser.
let viewBox
const paper={addEventListener(){},firstElementChild:{setAttribute(k,v){if(k==='viewBox')viewBox=v}}}
const plan=planView(paper,()=>{})
function checkPlans(data,options){
 for(const l of [0,1]){
  for(const [w,h] of [[390,688],[1440,820]]){
   paper.clientWidth=w;paper.clientHeight=h
   plan.render(data,{...options,labels:true,dims:true,furn:true},l)
   assert.doesNotMatch(paper.innerHTML,/Infinity|undefined|NaN/)
   assert.match(paper.innerHTML,/North points down/)
   assert.match(paper.innerHTML,l?/Kitchenette/:/3-car garage/)
   const box=viewBox.split(' ').map(Number)
   assert.ok(box.length===4&&box.every(Number.isFinite)&&box[2]>0&&box[3]>0)
   for(const room of data.rooms.filter(r=>r.l===l)){
    const [x,z]=plan.project(room),p=plan.pick(x,z)
    assert.ok(x>0&&x<w&&z>0&&z<h)
    assert.ok(Math.hypot(p.x-room.x,p.z-room.z)<1e-6)
   }
  }
 }
}

function checkImage(id,angle){
 const b=readFileSync(new URL('./previews/'+angle+'/'+id+'.webp',import.meta.url))
 assert.equal(b.toString('ascii',0,4),'RIFF')
 assert.equal(b.readUInt32LE(4)+8,b.length)
 assert.equal(b.toString('ascii',8,16),'WEBPVP8 ')
 assert.equal(b.readUInt16LE(26),840)
 assert.equal(b.readUInt16LE(28),504)
}

// Provide only the procedural texture scratch canvas required by build().
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},getImageData(){return {data:new Uint8ClampedArray(512*512*4)}},putImageData(){}})})}
function checkMeshes(data,options){
 for(const level of [-1,0,1]){
  const scene=build(data,{...options,furn:true},level)
  let count=0
  scene.traverse(m=>{
   if(!m.isMesh)return
   const {attributes,index}=m.geometry
   for(const attr of Object.values(attributes)){
    const values=attr.array
    for(let i=0;i<values.length;i++)if(!Number.isFinite(values[i]))assert.fail('Invalid mesh value in '+m.name)
   }
   const n=attributes.position.count
   if(index)for(const i of index.array)if(i>=n)assert.fail('Invalid triangle index')
   count+=n
   m.geometry.dispose();m.material.dispose()
  })
  assert.ok(count>1000)
 }
}
const angles=['yard','upper','front']
const quick=process.argv.includes('--quick')
assert.equal(studies.length,113)
assert.equal(new Set(studies.map(s=>s.id)).size,113)
for(const s of studies){
 const {id,options}=s
 try{
  assert.equal(studyFor(options).id,id)
  assert.match(id,/^(?:0[1-9]|[1-6][0-9]|[789][0-9]|10[0-9]|11[0-2]|49B)$/)
  assert.ok(summary(s).includes('#'+id)&&!summary(s).includes('undefined'))
  const data=layout(options)
  if(s.pond){
   const {volumes:[d,w],grossArea,deckArea}=data.outdoor
   assert.ok(d.z1<w.z1&&d.x2===w.x1)
   assert.ok(grossArea>=3500&&grossArea<=4500)
   assert.equal(deckArea,s.area)
   if(id==='97')assert.deepEqual([w.x2-w.x1,d.x2-d.x1,w.z1-d.z1,grossArea,deckArea],[30,16,16,4478,600])
  }
  checkStudy(s,data)
  checkPlans(data,options)
  for(const angle of s.pond?[...angles,'roof']:angles)checkImage(id,angle)
  if(!quick)checkMeshes(data,options)
 }catch(e){console.error('Failed study #'+id);throw e}
}
console.log('Verified 113 studies, 226 plans, 355 gallery images'+(quick?' (mesh checks skipped).':' and 339 3D scenes.'))
