// Assemble the lower house from independent rooms and roof footprints. One
// outside wall per exposed edge and one inside opening per adjoining pair.
// Lengths in feet. The street is at +Z, east is -X.
import {wildForms} from './wild.js?v=6'
const box=(x1,z1,x2,z2)=>({x1,x2,z1,z2})
const mid=(a,b)=>(a+b)/2
const area=r=>(r.x2-r.x1)*(r.z2-r.z1)
const door=(x,w=3.35)=>[x-w/2,x+w/2,0,8,'door',1]
export function ground(data,opt){
 const s=wildForms[opt.form],o=data.outdoor
 const {family:k,round:t,span:p,depth:d,cap,second,skin,arrange}=s
 const E=Math.min(-10,s.east),N=14
 const wings=[],rooms=data.rooms=data.rooms.filter(r=>r.l||r.type==='outdoor')
 const slabs=data.slabs=data.slabs.filter(r=>r.l||r.material==='terrace')
 const walls=data.walls=data.walls.filter(w=>w.l)
 const items=data.furniture=data.furniture.filter(f=>f.l||f.v===3)
 function room(id,name,r,desc='',type='room'){
  rooms.push({...r,l:0,type,id,name,desc,x:mid(r.x1,r.x2),z:mid(r.z1,r.z2)})
 }
 function add(role,r,roof='flat',mat='ivory'){
  const w={...r,role,roof,mat}
  wings.push(w);slabs.push({...r,material:'floor',l:0});return w
 }
 const f=(kind,x,z,w,d,rot=0,v=0)=>items.push({l:0,kind,x,z,w,d,rot,v})
 const wall=(axis,p,a,b,op=[],t=.42,mat='plaster',dir=0)=>walls.push({axis,p,a,b,op,t,h:10.6,mat,l:0,dir})
 const H=(...args)=>wall('x',...args),V=(...args)=>wall('z',...args)
 function court(r){
  slabs.push({...r,l:0,material:'court'})
  room('court',k===6?'Light court':'Garden court',r,'Open sky between the rooms. The slab marks the outdoor area only.','outdoor')
 }
 let g,entry=[-3,N],suite,access,accent
 function park(x,z){g=box(x-36,z,x,z+26)}
 // A 20-foot-wide suite can face south, north or east. Its door and
 // dressing passage rotate with the bedroom, even at a shared boundary.
 function sleep(x,z,dir){
  const east=dir==='E',sign=dir==='N'?1:-1
  const P=(u,v)=>east?[x-v,z+u]:[x+u,z+sign*v]
  function R(a,b,c,h){
   const [i,j]=P(a,b),[m,n]=P(c,h)
   return box(Math.min(i,m),Math.min(j,n),Math.max(i,m),Math.max(j,n))
  }
  suite=add('suite',R(0,0,20,d),cap,skin)
  access={axis:east?'z':'x',edge:east?x:z,at:east?z+10:x+10}
  const make=(kind,u,v,w,h,r=0)=>{const [x,z]=P(u,v);f(kind,x,z,w,h,r+(east?90:sign===1?180:0))}
  room('primary','Primary suite',R(0,14,20,d),'A private sleeping wing with its own roof. '+s.cost)
  room('bath','Bath',R(0,0,8,14),'A shower, vanity and WC open off the private passage.')
  room('closet','Dressing',R(12,0,20,14))
  for(const u of [8,12]){
   const [a,b]=P(u,0),[c,h]=P(u,14),[q,r]=P(u,7)
   if(east)H(b,c,a,[door(q)])
   else V(a,Math.min(b,h),Math.max(b,h),[door(r)])
  }
  const [a,b]=P(0,14)
  if(east)V(a,b,b+20,[[b+8,b+12,0,9,'open']])
  else H(b,a,a+20,[[a+8,a+12,0,9,'open']])
  make('shower',3.52,3.44,4.6,4.5)
  make('vanity',2.12,9.38,5.8,2,sign===1?-90:90)
  make('toilet',5.72,11.46,1.7,2.65)
  make('wardrobe',17.97,7,10.6,1.93,sign===1?90:-90)
  make('bed',10,d-5.15,7,7.7)
  make('rug',10,d-7.65,12,11.7)
  for(const u of [4.9,15.1])make('nightstand',u,d-2.35,1.92,1.68)
  make('chair',16.35,17.38,3,3,35)
 }
 const alt=skin==='char'?'wood':skin==='wood'?'stone':'char'
 const core=add('core',box(E,-20,38,N),'flat',t===0?'ivory':t===1?'stone':'wood')
 let studio,diningHall
 const link=(x,z,u,v,name='Gallery',roof='flat')=>{
  const b=box(x,z,u,v)
  add(roof==='flat'?'link':'hall',b,roof,alt)
  room('link',name,b,s.idea)
 }
 // Each scheme has a continuous interior path to the garage. Different
 // positions of the connectors leave either open gardens or a closed court.
 switch(k){
  case 0:{
   const x=E-p-20
   sleep(x,4,'S')
   link(x,4,E,N,'Garden gallery',second)
   park(x,0);entry=[E-p/2,N]
   court(box(E-p,-20,E,4))
   break
  }
  case 1:{
   const x=E-p
   sleep(x,-20,'E')
   diningHall=box(x,-20,E,8)
   add('hall',diningHall,second,alt)
   park(E-10,8);entry=[E-5,8]
   break
  }
  case 2:{
   sleep(18,N,'N')
   const x=E-p
   studio=box(x,[-13,-16,-6][t],E,N)
   add('study',studio,second,alt)
   park(x,0)
   break
  }
  case 3:{
   sleep(E,-20,'E')
   const sx=[14,10,16][t]
   studio=box(sx,N,sx+20,N+p)
   add('study',studio,second,alt)
   park(E,2)
   break
  }
  case 4:{
   sleep(E-20,0,'S')
   link(E-20,0,E,p,'Entry hall',second)
   park(E-20,0)
   if(p>10)entry=[E-7,p]
   break
  }
  case 5:{
   const x=E-p-20
   sleep(x,6,'S')
   link(x,6,E,N,'Glass walk')
   park(x,0)
   studio=box(E-14,-12,E,6)
   add('study',studio,second,alt)
   entry=[E-7,N];court(box(E-p,-20,E-14,6))
   break
  }
  case 6:{
   const x=E-p-14
   sleep(x,-20,'E')
   add('hall',box(x,-20,x+14,N),second,alt)
   link(x+14,6,E,N,'North gallery')
   add('link',box(x+14,-20,E,-13),'flat','wood')
   room('southWalk','Sunroom',box(x+14,-20,E,-13),'A second route around the garden, with two opposing banks of glass.')
   court(box(x+14,-13,E,6))
   park(x,0);entry=[E-p/2,N]
   studio=box(x,-20,x+14,N)
   break
  }
  case 7:{
   const end=p-16
   sleep(E-20,end,'N')
   studio=box(E-20,-16,E,end)
   add('living',studio,second,alt)
   park(E-20,0);break
  }
 }
 // Program the satellite rooms. The rear and front openings stay clear.
 if(studio){
  const {x1,x2,z1,z2}=studio, x=mid(x1,x2),z=mid(z1,z2)
  const open=k===7||k===2&&t===2
  room(open?'great':k===6?'library':'studio',open?'Hearth room':k===6?'Library':k===3?'Study':'Studio',studio,s.idea)
  if(open){
   const a=z1+(k===2?7.6:9.4)
   f('fireplace',x1+1.92,a,5.8,1.7,90);f('sofa',x+3,a,8.4,3.3,-90)
   f('coffee',x-1.6,a,4.55,2.6,90);f('rug',x,a,12.6,12.6)
  }else if(k===6){
   f('desk',x,-4,7,4.1,90)
   f('wardrobe',x,12,8.8,1.56,180)
  }else{
   f('desk',x,z+1.7,6.35,4,0)
   if(k!==5)f('chair',x-3.9,z-3.35,2.95,2.95,25)
   if(z2-z1>=21)f('wardrobe',x2-2.1,z+1,7.9,1.7,-90)
  }
 }
 if(diningHall){
  const x=mid(E-p,E)
  room('dining','Dining hall',box(E-p,-20,E,-3),s.idea)
  f('dining',x,-11,12.2,8.2,90)
  room('mud','Drop zone',box(E-p,-3,E-10,8))
  f('wardrobe',E-p+2.1,2.6,7.46,1.76,90)
 }
 // The internal stair, landing and opening remain aligned in both stories.
 room('stair','Stair',box(3.5,-4,12,9))
 V(3.5,-4,9);V(12,-4,9);H(9,3.5,12)
 const fo=entry[0]===-3?box(E,3,3.5,N):k===1?box(E-10,-3,E,8):null
 if(fo)room('foyer','Entry',fo,s.idea)
 if(!fo)room('foyer','Foyer',box(E,1,3.5,N),'A turn past the inside stair reveals the south-facing glass.')
 // Laundry and powder room face the common passage.
 const util=k===2||k===3?30:28
 V(util,0,N,[door(3.5),door(10.45)])
 H(7,util,38);H(0,util,38)
 room('utility','Laundry',box(util,7,38,N))
 room('powder','Powder',box(util,0,38,7))
 f('toilet',35.54,2.1,1.8,2.55);f('vanity',34.5,5.44,3.8,1.7,180)
 f('counter',35.68,10.54,4.48,2.08,-90)
 room('flex',k===2||k===3?'Gallery':'Open flex',box(12,0,util,N),'An open area beside the stair. It can hold a desk, storage or a future built-in bench.')
 if(k!==2&&k!==3)f('desk',20.15,9,6.2,4)
 const left=box(E,-20,4,-2),center=box(4,-20,20,-4),right=box(20,-20,38,0)
 const remote=rooms.some(r=>r.id==='great')
 function kitchen(r){
  const x=mid(r.x1,r.x2)-(r===left?.46:0),z=r===right?-1.68:-2.09
  room('kitchen','Kitchen',r,'The island faces the backyard. Compare its distance from the garage and the outdoor table in the main floor plans.')
  f('counter',x-2.46,z,5.79,2.28,180);f('range',x+2.26,z,3.14,2.45,180)
  f('fridge',x+5.28,z-.12,2.63,2.64,180);f('island',r===left?x+.86:x,-10.75,r===left?8.36:9.56,5.19,180)
  if(r===left)H(z+1.42,x-6.1,x+6.84,[],.34)
 }
 function living(r){
  const x=mid(r.x1,r.x2)+(r===left?(k===3?2.46:1.24):0),z=r===center?-12.2:-11.15
  room(remote?'den':'great',remote?'Sitting':'Great room',r,s.idea)
  f('rug',x,z,11.6,12.6);f('sofa',x+3.58,z,8,3.14,-90);f('coffee',x-.44,z,4.3,2.4,90)
  for(const dz of [-3.13,3.13])f('chair',x-4.16,z+dz,2.9,2.9,90+dz*5.5)
 }
 function dining(r){
  const x=mid(r.x1,r.x2)
  if(diningHall){
   room('library','Reading',r,'An open reading area between the kitchen and lounge.')
   f('chair',x-2.8,-12,3,3,53);f('chair',x+2.8,-12,3,3,-53)
   f('coffee',x,-9.12,3.5,1.93)
  }else{
   room('dining','Dining',r,'The everyday table opens to the south patio.')
   f('dining',x,-12,11.5,8.2,r===center?0:90)
  }
 }
 if(arrange===0){living(left);dining(center);kitchen(right)}
 if(arrange===1){kitchen(left);dining(center);living(right)}
 if(arrange===2){dining(left);living(center);kitchen(right)}
 Object.assign(o,{wild:true,wings,entry,mainArea:wings.reduce((sum,r)=>sum+area(r),0),garage:g})
 o.grossArea=o.mainArea+o.upperArea
 data.garage=g
 slabs.push({...g,material:'garage',l:0})
 room('garage','3-car garage',g,'All three doors face the north drive. The inside door leads directly to the house.','garage')
 for(let i=0;i<3;i++)f('car',g.x1+6+12*i,g.z1+13.3,6.6,16.6,0,i)
 envelope([...wings,{...g,role:'garage',mat:alt}],wall,access,entry,s)
}

// Partition a side at each neighbor. Facing edges produce just one shared
// partition so two crossing passages never leave a duplicate exterior wall.
function envelope(all,wall,access,[x,z],s){
 for(const [i,w] of all.entries()){
  for(const [axis,edge,a,b,sign] of [['x',w.z1,w.x1,w.x2,-1],['x',w.z2,w.x1,w.x2,1],['z',w.x1,w.z1,w.z2,-1],['z',w.x2,w.z1,w.z2,1]]){
   const X=axis==='x',from=X?'x1':'z1',to=X?'x2':'z2',side=(X?'z':'x')+(sign===1?'1':'2')
   const hits=all.filter(v=>v!==w&&v[side]===edge&&v[from]<b&&v[to]>a)
   const slices=[...new Set([a,b,...hits.flatMap(v=>[Math.max(a,v[from]),Math.min(b,v[to])])])].sort((u,v)=>u-v)
   for(let j=1;j<slices.length;j++){
    const u=slices[j-1],v=slices[j],m=mid(u,v),len=v-u
    const adj=hits.find(h=>h[from]<m&&h[to]>m)
    let op=[]
    if(adj){
     if(all.indexOf(adj)<i)continue
     const roles=[w.role,adj.role],garage=roles.includes('garage')
     if(roles.includes('suite')){
      if(!garage&&axis===access.axis&&edge===access.edge&&access.at>u+1.76&&access.at<v-1.76)op=[[access.at-1.75,access.at+1.75,0,8,"door",access.axis==="z"?-1:1]]
     }else if(garage){
      if(len>=5)op=[door(m)]
     }else if(len>=5){
      let l=u+.76,r=v-.76
      if(!X&&roles.includes('core')&&u<=-15&&v>0&&s.arrange===1)l=0
      if(X&&roles.includes('core')&&s.family===3)r=Math.min(r,29)
      if(r-l>=3)op=[[l,r,0,9.65,'open']]
     }
     wall(axis,edge,u,v,op,garage?.9:.48,garage?'stone':'plaster')
     continue
    }
    const garage=w.role==='garage',south=X&&sign<0,north=X&&sign>0
    if(garage&&north){
     op=[6,18,30].map(t=>[u+t-4.5,u+t+4.5,0,8.65,'bay'])
    }else if(north&&edge===z&&x>u&&x<v){
     const hole=Math.min(4.5,x-u-.48,v-x-.48)
     if(x-hole-u>7)op.push([u+1.25,x-hole-1.05,.8,9,'window'])
     op.push([x-hole,x+hole,0,9.45,'entry'])
     if(v-x-hole>7)op.push([x+hole+1.05,v-1.25,.8,9,'window'])
    }else if(garage){
     if(len>10)op=[[u+3,v-3,6.5,9,'window']]
    }else if(w.role==='core'&&south){
     op=[[u+1,2.8,0,8.5,'slider'],[4.6,18.8,0,8.5,'slider'],[21,36.65,0,8.5,'slider']]
    }else if(w.role==='core'&&!X&&sign>0){
     op=[[-18,-5,0,8.6,'slider'],[2,5,6.1,8.9,'window'],[8.5,12.5,5.5,9,'window']]
    }else if(w.role==='suite'){
     const across=X===(access.axis==='x')
     if(across&&len>=16)op=[[u+1.25,u+4.45,.8,9.5,'window'],[v-4.45,v-1.25,.8,9.5,'window']]
     else if(!across){
      const far=access.axis==='z'?w.x1:access.edge===w.z1?w.z2:w.z1
      const lo=Math.max(u+1.1,far-(far===w.z2?14:-2)),hi=Math.min(v-1.1,far+(far===w.z2?-2:14))
      if(hi-lo>4)op=[[lo,hi,.7,9.4,'window']]
      else if(len>8)op=[[u+2,v-2,6.5,9,'window']]
     }
    }else if(len>5){
     const glass=w.role==='link'||south||w.role==='hall'
     const r=w.role==='core'&&north?Math.min(v,28):v
     if(r-u>5)op=[[u+1.2,r-1.2,glass?0:1.7,glass?9.55:8.9,glass?'slider':'window']]
    }
    wall(axis,edge-sign*.5,u,v,op,1,w.mat,sign)
   }
  }
 }
}
