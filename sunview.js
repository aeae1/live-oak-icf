import * as T from './vendor/three.module.min.js'
import {build} from './architecture.js?v=5'
import {makeSunCheck} from './suncheck.js?v=5'

// The analysis mesh omits railings, furnishings and garden geometry. Use
// a separate surface for the results so the architectural model stays intact.
export function sunlight(data,opt){
 const shell=build(data,{...opt,furn:false,solar:true},-1)
 const check=makeSunCheck(shell,data)
 shell.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
 return (az,el)=>{
  const sample=check(az,el)
  const n=sample.points.length,verts=new Float32Array(n*12),colors=new Float32Array(n*12),faces=new Uint32Array(n*6)
  const sun=new T.Color(0xffbe39),shade=new T.Color(0x427591)
  let i=0
  for(const [x,z,lit] of sample.points){
   const c=lit?sun:shade,v=i*4
   for(let k=0;k<4;k++){
    const u=(v+k)*3
    verts[u]=x+(k===1||k===2?.25:-.25);verts[u+1]=11.565;verts[u+2]=z+(k>=2?.25:-.25)
    c.toArray(colors,u)
   }
   faces.set([v,v+2,v+1,v,v+3,v+2],i*6)
   i++
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(verts,3))
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.setIndex(new T.BufferAttribute(faces,1))
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false,toneMapped:false})
  const layer=new T.Mesh(g,material)
  return {...sample,layer}
 }
}
