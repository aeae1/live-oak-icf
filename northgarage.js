// North is +Z, east is -X. Keep the garage outside the heated footprint.
// All changes are made in place because the upper-floor builder shares
// references to the room, wall, furnishing and slab arrays.
export function northGarage(data,design){
 const {slabs,rooms,walls,furniture}=data
 const room=id=>rooms.find(r=>r.id===id&&!r.l)
 const existing=(axis,p)=>walls.find(w=>!w.l&&w.axis===axis&&w.p===p)
 const door=(a,b,sgn=1)=>[a,b,0,8,'door',sgn]
 const window=(a,b,s=1.6,h=9)=>[a,b,s,h,'window']
 const add=(axis,p,a,b,op=[],t=1,h=10.6,mat='ivory')=>walls.push({axis,p,a,b,op,t,h,mat,l:0})
 const item=(kind,x,z,w,d,rot=0,v=0)=>furniture.push({kind,x,z,w,d,rot,v,l:0})
 const remove=(list,condition)=>{
  for(let i=list.length-1;i>=0;i--)if(!list[i].l&&condition(list[i]))list.splice(i,1)
 }
 const z1=design.garageZ,z2=z1+26
 const garage=data.garage={x1:-78,x2:-42,z1,z2}
 Object.assign(slabs.find(s=>s.material==='garage'),garage)
 Object.assign(room('garage'),garage,{x:-60,z:z1+13,desc:'Three north-facing doors open to the drive. The inside door leads to the mudroom beside the primary suite.'})
 remove(walls,w=>w.axis==='x'?w.a>=38:w.p>38)
 remove(furniture,f=>f.kind==='car')
 const bays=[-72,-60,-48]
 add('x',z2-.5,-78,-42,bays.map(x=>[x-4.5,x+4.5,0,8.65,'bay']),1,10.6,'stone')
 add('x',z1+.5,-78,-42,[window(-74,-65,6.3),window(-61,-51,6.3)])
 add('z',-77.5,z1+1,z2-1,[window(z1+4,z1+11,6.5),window(z1+15,z1+22,6.5)])
 // Only the portion projecting beyond the house needs a second return wall.
 add('z',-42.5,20,z2-1,[],1,10.6,'stone')
 bays.forEach((x,i)=>item('car',x,z1+13.2,i===2?6:6.8,16.6,0,i))

 // The same doorway works for each offset of the garage. Its swing is
 // inside the house, away from the parked cars. No passage through the suite.
 const east=existing('z',-41.5)
 east.op=east.op.filter(o=>o[1]<0)
 if(z1>=8)east.op.push(window(2,z1-1.5,6.5))
 east.op.push(door(15,18))
 existing('z',-20).op.push([14.65,18.65,0,9,'open'])
 existing('z',-30).b=14
 add('x',14,-41,-20,[],.42,10.5,'plaster')
 Object.assign(room('mud'),{x1:-42,z1:14,x2:-20,z2:20,x:-31,z:16.9,desc:'A windowed passage connects the garage to the sitting area. Shallow coat storage leaves a clear path along the north wall.'})
 Object.assign(room('bath'),{z2:14,z:6.5})
 Object.assign(room('closet'),{z2:14,z:9.5})
 Object.assign(room('foyer'),{z1:9,z:12})
 remove(furniture,f=>f.x> -42&&f.x< -20&&f.z>=0)
 item('wardrobe',-31.5,14.95,10.5,1.3)
 item('toilet',-39.2,1,1.8,2.8)
 item('tub',-39.2,5.72,5.8,3,90)
 item('shower',-38.35,11.31,4.8,4.6,180)
 item('vanity',-31.64,8.6,8.1,2.3,-90)
 for(const x of [-28.6,-21.5])item('wardrobe',x,9.5,7.8,2.2,x< -25?90:-90)
 // Keep the route to the foyer open behind the sitting group.
 for(const f of furniture)if(!f.l&&f.x> -20&&f.x< -3&&f.z>3&&f.kind!=='plant')f.z-=3.3
 const readingChair=furniture.find(f=>!f.l&&f.kind==='chair'&&f.x===-24)
 if(readingChair)readingChair.x=-25.6
 const plant=furniture.find(f=>!f.l&&f.kind==='plant'&&f.x===-5.5)
 if(plant)plant.z=9.8

 // The old mudroom is a service hall with a coffee counter beside the pantry.
 // Move the range to the inside wall to open the west kitchen to the patio.
 rooms.push({id:'coffeeBar',name:'Coffee bar',x1:24,z1:4,x2:38,z2:11,x:30.6,z:6.94,l:0,type:'room',
  desc:'A second counter off the kitchen serves the flex room and keeps the route to the laundry open.'})
 room('utility').desc='Laundry and storage open to the service hall beside the coffee bar.'
 room('kitchen').desc='Wide sliders open south to the dining patio and west to the covered terrace. A long island faces the living space.'
 existing('z',37.5).op=[[-17.5,-7.5,0,9.5,'slider'],window(5,9,2.5,9),window(12,17,6.4,9)]
 for(const f of furniture){
  if(f.l)continue
  if(f.kind==='counter'&&f.z<0){f.x=24;f.w=8.5}
  if(f.kind==='range')Object.assign(f,{x:30.4,z:-4.67,rot:180})
  if(f.kind==='wardrobe'&&f.x===33)Object.assign(f,{kind:'counter',x:33,z:9.58,w:7.4,d:2.18})
 }
}
