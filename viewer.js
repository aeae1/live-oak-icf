import * as T from './vendor/three.module.min.js'
import {OrbitControls} from './vendor/OrbitControls.js'
import {build} from './architecture.js'
export function viewer(el,onMove,status) {
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false,powerPreference:'high-performance'})
 const canvas=renderer.domElement;el.append(canvas)
 const composite=document.createElement('canvas');composite.style='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';el.append(composite)
 const ctx=composite.getContext('2d')
 const gl=renderer.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info')
 let software=gpu&&/llvmpipe|swiftshader|software/i.test(gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL))
 let capable=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')
 let usePT=capable&&!software,bench=false,slow=false
 try{if(sessionStorage.getItem('oakGPUFailed')){usePT=false;capable=false;software=true}}catch{}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.18,1100),controls=new OrbitControls(camera,canvas)
 const point=new T.Vector3(),sun=new T.DirectionalLight(0xffead2,2.55),ambient=new T.HemisphereLight(0xfffdf9,0xded7cc,1.75)
 scene.background=new T.Color(0xf0f1ed);scene.add(sun,ambient)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(software?1024:2048);sun.shadow.normalBias=.038;sun.shadow.bias=-.00017
 Object.assign(sun.shadow.camera,{top:82,bottom:-82,left:-87,right:87,near:1,far:320});sun.shadow.camera.updateProjectionMatrix()
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08
 controls.enableDamping=false;controls.screenSpacePanning=true;controls.maxPolarAngle=Math.PI*.5;controls.minDistance=.8;controls.maxDistance=490;controls.zoomSpeed=1.3
 const sunBase=new T.Vector3()
 let stopCPU=null,pending=false;let model,active=false,dirty=true,ticket=0,tracer,layer=-1,opts={},preset='Yard',w=1,h=1,lost=false
 function draw(){if(active&&!lost)renderer.render(scene,camera)}
 function refresh(){
  const current=++ticket
  if(stopCPU){stopCPU();stopCPU=null}
  if(!active||lost)return
  composite.hidden=true;composite.style.opacity=1;if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;draw();onMove()})}
  if(opts.quality==='draft'){status('Preview');return}
  status('Preview')
  setTimeout(()=>{if(current===ticket)refine(current)},650)
 }
 function valid(t){return t===ticket&&active&&!lost&&!document.hidden}
 async function refine(t){
  if(!valid(t))return
  if(!bench&&!software){
   bench=true
   const sample=new Uint8Array(4),start=performance.now()
   draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample)
   slow=performance.now()-start>48
   if(slow)usePT=false
  }
  if(!usePT || (opts.cpu&&opts.quality==='cinema'))return fallback(t)
  status('Preparing light…',true)
  try{
   if(!tracer){const {createTracer}=await import('./tracing/trace.js');if(!valid(t))return;tracer=createTracer(T,renderer)}
   if(dirty){tracer.setScene(scene,camera);dirty=false}else tracer.reset(camera)
   const max=opts.quality==='cinema'?192:matchMedia('(pointer: coarse)').matches?24:48
   function tick(){
    if(!valid(t))return
    try{const s=tracer.render(),whole=Math.floor(s+.00001)
     if(whole<max){status(whole?'Tracing · '+whole+' / '+max:'Tracing light…',true);requestAnimationFrame(tick)}
     else status('Traced · '+max+' spp')
    }catch(err){fall(err)}
   }
   requestAnimationFrame(tick)
  }catch(err){fall(err)}
  function fall(err){console.warn('Progressive soft shadows in use',err);try{tracer?.dispose()}catch{}tracer=null;usePT=false;capable=false;dirty=true;renderer.setRenderTarget(null);renderer.resetState();draw();fallback(t)}
 }
 async function fallback(t){
  if(!valid(t))return
  if(opts.quality!=='cinema')return refineSoft(t)
  status('Preparing CPU…',true)
  const fail=err=>{
   console.warn('CPU tracing unavailable',err)
   if(valid(t)){composite.style.opacity=1;refineSoft(t)}
  }
  try{
   const {cpuRender}=await import('./tracing/cpu.js')
   if(!valid(t))return
   stopCPU=cpuRender(scene,camera,sunBase,canvas,composite,status,()=>valid(t),fail)
  }catch(e){fail(e)}
 }
 // Temporal supersampling, including soft sun shadows, for GPUs without float render targets.
 function refineSoft(t){
  let n=0,N=(software||slow)?8:opts.quality==='cinema'?64:24
  composite.width=canvas.width;composite.height=canvas.height
  function tick(){
   if(!valid(t))return
   const r=Math.sqrt((n+.5)/N)*6.9,a=n*2.39996
   sun.position.copy(sunBase);sun.position.x+=r*Math.cos(a);sun.position.z+=r*Math.sin(a)
   camera.setViewOffset(canvas.width,canvas.height,Math.sin(1.73*n)*.45,Math.cos(2.31*n)*.45,canvas.width,canvas.height)
   renderer.shadowMap.needsUpdate=true;draw()
   ctx.globalAlpha=1/(n+1);ctx.drawImage(canvas,0,0)
   composite.hidden=false;camera.clearViewOffset();sun.position.copy(sunBase);renderer.shadowMap.needsUpdate=true
   n++;status(n===N?'Soft shadows · '+N+' spp':'Refining · '+n+' / '+N,n<N)
   if(n<N)requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 }
 function update(data,o,l){
  if(model){scene.remove(model);model.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})}
  opts=o;layer=l;model=build(data,opts,l);scene.add(model);dirty=true
  lighting(o.sun)
 }
 function lighting(ang){
  const a=ang*Math.PI/180
  sunBase.set(Math.sin(a)*98,96,Math.cos(a)*98);sun.position.copy(sunBase);renderer.shadowMap.needsUpdate=true;dirty=true;refresh()
 }
 function cameraAt(name){
  preset=name
  let narrow=w/h<1, span,dir,center,alt
  camera.fov=31;let isWalk=false
  switch(name){
   case 'Yard':span=133;dir=[.33,.333,-1];center=[10,4.5,-7];alt=69;break
   case 'Front':span=143;dir=[-.32,.28,1];center=[11,4.6,5];alt=64;break
   case 'Drive':span=134;dir=[1,.52,.6];center=[18,5,1];alt=98;break
   case 'Aerial':span=148;dir=[-.35,1.32,.82];center=[10,5,-3];alt=114;break
   case 'Deck':span=57;dir=[.18,.235,-1];center=[21,10.7,-25];alt=35;break
   case 'Lounge':camera.fov=narrow?76:68;center=[20,15.4,-8];dir=[-15,1.4,-9.6];isWalk=true;break
   case 'Hearth':camera.fov=narrow?75:65;center=[-13,5.3,-12];dir=[12,.12,14];isWalk=true;break
   default:
    span=layer===1?55:124;alt=layer===1?64:93;center=layer===1?[23,11.5,-12]:[10,1,-5];dir=name==='Overhead'?[0,1,.001]:name==='Reverse'?[.24,1.6,-1]:[-.22,1.6,1]
  }
  controls.target.fromArray(center)
  let vec=new T.Vector3().fromArray(dir)
  if(!isWalk){
   let d=Math.max(span/camera.aspect,alt*Math.max(1,h/(Math.max(190,h-135))))/(2*Math.tan(camera.fov*Math.PI/360))
   vec.setLength(d)
  }
  camera.position.copy(controls.target).add(vec);camera.updateProjectionMatrix()
  controls.update();refresh()
 }
 function resize(reset=false){
  if(!el.clientWidth||!el.clientHeight)return
  let previous=w/h;w=el.clientWidth;h=el.clientHeight
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,software?1:2,Math.sqrt(2700000/(w*h))))
  renderer.setSize(w,h)
  if(reset||Math.abs(Math.log(previous/camera.aspect))>.32)cameraAt(preset)
  else refresh()
 }
 function setActive(value){active=value;ticket++;if(stopCPU){stopCPU();stopCPU=null}if(active)resize()}
 function zoom(factor){let offset=camera.position.clone().sub(controls.target);offset.setLength(T.MathUtils.clamp(offset.length()/factor,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(offset);controls.update()}
 function pick(x,y){
  let ray=new T.Raycaster();ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},camera)
  let hit=ray.intersectObject(model,true)[0]
  if(!hit)return null
  const p=hit.point
  return {x:p.x,y:p.y,z:p.z,part:hit.object.name}
 }
 function project({x,y,z}){point.set(x,y,z).project(camera);return point.z<-1||point.z>1?null:[w*(point.x+1)/2,h*(1-point.y)/2]}
 function snapshot(){return {position:camera.position.toArray(),target:controls.target.toArray(),fov:camera.fov,preset}}
 function restore(p){camera.position.fromArray(p.position);controls.target.fromArray(p.target);camera.fov=p.fov;preset=p.preset;camera.updateProjectionMatrix();controls.update();refresh()}
 function save(){let a=document.createElement('a');a.href=(composite.hidden?canvas:composite).toDataURL('image/png');a.download='Live-Oak-'+preset+'.png';a.click()}
 controls.addEventListener('change',refresh)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;ticket++;try{sessionStorage.setItem('oakGPUFailed','1')}catch{}status('Graphics paused')})
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;dirty=true;tracer=null;usePT=false;capable=false;software=true;model?.traverse(m=>{if(m.material?.map)m.material.map.needsUpdate=true});renderer.shadowMap.needsUpdate=true;refresh()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active)refresh()})
 return {update,resize,setActive,cameraAt,lighting,zoom,pick,project,snapshot,restore,save,refresh,get capable(){return capable},get soft(){return !usePT}}
}
