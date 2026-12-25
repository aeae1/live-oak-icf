import {duskLighting} from './dusk.js?v=6'
import * as T from './vendor/three.module.min.js'
import {OrbitControls} from './vendor/OrbitControls.js'
import {build} from './architecture.js?v=6'

// Prepare the sky only once per change of tree distance. Reading the narrow
// edge strips avoids a readback of the entire panorama during startup.
export function woodland(img,trees,compact){
 const near=trees==='near',far=trees==='far',cols=near?1:far?3:2
 const c=document.createElement('canvas'),w=c.width=near?img.width:compact?1920:3072,h=c.height=w/2
 const g=c.getContext('2d',{willReadFrequently:true})
 const start=Math.round(img.height*(near?.09:.37)),end=Math.round(img.height*.60)
 const top=Math.round(h*(near?.28:far?.472:.447)),bottom=Math.round(h*(near?.6:far?.54:.557))
 const span=w/cols
 g.drawImage(img,0,0,img.width,start,0,0,w,top)
 for(let j=0;j<cols;j++){
  g.drawImage(img,0,start,img.width,end-start,j*span,top,span,bottom-top)
  g.drawImage(img,0,end,img.width,img.height-end,j*span,bottom,span,h-bottom)
 }
 const blend=Math.ceil(w/40)
 if(cols>1){
  for(let y=0;y<blend;y++){
   const f=y/blend
   g.globalAlpha=f*f*(3-2*f)
   for(let j=0;j<cols;j++)g.drawImage(img,0,start*(top-blend+y)/top,img.width,start/top,j*span,top-blend+y,span,1)
  }
  g.globalAlpha=1
 }
 const n=Math.ceil(w/180)
 for(let j=0;j<cols;j++){
  const x=j*span,y=j===0?0:top-blend,r=(x||w)-n
  const a=g.getImageData(x,y,n,h-y),b=g.getImageData(r,y,n,h-y)
  for(let k=0;k<h-y;k++)for(let u=0;u<n;u++){
   const alpha=.5*(1-u/n)**2,i=(k*n+u)*4,m=(k*n+n-u-1)*4
   for(let q=0;q<3;q++){
    const diff=(a.data[i+q]-b.data[m+q])*alpha
    a.data[i+q]-=diff;b.data[m+q]+=diff
   }
  }
  g.putImageData(a,x,y);g.putImageData(b,r,y)
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping;map.wrapS=T.RepeatWrapping
 return map
}

// A separate HUD stays sharp even when the preview uses fewer pixels.
function compass(el){
 const rose=document.createElement('div')
 rose.id='compass'
 rose.setAttribute('role','img')
 const ticks=Array.from({length:24},(_,i)=>
  `<path transform="rotate(${i*15})" d="M0 -25v${i%3?2.2:4.5}"/>`).join('')
 const letters=[['N',0,-35],['E',35,0],['S',0,35],['W',-35,0]]
 rose.innerHTML=`<svg viewBox="-46 -46 92 92" aria-hidden="true">
  <g class="dial">
   <circle r="25" fill="none" stroke="#93a79d" stroke-width=".8"/>
   <g stroke="#84968c" stroke-width="1.2">${ticks}</g>
   <path fill="#92aa9f" d="M-20 0 0-4 20 0 0 4Z"/>
   <path fill="#244c41" d="M-5.8 0 0 21 5.8 0Z"/>
   <path fill="#577b70" d="M-5.8 0 0 21V0Z"/>
   <path fill="#b84025" d="M-5.8 0 0-23 5.8 0Z"/>
   <path fill="#ed7046" d="M-5.8 0 0-23V0Z"/>
   <circle r="3.1" fill="#244c41" stroke="#fff" stroke-width="1.6"/>
   ${letters.map(([letter,x,y])=>`<g transform="translate(${x} ${y})"><text class="${letter}" text-anchor="middle" dy=".35em">${letter}</text></g>`).join('')}
  </g>
 </svg>`
 el.append(rose)
 const dial=rose.querySelector('.dial'),labels=rose.querySelectorAll('text')
 let last
 return camera=>{
  // Screen-right stays horizontal even when looking straight down. With
  // north along +Z and east along -X this gives clockwise camera heading.
  const m=camera.matrixWorld.elements
  const heading=Math.round(Math.atan2(-m[2],-m[0])*1800/Math.PI)/10
  if(last===heading)return
  last=heading
  dial.setAttribute('transform',`rotate(${-heading})`)
  for(const label of labels)label.setAttribute('transform',`rotate(${heading})`)
  rose.setAttribute('aria-label',`Compass, facing ${(Math.round(heading)+360)%360}° clockwise from north`)
 }
}

// Gallery and live 3D use the same viewpoints. Fit each wing separately
// so a long stair at the near corner does not crop a distant garage, and
// empty corners in a court plan do not shrink the rest of the house.
export function houseCamera({outdoor:o,slabs,rooms,furniture},name,level,aspect=5/3,padX=.05,padY=.065,full=false){
 if(!o?.wild)return
 if(level<0&&name==='Entry'){
  const ground=slabs.filter(s=>!s.l&&(s.material==='floor'||s.material==='garage'))
  const [x,z]=o.entry
  // In an inset porch, stop on the near side of the opposite building.
  const stop=Math.min(22,...ground.filter(r=>r.x1<x+1&&r.x2>x-1&&r.z1>z+1).map(r=>r.z1-z-1))
  return {eye:[x,5.3,z+Math.max(1.25,stop)],target:[x,6.3,z-.5],fov:aspect<1?86:62,walk:true}
 }
 if(level<0&&(name==='Hearth'||name==='Living')){
  const r=rooms.find(r=>!r.l&&r.id==='great')
  if(!r)return
  const fire=furniture.find(f=>!f.l&&f.kind==='fireplace'&&f.x>=r.x1&&f.x<=r.x2&&f.z>=r.z1&&f.z<=r.z2)
  const cx=(r.x1+r.x2)/2,cz=(r.z1+r.z2)/2
  const x=fire?.x??cx,z=fire?.z??r.z1+1
  const fromSide=Math.abs(x-cx)>Math.abs(z-cz)
  const u=fromSide?(x<cx?r.x2-1.8:r.x1+1.8):cx+(r.x2-r.x1)*.29
  const v=fromSide?cz+(r.z2-r.z1)*.28:(z<cz?r.z2-1.8:r.z1+1.8)
  return {eye:[u,5.2,v],target:[.7*x+.3*cx,4.2,.7*z+.3*cz],fov:aspect<1?92:69,walk:true}
 }
 if(level<0&&(name==='Lawn'||name==='Dusk')){
  const {x1,x2,z1}=o.bounds
  const fov=34
  const span=103+(x2-46)+.92*(-x1-8)+.7*Math.max(0,-z1-41)
  const target=[10+.48*(x2-46)+.4*(x1+8),11.6,-19]
  const distance=Math.max(span/aspect/(1-2*padX),40/(1-2*padY))/(2*Math.tan(fov*Math.PI/360))
  return {eye:[target[0]+distance*.431,5.1,target[2]-distance*.902],target,fov,walk:true}
 }
 const dir=level>=0?({Dollhouse:[0,2.6,1],Reverse:[.16,1.7,-1],Overhead:[0,1,.001]})[name]
  :({House:[.43,.94,-1],Roof:[.72,.68,-1],Front:[-.13,.2,1],Drive:[-.37,.16,1],Yard:[.16,.16,-1],Aerial:[-.33,1.7,1]})[name]
 if(!dir)return
 // Maintain a usable horizontal viewing angle on narrow phones, where
 // backing away instead would exceed the zoom limit on long houses.
 const normal=level>=0?20:name==='House'?23:name==='Drive'?30:25
 const fov=Math.max(normal,Math.min(80,Math.atan(.18/aspect)*360/Math.PI))
 const b=new T.Vector3(...dir).normalize(),right=new T.Vector3(b.z,0,-b.x).normalize(),up=new T.Vector3().crossVectors(b,right)
 const k=Math.tan(fov*Math.PI/360),kx=k*aspect*(1-2*padX),ky=k*(1-2*padY)
 let l=Infinity,r=-Infinity,t=-Infinity,a=Infinity,near=-Infinity,far=Infinity
 function point(x,y,z){
  const p=new T.Vector3(x,y,z),d=p.dot(b),h=p.dot(up),w=p.dot(right)
  // A point at depth d leaves k*(eyeDepth-d) feet of screen space per side.
  // Compute the tightest target and eye distance that include all the points.
  r=Math.max(r,w+kx*d);l=Math.min(l,w-kx*d)
  t=Math.max(t,h+ky*d);a=Math.min(a,h-ky*d)
  near=Math.max(near,d);far=Math.min(far,d)
 }
 function box(s,y,h,eave=0){
  for(const x of [s.x1-eave,s.x2+eave])for(const z of [s.z1-eave,s.z2+eave]){
   point(x,y,z);point(x,h,z)
  }
 }
 if(name==='Drive'){
  box(o.garage,-.6,16,2.75)
 }else{
  for(const s of slabs){
   if((level>=0&&s.l!==level)||(name==='Roof'&&!s.l))continue
   const building=s.material==='floor'||s.material==='garage'
   if(level<0&&building)box(s,s.l?10:-.6,s.l?30:20,s.l?4:2.5)
   else box(s,s.l?10:-.6,(s.l?11.5:0)+(building?(full?12:4.5):s.l?3.7:.15))
  }
  for(const {x,z,X,Z,width,y,Y} of o.stairs){
   for(const [u,v,h] of [[x,z,y],[X,Z,Y]])for(const sign of [-1,1]){
    const d=sign*(width/2+.3)
    point(u+(x===X?d:0),h-.6,v+(z===Z?d:0))
    point(u+(x===X?d:0),h+3.6,v+(z===Z?d:0))
   }
  }
  for(const s of o.landings)box(s,-.55,s.y+3.65)
 }
 const depth=Math.max(near+4,(r-l)/(2*kx),(t-a)/(2*ky))
 const mid=right.multiplyScalar((l+r)/2).addScaledVector(up,(a+t)/2)
 return {eye:mid.clone().addScaledVector(b,depth).toArray(),target:mid.addScaledVector(b,(near+far)/2).toArray(),fov}
}

export function viewer(el,onMove,status,firstFrame=()=>{}){
 const compact=matchMedia('(pointer: coarse)').matches
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 canvas.style.width='100%';canvas.style.height='100%';el.append(canvas)
 const composite=document.createElement('canvas')
 composite.style='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 composite.hidden=true;el.append(composite)
 const orient=compass(el)
 const gl=renderer.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info')
 let software=!!gpu&&/llvmpipe|swiftshader|software/i.test(gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL))
 try{if(sessionStorage.getItem('oakGPUFailed'))software=true}catch{}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.18,1100),controls=new OrbitControls(camera,canvas)
 const point=new T.Vector3(),sun=new T.DirectionalLight(0xffead2,2.55),ambient=new T.HemisphereLight(0xfffdf9,0xded7cc,1.75)
 const paper=new T.Color(0xf0f1ed)
 scene.background=paper;scene.add(sun,ambient)
 const lawn=new T.Mesh(new T.CircleGeometry(152,84),new T.MeshStandardMaterial({color:0xb5bd94,roughness:.98}))
 lawn.rotation.x=-Math.PI/2;lawn.position.set(8,-.64,-3);lawn.receiveShadow=true;lawn.name='Garden';lawn.visible=false;scene.add(lawn)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(compact||software?1024:2048);sun.shadow.normalBias=.038;sun.shadow.bias=-.00017
 Object.assign(sun.shadow.camera,{top:90,bottom:-90,left:-94,right:94,near:1,far:340});sun.shadow.camera.updateProjectionMatrix()
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=software?T.PCFShadowMap:T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08
 controls.enableDamping=false;controls.screenSpacePanning=true;controls.maxPolarAngle=Math.PI*.5;controls.minDistance=.8;controls.maxDistance=700;controls.zoomSpeed=1.3
 const sunBase=new T.Vector3()
 let active=false,lost=false,layer=-1,w=1,h=1,preset='Yard'
 let model,outdoor,layoutData,overlay,opts={},stopCPU,forest,requested,skyTask
 let ticket=0,rendering=false,finished=false,pending=false,dragging=false,moving=false
 let fence=null,bufferScale=0,releaseTimer,first=true,waiting=false
 const retired=[]
 function surroundings(){
  const outside=layer===-1&&opts.sky!==false
  lawn.visible=outside
  const trees=opts.trees||'clearing'
  if(outside&&requested!==trees){
   requested=trees
   const url=new URL(trees==='near'?'./sky.webp':'./clearing.webp',import.meta.url)
   skyTask=new T.ImageLoader().loadAsync(url.href).then(async img=>{
    // Let the initial model frame reach the display before painting the sky.
    await new Promise(resolve=>requestAnimationFrame(resolve))
    if(requested!==trees)return
    const next=woodland(img,trees,compact||software)
    forest?.dispose();forest=next
    if(layer===-1&&opts.sky!==false){
     scene.background=forest
     if(!rendering)requestPreview()
    }
   }).catch(()=>{if(requested===trees)requested=null})
  }
  scene.background=outside&&forest?forest:paper
 }
 function release(group){
  group.traverse(m=>{
   m.geometry?.dispose()
   if(Array.isArray(m.material))m.material.forEach(x=>x.dispose())
   else m.material?.dispose()
  })
 }
 function setTime(){
  duskLighting(scene,sun,ambient,lawn,outdoor,Boolean(outdoor?.pond&&layer===-1&&preset==='Dusk'&&!overlay))
 }
 function draw(){
  if(!active||lost)return
  setTime()
  // Long houses on portrait displays can place the eye beyond the edge of
  // the ground plane. Extend its background only, leaving the site intact.
  const {x,y,z}=camera.position
  const radius=Math.hypot(x-lawn.position.x,z-lawn.position.z)
  lawn.scale.setScalar(outdoor?.wild?Math.max(1,(radius+56+Math.min(165,Math.max(0,y)))/152):1)
  renderer.render(scene,camera)
  orient(camera)
  if(first){first=false;firstFrame()}
  // Keep the shared shader programs resident across variant and floor swaps.
  while(retired.length)release(retired.pop())
 }
 function setBuffer(inMotion){
  const pixels=inMotion?(software?240000:compact?390000:790000):(software?970000:compact?1250000:2350000)
  const scale=Math.min(devicePixelRatio||1,software?1:2,Math.sqrt(pixels/(w*h)))
  if(scale!==bufferScale||canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale)){
   renderer.setDrawingBufferSize(w,h,scale)
   bufferScale=scale
  }
 }
 // Submit at most one outstanding GPU frame. A zero-timeout fence poll never
 // waits for the GPU and collapses many drag events into one current preview.
 function ready(){
  if(!fence)return true
  if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false
  gl.deleteSync(fence);fence=null
  return true
 }
 function markFrame(){
  if(gl.fenceSync&&!lost){
   fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   gl.flush()
  }
 }
 function renderPreview(){
  pending=false
  if(!active||lost||rendering||finished||document.hidden||!model)return
  if(!ready())return requestPreview()
  setBuffer(moving);draw();markFrame();onMove()
 }
 function requestPreview(){
  if(active&&!waiting&&!pending&&!lost&&!rendering&&!finished){
   pending=true;requestAnimationFrame(renderPreview)
  }
 }
 function invalidate(){
  ticket++
  if(stopCPU){stopCPU();stopCPU=null}
  const changed=rendering||finished
  rendering=false;finished=false;composite.hidden=true;composite.style.opacity=1
  if(changed)status('Preview',false)
 }
 function refresh(){
  invalidate()
  requestPreview()
 }
 function cancelRender(){if(rendering)refresh()}
 function endMove(){
  clearTimeout(releaseTimer)
  // One native-resolution raster frame after the gesture. No tracing loop.
  if(moving)releaseTimer=setTimeout(()=>{moving=false;requestPreview()},120)
 }
 function change(){
  if(dragging){moving=true;clearTimeout(releaseTimer)}
  refresh()
 }
 function valid(t){return t===ticket&&rendering&&active&&!lost&&!document.hidden}
 function report(t,text,busy=false){
  if(!valid(t))return
  if(!busy){rendering=false;finished=true;stopCPU=null}
  status(text,!!busy)
 }
 function renderNow(){
  if(rendering){cancelRender();return}
  if(!active||lost||!model||document.hidden||overlay)return
  if(finished){refresh();return}
  clearTimeout(releaseTimer);moving=false
  invalidate()
  rendering=true
  const t=ticket
  status('Preparing…',true)
  // Render is the only entry point to the tracing modules. Let the progress
  // and cancel controls paint first, even if the modules are already cached.
  requestAnimationFrame(()=>requestAnimationFrame(async()=>{
   if(!valid(t))return
   if(layer===-1&&opts.sky!==false&&skyTask)await skyTask
   function prepare(){
    if(!valid(t))return
    if(!ready())return requestAnimationFrame(prepare)
    setBuffer(false);draw();onMove()
    traceCPU(t)
   }
   prepare()
  }))
 }
 async function traceCPU(t){
  if(!valid(t))return
  report(t,'Preparing CPU…',true)
  const fail=err=>{
   if(!valid(t))return
   console.warn('CPU tracing unavailable',err)
   refresh();status('Render unavailable',false)
  }
  try{
   const {cpuRender}=await import('./tracing/cpu.js?v=6')
   if(!valid(t))return
   const stop=cpuRender(scene,camera,sunBase,canvas,composite,(s,b)=>report(t,s,b),()=>valid(t),fail,opts.samples)
   if(valid(t))stopCPU=stop
   else stop()
  }catch(e){fail(e)}
 }
 function sunOverlay(group){
  if(overlay===group)return
  if(overlay){scene.remove(overlay);release(overlay)}
  overlay=group
  if(group)scene.add(group)
  refresh()
 }
 function update(data,o,l,view=preset){
  preset=view
  invalidate()
  if(overlay)sunOverlay(null)
  const next=build(data,o,l)
  if(model){scene.remove(model);retired.push(model)}
  // If multiple inputs arrive before a paint only the previously rendered
  // model needs to keep its resources alive.
  while(retired.length>1)release(retired.pop())
  opts=o;outdoor=data.outdoor;layoutData=data;layer=l;model=next;scene.add(model)
  surroundings();lighting(o.sun,o.elevation);setTime()
  if(first&&!waiting&&renderer.compileAsync&&gl.getExtension('KHR_parallel_shader_compile')){
   waiting=true
   const resume=()=>{waiting=false;requestPreview()}
   Promise.race([renderer.compileAsync(scene,camera),new Promise(resolve=>setTimeout(resolve,1400))]).then(resume,resume)
  }
 }
 function backdrop(){surroundings();refresh()}
 function lighting(ang=219,elevation=opts.elevation??45){
  const a=ang*Math.PI/180,b=elevation*Math.PI/180,r=140*Math.cos(b)
  sunBase.set(-Math.sin(a)*r,140*Math.sin(b),Math.cos(a)*r)
  sun.position.copy(sunBase);renderer.shadowMap.needsUpdate=true;refresh()
 }
 // Fit the actual stair endpoints and raised landings inside the viewport.
 // A plan bounding box misses how large the near flight looks in perspective.
 function fitTerrace(distance,direction,origin){
  const back=direction.clone().normalize()
  const right=new T.Vector3().crossVectors(camera.up,back).normalize()
  const up=new T.Vector3().crossVectors(back,right)
  const focal=h/(2*Math.tan(camera.fov*Math.PI/360))
  const horizontal=w/2-Math.min(27,w*.05)
  const below=h/2-Math.min(h*.29,h<445?63:107)
  const above=h/2-Math.min(h*.29,w>1280?83:w>800?129:111)
  const point=new T.Vector3()
  function include(x,y,z){
   point.set(x,y,z).sub(origin)
   const height=point.dot(up),width=point.dot(right)
   const factor=Math.max(Math.abs(width)/horizontal,Math.abs(height)/(height<0?below:above))
   distance=Math.max(distance,point.dot(back)+focal*factor)
  }
  for(const {x,z,X,Z,Y,width} of outdoor.stairs){
   const r=width/2+.3
   for(const sign of [-1,1])include(X+(x===X?sign*r:0),Y,Z+(z===Z?sign*r:0))
  }
  for(const r of outdoor.landings)for(const x of [r.x1,r.x2])for(const z of [r.z1,r.z2])include(x,r.y,z)
  for(const r of outdoor.volumes)for(const x of [r.x1,r.x2])for(const z of [r.z1,r.z2])include(x,31.5,z)
  for(const [x,z,X,Z] of outdoor.rails){include(x,11.5,z);include(X,11.5,Z)}
  return distance
 }
 function cameraAt(name){
  preset=name
  let narrow=w/h<1,span,dir,center,alt,isWalk=false
  const z=-20-(opts.projection??12),bounds=outdoor?.bounds,mirror=outdoor?.side==='left'?-1:1
  if(outdoor?.wild){
   const top=Math.min(.24,(h<500?57:w<=1280?122:88)/h)
   const bottom=Math.min(.23,(h<500?66:108)/h)
   const side=w<=800?.043:Math.max(.043,64/w)
   const fit=houseCamera(layoutData,name,layer,camera.aspect,side,Math.max(top,bottom),opts.full)
   if(fit){
    camera.fov=fit.fov
    controls.maxPolarAngle=(name==='Dusk'||name==='Lawn')?1.70:fit.walk?2.14:Math.PI*.5
    camera.position.fromArray(fit.eye);controls.target.fromArray(fit.target)
    camera.updateProjectionMatrix();controls.update();refresh()
    return
   }
  }
  const custom=outdoor?.cameras?.[name]
  camera.fov=31
  if(custom){
   const {eye,target}=custom
   center=target;dir=eye.map((n,i)=>n-target[i]);isWalk=true
   camera.fov=narrow?91:68
  }else switch(name){
   case 'Yard':span=136;dir=[.39*mirror,.104,-1];center=[9,9,-8];alt=58;break
   case 'Front':span=143;dir=[-.32,.28,1];center=[11,4.6,5];alt=64;break
   case 'Drive':span=134;dir=[1,.52,.6];center=[18,5,1];alt=98;break
   case 'Aerial':span=148;dir=[-.35,1.32,.82];center=[10,5,-3];alt=114;break
   case 'Deck':span=71;dir=[.59*mirror,.165,-1];center=[21,11,-26];alt=46;break
   case 'Lawn':span=69;dir=[.45*mirror,-.075,-1];center=[21,11.6,-26];alt=40;break
   case 'Dining':camera.fov=narrow?91:68;center=[11.7,16.1,z+5.6];dir=[-5.3,.72,10.1];isWalk=true;break
   case 'Kitchenette':camera.fov=narrow?90:67;center=[5.9,15.9,z*.52];dir=[10.2,1.1,z*.48+2.05];isWalk=true;break
   case 'Lounge':camera.fov=narrow?84:66;center=[21.8,15.45,-12.8];dir=[11.8,1.48,-4.65];isWalk=true;break
   case 'Terrace':camera.fov=narrow?90:70;center=[15,16.5,-25];dir=[9,.48,-7];isWalk=true;break
   case 'Sun':span=51;dir=[0,1,-.0001];center=[22,11.5,-29];alt=35;break
   case 'Hearth':camera.fov=narrow?75:65;center=[-13,5.3,-12];dir=[12,.12,14];isWalk=true;break
   default:
    span=layer===1?55:124;alt=layer===1?69:95;center=layer===1?[23,11.5,-14.5]:[10,1,-5];dir=name==='Overhead'?[0,1,.001]:name==='Reverse'?[.24,1.6,-1]:[-.22,1.6,1]
  }
  if(bounds&&!isWalk){
   const {x1,x2,z1,z2}=bounds,cx=(x1+x2)/2,dx=x2-x1,dz=z2-z1
   if(name==='Sun'){
    span=dx+8;alt=16-z1;center=[cx,11.5,(z1-10)/2]
   }else if(name==='Deck'||name==='Lawn'){
    span=Math.max(70,dx+26+Math.max(0,-44-z1)*.43)
    alt=Math.max(47,44+Math.max(0,-44-z1)*.36)
    center=[cx,11,-26+(z1+43)*.38]
   }else if(layer===1){
    span=dx+(name==='Reverse'?20:13);alt=dz+15;center=[cx,11.5,(z1+z2)/2]
   }else if(layer===0||name==='Aerial'){
    center[2]=(z1+30)/2;alt=Math.max(alt,30-z1+18)
   }
  }
  if(outdoor?.sw&&!isWalk){
   // Keep the garden camera centered on the glass corner. Only the street
   // and whole-house views need to include the garage at the far east end.
   const {x1,x2,z1,z2}=bounds,dx=x2-x1,dz=z2-z1,mid=(x1+x2)/2
   if(name==='Deck'||name==='Lawn'){
    dir=[.85,name==='Lawn'?-.08:.32,-1];center=[24+(mid-26)*.56,9.9,-18+.35*(z1+41)]
    span=Math.max(86,dx+20+Math.max(0,-z1-42)*.45);alt=54+Math.max(0,-z1-42)*.4
   }else if(name==='West'){dir=[1,.21,-.22];center=[36,12,(z1+12)/2];span=dz+18;alt=48}
   else if(name==='Front'){span=154;alt=62;dir=[-.13,.19,1];center=[-16,9.5,16]}
   else if(name==='Drive'){dir=[-.48,.17,1];center=[-55,6.1,outdoor.garage.z2-1];span=79;alt=44}
   else if(name==='Sun'){span=dx+10;alt=dz+14;center=[mid,11.5,(z1+z2)/2]}
   else if(name==='Yard'){span=151;alt=72;dir=[.29,.15,-1];center=[-6,9,-8]}
   else if(layer===0||name==='Aerial'){
    span=178;alt=Math.max(123, 38-z1+24);center=[(x2-78)/2,4,(z1+outdoor.garage.z2)/2]
    if(name==='Aerial')dir=[.42,1.35,-1]
   }
  }
  if(outdoor?.pond&&!isWalk){
   const {x1,x2,z1}=bounds,mid=(x1+x2)/2
   if(name==='Dusk'||name==='Lawn'){
    camera.fov=34;center=[18+.52*(x2-46)+.4*(x1+8),11.55,-19];dir=[33,-6.55,-69]
    span=78+1.06*(x2-46)+.99*(-x1-8)+1.3*Math.max(0,-z1-41);alt=39
   }else if(name==='Roof'){
    center=[17+.53*(mid-18),11,-16+.31*(z1+41)];dir=[95,81,-132]
    span=Math.max(95,88+Math.max(0,x2-46)*.75+Math.max(0,-z1-40)*.45+Math.max(0,-8-x1)*.48);alt=63
   }else if(name==='Deck'){
    center=[mid,10,-18];dir=[.68,.265,-1];span=x2-x1+25;alt=52
   }
  }
  controls.maxPolarAngle=isWalk?2.14:(name==='Dusk'||name==='Lawn')?1.70:Math.PI*.5
  controls.target.fromArray(center)
  const vec=new T.Vector3().fromArray(dir)
  if(!isWalk){
   const d=Math.max(span/camera.aspect,alt*Math.max(1,h/(Math.max(190,h-135))))/(2*Math.tan(camera.fov*Math.PI/360))
   vec.setLength(outdoor?.sw&&name==='Deck'?fitTerrace(d,vec,controls.target):d)
   if(outdoor?.pond&&['Dusk','Lawn'].includes(name))vec.y=-6.55
   else if(name==='Lawn')vec.y=-6.2
  }
  camera.position.copy(controls.target).add(vec);camera.updateProjectionMatrix()
  controls.update();refresh()
 }
 function resize(reset=false){
  if(!el.clientWidth||!el.clientHeight)return
  const previous=w/h
  if(!reset&&w===el.clientWidth&&h===el.clientHeight){requestPreview();return}
  w=el.clientWidth;h=el.clientHeight
  camera.aspect=w/h;camera.updateProjectionMatrix()
  if(reset||Math.abs(Math.log(previous/camera.aspect))>.32)cameraAt(preset)
  else refresh()
 }
 function setActive(value){
  active=value;invalidate()
  if(active)resize()
  else{clearTimeout(releaseTimer);moving=dragging=false}
 }
 function zoom(factor){
  const offset=camera.position.clone().sub(controls.target)
  offset.setLength(T.MathUtils.clamp(offset.length()/factor,controls.minDistance,controls.maxDistance))
  camera.position.copy(controls.target).add(offset);controls.update()
 }
 function pick(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},camera)
  const hit=ray.intersectObject(model,true)[0]
  if(!hit)return null
  const p=hit.point
  return {x:p.x,y:p.y,z:p.z,part:hit.object.name}
 }
 function project({x,y,z}){point.set(x,y,z).project(camera);return point.z<-1||point.z>1?null:[w*(point.x+1)/2,h*(1-point.y)/2]}
 function snapshot(){return {position:camera.position.toArray(),target:controls.target.toArray(),fov:camera.fov,preset}}
 function restore(p){
  controls.maxPolarAngle=p.position[1]<p.target[1]?2.14:controls.maxPolarAngle
  camera.position.fromArray(p.position);controls.target.fromArray(p.target)
  camera.fov=p.fov;preset=p.preset;camera.updateProjectionMatrix();controls.update();refresh()
 }
 function save(){
  const a=document.createElement('a')
  a.href=(composite.hidden?canvas:composite).toDataURL('image/png');a.download='Live-Oak-'+preset+'.png';a.click()
 }
 controls.addEventListener('start',()=>{dragging=true})
 controls.addEventListener('change',change)
 controls.addEventListener('end',()=>{dragging=false;endMove()})
 canvas.addEventListener('webglcontextlost',e=>{
  firstFrame();e.preventDefault();lost=true;fence=null;invalidate()
  try{sessionStorage.setItem('oakGPUFailed','1')}catch{}
  status('Graphics paused',false)
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  lost=false;software=true;bufferScale=0
  model?.traverse(m=>{if(m.material?.map)m.material.map.needsUpdate=true})
  if(forest)forest.needsUpdate=true
  renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.autoUpdate=false
  status('Preview',false);refresh()
 })
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)cancelRender()
  else if(active&&!finished)requestPreview()
 })
 return {update,backdrop,resize,setActive,cameraAt,lighting,zoom,pick,project,snapshot,restore,save,refresh,
  renderNow,cancelRender,sunOverlay,get rendering(){return rendering},get geometry(){return model}}
}
