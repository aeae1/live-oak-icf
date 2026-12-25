// Run with Node 22+. The material atlas only needs a canvas in the browser.
import assert from 'node:assert/strict'
import {designs,buildSpa,prepare} from './spa-scenes.js?v=7'
import {levelY} from './house.js?v=6'
import {planes} from './pondroof.js?v=6'
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},getImageData:()=>({data:[]}),putImageData(){}})})}
assert.equal(new Set(designs.map(d=>d.id)).size,6)
for(const s of designs){
 const {data}=prepare(s)
 const {outdoor:o}=data
 assert.equal(o.grossArea,4040)
 assert.equal(o.stairs.length,1)
 const [a,f,h,n]=s.box,[sx,sz,dir]=s.stair,[tx,tz,toward]=s.tub
 assert.equal(dir==='x-'?sx-h:f-sz,3.5,'landing connection')
 const rects=data.slabs.filter(r=>r.l&&r.material==='deck')
 for(let i=0;i<360;i++){
  const x=sx+3.34*Math.sin(i*Math.PI/180),z=sz+3.34*Math.cos(i*Math.PI/180)
  assert(rects.some(r=>x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2),'solid lower landing on '+s.id)
  for(const [u,v,U,V] of o.rails){
   const dx=Math.max(Math.min(u,U)-x,x-Math.max(u,U),0)
   const dz=Math.max(Math.min(v,V)-z,z-Math.max(v,V),0)
   assert(Math.hypot(dx,dz)>.12,'guard clearance on '+s.id)
  }
  assert(x>41||z< -18,'clear main roof')
  assert(x>11||z< -34||z> -2.4,'clear dining roof')
 }
 for(const [x,z] of [[tx-3.5,tz-3.5],[tx+3.5,tz+3.5],[tx+(toward==='x+'?5.9:0),tz-(toward==='z-'?5.9:0)]]){
  assert(x>a&&x<h&&z>f&&z<n,'tub and steps on deck')
 }
 if(s.id!=='D'){
  const {west,east}=planes(o)
  for(const x of [a,h])for(const z of [f,n]){
   assert((s.id==='C'?east(x,z):west(x,z))<s.top-.3)
  }
 }
 for(const shape of ['round','square']){
  const group=buildSpa(s,shape)
  let water=false
  for(const m of group.children){
   const g=m.geometry
   assert(g.attributes.position.array.every(Number.isFinite))
   assert(g.attributes.normal.array.every(Number.isFinite))
   if(m.name==='spa-water'){
    water=true;g.computeBoundingBox()
    assert(g.boundingBox.min.y>s.top&&g.boundingBox.max.y<s.top+3)
   }
  }
  assert(water&&s.top>levelY)
 }
}
console.log('6 balcony approaches, roof edges and stair landings checked. 12 complete meshes with rooftop water.')
