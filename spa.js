import * as T from './vendor/three.module.min.js'
import {OrbitControls} from './vendor/OrbitControls.js'
import {buildSpa,designs,yard} from './spa-scenes.js?v=7'
import {duskLighting} from './dusk.js?v=6'
import {woodland} from './viewer.js?v=7'

const $=id=>document.getElementById(id),field=$('swatches'),canvas=$('stage')
const vec=(...args)=>new T.Vector3(...args)
const ids=designs.map(s=>s.id),group=ids.join('')
const title=id=>'113'+id,select=(button,on)=>button.setAttribute('aria-pressed',String(on))
const viewpoints=['Spa','Spiral','Above','Yard','House']
const directions=[[.65,.88,-1],[.54,.22,-1],[.001,1,-.003],[.29,.13,-1],[.32,.77,-1]]
const {searchParams:q}=new URL(location.href)
let single=ids.includes(q.get('id'))?q.get('id'):null,night=q.has('dusk')
let view=Math.max(0,viewpoints.indexOf(q.get('view')))
const shapes=designs.map((s,i)=>({r:'round',s:'square'}[q.get('tubs')?.[i]]??s.kind))
const defaults=designs.map(s=>s.kind[0]).join('')
const key='live-oak-spa-favorites-1'
let favorites=[]
try{favorites=JSON.parse(localStorage.getItem(key)||'[]').filter(s=>typeof s==='string'&&/^[A-F][rs]$/.test(s))}catch{}
const heartIcon='<svg viewBox="0 0 24 24"><path d="M12 21 3.8 13C-2 7.4 5.6-.7 12 6c6.4-6.7 14 1.4 8.2 7Z"/></svg>'
const expandIcon='<svg viewBox="0 0 24 24"><path d="M8 4H4v4m12-4h4v4M8 20H4v-4m12 0v4h-4"/></svg>'
const gridIcon='<svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>'
const compass='<svg class="dial" viewBox="-36 -36 72 72"><circle r="35" fill="#fbfcf7" fill-opacity=".96"/><g class="turn"><path fill="#244d41" d="M0 22L-5 0H5Z"/><path fill="#af502f" d="M0 -22L-5 0H5Z"/><path fill="#afdfc2" d="M-18 0L-5 -3V3ZM18 0L5 -3V3Z"/><circle r="2" fill="white"/><text x="0" y="-24" text-anchor="middle" fill="#a64527" font-size="11" font-weight="700">N</text></g></svg>'
const cards=designs.map((s,i)=>{
 const tile=document.createElement('div'),[a,f,h,n]=s.box
 tile.className='tile';field.append(tile)
 tile.innerHTML=`<div class="loader">Opening ${title(s.id)}…</div>
  <button class="tag" aria-label="Enlarge ${title(s.id)}"><strong>${title(s.id)}</strong><span>${s.name}</span></button>
  <button class="heart" aria-label="Favorite ${title(s.id)}">${heartIcon}</button>
  <div class="area">${h-a}′ × ${n-f}′ <span>· ${(h-a)*(n-f)} ft²</span></div>${compass}
  <div class="zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div>
  <button class="expand" aria-label="Open ${title(s.id)}">${expandIcon}</button>`
 const find=k=>tile.querySelector('.'+k)
 const heart=find('heart'),tag=find('tag'),expand=find('expand')
 tag.onclick=expand.onclick=()=>choose(single?null:s.id)
 find('zoom').firstChild.onclick=()=>zoom(.81)
 find('zoom').lastChild.onclick=()=>zoom(1/.81)
 heart.onclick=()=>{
  const code=s.id+shapes[i][0]
  if(favorites.includes(code))favorites=favorites.filter(k=>k!==code)
  else favorites.push(code)
  try{localStorage.setItem(key,JSON.stringify(favorites))}catch{toast('Use Favorites to copy your picks before closing.')}
  refreshHearts()
 }
 return {s,tile,i,heart,tag,expand,dial:find('turn'),loader:find('loader')}
})
$('choose').innerHTML='<button aria-label="Compare all six">'+gridIcon+' All</button>'+ids.map(id=>`<button aria-label="View 113${id}">${id}</button>`).join('')
$('views').innerHTML=viewpoints.map(v=>`<button>${v}</button>`).join('')
const buttons=id=>[...$(id).children]
buttons('choose').forEach((b,i)=>b.onclick=()=>choose(ids[i-1]||null))
buttons('views').forEach((b,i)=>b.onclick=()=>{view=i;reset();ui()})
buttons('tubs').forEach(b=>b.onclick=()=>{
 const i=ids.indexOf(single)
 if(i<0||shapes[i]===b.dataset.kind)return
 shapes[i]=b.dataset.kind
 ui();schedule()
})
const visible=()=>single?[cards[ids.indexOf(single)]]:cards
function refreshHearts(){
 for(const {s,i,heart} of cards)select(heart,favorites.includes(s.id+shapes[i][0]))
 $('saved').querySelector('b').textContent=favorites.length
}
function locationFor(id=single){
 const url=new URL(location.href)
 url.search=''
 if(id)url.searchParams.set('id',id)
 if(view)url.searchParams.set('view',viewpoints[view])
 if(night)url.searchParams.set('dusk','1')
 const kinds=shapes.map(x=>x[0]).join('')
 if(kinds!==defaults)url.searchParams.set('tubs',kinds)
 return url
}
function ui(){
 for(const {s,tile,expand,tag} of cards){
  tile.hidden=!!single&&s.id!==single
  tile.classList.toggle('solo',!!single)
  expand.innerHTML=single?gridIcon+' All six':expandIcon
  tag.setAttribute('aria-label',single?'Back to all studies':'Enlarge '+title(s.id))
  expand.setAttribute('aria-label',single?'Show all six':'Open '+title(s.id))
 }
 field.classList.toggle('single',!!single)
 buttons('choose').forEach((b,i)=>select(b,(ids[i-1]||null)===single))
 buttons('views').forEach((b,i)=>select(b,i===view))
 buttons('tubs').forEach(b=>select(b,b.dataset.kind===shapes[ids.indexOf(single)]))
 select($('night'),night)
 $('details').hidden=!single;$('guide').hidden=!!single
 if(single)$('note').textContent=visible()[0].s.note
 else $('guide').textContent=matchMedia('(pointer:coarse)').matches?'Drag to orbit all six · Pinch to zoom · Tap to enlarge':'Drag to orbit all six · Scroll to zoom · Click a model to enlarge'
 refreshHearts()
 history.replaceState(null,'',locationFor())
}
function choose(id){
 single=id
 ui();schedule()
}
function error(text){$('error').hidden=false;$('error').textContent=text}
let timer
function toast(text){
 $('toast').textContent=text;$('toast').hidden=false
 clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2300)
}
function dialog(name,contents){
 $('info').querySelector('h2').textContent=name
 $('contents').innerHTML=contents
 if(!$('info').open)$('info').showModal()
}
$('dismiss').onclick=()=>$('info').close()
$('about').onclick=()=>dialog('Roof decks on #113',`<p>All six are live 3D studies. Drag one to orbit the whole set, zoom with a wheel or pinch, or pan with two fingers or a right drag. Select a letter to enlarge, then switch between letters to keep your angle. Arrow keys also cycle through the models.</p>
<p>Each option keeps the lawn steps and adds a spiral from the upper balcony only. The badges give the outer dimensions of the roof deck, excluding the spiral and approach. Both tubs span about 7 feet.</p>
<p>These sketches explore placement and massing. The roof build-up, filled tub loads, water management, service access, stairs, guards and egress still need professional design and review.</p>
<a href="./?v=6&idea=113&view=House">Original #113</a> <a href="./?v=6&idea=113&view=Main">House plans</a> <a href="./?v=6&view=Ideas">Other designs</a>`)
async function copy(text,success){
 try{await navigator.clipboard.writeText(text);if($('info').open)$('info').close();toast(success)}
 catch{dialog('Copy selection','<textarea readonly></textarea>');const box=$('contents').firstChild;box.value=text;box.select()}
}
$('copy').onclick=()=>{
 const url=locationFor()
 const pose=[...orbit.position.toArray(),...controls.target.toArray()].map(x=>+x.toFixed(5))
 url.searchParams.set('camera',pose.join(','))
 copy(url.href,'Link copied with model and viewpoint')
}
$('saved').onclick=()=>{
 dialog('Favorites',favorites.length?' <p>Choose a favorite to return to its deck and tub. These picks stay in this browser.</p>':'<p>Tap a heart to save a rooftop and its tub shape together. You can save both shapes for the same deck.</p>')
 const picks=favorites.map(code=>({study:title(code[0]),tub:code[1]==='r'?'round':'square'}))
 for(const {study,tub} of picks){
  const b=document.createElement('button');b.textContent=study+' · '+tub+' tub'
  b.onclick=()=>{const id=study.at(-1);shapes[ids.indexOf(id)]=tub;$('info').close();choose(id)}
  $('contents').append(b)
 }
 if(picks.length){
  const btn=document.createElement('button');btn.textContent='Copy favorites as JSON';btn.className='primary'
  btn.onclick=()=>copy(JSON.stringify({roofDecks:picks},null,2),'Favorites copied')
  $('contents').append(btn)
 }
}
addEventListener('keydown',e=>{
 if($('info').open)return
 if(e.key==='Escape'&&single)choose(null)
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  const dir=e.key==='ArrowLeft'?-1:1
  choose(ids[(single?ids.indexOf(single)+dir+ids.length:dir===1?0:ids.length-1)%ids.length])
 }
})
ui()
// One WebGL context serves all viewports. The controller works in normalized
// distances, so orbit and pan apply around each study's own spa and stair.
let renderer,sky,garden,queue=0,settle,moving=false,software=false
const orbit=new T.PerspectiveCamera(33,1,.005,12)
const controls=new OrbitControls(orbit,field)
controls.screenSpacePanning=true;controls.minDistance=.12;controls.maxDistance=7;controls.zoomSpeed=1.14
controls.maxPolarAngle=Math.PI*.53
function reset(){
 controls.target.set(0,0,0)
 orbit.position.fromArray(directions[view]).normalize()
 controls.update();schedule()
}
function zoom(r){orbit.position.sub(controls.target).multiplyScalar(r).add(controls.target);controls.update()}
$('reset').onclick=reset
$('night').onclick=()=>{night=!night;ui();schedule()}
let pointer
field.addEventListener('pointerdown',e=>{
 if(e.target.closest('button')){e.stopImmediatePropagation();return}
 const id=cards.find(c=>c.tile.contains(e.target))?.s.id
 pointer=e.isPrimary&&e.button===0&&id?{x:e.clientX,y:e.clientY,id}:null
},true)
field.addEventListener('pointermove',e=>{
 if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>6)pointer=null
})
field.addEventListener('pointercancel',()=>pointer=null)
field.addEventListener('pointerup',()=>{
 if(pointer&&!single)choose(pointer.id)
 pointer=null
})
let dragging=false
controls.addEventListener('start',()=>{dragging=true})
controls.addEventListener('end',()=>{dragging=false;if(moving)finish()})
function finish(){clearTimeout(settle);settle=setTimeout(()=>{moving=false;schedule()},115)}
controls.addEventListener('change',()=>{if(dragging){moving=true;finish()}schedule()})
function init(c){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.28,1700)
 const sun=new T.DirectionalLight(0xffebd1,2.78),fill=new T.HemisphereLight(0xfffdfa,0xd6c9b8,1.6)
 sun.position.set(60,103,-80);sun.target.position.set(21,10,-11)
 sun.castShadow=true
 const radius=65
 Object.assign(sun.shadow.camera,{top:radius,bottom:-radius,left:-radius,right:radius,near:1,far:320})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.setScalar(software?512:1024);sun.shadow.normalBias=.033;sun.shadow.bias=-.00022
 sun.shadow.autoUpdate=false
 const lawn=new T.Mesh(new T.PlaneGeometry(840,840),new T.MeshLambertMaterial({color:0xabb68c}))
 lawn.rotation.x=-Math.PI/2;lawn.position.y=-.64;lawn.receiveShadow=true
 const glow=new T.PointLight(0xffb171,0,19)
 glow.position.set(c.s.tub[0],c.s.top+5,c.s.tub[1])
 if(!garden)garden=yard()
 c.planting=garden.clone();scene.add(sun,sun.target,fill,lawn,c.planting,glow)
 Object.assign(c,{scene,cam,fill,sun,lawn,glow})
}
const navigation=new Map()
function interactive(model,on){
 for(const mesh of model.children){
  if(!on){
   if(mesh.userData.finish)mesh.material=mesh.userData.finish
   continue
  }
  if(!mesh.userData.finish)mesh.userData.finish=mesh.material
  if(!navigation.has(mesh.name)){
   const {color,transparent,opacity,depthWrite,side}=mesh.material
   navigation.set(mesh.name,new T.MeshLambertMaterial({vertexColors:true,color,transparent,opacity,depthWrite,side}))
  }
  mesh.material=navigation.get(mesh.name)
 }
}
function update(c){
 if(!c.scene)init(c)
 const {s,scene,sun,fill,lawn,glow}=c
 if(c.loaded!==shapes[c.i]){
  const model=buildSpa(s,shapes[c.i])
  if(c.model){
   interactive(c.model,false);scene.remove(c.model)
   c.model.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
  }
  c.model=model;c.loaded=shapes[c.i];scene.add(model);sun.shadow.needsUpdate=true
 }
 if(c.sky!==sky||!scene.background){c.sky=sky;scene.background=sky||new T.Color(0xd0dcd9)}
 if(c.night!==night||c.lastSky!==sky){
  duskLighting(scene,sun,fill,lawn,{volumes:[{x1:-8,x2:8,z1:-31},{x1:8,x2:38,z1:-15}]},night)
  glow.intensity=night?98:0;c.night=night;c.lastSky=sky
 }
}
function position(c,width,height){
 const {s,cam}=c
 const [a,f,h,n]=s.box,[x,z]=s.stair
 const X=(a+h)/2,Z=(f+n)/2
 const [tx,ty,tz,span,alt]=[
  [.72*X+.28*x,s.top-(s.id==='E'?2.6:3.6),.72*Z+.28*z,35,s.id==='E'?37:32],
  [x,18.95,z,25,24],
  [(X+x)*.5,22,(Z+z)*.5,37,32],
  [25.5,13,-16,96,52],
  [-10,10,-5,178,105]
 ][view]
 const aspect=width/height
 const scale=Math.max(span/aspect,alt)/(2*Math.tan(cam.fov*Math.PI/360))
 const focus=vec(tx,ty,tz)
 cam.aspect=aspect;cam.updateProjectionMatrix()
 cam.position.copy(orbit.position).multiplyScalar(scale).add(focus)
 cam.lookAt(focus.addScaledVector(controls.target,scale))
 if(single){
  cam.updateMatrixWorld()
  const basis=cam.matrixWorld.elements
  const angle=Math.atan2(-basis[2],-basis[0])*180/Math.PI
  c.dial.setAttribute('transform','rotate('+(-angle)+')')
 }
}
function schedule(){
 if(!queue&&renderer)queue=requestAnimationFrame(paint)
}
let size='',fence,previous=''
function paint(){
 queue=0
 if(document.hidden||!renderer)return
 const gl=renderer.getContext()
 if(fence){
  if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){schedule();return}
  gl.deleteSync(fence);fence=null
 }
 const r=field.getBoundingClientRect()
 if(!r.width||!r.height)return
 const pixels=moving?(software?180000:680000):(software?1100000:2200000)
 const scale=Math.min(window.devicePixelRatio||1,2,Math.sqrt(pixels/(r.width*r.height)))
 const W=Math.round(r.width*scale),H=Math.round(r.height*scale)
 if(size!==W+'x'+H){
  size=W+'x'+H;renderer.setSize(W,H,false);previous=''
 }
 const seen=visible()
 const stamp=[size,moving,view,single,night,...orbit.position.toArray(),...controls.target.toArray()].join('/')
 const changed=stamp!==previous
 if(changed){
  renderer.setScissorTest(false)
  renderer.setClearColor(0xf2f3ed)
  renderer.clear()
  renderer.setScissorTest(true)
  previous=stamp
 }
 // Start with the first swatch. Build only one new model per frame so a
 // tap on any of the six can interrupt loading and jump into that study.
 let created=false,remaining=false
 for(const c of seen){
  if(!changed&&c.loaded===shapes[c.i]&&c.sky===sky)continue
  if(c.loaded!==shapes[c.i]){
   if(created){remaining=true;continue}
   created=true
  }
  update(c)
  const b=c.tile.getBoundingClientRect()
  const x=Math.round((b.left-r.left)*scale),y=Math.round((r.bottom-b.bottom)*scale)
  const w=Math.round(b.width*scale),h=Math.round(b.height*scale)
  if(!w||!h)continue
  renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h)
  position(c,w,h)
  if(software){
   interactive(c.model,moving)
   c.planting.visible=!moving
  }
  renderer.render(c.scene,c.cam)
  c.loader.hidden=true
 }
 if(gl.fenceSync){fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
 if(remaining)schedule()
}
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 const gpu=renderer.getContext(),info=gpu.getExtension('WEBGL_debug_renderer_info')
 software=!!info&&/llvmpipe|swiftshader|software/i.test(gpu.getParameter(info.UNMASKED_RENDERER_WEBGL))
 renderer.setScissorTest(true)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=software?T.PCFShadowMap:T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08
 new ResizeObserver(schedule).observe(field)
 addEventListener('pageshow',schedule);document.addEventListener('visibilitychange',schedule)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fence=null;error('Graphics paused. Restoring the view…')})
 canvas.addEventListener('webglcontextrestored',()=>{$('error').hidden=true;for(const c of cards)if(c.sun)c.sun.shadow.needsUpdate=true;size='';schedule()})
 reset()
 const pose=q.get('camera')?.split(',').map(Number)
 if(pose?.length===6&&pose.every(v=>Number.isFinite(v)&&Math.abs(v)<100)){
  orbit.position.fromArray(pose);controls.target.fromArray(pose,3);controls.update()
 }
 new T.ImageLoader().load('./clearing.webp',img=>{sky=woodland(img,'clearing',true);schedule()})
}catch(e){console.error(e);error('This 3D gallery needs WebGL. Open the link in Safari or Chrome with graphics acceleration enabled.')}

