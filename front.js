// Street elevation only. The upper floor stays eight feet back from the
// bedroom wing, and the open porch sits in front of the original recessed door.
export function arrival({data,b,beam,panel,seam,timber,metal,stone,ivory,iron,rib,bulb}){
 const {profile,side}=data.outdoor
 const peaked=['twin','barn','spine'].includes(profile)
 const low=['boxes','plate','hip'].includes(profile)
 const rising=['mono','offset','saw'].includes(profile)
 const reverse=side==='left'
 const pier=reverse?-2.94:8.94,post=6-pier
 const screen=(x1,x2,z,y,h,n,depth)=>{
  for(let j=0;j<n;j++)b(x1+(x2-x1)*j/(n-1),y,z,.135,h,depth,timber)
 }
 // Two paneled leaves between a pair of sidelights. Leave the glazed head
 // and black mullions of the existing entrance visible above the door.
 for(const x of [1.65,4.35]){
  b(x,3.62,14.58,2.5,7.17,.12,iron)
  for(let k=-2;k<=2;k++)b(x+k*.483,3.6,14.66,.468,7.03,.063,timber)
  const handle=x<3?2.59:3.41
  b(handle,4.09,14.84,.078,3.06,.083,0xc9a05f)
  for(const y of [2.69,5.5])b(handle,y,14.757,.08,.073,.16,0xc9a05f)
 }
 // A low cedar ceiling in the recess leads out to a taller, offset portal.
 b(3,10.91,18.28,13.65,.49,7.61,metal)
 for(let x=-3.2;x<9.5;x+=.55)b(x,10.61,18.4,.53,.13,7.4,timber)
 for(let x of [.16,5.84])for(let z of [16.14,20.4])b(x,10.522,z,.29,.055,.29,bulb)
 const a=-4.25,e=10.25,z=23.44
 const section=peaked?[[a,11.2],[profile==='spine'?1.1:3,profile==='barn'?15.48:14.36],[e,11.2]]:
  low?[[a,11.68],[e,11.68]]:
  rising?[[a,11.27],[e,14.06]]:[[a,13.1],[3.4,11.3],[e,12.74]]
 const height=x=>{
  const j=section.findIndex(([q])=>q>x),i=j<0?section.length-1:Math.max(1,j)
  const [l,y]=section[i-1],[r,h]=section[i]
  return y+(x-l)*(h-y)/(r-l)
 }
 for(let j=1;j<section.length;j++){
  const [x,y]=section[j-1],[u,h]=section[j]
  panel([x,y,19.82],[u,h,19.82],[u,h,z],[x,y,z])
  for(let k=20.1;k<z;k+=1.17)seam(x,y,k,u,h,k)
  beam(x,y-.49,z-.1,u,h-.49,z-.1,.28,.34,rib)
  beam(x,y-.72,z-.59,u,h-.72,z-.59,.45,.69,timber)
 }
 // One side is a solid limestone blade, the other a pair of bronze posts
 // with fine cedar fins. Neither enters the center of the approach.
 const hi=height(pier)-.4,cap=height(post)-.4
 b(pier,(hi-.52)/2,21.55,2.06,hi+.52,3.24,stone)
 b(pier,5.72,23.24,.4,3.9,.18,iron)
 b(pier,5.72,23.35,.21,3.56,.072,bulb)
 for(let x of [post-.44,post+.44])b(x,(cap-.52)/2,22.54,.29,cap+.52,.45,iron)
 b(post,.14,22.53,1.32,1.33,1.14,stone)
 for(let x of [post-.22,post,post+.22])b(x,cap/2+.35,22.51,.113,cap-.7,.26,timber)
 b(post,cap-.56,22.53,1.29,.34,.53,iron)
 if(peaked){
  b(3,10.67,22.66,12.39,.32,.41,timber)
  let [x,h]=section[1]
  b(x,(10.7+h-.72)/2,22.66,.29,h-11.42,.3,timber)
 }
 // Deep sills and shadow boxes emphasize the recessed upper floor. On
 // broad, low roofs one long hood connects two independent window bays.
 const reveal=(a,e,y,h,z,d,finish)=>{
  const mid=(a+e)/2,w=e-a+.52,center=z+d/2
  for(let x of [a-.14,e+.14])b(x,(y+h)/2,center,.27,h-y,d,finish)
  b(mid,h+.14,center,w,.28,d,finish)
  b(mid,y-.11,center,w,.22,d,iron)
  b(mid,h+.26,z+d,w+.25,.12,.18,rib)
 }
 reveal(5,10,14.5,19.9,11.98,1.36,stone)
 reveal(15,22,13.5,19.9,11.98,low?.87:1.68,peaked?stone:timber)
 reveal(28,35,13.5,19.9,11.98,low?.87:1.34,peaked?stone:timber)
 if(low){
  b(25,20.54,13,23.8,.63,2.16,ivory)
  b(25,20.9,13.1,24.04,.12,2.42,rib)
  b(25,16.65,12.18,4.7,7.24,.44,iron)
  screen(22.84,27.16,12.57,16.65,7.24,12,.39)
 }else if(peaked){
  b(12.49,16.78,12.19,2.02,8.59,.41,stone)
  b(12.49,21.13,12.2,2.24,.17,.54,iron)
 }else{
  // A vertical timber return stops short of the glazing on the stair bay.
  const x=reverse?36.58:12.38
  b(x,16.83,12.18,2.36,8.56,.41,iron)
  screen(x-.94,x+.94,12.66,16.83,8.57,6,.61)
  for(const x of [18.5,31.5]){
   b(x,20.44,12.95,8.57,.29,2.08,metal)
   for(let k=-3;k<=3;k++)b(x+k*1.18,20.24,13.01,.15,.21,2.06,timber)
  }
 }
 // Match the lower gabled reading room to the entry, and carry a single
 // horizontal line over the two high side-garage windows.
 reveal(-17,-7,.8,10.6,19.98,1.18,peaked?stone:timber)
 b(-12,11.13,20.95,12.42,.36,2.06,rib)
 b(-12,10.92,20.98,12.12,.12,1.94,timber)
 if(!low)screen(-6.37,-5.06,20.23,5.76,10.28,5,.58)
 b(51,9.58,30.69,20.74,.29,1.48,iron)
 b(51,9.36,30.64,20.46,.19,1.37,timber)
}
