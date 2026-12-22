import {northGarage} from './northgarage.js?v=6'
import {forms} from './forms.js?v=6'
import {interior} from './interior.js?v=6'

const rect=(x1,z1,x2,z2)=>({x1,z1,x2,z2})
const sorted=a=>[...new Set(a)].sort((a,b)=>a-b)
const inside=(list,x,z)=>list.some(r=>x>r.x1&&x<r.x2&&z>r.z1&&z<r.z2)
const area=list=>list.reduce((a,r)=>a+(r.x2-r.x1)*(r.z2-r.z1),0)
const middle=(a,b)=>(a+b)/2

// First work out the landing footprint. It is also the break in the deck rail.
function runStairs(heads){
 const stairs=[],landings=[],gaps=[],boxes=[]
 const direction={out:[0,-1],left:[1,0],right:[-1,0]}
 for(const [x,d,w,kind] of heads){
  const straight=direction[kind],z=-d,h=w/2
  const [dx,dz]=straight||(kind==='turnOut'?[x>20?1:-1,0]:direction.out)
  const half=(11.5-.55)/2
  function flight(x,z,y,Y,dx,dz,len){
   const X=x+dx*len,Z=z+dz*len
   stairs.push({x,z,X,Z,y,Y,width:w})
   const a=Math.abs(dz)*h,c=Math.abs(dx)*h
   boxes.push(rect(Math.min(x,X)-a,Math.min(z,Z)-c,Math.max(x,X)+a,Math.max(z,Z)+c))
  }
  flight(x,z,11.5,straight?-.55:half,dx,dz,straight?18:9)
  gaps.push(rect(x-Math.abs(dz)*h,z-Math.abs(dx)*h,x+Math.abs(dz)*h,z+Math.abs(dx)*h))
  if(straight)continue
  const cx=x+dx*(9+h),cz=z+dz*(9+h)
  const landing={...rect(cx-h,cz-h,cx+h,cz+h),y:half,rails:[]}
  boxes.push(landing);landings.push(landing)
  const exits=kind==='split'?['left','right']:kind==='turnOut'?['out']:[kind==='turnL'?'left':'right']
  for(const [k,[u,v]] of Object.entries({...direction,in:[0,1]})){
   if(u===-dx&&v===-dz)continue
   const a=cx+u*h,b=cz+v*h
   if(exits.includes(k))flight(a,b,half,-.55,u,v,9)
   else landing.rails.push([a-v*h,b-u*h,a+v*h,b+u*h])
  }
 }
 return {stairs,landings,gaps,boxes}
}

// Trace the exposed boundary of the union. Do not fence across a stair, an
// opening to a room, or a seam between rectangular portions of the same deck.
function perimeter(deck,volumes,gaps){
 const edges=[],all=[...deck,...volumes,...gaps]
 const xs=sorted(all.flatMap(r=>[r.x1,r.x2])),zs=sorted(all.flatMap(r=>[r.z1,r.z2]))
 function check(x,z,X,Z){
  const a=middle(x,X),b=middle(z,Z),dx=x===X?.01:0,dz=z===Z?.01:0
  const plus=inside(deck,a+dx,b+dz),minus=inside(deck,a-dx,b-dz)
  if(plus===minus||inside(volumes,a+dx,b+dz)||inside(volumes,a-dx,b-dz))return
  if(gaps.some(g=>g.x1<=a&&g.x2>=a&&g.z1<=b&&g.z2>=b))return
  const last=edges.at(-1)
  if(last&&last[2]===x&&last[3]===z&&(last[0]===x)===(x===X)){last[2]=X;last[3]=Z}
  else edges.push([x,z,X,Z])
 }
 for(const x of xs)for(let i=1;i<zs.length;i++)check(x,zs[i-1],x,zs[i])
 for(const z of zs)for(let i=1;i<xs.length;i++)check(xs[i-1],z,xs[i],z)
 return edges
}
export function remodel(data,opt){
 const raw=forms[opt.form]
 const design=raw.sw?{...raw,garageZ:opt.garageZ??raw.garageZ,garageRoof:opt.garageRoof||raw.garageRoof,shade:opt.westShade||raw.shade}:raw
 const {profile,side,edges,sides,heads,runs,seats}=design
 // Keep the open main plan, garage, inside stair and street-facing bedrooms.
 data.slabs=data.slabs.filter(s=>!s.l&&s.material!=='terrace'||s.l&&s.z1>=-4&&s.material==='floor')
 data.rooms=data.rooms.filter(r=>!r.l&&r.type!=='outdoor'||r.l&&['guest','guest2','landing'].includes(r.id))
 data.walls=data.walls.filter(w=>!w.l||w.mat!=='ivory'&&w.mat!=='timber'&&(w.axis==='z'?w.a>=-4:w.p>=0)||w.l&&(w.h<4||w.axis==='x'&&w.p===11.5))
 data.furniture=data.furniture.filter(f=>f.l?f.z>=0:f.z>=-20)
 if(design.sw)northGarage(data,design)
 const {rooms,walls,slabs,furniture}=data
 const east=design.east??2
 let prev=east
 const volumes=runs.map(([end,d])=>{const r=rect(prev,-d,end,12);prev=end;return r})
 for(const v of volumes)slabs.push({...v,z2:-4,l:1,material:'floor'})
 const deck=[],patio=[]
 const stops=sorted([east,...runs.map(r=>r[0]),...edges.map(e=>e[0])])
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1],b=stops[i],outer=-edges.find(([x])=>x>=b)[1],inner=volumes.find(r=>r.x2>=b).z1
  deck.push(rect(a,outer,b,inner))
 }
 prev=east
 // At Far Pond the lower paving extends past the upper rail. Retain
 // a full dining court here even on the narrowest upper terraces.
 for(const [end,d] of edges){
  patio.push(rect(prev,design.pond?Math.min(-31,-d):-d,end,-20))
  prev=end
 }
 for(const [a,e,h,t] of sides){const r=rect(a,-t,e,-h);deck.push(r);patio.push(r)}
 slabs.push(...deck.map(r=>({...r,l:1,material:'deck'})),...patio.map(r=>({...r,l:0,material:'terrace'})))
 const {stairs,landings,gaps,boxes}=runStairs(heads),rails=perimeter(deck,volumes,gaps)
 const bounds=[...deck,...volumes,...boxes].reduce((a,b)=>rect(Math.min(a.x1,b.x1),Math.min(a.z1,b.z1),Math.max(a.x2,b.x2),Math.max(a.z2,b.z2)))
 const posts=[]
 function post(x,z){
  if(posts.some(([a,b])=>Math.hypot(a-x,b-z)<2.7))return
  for(const [dx,dz] of [[.41,.41],[-.41,.41],[.41,-.41],[-.41,-.41]]){
   if(!inside(patio,x+dx,z+dz))continue
   posts.push([x+dx,z+dz]);break
  }
 }
 for(const [x,z,X,Z] of rails){
  const n=Math.ceil(Math.hypot(x-X,z-Z)/15)
  for(let i=0;i<=n;i++)post(x+(X-x)*i/n,z+(Z-z)*i/n)
 }
 for(const v of volumes)if(v.z1<-21){post(v.x1,v.z1);post(v.x2,v.z1)}
 const upperArea=area(volumes)-(2-east)*16
 const o=data.outdoor={modern:true,volumes,stairs,landings,rails,posts,side,profile:opt.profile||profile,upperArea,grossArea:3140+upperArea,deckArea:area(deck),terraceArea:area(patio),bounds}
 if(design.sw)Object.assign(o,{sw:true,westEdge:design.sides[0][1],garage:data.garage,garageRoof:design.garageRoof,shade:design.shade})
 if(design.pond)Object.assign(o,{pond:true,drop:opt.drop??design.drop,lift:opt.lift??design.lift,eave:opt.eave??design.eave})
 interior(data,opt)
 const outdoorRoom=(id,name,l,r,desc)=>rooms.push({id,name,l,...r,x:middle(r.x1,r.x2),z:middle(r.z1,r.z2),desc,type:'outdoor'})
 function furnish(l,kind,x,z,w,d,rot=0){furniture.push({l,kind,x,z,w,d,rot,v:3})}
 const [cx,depth,type]=seats
 // Reserve a walk along the lounge glass connecting the two terrace arms.
 const cz=design.wild?Math.min(-depth,volumes[1].z1-[6.2,7.1,4.9][type]):-depth
 // Choose the largest contiguous platform containing the sun seating for the
 // plan label. Smaller links can still be selected to pin a suggestion.
 function zone(x,z,regions){
  const xs=sorted(regions.flatMap(r=>[r.x1,r.x2])),zs=sorted(regions.flatMap(r=>[r.z1,r.z2]))
  let best,score=0
  for(const a of xs)for(const b of xs)for(const c of zs)for(const d of zs){
   if(x<a||x>b||z<c||z>d||b<=a||d<=c)continue
   const size=(b-a)*(d-c)/(1+.025*Math.hypot(x-(a+b)/2,z-(c+d)/2))
   if(size<=score)continue
   let full=true
   for(let i=a+.5;i<b&&full;i++)for(let j=c+.5;j<d;j++)if(!inside(regions,i,j)){full=false;break}
   if(full){score=size;best=rect(a,c,b,d)}
  }
  return best
 }
 const sunZone=design.id==='76'?rect(32,-46,53,-30):design.id==='79'?rect(30,-39,49,-24):zone(cx,cz,deck)
 if(design.id==='49B'){
  sunZone.x1=2
  outdoorRoom('west','West terrace',1,rect(21,-34,38,-17),'A pair of chairs faces the setting sun beyond the garden staircase.')
  for(const z of [-30,-25.6])furnish(1,'chair',32.8,z,2.8,2.8,90)
  furnish(1,'coffee',32.8,-27.8,1.35,1.25)
  outdoorRoom('return','East terrace',1,rect(-8,-42,2,-24),'The east slider links the corner dining table to a second outdoor seating area. Morning light reaches this side first.')
  for(const x of [-5.06,-1.05])furnish(1,'lounger',x,-35,2.8,6.4,180)
  furnish(1,'coffee',-3.06,-33.55,1.05,1.38)
 }
 outdoorRoom('deck','Sun deck',1,sunZone,'An open seating area with a clear edge toward the garden. Use Sun to compare light from both sides.')
 if(type===0){
  for(const a of [-2.15,2.15])furnish(1,'lounger',cx+a,cz,2.8,6.4,180)
  furnish(1,'coffee',cx,cz+1.45,1.28,1.42)
 }else if(type===1){
  furnish(1,'sofa',cx,cz+2.55,8.6,3.05,180)
  for(const a of [-2.61,2.61])furnish(1,'chair',cx+a,cz-2.64,2.96,2.96,-a*10)
  furnish(1,'coffee',cx,cz,4.3,1.92)
 }else{
  for(const a of [-2.96,2.96])furnish(1,'chair',cx+a,cz,2.8,2.8,-a*22)
  furnish(1,'coffee',cx,cz,1.9,2.2)
 }
 // Keep the kitchen's path to outdoor dining clear of stair treads and posts.
 const minDepth=(a,b)=>Math.min(...patio.filter(p=>p.x2>a&&p.x1<b).map(p=>-p.z1))
 function under(x,kind,w,d){
  const depth=minDepth(x-w/2,x+w/2)
  let z=-20-(depth-20)*.5,rot=0
  for(const offset of [0,1,-1,2,-2,3,-3])if(!posts.some(([a,b])=>Math.abs(a-x)<w/2+.45&&Math.abs(b-z-offset)<d/2+.45)&&Math.abs(offset)+d/2<(depth-20)/2){z+=offset;break}
  furnish(0,kind,x,z,w,d,rot)
  return z
 }
 if(o.pond){
  const {x1,x2,z1}=volumes[0],x=x2-5
  outdoorRoom('balcony','Dining balcony',1,rect(x1,-edges[0][1],x2,z1),'A smaller balcony beyond the corner dining table.')
  outdoorRoom('terrace','Patio lounge',0,rect(x1,-edges[0][1],x2,-20),'Sheltered by the projecting dining wing.')
  outdoorRoom('patioDining','Patio dining',0,rect(18,-31,38,-20),'Outdoor dining opens off the main kitchen.')
  furnish(0,'sofa',x,-23.3,8,3.15,180)
  furnish(0,'coffee',x,-26.5,4.5,2.25)
  under(29,'dining',9.4,7.1)
 }else{
 under(['62','83'].includes(design.id)?24.3:design.id==='67'?31.75:30,'dining',9.4,7.1)
 const low=minDepth(3,17)
 furnish(0,'sofa',design.id==='60'?7.85:9,design.id==='80'?-25.35:-23.85,8,3.15,180)
 furnish(0,'coffee',9,design.id==='80'?-28.55:-27.05,4.65,2.45)
 if(low>=33)furnish(0,'chair',13.4,-29.9,3.15,3.15,-48)
 outdoorRoom('terrace','Covered patio',0,rect(2,-low,17,-20),'Outdoor seating below the sun deck and the dining wing.')
 outdoorRoom('patioDining','Patio dining',0,rect(23,-minDepth(23,37),38,-20),'The main kitchen opens out to this shaded table.')
 }
 if(o.sw){
  const width=design.sides[0][1]-38,outer=38+width
  const westStart=Math.max(-design.sides[0][3],-20,sunZone.x2>38?sunZone.z2:-100)
  outdoorRoom('westDeck','West terrace',1,rect(38,westStart,outer,12),'Continuous west-facing deck outside the glass wall. Follow it south around the corner to the seating area.')
  outdoorRoom('westPatio','West patio',0,rect(38,-Math.min(design.sides[0][3],20),outer,12),'A covered extension of the kitchen with access to the south patio.')
  const chairX=outer-2.65
  // Put the seats beyond the route along the window. Keep the top of a
  // west-facing flight open where it meets this platform.
  const avoid=z=>heads.some(([x,d,w,k])=>k==='left'||k==='turnOut'?Math.abs(d+z)<w/2+5:false)
  const place=[-3,5.5,-10,-14].find(z=>z-4>=-design.sides[0][3]&&!avoid(z))
  if(place!==undefined){
   for(const z of [place-2.65,place+2.65])furnish(1,'chair',chairX,z,2.63,2.7,90)
   furnish(1,'coffee',chairX,place,1.68,1.44)
  }
  const zWest=volumes.at(-1).z1
  o.cameras['West deck']={eye:[41.7,16.8,9.6],target:[37.9,16.42,-8.2]}
  o.cameras['SW corner']={eye:[34.8,16.9,zWest+6.8],target:[38.2,16.2,zWest+1.7]}
 }
 o.cameras.Terrace={eye:[cx+(cx>20?1:-1)*2,16.9,cz-2.3],target:[side==='right'?11:29,16.4,(side==='right'?volumes[0]:volumes.at(-1)).z1+3.8]}
 if(o.pond){
  const [dining,west]=volumes
  o.cameras.Terrace={eye:[36.2,16.65,west.z1-5.4],target:[dining.x2-2,16.2,dining.z1+4]}
 }
 return data
}
