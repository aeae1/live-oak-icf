import {pondRoof,planes} from './pondroof.js?v=6'
// Upper-level standing-seam roofs. Coordinates are feet, including ordinates in
// the roof sections. Repeating an x value draws a vertical clerestory step.
const X=0.2, U=39.8, street=13.55, skin=.36
const unique=a=>[...new Set(a)].sort((a,b)=>a-b)
const spans=list=>list.slice(1).map((e,i)=>[list[i],e])
const centers=(a,e,spacing)=>{
 const n=Math.max(1,Math.round((e-a)/spacing))
 return Array.from({length:n},(_,i)=>a+(i+.5)*(e-a)/n)
}
function section(data){
 const {volumes,profile:id}=data.outdoor
 const joints=volumes.slice(1).map(r=>r.x1)
 const joint=joints.sort((a,b)=>Math.abs(a-20)-Math.abs(b-20))[0]??19
 const valley=Math.min(27,Math.max(13,joint))
 let points,pitch=0,eave=1.65
 switch(id){
  case 'cross':
   points=[[X,24],[U,24]];eave=2.2;break
  case 'southSlope':
   points=[[X,26.5],[U,26.5]];pitch=-.175;eave=3.5;break
  case 'westlight':
   points=[[X,25.8],[25,23.97],[25,30.6],[U,27.52]];pitch=-.038;eave=2.1;break
  case 'twin':
   points=[[X,24.15],[(X+valley)/2,32.2],[valley,24.15],[(U+valley)/2,30.3],[U,24.15]]
   eave=1.4;break
  case 'clerestory':
   points=[[X,24],[13.5,25.6],[13.5,30.1],[25.5,31.4],[25.5,26.2],[U,24]]
   pitch=-.037;break
  case 'mono':
   points=[[X,24],[U,32.4]]
   pitch=-.036;eave=2.15;break
  case 'boxes':
   points=[[X,28.05],[14,28.05],[14,24.85],[29,24.85],[29,26.85],[U,26.85]]
   eave=1.1;break
  case 'spine':
   points=[[X,24],[15,33],[U,24]]
   pitch=-.034;break
  case 'offset':
   points=[[X,24],[23,32.3],[23,27.4],[U,24.1]]
   pitch=-.04;eave=2;break
  case 'barn':
   points=[[X,24],[12.6,34.25],[25,24],[U,24.8]]
   eave=1.12;break
  case 'saw':
   points=[[X,23.75],[13.4,29.65],[13.4,23.75],[26.6,29.65],[26.6,23.75],[U,29.65]]
   eave=1.35;break
  case 'hip':
   points=[[X,24],[20,31.92],[U,24]]
   eave=2.15;break
  case 'fold':
   points=[[X,29.7],[10.7,24.45],[23.5,31.25],[34,25],[U,27.05]]
   pitch=-.05;eave=1.8;break
  case 'plate':
   points=[[X,25.25],[U,25.25]]
   pitch=-.07;eave=2.2;break
  default:
   points=[[X,29.15],[valley,24.1],[U,29.8]]
   pitch=-.048;eave=2.16
 }
 const strips=[]
 const back=Math.min(...volumes.map(v=>v.z1))-eave
 for(let [[a,h],[e,k]] of spans(points)){
  if(e<=a)continue
  const slope=(k-h)/(e-a)
  // The hip is the minimum of the side rake and the two roof end planes.
  const planes=[[slope,pitch,h-a*slope]]
  if(id==='cross')planes.splice(0,1,[0,.39,24-back*.39],[0,-.39,24+street*.39])
  if(id==='hip')planes.push([0,.4,24-back*.4],[0,-.4,24+street*.4])
  const y=(x,z)=>Math.min(...planes.map(([m,n,c])=>m*x+n*z+c))
  strips.push({a,e,planes,y,slope})
 }
 const strip=x=>strips.find(p=>x<=p.e+1e-5)??strips.at(-1)
 const overhang=x=>Math.min(...volumes.filter(r=>x>=r.x1-1.801&&x<=r.x2+1.801).map(r=>r.z1))-eave
 const edges=unique([X,U,...volumes.flatMap(v=>[v.x1-1.8,v.x2+1.8]).filter(x=>x>X+.01&&x<U-.01)])
 const runs=[]
 for(let [a,e] of spans(edges)){
  const z=overhang((a+e)/2)
  if(runs.length&&runs.at(-1).z===z)runs.at(-1).e=e
  else runs.push({a,e,z})
 }
 return {id,strips,strip,volumes,overhang,runs}
}
export function ceiling(data,x,z){
 if(data.outdoor.pond)return planes(data.outdoor).height(x,z)-skin
 return section(data).strip(x).y(x,z)-skin
}

// Clip an xz rectangle to one face of a hipped roof. This also handles an
// eave which steps in and out along the deck edge without crossing the glass.
function clip(poly,[a,b,c],[u,v,w]){
 const signed=([x,z])=>(a-u)*x+(b-v)*z+c-w
 const out=[]
 poly.forEach((p,j)=>{
  const q=poly[(j+1)%poly.length],f=signed(p),g=signed(q)
  if(f<=.000001)out.push(p)
  if((f<-.000001&&g>.000001)||(g<-.000001&&f>.000001)){
   const t=f/(f-g)
   out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])
  }
 })
 return out
}
// Points where a profile changes along any plan line, for accurate trim,
// transom heads, beams and seams under the pitched and hipped roofs.
function along(p,x,z,u,v){
 const cuts=[0,1]
 for(let i=0;i<p.planes.length;i++)for(let j=0;j<i;j++){
  const [m,n,c]=p.planes[i].map((val,k)=>val-p.planes[j][k])
  const t=-(m*x+n*z+c)/(m*(u-x)+n*(v-z))
  if(t>.00001&&t<.99999)cuts.push(t)
 }
 const path=[]
 for(let t of unique(cuts)){
  const a=x+(u-x)*t,b=z+(v-z)*t
  const prev=path.at(-1)
  if(!prev||Math.hypot(a-prev[0],b-prev[2])>.0001)path.push([a,p.y(a,b),b])
 }
 return path
}

export function roofStudy({data,b,beam,face,panel,seam,timber,metal,iron,ivory,stone,glass,rib}){
 if(data.outdoor.pond)return pondRoof({data,b,beam,face,panel,seam,timber,metal,iron,ivory,stone,glass,rib})
 const {id,strips,strip,volumes,runs}=section(data)
 const cap=(x,z)=>strip(x).y(x,z)-skin
 const lower=([x,y,z],d)=>[x,y-d,z]
 const column=(x,z,lo,hi,w,d,c)=>{if(hi>lo+.01)b(x,(lo+hi)/2,z,w,hi-lo,d,c)}
 const band=(p,x,z,u,v,h,w,t,c)=>{
  for(const [a,q] of spans(along(p,x,z,u,v)))beam(...lower(a,h),...lower(q,h),w,t,c)
 }
 const screen=id==='boxes'||id==='plate'
 const truss=id==='barn'||id==='twin'||id==='spine'
 const portal=id==='offset'||id==='fold'||id==='valley'
 for(let r of runs)for(let p of strips){
  const a=Math.max(r.a,p.a),e=Math.min(r.e,p.e),z=r.z
  if(e-a<.001)continue
  const rect=[[a,z],[e,z],[e,street],[a,street]]
  if(id!=='hip'&&id!=='cross'){
   panel(...rect.map(([x,k])=>[x,p.y(x,k),k]))
  }else for(const plane of p.planes){
   let poly=rect
   for(const other of p.planes)if(plane!==other)poly=clip(poly,plane,other)
   if(poly.length<3)continue
   const top=poly.map(([x,k])=>[x,p.y(x,k),k]),soffit=top.map(pt=>lower(pt,skin))
   face(top,metal);face(soffit.slice().reverse(),timber)
   top.forEach((pt,i)=>{
    const j=(i+1)%top.length
    face([pt,top[j],soffit[j],soffit[i]],rib)
    if(Math.abs(pt[0]-top[j][0])>.01&&Math.abs(pt[2]-top[j][2])>.01)seam(...pt,...top[j])
   })
  }
  // Standing seams follow the rake on the open gables. Cedar purlins run at
  // right angles and remain visible from the lounge and outdoor dining space.
  if(Math.abs(p.slope)>.095&&id!=='hip'){
   for(const k of centers(z,street,1.38))seam(a,p.y(a,k),k,e,p.y(e,k),k)
  }else{
   for(const x of centers(a,e,1.34))for(const [A,B] of spans(along(p,x,z,x,street)))seam(...A,...B)
  }
  for(const x of centers(a,e,4.55))band(p,x,z+.08,x,street-.12,.645,.31,.6,timber)
  band(p,a,z+.08,e,z+.08,.255,.2,.51,rib)
  band(p,a,street-.08,e,street-.08,.285,.22,.55,rib)
  for(const k of centers(z,street,11.2))band(p,a,k,e,k,.87,.35,.43,timber)
  if(screen){
   band(p,a,z+.36,e,z+.36,.75,.57,.98,id==='boxes'?ivory:timber)
   band(p,a,z+.23,e,z+.23,1.31,.3,.18,iron)
  }else{
   band(p,a,z+.52,e,z+.52,.73,.44,.75,timber)
   if(portal)band(p,a,z+.22,e,z+.22,.33,.12,.2,iron)
  }
 }
 // Close and trim the exposed ends of the eaves.
 for(let [i,r] of runs.entries()){
  for(let [x,neighbor] of [[r.a,runs[i-1]],[r.e,runs[i+1]]]){
   const end=neighbor?.z??street
   if(end-r.z<.01)continue
   const p=strip(x+(x===r.a?.001:-.001))
   band(p,x,r.z,x,end,.26,.15,.52,iron)
   if(screen)band(p,x+(x===r.a?.29:-.29),r.z,x+(x===r.a?.29:-.29),end,.8,.53,.86,id==='boxes'?ivory:timber)
  }
 }
 // Between unequal roof planes run a continuous high strip of glass, framed
 // in cedar. Equal-height joins receive a ridge trim or a dark valley gutter.
 for(let [left,right] of spans(strips)){
  const x=left.e,start=Math.max(...runs.filter(r=>x>=r.a-.0001&&x<=r.e+.0001).map(r=>r.z))
  const lo=left.y(x,0)<right.y(x,0)?left:right,hi=lo===left?right:left
  if(hi.y(x,0)-lo.y(x,0)<.03){
   band(left,x,start,x,street,-.025,.23,.16,metal)
   band(left,x,start,x,street,.8,.47,.88,timber)
  }else{
   const head=z=>hi.y(x,z)-skin
   const sill=z=>lo.y(x,z)-.02
   face([[x,sill(start),start],[x,sill(street),street],[x,head(street),street],[x,head(start),start]],glass)
   for(let z of [start,...centers(start,street,4.1),street])column(x,z,sill(z),head(z),.29,.23,timber)
   band(hi,x,start,x,street,.57,.36,.43,timber)
   band(lo,x,start,x,street,-.09,.24,.2,iron)
  }
 }
 // Walk each exterior wall only. Split at every ridge and height jump, then
 // fill to the underside of the roof with a glazed transom or solid return.
 for(const w of data.walls){
  if(w.l!==1||w.t<.55)continue
  const side=w.axis==='z',clear=w.mat==='timber',base=11.5+w.h-.025
  const point=u=>side?[w.p,u]:[u,w.p]
  let cuts=side?[w.a,w.b]:[w.a,...strips.map(p=>p.a).filter(x=>x>w.a+.01&&x<w.b-.01),w.b]
  for(let [a,e] of spans(cuts)){
   if(e-a<.001)continue
   const p=strip(point((a+e)/2)[0])
   const path=along(p,...point(a),...point(e))
   for(let [s,t] of spans(path)){
    const [x,h,z]=s,[u,k,v]=t
    const glassBand=clear&&Math.max(h,k)-base>(data.outdoor.sw?.54:1.48)
    const high=lower(s,skin-.02),end=lower(t,skin-.02)
    const front=[[x,base,z],[u,base,v],end,high]
    if(glassBand){
     face(front,glass)
     const n=Math.max(1,Math.round(Math.hypot(u-x,v-z)/4))
     for(let j=0;j<=n;j++){
      const f=j/n
      column(x+(u-x)*f,z+(v-z)*f,base,h+(k-h)*f-skin,.17,.17,iron)
     }
     beam(...lower(s,.55),...lower(t,.55),.27,.42,timber)
     beam(x,base+.06,z,u,base+.06,v,.21,.15,iron)
    }else{
     const material=clear?timber:ivory
     const layer=d=>front.map(([X,Y,Z])=>[X+(side?d:0),Y,Z+(side?0:d)])
     const A=layer(-w.t/2),B=layer(w.t/2)
     face(A,material);face(B.slice().reverse(),material)
     for(let j of [0,1])face([A[j],B[j],B[3-j],A[3-j]],material)
    }
   }
  }
 }
 // Keep the walking line on both sides of the patio open. All the piers,
 // slats, knee braces and collar ties live on the facade or above the doors.
 for(const {x1:a,x2:e,z1:z} of volumes){
  const c=z+.32,w=e-a
  for(const sign of [1,-1]){
   const edge=sign===1?a:e, x=edge+sign*.33
   const pier=(screen||id==='hip'||id==='spine')&&(edge===2||edge===38)
   column(x,c,11.5,cap(x,c),pier?.93:.58,pier?.95:.63,pier?stone:timber)
   if(portal&&w>6){
    const u=x+sign*2.13
    beam(x,cap(x,c)-3.04,c-.29,u,cap(u,c)-.42,c-.29,.27,.37,timber)
   }
   if(!data.outdoor.sw&&(screen||id==='mono')&&edge===38&&w>6){
    for(let i=1;i<=4;i++){
     const u=x+sign*(.5+i*.37)
     column(u,z-.1,11.54,cap(u,c)-.5,.11,.37,timber)
    }
   }
  }
  if(truss){
   b((a+e)/2,22.86,c-.23,w,.39,.45,timber)
   for(let [l,r] of spans(strips)){
    const x=l.e
    if(l.slope<=0||r.slope>=0||x<a+1||x>e-1)continue
    const h=cap(x,c)-.47
    column(x,c-.23,22.85,h,.36,.39,timber)
    for(const u of [x-(x-a)*.62,x+(e-x)*.62])
     beam(x,23.05,c-.23,u,cap(u,c)-.37,c-.23,.16,.24,iron)
   }
  }
 }

 if(!data.outdoor.sw)return
 const {shade}=data.outdoor,z=volumes.at(-1).z1
 // The transom rail, cedar columns and thin eave continue around the corner.
 // All shading sits above the sliders and leaves the deck edge open.
 const len=11-z
 b(38.04,20.59,(z+11)/2,.46,.24,len,timber)
 for(const k of [z+.42,0,10.93]){
  column(37.74,k,11.5,cap(37.74,k),.48,.48,timber)
 }
 if(shade==='arbor'){
  const end=Math.min(46.6,data.outdoor.westEdge-.35)
  for(const k of [z+.5,(z+10)/2,10]){
   beam(37.91,21.36,k,end,21.36,k,.37,.48,iron)
   beam(37.93,20.68,k,end-4.16,21.28,k,.17,.19,iron)
  }
  for(const x of [38.24,end-.3])b(x,21.63,(z+10)/2,.27,.38,len-.55,iron)
  for(const k of centers(z,10.8,.81))b((38+end)/2,21.99,k,end-38,.38,.17,timber)
 }else if(shade==='brow'){
  const w=Math.min(6.25,data.outdoor.westEdge-39),x=38+w
  panel([37.6,21.72,z-1.7],[x,21.37,z-1.7],[x,21.37,11.7],[37.6,21.72,11.7])
  for(const k of centers(z-1,11.4,3.5))beam(37.79,21.18,k,x-.17,20.84,k,.25,.34,timber)
  b(x,21.09,(z+10)/2,.17,.58,len+2.5,iron)
 }else if(shade==='fins'){
  for(const k of centers(z+.6,10.98,3.9)){
   const depth=1.23+.27*Math.sin(k*.73)
   column(38+depth/2,k,20.9,cap(37.5,k),depth,.15,timber)
  }
 }
}
