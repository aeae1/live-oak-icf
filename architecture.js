import {wildRoof} from './wildroof.js?v=6'
import {wildGarden} from './wildgarden.js?v=6'
import {arrival,garageFront} from './front.js?v=6'
import {gardenStairs} from './stairs.js?v=6'
import {ceiling,roofStudy} from './roofs.js?v=6'
import * as T from './vendor/three.module.min.js'
import {furnish} from './furnish.js'
import {shadeStructure} from './shade.js?v=2'
import {garden} from './garden.js?v=6'
import {dining} from './dining.js?v=2'
import {levelY as Y,site} from './house.js?v=6'
const v=(x,y,z)=>new T.Vector3(x,y,z),boxGeo=new T.BoxGeometry()
const paint=new Map()
function mat(color){
 if(color.isMaterial)return color
 if(!paint.has(color))paint.set(color,new T.MeshStandardMaterial({color,roughness:.81}))
 return paint.get(color)
}
// Per-finish batching. Bake physical texture coordinates and vertex colors in world space.
function batch(group){
 let out=new T.Group(),sets=new Map()
 group.updateMatrixWorld(true)
 group.traverse(m=>{
  if(!m.isMesh)return
  const a=m.material,k=a.transparent?'glass':a.name||'base'
  if(!sets.has(k))sets.set(k,[])
  sets.get(k).push(m)
 })
 for(const [k,ms] of sets){
  let n=0,q=0
  for(const m of ms){let g=m.geometry;n+=g.attributes.position.count;q+=g.index?.count||g.attributes.position.count}
  const P=new Float32Array(3*n),N=new Float32Array(3*n),C=new Float32Array(3*n),U=new Float32Array(2*n),I=new Uint32Array(q)
  const pos=v(),norm=v(),M=new T.Matrix3()
  let j=0,i=0
  for(let m of ms){
   const {attributes:a,index:b}=m.geometry, n=a.position.count
   M.getNormalMatrix(m.matrixWorld)
   if(b){for(let h=0;h<b.count;h++)I[j++]=i+b.array[h]}else for(let h=0;h<n;h++)I[j++]=i+h
   for(let h=0;h<n;h++,i++){
    pos.fromBufferAttribute(a.position,h).applyMatrix4(m.matrixWorld).toArray(P,i*3)
    norm.fromBufferAttribute(a.normal,h).applyNormalMatrix(M).toArray(N,i*3)
    m.material.color.toArray(C,i*3)
    U[2*i]=(Math.abs(norm.x)>.7?pos.z:pos.x)/10;U[2*i+1]=(Math.abs(norm.y)>.7?pos.z:pos.y)/10
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,buf,sz] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(name,new T.BufferAttribute(buf,sz))
  g.setIndex(new T.BufferAttribute(I,1))
  let material=k==='base'?new T.MeshStandardMaterial({roughness:.77}):ms[0].material.clone()
  material.vertexColors=true;material.color.set(0xffffff);material.side=T.DoubleSide
  let obj=new T.Mesh(g,material);obj.name=k;obj.castShadow=k!=='glass';obj.receiveShadow=true;out.add(obj)
 }
 return out
}
function texture(kind) {
 let canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),size=512;canvas.width=canvas.height=size
 let seed=1929;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 ctx.fillStyle='#d6cec1';ctx.fillRect(0,0,size,size)
 const plank=kind!=='stone', rows=plank?18:12
 for(let i=0;i<rows;i++){
  let x=-rand()*120,h=size/rows,y=i*h
  while(x<size){
   let w=plank?300+rand()*320:52+rand()*86
   let c=Math.floor((plank?218:215)+rand()*(plank?35:40))
   ctx.fillStyle='rgb('+c+','+(c-rand()*7)+','+(c-rand()*14)+')'
   ctx.fillRect(x,y,w-1,h-1)
   if(plank)for(let g=0;g<30;g++){
    ctx.fillStyle='rgba(67,34,16,'+rand()*.13+')';ctx.fillRect(x+rand()*w*.25,y+rand()*h,w*rand()*.75,rand()*1.25)
   }
   x+=w
  }
 }
 let data=ctx.getImageData(0,0,size,size)
 for(let i=0;i<data.data.length;i+=4){let d=(rand()-.5)*(plank?15:34);for(let j=0;j<3;j++)data.data[i+j]+=d}
 ctx.putImageData(data,0,0)
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
let maps
export function build(data,opt,level,upperRoof=roofStudy){
 const modern=data.outdoor.modern,all=level===-1,cut=!all&&!opt.full, projection=opt.projection??12
 const pond=data.outdoor.pond,wild=data.outdoor.wild
 const yard=-20-projection, ridge=20.55
 const high=(x,z)=>{
  const dx=Math.abs(x-ridge)
  switch(opt.roof){
   case 'gable':return 26.35+6*Math.max(0,1-dx/19.35)
   case 'butterfly':return 26.35+dx*.255
   case 'flat':return 26.35
   default:return 25.45-(z+20)*.11
  }
 }
 if(!maps)maps={stone:texture('stone'),wood:texture('wood')}
 function finish(name,color,tex,props={}){let m=new T.MeshStandardMaterial({color,roughness:.8,map:maps[tex]||null,...props});m.name=name;return m}
 const stone=finish('stone',0xf2deb9,'stone'),timber=finish('wood',opt.wood==='walnut'?0x93613d:0xd3945c,'wood'),oak=finish('oak',0xe9cea3,'wood')
 const siding=pond&&finish('wood',opt.wood==='walnut'?0x735949:0x958171,'wood')
 const ivory=opt.finish==='warm'?0xf7f0df:opt.finish==='sand'?0xe1c9a6:0xd7dad3,plaster=0xf5f0e5,iron=0x262d31,metal=finish('metal',0x485055,null,{metalness:.19,roughness:.52}),rib=0x2c3439
 const glass=finish('glass',0x86abae,null,{roughness:.13,metalness:.08,transparent:true,opacity:.225,depthWrite:false})
 const colors={ivory,plaster,stone,timber,wood:timber,char:wild&&finish('wood',0x403f3c,'wood')},group=new T.Group()
 function mesh(g,c,x=0,y=0,z=0){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);group.add(m);return m}
 function b(x,y,z,w,h,d,c){const m=mesh(boxGeo,c,x,y,z);m.scale.set(w,h,d);return m}
 function beam(x,y,z,u,t,s,width,height,c){
  let a=v(x,y,z),e=v(u,t,s),offset=e.clone().sub(a)
  let m=b((x+u)/2,(y+t)/2,(z+s)/2,width,height,offset.length(),c)
  m.quaternion.setFromUnitVectors(v(0,0,1),offset.normalize());return m
 }
 function face(points,c){
  let p=[];for(let i=1;i<points.length-1;i++)p.push(...points[0],...points[i],...points[i+1])
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();mesh(g,c)
 }
 const active=l=>all||l===level
 for(const {l,x1,z1,x2,z2,material:k} of data.slabs)if(active(l)){
  let t=l?.9:.62,top=l*Y
  if(k==='deck'){
   b((x1+x2)/2,top-.52,(z1+z2)/2,x2-x1,.8,z2-z1,iron)
   let count=Math.ceil((z2-z1)*2)
   for(let i=0;i<count;i++)b((x1+x2)/2,top-.065,z1+(z2-z1)*(i+.5)/count,x2-x1,.13,(z2-z1)/count-.018,timber)
   for(let x=x1+.5;x<x2;x+=2)b(x,top-.94,(z1+z2)/2,.24,.42,z2-z1,timber)
   // The inboard beam continues behind stair openings where the guard stops.
   // The side beams on the little balcony pick up the corner columns below.
   if(pond&&all){
    b((x1+x2)/2,10.24,z1+.41,x2-x1,.74,.61,iron)
    if(x1>=38)b(x2-.41,10.25,(z1+z2)/2,.62,.72,z2-z1,iron)
    if(x1===data.outdoor.volumes[0].x1){
     for(const x of [x1+.41,x2-.41])b(x,10.25,(z1+z2)/2,.62,.72,z2-z1,iron)
    }
   }
  } else{
   let c=k==='floor'?oak:k==='garage'?0xc6c6bd:0xe6dac4
   b((x1+x2)/2,top-t/2,(z1+z2)/2,x2-x1,t,z2-z1,c)
   if(k==='terrace'||k==='stone'){
    for(let x=x1+3;x<x2;x+=3)b(x,.008,(z1+z2)/2,.025,.014,z2-z1,0xb4a995)
    for(let z=z1+3;z<z2;z+=3)b((x1+x2)/2,.008,z,x2-x1,.014,.025,0xb4a995)
   }
  }
 }
 for(const w of data.walls)if(active(w.l)){
  let {axis,p,a,b:end,op,t,h,mat:k,l}=w
  const zDir=axis==='z',y=l*Y,max=cut?Math.min(h,3.6):h
  const block=(x1,x2,low,top,c,d=t,off=0)=>{
   top=Math.min(top,max);if(x2-x1<.001||top<=low)return
   let mid=(x1+x2)/2,span=x2-x1
   b(zDir?p+off:mid,y+(top+low)/2,zDir?mid:p+off,zDir?d:span,top-low,zDir?span:d,c)
  }
  // Horizontal boards return into the jambs, leaving light plaster inside.
  // The last course runs across the door heads to the rim of the upper deck.
  const solid=(start,stop,low,top)=>{
   block(start,stop,low,top,colors[k])
   if(wild&&w.dir&&['wood','char'].includes(k)){
    const pitch=k==='wood'?.82:.73
    const col=k==='wood'?0x805335:0x232629
    for(let a=start+.26;a<stop-.05;a+=pitch)block(a,a+.052,low,top,col,.104,w.dir*(t/2+.01))
   }
   if(!w.cladding||stop<=start||top<=low)return
   const direction=zDir?1:-1
   if(zDir){
    if(start===a)start=-20
    stop=Math.min(stop,12)
   }
   const distance=t/2+.04
   block(start,stop,low,top,iron,.06,direction*(distance-.015))
   const course=10.6/18
   for(let i=Math.floor(low/course);i*course<Math.min(top,max);i++){
    const y=Math.max(low,i*course),cap=Math.min(top,(i+1)*course-.024)
    block(start,stop,y,cap,siding,.069,direction*distance)
   }
  }
  let last=a
  for(const [u,e,lo,hi,type] of op){
   solid(last,u,0,h);solid(u,e,0,lo);solid(u,e,hi,h);last=e
   if(type==='open')continue
   if(type==='door'){
    if(!cut){block(u,e,0,hi,timber,.14);block(e-.46,e-.19,3,3.14,iron,.34)}
    continue
   }
   if(type==='bay'){
    block(u,e,0,hi,iron,.18)
    for(let j=0;j<8;j++)block(u+.04,e-.04,.04+j*hi/8,(j+1)*hi/8,0x414749,.23)
    for(let j=0;j<4;j++)block(u+.55,u+2,.8+j*2,2.04+j*2,0x8fa3a3,.27)
    continue
   }
   const highGlass=type==='panorama'||type==='high'
   const lowHead=pond&&l===1&&highGlass
   if(w.cladding){
    const reveal=(zDir?1:-1)*(t/2+.075)
    for(const j of [u,e])block(j-.085,j+.085,lo,hi+.1,iron,.16,reveal)
    block(u-.12,e+.12,hi,hi+.12,iron,.24,reveal)
    if(lo>0)block(u-.12,e+.12,lo-.1,lo,iron,.24,reveal)
   }
   const cols=type==='entry'?4:Math.max(2,Math.round((e-u)/(type==='window'?3:3.8)))
   block(u,e,lo,hi,glass,.04)
   for(let j=0;j<=cols;j++){let x=u+(e-u)*j/cols;block(x-.075,x+.075,lo,hi,iron,.25)}
   for(let ht of [lo,hi-.15,...(lowHead?[]:highGlass?[8.85]:type==='slider'?[]:hi-lo>6?[hi-2.5]:[])])block(u,e,ht,ht+.15,iron,.26)
   if(highGlass){
    if(lowHead)block(u,e,hi,h,timber,t+.06)
    else block(u,e,9,9.24,timber,.36)
    // Slim offset pulls at the meeting rail leave both sight lines clear.
    if(lo===0){
     const split=u+(e-u)*Math.ceil(cols/2)/cols
     const safeLanding=!wild||!zDir||[-2,2].every(dz=>data.slabs.some(s=>s.material==='deck'&&s.x1<=p+.45&&s.x2>=p+.45&&s.z1<=split+dz&&s.z2>=split+dz))
     if(safeLanding)for(let dir of [-1,1]){
      let x=split+dir*.18
      block(x-.033,x+.033,2.55,4.15,iron,.34)
      for(let h of [2.61,4.04])block(Math.min(x,split),Math.max(x,split),h,h+.058,iron,.3)
     }
    }
   }
   if(type==='window'&&hi-lo>9)block(u,e,lo+3.2,lo+3.3,iron,.22)
   if(type==='entry')for(let off of [-.22,.22])block((u+e)/2+off,(u+e)/2+off+.08,2.6,6,timber,.52)
  }
  solid(last,end,0,h)
 }
 if(opt.furn)for(const {kind,x,z,w,d,rot,v:variant,l} of data.furniture)if(active(l)){
  let m=kind==='dining'&&variant===4?dining(T):furnish(T,kind,w,d,variant);m.position.set(x,l*Y+.025,z);m.rotation.y=rot*Math.PI/180;group.add(m)
 }
 // Guard posts, fine infill and a timber cap follow each slope.
 function rail(x,y,z,X,U,Z){
  if(opt.solar)return
  const dx=X-x,dz=Z-z,dy=U-y,n=Math.ceil(Math.hypot(dx,dz)/5.3)
  for(let i=0;i<=n;i++)b(x+dx*i/n,y+dy*i/n+1.69,z+dz*i/n,.14,3.4,.14,iron)
  if((z< -19||data.outdoor.sw&&x>=37.9)&&opt.rail==='glass'){
   for(let i=0;i<n;i++){
    const pt=(k,h)=>[x+dx*k/n,y+dy*k/n+h,z+dz*k/n]
    face([pt(i,.19),pt(i+1,.19),pt(i+1,3.32),pt(i,3.32)],glass)
   }
   beam(x,y+.12,z,X,U+.12,Z,.13,.18,iron)
  }else if((z< -19||data.outdoor.sw&&x>=37.9)&&opt.rail==='picket'){
   const m=Math.ceil(Math.hypot(dx,dz)/.37)
   for(let i=1;i<m;i++)b(x+dx*i/m,y+dy*i/m+1.69,z+dz*i/m,.058,3.4,.058,iron)
   beam(x,y+.19,z,X,U+.19,Z,.09,.1,iron)
  }else for(let i=1;i<=9;i++)beam(x,y+i*.34,z,X,U+i*.34,Z,.032,.032,iron)
  beam(x,y+3.42,z,X,U+3.42,Z,.21,.17,timber)
 }
 if(active(1))for(const [x,z,X,Z] of data.outdoor.rails)rail(x,Y,z,X,Y,Z)
 if(!modern&&level===0)b(41.5,Y-.46,-22.5,7,.91,5,timber)
 if(active(0)){
  const post=(x,z,d)=>{
   let h=cut?3.6:10.59
   b(x,h/2,z,d,h,d,iron)
   b(x,.155,z,d+.17,.31,d+.17,stone)
  }
  for(let [x,z] of data.outdoor.posts)post(x,z,pond ? .38 : .46)
  if(!modern)for(let x of [38.3,44.7])for(let z of [-20.35,-24.65])post(x,z,.38)
 }
 if(all){
  // Projecting dining floor and the deck read as one cedar-lined canopy below.
  for(const [x,z,X,Z] of data.outdoor.rails){
   if(!modern&&x>=38&&X>=38)continue
   const a=(x+X)/2,c=(z+Z)/2
   b(a,10.33,c,Math.max(.27,Math.abs(x-X)),.59,Math.max(.27,Math.abs(z-Z)),iron)
   b(a,11.02,c,Math.max(.12,Math.abs(x-X)),.48,Math.max(.12,Math.abs(z-Z)),timber)
  }
  if(modern){
   for(const v of data.outdoor.volumes){
    if(v.z1>=-20)continue
    const a=(v.x1+v.x2)/2,w=v.x2-v.x1,d=-20-v.z1,z=v.z1+d/2
    b(a,10.5,z,w,.2,d,timber)
    b(a,10.11,v.z1+.4,w,.69,.55,iron)
    for(let x=v.x1+.45;x<=v.x2;x+=3.72)b(x,10.18,z,.31,.48,d,timber)
   }
  }else{
  b(10,10.5,yard+projection/2,16,.2,projection,timber)
  b(10,10.11,yard+.4,16,.69,.55,iron)
  for(let x of [2.4,6.2,10,13.8,17.6])b(x,10.16,yard+projection/2,.36,.49,projection,timber)
 }
 }
 if(modern)gardenStairs({data,opt,all,level,b,beam,rail,face,iron,timber,stone,glass})
 else{
 for(let j=0;j<20;j++)b(41.5,-.55+(Y+.55)*(j+1)/21-.105,-42.55+.9*j,6.96,.21,.92,timber)
 for(let x of [38.16,44.84]){
  beam(x,-.65,-43,x,Y-.47,-25,.25,.63,iron)
  rail(x,-.22,-43,x,Y,-25)
 }
 }
 for(let j=0;j<10;j++){
  b(5.68,(j+1)*Y/20-.11,-3.55+j*.9,3.9,.22,.93,timber)
  b(9.82,(19-j)*Y/20-.11,-3.55+j*.9,3.9,.22,.93,timber)
 }
 b(7.75,Y/2-.16,7,8.3,.32,4,timber)
 for(let x of [4.4,7.1,8.4,11.1])beam(x,x<8?.02:Y-.5,-4,x,Y/2-.35,5,.2,.4,iron)
 rail(7.6,0,-4,7.6,Y/2,5);rail(7.9,Y,-4,7.9,Y/2,5)
 if(all){
  // Lighting, pantry shelves and millwork
  const bulb=finish('light',0xffeac8,null,{emissive:0xffcb79,emissiveIntensity:1.8})
  function pendant(x,z,y,hang,w,cross=false){
   const along=(u,h,width,height,depth,c)=>cross?b(x,h,z+u,depth,height,width,c):b(x+u,h,z,width,height,depth,c)
   for(let i of [-1,1]){
    const offset=w*i*.37,u=cross?x:x+offset,v=cross?z+offset:z
    const d=hang??(modern?ceiling(data,u,v)+.04-y:high(u,v)-.32-y)
    along(offset,y+d/2,.045,d,.045,iron)
    along(offset,y+d-.08,.3,.13,.3,iron)
   }
   along(0,y,w,.39,.43,iron);along(0,y-.206,w-.16,.054,.32,bulb)
   for(let k=-2;k<=2;k++)along(k*w*.18,y-.34,.15,.22,.15,bulb)
  }
  if(opt.furn){
   const table=data.furniture.find(m=>m.l===1&&m.kind==='dining')
   if(table)pendant(table.x,table.z,17.9,null,7.45,Math.abs(table.rot)===90)
   if(wild){
    for(const f of data.furniture.filter(f=>!f.l&&f.v!==3&&['dining','island'].includes(f.kind))){
     const h=f.kind==='dining'?6.4:7.25
     pendant(f.x,f.z,h,10.66-h,f.w*.64,Math.abs(f.rot)===90)
    }
   }else{
   pendant(9.7,-12,6.1,4.68,7.85);pendant(26,-11.5,7.2,3.6,7.7)
   }
   if(!modern)for(let x of [4.3,8.1,11.9,15.7])b(x,10.355,yard+projection*.55,.38,.11,.38,bulb)
   const bar=data.furniture.find(m=>m.l===1&&m.kind==='counter'&&Math.abs(m.rot)===90)
   if(bar){
    const {x,z,w}=bar, sign=bar.rot/90, end=z-w/2
    // Shallow shelves above the sink, with ceramics and a small coffee station.
    for(let k of [16.65,18.12]){
     b(x-.69*sign,k,z,1.08,.15,w-.14,timber)
     b(x-.34*sign,k-.09,z,.075,.04,w-.33,bulb)
     const count=Math.floor(w/1.08)
     for(let i=0;i<count;i++){
      if(i%4===1)continue
      let u=end+(i+.7)*w/count,h=.43+.10*((i+Math.floor(k))%4)
      mesh(new T.CylinderGeometry(.224,.249,h,10),i%3===1?ivory:i%3===2?iron:0x809373,x-.57*sign,k+.075+h*.5,u)
      mesh(new T.CylinderGeometry(.224,.224,.06,10),0xbe905d,x-.57*sign,k+.1+h,u)
     }
    }
    let c=end+.88
    b(x-.25*sign,15.18,c,1.22,1.29,1.16,iron)
    b(x+.42*sign,15.54,c,.35,.44,1.11,0xc0bbb2)
    b(x+.42*sign,14.64,c,.54,.12,1.12,0xbab8b2)
    for(let i of [-1,1])mesh(new T.CylinderGeometry(.175,.144,.32,10),ivory,x+.48*sign,14.86,c+i*.24)
   }
   if(!wild)for(let x of [30.8,32.4]) b(x,5.96,-3.8,1.57,3.8,1.26,timber)
  }
  if(data.outdoor.sw){
   for(const z of [-18.37,-6.76,3.7,10.53]){
    b(38.16,6.48,z,.33,2.04,.4,iron)
    b(38.365,6.48,z,.11,1.72,.245,bulb)
   }
   b(37.94,10.21,-4,1.14,.49,32,iron)
   for(let z=-18.5;z<11;z+=4.85)b(38.63,10.36,z,.48,.14,.48,bulb)
  }
  for(let x of wild?[2.97,19.8,37.35]:pond?[-8.52,3,19.03,36.24]:[3,19.03,36.24]){
   b(x,6.58,-20.17,.37,2.24,.33,iron)
   b(x,6.58,-20.365,.23,1.95,.1,bulb)
  }
  // Close partition tops at the upper bedroom and bath ceilings.
  b(24.6,pond?20.47:20.99,5.68,25.15,.32,11.36,plaster)
  if(modern){
   const {x1,x2,z1,z2}=data.rooms.find(r=>r.id==='upperbath')
   b((x1+x2)/2,pond?20.47:21.93,(z1+z2)/2,x2-x1+.34,.28,z2-z1+.34,plaster)
  }else{
  b(33.25,21.89,-8,8.58,.28,8.4,plaster)
  b(29,22.58,-8,.42,1.24,8.42,plaster)
  b(33.4,22.9,-12,9.19,1.9,.42,plaster)
  b(34,21.43,-4,7.22,.97,.42,plaster)
  }
  // Pitched roof skins, seamed metal, fascias and cedar soffits.
  const panel=(p,q,s,r)=>{
   face([p,q,s,r],metal);let down=[p,q,s,r].map(([x,y,z])=>[x,y-.36,z])
   face(down.slice().reverse(),timber)
   for(let i=0;i<4;i++)face([[p,q,s,r][i],[p,q,s,r][(i+1)%4],down[(i+1)%4],down[i]],rib)
  }
  const seam=(x,y,z,X,H,Z)=>beam(x,y+.038,z,X,H+.038,Z,.064,.085,rib)
  function hip(a,c,end,d,y,h){
   let mid=(a+end)/2,dr=(end-a)*.42
   if(d-c<end-a){let z=(c+d)/2,dx=(d-c)*.42
    panel([a,y,c],[end,y,c],[end-dx,h,z],[a+dx,h,z]);panel([end,y,d],[a,y,d],[a+dx,h,z],[end-dx,h,z])
    for(const x of [a,end]){let u=x===a?x+dx:x-dx;face([[x,y,c],[x,y,d],[u,h,z]],metal);b(x,y-.19,z,.13,.4,d-c,rib);for(let t=c+1;t<d;t+=1.3){let f=1-Math.abs(t-z)/((d-c)/2);seam(x,y,t,x+(u-x)*f,y+(h-y)*f,t)}}
    for(let x=a+.7;x<end;x+=1.35){let f=Math.min(1,(x-a)/dx,(end-x)/dx);for(let e of [c,d])seam(x,y,e,x,y+(h-y)*f,e+(z-e)*f)}
    return
   }
   for(let x of [a,end]){
    panel([x,y,c],[x,y,d],[mid,h,d-dr],[mid,h,c+dr])
    for(let z=c+.8;z<d;z+=1.34){let f=Math.min(1,(z-c)/dr,(d-z)/dr);seam(x,y,z,x+(mid-x)*f,y+f*(h-y),z)}
   }
   for(let z of [c,d]){let q=z===c?c+dr:d-dr;face([[a,y,z],[end,y,z],[mid,h,q]],metal);b(mid,y-.18,z,end-a,.4,.14,rib)
    for(let x=a+.75;x<end;x+=1.35){let f=1-Math.abs(x-mid)/(mid-a);seam(x,y,z,x,y+(h-y)*f,z+f*(q-z))}
    for(let x of [a,end])seam(x,y,z,mid,h,q)
   }
  }
  if(wild){
   const ctx={data,opt,hip,face,b,beam,panel,seam,timber,metal,stone,ivory,iron,rib,bulb,glass,plaster}
   wildRoof(ctx);garageFront(ctx)
   const [x,z]=data.outdoor.entry
   const style=Number(opt.form)%3
   const w=style===2?9.4:10.65,depth=style===1?6.5:4.6
   b(x,10.01,z+depth/2,w,.43,depth,metal)
   b(x,9.72,z+depth/2,w-.22,.16,depth-.18,timber)
   for(let dx of [-1,1]){
    const cx=x+dx*(w/2-.39),cz=z+depth-.48
    if(style!==0)b(cx,4.81,cz,.69,9.64,.73,style===1?timber:iron)
    if(style!==1)for(let j=0;j<5;j++)b(cx,4.81,z+.46+.66*j,.37,9.62,.226,timber)
    b(x+dx*3.9,9.6,z+2,.32,.1,.37,bulb)
   }
   b(x,4.54,z-.39,3.6,9.08,.34,timber)
   b(x+1.27,4.51,z-.153,.122,4.86,.16,iron)
   b(x,-.2,z+depth*.5,w,.38,depth,stone)
  }else{
  hip(-44,-22,-19.87,22,10.85,14.3);if(!data.outdoor.sw)hip(37,-8,66,32,10.9,14.8)
  // The street gable now ends at the north wall of the dining wing.
  // Only a low strip over the hearth remains between that wing and the hip.
  if(pond){
   const east=data.outdoor.volumes[0].x1
   panel([-20.1,10.95,-21],[east,10.95,-21],[east,11.32,-4],[-20.1,11.32,-4])
   for(let x=-19.5;x<east;x+=1.4)seam(x,10.95,-21,x,11.32,-4)
   b((-20+east)/2,10.46,-12,20+east,.28,16,plaster)
   b((-20+east)/2,10.62,-20.96,20+east,.66,.15,rib)
   // Close only the exposed gable. The rest abuts the solid wing return.
   const edge=x=>[x,20.53-Math.abs(x+9)*.56,-4]
   face([[-20,10.6,-4],[east,10.6,-4],edge(east),...(east> -9?[edge(-9)]:[]),edge(-20)],ivory)
   for(const x of [-21,2]){
    const y=20.8-Math.abs(x+9)*.5625
    panel([x,y,-4],[x,y,21.6],[-9,20.8,21.6],[-9,20.8,-4])
    for(let z=-3.8;z<21.6;z+=1.4)seam(x,y,z,-9,20.8,z)
   }
   b(-19.65,12.15,7.75,.7,4.3,23.5,ivory)
   b(1.72,12.15,7.75,.54,4.3,23.5,ivory)
  }else{
   for(let x of [-21,3]){
    panel([x,14.05,-21.5],[x,14.05,21.6],[-9,20.8,21.6],[-9,20.8,-21.5])
    for(let z=-21.3;z<21.8;z+=1.4)seam(x,14.05,z,-9,20.8,z)
   }
   face([[-20,13.95,-20],[2,13.95,-20],[-9,20.45,-20]],ivory)
   b(-19.65,12,0,.7,4,39,ivory);b(1.74,12,0,.55,4,39,ivory)
  }
  face([[-20,13.95,20],[2,13.95,20],[-9,20.45,20]],ivory)
  // Keep the recess open at the entry.
  b(-.98,12.55,17.52,5.96,3.05,4.96,ivory)
  b(-3.5,12.6,17.41,.99,2.8,4.75,ivory)
  for(let z=pond?-2.5:-17;z<19;z+=5.5){
   for(let x of [-19.5,1.5])beam(x,13.4,z,-9,19.58,z,.44,.58,timber)
   b(-9,13.35,z,21,.48,.48,timber)
  }
  b(-9,19.74,pond?7.75:0,.65,.66,pond?23.5:39,timber)
  b(-20.3,10.3,-11.2,3.0,20.6,5.2,stone);b(-20.3,20.64,-11.2,3.84,.28,5.54,ivory);b(-20.3,21.12,-11.2,2.8,.83,4.6,iron);b(-20.3,21.7,-11.2,3.99,.24,5.66,rib)
  b(-18.91,6.6,-10.9,1.65,13.2,7.38,stone)
  b(-31,10.42,0,22,.24,40,plaster);if(!data.outdoor.sw)b(51,10.46,12,26,.26,36,plaster)
  b(23.5,10.42,15.9,29,.24,8.2,plaster)
  const e=data.outdoor.sw?38:38.7
  panel([9,11,21.7],[e,11,21.7],[e,12.6,11.5],[9,12.6,11.5])
  for(let x=9;x<(data.outdoor.sw?38:39);x+=1.3)seam(x,11,21.7,x,12.6,11.5)
  if(modern)arrival({data,hip,face,b,beam,panel,seam,timber,metal,stone,ivory,iron,rib,bulb})
  else{
  // Slim projecting entry frame
  b(3,11.06,18.5,14,.6,8.7,metal)
  for(let x of [-3.4,9.4]){
   b(x,5.35,21.15,1.45,10.7,1.9,stone);b(x,5.8,22.14,.31,2.8,.18,iron)
   b(x,5.8,22.25,.24,2.54,.09,0xffdc98)
  }
  }
  }
  if(modern)upperRoof({data,opt,group,rail,mesh,bulb,b,beam,face,panel,seam,timber,metal,iron,ivory,stone,glass,rib})
  else{
  // Both roof arms share a single profile. Split at the ridge and at the
  // inside corner so every face stays planar, including the butterfly valley.
  const canopy=yard-4, split=21.6
  const top=(x,z)=>[x,high(x,z),z]
  const atX=x=>x<=split?canopy:-26
  for(let [x,X] of [[1.2,ridge],[ridge,split],[split,39.9]]){
   const z=atX((x+X)/2)
   panel(top(x,z),top(X,z),top(X,14),top(x,14))
   beam(x,high(x,z)-.48,z+.13,X,high(X,z)-.48,z+.13,.32,.36,iron)
  }
  if(opt.roof==='gable'||opt.roof==='butterfly'){
   for(let z=canopy+.35;z<14;z+=1.38){
    seam(1.2,high(1.2,z),z,ridge,high(ridge,z),z)
    let x=z<-26?split:39.9
    seam(ridge,high(ridge,z),z,x,high(x,z),z)
   }
   seam(ridge,high(ridge,canopy),canopy,ridge,high(ridge,14),14)
  }else for(let x=1.4;x<39.9;x+=1.42)seam(x,high(x,atX(x)),atX(x),x,high(x,14),14)
  for(let x of [1.64,5.1,9.86,14.3,17.72,ridge,24.8,29.25,33.64,37.57,39.4]){
   const z=atX(x)+.18
   beam(x,high(x,z)-.62,z,x,high(x,13.88)-.62,13.88,.36,.57,timber)
  }
  // Finish the space between each upper exterior wall and the raking soffit.
  // Continue the glazing over the dining and lounge transoms on high roofs.
  for(const w of data.walls){
   if(w.l!==1||w.t<.6)continue
   const side=w.axis==='z',base=Y+w.h-.024,clear=w.mat==='timber'
   const coord=(u,y,off=0)=>side?[w.p+off,y,u]:[u,y,w.p+off]
   const cap=(u,off=0)=>high(...(side?[w.p+off,u]:[u,w.p+off]))-.345
   const stops=(!side&&w.a<ridge&&w.b>ridge)?[w.a,ridge,w.b]:[w.a,w.b]
   for(let i=1;i<stops.length;i++){
    const a=stops[i-1],e=stops[i]
    const pane=clear&&Math.max(cap(a),cap(e))-base>1.68
    const row=off=>[coord(a,base,off),coord(e,base,off),coord(e,cap(e,off),off),coord(a,cap(a,off),off)]
    if(pane){
     face(row(0),glass)
     const n=Math.max(1,Math.round((e-a)/4.6))
     for(let j=0;j<=n;j++){
      const u=a+(e-a)*j/n
      beam(...coord(u,base),...coord(u,cap(u)),.16,.16,iron)
     }
     beam(...coord(a,cap(a)-.12),...coord(e,cap(e)-.12),.24,.24,iron)
    }else{
     const L=row(-w.t/2),R=row(w.t/2),finish=clear?timber:ivory
     face(L,finish);face(R.slice().reverse(),finish)
     for(let q of [0,1])face([L[q],R[q],R[3-q],L[3-q]],finish)
    }
   }
  }
  for(let [x,z] of [[2.42,yard+.31],[17.7,yard+.31],[17.81,-19.62],[37.36,-19.56]]){
   const h=high(x,z)-Y-.37
   b(x,Y+h/2,z,.65,h,.66,timber)
  }
 }
 }
 if(all&&!modern)shadeStructure(data,opt,b,{timber,ivory,stone,iron})
 let out=batch(group)
 if(all&&!opt.solar&&opt.landscape!==false){let ground=wild?wildGarden(T,data):garden(T,{...site,garage:data.garage||site.garage,open:modern});for(let m of ground.children)m.name='Garden';out.add(ground)}
 return out
}
