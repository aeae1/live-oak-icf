// Independent timber trellises and low canopies, in feet above the main floor.
// These are visual studies of exterior shade only.
export function shadeStructure({outdoor:o},{shade},b,colors){
 if(!shade||shade==='open')return
 const {timber,stone,iron,ivory}=colors,{turn,tip,edge,wingZ}=o
 const solid=shade==='porch',top=21.8,mid=(a,d)=>(a+d)/2
 function post(x,z,pier=false){
  let w=solid&&pier?.91:.39
  b(x,(11.5+top)/2,z,w,top-11.5,w,solid&&pier?stone:timber)
  if(!solid)b(x,11.88,z,w+.05,.78,w+.05,iron)
 }
 function cover(x,z,u,v){
  const cx=mid(x,u),cz=mid(z,v),w=u-x,d=v-z
  if(solid){
   b(cx,top+.37,cz,w,.75,d,ivory)
   b(cx,top-.04,cz,w-.38,.09,d-.38,timber)
   b(cx,top+.79,cz,w+.03,.085,d+.03,iron)
  }else{
   for(let q of [z+.4,v-.4])b(cx,top-.09,q,w,.56,.38,timber)
   for(let q of [x+.4,u-.4])b(q,top-.08,cz,.36,.54,d,timber)
   const n=Math.ceil(w/.83)
   for(let j=0;j<n;j++)b(x+(j+.5)*w/n,top+.42,cz,.18,.48,d+.22,timber)
  }
 }
 if(shade==='screen'||solid){
  cover(2,tip,turn,wingZ)
  post(2.45,tip+.46,true);post(2.45,wingZ-.39);post(turn-.46,tip+.46,true)
  if(solid)cover(18,wingZ,turn,-20.05)
  else{
   post(turn-.46,wingZ-.4)
   for(let i=tip+.9;i<wingZ-.52;i+=.5)b(2.4,16.52,i,.32,10.04,.15,timber)
   for(let i=2.96;i<6.68;i+=.49)b(i,16.52,tip+.41,.165,10.04,.32,timber)
  }
 }
 if(shade==='arbor'||solid){
  cover(turn,edge,38,-20.05)
  post(37.54,edge+.46,true);post(37.54,-20.5)
  if(!solid){post(turn+.42,-20.5);post(turn+.42,edge+.4)}
  else{
   if(Math.abs(tip-edge)>1.25)post(turn+(edge<tip?.43:-.43),edge+.46)
   post(18.48,-20.52)
  }
 }
}
