// Two roofs with independent axes over an L. The join follows the room edge,
// so a change in depth does not stretch a single roof over the outdoor room.
export function planes(o){
 const [dining,lounge]=o.volumes
 const j=dining.x2,e=dining.x1,front=dining.z1,back=lounge.z1
 const base=o.profile==='inset'?23.3:21.9
 const peak=(a,h,rise,f)=>{
  const ridge=a+f*(h-a)
  return Object.assign(x=>base+rise*(x<ridge?(x-a)/(ridge-a):(h-x)/(h-ridge)),{ridge})
 }
 const west=['ridge','duo'].includes(o.profile)?peak(j,38+Math.min(3.5,o.eave),o.drop,.46):x=>base+o.drop*(x-j)/(38-j)
 // A short flat strip covers the stair where the two arms meet.
 const stair=()=>base
 const low=o.profile==='lantern'?23.85:o.profile==='inset'?21.55:21.7
 const east=['peak','duo'].includes(o.profile)?peak(e-2.25,j+o.eave,o.lift,.49):o.profile==='wing' ? x=>22.3+o.lift*(j-x)/(j-e)
  : (x,z)=>low+o.lift*(-4-z)/(-4-front)
 const height=(x,z)=>x>=j?west(x):z<=-4?east(x,z):base
 return {j,e,front,back,west,east,stair,height}
}

export function pondRoof({data,b,beam,face,panel,seam,timber,metal,iron,ivory,glass,rib}){
 const o=data.outdoor
 const {j,e,front,back,west,east,stair}=planes(o)
 const north=13.8,edge=38+Math.min(3.5,o.eave),south=back-o.eave
 const wingEnd=front-Math.min(o.eave,3.8),wingSide=e-2.25
 const bay=(a,h,n)=>Array.from({length:n+1},(_,i)=>a+(h-a)*i/n)
 const splits=(plane,x,X)=>plane.ridge>Math.min(x,X)&&plane.ridge<Math.max(x,X)
 function line(plane,x,z,X,Z,off,w,t,color){
  if(splits(plane,x,X)){
   const m=plane.ridge
   line(plane,x,z,m,z,off,w,t,color);line(plane,m,z,X,Z,off,w,t,color);return
  }
  beam(x,plane(x,z)-off,z,X,plane(X,Z)-off,Z,w,t,color)
 }
 const post=(x,z,h,k,w,d,c=timber)=>{if(k>h)b(x,(h+k)/2,z,w,k-h,d,c)}
 function slab(p,x,z,X,Z,across){
  if(splits(p,x,X)){
   slab(p,x,z,p.ridge,Z,true);slab(p,p.ridge,z,X,Z,true)
   line(p,p.ridge,z,p.ridge,Z,.88,.56,1.07,timber)
   line(p,p.ridge,z,p.ridge,Z,0,.29,.17,metal)
   return
  }
  panel([x,p(x,z),z],[X,p(X,z),z],[X,p(X,Z),Z],[x,p(x,Z),Z])
  // Eave trim is kept thin. The visible timber comes from the projecting
  // beams and the wood underside rather than an oversized fascia.
  if(across){
   for(let v=z+.55;v<Z-.05;v+=1.42)seam(x,p(x,v),v,X,p(X,v),v)
  }else for(let u=x+.63;u<X-.05;u+=1.42)seam(u,p(u,z),z,u,p(u,Z),Z)
 }
 function rim(p,x,z,X,Z){
  line(p,x,z,X,Z,.2,.13,.42,metal)
  line(p,x,z,X,Z,.4,.145,.09,iron)
 }
 slab(west,j,south,edge,north,true)
 slab(stair,0,-4,j,north,false)
 slab(east,wingSide,wingEnd,j,-4,o.profile==='wing')
 slab(east,wingSide,-4,0,-2.4,o.profile==='wing')
 slab(east,j,wingEnd,j+o.eave,south,o.profile==='wing')
 rim(west,j,south,edge,south)
 rim(west,edge,south,edge,north)
 rim(west,edge,north,j,north)
 rim(east,wingSide,wingEnd,j+o.eave,wingEnd)
 rim(east,j+o.eave,wingEnd,j+o.eave,south)
 rim(east,wingSide,wingEnd,wingSide,-2.4)
 rim(stair,0,-4,0,north)
 rim(stair,0,north,j,north)

 // Infill above the two roof joints. Split a crossing into two triangles
 // instead of winding a face across itself where one slope passes the other.
 function join(x,z,X,Z,p,q){
  const ridge=[p,q].find(r=>splits(r,x,X))?.ridge
  if(ridge!==undefined){join(x,z,ridge,z,p,q);join(ridge,z,X,Z,p,q);return}
  const h=p(x,z)-q(x,z),k=p(X,Z)-q(X,Z)
  const breaks=h*k<0?[0,h/(h-k),1]:[0,1]
  for(let i=1;i<breaks.length;i++){
   const at=t=>[x+t*(X-x),z+t*(Z-z)]
   const [u,v]=at(breaks[i-1]),[U,V]=at(breaks[i])
   const [lo,hi]=p((u+U)/2,(v+V)/2)>q((u+U)/2,(v+V)/2)?[q,p]:[p,q]
   face([[u,lo(u,v)-.36,v],[U,lo(U,V)-.36,V],[U,hi(U,V)-.36,V],[u,hi(u,v)-.36,v]],glass)
   const n=Math.max(1,Math.ceil(Math.hypot(U-u,V-v)/5))
   for(const t of bay(0,1,n)){
    const a=u+(U-u)*t,c=v+(V-v)*t
    post(a,c,lo(a,c)-.45,hi(a,c)-.25,.18,.18,iron)
   }
   line(hi,u,v,U,V,.5,.3,.36,timber)
   line(lo,u,v,U,V,.04,.24,.24,metal)
  }
 }
 join(j,south,j,-4,west,east)
 join(j,south,j+o.eave,south,west,east)
 join(0,-4,j,-4,east,stair)

 // One level door header, tapered upper windows and a continuous rhythm of
 // wood uprights matching the projecting rafter tails seen from the yard.
 function facade(p,x,z,X,Z,divisions,clear=true){
  if(splits(p,x,X)){
   const n=Math.max(1,Math.round(divisions/2))
   facade(p,x,z,p.ridge,z,n,clear);facade(p,p.ridge,z,X,Z,Math.max(1,divisions-n),clear);return
  }
  const base=20.43,top=(x,z)=>p(x,z)-.34
  const pts=[[x,base,z],[X,base,Z],[X,top(X,Z),Z],[x,top(x,z),z]]
  face(pts,clear?glass:ivory)
  if(!clear)return
  line(p,x,z,X,Z,.585,.48,.5,timber)
  beam(x,base+.04,z,X,base+.04,Z,.29,.12,iron)
  for(const f of bay(0,1,divisions)){
   const a=x+(X-x)*f,c=z+(Z-z)*f
   post(a,c,11.48,top(a,c),.41,.41)
  }
 }
 const ns=Math.max(3,Math.round((38-j)/8)),ne=Math.max(2,Math.round((j-e)/8))
 const nd=Math.max(1,Math.round((back-front)/8)),nw=Math.max(3,Math.round((11-back)/8))
 facade(west,j,back+.3,37.55,back+.3,ns)
 facade(west,37.55,back+.3,37.55,11.5,nw)
 facade(east,e+.47,front+.3,j,front+.3,ne)
 facade(east,j-.29,front+.3,j-.29,back+.43,nd)
 facade(east,e+.5,front+.3,e+.5,-4,0,false)
 facade(east,e+.5,-4.5,2.55,-4.5,0,false)
 facade(stair,2.5,-4,2.5,11.5,0,false)
 facade(stair,2.3,11.5,j,11.5,0,false)
 facade(west,j,11.5,37.6,11.5,0,false)
 for(const x of bay(j+.22,37.55,ns))line(west,x,south+.18,x,north-.18,.74,.44,.78,timber)
 for(const z of bay(back+.38,11.51,nw))line(west,j,z,edge-.2,z,.77,.42,.85,timber)
 for(const x of bay(e+.47,j-.29,ne))line(east,x,wingEnd+.2,x,-4,.72,.39,.72,timber)
 for(const z of bay(front+.35,back+.4,nd)){
  line(east,wingSide+.18,z,z<south?j+o.eave-.18:j,z,.76,.39,.8,timber)
 }
 for(let z=back+6;z< -4;z+=7)line(east,wingSide+.2,z,j,z,.76,.39,.8,timber)
 // Optional shading is below the sloping roof and stays clear of the sliders.
 const len=11-back
 if(o.shade==='fins'){
  for(const z of bay(back+.7,10.7,nw*2))post(38.52,z,20.43,west(37.55)-.45,1.36,.16)
 }else if(o.shade==='arbor'||o.shade==='brow'){
  const end=38+Math.min(o.westEdge-38.3,o.shade==='arbor'?8:6)
  for(const z of bay(back+.3,10.8,nw))beam(37.8,20.55,z,end,20.55,z,.23,.33,iron)
  if(o.shade==='arbor'){
   for(const z of bay(back,11,Math.ceil(len/.89)))b((end+38)/2,20.91,z,end-38,.39,.19,timber)
   b(end,20.56,(back+11)/2,.2,.34,len,iron)
  }else panel([37.9,21,back],[end,20.9,back],[end,20.9,11],[37.9,21,11])
 }
}
