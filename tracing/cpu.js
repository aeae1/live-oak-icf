// Manual rendering in cancellable workers. Only the final image is displayed.
export function geometryForCPU(scene){
 scene.updateMatrixWorld(true)
 let count=0,meshes=[]
 scene.traverseVisible(m=>{if(!m.isMesh)return
  let g=m.geometry
  count+=(g.index?g.index.count:g.attributes.position.count)/3;meshes.push(m)
 })
 let triangles=new Float32Array(count*13),n=0
 for(let m of meshes){
  let g=m.geometry,p=g.attributes.position.array,c=g.attributes.color?.array,index=g.index?.array,M=m.matrixWorld.elements,mc=m.material.color
  let type=({glass:1,metal:2,light:3,wood:4,oak:4,stone:5})[m.name]||0
  for(let i=0,len=index?index.length:p.length/3;i<len;i+=3){
   for(let j=0;j<3;j++){
    let q=(index?index[i+j]:i+j)*3,a=p[q],b=p[q+1],d=p[q+2]
    triangles[n++]=M[0]*a+M[4]*b+M[8]*d+M[12]
    triangles[n++]=M[1]*a+M[5]*b+M[9]*d+M[13]
    triangles[n++]=M[2]*a+M[6]*b+M[10]*d+M[14]
   }
   let q=(index?index[i]:i)*3
   triangles[n++]=c?c[q]:mc.r;triangles[n++]=c?c[q+1]:mc.g;triangles[n++]=c?c[q+2]:mc.b;triangles[n++]=type
  }
 }
 return triangles
}
// Read this canvas once per version. Keep the source as RGBA8 so each worker
// needs only four bytes per texel. The preview and tracer share the orientation.
const panoramas=new WeakMap()
function panorama(scene){
 const map=scene.background,img=map?.image
 if(!map?.isTexture||!img?.width||!img.height)return null
 let entry=panoramas.get(map)
 if(!entry||entry.version!==map.version){
  try{
   const width=Math.min(2048,img.width),height=Math.max(1,Math.round(img.height*width/img.width))
   let ctx=width===img.width&&img.getContext?.('2d')
   if(!ctx){
    let copy=document.createElement('canvas')
    copy.width=width;copy.height=height
    ctx=copy.getContext('2d');ctx.drawImage(img,0,0,width,height)
   }
   entry={width,height,version:map.version,pixels:ctx.getImageData(0,0,width,height).data}
   panoramas.set(map,entry)
  }catch{return null}
 }
 return {...entry,flipY:map.flipY!==false,intensity:scene.backgroundIntensity??1}
}
export function cpuRender(scene,camera,sun,canvas,out,status,valid,failed,total=16){
 const phones=matchMedia('(pointer:coarse)').matches
 const workers=[],pool=Math.min(phones?2:4,Math.max(1,(navigator.hardwareConcurrency||3)-1))
 const budget=total===4?(phones?260000:420000):total===16?(phones?430000:810000):(phones?670000:1500000),k=Math.min(1,Math.sqrt(budget/(canvas.width*canvas.height)))
 const width=Math.round(k*canvas.width),height=Math.round(k*canvas.height)
 const view={duskLights:scene.userData?.duskLights,sky:panorama(scene),origin:camera.position.toArray(),forward:camera.getWorldDirection(camera.position.clone()).toArray(),up:camera.up.clone().set(0,1,0).applyQuaternion(camera.quaternion).toArray(),right:camera.up.clone().set(1,0,0).applyQuaternion(camera.quaternion).toArray(),sun:sun.clone().normalize().toArray(),width,height,tan:Math.tan(camera.fov*Math.PI/360)}
 const geo=geometryForCPU(scene),acc=new Float32Array(width*height*3)
 const ctx=out.getContext('2d');out.width=width;out.height=height;const buf=ctx.createImageData(width,height)
 let done=false,pass=0,i=0,completed=0,last=0
 const jobs=[]
 const edge=64
 for(let y=0;y<height;y+=edge)for(let x=0;x<width;x+=edge)jobs.push({x,y,w:Math.min(width-x,edge),h:Math.min(height-y,edge)})
 function cancel(){done=true;workers.forEach(w=>w.terminate());workers.length=0}
 function abort(err){if(!done&&valid()){cancel();failed(err)}}
 const lookup=new Uint8ClampedArray(8192)
 for(let j=0;j<lookup.length;j++){
  const x=j/1024
  const a=Math.min(1,x*(2.51*x+.03)/(x*(2.43*x+.59)+.14))
  lookup[j]=255*(a<=.0031308?12.92*a:1.055*Math.pow(a,1/2.4)-.055)
 }
 const guide=new Uint32Array(width*height)
 function finish(){
  const rgba=new Uint8ClampedArray(width*height*4)
  let n=0,j=0,q=1024/pass
  while(n<acc.length){
   rgba[j++]=lookup[Math.min(8191,acc[n++]*q|0)]
   rgba[j++]=lookup[Math.min(8191,acc[n++]*q|0)]
   rgba[j++]=lookup[Math.min(8191,acc[n++]*q|0)]
   rgba[j++]=255
  }
  status('Denoising…',true)
  workers[0].postMessage({rgba,guide,pass},[rgba.buffer,guide.buffer])
 }
 function dispatch(worker){if(i<jobs.length)worker.postMessage({...jobs[i++],pass})}
 function receive({data:{pixels,w,h,x,y,guide:keys,rgba}},worker){
  if(done)return
  if(!valid()){cancel();return}
  if(rgba){
   buf.data.set(rgba);ctx.putImageData(buf,0,0);out.hidden=false;out.style.opacity=1
   status('CPU traced · '+pass+' spp');cancel();return
  }
  let a=0
  for(let z=y;z<y+h;z++){
   if(keys)guide.set(keys.subarray((z-y)*w,(z-y+1)*w),z*width+x)
   let p=(z*width+x)*3
   for(let k=0;k<w*3;k++)acc[p++]+=pixels[a++]
  }
  if(++completed===jobs.length){
   pass++
   if(pass===total){finish();return}
   i=completed=0;workers.forEach(dispatch)
  }else dispatch(worker)
  if(performance.now()-last>250){status(Math.floor(100*(pass+completed/jobs.length)/total)+'%',true);last=performance.now()}
 }
 try{
  for(let i=0;i<pool;i++){
   let worker=new Worker(new URL('./cpu-worker.js?v=5',import.meta.url),{type:'module'})
   workers.push(worker);worker.onmessage=e=>receive(e,worker);worker.onerror=abort
   const geometry=i===pool-1?geo:geo.slice()
   worker.postMessage({geometry,view},[geometry.buffer]);dispatch(worker)
  }
 }catch(e){abort(e)}
 return cancel
}
