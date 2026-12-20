// A point represents one 6 in × 6 in square of upper deck, including the landing.
// The caller supplies the full architectural model without furniture or guards.
const step=.5, deckY=11.5, radians=Math.PI/180

// Keep only surfaces above the deck. Clipping crossing triangles avoids shadows
// that would otherwise be cast upward by the lower portion of a wall.
function blockers(model){
 const triangles=[]
 model.updateMatrixWorld(true)
 model.traverseVisible(m=>{
  if(!m.isMesh||m.name==='Garden'||m.name==='glass'||m.material.transparent)return
  const {attributes,index}=m.geometry,pos=attributes.position,M=m.matrixWorld.elements
  const vertices=[]
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   vertices.push([M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13]-deckY,M[2]*x+M[6]*y+M[10]*z+M[14]])
  }
  const v=i=>vertices[index?index.getX(i):i]
  for(let i=0,count=index?index.count:pos.count;i<count;i+=3){
   const a=v(i),b=v(i+1),c=v(i+2)
   if(Math.max(a[1],b[1],c[1])<.001)continue
   if(Math.min(a[1],b[1],c[1])>=0){triangles.push(...a,...b,...c);continue}
   const poly=[]
   let p=c
   for(const q of [a,b,c]){
    if((q[1]>0)!==(p[1]>0)){
     const t=p[1]/(p[1]-q[1])
     poly.push([p[0]+t*(q[0]-p[0]),0,p[2]+t*(q[2]-p[2])])
    }
    if(q[1]>0)poly.push(q)
    p=q
   }
   for(let j=2;j<poly.length;j++)triangles.push(...poly[0],...poly[j-1],...poly[j])
  }
 })
 return Float64Array.from(triangles)
}

export function makeSunCheck(model,data){
 const deck=data.slabs.filter(s=>s.material==='deck')
 if(!deck.length)return ()=>({total:0,lit:0,percent:0,points:[]})
 const left=Math.min(...deck.map(s=>s.x1)),back=Math.min(...deck.map(s=>s.z1))
 const cols=Math.ceil((Math.max(...deck.map(s=>s.x2))-left)/step)
 const rows=Math.ceil((Math.max(...deck.map(s=>s.z2))-back)/step)
 const samples=[],shadow=new Uint8Array(cols*rows)
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=left+(i+.5)*step,z=back+(j+.5)*step
  if(deck.some(s=>s.x1<=x&&x<s.x2&&s.z1<=z&&z<s.z2))samples.push([x,z,j*cols+i])
 }
 const t=blockers(model),total=samples.length*step*step
 return (azimuth,elevation)=>{
  const a=azimuth*radians,run=1/Math.tan(Math.max(.001,Math.min(90,elevation))*radians)
  const dx=-run*Math.sin(a),dz=run*Math.cos(a)
  shadow.fill(elevation>0?0:1)
  // Project toward the deck against the directional light. Rasterize the
  // shadow of each triangle at the grid centers, independent of the camera.
  if(elevation>0)for(let k=0;k<t.length;k+=9){
   const x=(t[k]-dx*t[k+1]-left)/step-.5,z=(t[k+2]-dz*t[k+1]-back)/step-.5
   const u=(t[k+3]-dx*t[k+4]-left)/step-.5,v=(t[k+5]-dz*t[k+4]-back)/step-.5
   const p=(t[k+6]-dx*t[k+7]-left)/step-.5,q=(t[k+8]-dz*t[k+7]-back)/step-.5
   const i0=Math.max(0,Math.ceil(Math.min(x,u,p))),i1=Math.min(cols-1,Math.floor(Math.max(x,u,p)))
   const j0=Math.max(0,Math.ceil(Math.min(z,v,q))),j1=Math.min(rows-1,Math.floor(Math.max(z,v,q)))
   if(i1<i0||j1<j0)continue
   const det=(u-x)*(q-z)-(p-x)*(v-z)
   if(Math.abs(det)<1e-10)continue
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const index=j*cols+i
    if(shadow[index])continue
    const s=((i-x)*(q-z)-(j-z)*(p-x))/det
    const r=((j-z)*(u-x)-(i-x)*(v-z))/det
    if(s>=-1e-9&&r>=-1e-9&&s+r<=1+1e-9)shadow[index]=1
   }
  }
  let lit=0
  const points=samples.map(([x,z,i])=>{
   if(!shadow[i])lit+=step*step
   return [x,z,!shadow[i]]
  })
  return {total,lit,percent:total?Math.round(lit*100/total):0,points}
 }
}
