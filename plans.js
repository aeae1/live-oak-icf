import {symbol} from './symbols.js'
const line=(x,z,u,v,col='#44584c',sz=.1)=>`<path d="M${x} ${z}L${u} ${v}" fill="none" stroke="${col}" stroke-width="${sz}"/>`
const rect=(x,z,w,d,c)=>`<rect x="${x}" y="${z}" width="${w}" height="${d}" fill="${c}"/>`
const label=(x,z,text,size=1.26,ink='#223c33')=>`<text x="${x}" y="${z}" font-size="${size}" text-anchor="middle" font-weight="600" fill="${ink}" paint-order="stroke" stroke="#fffffa" stroke-width=".48" stroke-linejoin="round">${text}</text>`
export function planView(el,onMove){
 let W,H,scale=1,cx,cz,base=1,l=0,pts=new Map(),svg
 const planToCanvas=({x,z})=>[W/2+(x-cx)*scale,H/2+(z-cz)*scale]
 const pick=(x,z)=>({x:cx+(x-W/2)/scale,z:cz+(z-H/2)/scale,y:11.5*l})
 function draw(){if(!svg)return;svg.setAttribute('viewBox',[cx-W/2/scale,cz-H/2/scale,W/scale,H/scale].join(' '));onMove()}
 function fit(){W=el.clientWidth;H=el.clientHeight;if(!W||!H)return
  base=scale=Math.min((W-26)/(l?57:119),(H-149)/(l?72:89));base=scale=Math.max(1,base)
  cx=l?22:10;cz=l?-14:-6;draw()
 }
 function zoom(factor,x=W/2,y=H/2){
  let a=pick(x,y);scale=Math.min(base*12,Math.max(.55*base,scale*factor));let b=pick(x,y);cx+=a.x-b.x;cz+=a.z-b.z;draw()
 }
 function render(data,opt,level,reset=true){
  l=level;let s=''
  const col='#293b36',edge='#526e68'
  const {rails,posts,wingZ,tip,edge:deckZ}=data.outdoor
  const yardEdge=Math.min(tip,deckZ)
  for(const {x1,z1,x2,z2,l:fl,material:k} of data.slabs)if(fl===l){
   const out=['deck','terrace'].includes(k)
   s+=rect(x1,z1,x2-x1,z2-z1,out?'#eadfcb':k==='garage'?'#e7e8e3':k==='stone'?'#e8e2d6':'#fffdf7')
   // One continuous field of planks or paving across all pieces of the L.
   if(out){
    const spacing=l?.5:3
    for(let j=Math.ceil(z1/spacing)*spacing;j<z2;j+=spacing)s+=line(x1,j,x2,j,'#d1c4ab',.05)
    if(!l)for(let i=Math.ceil(x1/spacing)*spacing;i<x2;i+=spacing)s+=line(i,z1,i,z2,'#d1c4ab',.05)
   }
  }
  if(!l)s+=rect(38,-25,7,5,'#e8e6db')+line(2,wingZ,2,-20,edge,.14)
  for(const {x,z,kind,w,d,rot,v,l:fl} of data.furniture)if(fl===l&&opt.furn)s+=`<g transform="translate(${x} ${z}) rotate(${-rot})">${symbol(kind,w,d,v)}</g>`
  s+=rect(38,-43,7,18,'#e7d2b6')+rect(3.5,-4,8.5,13,'#eee2d0')
  for(let j=0;j<=20;j++)s+=line(38,-43+.9*j,45,-43+.9*j,'#847665',.09)
  for(let j=0;j<=10;j++)s+=line(3.5,-4+.9*j,12,-4+.9*j,'#867c69',.08)
  s+=line(7.75,-4,7.75,5)+line(38,-43,38,-25,edge,.18)+line(45,-43,45,-20,edge,.18)
  // Only the exterior guard line is solid. Keep the connection to the landing open.
  for(const [x,z,X,Z] of rails){
   s+=line(x,z,X,Z,edge,l?.19:.14)
   if(l){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/5.3)
    for(let i=0;i<=n;i++)s+=rect(x+(X-x)*i/n-.16,z+(Z-z)*i/n-.16,.32,.32,col)
   }
  }
  if(!l){
   for(const [x,z] of posts)s+=rect(x-.24,z-.24,.48,.48,col)
   for(const x of [38.3,44.7])for(const z of [-20.35,-24.65])s+=rect(x-.19,z-.19,.38,.38,col)
  }
  s+='<path d="M5.6 -3 V7 H9.9 V-3 M9 -1.85 L9.9 -3 L10.8 -1.85 M41.5 -42 V-26 M40.7 -27.2 L41.5 -26 L42.3 -27.2" fill="none" stroke="#684827" stroke-width=".16"/>'
  for(let {axis,p,a,b,op,t,l:fl} of data.walls)if(fl===l){
   let last=a;s+=`<g transform="${axis==='x'?'translate(0 '+p+')':'matrix(0 1 1 0 '+p+' 0)'}">`
   const wall=(u,e)=>rect(u,-t/2,e-u,t,col)
   for(const [u,e,lo,hi,k,sgn] of op){
    s+=wall(last,u);last=e
    if(k==='door'){
     s+=line(u,0,u,(e-u)*sgn,col,.135)+`<path d="M${u} ${(e-u)*sgn} A${e-u} ${e-u} 0 0 ${sgn===1?0:1} ${e} 0" fill="none" stroke="#82928c" stroke-width=".094"/>`
    }else if(k!=='open'){
     s+=rect(u,-.35,e-u,.7,'#cee0df')+line(u,-.34,e,-.34,edge,.12)+line(u,.34,e,.34,edge,.12)+line(u,0,e,0,edge,.085)
     const n=k==='bay'?1:Math.max(2,Math.round((e-u)/(k==='window'?3:3.8)))
     for(let i=0;i<=n;i++){let x=u+(e-u)*i/n;s+=line(x,-.35,x,.35,col,.125)}
    }
   }
   s+=wall(last,b)+'</g>'
  }
  for(let {x,z,name,id,x1,z1,x2,z2,l:fl} of data.rooms)if(fl===l&&opt.labels){
   if(id==='outside'||id==='exttop'){s+=label(x,z,l?'DN':'UP',1.1);continue}
   let dim=opt.dims&&!['stair','landing','vest'].includes(id)
   if(id==='stair'||id==='landing'){s+=label(7.8,2,l?'DN':'UP',1.12);continue}
   let num=`${x2-x1}′ × ${z2-z1}′`
   const vertical=id==='passage'
   if(vertical)s+=`<g transform="rotate(-90 ${x} ${z})">`
   const available=2*(vertical?Math.min(z-z1,z2-z):Math.min(x-x1,x2-x))-.55
   const letters=name.length*.535+1
   const size=Math.min(available/letters,Math.min(x2-x1,z2-z1)<9||vertical?1.1:1.46)
   const width=Math.min(available,Math.max(letters*size,dim?num.length*.64+1:0))
   s+=`<g opacity=".93"><rect x="${x-width/2}" y="${z-(dim?1.83:1.08)}" rx=".35" width="${width}" height="${dim?3.58:2.15}" fill="#fffffb"/></g>`
   s+=label(x,z+(dim?-.21:.35),name,size)
   if(dim)s+=label(x,z+1.14,num,1.15,'#4c6960')
   if(vertical)s+='</g>'
  }
  if(l){s=s.replace('M9 -1.85 L9.9 -3 L10.8 -1.85','M4.7 -1.85 L5.6 -3 L6.5 -1.85').replace('M40.7 -27.2 L41.5 -26 L42.3 -27.2','M40.7 -40.8 L41.5 -42 L42.3 -40.8')}
  if(opt.dims){
   const dim=(x,z,e,text)=>line(x,z,e,z,edge,.076)+line(x-.36,z+.42,x+.36,z-.42,edge,.12)+line(e-.36,z+.42,e+.36,z-.42,edge,.12)+label((x+e)*.5,z-.59,text,1.27)
   s+=dim(2,yardEdge-2,38,'36′')+dim(l?2:-42,l?15:25,38,l?'36′':'80′')
   if(!l)s+=dim(38,33.2,64,'26′')
   const depth=l?12-wingZ:40
   s+=`<g transform="translate(${l?-1:-45},${l?wingZ:-20}) rotate(90)">${dim(0,0,depth,depth+'′')}</g>`
  }
  s+=label(l?19:-11,yardEdge-5.4,'B A C K Y A R D',1.15,'#707e73')
  s+=label(l?19:3,l?18:29,'S T R E E T',1.15,'#707e73')
  el.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" aria-label="${l?'Upper':'Main'} floor schematic in feet">${s}</svg>`
  svg=el.firstElementChild
  if(reset||!scale)fit();else draw()
 }
 function fingers(){let [a,b]=[...pts.values()];if(!b)return [...a,0];return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])})
 el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;let [x,y,d]=fingers();pts.set(e.pointerId,[e.clientX,e.clientY]);let [u,v,s]=fingers();cx-=(u-x)/scale;cz-=(v-y)/scale;if(s&&d)zoom(s/d,u,v-el.getBoundingClientRect().top);else draw()})
 for(let k of ['lostpointercapture','pointerup','pointercancel'])el.addEventListener(k,e=>pts.delete(e.pointerId))
 el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY-el.getBoundingClientRect().top)},{passive:false})
 return {render,fit,zoom,pick,project:planToCanvas,snapshot:()=>({cx,cz,zoom:scale/base}),restore:p=>{cx=p.cx;cz=p.cz;scale=base*p.zoom;draw()}}
}
