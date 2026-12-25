// Model units are feet. +X west, +Z north. Each study keeps the original
// arrival, main plan and yard stair from #113. Local changes stay on this page.
import * as T from './vendor/three.module.min.js'
import {layout,levelY} from './house.js?v=6'
import {studies} from './studies.js?v=6'
import {build} from './architecture.js?v=7'
import {pondRoof,planes} from './pondroof.js?v=6'
import {wildGarden} from './wildgarden.js?v=6'
import {spiral} from './spa-spiral.js?v=7'
import {tub} from './spa-tub.js?v=7'

export const designs=[
 {id:'A',name:'West corner',box:[27.5,-16,41.5,0],top:26,kind:'round',drop:2.85,
  tub:[34.5,-6,'z-'],stair:[45,-10.7,'x-'],screen:'NE',bench:'E',
  note:'The spiral sits just beyond the lounge glass. Cedar fins shield the tub from the street.'},
 {id:'B',name:'Between the roofs',box:[8.5,-18.5,22.5,-4.5],top:25,kind:'square',
  tub:[15.5,-9.05,'z-'],stair:[15.5,-22,'z+',true],screen:'N',bench:'W',
  note:'The tub nestles near the roof junction. The spiral faces the center of the balcony.'},
 {id:'C',name:'Dining wing',box:[-8,-34.5,8,-20.5],top:26,kind:'square',lift:2.8,
  tub:[-1,-25.3,'z-'],stair:[-1,-38,'z+',true],screen:'NE',bench:'W',
  note:'A new balcony return wraps the dining room. The spiral and spa face the lawn.'},
 {id:'D',name:'Separate tower',box:[49.5,-10,62.5,4],top:24,kind:'round',
  tub:[56,-.9,'z-'],stair:[53.75,-13.5,'z+'],screen:'NW',bench:null,
  note:'A short bridge serves a separate steel frame. Both original roof planes stay intact.'},
 {id:'E',name:'Slatted canopy',box:[16,-18.5,34,-6.5],top:26,kind:'square',drop:3.55,
  tub:[22,-12.5,'x+'],stair:[29.5,-22,'z+'],screen:'E',bench:'W',
  note:'Open cedar slats shade the water. The landing stays open to the sky beside the tub.'},
 {id:'F',name:'North setback',box:[29.5,0,41.5,12],top:26,kind:'round',drop:2.85,
  tub:[34,7.5,'z-'],stair:[45,5.35,'x-'],screen:'N',bench:null,
  note:'A small retreat at the quiet end of the west walk keeps the garden roof edge clear.'}
]
const base={...studies.find(s=>s.id==='113').options,full:true,beds:2,furn:true,landscape:false}
export function yard(){
 const garden=wildGarden(T,layout(base))
 // A matte ground plane avoids large specular bands around the camera.
 for(const m of garden.children){
  if(m.material.color.getHex()===0xb5bd94){
   m.castShadow=false
   m.material=new T.MeshLambertMaterial({color:0xabb68c,side:T.DoubleSide})
  }
 }
 return garden
}

export function prepare(s){
 const opt={...base,drop:s.drop??base.drop,lift:s.lift??base.lift},data=layout(opt)
 const o=data.outdoor
 function add(x1,z1,x2,z2){
  data.slabs.push({l:1,material:'deck',x1,z1,x2,z2})
 }
 function replace(i,...rails){o.rails.splice(i,1,...rails)}
 const west=(a,h,end)=>{
  add(46,a,end,h)
  replace(2,[46,-23,46,a],[46,a,end,a],[end,a,end,h],[end,h,46,h],...(h<12?[[46,h,46,12]]:[]))
  o.posts.push([end-.38,a+.38],[end-.38,h-.38])
 }
 const south=(a,h)=>{
  add(a,-27,h,-23)
  replace(4,...(a>8?[[8,-23,a,-23],[a,-23,a,-27]]:[]),[a,-27,h,-27],[h,-27,h,-23],[h,-23,38,-23])
  o.posts.push([a+.4,-26.6],[h-.4,-26.6])
 }
 // Move loose seating clear of the base of each spiral.
 for(const f of data.furniture)if(f.l&&f.v===3){
  if(f.x>38)f.z+=s.id==='F'?-6:7
  else if(s.id==='B')f.x+=11
 }
 switch(s.id){
 case 'A': west(-18,-3,50);break
 case 'B': south(8,23);break
 case 'C':
  add(-8,-43,8,-36);add(8,-43,14,-23)
  o.rails=[[-8,-43,-8,-31],[-8,-43,14,-43],[14,-43,14,-23],
   [14,-23,38,-23],o.rails[2],o.rails[5]]
  o.posts.push([-7.6,-42.6],[3,-42.6],[13.6,-42.6],[13.6,-32])
  break
 case 'D': west(-18,-7.8,58.5);break
 case 'E': south(22.85,36.5);break
 case 'F': west(-2,12,50);break
 }
 return {opt,data}
}
function upper(c,s,kind){
 const {group,b,beam,face,mesh,timber,metal,iron,glass,bulb,stone,data}=c
 pondRoof(c)
 const [a,f,h,n]=s.box,y=s.top,w=h-a,d=n-f,m=(a+h)/2,k=(f+n)/2
 const [sx,sz,side,mirror]=s.stair
 const [tx,tz,access]=s.tub
 const {west,east}=planes(data.outdoor)
 // Roof sleepers bridge the pitch. The perimeter apron meets the actual
 // inclined metal roof and steps down to a level cedar soffit at the eave.
 if(s.id!=='D'){
  const plane=s.id==='C'?east:west
  function skirt(x,z,X,Z){
   const p=plane(x,z),q=plane(X,Z)
   face([[x,p-.14,z],[X,q-.14,Z],[X,y-.32,Z],[x,y-.32,z]],metal)
   beam(x,p+.09,z,X,q+.09,Z,.09,.14,iron)
  }
  skirt(a+.08,f+.08,h-.08,f+.08);skirt(a+.08,n-.08,h-.08,n-.08)
  skirt(a+.08,f+.08,a+.08,n-.08);skirt(h-.08,f+.08,h-.08,n-.08)
 }else{
  for(const x of [a+.35,h-.35])for(const z of [f+.34,n-.34]){
   b(x,(y-1.4)/2,z,.52,y-.2,.52,iron)
   b(x,-.12,z,.98,1.22,.98,stone)
   beam(x,y-4.55,z,x,y-1.1,z+(z<k?3:-3),.3,.34,iron)
   beam(x,y-4.55,z,x+(x<m?3:-3),y-1.1,z,.3,.34,iron)
  }
  for(const x of [a+.35,h-.35])b(x,y-1.07,k,.62,.74,d,iron)
  for(let i=0;i<8;i++)b(m,y-.94,f+.65+i*(d-1.3)/7,w,.43,.24,timber)
 }
 b(m,y-.48,k,w,.68,d,iron)
 b(m,y-.805,k,w-.2,.08,d-.2,timber)
 b(m,y-.36,k,w+.035,.29,d+.035,timber)
 for(let i=0;i<d*2;i++)b(m,y-.07,f+.25+i*.5,w,.14,.478,timber)
 // Railings stop at the upper landing, leaving an open 42-inch throat.
 function edge(key,start,end,at){
  const across=key==='S'||key==='N'
  const point=(t,height,off=0)=>across?[t,y+height,at+off]:[at+off,y+height,t]
  const span=(i,j,height,width,thick,material,off=0)=>b(...point((i+j)/2,height,off),across?j-i:width,thick,across?width:j-i,material)
  const screen=s.screen.includes(key),tall=screen?5.6:3.48
  const gate=(side==='z+'&&key==='S')||(side==='x-'&&key==='W')
  const cut=across?sx:sz
  for(const [i,j] of gate?[[start,cut-1.75],[cut+1.75,end]]:[[start,end]]){
   const len=j-i,panels=Math.ceil(len/4.9)
   for(let p=0;p<=panels;p++)b(...point(i+len*p/panels,tall/2),.136,tall,.136,iron)
   span(i,j,.15,.115,.14,iron)
   span(i,j,tall-.06,.164,.122,iron)
   if(screen){
    const slats=Math.ceil(len/.36)
    for(let u=0;u<slats;u++)b(...point(i+(u+.5)*len/slats,tall/2),across?.193:.31,tall-.26,across?.31:.193,u%3?timber:0xb97949)
   }else if(['A','F','E'].includes(s.id)){
    for(let p=0;p<panels;p++)span(i+len*p/panels+.065,i+len*(p+1)/panels-.065,1.75,.047,3.07,glass)
   }else{
    for(let q=1;q<10;q++)span(i,j,.145+q*.318,.033,.037,iron)
   }
  }
  if(key===s.bench){
   const sign=key==='E'?1:-1,u=start+3,v=end-1.4
   span(u,v,.7,1.85,1.33,timber,sign*1.25)
   span(u,v,1.51,1.94,.31,0xffedcf,sign*1.25)
   span(u,v,2.15,.3,1.29,0xe1cdb1,sign*.44)
   for(let i=0;i<2;i++)span(v-2.1-i*2,v-.42-i*2,2.31,.5,1.33,i?0xc07748:0x798473,sign*.87)
  }
 }
 edge('S',a+.1,h-.1,f+.1);edge('N',a+.1,h-.1,n-.1)
 edge('E',f+.1,n-.1,a+.1);edge('W',f+.1,n-.1,h-.1)
 if(s.id==='E'){
  for(const z of [f+.5,n-.5]){
   for(const x of [a+.5,a+10.75])b(x,y+4.25,z,.235,8.5,.235,iron)
   b(a+5.63,y+8.54,z,11.2,.4,.29,iron)
   b(a+5.63,y+8.3,z,10,.06,.069,bulb)
  }
  for(let i=0;i<15;i++)b(a+.38+i*.75,y+8.98,k,.26,.54,d,timber)
 }
 // Circular cedar baffle follows the compact north stair on its outside.
 if(s.id==='F'){
  for(let i=0;i<=23;i++){
   const t=-.31+i*.078, x=sx+3.86*Math.cos(t),z=sz+3.86*Math.sin(t)
   b(x,(levelY+y+3.5)/2,z,.2,y-levelY+3.5,.14,timber).rotation.y=-t
   if(i)for(const q of [levelY+.2,y-.35,y+3.4])beam(x,q,z,sx+3.86*Math.cos(t-.078),q,sz+3.86*Math.sin(t-.078),.21,.11,iron)
  }
 }
 // Weatherproof planter and warm, low-level marker lights.
 const px=s.bench==='E'||s.id==='F'?h-1.35:a+1.24,pz=n-1.29
 mesh(new T.CylinderGeometry(.83,.65,1.42,20),iron,px,y+.72,pz)
 for(let i=0;i<23;i++){
  const ang=i*2.4,r=.4+.37*Math.sin(i*1.05)
  const p=mesh(new T.ConeGeometry(.115,1.24+r,5),[0x88905e,0x647342,0x52684c][i%3],px+r*Math.sin(ang),y+2.01,pz+r*Math.cos(ang))
  p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(r*Math.sin(ang),1,r*Math.cos(ang)).normalize())
 }
 for(const x of [a+.6,h-.6])for(const z of [f+.6,n-.6]){
  b(x,y+.19,z,.22,.38,.22,iron);b(x,y+.4,z,.19,.095,.19,bulb)
 }
 tub({group,x:tx,y,z:tz,kind,side:access})
 spiral({group,x:sx,z:sz,base:levelY,top:y,side,mirror})
}
export function buildSpa(s,kind=s.kind){
 const {data,opt}=prepare(s)
 return build(data,opt,-1,c=>upper(c,s,kind))
}

