// Flight endpoints mark the two finished landing edges. A flight always
// has one more rise than tread, including the final step onto the lawn.
export function treadCount({x,z,X,Z}){
 return Math.max(1,Math.round(Math.hypot(X-x,Z-z)/.9))
}

export function gardenStairs({data,b,rail,face,iron,timber,stone}){
 const {stairs=[],landings=[]}=data.outdoor
 const grade=-.55
 // Leave these in both cutaways so either plan shows the complete route.
 for(const {x1,z1,x2,z2,y,rails=[]} of landings){
  const w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2
  const n=Math.ceil(d*2)
  b(x,y-.49,z,w,.74,d,iron)
  b(x,y-.31,z,w+.02,.32,d+.02,timber)
  for(let i=0;i<n;i++)b(x,y-.065,z1+(i+.5)*d/n,w,.13,d/n-.018,timber)
  const h=y-.86-grade
  if(h>.4)for(const a of [x1+.32,x2-.32])for(const c of [z1+.32,z2-.32]){
   b(a,grade+h/2,c,.34,h,.34,iron)
   b(a,grade+.17,c,.58,.34,.58,stone)
   b(a,y-.94,c,.45,.16,.45,iron)
  }
  for(const [a,c,A,C] of rails)rail(a,y,c,A,y,C)
 }
 for(const flight of stairs){
  const {x,z,X,Z,width,y,Y}=flight
  const length=Math.hypot(X-x,Z-z)
  if(!length||y<=Y)continue
  const n=treadCount(flight),run=length/n,rise=(y-Y)/(n+1)
  const dx=(X-x)/length,dz=(Z-z)/length
  // Coordinates along the run and across the stair, in feet.
  const point=(t,u,h)=>[x+dx*t-dz*u,h,z+dz*t+dx*u]
  const box=(t,u,h,depth,w,thick,mat)=>
   b(...point(t,u,h),dx?depth:w,thick,dx?w:depth,mat)

  // Build plumb-sided steel channels. Miter the foot at each landing plane.
  function stringer(u,w,top,end,depth){
   const slope=(top-end)/length
   const a=Math.min(length,(top-Y)/slope),c=Math.min(length,(top-depth-Y)/slope)
   const profile=[[0,top],[a,top-slope*a]]
   if(a>c)profile.push([c,Y])
   profile.push([0,top-depth])
   const side=offset=>profile.map(([t,h])=>point(t,offset,h))
   const left=side(u-w/2),right=side(u+w/2)
   face(left,iron)
   face([...right].reverse(),iron)
   for(let i=0;i<left.length;i++){
    const j=(i+1)%left.length
    face([left[i],right[i],right[j],left[j]],iron)
   }
  }
  const edge=width/2-.09
  for(const u of [-edge,edge]){
   stringer(u,.18,y,Y,.94)
   rail(...point(0,u,y),...point(length,u,Y))
  }
  const wide=width>5.5
  if(wide)stringer(0,.23,y-rise-.21,Y-.21,.52)
  for(let i=0;i<n;i++){
   const start=i*run,h=y-rise*(i+1)
   // Two thick cedar or walnut planks on a recessed crossbar.
   for(const k of [.25,.75])box(start+run*k,0,h-.12,run/2-.012,width-.35,.24,timber)
   box(start+run*.44,0,h-.279,run*.64,width-.32,.08,iron)
   if(wide)box(start+run*.42,0,h-.408,run*.42,.21,.21,iron)
  }
 }
}
