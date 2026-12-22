import {garden} from './garden.js?v=6'

const {min,max,ceil,round}=Math
const box=(a,b,c,d)=>({x1:min(a,c),x2:max(a,c),z1:min(b,d),z2:max(b,d)})
const overlaps=(a,b)=>a.x1<b.x2&&a.x2>b.x1&&a.z1<b.z2&&a.z2>b.z1
const span=(r,turn)=>turn?[r.z1,r.z2,r.x1,r.x2]:[r.x1,r.x2,r.z1,r.z2]

// Trim a planting strip along its long axis. This keeps every clipped
// section rectangular even around offset wings, porches and stair runs.
function clearRuns(r,turn,obstacles){
 const [lo,hi]=span(r,turn)
 let runs=[[lo,hi]]
 for(const other of obstacles){
  if(!overlaps(r,other))continue
  const [a,b]=span(other,turn)
  runs=runs.flatMap(([i,j])=>b<=i||a>=j?[[i,j]]:[[i,a-.3],[b+.3,j]].filter(([x,y])=>y>x))
 }
 return runs
}
export function wildGarden(T,data){
 return garden(T,{},shapes=>landscape(data,shapes))
}

function landscape({outdoor:o,garage:g,slabs,furniture,walls=[]},{G,slab,tree,boulder,grass,bush,agave,rock,range,choose,taper,chipRing}){
 const [door,threshold]=o.entry
 const courts=slabs.filter(s=>!s.l&&s.material==='court')
 const hard=slabs.filter(s=>!s.l&&s.material!=='court')
 const flights=o.stairs.map(({x,z,X,Z,width})=>{
  const r=width/2+1
  return box(min(x,X)-r,min(z,Z)-r,max(x,X)+r,max(z,Z)+r)
 })
 const stoppers=[...hard,...flights,...o.landings,...courts,...o.wings,g]
 const grounds=[...stoppers,...slabs]
 const west=max(...grounds.map(r=>r.x2)),east=min(...grounds.map(r=>r.x1))
 const north=max(...grounds.map(r=>r.z2)),south=min(...grounds.map(r=>r.z1))
 const street=max(north+28,66),end=street-.08
 const a=east-36,b=west+36,c=min(south-27,-77)
 slab(a,c,b,street,G-.87,G-.17,0xe3ddce,1.35)
 slab(a+.07,c+.07,b-.07,end,G-.17,G,0xb5bd94,1.35)

 // Low apron for each bay. The crosswalk and entry paving meet at one grade.
 const grade=G+.065, width=(g.x2-g.x1)/3,cross=north+11
 for(let bay=0;bay<3;bay++){
  const x=g.x1+width*bay
  const n=ceil((cross-g.z2)/11)
  const joints=[...Array.from({length:n},(_,j)=>g.z2+j*(cross-g.z2)/n),cross,cross+5,(cross+5+end)/2,end]
  const height=z=>grade+max(0,(cross-z)/(cross-g.z2))*(-.03-grade)
  for(let j=1;j<joints.length;j++){
   const z=joints[j-1]+.018,Z=joints[j]-.018
   slab(x+.022,z,x+width-.022,Z,G-.025,height(Z),j===n+1?0xe7ddc8:0xd5d2c5,0,0,height(z)-height(Z))
  }
 }
 const drive=box(g.x1,g.z2,g.x2,end)
 const walk=box(door-3,threshold,door+3,end)
 const path=box(g.x2,cross,door-3,cross+5)
 const paving=(x,z,X,Z,turn)=>{
  const length=turn?Z-z:X-x,n=max(1,round(length/3.75))
  if(length<.2)return
  for(let i=0;i<n;i++){
   const u=i*length/n+.045,v=(i+1)*length/n-.045
   if(turn)slab(x,z+u,X,z+v,G-.03,grade,0xeae0ca,.025)
   else slab(x+u,z,x+v,Z,G-.03,grade,0xeae0ca,.025)
  }
 }
 if(door-3>g.x2)paving(g.x2,cross,door-3,cross+5,false)
 // Respect an existing covered porch or court slab under the front door.
 let porch=threshold
 for(const s of [...hard,...courts].sort((a,b)=>a.z1-b.z1)){
  if(s.material!=='floor'&&s.material!=='garage'&&
     s.x1<door&&s.x2>door&&s.z1<=porch+.01&&s.z2>porch)porch=s.z2
 }
 const opening=walls.filter(w=>!w.l).flatMap(w=>w.op).find(t=>t[4]==='entry')
 const half=opening?(opening[1]-opening[0])/2:3
 slab(door-half,porch,door+half,porch+1.9,G-.03,-.07,0xe2d5bc,.04)
 slab(door-half,porch+1.92,door+half,porch+3.5,G-.03,-.29,0xd9cbb2,.04)
 paving(door-3,porch+3.5,door+3,cross,true)
 paving(door-3,cross,door+3,cross+5,true)
 paving(door-3,cross+5,door+3,end,true)
 const reserved=[drive,walk,path,box(door-half,porch,door+half,porch+3.5)]
 // A second north opening can face the front garden. Leave a small
 // landing outside those sliders, even where their room abuts the drive.
 for(const w of walls){
  if(w.l||w.axis!=='x'||w.dir!==1)continue
  for(const [u,v,,,type] of w.op){
   if(type!=='slider')continue
   const Z=w.p+w.t*.5,r=box(u,Z,v,Z+4)
   if(stoppers.some(s=>overlaps(r,s)))continue
   const n=ceil((v-u)/4)
   for(let j=0;j<n;j++)slab(u+(v-u)*j/n+.02,Z,u+(v-u)*(j+1)/n-.02,Z+3.95,G-.02,-.08,0xe2d5bc,.02)
   reserved.push(r)
  }
 }
 const occupied=[...stoppers,...reserved]
 const limestone=[0xd4c3a3,0xcbbb99,0xdac8a6,0xcebd9e]

 // A small multistem shrub breaks the horizontal line of a long bed.
 function sumac([x,y,z],size){
  for(let i=0;i<5;i++){
   const angle=i*2.4,h=(i?range(1.8,2.95):3.2)*size,r=i?.95*size:0
   const X=x+Math.cos(angle)*r,Z=z+Math.sin(angle)*r
   const trunk=[x,y-.05,z],joint=[x+.37*(X-x),y+.48*h,z+.37*(Z-z)]
   taper(trunk,joint,.075,.062,0x665744)
   taper(joint,[X,y+h,Z],.063,.04,0x665744)
   rock([X,y+h,Z],size*.81,size*.87,size*.75,choose([0x647449,0x87905b,0x727e50]),.23)
   rock([X+.17,y+h-.52*size,Z+.19],size*.66,size*.7,size*.62,0x6d7f51,.21)
  }
 }

 // Local u runs along a planting bed. v always points across it.
 // Limestone is set in individual lengths with a narrow recessed joint.
 function bed(r,turn,style,base=G){
  const [a,b,c,d]=span(r,turn),len=b-a,w=d-c
  const point=(u,v,y=0)=>turn?[c+v,base+y,a+u]:[a+u,base+y,c+v]
  function lay(u,v,U,V,lo,hi,mat){
   const [x,,z]=point(u,v),[X,,Z]=point(U,V)
   slab(x,z,X,Z,base+lo,base+hi,mat)
  }
  const raised=style==='court'||style==='gate',height=raised?.62:.24
  lay(0,0,len,w,-.03,height-.04,0x75634f)
  lay(.03,.03,len-.03,w-.03,height-.04,height,style==='court'?0xc6b491:0x988167)
  const n=ceil(len/4.7)
  for(let i=0;i<n;i++){
   const u=len*i/n+.025,U=len*(i+1)/n-.025
   lay(u,w-.44,U,w+.04,-.025,height+.13,choose(limestone))
   if(raised)lay(u,-.04,U,.44,-.025,height+.13,choose(limestone))
  }
  for(const k of [0,len-.4])lay(k,.02,k+.4,w-.46,-.035,height+.1,choose(limestone))
  const count=max(1,round(len/4.5)),step=len/count
  const offset=choose([0,1,3,4])
  const high=style==='court'?max(0,count-2):style==='wall'&&len>16?(offset>2?0:count-1):-1
  for(let i=0;i<count;i++){
   const u=step*(i+.5)
   const kind=i===high?sumac:[agave,bush,grass,bush,boulder][(i+offset)%5]
   const size=min(w*.255,step*.26,1.59)
   kind(point(u,kind===sumac?w*.5:w*range(.41,.57),height),kind===sumac?min(w*.22,step*.235,1.2):size)
   const du=i?step*.43:step*.27
   grass(point(u-du,w*.67,height),min(w*.145,.86),i%3===0)
   if(w>4.2)grass(point(u+step*.26,w*.24,height),min(w*.12,.62),i%3===1)
   for(let j=0;j<3;j++)rock(point(u+range(-.8,.8),w*.74,height+.045),range(.08,.28),.10,.18,choose(limestone))
  }
  if(style==='gate'){
   // Paired bronze path lights mark the entry and the turn from the drive.
   for(const u of len>9?[.98,len-.98]:[.98]){
    lay(u-.13,w/2-.13,u+.13,w/2+.13,height,1.95,0x463f35)
    lay(u-.115,w/2-.115,u+.115,w/2+.115,1.95,2.17,0xffe5a8)
    lay(u-.16,w/2-.16,u+.16,w/2+.16,2.17,2.24,0x37372f)
   }
  }
 }
 function strip(r,turn,style){
  for(const [i,j] of clearRuns(r,turn,occupied)){
   if(j-i<5.3)continue
   const patch=turn?{...r,z1:i,z2:j}:{...r,x1:i,x2:j}
   bed(patch,turn,style)
   occupied.push(patch)
  }
 }
 // Keep a clear view from the street. Low planting follows the north
 // walls back into the recesses, then turns to mark the pedestrian route.
 for(const w of o.wings){
  strip(box(w.x1+.25,w.z2+.4,w.x2-.25,w.z2+5.5),false,'wall')
 }
 for(const sign of [-1,1]){
  const z=porch+(sign===1?6:9)
  if(z<cross-1)strip(box(door+sign*3.65,z,door+sign*7.65,min(cross-1,z+14)),true,'gate')
 }
 strip(box(g.x2+1,g.z2+1,g.x2+5.5,cross-1),true,'wall')
 strip(box(g.x1-5.5,g.z1+2,g.x1-1,g.z2+6),true,'wall')
 if(door-g.x2>19)strip(box(g.x2+5,cross-6,min(g.x2+28,door-9),cross-.7),false,'wall')

 // Natural drifts soften the straight walk where there is enough lawn.
 for(const [x,z,t] of [[door+13,cross-2,.83],[g.x2+11,cross+12,1],
                      [west-7,north+10,-1],[g.x1-8,g.z2+13,-.72]]){
  const drift=box(x-5.6,z-3.8,x+5.6,z+3.8)
  if(occupied.some(r=>overlaps(drift,r)))continue
  occupied.push(drift)
  chipRing([x,G+.018,z],5.35*t,3.25,0xada27e)
  boulder([x+1.5*t,G,z],1.91*t*t)
  bush([x-2.6*t,G,z-1.1],1.26)
  agave([x-1.4*t,G,z+1.07],1.32)
  for(const [dx,dz] of [[3.7,.7],[2,-2],[-3.7,.31],[.5,1.95],[-2.9,1.7]]){
   grass([x+dx*t,G,z+dz],range(.68,1.02),dx<1)
  }
 }

 // Pick one generous island per paved courtyard. Preserve a clear edge
 // and stay off circulation routes, posts, chairs and stair landings.
 const courtStops=[...reserved,...hard,...flights,...o.landings,
  ...(o.posts||[]).map(([x,z])=>box(x-1,z-1,x+1,z+1)),
  ...(furniture||[]).filter(f=>!f.l).map(({x,z,w,d})=>{
   const r=max(w,d)*.55+.7
   return box(x-r,z-r,x+r,z+r)
  })]
 for(const r of courts){
  let pick,best=0
  for(const turn of [false,true]){
   const [x,X,z,Z]=span(r,turn),width=min(7,Z-z-6.6)
   if(width<3.4)continue
   for(const v of [(z+Z-width)*.5,z+3.3,Z-3.3-width]){
    const s=turn?box(v,x+3.3,v+width,X-3.3):box(x+3.3,v,X-3.3,v+width)
    for(const [i,j] of clearRuns(s,turn,courtStops)){
     const l=min(15,j-i)
     if(l<5||width*l<=best)continue
     best=width*l
     const a=(i+j-l)*.5
     pick={r:turn?box(v,a,v+width,a+l):box(a,v,a+l,v+width),turn}
    }
   }
  }
  if(pick){bed(pick.r,pick.turn,'court',.025);courtStops.push(pick.r)}
 }

 // Keep trees out at the sides of the clearing. The southwest lawn stays
 // open so the whole shaded patio, dining corner and stairs read together.
 tree(east-20,g.z2-12,1.05,.2)
 tree(west+19,north-8,1.12,1.2)
 for(const [x,z,side] of [[east-10,g.z2+2,1],[west+8,north-4,-1],[east-10,g.z1-11,1]]){
  boulder([x,G,z],1.94)
  boulder([x-2.2*side,G,z+1.47],1.14)
  agave([x+2*side,G,z+1.28],1.22)
  grass([x+side,G,z-1.97],1.15,true)
 }
}
