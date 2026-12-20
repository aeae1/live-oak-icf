// Dining alcove. Dimensions in feet, long axis X. All geometry stays in the 11 × 7.6 ft furniture zone.
export function dining(T) {
 const root=new T.Group(), materials=new Map(), forms=new Map(), axis=new T.Vector3(0,1,0)
 const ash=0x342e2a, rail=0x40372f, linen=0x9f9880, porcelain=0xf1eee2
 root.name='Walnut dining table for eight'
 function mesh(g,shape,color,x=0,y=0,z=0){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:color===porcelain?.33:.66}))
  const o=new T.Mesh(shape,materials.get(color));o.position.set(x,y,z);g.add(o);return o
 }
 function form(id,build){if(!forms.has(id))forms.set(id,build());return forms.get(id)}
 const box=new T.BoxGeometry()
 function block(g,x,y,z,w,h,d,c){const o=mesh(g,box,c,x,y,z);o.scale.set(w,h,d);return o}
 function stick(g,c,a,b,r,s=r,n=6,open=false){
  const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  const shape=form([s,r,n,open].join('/'),()=>new T.CylinderGeometry(s,r,1,n,1,open))
  const o=mesh(g,shape,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
  o.scale.y=dir.length();o.quaternion.setFromUnitVectors(axis,dir.normalize());return o
 }
 function turned(g,c,x,y,z,id,profile,n=12){
  const geo=form(id,()=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n))
  return mesh(g,geo,c,x,y,z)
 }
 // Eight long boards, with an inset edge underneath and slim outward-raked legs.
 block(root,0,2.345,0,8.25,.095,3.8,0x633e2c)
 const colors=[0x94603e,0x905939,0x875333,0x8c593a,0x945c3a,0x855136,0x8d593b,0x966044]
 colors.forEach((c,i)=>block(root,0,2.445,(i-3.5)*.49,8.38,.11,.487,c))
 for(let side of [-1,1]){
  block(root,0,2.22,1.43*side,7.34,.2,.095,0x4d3327)
  block(root,3.64*side,2.22,0,.095,.2,2.85,0x4d3327)
  for(let z of [-1,1])stick(root,ash,[3.85*side,.009,1.63*z],[3.64*side,2.329,1.43*z],.086,.162,4)
 }
 // Chairs face local -Z. The solid bowed top rail and curved seat have custom profiles.
 function rim(seat) {
  const p=[]
  function quad(a,b,c,d){p.push(...a,...b,...c,...a,...c,...d)}
  const rings=[]
  if(seat){
   for(let i=0;i<16;i++){
    const a=Math.PI/8*i, x=Math.sin(a), z=Math.cos(a), u=Math.sign(x)*Math.abs(x)**.6, v=Math.sign(z)*Math.abs(z)**.6
    rings.push([[u*.707,1.385,v*.712],[u*.756,1.46,v*.755],[u*.719,1.525,v*.725]])
   }
   for(let i=0;i<16;i++){
    const a=rings[i],b=rings[(i+1)%16]
    quad(a[0],b[0],b[1],a[1]);quad(a[1],b[1],b[2],a[2])
    p.push(0,1.525,0,...a[2],...b[2],0,1.385,0,...b[0],...a[0])
   }
  }else{
   for(let i=0;i<=10;i++){
    const u=i/5-1,x=.824*u,z=.95-.334*u*u, y=2.96-.108*u*u
    rings.push([[x,y-.167,z-.05],[x,y+.023,z-.01],[x,y+.023,z+.06],[x,y-.167,z+.021]])
   }
   for(let i=0;i<10;i++)for(let j=0;j<4;j++){
    const a=rings[i],b=rings[i+1],k=(j+1)%4
    quad(a[j],a[k],b[k],b[j])
   }
   quad(...rings[0].slice().reverse());quad(...rings[10])
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeVertexNormals();return geo
 }
 function chair(x,z,angle){
  let g=new T.Group();root.add(g);g.rotation.y=angle;g.position.set(x,0,z)
  mesh(g,form('seat',()=>rim(true)),rail)
  mesh(g,form('back',()=>rim(false)),ash)
  for(let i of [-1,1]){
   for(let j of [-1,1])stick(g,ash,[i*.675,.009,j*.705],[i*.511,1.432,j*.485],.041,.072)
   stick(g,ash,[i*.608,.53,-.636],[i*.608,.53,.636],.032,.032,5,true)
  }
  stick(g,rail,[-.591,.695,.13],[.591,.695,.13],.031,.031,5,true)
  for(let i=-3;i<=3;i++){
   const u=i/3
   stick(g,ash,[u*.51,1.46,.648-.157*u*u],[u*.734,2.871-.086*u*u,.946-.266*u*u],.025+Math.abs(u)**8*.019,.026+Math.abs(u)**8*.012,6,true)
  }
 }
 function setting(x,z,angle){
  const g=new T.Group();root.add(g);g.position.set(x,2.5,z);g.rotation.y=angle
  turned(g,porcelain,0,0,0,'plate',[[.278,.002],[.446,.058],[.444,.08],[.302,.037],[0,.037]],16)
  block(g,-.032,.067,.005,.293,.056,.538,linen).rotation.y=-.08
  for(let s of [-1,1]){
   block(g,.536*s,.018,.013,.027,.025,.424,0xb5aea1)
   block(g,.536*s,.017,-.224,s<0?.064:.049,.027,.155,0xcac6bc)
  }
  turned(g,0xb0b7ac,.396,0,-.505,'cup',[[.09,.002],[.131,.269],[.114,.269],[.1,.213]],10)
  stick(g,0x4e3021,[.396,.184,-.505],[.396,.216,-.505],.104,.105,10)
 }
 for(let s of [-1,1]){
  const yaw=s>0?0:Math.PI
  for(let x of [-2.25,0,2.25]){chair(x,s*2.79,yaw);setting(x,s*1.26,yaw)}
  chair(s*4.49,0,s*Math.PI/2);setting(s*3.518,0,s*Math.PI/2)
 }
 // Small olive arrangement and a pair of low stoneware serving bowls.
 turned(root,0x8c8064,0,2.5,0,'vase',[[.144,0],[.252,.225],[.244,.413],[.094,.564],[.092,.696],[.062,.696],[.056,.565]],12)
 for(let i=0;i<5;i++){
  const a=i*2.4,dx=Math.cos(a)*.5,dz=Math.sin(a)*.37,dy=.448+.136*(i%3)
  stick(root,0x5a4a31,[0,3.132,0],[dx,3.132+dy,dz],.011,.005,4,true)
  for(let j=0;j<5;j++){
   const t=.35+.158*j,b=a+(j%2?1:-1)*.977
   const leaf=mesh(root,form('leaf',()=>new T.OctahedronGeometry(1)),[0x788553,0x5e6c43,0x839367][(i+j)%3],dx*t+.074*Math.cos(b),3.169+dy*t,dz*t+.074*Math.sin(b))
   leaf.scale.set(.125,.021,.046);leaf.rotation.set(.11,-b,.472,'YXZ')
  }
 }
 for(let s of [-1,1])turned(root,s>0?0x8c9486:porcelain,s*1.196,2.5,0,'bowl',[[.174,.003],[.29,.088],[.352,.241],[.33,.241],[.269,.11],[.164,.04],[0,.04]],12)
 return root
}
