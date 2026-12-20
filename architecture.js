import * as T from './vendor/three.module.min.js'
import {furnish} from './furnish.js'
import {garden} from './garden.js'
import {levelY as Y,site} from './house.js'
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
export function build(data,opt,level){
 const all=level===-1,cut=!all&&!opt.full, deck=opt.deck
 if(!maps)maps={stone:texture('stone'),wood:texture('wood')}
 function finish(name,color,tex,props={}){let m=new T.MeshStandardMaterial({color,roughness:.8,map:maps[tex]||null,...props});m.name=name;return m}
 const stone=finish('stone',0xf2deb9,'stone'),timber=finish('wood',opt.wood==='walnut'?0x93613d:0xd3945c,'wood'),oak=finish('oak',0xe9cea3,'wood')
 const ivory=opt.finish==='warm'?0xf7f0df:opt.finish==='sand'?0xe1c9a6:0xd7dad3,plaster=0xf5f0e5,iron=0x262d31,metal=finish('metal',0x485055,null,{metalness:.19,roughness:.52}),rib=0x2c3439
 const glass=finish('glass',0x86abae,null,{roughness:.13,metalness:.08,transparent:true,opacity:.37,depthWrite:false})
 const colors={ivory,plaster,stone,timber},group=new T.Group()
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
  let last=a
  for(const [u,e,lo,hi,type] of op){
   block(last,u,0,h,colors[k]);block(u,e,0,lo,colors[k]);block(u,e,hi,h,colors[k]);last=e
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
   const cols=type==='entry'?4:Math.max(2,Math.round((e-u)/(type==='window'?3:3.8)))
   block(u,e,lo,hi,glass,.04)
   for(let j=0;j<=cols;j++){let x=u+(e-u)*j/cols;block(x-.075,x+.075,lo,hi,iron,.25)}
   for(let ht of [lo,hi-.15,...(type==='high'?[8.7]:type==='slider'?[]:hi-lo>6?[hi-2.5]:[])])block(u,e,ht,ht+.15,iron,.26)
   if(type==='window'&&hi-lo>9)block(u,e,lo+3.2,lo+3.3,iron,.22)
   if(type==='entry')for(let off of [-.22,.22])block((u+e)/2+off,(u+e)/2+off+.08,2.6,6,timber,.52)
  }
  block(last,end,0,h,colors[k])
 }
 if(opt.furn)for(const {kind,x,z,w,d,rot,v:variant,l} of data.furniture)if(active(l)){
  let m=furnish(T,kind,w,d,variant);m.position.set(x,l*Y+.025,z);m.rotation.y=rot*Math.PI/180;group.add(m)
 }
 // Guard posts, fine infill and a timber cap follow each slope.
 function rail(x,y,z,X,U,Z){
  const dx=X-x,dz=Z-z,dy=U-y,n=Math.ceil(Math.hypot(dx,dz)/5.3)
  for(let i=0;i<=n;i++)b(x+dx*i/n,y+dy*i/n+1.69,z+dz*i/n,.14,3.4,.14,iron)
  for(let i=1;i<=9;i++)beam(x,y+i*.34,z,X,U+i*.34,Z,.032,.032,iron)
  beam(x,y+3.42,z,X,U+3.42,Z,.21,.17,timber)
 }
 if(active(1)){
  rail(2,Y,-20,2,Y,-20-deck);rail(2,Y,-20-deck,38,Y,-20-deck)
  rail(38,Y,-20-deck,38,Y,-25);rail(45,Y,-25,45,Y,-20);rail(38,Y,-20,45,Y,-20)
 }
 if(level===0){
  b(41.5,Y-.46,-22.5,7,.91,5,timber)
  for(let x of [38.3,44.7])for(let z of [-20.35,-24.65])b(x,5.24,z,.38,10.55,.38,iron)
 }
 if(all){
  for(let x of [2.3,20,37.7])b(x,5.22,-19.7-deck,.43,10.5,.43,iron)
  for(let x of [38.3,44.7])for(let z of [-20.35,-24.65])b(x,5.24,z,.38,10.55,.38,iron)
 }
 for(let j=0;j<20;j++)b(41.5,-.55+(Y+.55)*(j+1)/21-.105,-42.55+.9*j,6.96,.21,.92,timber)
 for(let x of [38.16,44.84]){
  beam(x,-.65,-43,x,Y-.47,-25,.25,.63,iron)
  rail(x,-.22,-43,x,Y,-25)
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
  function pendant(x,z,y,hang,w){
   for(let i of [-1,1])b(x+w*i*.37,y+hang/2,z,.045,hang,.045,iron)
   b(x,y,z,w,.39,.43,iron);b(x,y-.206,z,w-.16,.054,.32,bulb)
   for(let k=-2;k<=2;k++)b(x+k*w*.18,y-.34,z,.15,.22,.15,bulb)
  }
  if(opt.furn){
   pendant(22.8,-13,18.1,5.88,5.2);pendant(9.7,-12,6.1,4.68,7.85);pendant(26,-11.5,7.2,3.6,7.7)
   for(let k of [16.75,18.15]){
    b(21.3,k,-4.83,9.7,.15,1.04,timber)
    for(let i of [0,1,2,4,5,8,9]){
     let x=17.35+i*.87
     b(x,k+.34,-4.9,.43,.55,.42,i%3===1?ivory:i%3===2?iron:0x61745b)
     b(x,k+.64,-4.9,.36,.065,.36,0xb48953)
    }
   }
   for(let x of [30.8,32.4]) b(x,5.96,-3.8,1.57,3.8,1.26,timber)
  }
  for(let x of [3,19.03,36.24]){
   b(x,6.58,-20.17,.37,2.24,.33,iron)
   b(x,6.58,-20.365,.23,1.95,.1,bulb)
  }
  // Close partition tops at the upper bedroom and bath ceilings.
  b(24.6,20.99,5.68,25.15,.32,11.36,plaster)
  b(33.25,21.89,-8,8.58,.28,8.4,plaster)
  b(24.42,21.34,-4,16.86,.76,.42,plaster)
  b(29,22.58,-8,.42,1.24,8.42,plaster)
  b(33.4,22.9,-12,9.19,1.9,.42,plaster)
  b(21.21,22.28,-4,10.42,1.46,.42,plaster)
  b(34,21.43,-4,7.22,.97,.42,plaster)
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
  hip(-44,-22,-19.87,22,10.85,14.3);hip(37,-8,66,32,10.9,14.8)
  for(let x of [-21,3]){
   panel([x,14.05,-21.5],[x,14.05,21.6],[-9,20.8,21.6],[-9,20.8,-21.5])
   for(let z=-21.3;z<21.8;z+=1.4)seam(x,14.05,z,-9,20.8,z)
  }
  for(let z of [-20,20])face([[-20,13.95,z],[2,13.95,z],[-9,20.45,z]],ivory)
  b(-19.65,12,0,.7,4,39,ivory);b(1.74,12,0,.55,4,39,ivory)
  // Keep the recess open at the entry.
  b(-.98,12.55,17.52,5.96,3.05,4.96,ivory)
  b(-3.5,12.6,17.41,.99,2.8,4.75,ivory)
  for(let z=-17;z<19;z+=5.5){
   for(let x of [-19.5,1.5])beam(x,13.4,z,-9,19.58,z,.44,.58,timber)
   b(-9,13.35,z,21,.48,.48,timber)
  }
  b(-9,19.74,0,.65,.66,39,timber)
  b(-20.3,10.3,-11.2,3.0,20.6,5.2,stone);b(-20.3,20.64,-11.2,3.84,.28,5.54,ivory);b(-20.3,21.12,-11.2,2.8,.83,4.6,iron);b(-20.3,21.7,-11.2,3.99,.24,5.66,rib)
  b(-18.91,6.6,-10.9,1.65,13.2,7.38,stone)
  b(-31,10.42,0,22,.24,40,plaster);b(51,10.46,12,26,.26,36,plaster)
  b(23.5,10.42,15.9,29,.24,8.2,plaster)
  panel([9,11,21.7],[38.7,11,21.7],[38.7,12.6,11.5],[9,12.6,11.5])
  for(let x=9;x<39;x+=1.3)seam(x,11,21.7,x,12.6,11.5)
  // Slim projecting entry frame
  b(3,11.06,18.5,14,.6,8.7,metal)
  for(let x of [-3.4,9.4]){
   b(x,5.35,21.15,1.45,10.7,1.9,stone);b(x,5.8,22.14,.31,2.8,.18,iron)
   b(x,5.8,22.25,.24,2.54,.09,0xffdc98)
  }
  const high=z=>22.8-z*.11
  for(let x of [2.01,37.99]){
   face([[x,20.9,-20],[x,high(-20)-.32,-20],[x,high(12)-.32,12],[x,20.9,12]],ivory)
  }
  panel([1.2,high(-29),-29],[39.9,high(-29),-29],[39.9,high(14),14],[1.2,high(14),14])
  for(let x=1.32;x<40;x+=1.4)seam(x,high(-29),-29,x,high(14),14)
  for(let x=2.6;x<40;x+=4.95)beam(x,high(-28.8)-.62,-28.8,x,high(13.9)-.62,13.9,.35,.55,timber)
  for(let x of [2.9,19,37.3])b(x,17.74,-20.2,.42,12.6,.44,timber)
 }
 let out=batch(group)
 if(all){let ground=garden(T,site);for(let m of ground.children)m.name='Garden';out.add(ground)}
 return out
}
