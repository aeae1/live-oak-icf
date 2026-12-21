// Upper-floor rooms and glazing. Looking from the garden, low X is on the right.
// The stair, bedroom hall and bedroom walls stay fixed in every study.
export function interior(data,opt={}){
 const {outdoor,rooms,walls,furniture}=data
 const {volumes,side,sw}=outdoor
 const left=side==='left',kitchen=left?volumes.at(-1):volumes[0]
 const X=x=>left?40-x:x
 const wall=(axis,p,a,b,op=[],t=.42,h=10.4,mat='plaster')=>walls.push({l:1,axis,p,a,b,op,t,h,mat})
 const win=(a,b,s=0,h=10.42,k='panorama')=>[a,b,s,h,k]
 const f=(kind,x,z,w,d,rot=0,v=0)=>furniture.push({l:1,kind,x,z,w,d,rot,v})
 const room=(id,name,x1,z1,x2,z2,desc,x=(x1+x2)/2,z=(z1+z2)/2)=>rooms.push({l:1,id,name,x1,z1,x2,z2,desc,x,z,type:'room'})
 const inset=(a,b)=>Math.max(...volumes.filter(v=>v.x1<b&&v.x2>a).map(v=>v.z1))

 // Each projecting volume has a slider towards the lawn. At a step, the
 // return glass sits just inside the deeper wing and meets both headers.
 for(const [i,v] of volumes.entries()){
  const {x1,x2,z1}=v,prev=volumes[i-1]
  wall('x',z1+.3,x1,x2,[win(x1+.58,x2-.58,0,10.42,v===kitchen?'panorama':'high')],.6,11,'timber')
  if(!prev||prev.z1===z1)continue
  const a=Math.min(prev.z1,z1)+.6,b=Math.max(prev.z1,z1)+.6
  wall('z',x1+(prev.z1<z1?-.3:.3),a,b,b-a>=2.5?[win(a+.18,b-.72)]:[],.6,11,'timber')
 }

 // The SW studies keep all services off the west glass. A four-foot
 // passage connects the bedrooms and stair behind a central bathroom.
 const core=left||sw
 const bx=core?16:29,ex=core?24:38,bz=Math.max(-12,inset(bx,ex)+4.5)
 room('upperbath','Bath',bx,bz,ex,-4,'A shared full bath opens from the bedroom hall.')
 wall('x',bz,bx,core?ex:37)
 wall('z',bx,bz,-4)
 if(core)wall('z',ex,bz,-4)
 wall('x',-4,bx,core?ex:37,[[bx+.8,bx+3.8,0,8,'door',-1]])
 const back=core?ex-.25:37
 f('shower',back-1.98,bz+2.1,3.58,3.58)
 f('vanity',bx+2.07,bz+1.18,3.17,1.82)
 f('toilet',back-1.59,-5.46,1.5,2.53,-90)

 // The dining end is open to the kitchen. In shorter bays the table sits
 // nearer to the garden glass and a narrower crosswise island preserves the aisle.
 const front=kitchen.z1,style=opt.kitchenette||'wall'
 const tableZ=front+Math.min(sw?7.35:6.3,5.18+(-front-22)*(sw?.36:.24))
 const tablePos=sw&&!left?Math.min(10,kitchen.x2-6.86):X(10)
 const split=Math.min(-12,Math.max(-20,Math.round(tableZ+5)))
 const start=tableZ+4.25
 const runStart=Math.max(-19.5,start),runEnd=Math.min(-7.22,runStart+10.2)
 const westKitchen=left&&sw
 const sink=westKitchen?(bz-7)/2:(runStart+runEnd)/2
 const barX=left?24:2
 const brief=style==='peninsula'?'A breakfast bar turns out from the sink wall. Stools look toward the dining table.':style==='island'?'A freestanding island gives the kitchenette its own counter seating.':'Cabinets, open shelving, a sink and refrigeration share a wall. The center stays open.'
 room('bar','Kitchenette',barX,split,left?38:sw?16:18,-4,brief,X(10.9),style==='island'?-6.13:(split-4)/2)
 room('corner','Corner dining',left?24:2,front,left?38:sw?16:18,split,'Eight places beneath a long pendant with views through glass on two sides.',tablePos,tableZ)
 f('dining',tablePos,tableZ,11,7.6,0,4)
 if(westKitchen){
  // Turn the wet bar inboard onto the bath wall. A continuous path runs
  // past the island and reaches the sliders from either end of the room.
  f('counter',ex+1.39,sink,-bz-7,2.35,90)
  f('fridge',ex+1.39,-5.6,2.58,2.35,90)
  if(style==='island')f('island',31.62,-8.3,5.8,3.68,90)
  if(style==='peninsula')f('island',29.84,bz+1.82,6.5,3.62)
 }else{
  f('counter',X(4.21),sink,runEnd-runStart,2.35,left?-90:90)
  f('fridge',X(4.2),runEnd+1.51,2.6,2.32,left?-90:90)
  if(style==='island'){
   if(front> -27)f('island',X(11.65),-8.83,5.65,3.65)
   else f('island',X(11.5),Math.max(-14,Math.min(-10.45,(tableZ+1.65)/2)),6.25,4.54,left?-90:90)
  }
  if(style==='peninsula'){
   const depth=front> -24?3.16:4.08
   f('island',X(9.135),runEnd+.19-depth/2,7.5,depth)
  }
 }

 // The side gable sits on the low-X side. Lift its adjoining glass above
 // the roof. Leave the kitchen wall solid behind the upper shelves.
 for(const low of [true,false]){
  const z=(low?volumes[0]:volumes.at(-1)).z1,op=[]
  if(sw&&!low){
   // Keep both panes full height and put the single cedar break on the
   // guest-room partition. The timber wall type extends transoms to the roof.
   wall('z',37.5,z+.6,11,[win(z+.72,-.22),win(.22,10.81)],1,11,'timber')
   continue
  }
  const sill=low?3.6:.72
  if(low&&opt.form==='49B'){
   op.push(win(z+1.12,-23.75,0,10.37,'panorama'))
  }else if(low!==left){
   op.push(win(z+1.12,Math.min(z+8.9,runStart-.5),z< -29?.25:sill,10.37,'high'))
  }else{
   const end=low?-5.7:bz-1
   if(end-z>4)op.push(win(z+1.26,end,sill,9.6,'high'))
   if(!low)op.push(win(bz+1.5,-5.5,6.5,9,'window'))
  }
  op.push(low?win(-1.7,6.2,4.25,8.8,'window'):win(2.4,8.4,2,8.3,'window'))
  wall('z',low?2.5:37.5,z+.6,11,op,1,11,'ivory')
 }

 if(sw){
  // Keep the guest bed and storage on the interior partitions. The west
  // guest faces the forest and the window line is free of tall furniture.
  const second=rooms.find(r=>r.id==='guest2')
  if(second){
   second.desc='The bed looks toward the west glass. A full-height slider opens onto the wraparound terrace.'
   for(const item of furniture){
    if(item.l!==1||item.z<=0||item.x<25)continue
    if(item.kind==='bed')Object.assign(item,{x:28.9,z:6.86,w:5.33,d:7.28,rot:90})
    if(item.kind==='nightstand')Object.assign(item,{x:26.4,z:10.26,w:1.5,d:1.34})
    if(item.kind==='wardrobe')Object.assign(item,{x:32.6,z:1.22,w:5.7,d:1.85,rot:0})
   }
  }else{
   // Keep the two chairs and plant in the larger guest room clear of the door track.
   for(const item of furniture){
    if(item.l!==1||item.z<=0||item.x<25)continue
    if(item.kind==='chair')item.x=item.x<31?28:32.3
    if(item.kind==='plant')item.x=35.44
   }
  }
 }

 // Turn the sofa to face across the lounge. The smallest bays use a
 // loveseat. Extra depth creates room for a second chair and reading nook.
 const lx=left?2:sw?24:18,rx=left?16:sw?38:29
 const edge=inset(lx,rx),deep=edge<=-19
 const seatX=left?4.72:sw?26.34:27.1,sign=left||sw?1:-1
 const center=left?Math.min(-9.82,(edge-4)/2):Math.min(-8.25,(edge-2)/2)
 const len=Math.min(8.2,Math.max(5.35,-edge-9.5))
 const tableX=seatX+sign*3.17,chairX=seatX+sign*6.04
 room('lounge','Upper lounge',lx,edge,rx,-4,'The small upstairs lounge opens onto the deck and the kitchenette.',tableX,center)
 f('rug',tableX,center,8.62,len+.45)
 f('sofa',seatX,center,len,2.86,90*sign)
 f('coffee',tableX,center,deep?4.12:3.24,1.86,90)
 if(deep){
  for(const i of [-1,1])f('chair',chairX,center+i*2.2,2.74,2.74,-sign*(90+i*24),i===1?1:2)
 }else f('chair',chairX,center,2.73,2.73,-sign*90,1)
 const nook=inset(bx,ex)
 if(bz-nook>=6.7){
  room('nook','View nook',bx,nook,ex,bz,'A quiet pair of chairs by the glass.')
  const z=bz-2.12
  f('chair',bx+2.16,z,2.56,2.64,159,1)
  f('chair',ex-2.48,z,2.56,2.64,-159,1)
  if(bz-nook>8.6)f('plant',ex-2.1,nook+1.8,1.65,1.65)
 }

 // Secondary projections can form an independent reading or work corner.
 // Leave small steps free as passages to the glass doors.
 for(const [i,v] of volumes.entries()){
  if(v===kitchen||v.x2-v.x1<7.5)continue
  const z2=sw?Math.min(nook,edge):v.x1>=bx?nook:edge
  if(z2-v.z1<7.8)continue
  const mx=(v.x1+v.x2)/2,mz=(v.z1+z2)/2
  room('study'+i,'Study',v.x1,v.z1,v.x2,z2,'A work table looks out into the garden, with space to pass behind the chair.')
  f('desk',mx,mz,5.1,4.45)
  if(v.x2-v.x1>9)f('plant',v.x1+1.77,v.z1+1.7,1.42,1.42)
 }

 const roomCam=(x,z,tx,tz,ty=16)=>({eye:[x,16.88,z],target:[tx,ty,tz]})
 const neighbor=left?volumes.at(-2):volumes[1]
 const seeCorner=neighbor&&neighbor.z1>=front+4&&kitchen.x2-kitchen.x1<23
 outdoor.cameras={
  Dining:westKitchen?roomCam(27.88,tableZ+9.42,31.36,tableZ-.72,16.48):roomCam(X(seeCorner?6.63:15.61),tableZ+9.42,X(seeCorner?11.12:9.38),tableZ-.72,16.48),
  Kitchenette:westKitchen?roomCam(35.84,front+2.16,26.4,sink,15.95):roomCam(sw?Math.min(kitchen.x2-1.05,16.2):X(16.2),front+2.16,X(5.97),sink,15.95),
  Lounge:roomCam(left?14.12:sw?25.18:16.28,-5.26,tableX,center-.85,15.64)
 }
 return data
}
