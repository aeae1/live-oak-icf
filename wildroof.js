import {planes} from './pondroof.js?v=6'
// Pavilion roofs. In a local section u follows the pitch and v follows
// the ridge. The same section generates the soffit, glazing and exposed frame.
const plate=10.6
const overlap=(a,b)=>a.x1<b.x2&&a.x2>b.x1&&a.z1<b.z2&&a.z2>b.z1
function subtract(a,b){
 if(!overlap(a,b))return [a]
 const x1=Math.max(a.x1,b.x1),x2=Math.min(a.x2,b.x2)
 return [{...a,x2:x1},{...a,x1:x2},{...a,x1,x2,z2:b.z1},{...a,x1,x2,z1:b.z2}]
  .filter(r=>r.x2-r.x1>.001&&r.z2-r.z1>.001)
}
const local=(r,turn)=>turn?[r.z1,r.z2,r.x1,r.x2]:[r.x1,r.x2,r.z1,r.z2]
function eaves(r,others,wanted){
 const [a,h,c,d]=r,room=[wanted,wanted,wanted,wanted]
 // Reserve half of any narrow gap for the neighbor's eave. At a common
 // wall the roofing stops on the joint, even if the room is staggered.
 for(const [A,H,C,D] of others){
  const gaps=[a-H,A-h,c-D,C-d]
  for(let i=0;i<4;i++){
   if(gaps[i]<0||Math.max(...(i<2?gaps.slice(2):gaps.slice(0,2)))>=wanted*2)continue
   room[i]=Math.min(room[i],Math.max(0,.5*gaps[i]-.12))
  }
 }
 return room
}
function section(type,a,h){
 const span=h-a,m=(a+h)/2,base=11.32
 const rise=Math.min(8.6,span*.306)
 switch(type){
  case 'gableZ':case 'gableX':return [[a,base],[m,base+rise],[h,base]]
  case 'saltbox':return [[a,base],[a+.325*span,base+rise*1.09],[h,base]]
  case 'lantern':{
   const left=m-.17*span,right=m+.17*span
   return [[a,base],[left,12.48],[left,15.87],[right,15.87],[right,12.48],[h,base]]
  }
  case 'butterfly':{
   const lift=Math.min(5,span*.186)
   return [[a,base+lift],[a+.42*span,base],[h,base+lift*.74]]
  }
  default:{
   const peak=base+Math.min(6.4,span*.214)
   return type==='shedN'||type==='shedW'?[[a,base],[h,peak]]:[[a,peak],[h,base]]
  }
 }
}
export function wildRoof(ctx){
 const {data,b,beam,face,panel,seam,metal,iron,rib,glass,timber,stone,ivory,plaster}=ctx
 streetWall(ctx)
 const {wings}=data.outdoor
 const upper=data.slabs.filter(s=>s.l===1)
 // The gap in the second floor belongs to the stairwell, not a flat roof.
 const reserved=[...upper,{x1:3.5,x2:12,z1:-4,z2:9}]
 function chimneys(r,peak){
  // Keep the flue over its actual hearth and off the second-story deck.
  for(const f of data.furniture.filter(f=>!f.l&&f.kind==='fireplace')){
   const {x,z}=f
   if(x<=r.x1||x>=r.x2||z<=r.z1||z>=r.z2)continue
   const along=Math.abs(f.rot)===90,w=along?1.88:4.88,l=along?4.88:1.88
   if(upper.some(s=>overlap(s,{x1:x-w/2-.3,x2:x+w/2+.3,z1:z-l/2-.3,z2:z+l/2+.3})))continue
   const top=peak+2.74
   b(x,(top+8.85)/2,z,w,top-8.85,l,stone)
   b(x,top+.105,z,w+.36,.21,l+.36,ivory)
   b(x,top+.54,z,w-.34,.68,l-.34,iron)
   b(x,top+.97,z,w+.53,.2,l+.53,rib)
  }
 }
 for(const r of wings){
  const core=r.role==='core',link=r.role==='link'
  const flat=core||link||r.roof==='flat'
  const turn=['gableX','shedN','shedS'].includes(r.roof)||
    (['lantern','butterfly'].includes(r.roof)||flat)&&r.z2-r.z1<r.x2-r.x1
  const box=local(r,turn),[a,h,c,d]=box
  const neighbors=[...wings.filter(w=>w!==r),...upper,data.garage].filter(Boolean)
  const adjacent=neighbors.map(w=>local(w,turn))
  const [u0,u1,v0,v1]=eaves(box,adjacent,core ? .96 : link ? 1.36 : 1.76)
  const A=a-u0,H=h+u1,C=c-v0,D=d+v1
  const pt=(u,y,v)=>turn?[v,y,u]:[u,y,v]
  const trim=(u,y,v,w,t,l,color)=>b(...pt(u,y,v),turn?l:w,t,turn?w:l,color)
  const dark=r.mat==='char',warm=r.mat==='wood'
  const finish=dark?0x373939:warm?timber:r.mat==='stone'?stone:ivory
  if(flat){
   const top=core?10.88:link?11.08:11.24
   const [x1,x2,z1,z2]=turn?[C,D,A,H]:[A,H,C,D]
   let pieces=[{x1,x2,z1,z2}]
   for(const u of core?reserved:upper)pieces=pieces.flatMap(p=>subtract(p,u))
   for(const p of pieces){
    const w=p.x2-p.x1,l=p.z2-p.z1,x=(p.x1+p.x2)/2,z=(p.z1+p.z2)/2
    b(x,top-.185,z,w,.37,l,metal)
    b(x,top-.392,z,w-.001,.048,l-.001,timber)
    const along=w>l,n=Math.ceil((along?w:l)/1.56)
    for(let j=0;j<n;j++){
     const k=(j+.5)/n
     if(along)seam(p.x1+k*w,top,p.z1,p.x1+k*w,top,p.z2)
     else seam(p.x1,top,p.z1+k*l,p.x2,top,p.z1+k*l)
    }
   }
   // Thin charcoal edge with a warm reveal underneath the link canopy.
   function edge(u,v,w,l){
    trim(u,top-.195,v,w,.51,l,rib)
    trim(u,top-.505,v,w,.105,l,link?timber:iron)
   }
   if(u0>.1)edge(A,(C+D)/2,.14,D-C)
   if(u1>.1)edge(H,(C+D)/2,.14,D-C)
   if(v0>.1)edge((A+H)/2,C,H-A,.14)
   if(v1>.1)edge((A+H)/2,D,H-A,.14)
   if(!core)trim((a+h)/2,10.675,(c+d)/2,h-a-.14,.39,d-c-.14,link?iron:finish)
   if(!core&&!link)chimneys(r,top)
   continue
  }

  // Keep the bathroom and dressing room enclosed below the vault while
  // allowing daylight from the high windows to reach the sleeping area.
  if(r.role==='suite')for(const s of data.rooms||[]){
   if(s.l||!['bath','closet'].includes(s.id)||!overlap(s,r))continue
   b((s.x1+s.x2)/2,10.52,(s.z1+s.z2)/2,s.x2-s.x1-.19,.31,s.z2-s.z1-.19,plaster||ivory)
  }
  const profile=section(r.roof,a,h)
  chimneys(r,Math.max(...profile.map(([u,y])=>y)))
  const ends=[[c,1,v0],[d,-1,v1]]
  // Panels above door height follow the slopes exactly. A tight timber
  // screen gives the sleeping rooms a more private band of high windows.
  // A short connector may abut just one bay. Only close the part of the
  // clerestory that would actually look into the next room or its roof.
  function light(p,q,y,Y,v,side,rake,open){
   const high=t=>y+(Y-y)*(t-p)/(q-p)
   let runs=[[p,q,true]]
   if(!open)for(const box of adjacent){
    const [l,r,t,b]=rake?box:[box[2],box[3],box[0],box[1]]
    const gap=side>0?v-b:t-v
    if(gap<-.01||gap>.91||r<=p||l>=q)continue
    runs=runs.flatMap(([i,j,clear])=>!clear||j<=l||i>=r?[[i,j,clear]]:
     [[i,l,true],[Math.max(l,i),Math.min(j,r),false],[r,j,true]].filter(([a,b])=>b>a))
   }
   for(const [i,j,clear] of runs)infill(i,j,high(i),high(j),v,side,rake,clear&&j-i>1.8)
  }
  function infill(p,q,y,Y,v,side,rake,open){
   const point=(t,k,off=0)=>rake?pt(t,k,v-side*off):pt(v-side*off,k,t)
   const high=t=>y+(Y-y)*(t-p)/(q-p)-.33
   const clear=open&&Math.max(y,Y)>12.3
   const fin=clear&&['suite','study'].includes(r.role)&&r.mat!=='stone'
   const outline=[point(p,plate),point(q,plate),point(q,high(q)),point(p,high(p))]
   face(outline,clear?glass:finish)
   if(!clear)return
   beam(...point(p,plate+.055),...point(q,plate+.055),.26,.14,iron)
   beam(...point(p,high(p)-.105),...point(q,high(q)-.105),.22,.24,iron)
   const count=Math.max(1,Math.round((q-p)/(fin ? .83 : 4.7)))
   for(let j=0;j<=count;j++){
    const u=p+(q-p)*j/count,top=high(u),slat=fin&&j!==0&&j!==count
    const w=slat ? .115 : .175,l=slat ? .34 : .175
    b(...point(u,(plate+top)/2,slat ? .18 : 0),rake!==turn?w:l,top-plate,rake!==turn?l:w,slat?timber:iron)
   }
  }
  for(const [u,y,side,space] of [[a,profile[0][1],1,u0],[h,profile.at(-1)[1],-1,u1]]){
   light(c,d,y,y,u+side*.062,side,false,space>.25)
  }
  const frames=Math.max(1,Math.round((d-c)/6.2))
  for(let i=1;i<profile.length;i++){
   const [p,y]=profile[i-1],[q,Y]=profile[i]
   if(p===q){
    // A continuous clerestory on each side of the raised monitor.
    const lo=Math.min(y,Y),hi=Math.max(y,Y)-.33
    face([pt(p,lo,c),pt(p,lo,d),pt(p,hi,d),pt(p,hi,c)],glass)
    for(let k=0;k<=frames;k++)trim(p,(lo+hi)/2,c+k*(d-c)/frames,.32,hi-lo,.25,timber)
    for(const z of [lo,hi])trim(p,z,(c+d)/2,.32,.21,d-c,iron)
    continue
   }
   const height=u=>y+(Y-y)*(u-p)/(q-p)
   const raised=r.roof==='lantern'&&y===Y
   const P=p===a?A:raised?p-.8:p,Q=q===h?H:raised?q+.8:q
   const line=(u,v,off=0)=>pt(u,height(u)-off,v)
   panel(line(P,C),line(Q,C),line(Q,D),line(P,D))
   const n=Math.ceil((D-C)/1.4)
   for(let j=0;j<n;j++){
    const v=C+(j+.5)*(D-C)/n
    seam(...line(P,v),...line(Q,v))
   }
   if(p!==a&&!raised)trim(p,y+.05,(C+D)/2,.27,.145,D-C,iron)
   for(const [v,side,space] of ends){
    light(p,q,y,Y,v+side*.062,side,true,space>.25)
    if(space>.25){
     const verge=v-side*space
     beam(...line(P,verge,.235),...line(Q,verge,.235),.16,.43,iron)
     beam(...line(P,verge+side*.33,.527),...line(Q,verge+side*.33,.527),.33,.38,timber)
    }
   }
   for(let j=0;j<=frames;j++){
    const v=c+.39+j*(d-c-.78)/frames
    beam(...line(P+.14,v,.60),...line(Q-.14,v,.60),.34,.51,timber)
   }
   for(const u of [P,Q])if((u===A&&u0>.1)||(u===H&&u1>.1)||raised){
    trim(u,height(u)-.21,(C+D)/2,.12,.47,D-C,iron)
    trim(u+(u===P ? .32 : -.32),height(u)-.53,(C+D)/2,.29,.31,D-C,timber)
   }
  }
 }
}

// The glazing stays tied to the bedrooms and landing in plan. Treat its
// upper wall as part of the material composition of each pavilion group.
function streetWall({data,opt,b,face,stone,timber,iron,ivory}){
 const wall=data.walls?.find(w=>w.l===1&&w.axis==='x'&&w.p===11.5)
 if(!wall)return
 const {west,height,j}=planes(data.outdoor)
 const top=x=>height(x,12.13)-.41
 const openings=wall.op.map(([a,h,y,k])=>[a,h,y+11.5,k+11.5])
 const [landing,first,last]=openings
 const start=2.16,end=37.72,base=11.08
 const char=0x343638,groove=0x232628
 const style=[0,1,2,3,4,5,1,2,3,0,4,5,0,2,1,4,2,5,0,1,3,4,5,2][Number(opt?.form)-113]??0
 function trim(x,X,y,Y,z,depth,color){
  if(X>x&&Y>y)b((x+X)/2,(y+Y)/2,z+depth/2,X-x,Y-y,depth,color)
 }
 // Sweep around openings. Each solid return meets the actual rake above.
 function skin(a,h,color,fluted=false){
  const xs=[...new Set([a,h,j,west.ridge,...openings.flatMap(([x,X])=>[x,X])])].filter(x=>x>=a&&x<=h).sort((x,y)=>x-y)
  for(let i=1;i<xs.length;i++){
   const x=xs[i-1],X=xs[i],window=openings.find(([l,r])=>x>=l&&X<=r)
   const lo=window?window[3]:base
   if(window)trim(x,X,base,window[2],11.94,.19,color)
   trim(x,X,lo,20.42,11.94,.19,color)
   const edge=[x,X,X,x].map((u,k)=>[u,k<2?20.42:top(u)])
   const row=z=>edge.map(([u,y])=>[u,y,z])
   face(row(12.13),color)
   for(const k of [1,3]){
    const l=(k+1)%4
    face([row(11.49)[k],row(11.49)[l],row(12.13)[l],row(12.13)[k]],color)
   }
  }
  if(fluted){
   const n=Math.ceil((h-a)/.68)
   for(let i=0;i<n;i++){
    const x=a+(h-a)*(i+.5)/n
    const window=openings.find(([l,r])=>x>l-.07&&x<r+.07)
    const batten=(y,Y)=>trim(x-.048,x+.048,y,Y,12.115,.086,color===char?groove:0x96613e)
    if(window)batten(base,window[2])
    batten(window?window[3]:base,top(x)-.05)
   }
  }
 }
 function frame([x,X,y,Y],material,depth,t=.23){
  const z=12.04
  trim(x-t,x,y,Y,z,depth,material)
  trim(X,X+t,y,Y,z,depth,material)
  trim(x-t,X+t,Y,Y+t,z,depth+.09,material)
  trim(x-t,X+t,y-t,y,z,depth,material)
  trim(x-t-.07,X+t+.07,Y+t,Y+t+.085,z,depth+.19,iron)
  trim(x-t-.05,X+t+.05,y-t-.07,y-t,z,depth+.08,iron)
 }
 function fins(x,X,y,Y,n,color){
  for(let i=0;i<n;i++){
   const u=x+(X-x)*(i+.5)/n
   trim(u-.077,u+.077,y,Y,12.18,.59,color)
  }
 }
 if(style===0||style===2){
  // A continuous timber gable face with contrasting deep window jambs.
  skin(start,end,style===0?char:timber,true)
  for(const op of openings)frame(op,style===0?timber:iron,op===landing ? .86:1.22,style===0 ? .34:.205)
  trim(start,end,base-.08,base+.26,12.06,.39,iron)
 }else if(style===1||style===5){
  // Two bedrooms share a single shadow box. A solid wall behind the
  // central slats keeps the rooms separate.
  skin(start,12.36,style===1?stone:char,style===5)
  frame(landing,style===1?iron:timber,1.06)
  const [x,X]=[first[0],last[1]],y=first[2],Y=first[3]
  trim(first[1],last[0],y,Y,11.93,.31,iron)
  fins(first[1],last[0],y,Y,13,timber)
  frame([x,X,y,Y],style===1?timber:ivory,1.34,.37)
  if(style===5)for(const op of [first,last]){
   trim(op[0]-.06,op[1]+.06,Y-.24,Y,12,.81,iron)
   trim(op[0]-.06,op[1]+.06,y,y+.15,12,.81,iron)
  }
 }else{
  // Tall masonry blades carry the low, horizontal metal window caps.
  skin(11.67,13.8,stone)
  skin(23.06,26.94,style===3?char:timber,true)
  if(style===4)skin(start,11.63,timber,true)
  for(const op of openings){
   frame(op,iron,.49,.157)
   trim(op[0]-.64,op[1]+.64,20.1,20.32,12,1.59,iron)
   trim(op[0]-.61,op[1]+.61,19.99,20.1,12.12,1.39,timber)
  }
  if(style===3)fins(2.75,4.73,11.53,20.08,5,timber)
 }
}
