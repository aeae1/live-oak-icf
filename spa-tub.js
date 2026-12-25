import * as T from './vendor/three.module.min.js'

// Coordinates are in feet. The 7 ft shell and the 3.4 × 2.4 ft approach
// rotate together. The surround conceals the recess of the square tub.
export function tub({group,x,y,z,kind,side}){
 const round=kind==='round',cap=round?3:2.35,water=cap-.25
 const root=new T.Group(),colors=new Map(),cube=new T.BoxGeometry()
 root.position.set(x,y,z)
 root.rotation.y={'z+':0,'z-':Math.PI,'x+':Math.PI/2,'x-':-Math.PI/2}[side]
 group.add(root)
 const iron=0x252a2c, cedar=0xc8834c, teak=0xaa6238, stone=0xe7dfcd
 function mesh(geometry,color){
  if(!colors.has(color))colors.set(color,new T.MeshStandardMaterial({color,roughness:.68}))
  const m=new T.Mesh(geometry,colors.get(color))
  root.add(m)
  return m
 }
 function box(x,y,z,w,h,d,color,angle=0){
  const m=mesh(cube,color)
  m.position.set(x,y,z);m.rotation.y=angle;m.scale.set(w,h,d)
 }
 // Sweep each reveal, band and coping profile around the same outline.
 // Straight sections of the square have their own samples for water ripples.
 const straight=round?0:2.22,arc=round?18:7,flat=round?0:11
 function outline(half){
  const pts=[],r=half-straight
  for(let k=0;k<4;k++){
   const c=Math.cos(k*Math.PI/2),s=Math.sin(k*Math.PI/2)
   const point=(a,b)=>pts.push([a*c-b*s,a*s+b*c])
   for(let i=0;i<arc;i++){
    const a=i*Math.PI/(2*arc)
    point(straight+r*Math.cos(a),straight+r*Math.sin(a))
   }
   for(let i=0;i<flat;i++)point(straight*(1-2*i/flat),half)
  }
  return pts
 }
 function surface(vertices,indices,color){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(indices);g.computeVertexNormals()
  return mesh(g,color)
 }
 function profile(color,...edges){
  const points=[],triangles=[]
  for(let n=1;n<edges.length;n++){
   const [a,y0]=edges[n-1],[b,y1]=edges[n],lo=outline(a),hi=outline(b)
   const base=points.length/3
   for(let i=0;i<lo.length;i++){
    points.push(lo[i][0],y0,lo[i][1],hi[i][0],y1,hi[i][1])
    const j=base+2*i,k=base+2*((i+1)%lo.length)
    triangles.push(j,j+1,k+1,j,k+1,k)
   }
  }
  surface(points,triangles,color)
 }
 profile(iron,[3.17,0],[3.17,.14],[3.3,.14],[3.3,cap-.08])
 if(round){
  const tones=[0xb56e41,0xc17c48,teak,0xcf8c51,0xbd7141]
  for(let n=0;n<52;n++){
   const a=n*Math.PI/26
   box(3.35*Math.sin(a),1.51,3.35*Math.cos(a),.392,2.74,.12,tones[(n*3)%5],a)
  }
  for(const h of [.36,1.34,2.59]){
   profile(iron,[3.39,h-.06],[3.46,h-.06],[3.46,h+.06],[3.39,h+.06])
   box(0,h,-3.47,.36,.18,.05,0x454949)
  }
  profile(0xdda364,[3.33,2.86],[3.47,2.86],[3.5,2.9],[3.5,2.97],
    [3.46,cap],[3.08,cap],[3.04,cap-.04],[3.04,water-.05])
 }else{
  for(let i=0;i<4;i++){
   const h=.14+.49*i
   profile(i%2?teak:0xb56e41,[3.29,h],[3.35,h],[3.35,h+.465],[3.29,h+.465])
  }
  profile(stone,[3.26,2.11],[3.46,2.11],[3.5,2.15],[3.5,2.32],
    [3.47,cap],[2.87,cap],[2.82,cap-.05],[2.82,water-.05])
  box(.1,cap+.013,3.17,.69,.026,.21,iron)
  box(-.04,cap+.03,3.17,.26,.01,.13,0x85bdbc)
  for(const u of [.22,.35])box(u,cap+.03,3.17,.074,.01,.074,stone)
 }
 // Low slatted steps, with continuous dark reveals below each nosing.
 const steps=round?3:2,run=2.4/steps
 for(let i=0;i<steps;i++){
  const h=(steps-i)*.625,d=3.5+(i+.5)*run
  box(0,h/2-.06,d,3.18,h-.12,run-.075,iron)
  box(0,h-.36,d+run/2-.04,3.2,.35,.05,teak)
  for(const s of [-1,1])box(0,h-.06,d+s*run/4,3.4,.12,run/2-.014,cedar)
 }
 // A shallow asymmetric wave field catches the sun at different orbit angles.
 const height=(a,b)=>water+.022*Math.sin(5*a+1.1*b)*Math.cos(6*b-a)+.012*Math.cos(4*a-7*b)
 const edge=outline(round?3.05:2.83),N=edge.length,pos=[0,height(0,0),0],index=[]
 for(let row=1;row<=19;row++){
  const t=row/19
  for(let i=0;i<N;i++){
   const a=edge[i][0]*t,b=edge[i][1]*t
   pos.push(a,height(a,b),b)
   const j=1+(row-1)*N+i,k=1+(row-1)*N+(i+1)%N
   if(row===1)index.push(0,k,j)
   else index.push(j-N,k,j,j-N,k-N,k)
  }
 }
 const pool=surface(pos,index,0x279599)
 pool.material.name='spa-water'
 pool.material.roughness=.22
 pool.material.emissive.setHex(0x0a585b)
 pool.material.emissiveIntensity=.42
 const bubble=new T.SphereGeometry(1,6,4)
 for(let i=0;i<4;i++){
  const angle=i*Math.PI/2+.48
  for(let j=0;j<17;j++){
   const a=1.96*Math.cos(angle)+.49*Math.cos(2.4*j)*Math.sqrt(j/17)
   const b=1.96*Math.sin(angle)+.43*Math.sin(2.4*j)*Math.sqrt(j/17)
   const r=.025+.043*(.5+.5*Math.sin(27*j+1))
   const foam=mesh(bubble,j%4===0?0xd4f5e9:0x80d3c9)
   foam.position.set(a,height(a,b),b);foam.scale.set(r*1.16,r*.63,r)
  }
 }
 return root
}
