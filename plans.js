import {symbol} from './symbols.js'
import {treadCount} from './stairs.js?v=6'
const line=(x,z,u,v,col='#44584c',sz=.1)=>`<path d="M${x} ${z}L${u} ${v}" fill="none" stroke="${col}" stroke-width="${sz}"/>`
const rect=(x,z,w,d,c)=>`<rect x="${x}" y="${z}" width="${w}" height="${d}" fill="${c}"/>`
const label=(x,z,text,size=1.26,ink='#223c33')=>`<text x="${x}" y="${z}" font-size="${size}" text-anchor="middle" font-weight="600" fill="${ink}" paint-order="stroke" stroke="#fffffa" stroke-width=".48" stroke-linejoin="round">${text}</text>`
const feet=d=>Number(d.toFixed(2))+'′'
// The street is +Z (down), and east is -X (left). Keep the compass in
// screen space so moving the drawing never changes its size or position.
const compass=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" role="img"
 aria-label="North points down toward the front street. South is up toward the backyard. East is left and west is right."
 style="position:absolute;left:var(--pad,16px);top:clamp(76px,calc(180px - 16vw),112px);width:clamp(68px,8vw,86px);height:auto;pointer-events:none">
 <circle cx="44" cy="44" r="43" fill="#fffffc" fill-opacity=".95" stroke="#d2d9cf"/>
 <circle cx="44" cy="44" r="19.5" fill="none" stroke="#bbc9be"/>
 <path d="M28 28l4 4m24 24 4 4M28 60l4-4m24-24 4-4" stroke="#9eaea3" stroke-width="1.5"/>
 <path d="M44 20 49 39 68 44 49 49H39L20 44 39 39Z" fill="#355b50"/>
 <path d="M44 20V44L49 39ZM20 44H44L39 39ZM68 44H44L49 49Z" fill="#8ea79b"/>
 <path d="M39 49 44 44 49 49 44 68Z" fill="#b5462b"/>
 <path d="M44 44 49 49 44 68Z" fill="#e08258"/>
 <circle cx="44" cy="44" r="2.7" fill="#fffdf8"/>
 <g text-anchor="middle" font-size="13" font-weight="600" fill="#244c41">
  <text x="44" y="16">S</text><text x="11" y="48.5">E</text><text x="76.5" y="48.5">W</text>
  <text x="44" y="82" font-size="15" font-weight="700" fill="#ad3f28">N</text>
 </g>
</svg>`
// Include the width of the stair flight, even when its centerline runs sideways.
function sheet(data,level){
 const {volumes,rails,posts,stairs,landings,sw,pond}=data.outdoor
 const rear=Math.min(...volumes.map(r=>r.z1))
 let left=level?2:-42, right=level||sw?38:64, top=rear, bottom=level?12:sw?23:30
 const wild=!level&&!!data.outdoor.wild
 // Size the new plan to its actual pavilions, links and garage.
 if(wild){left=Infinity;right=-Infinity;bottom=-Infinity}
 const point=(x,z)=>{
  left=Math.min(x,left);right=Math.max(x,right)
  top=Math.min(z,top);bottom=Math.max(z,bottom)
 }
 const footprints=wild?[...data.outdoor.wings,data.garage]:[]
 for(const {x1,z1,x2,z2} of [...data.slabs.filter(r=>r.l===level),...landings,...volumes,...footprints]){
  point(x1,z1);point(x2,z2)
 }
 for(const [x,z,X,Z] of rails){point(x,z);point(X,Z)}
 for(const [x,z] of posts)point(x,z)
 for(const {x,z,X,Z,width} of stairs){
  const dx=x===X?width/2:0,dz=z===Z?width/2:0
  point(Math.min(x,X)-dx,Math.min(z,Z)-dz);point(Math.max(x,X)+dx,Math.max(z,Z)+dz)
 }
 // Keep room for the additional wing offset and overall width strings.
 if(pond&&level){left-=2.6;top-=2.4}
 if(wild){top-=2;bottom+=5}
 return {rear,left,right,top,bottom,sw,pond:!!pond,wild}
}
// Walk the perimeter once so adjoining upstairs volumes do not look like
// partitions in the main-floor drawing. The dotted line denotes enclosed area.
function upperOutline({volumes,pond},names){
 const first=volumes[0],points=volumes.flatMap(v=>[[v.x1,v.z1],[v.x2,v.z1]])
 const ink='#955138'
 // Only the dining wing extends east of the stair. Its north wall stops
 // at the great room roof, 16 feet short of the bedrooms' north wall.
 const start=pond?-4:first.z2,back=pond?'V12 H2 V-4':'V'+first.z2
 let s=`<path d="M${first.x1} ${start} L${points.join(' ')} ${back} Z" fill="none" stroke="${ink}" stroke-width=".21" stroke-dasharray=".93 .57" opacity=".82"/>`
 if(names){
  s+=`<path d="M-75 -5 h5" stroke="${ink}" stroke-width=".21" stroke-dasharray=".93 .57"/>`
  s+=label(-57,-4.5,'Upper floor above',1.48,ink)
 }
 return s
}
function bayArrows(data){
 let s=''
 for(const wall of data.walls)if(!wall.l&&wall.axis==='x'){
  for(const [a,b,,,kind] of wall.op)if(kind==='bay'){
   s+=`<path transform="translate(${(a+b)/2} ${data.garage.z2+.36})" d="M0 0V1.95m-.81-.84L0 1.95l.81-.84" fill="none" stroke="#436256" stroke-linecap="round" stroke-width=".2"/>`
  }
 }
 return s
}

// Show just the approaches at the north edge. Draw them under the floor
// surfaces so the paving stops at each porch or court.
function arrival(data,frame){
 const {x1,x2,z2}=data.garage,[x,z]=data.outdoor.entry
 const end=frame.bottom-1.8,bay=(x2-x1)/3
 const fill='#eeeee8',joint='#d0d4cb'
 let s=rect(x1,z2,x2-x1,end-z2,fill)
 for(let i=0;i<=3;i++)s+=line(x1+i*bay,z2,x1+i*bay,end,joint,.09)
 s+=rect(x-3,z,6,end-z,'#eee9dc')
 for(let p=end-4;p>z;p-=4)s+=line(x-3,p,x+3,p,'#ddd7c8',.1)
 return s
}

// Dimension the enclosing rectangle rather than adding disjoint wing
// widths. Covered decks and the lawn stair affect framing only.
function wingDimensions(data,frame,dim,names,dimensions){
 const {wings,volumes}=data.outdoor
 const a=Math.min(...wings.map(r=>r.x1)),b=Math.max(...wings.map(r=>r.x2))
 const c=Math.min(...wings.map(r=>r.z1)),d=Math.max(...wings.map(r=>r.z2))
 const start=Math.min(data.garage.x1,a),end=Math.max(data.garage.x2,b)
 const mid=(frame.left+frame.right)/2
 const ink='#955138',green='#526c61'
 const top=frame.top-5.35,base=frame.bottom+5.8
 let s=label(mid,base,'STREET · NORTH',1.38,green)
 if(dimensions){
  s+=dim(a,frame.top+.28,b,feet(b-a)+' house')
  s+=dim(start,frame.bottom+1.12,end,feet(end-start)+' with garage')
  s+=`<g transform="translate(${frame.left-1.4},${d}) rotate(-90)">${dim(0,0,d-c,feet(d-c))}</g>`
  if(names){
   const upperWidth=volumes.at(-1).x2-volumes[0].x1
   s+=`<path d="M${frame.left} ${top-.53} h6" fill="none" stroke="${ink}" stroke-width=".25" stroke-dasharray="1 .55"/>`
   s+=`<text x="${frame.left+7.3}" y="${top}" font-size="1.5" font-weight="600" fill="${ink}">${feet(upperWidth)} upper floor</text>`
  }
 }
 return s+label(dimensions&&names?(mid+frame.right)/2:mid,top,'BACKYARD · SOUTH',1.38,green)
}

// In the gallery of whole plans, preserve names of the spaces that make
// each layout distinct. Narrow connecting halls take a vertical label.
function wingLabels(rooms){
 const short={'Primary suite':'Primary','Great room':'Living','Hearth room':'Hearth',
  'Dining hall':'Dining','Open flex':'Flex','Garden gallery':'Gallery',
  'North gallery':'Gallery','Light court':'Court','Garden court':'Court',
  'Patio lounge':'Patio','Patio dining':'Dining','Drop zone':'Drop',Stair:'UP'}
 let s=''
 for(const {l,id,x1,x2,z1,z2,name} of rooms){
  if(l||id==='outside')continue
  const txt=short[name]||name
  const x=(x1+x2)/2,z=(z1+z2)/2,w=x2-x1,d=z2-z1
  const vertical=w<15&&d>w*1.45&&txt.length>=4
  const span=vertical?d:w,cross=vertical?w:d
  const size=Math.min(4.2,(span-1.45)/(txt.length*.59),cross*.64)
  if(size<2.4)continue
  if(vertical)s+=`<g transform="rotate(-90 ${x} ${z})">`
  s+=label(x,z+size*.35,txt,size)
  if(vertical)s+='</g>'
 }
 return s
}
// At fit-to-width on a phone the new footprint can approach 150 feet.
// Keep large room names until the user zooms into the dimensioned drawing.
function overviewLabels(rooms,level){
 const names=level?{landing:'DN',guest:'Bed 1',guest2:'Bed 2',lounge:'Lounge',
  upperbath:'Bath',bar:'Kitchenette',corner:'Dining',deck:'Sun deck',westDeck:'West terrace',balcony:'Balcony'}
 :{primary:'Primary',great:'Living',library:'Sitting',garage:'3-car garage',
  dining:'Dining',kitchen:'Kitchen',foyer:'Entry',flex:'Flex',terrace:'Patio',
  patioDining:'Dining',westPatio:'West patio',bath:'Bath',mud:'Mudroom'}
 let s=''
 for(const {id,x:anchor,z,x1,x2,z1,z2,l} of rooms)if(l===level&&names[id]){
  const vertical=id==='westPatio'||id==='westDeck'
  const x=level&&id!=='deck'?(x1+x2)/2:anchor
  const span=level?Math.max(2,2*(vertical?Math.min(z-z1,z2-z):Math.min(x-x1,x2-x))):x2-x1
  const size=vertical&&!level?2.9:Math.min(level?2.2:3.25,(span-1)/((level?.63:.58)*names[id].length))
  if(vertical)s+=`<g transform="rotate(-90 ${x} ${z})">`
  s+=label(x,z+size*.35,names[id],size)
  if(vertical)s+='</g>'
 }
 return s
}
function gardenStairs({stairs,landings},upper,names){
 let s=''
 for(const {x1,z1,x2,z2,rails=[]} of landings){
  s+=rect(x1,z1,x2-x1,z2-z1,'#f0dfc7')
  for(let z=z1+.5;z<z2;z+=.5)s+=line(x1,z,x2,z,'#c8b498',.05)
  s+=`<rect x="${x1}" y="${z1}" width="${x2-x1}" height="${z2-z1}" fill="none" stroke="#95836a" stroke-width=".09"/>`
  for(const [x,z,X,Z] of rails)s+=line(x,z,X,Z,'#526e68',.18)
  if(!upper)for(const x of [x1+.32,x2-.32])for(const z of [z1+.32,z2-.32])s+=rect(x-.17,z-.17,.34,.34,'#293b36')
 }
 for(const flight of stairs){
  const {x,z,X,Z,width}=flight
  const length=Math.hypot(X-x,Z-z),half=width/2
  if(!length)continue
  // Local positive X descends each run. Rotate the arrow independently of the type.
  const angle=Math.atan2(Z-z,X-x)*180/Math.PI,n=treadCount(flight)
  s+=`<g transform="translate(${x} ${z}) rotate(${angle})">`+rect(0,-half,length,width,'#e7d2b6')
  for(let i=0;i<=n;i++)s+=line(i*length/n,-half,i*length/n,half,'#847665',.09)
  for(const offset of [-half,half])s+=line(0,offset,length,offset,'#526e68',.18)
  const start=upper?.6:length-.6, end=length-start, wing=end+(upper?-1:1)
  s+=`<path d="M${start} 0 H${end} M${wing} -.72 L${end} 0 ${wing} .72" fill="none" stroke="#684827" stroke-width=".18" stroke-linejoin="round"/>`
  if(names){
   const text=(length>=15?'Garden stair · ':'')+(upper?'DN':'UP')
   const span=length>=15?10:2.25
   s+=`<g transform="translate(${length/2} 0) rotate(${angle>0||angle===-180?180:0})">`
   s+=rect(-span/2,-.82,span,1.64,'#fffcf4')+label(0,.37,text,1.07)+'</g>'
  }
  s+='</g>'
 }
 return s
}
export function planView(el,onMove){
 let W,H,scale=1,cx,cz,base=1,l=0,pts=new Map(),svg,frame
 const planToCanvas=({x,z})=>[W/2+(x-cx)*scale,H/2+(z-cz)*scale]
 const pick=(x,z)=>({x:cx+(x-W/2)/scale,z:cz+(z-H/2)/scale,y:11.5*l})
 function draw(){
  if(!svg)return
  if(frame?.sw&&(!l||frame.pond))svg.setAttribute('data-overview',scale<(l||frame.wild?5.5:4.5)?'on':'off')
  svg.setAttribute('viewBox',[cx-W/2/scale,cz-H/2/scale,W/scale,H/scale].join(' '))
  onMove()
 }
 function fit(){W=el.clientWidth;H=el.clientHeight;if(!W||!H)return
  if(frame){
   const {left,right,top,bottom,sw}=frame
   const preview=el.parentElement?.querySelector('#preview:not([hidden])')
   const upper=Math.max(66,preview?preview.offsetTop+preview.offsetHeight+4:0)
   const lower=H<390?58:92
   const spanX=right-left+10,spanZ=bottom-top+16
   if(sw){
    // Keep the western deck outside the right-hand zoom strip, even when
    // a long west stair determines the entire width of the sheet.
    // In portrait the western patio ends above the zoom buttons, so leave
    // space only for the occupied part of that control strip.
    const inset=frame.wild&&W<480&&H>=650?13:W<800?43:70
    const free=Math.max(.6,(H-upper-lower)/spanZ)
    const shift=Math.max(0,Math.min(inset,inset-(W-26-free*spanX)))
    base=scale=Math.max(.6,Math.min((W-26-shift)/spanX,free))
    cx=(left+right)/2-1.5+shift/(2*scale)
    cz=(top+bottom)/2-1+(lower-upper)/(2*scale)
    draw();return
   }
   base=scale=Math.max(.6,Math.min((W-26)/spanX,(H-upper-lower)/spanZ))
   cx=(left+right)/2-1.5;cz=(top+bottom)/2-1+(lower-upper)/(2*scale);draw();return
  }
  base=scale=Math.min((W-26)/(l?57:119),(H-149)/(l?72:89));base=scale=Math.max(1,base)
  cx=l?22:10;cz=l?-14:-6;draw()
 }
 function zoom(factor,x=W/2,y=H/2){
  let a=pick(x,y);scale=Math.min(base*12,Math.max(.55*base,scale*factor));let b=pick(x,y);cx+=a.x-b.x;cz+=a.z-b.z;draw()
 }
 function render(data,opt,level,reset=true){
  l=level;let s=''
  const col='#293b36',edge='#526e68'
  const {rails,posts,wingZ,tip,edge:deckZ,modern,volumes,sw,pond}=data.outdoor
  const east=pond?volumes[0].x1:2
  const previous=frame
  frame=modern?sheet(data,l):null
  const wild=frame?.wild
  const yardEdge=modern?frame.top:Math.min(tip,deckZ)
  if(wild)s+=arrival(data,frame)
  for(const {x1,z1,x2,z2,l:fl,material:k} of data.slabs)if(fl===l){
   const out=['deck','terrace','porch'].includes(k)
   s+=rect(x1,z1,x2-x1,z2-z1,out?'#eadfcb':k==='court'?'#e1ead7':k==='garage'?'#e7e8e3':k==='stone'?'#e8e2d6':'#fffdf7')
   // One continuous field of planks or paving across all pieces of the L.
   if(out){
    const spacing=l?.5:3
    for(let j=Math.ceil(z1/spacing)*spacing;j<z2;j+=spacing)s+=line(x1,j,x2,j,'#d1c4ab',.05)
    if(!l)for(let i=Math.ceil(x1/spacing)*spacing;i<x2;i+=spacing)s+=line(i,z1,i,z2,'#d1c4ab',.05)
   }
  }
  if(!l&&!modern)s+=rect(38,-25,7,5,'#e8e6db')+line(2,wingZ,2,-20,edge,.14)
  for(const {x,z,kind,w,d,rot,v,l:fl} of data.furniture)if(fl===l&&opt.furn)s+=`<g transform="translate(${x} ${z}) rotate(${-rot})">${symbol(kind,w,d,v)}</g>`
  if(modern)s+=gardenStairs(data.outdoor,l,opt.labels)
  else{
   s+=rect(38,-43,7,18,'#e7d2b6')
   for(let j=0;j<=20;j++)s+=line(38,-43+.9*j,45,-43+.9*j,'#847665',.09)
   s+=line(38,-43,38,-25,edge,.18)+line(45,-43,45,-20,edge,.18)
  }
  s+=rect(3.5,-4,8.5,13,'#eee2d0')
  for(let j=0;j<=10;j++)s+=line(3.5,-4+.9*j,12,-4+.9*j,'#867c69',.08)
  s+=line(7.75,-4,7.75,5)
  // Only the exterior guard line is solid. Keep the connection to the landing open.
  if(modern&&!l)s+='<g stroke-dasharray=".58 .31">'
  for(const [x,z,X,Z] of rails){
   s+=line(x,z,X,Z,edge,l?.19:.14)
   if(l){
    const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/5.3))
    for(let i=0;i<=n;i++)s+=rect(x+(X-x)*i/n-.16,z+(Z-z)*i/n-.16,.32,.32,col)
   }
  }
  if(modern&&!l)s+='</g>'
  if(!l){
   for(const [x,z] of posts)s+=rect(x-.24,z-.24,.48,.48,col)
   if(!modern)for(const x of [38.3,44.7])for(const z of [-20.35,-24.65])s+=rect(x-.19,z-.19,.38,.38,col)
  }
  const insideHead=l?'M4.7 -1.85 L5.6 -3 L6.5 -1.85':'M9 -1.85 L9.9 -3 L10.8 -1.85'
  const outsideHead=l?'M40.7 -40.8 L41.5 -42 L42.3 -40.8':'M40.7 -27.2 L41.5 -26 L42.3 -27.2'
  s+=`<path d="M5.6 -3 V7 H9.9 V-3 ${insideHead} ${modern?'':'M41.5 -42 V-26 '+outsideHead}" fill="none" stroke="#684827" stroke-width=".16"/>`
  for(let {axis,p,a,b,op,t,l:fl} of data.walls)if(fl===l){
   let last=a;s+=`<g transform="${axis==='x'?'translate(0 '+p+')':'matrix(0 1 1 0 '+p+' 0)'}">`
   const wall=(u,e)=>rect(u,-t/2,e-u,t,col)
   for(const [u,e,lo,hi,k,sgn=1] of op){
    s+=wall(last,u);last=e
    if(k==='door'){
     s+=line(u,0,u,(e-u)*sgn,col,.135)+`<path d="M${u} ${(e-u)*sgn} A${e-u} ${e-u} 0 0 ${sgn===1?0:1} ${e} 0" fill="none" stroke="#82928c" stroke-width=".094"/>`
    }else if(k!=='open'){
     s+=rect(u,-.35,e-u,.7,'#cee0df')+line(u,-.34,e,-.34,edge,.12)+line(u,.34,e,.34,edge,.12)+line(u,0,e,0,edge,.085)
     const n=k==='bay'?1:Math.max(2,Math.round((e-u)/(k==='window'?3:3.8)))
     for(let i=0;i<=n;i++){let x=u+(e-u)*i/n;s+=line(x,-.35,x,.35,col,.125)}
    }
   }
   s+=wall(last,b)+'</g>'
  }
  const overview=sw&&(!l||pond)
  if(overview){
   if(!l)s+=bayArrows(data)
   if(wild){
    const [x,z]=data.outdoor.entry
    s+=`<path transform="translate(${x} ${z+.7})" d="M0 0L-1.48 2.6H1.48Z" fill="#975033" stroke="#fffffa" stroke-width=".2"/>`
   }
   s+=`<style>[data-overview="on"] .plan-detail,[data-overview="off"] .plan-summary{display:none}[data-overview="on"] .plan-size text{font-size:${l?1.78:wild?3.36:2.45}px}</style><g class="plan-size">`
   if(opt.dims&&!l)s+=upperOutline(data.outdoor,opt.labels&&!wild)
   s+='</g><g class="plan-detail">'
  }
  for(let {x,z,name,id,x1,z1,x2,z2,l:fl} of data.rooms)if(fl===l&&opt.labels){
   if(id==='outside'||id==='exttop'){s+=label(x,z,l?'DN':'UP',1.1);continue}
   let dim=opt.dims&&!['stair','landing','vest'].includes(id)
   if(id==='stair'||id==='landing'){s+=label(7.8,2,l?'DN':'UP',1.12);continue}
   let num=`${feet(x2-x1)} × ${feet(z2-z1)}`
   const vertical=id==='passage'||(pond&&['westDeck','westPatio'].includes(id)&&x2-x1<=10)||(modern&&x2-x1<8&&z2-z1>x2-x1+2)
   if(modern){
    x=Math.min(x2,Math.max(x1,x));z=Math.min(z2,Math.max(z1,z))
    const across=vertical?x2-x1:z2-z1
    if(across<3.9)dim=false
    const gap=Math.min(across/2,dim?1.98:1.2)
    if(vertical)x=Math.min(x2-gap,Math.max(x1+gap,x))
    else z=Math.min(z2-gap,Math.max(z1+gap,z))
    if(vertical&&Math.min(z2-z,z-z1)<3)z=(z2+z1)/2
    if(!vertical&&Math.min(x2-x,x-x1)<3)x=(x2+x1)/2
   }
   if(vertical)s+=`<g transform="rotate(-90 ${x} ${z})">`
   const available=Math.max(.1,2*(vertical?Math.min(z-z1,z2-z):Math.min(x-x1,x2-x))-.55)
   if(modern&&available<5.3)dim=false
   const letters=name.length*.535+1
   const small=Math.min(x2-x1,z2-z1)<9||vertical
   const size=Math.min(available/letters,small?(wild?1.31:1.1):(wild?1.62:1.46))
   const width=Math.min(available,Math.max(letters*size,dim?num.length*.64+1:0))
   s+=`<g opacity=".93"><rect x="${x-width/2}" y="${z-(dim?1.83:1.08)}" rx=".35" width="${width}" height="${dim?3.58:2.15}" fill="#fffffb"/></g>`
   s+=label(x,z+(dim?-.21:.35),name,size)
   if(dim)s+=label(x,z+1.14,num,modern?Math.min(wild?1.28:1.15,available/(num.length*.57)):1.15,'#4c6960')
   if(vertical)s+='</g>'
  }
  if(overview){
   s+='</g><g class="plan-summary">'
   if(opt.labels)s+=wild?wingLabels(data.rooms):overviewLabels(data.rooms,l)
   s+='</g><g class="plan-size">'
  }
  const dim=(x,z,e,text)=>line(x,z,e,z,edge,.076)+line(x-.36,z+.42,x+.36,z-.42,edge,.12)+line(e-.36,z+.42,e+.36,z-.42,edge,.12)+label((x+e)*.5,z-.59,text,1.27)
  if(wild)s+=wingDimensions(data,frame,dim,opt.labels,opt.dims)
  else if(opt.dims){
   if(pond&&l){
    // The long bedroom wall stays 36 ft. Dimension the two actual yard
    // wings, the total glass frontage and the step between the two faces.
    const front=volumes[0],west=volumes.at(-1)
    s+=dim(east,yardEdge-2,38,feet(38-east))
    for(const v of volumes)s+=dim(v.x1,yardEdge+.4,v.x2,feet(v.x2-v.x1))
    if(west.z1>front.z1){
     const step=west.z1-front.z1
     s+=`<g transform="translate(${frame.left-.4},${front.z1}) rotate(90)">${dim(0,0,step,feet(step)+(step>=10?' offset':''))}</g>`
    }
   }else if(modern&&l&&volumes.length>1&&volumes.every(v=>v.x2-v.x1>=5)){
    for(const v of volumes)s+=dim(v.x1,yardEdge-2,v.x2,feet(v.x2-v.x1))
   }else s+=dim(east,yardEdge-2,38,feet(38-east)+(sw&&!l?' upper':''))
   s+=dim(l?2:-42,l?(modern?frame.bottom+2.8:15):25,38,l?'36′':sw?'80′ × 40′':'80′')
   if(sw&&l){
    const end=data.outdoor.westEdge
    if(end>38)s+=dim(38,frame.bottom+2.8,end,feet(end-38))
   }else if(!l&&sw){
    const {x1,x2,z1,z2}=data.garage
    s+=dim(x1,z2+5.8,x2,feet(x2-x1))
    s+=`<g transform="translate(${x1-3},${z1}) rotate(90)">${dim(0,0,z2-z1,feet(z2-z1))}</g>`
   }else if(!l)s+=dim(38,33.2,64,'26′')
   const rear=l?(modern?frame.rear:wingZ):-20,depth=(l?12:20)-rear
   if(!sw||l)s+=`<g transform="translate(${modern?frame.left-3:l?-1:-45},${rear}) rotate(90)">${dim(0,0,depth,feet(depth))}</g>`
  }
  if(!wild){
   s+=label(pond?(east+38)/2:modern?20:l?19:-11,yardEdge-5.4,'BACKYARD · SOUTH',1.15,'#526c61')
   s+=label(l?19:3,l?(modern?frame.bottom+5.8:18):29,'STREET · NORTH',1.15,'#526c61')
  }
  if(overview)s+='</g>'
  el.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" aria-label="${l?'Upper':'Main'} floor schematic in feet">${s}</svg>${compass}`
  svg=el.firstElementChild
  const boundsChanged=!!previous!==!!frame||(frame&&Object.keys(frame).some(k=>previous[k]!==frame[k]))
  if(reset||!scale||boundsChanged)fit();else draw()
 }
 function fingers(){let [a,b]=[...pts.values()];if(!b)return [...a,0];return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])})
 el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;let [x,y,d]=fingers();pts.set(e.pointerId,[e.clientX,e.clientY]);let [u,v,s]=fingers();cx-=(u-x)/scale;cz-=(v-y)/scale;if(s&&d)zoom(s/d,u,v-el.getBoundingClientRect().top);else draw()})
 for(let k of ['lostpointercapture','pointerup','pointercancel'])el.addEventListener(k,e=>pts.delete(e.pointerId))
 el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY-el.getBoundingClientRect().top)},{passive:false})
 return {render,fit,zoom,pick,project:planToCanvas,snapshot:()=>({cx,cz,zoom:scale/base}),restore:p=>{cx=p.cx;cz=p.cz;scale=base*p.zoom;draw()}}
}
