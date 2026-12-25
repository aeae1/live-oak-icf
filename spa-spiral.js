import * as T from './vendor/three.module.min.js'

// Feet. Local +X always leads out onto the spa deck. The lower entrance
// is on local +Z, or on -Z when mirrored. An axial start faces the yard
// directly opposite the upper landing. There is no flight below 'base'.
const steel = new T.MeshStandardMaterial({color:0x2b2a28})
const edge = new T.MeshStandardMaterial({color:0x483f36})
const boards = [0xb97b4a,0xbe8250,0xc28a55,0xb4794c].map(color=>new T.MeshStandardMaterial({color}))
const round = new T.CylinderGeometry(1,1,1,10)
const up = new T.Vector3(0,1,0)
const deg = Math.PI/180

export function spiral({group,x,z,base,top,side,mirror=false,axial=false}){
 const turn = {'x+':0,'x-':Math.PI,'z+':-Math.PI/2,'z-':Math.PI/2}[side]
 if(turn===undefined || !(top>base))throw Error('Check spiral direction and landings')
 const stair = new T.Group(), hand=mirror?-1:1
 stair.name='Outdoor spiral'
 stair.position.set(x,base,z)
 stair.rotation.y=turn
 group.add(stair)
 const height=top-base, rises=Math.max(18,2*Math.round(height/1.24))
 const count=rises-1, rise=height/rises
 // Final riser meets a tapered landing. Shorter climbs turn slightly
 // less so the first few treads stay clear of the underside of the landing.
 const start=-(axial?450:height<11.25?485:530)*deg, end=-46*deg
 const step=(end-start)/count, R=3.21, guard=3.23
 const at=(u,y,v)=>new T.Vector3(u,y,hand*v)
 const polar=(angle,y,r=R)=>at(Math.cos(angle)*r,y,Math.sin(angle)*r)
 function add(g,m,p){
  const s=new T.Mesh(g,m)
  s.position.copy(p)
  stair.add(s)
  return s
 }
 function rod(a,b,r,mat=steel){
  const dir=b.clone().sub(a)
  const s=add(round,mat,a.clone().lerp(b,.5))
  s.scale.set(r,dir.length(),r)
  s.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 const post=(p,y0,y1,r,m)=>rod(p.clone().setY(y0),p.clone().setY(y1),r,m)
 function slab(points,thickness){
  const shape=new T.Shape(points.map(([u,v])=>new T.Vector2(u,-hand*v)))
  return new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false}).rotateX(-Math.PI/2)
 }
 function wedge(radius,t){
  const path=[]
  for(const r of [radius,.165])for(let j=0;j<=6;j++){
   const theta=step*(r===radius?j:6-j)/6
   path.push([r*Math.cos(theta),r*Math.sin(theta)])
  }
  return slab(path,t)
 }
 const root=at(0,0,0)
 post(root,0,.09,.48)
 post(root,.09,.33,.29,edge)
 post(root,0,height+guard,.178)
 post(root,height+guard-.05,height+guard+.085,.205,boards[1])
 for(let j=0;j<6;j++)post(polar(j*Math.PI/3,0,.381),.09,.129,.038,edge)
 const tread=wedge(3.32,.155), pan=wedge(3.335,.083)
 const bars=Math.ceil(step*R/.338)
 for(let i=0;i<count;i++){
  const a=start+i*step, h=(i+1)*rise
  add(tread,boards[i%4],at(0,h-.155,0)).rotation.y=-hand*a
  add(pan,steel,at(0,h-.238,0)).rotation.y=-hand*a
  post(root,h-.32,h-.015,.239,edge)
  // Slender radial bracket below each cedar tread.
  const mid=a+step*.5
  rod(polar(mid,h-.295,.2),polar(mid,h-.295,3.17),.082)
  for(let j=0;j<bars;j++){
   const k=(j+.18)/bars
   const foot=polar(a+step*k,0)
   post(foot,i===0&&j===0?0:h-.012,h+rise*k+guard,j===0?.048:.025)
  }
 }
 // A smoothly rising handrail with a paired steel support below it.
 const nodes=count*5
 for(const [offset,radius,material] of [[0,.089,boards[0]],[-.104,.056,steel]]){
  const line=Array.from({length:nodes+1},(_,i)=>
   polar(start+(end-start)*i/nodes,rise+(height-rise)*i/nodes+guard+offset))
  add(new T.TubeGeometry(new T.CatmullRomCurve3(line),nodes, radius,9,false),material,root)
  add(new T.SphereGeometry(radius,10,6),material,line[0])
 }
 // Exit follows the last tread around the pole. The upper edge is
 // exactly 3½ feet long. Keep that entire edge open for the deck.
 const landing=[[0,0],[3.335*Math.cos(end),3.335*Math.sin(end)],[3.5,-1.75],[3.5,1.75]]
 add(slab(landing,.12),steel,at(0,height-.27,0))
 add(slab(landing,.15),boards[2],at(0,height-.15,0))
 function fence(a,b){
  const n=Math.ceil(a.distanceTo(b)/.32)
  for(let j=0;j<=n;j++)post(a.clone().lerp(b,j/n),height-.04,height+guard,j===0||j===n?.053:.026)
  for(const [offset,r,m] of [[0,.089,boards[0]],[-.104,.056,steel]]){
   const h=height+guard+offset
   rod(a.clone().setY(h),b.clone().setY(h),r,m)
  }
 }
 fence(polar(end,0),at(3.445,0,-1.705))
 fence(root,at(3.445,0,1.705))
 return stair
}
