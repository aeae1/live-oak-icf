import {wildForms} from './wild.js?v=6'
import {ground} from './ground.js?v=6'
import {remodel} from './alternatives.js?v=6'
// All three views use these same coordinates, in feet. +z faces the street.
export const levelY=11.5
export const site={xmin:-42,xmax:38,front:20,back:-20,entryX:3,garage:{x1:38,x2:64,z1:-6,z2:30}}
// From the yard the projecting room is on the right (low X). The walking
// surface and guard path share the same dimensions in plan and 3D.
export function terraceLayout(deck=14,wrap=8,projection=12){
 const wingZ=-20-projection, turn=18+wrap, tip=wingZ-wrap, edge=-20-deck
 const path=[[2,wingZ],[2,tip],[turn,tip],[turn,edge],[38,edge],[38,-25]]
 const rails=path.slice(1).map((p,i)=>[...path[i],...p]).filter(([x,z,a,b])=>x!==a||z!==b)
 rails.push([45,-25,45,-20],[45,-20,38,-20])
 const posts=[[2.4,tip+.4],[14,tip+.4],[turn-.4,tip+.4],[37.6,edge+.4],[2.4,wingZ+.4],[17.6,wingZ+.4]]
 // Both corners need support when one terrace extends beyond the other.
 if(edge!==tip)posts.push([turn+(edge<tip?.4:-.4),edge+.4])
 const deckArea=16*wrap+wrap*(projection+wrap)+(38-turn)*deck
 const upperArea=1152+16*projection
 return {turn,tip,edge,rails,posts,wrap,projection,wingZ,deckArea,terraceArea:deckArea+16*projection,upperArea,grossArea:3140+upperArea}
}
export function layout(opt={}){
 const {beds=2,deck=14,wrap=8,projection=12,kitchenette='wall'}=opt
 const outdoor=terraceLayout(deck,wrap,projection)
 const {turn,tip,edge,wingZ}=outdoor
 const rooms=[],walls=[],furniture=[],slabs=[]
 let l=0
 const r=(id,name,x1,z1,x2,z2,x=(x1+x2)/2,z=(z1+z2)/2,desc='',type='room')=>rooms.push({id,name,x1,z1,x2,z2,x,z,l,desc,type})
 const f=(kind,x,z,w,d,rot=0,v=0)=>furniture.push({l,kind,x,z,w,d,rot,v})
 // Opening tuples: start, end, sill, head, style, swing
 const win=(a,b,s=1.6,h=9,t='window')=>[a,b,s,h,t],door=(a,b,s=1)=>[a,b,0,8,'door',s],gap=(a,b)=>[a,b,0,10,'open']
 function w(axis,p,a,b,op=[],t=.42,h=10.5,mat='plaster'){walls.push({l,axis,p,a,b,op,t,h,mat})}
 const H=(...args)=>w('x',...args),V=(...args)=>w('z',...args)
 const slab=(x1,z1,x2,z2,material='floor')=>slabs.push({x1,z1,x2,z2,material,l})
 slab(-42,-20,38,15);slab(-42,15,-3,20);slab(9,15,38,20);slab(38,-6,64,30,'garage');slab(-3,15,9,23,'stone');slab(2,tip,turn,-20,'terrace');slab(turn,edge,38,-20,'terrace')
 r('primary','Primary suite',-42,-20,-20,-1,-30.2,-10.5,'A quiet corner with garden views, a private dressing room and an adjoining bath.')
 r('bath','Primary bath',-42,-1,-30,20,-36,9)
 r('closet','Dressing',-30,5,-20,20)
 r('vest','Vestibule',-30,-1,-20,5,-25,2)
 r('great','Great room',-20,-20,2,3,-9,-9,'A tall gable, limestone hearth, exposed beams and a large steel-look window frame the backyard.')
 r('library','Open sitting',-20,3,-3,20,-11.5,11.5,'Open to the great room. This can become a library, music room or office later.')
 r('foyer','Entry',-3,3,9,15,2,12,'The glass entry sits five feet back between two stone returns.')
 r('dining','Dining',2,-20,17,-4,9.5,-12,'Sliding glass opens directly onto the lower terrace.')
 r('kitchen','Kitchen',17,-20,38,-3,26,-11.5,'A broad island faces the terrace. The main sink faces the living space, with a separate kitchenette upstairs.')
 r('stair','Stair',3.5,-4,12,9,7.8,2.5,'Internal stair between the entry and the upstairs lounge. The second stair is outdoors.')
 r('flex','Open flex',12,-3,24,20,18,10,'Kept open for now, with space for a future game table or work area.')
 r('pantry','Pantry',24,-3,30,4)
 r('powder','Powder',30,-3,38,4)
 r('mud','Mudroom',24,4,38,11)
 r('utility','Laundry',24,11,38,20,31,15.5,'An inside wall shared with the mudroom leaves space to study accessible plumbing runs.')
 r('garage','3-car garage',38,-6,64,30,51,12,'Three individual doors face the side drive. Entry to the house is through the mudroom.','garage')
 r('terrace','Covered patio',2,tip,turn,-20,12,(tip-20)/2,'The projecting dining room shades the outdoor lounge. The paving continues under the wraparound deck.','outdoor')
 r('patioDining','Patio dining',turn,edge,38,-20,(turn+38)/2,-20-deck/2,'Outdoor dining sits beside the garden stair and opens to the kitchen.','outdoor')
 r('outside','Garden stair',38,-43,45,-20,41.5,-33,'A wide direct route from the lawn to the lounge deck.','outdoor')
 H(-19.5,-42,-20,[win(-38,-25,.75,9.35)],1,10.6,'ivory')
 H(-19.5,-20,2,[win(-15,-3,.6,12.25)],1,14,'ivory')
 H(-19.5,2,38,[win(4,18,0,9.5,'slider'),win(21,35,0,9.5,'slider')],1,11.5,'ivory')
 V(-41.5,-19,19,[win(-17,-13),win(-7,-3),win(3,14,6,9)],1,10.6,'ivory')
 H(19.5,-42,-20,[win(-39,-33,5.8,9),win(-28,-23,6.5,9)],1,10.6,'ivory')
 H(19.5,-20,-3,[win(-17,-7,.8,10.6)],1,14,'ivory')
 V(-3.5,15,19,[],1,11.2,'stone')
 H(14.5,-3,9,[win(-2.4,8.4,0,9.8,'entry')],1,11.2,'ivory')
 V(9.5,15,19,[],1,11,'stone')
 H(19.5,9,38,[win(12,21,.75,9),win(26,35,5.6,9)],1,10.6,'ivory')
 V(37.5,-19,19,[win(-16,-9,4.3,9),door(6,9,1)],1,11.5,'ivory')
 V(-20,-19,19,[door(.4,3.7,-1)],.56,10.6)
 H(-1,-41,-20,[door(-28.5,-25, -1)])
 V(-30,-1,19,[door(.2,3.4,-1)])
 H(5,-30,-20,[door(-26.5,-23)])
 V(24,-3,19,[door(-1.9,1.1),gap(5,10)])
 H(-3,19.2,37)
 V(30,-3,4)
 H(4,24,37,[door(31,34,-1)])
 H(11,24,37,[door(26,29)])
 V(3.5,-4,9);V(12,-4,9);H(9,3.5,12)
 H(-5.5,38,64,[win(43,59,6.3,9)],1,10.6,'ivory')
 V(63.5,-5,29,[-4.5,7.5,19.5].map(a=>win(a,a+9,0,8.65,'bay')),1,10.6,'ivory')
 H(29.5,38,64,[win(42,49,6.6,9.25),win(53,60,6.6,9.25)],1,10.6,'stone')
 V(38.5,20,29,[],1,10.6,'stone')
 f('rug',-33,-10,12,12);f('bed',-37,-10,7,7.6,90);f('nightstand',-39.5,-15,1.9,1.8);f('nightstand',-39.5,-5,1.9,1.8)
 f('chair',-24,-15.5,3.4,3.5,-40,2);f('plant',-22,-17.5,1.9,1.9);f('wardrobe',-21.5,-7,7.5,1.9,-90)
 f('tub',-38.6,8,6,3,90);f('vanity',-31.6,10,8,2.3,-90);f('toilet',-38.6,1.5,1.8,2.8);f('shower',-37.8,16,5.8,5.5)
 for(const x of [-28.6,-21.5])f('wardrobe',x,12,12,2.2,x< -25?90:-90)
 f('rug',-9.9,-9.2,13,13);f('fireplace',-18.5,-10.9,7,2,90);f('sofa',-5.8,-9.5,9,3.5,-90)
 f('coffee',-10.5,-9.5,4.5,3,90);f('chair',-12,-4,3.3,3.3,165,1);f('chair',-12,-15,3.3,3.3,15,1);f('plant',-18,-17,2.5,2.5)
 f('rug',-12,11.7,10,9);f('sofa',-12,8,8,3.2,0,2);f('coffee',-12,11.4,4.2,2);f('chair',-15,14.8,3,3,150,1);f('chair',-9,14.8,3,3,-150,1)
 f('plant',-5.5,17,2.1,2.1);f('plant',-1.7,12,1.6,1.6)
 f('dining',9.7,-12,12.8,8.8)
 f('counter',25,-4.45,11.5,2.25,180);f('fridge',35.1,-4.9,3,2.8,180);f('island',26,-11.7,10.5,5.6,180);f('range',35.6,-11.5,3.6,2.5,-90)
 f('wardrobe',28.8,.5,5,1.55,-90);f('toilet',35,-1.3,1.65,2.8);f('vanity',35.95,2.2,2.95,1.65,-90)
 f('wardrobe',33,9.9,6.8,1.7,180);f('counter',32,17.7,9.5,2.3,180);f('wardrobe',35.8,13.6,4,2,-90)
 f('plant',21.9,17.4,2,2);f('plant',13.5,17.4,2,2)
 for(let i=0;i<3;i++)f('car',52,[0,12,24][i],6.8,16.6,90,i)
 f('dining',(turn+38)/2,-20-deck/2,8.9,7.5,0,3)
 const extra=projection+wrap-14
 f('sofa',6.4,-27.4-extra*.4,9,3.3,90,3);f('sofa',12.95,-24.4-extra*.1,8.1,3.3,180,3)
 f('coffee',12.1,-28.7-extra*.27,5.8,3.25);f('chair',20.55,tip+4.2,3.1,3.1,-62,3);f('plant',3.25,-22.3,2.1,2.1)
 f('plant',37,-21.12,1.5,1.5)
 l=1
 slab(2,-20,38,-4);slab(2,-4,3.5,9);slab(12,-4,38,9);slab(2,9,38,12)
 // The dining room projects toward the yard. Its footprint is separate from the deck.
 slab(2,wingZ,18,-20)
 slab(2,tip,18,wingZ,'deck');slab(18,tip,turn,-20,'deck');slab(turn,edge,38,-20,'deck')
 slab(38,-25,45,-20,'deck')
 r('lounge','Upper lounge',18,-20,29,-4,23.6,-11.7,'The lounge opens to the stairs and to the inside corner of the deck.')
 const peninsula=kitchenette==='peninsula'
 const barInfo=peninsula?'A breakfast bar turns out from the sink wall. Stools face the dining alcove.':kitchenette==='island'?'A freestanding island faces the sink wall, with stools on the lounge side.':'A single run of cabinets with a sink, refrigerator and open shelves keeps the floor open.'
 r('bar','Kitchenette',2,-20,18,-4,11.4,kitchenette==='island'?-6.2:peninsula?-14.7:-14.1,barInfo)
 r('corner','Corner dining',2,wingZ,18,-20,10,(wingZ-20)/2,'Eight seats under a linear pendant. Full-height glass and high transoms look across both arms of the deck.')
 r('upperbath','Bath',29,-12,38,-4,33.5,-8,'The full bath opens off the hall, with no need to enter a bedroom.')
 r('nook','View nook',29,-20,38,-12,33.3,-16,'Two chairs look over the yard.')
 r('landing','Stair',3.5,-4,12,9,7.75,2,'Enclosed by a low guard upstairs. The landing opens directly to the lounge.')
 r('guest','Bedroom 1',12,0,beds===2?25:38,12,beds===2?18.5:20,5.8,beds===2?'A front-facing guest room.':'The two smaller rooms become a shared bedroom and sitting area.')
 if(beds===2) r('guest2','Bedroom 2',25,0,38,12,31.5,5.8,'Switch to one bedroom to combine the two front rooms.')
 r('deck','Lounge deck',turn,edge,38,-20,(turn+38)/2,-20-deck*.55,'The garden stair lands here. A continuous deck wraps around the dining room.','outdoor')
 r('return','Deck return',2,tip,18,wingZ,10,(tip+wingZ)/2,'The deck runs past the table and along the yard-facing glass.','outdoor')
 r('passage','Side deck',18,tip,turn,-20,(turn+18)/2,(tip-20)/2,'A clear walk connects the two outside seating areas.','outdoor')
 r('exttop','Garden stair',38,-43,45,-20,41.5,-33,'Open stair to the terrace below.','outdoor')
 H(-19.5,18,38,[win(18.45,36.9,0,12.55,'high')],1,13.25,'timber')
 H(wingZ+.3,2,18,[win(2.7,17.45,0,13.37,'panorama')],.6,14.02,'timber')
 V(17.7,wingZ+.6,-19.05,[win(wingZ+.64,-20.12,0,12.56,'panorama')],.6,13.24,'timber')
 V(2.5,wingZ+.6,-19,[win(wingZ+1.4,-23,.15,11.5,'high')],1,13.2,'ivory')
 H(11.5,2,38,[win(5,10,3,8.4),win(15,22,2,8.4),win(28,35,2,8.4)],1,9.5,'ivory')
 V(2.5,-19,11,[],1,9.5,'ivory')
 V(37.5,-19,11,[win(-18,-14,.6,9.1),win(-10,-6,6.4,9),win(2.4,8.4,2,8.3)],1,9.5,'ivory')
 V(3.5,-4,9,[],.3,3.5,'timber');H(9,3.5,12,[],.3,3.5,'timber')
 V(12,-4,11,[],.42,9.6);H(-4,3.5,7.75,[],.3,3.5,'timber')
 H(0,12,37,beds===2?[door(13,16),door(26,29)]:[door(13,16)],.42,9.6)
 if(beds===2)V(25,0,11,[],.42,9.6)
 H(-12,29,37);V(29,-12,-4);H(-4,29,37,[door(30,33,-1)])
 f('rug',22.5,-11.4,11.7,9.6);f('sofa',22.5,-8,8.1,3.1,180)
 f('chair',18.35,-13.25,3,3,60,1);f('chair',26.6,-13.25,3,3,-55,2);f('coffee',22.4,-11.5,4.5,2.5)
 // Keep the sink wall clear of the end chairs as the bay becomes shallower.
 const runStart=peninsula?-17.4:wingZ+10.6,runEnd=peninsula?-7.2:-11.585
 f('counter',4.21,(runStart+runEnd)/2,runEnd-runStart,2.35,90)
 f('fridge',peninsula?4.2:4.32,peninsula?-5.7:-10.09,2.64,peninsula?2.32:2.56,90)
 if(kitchenette==='island')f('island',11.35,-11.4-(projection-8)*.5,6.4,4.5,90)
 if(peninsula)f('island',9.135,-8.9,7.5,4.2)
 f('dining',10,wingZ+6.3,11,7.6,0,4)
 f('chair',31,-14.5,2.8,2.9,165,1);f('chair',35.2,-14.5,2.8,2.9,-165,1)
 f('plant',35.7,-17.95,1.8,1.8)
 f('shower',34.9,-9.7,3.9,3.9);f('vanity',31.1,-10.8,3.4,1.9);f('toilet',35.45,-6.1,1.55,2.6,-90)
 f('bed',20.7,5.7,6.1,7,-90);f('nightstand',23.2,9.5,1.4,1.5);f('wardrobe',13.35,7.6,6,1.95,90)
 if(beds===2){f('bed',32.4,4,6,7,0);f('wardrobe',26.4,7.9,5.5,1.95,90);f('nightstand',36.17,1.5,1.4,1.7)}
 else { f('rug',31,6,9,8);f('chair',29,8,3,3,150,1);f('chair',33,8,3,3,-150);f('desk',31,2.6,6,4.2);f('plant',35.5,9.6,1.8,1.8)}
 // The two chaise longues leave a route from the stair along the lounge glass.
 for(let x of [turn+2.4,turn+6.35])f('lounger',x,edge+4.1,2.9,6.35,180,3)
 const [size,offset,angle]=wrap===6?[2.15,1.6,18]:wrap===7?[2.4,1.9,28]:[2.7,2.25,42]
 f('chair',5.6,tip+offset,size,size,angle,3);f('coffee',8.75,tip+offset,2.3,1.75)
 f('chair',11.9,tip+offset,size,size,-angle,3)
 f('plant',2.9,tip+.95,1.25,1.25);f('plant',turn-1.25,tip+1.35,1.75,1.75)
 const base={rooms,walls,furniture,slabs,outdoor}
 if(!opt.form||opt.form==='original')return base
 const study=remodel(base,opt)
 if(study.outdoor.pond)pondGround(study)
 if(wildForms[opt.form])ground(study,opt)
 return study
}

// The long southern wing reaches over the great room. Keep the sliders clear
// of its floor beams and let the low timber siding turn the kitchen corner.
function pondGround({walls,rooms,outdoor,slabs,furniture}){
 const wall=(axis,p,a)=>walls.find(w=>!w.l&&w.axis===axis&&w.p===p&&w.a===a)
 const great=wall('x',-19.5,-20),dining=wall('x',-19.5,2),kitchen=wall('z',37.5,-19)
 great.op=[[-17,-10,2.35,8.45,'window'],[-7,.75,0,8.45,'slider']]
 for(const w of [great,dining,kitchen]){
  w.h=10.6
  w.cladding=true
  for(const op of w.op)if(op[4]==='slider')op[3]=8.45
 }
 rooms.find(r=>r.id==='great').desc='Wide sliding doors beside the hearth seating open onto the south patio. The ceiling rises over the sitting room to the north.'
 // The lower court projects past the deck. Use the actual upper edge for
 // column positions, and leave a clear lane on either side of the table.
 const paving=slabs.filter(s=>s.material==='terrace')
 const deck=slabs.filter(s=>s.material==='deck')
 const seats=furniture.filter(f=>!f.l&&f.v===3)
 const posts=[]
 const place=(x,z)=>{
  if(!paving.some(r=>x>=r.x1+.32&&x<=r.x2-.32&&z>=r.z1+.32&&z<=r.z2-.32))return
  if(seats.some(f=>Math.abs(x-f.x)<f.w/2+1.25&&Math.abs(z-f.z)<f.d/2+1.25))return
  if(posts.some(([u,v])=>Math.hypot(x-u,z-v)<6.5))return
  posts.push([x,z])
 }
 const [wing]=outdoor.volumes
 // A pair directly beneath the glazed corners, without a central post
 // through the patio lounge. Carry deep balconies at their outer corners.
 for(const x of [wing.x1+.41,wing.x2-.41])place(x,wing.z1+.41)
 const apron=x=>deck.find(r=>x>=r.x1&&x<r.x2)
 for(const x of [wing.x1+.41,wing.x2-.41,37.59,wing.x2+.41]){
  const r=apron(x)
  if(r)place(x,r.z1+.41)
 }
 for(const r of deck){
  if(r.x1>=38){
   const n=Math.ceil((r.z2-r.z1)/18)
   for(let i=0;i<=n;i++)place(r.x2-.41,r.z1+.41+(r.z2-r.z1-.82)*i/n)
  }else if(r.x1>=wing.x2){
   if(r.x2<38)place(r.x2-.41,r.z1+.41)
   if(r.x1>wing.x2)place(r.x1+.41,r.z1+.41)
  }
 }
 // Place the middle bay near the clear east side of the dining group.
 const table=seats.find(f=>f.kind==='dining')
 if(table){
  const x=table.x-table.w/2-2.5,r=apron(x)
  if(r)place(x,r.z1+.41)
 }
 outdoor.posts=posts
}
