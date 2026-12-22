import {families,cabinProfiles} from './wild.js?v=6'
import {pondProfiles} from './farpond.js?v=6'
import {studies,studyFor,roofs,shades,kitchens,guards,garageRoofs,westShades} from './studies.js?v=6'
import {createGallery} from './gallery.js?v=6'
import {layout} from './house.js?v=6'
import {planView} from './plans.js?v=6'
import {forms,profiles} from './forms.js?v=6'
let viewer,sunlight,loaded,revision=0,signature='',lastOpt,exposure
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
const icons={
 heart:'M12 21 3.8 13C-2 7.4 5.6-.7 12 6c6.4-6.7 14 1.4 8.2 7Z',
 ideas:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 cube:'M12 2 2.8 7v10l9.2 5 9.2-5V7L12 2Zm0 20V12L2.8 7M12 12l9.2-5M7.5 4.5l9.2 5',
 plan:'M3 3h18v18H3z M3 13h6M9 3v6M9 16v5M15 3v10h6',
 photo:'M3 4h18v16H3z M3 16l5-5 5 5 3-3 5 5 M15 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0 -3 0',
 notes:'M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2ZM7 8h10M7 12h6',
 pin:'M19.5 9.5c0 5-7.5 12-7.5 12s-7.5-7-7.5-12a7.5 7.5 0 1 1 15 0ZM9.3 9.5a2.7 2.7 0 1 0 5.4 0 2.7 2.7 0 1 0 -5.4 0',
 json:'M9 3H7q-2 0-2 2v4q0 3-3 3 3 0 3 3v4q0 2 2 2h2M15 3h2q2 0 2 2v4q0 3 3 3-3 0-3 3v4q0 2-2 2h-2',
 adjust:'M3 7h5m5 0h8M3 17h9m5 0h4M8 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M12 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 plus:'M5 12h14m-7-7v14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',
 fit:'M9 4H4v5M15 4h5v5M20 15v5h-5m-6 0H4v-5',
 help:'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0M9 9a3 3 0 1 1 5 2c-1 .9-2 1-2 3m0 3v.1',
 area:'M3 3h18v18H3zM7 7h3M7 7v3m10 7h-3m3 0v-3m0 3L7 7',
 sun:'M7 12a5 5 0 1 0 10 0 5 5 0 0 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5M18.3 18.3l1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5',
 camera:'M2 7h5l2-3h6l2 3h5v13H2zM8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`
all('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let messageTimer
function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(messageTimer);messageTimer=setTimeout(()=>$('toast').hidden=true,3200)}
const defaults={...studies[0].options,sky:true,trees:'clearing',beds:2,finish:'warm',wood:'cedar',sun:219,elevation:45,samples:16,full:false,furn:true,labels:true,dims:true}
let opt={...defaults},data,mode='model',floor=-1,button='Yard',notes=[],model,placing=false,draft,down,touch=matchMedia('(pointer:coarse)').matches
const key='live-oak-icf-v1',legacyCams=['Yard','Front','Deck','Sun','Terrace','Dining','Kitchenette','Lawn','Lounge','Drive','Aerial','Hearth'],cuts=['Dollhouse','Overhead','Reverse']
const cams=['Deck','Front','West','SW corner','West deck','Sun','Drive','Yard','Dining','Kitchenette','Lounge','Terrace','Lawn','Aerial','Hearth']
const pondCams=['Dusk','Lawn','Roof','Dining','Deck','Terrace','Kitchenette','Lounge','Front','West','SW corner','West deck','Sun','Drive','Yard','Aerial','Hearth']
const wildCams=['House','Dusk','Front','Entry','Living','Dining','Lawn','Deck','Roof','Terrace','Kitchenette','Lounge','Drive','West','SW corner','West deck','Sun','Yard','Aerial']
const fitsRoof=(form,profile)=>Object.hasOwn(cabinProfiles,profile)?!!forms[form]?.wild:Object.hasOwn(pondProfiles,profile)===!!forms[form]?.pond
let baseDesign,previewId,browsing=false,modelTried=false
const gallery=createGallery({start:openStudy,icon,toast,copy,select})
const plan=planView($('drawing'),markers)
function status(text,busy=false){
 const b=$('status')
 if(text==='Render unavailable'||text==='Graphics paused')toast(text)
 $('quality').textContent=busy?'Stop · '+text:text.includes('traced')?'Back to 3D':'Render'
 b.title=busy?'Stop rendering · '+text:text.includes('traced')?'Return to 3D preview':'Render this view'
 b.classList.toggle('progress',busy)
}
function sunView(){
 const enabled=mode==='model'&&button==='Sun'&&floor===-1
 $('sunbox').hidden=!enabled
 $('status').hidden=mode!=='model'||enabled
 if(!enabled){model?.sunOverlay(null);return}
 if(!exposure)exposure=sunlight(data,opt)
 const {layer,lit,total,percent}=exposure(opt.sun,opt.elevation)
 model.sunOverlay(layer)
 $('sunpercent').textContent=percent+'% sun'
 $('litarea').textContent=Math.round(lit)+' of '+total+' ft²'
 $('height').textContent=opt.elevation+'° high'
 all('[data-az]').forEach(b=>select(b,+b.dataset.az===opt.sun))
}
all('[data-az]').forEach(b=>b.onclick=()=>{
 opt.sun=+b.dataset.az
 model.lighting(opt.sun,opt.elevation);sunView();store()
 if(!$('panel').hidden&&$('panel').dataset.type==='options')options()
})
function store(){try{localStorage.setItem(key,JSON.stringify({opt:baseDesign||opt,notes}))}catch{toast('Storage unavailable. Copy your project JSON before closing.')}}
function current(){return mode==='model'?model:mode==='plan'?plan:null}
function getView(){
 // JSON and notes remain accessible from a cold gallery, before the first
 // camera has been created. A concept view has no camera to serialize.
 if(!current()||mode==='plan'&&floor<0)return {mode:'photo',floor:-1,camera:null}
 return {mode,floor,camera:current().snapshot()}
}
function snapshot(){return {project:'Live Oak House',version:1,orientation:{front:'north',yard:'south',positiveX:'west',positiveZ:'north'},study:studyFor(opt)?.id||(opt.form==='original'?null:opt.form),options:{...opt},view:getView(),notes}}
function validNumber(n,min,max){return Number.isFinite(n)&&n>=min&&n<=max}
function validateView(p){
 if(!p||!['photo','model','plan'].includes(p.mode)||![-1,0,1].includes(p.floor)||p.mode==='plan'&&p.floor<0)throw Error('Invalid view or floor.')
 const c=p.camera
 if(p.mode==='model'){
  if(!c||![c.position,c.target].every(a=>Array.isArray(a)&&a.length===3&&a.every(x=>validNumber(x,-2000,2000)))||!validNumber(c.fov,15,100)||![...wildCams,...pondCams,...cuts].includes(c.preset))throw Error('Check the 3D camera values.')
 }else if(p.mode==='plan'&&(!c||!validNumber(c.cx,-1000,1000)||!validNumber(c.cz,-1000,1000)||!validNumber(c.zoom,.5,12.1)))throw Error('Check plan position and zoom.')
 return p
}
function validate(p){
 if(p?.version!==1||!p.options||!Array.isArray(p.notes))throw Error('Expected a version 1 project with options and notes.')
 let o={...defaults,form:'original',profile:''};for(let k of Object.keys(o))if(Object.hasOwn(p.options,k))o[k]=p.options[k]
 if(!Object.hasOwn(p.options,'elevation')&&Number.isFinite(p.options.sun))o.sun=(360-o.sun)%360
 if(typeof o.form!=='string'||typeof o.profile!=='string'||(o.form!=='original'&&(!Object.hasOwn(forms,o.form)||!Object.hasOwn(profiles,o.profile)))||!validNumber(o.elevation,5,85))throw Error('Check the design, roof and sun height.')
 if(o.form!=='original'&&!fitsRoof(o.form,o.profile))throw Error('Check the roof for this study.')
 if(forms[o.form]?.pond&&(!validNumber(o.drop,2,6)||!validNumber(o.lift,2,6)||!validNumber(o.eave,2,5)))throw Error('Use 2 to 6 ft roof rises and a 2 to 5 ft lounge overhang.')
 if(forms[o.form]?.wild&&o.garageZ!==0)throw Error('The garage location is tied to the entry in this study.')
 if(forms[o.form]?.sw&&(![0,4,8,12].includes(o.garageZ)||!Object.hasOwn(garageRoofs,o.garageRoof)||!Object.hasOwn(westShades,o.westShade)))throw Error('Check garage projection, roof and west shade.')
 if(![8,10,12].includes(o.projection)||!Number.isInteger(o.wrap)||!validNumber(o.wrap,6,10))throw Error('Use an 8, 10 or 12 ft dining wing and a 6 to 10 ft wrap.')
 for(const [name,values] of Object.entries({roof:roofs,shade:shades,kitchenette:kitchens,rail:guards})){
  if(typeof o[name]!=='string'||!Object.hasOwn(values,o[name]))throw Error('Check '+name+' in options.')
 }
 if(!['near','clearing','far'].includes(o.trees)||typeof o.sky!=='boolean')throw Error('Check the woodland settings.')
 if(![1,2].includes(o.beds)||!Number.isInteger(o.deck)||!validNumber(o.deck,12,20)||!validNumber(o.sun,0,360)||!['sand','warm','mist'].includes(o.finish)||!['cedar','walnut'].includes(o.wood)||![4,16,64].includes(o.samples)||!['full','furn','labels','dims'].every(k=>typeof o[k]==='boolean'))throw Error('Check options. Use 1 or 2 bedrooms and a deck depth from 12 to 20 feet.')
 if(p.notes.length>500)throw Error('Limit the project to 500 notes.')
 let n=p.notes.map(q=>{
  if(typeof q.text!=='string'||q.text.length>4000||typeof q.place!=='string'||q.place.length>120||![q.x,q.y,q.z].every(n=>validNumber(n,-1500,1500)))throw Error('Each note needs text, a place and valid coordinates.')
  return {study:studies.some(s=>s.id===q.study)?q.study:null,text:q.text,place:q.place,x:q.x,y:q.y,z:q.z,view:validateView(q.view)}
 })
 return {options:o,notes:n,view:validateView(p.view)}
}
function syncLink(){
 try{
  const u=new URL(location.href)
  u.searchParams.delete('idea')
  let view=browsing?'Ideas':mode==='plan'?floor?'Plan':'Main':mode==='photo'?'Concept':floor===1?'Upstairs':floor===0?'Downstairs':button
  u.searchParams.set('view',view)
  if(!browsing&&previewId&&studyFor(opt))u.searchParams.set('idea',studyFor(opt).id)
  history.replaceState(null,'',u)
 }catch{}
}
function setBrowsing(on){
 browsing=on
 document.body.classList.toggle('browsing',on)
 $('gallery').hidden=$('gfoot').hidden=!on
 $('stage').hidden=on
 select($('ideas'),on)
}
function browse(){
 revision++;$('loading').hidden=true;close();model?.setActive(false)
 setBrowsing(true)
 all('[data-mode]').forEach(b=>select(b,false))
 gallery.open();syncLink()
}
function openStudy(study,angle='yard',camera){
 if(!study)return
 baseDesign??={...opt}
 previewId=study.id
 opt={...opt,...study.options,furn:true,full:false}
 button=camera||(angle==='main'||angle==='upper'&&study.wild?'Dollhouse':angle==='upper'?'Reverse':angle==='front'?'Front':angle==='sun'?'Sun':angle==='roof'?(study.wild?'House':'Roof'):study.pond?'Dusk':'Deck')
 if(button==='Sun'){opt.sun=forms[opt.form]?.sw?225:90;opt.elevation=45}
 display(angle==='plan'?'plan':'model',angle==='upper'?1:['plan','main'].includes(angle)?0:-1)
}
function endPreview(keep){
 if(!keep)opt=baseDesign
 baseDesign=null;previewId=null
 $('preview').hidden=true
}
$('keepStudy').onclick=()=>{endPreview(true);store();syncLink();toast('Saved as your design on this device')}
$('leaveStudy').onclick=()=>{endPreview(false);display();toast('Previous design restored')}
$('ideas').onclick=$('backIdeas').onclick=browse
function display(m=mode,l=floor,cam=null){
 const ticket=++revision
 const cold=m==='model'&&!modelTried
 setBrowsing(false)
 $('loading').hidden=true
 if(m==='photo'){
  const image=$('photo').querySelector('img')
  if(!image.getAttribute('src'))image.src=image.dataset.src
 }
 if(m==='model'&&!viewer&&!modelTried){
  close()
  const id=studyFor(opt)?.id
  const wild=forms[opt.form]?.wild
  const angle=l===1?'upper':wild&&l===0?'main':button==='Front'?'front':(button==='House'||button==='Roof')&&forms[opt.form]?.pond?'roof':'yard'
  $('poster').hidden=!id||l===0&&!wild
  if(id)$('poster').src='previews/'+angle+'/'+id+'.webp'
  $('loading').hidden=false
  $('pin').disabled=true
  all('[data-mode]').forEach(b=>select(b,b.dataset.mode===m))
  // No WebGL, panoramic textures or tracing code are needed for the gallery
  // and plans. Paint the loading state before the first scene construction.
  loaded??=Promise.all([import('./viewer.js?v=6'),import('./sunview.js?v=6')])
  loaded.then(([v,s])=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(ticket!==revision)return
   viewer=v.viewer;sunlight=s.sunlight
   try{display(m,l,cam)}catch(error){console.warn(error);display('plan',l);toast('Could not start the model. Showing floor plans.')}
  }))).catch(e=>{
   if(ticket!==revision)return
   console.warn(e);loaded=null;display('plan',l);toast('Could not load 3D. Select 3D model to retry.')
  })
  return
 }
 if(m==='model'&&!modelTried){modelTried=true;try{model=viewer($('scene'),markers,status,()=>{$('loading').hidden=true})}catch(e){console.warn(e)}}
 if(m==='model'&&!model){m='plan';cam=null;toast('WebGL is unavailable in this browser. Floor plans and the concept are available.')}
 if(m==='plan'&&l<0)l=0
 $('preview').hidden=!previewId||m==='photo'
 mode=m;floor=l;placing=false;draft=null;close()
 for(let [k,id] of [['model','scene'],['plan','drawing'],['photo','photo']])$(id).hidden=m!==k
 for(let k of ['zoom','bottom','level','options'])$(k).hidden=m==='photo'
 $('status').hidden=m!=='model'
 all('[data-mode]').forEach(b=>select(b,b.dataset.mode===m))
 all('[data-floor]').forEach(b=>{b.hidden=m==='plan'&&b.dataset.floor==='-1';select(b,+b.dataset.floor===l)})
 $('guide').textContent=m==='plan'?(touch?'Pinch to zoom · Tap a room for details':'Scroll to zoom · Drag to pan · Click a room for details'):touch?'Drag to orbit · Pinch to zoom · Two fingers to pan':'Drag to orbit · Scroll to zoom · Right-drag to pan'
 $('pin').disabled=m==='photo';$('pin').title=m==='photo'?'Switch to the model or plan to place a pin':'Pin a suggestion'
 const set=l===-1?(forms[opt.form]?.wild?wildCams:forms[opt.form]?.pond?pondCams:forms[opt.form]?.sw?cams:legacyCams):cuts
 button=cam?.preset||(set.includes(button)?button:set[0])
 $('cameras').innerHTML=m==='model'?set.map(s=>`<button data-cam="${s}">${s}</button>`).join(''):['labels','dims','furn'].map((s,i)=>`<button data-toggle="${s}">${['Room names','Dimensions','Furniture'][i]}</button>`).join('')
 all('[data-cam]').forEach(b=>b.onclick=()=>{button=b.dataset.cam;if(button==='Sun'){opt.sun=forms[opt.form]?.sw?225:90;opt.elevation=45;model.lighting(opt.sun,opt.elevation);store()}model.cameraAt(button);sunView();highlight();syncLink();b.scrollIntoView({block:'nearest',inline:'nearest'})})
 all('[data-toggle]').forEach(b=>b.onclick=()=>{let k=b.dataset.toggle;opt[k]=!opt[k];if(k==='dims'&&opt.dims)opt.labels=true;update()})
 model?.setActive(false);update(true)
 if(m==='model'){
  if(cold)$('loading').hidden=false
  model.setActive(true);model.cameraAt(button)
 }
 if(cam)current()?.restore(cam)
 $('cameras').querySelector('button.active')?.scrollIntoView({block:'nearest',inline:'nearest'})
 syncPins()
}
function select(b,on){b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
function highlight(){all('[data-cam]').forEach(b=>select(b,b.dataset.cam===button));all('[data-toggle]').forEach(b=>select(b,opt[b.dataset.toggle]))}
function update(reset=false){
 data=layout(opt)
 const o=data.outdoor
 $('mainArea').textContent=(o.mainArea||3140).toLocaleString('en-US')
 $('deckarea').textContent=o.deckArea
 $('gross').textContent=o.grossArea.toLocaleString('en-US')+' ft²'
 $('upperArea').textContent=o.upperArea.toLocaleString('en-US')
 if(previewId){
  $('studyNum').textContent='#'+previewId+(studyFor(opt)?.id===previewId?'':' · edited')
  gallery.monitor(previewId)
 }
 $('rev').textContent=studyFor(opt)?'#'+studyFor(opt).id:opt.form!=='original'?'#'+opt.form+' · edited':'Custom'
 if(mode==='model'){
  const key=JSON.stringify([floor,...['form','profile','drop','lift','eave','garageZ','garageRoof','westShade','beds','furn','full','rail','wood','finish','kitchenette','deck','wrap','shade','roof','projection'].map(k=>opt[k])])
  if(key!==signature||lastOpt!==opt){
   model.update(data,opt,floor,button)
   signature=key;lastOpt=opt;exposure=null
  }
 }
 sunView()
 if(mode==='plan')plan.render(data,opt,floor,reset)
 highlight();store();syncLink()
}
function cancel(){placing=false;$('hint').hidden=true;$('stage').classList.remove('placing');select($('pin'),false)}
function close(){cancel();$('panel').hidden=true;draft=null;syncPins()}
function panel(title,html,type=''){
 cancel();$('panel').dataset.type=type;$('ptitle').textContent=title;$('content').innerHTML=html;$('panel').hidden=false;$('panel').scrollTop=0
}
function options(){
 const choose=(k,title,values)=>`<section class="section"><h3>${title}</h3><div class="switch dark">${values.map(([v,t])=>`<button data-key="${k}" data-value="${v}" class="${opt[k]===v?'active':''}">${t}</button>`).join('')}</div></section>`
 const range=(k,title,lo,hi,unit)=>`<section class="section"><div class="row"><strong>${title}</strong><output>${opt[k]}${unit}</output></div><input aria-label="${title}" type="range" data-unit="${unit}" data-range="${k}" min="${lo}" max="${hi}" step="${['drop','lift','eave'].includes(k)?0.5:1}"  value="${opt[k]}"></section>`
 const check=(k,title)=>`<label class="row section"><strong>${title}</strong><input type="checkbox" data-check="${k}" ${opt[k]?'checked':''}></label>`
 const scenery=mode==='model'&&floor<0?check('sky','Woodland backdrop')+(opt.sky?choose('trees','Tree distance',[['near','Near'],['clearing','Set back'],['far','Far']]):''):''
 const modern=data.outdoor.modern
 const settings=mode==='model'?scenery+range('sun','Sun azimuth from north',0,360,'°')+range('elevation','Sun height',5,85,'°')+`<p class="sub">North faces the street. East is 90°, south is 180° and west is 270°. The Sun view compares the upper deck at different angles. It excludes trees, furniture and guards.</p>`+choose('samples','Render quality',[[4,'Quick'],[16,'Fine'],[64,'Highest']])+'<p class="sub">After you press Render, the finished image replaces the preview here. Higher quality takes longer. Move the camera or press Stop to cancel.</p><button class="border full" id="savepic">Save current view</button>':''
 const wild=forms[opt.form]?.wild?forms[opt.form]:null
 const sw=data.outdoor.sw?choose('westShade','West glass shade',Object.entries(westShades))+choose('garageRoof','Garage roof',Object.entries(garageRoofs))+(wild?'':choose('garageZ','Garage projection past front wall',[[0,'6 ft'],[4,'10 ft'],[8,'14 ft'],[12,'18 ft']])):''
 const pond=!!data.outdoor.pond,[din,west]=data.outdoor.volumes||[]
 const slope=pond?range('drop',wild?'Lounge roof rise':'Rise toward west',2,6,' ft')+range('lift','Dining roof rise',2,6,' ft')+range('eave','Lounge overhang',2,5,' ft'):''
 const roof=modern?choose('profile','Upper roof',Object.entries(profiles).filter(([k])=>fitsRoof(opt.form,k)))+slope:choose('roof','Upper roof',Object.entries(roofs))+choose('shade','Deck shade',Object.entries(shades))
 const outdoor=modern?'':choose('projection','Dining wing projection',[[8,'8 ft'],[10,'10 ft'],[12,'12 ft']])+range('wrap','Wraparound width',6,10,' ft')+range('deck','Lounge deck depth',12,20,' ft')
 const info=wild?`<h3>#${wild.id} · ${families[wild.family]}</h3><p>${wild.idea}</p><p class="sub">${wild.cost}</p><p><a class="studyLink" href="research.html?v=6&idea=${wild.id}" target="_blank" rel="noopener">See related houses &amp; plans ↗</a></p>`:pond?`<p class="sub">#${opt.form} · ${west.x2-west.x1}′ lounge frontage · ${din.x2-din.x1}′ dining wing. Dining projects ${west.z1-din.z1}′ toward the yard. Compare Dusk and Lawn from the same spot, or use Roof to see the two slopes.</p>`:modern?`<p class="sub">#${opt.form} · Upper floor set back 8 ft at the north bedrooms. Kitchenette on the ${data.outdoor.side==='right'?'east':'west'} side. Choose another study in Ideas to change the deck and stair layout.</p>`:''
 panel('Design options',info+choose('beds','Upstairs bedrooms',[[1,'One + sitting area'],[2,'Two bedrooms']])+(pond?roof+sw:sw+roof)+choose('rail','Railing',Object.entries(guards))+choose('kitchenette','Kitchenette',Object.entries(kitchens))+outdoor+choose('finish','Exterior plaster',[['warm','Ivory'],['sand','Sand'],['mist','Mist']])+choose('wood','Wood finish',[['cedar','Cedar'],['walnut','Walnut']])+check('furn','Furniture')+(floor>=0&&mode==='model'?check('full','Full-height walls'):'')+`<p class="sub">Deck ${data.outdoor.deckArea} ft²${modern?'':' plus a 35 ft² landing'}. Paved patio ${data.outdoor.terraceArea} ft². Gross house area ${data.outdoor.grossArea.toLocaleString('en-US')} ft².</p>`+settings+`<div class="section"><button class="full border" id="resetOpts">Restore design defaults</button><p class="sub">Your notes stay on this device. Copy JSON to take them with you.</p></div>`,'options')
 all('[data-key]').forEach(b=>b.onclick=()=>{let k=b.dataset.key;opt[k]=['beds','projection','samples','garageZ'].includes(k)?+b.dataset.value:b.dataset.value;if(k==='samples'){model.refresh();store()}else if(k==='trees'){model.backdrop();store()}else update();const scroll=$('panel').scrollTop;options();$('panel').scrollTop=scroll})
 all('[data-range]').forEach(i=>{i.oninput=()=>{let k=i.dataset.range;opt[k]=+i.value;i.previousElementSibling.querySelector('output').textContent=i.value+i.dataset.unit;if(k==='sun'||k==='elevation'){model.lighting(opt.sun,opt.elevation);sunView();store()}};i.onchange=()=>{if(['wrap','deck','drop','lift','eave'].includes(i.dataset.range)){const scroll=$('panel').scrollTop;update();options();$('panel').scrollTop=scroll}}})
 all('[data-check]').forEach(c=>c.onchange=()=>{opt[c.dataset.check]=c.checked;if(c.dataset.check==='sky'){model.backdrop();store()}else update();if(c.dataset.check==='sky'){const top=$('panel').scrollTop;options();$('panel').scrollTop=top}})
 $('resetOpts').onclick=()=>{opt={...defaults,...(studies.find(s=>s.id===(previewId||opt.form))||studies.find(s=>s.id==='01')).options};update();options()}
 if($('savepic'))$('savepic').onclick=model.save
}
function help(){
 panel('Using the studio',`<h3>Explore the house</h3><p>Drag to orbit. Use the wheel or pinch to zoom, and right-drag or use two fingers to pan. The four corners button resets the view. Try Deck for the wrap, SW corner to look out through both glass walls, Lawn for a ground-level view, and Dining to see through the corner windows. Select Render for a detailed image in the same window. Moving the camera ends rendering. Use Design options to change the forest distance. The compass points north toward the front door. The yard faces south.</p><h3>Compare patio ideas</h3><p>Tap a heart to save a favorite. For #113–136, select House for the whole site, Entry for the front door and Living for the main room. Main shows a furnished cutaway in the gallery. Each study also links to its plan and built references. For #97–112, compare the Far Pond roof studies at dusk or from above. Use Design options to tune both roof rises and the lounge overhang. #73–136 have a southwest wrap and a northeast garage with three doors facing north. Switch the garage roof and west window shade in Design options. Garage projection is adjustable in #73–112. Earlier studies #01–72 and #49B keep the side-entry garage. The sun diagram estimates deck coverage for your chosen sun angle. Open a card for a 3D preview, then choose Keep to save or Revert to go back. Pinned notes retain their positions across designs.</p><h3>Review a room</h3><p>Choose a floor for a 3D cutaway or open Floor plans for a drawing. Click a room to see its planning dimensions. The design options change both views.</p><h3>Suggest a change</h3><p>Choose Add pin, tap a spot, and type your change. Open Notes and copy your list into the chat. JSON also includes your saved views and design settings.</p><h3>Area assumptions</h3><p>${(data.outdoor.mainArea||3140).toLocaleString('en-US')} ft² on the main floor and ${data.outdoor.upperArea.toLocaleString('en-US')} ft² upstairs, measured to the outside with the stair opening included. The 936 ft² garage and outdoor spaces are separate. Room dimensions show approximate zones before wall finishes.</p><h3>ICF concept</h3><p>Exterior walls are drawn about 12 inches thick for planning. Window openings, lintels, support under the upper floor, stairs, guards, drainage and foundations need architectural and structural review. This is an early design study.</p>`)
}
function markers(){
 let c=current();if(!c)return
 all('.marker').forEach(b=>{
  const n=+b.dataset.idx===-1?draft:notes[+b.dataset.idx]
  if(!n)return
  const pos=c.project(n);b.hidden=!pos
  if(pos){b.style.left=pos[0]+'px';b.style.top=pos[1]+'px'}
 })
}
function syncPins(){
 $('count').textContent=notes.length;$('pins').innerHTML=''
 if(mode==='photo')return
 function pin(n,i){
  if(n.view.floor!==floor)return
  let b=document.createElement('button');b.className='marker';b.dataset.idx=i;b.title=n.place+' · '+n.text;b.setAttribute('aria-label','Note '+(i+1)+' '+n.place)
  b.innerHTML='<span>'+(i<0?'+':i+1)+'</span>';b.onclick=()=>edit(n,i);$('pins').append(b)
 }
 notes.forEach(pin);if(draft)pin(draft,-1);markers()
}
const floorName=l=>['Exterior','Main floor','Upstairs'][l+1]
function locate(p){
 let l=floor>=0?floor:p.y>=11.45?1:0
 return data.rooms.find(r=>r.l===l&&r.x1<=p.x&&r.x2>=p.x&&r.z1<=p.z&&r.z2>=p.z)
}
function makeNote(p,r){
 let place=r?.name||'House'
 if(floor<0){
  if(p.part==='Garden')place='Landscape'
  else if(p.y>24||p.part==='metal'||(p.x<-21&&p.y>11)||(!data.outdoor.sw&&p.x>39&&p.y>11&&p.z>-6))place='Roof'
  else if(!r)place=p.z>0?'North elevation':'South elevation'
 }
 edit({study:studyFor(opt)?.id||(opt.form==='original'?null:opt.form),place,x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2),view:getView(),text:''},-1)
}
function edit(n,i){
 if(i<0)draft=n
 panel(i<0?'Add a suggestion':'Edit note '+(i+1),`<div class="tag">${floorName(n.view.floor)}</div><h3>${esc(n.place)}</h3><textarea id="comment" maxlength="4000" aria-label="Suggestion" placeholder="What would you change here?">${esc(n.text)}</textarea><div class="row">${i<0?'<button id="dismiss">Cancel</button>':'<button class="danger" id="remove">Delete</button>'}<button id="save" class="action">Save note</button></div><p class="sub">Saved in this browser. Use Copy notes to paste suggestions into the design chat.</p>`)
 syncPins()
 $('comment').focus()
 if(i>=0)$('remove').onclick=()=>{notes.splice(i,1);store();close();toast('Note removed')} 
 else $('dismiss').onclick=close
 $('save').onclick=()=>{let text=$('comment').value.trim();if(!text){$('comment').focus();return}let item={...n,text};if(i<0)notes.push(item);else notes[i]=item;store();close();toast('Note saved')}
 $('comment').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))$('save').click()}
}
function place(){
 if(placing)return cancel()
 close();placing=true;$('stage').classList.add('placing');$('hint').hidden=false;select($('pin'),true)
}
function room(r,p){
 let d=r.desc||'This area is open to revision. Pin a suggestion to change the layout.'
 panel(r.name,`<div class="tag">${floorName(floor)} · Planning dimensions</div><h3>${r.x2-r.x1}′ × ${r.z2-r.z1}′</h3><p>${d}</p><button class="action full" id="forRoom">Pin a suggestion here</button><button class="border full" style="margin-top:10px" id="in3d">See floor in 3D</button><p class="sub">Dimensions are approximate and include walls.</p>`)
 const cam={westDeck:'West deck',westPatio:'West',garage:'Drive',bar:'Kitchenette',corner:'Dining',balcony:'Dining',lounge:'Lounge',deck:'Deck',return:'Deck',passage:'Deck',terrace:'Lawn',great:data.outdoor.wild?'Living':'Hearth'}[r.id]
 if(cam){
  const jump=document.createElement('button');jump.className='full border';jump.style.marginTop='10px';jump.textContent='Open '+cam+' view'
  jump.onclick=()=>{button=cam;display('model',-1)}
  $('in3d').after(jump)
 }
 $('forRoom').onclick=()=>makeNote(p,r);$('in3d').onclick=()=>display('model',floor)
}
function pointer(e){let q=$('stage').getBoundingClientRect();return [e.clientX-q.left,e.clientY-q.top]}
for(let el of [$('drawing'),$('scene')]){
 el.addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?pointer(e):null})
 el.addEventListener('pointermove',e=>{if(down&&Math.hypot(pointer(e)[0]-down[0],pointer(e)[1]-down[1])>6)down=null})
 el.addEventListener('pointerup',e=>{
  if(!down||!e.isPrimary||mode==='photo')return;down=null
  if(!placing&&mode!=='plan')return
  let p=current().pick(...pointer(e));if(!p){toast('Tap the house or landscape to place a pin.');return}
  let r=locate(p);if(placing)makeNote(p,r);else if(r)room(r,p)
 })
}
async function copy(text,control){
 try{await navigator.clipboard.writeText(text);toast('Copied. Paste it into the chat.')}catch{
  let t=control||document.createElement('textarea')
  if(!control){(browsing?$('gallery'):$('content')).prepend(t);t.value=text}
  t.focus();t.select();if(document.execCommand('copy')){toast('Copied');if(!control)t.remove()}else toast('Text selected. Use Copy on your device.')
 }
}
function list(){
 panel('Design notes',`<p>${notes.length?'Copy your list into the chat for revisions. Notes are stored only in this browser.':'Select Add pin, then tap a spot on the model or floor plan. Your suggestions will appear here.'}</p>${notes.length?'<button class="full action" id="copyNotes">Copy notes for chat</button>':''}<button class="full border" id="openJSON" style="margin-top:10px">Project JSON</button>`+notes.map((n,i)=>`<div class="note"><div class="place"><span class="badge">${i+1}</span>${esc(n.place)}</div><div class="sub">${n.study?'#'+n.study+' · ':''}${floorName(n.view.floor)} · ${n.view.mode==='plan'?'Plan':'3D model'}</div><p>${esc(n.text)}</p><div class="row"><button data-show="${i}" class="border mini">Go to pin</button><button data-edit="${i}" class="mini">Edit</button></div></div>`).join(''))
 if(notes.length)$('copyNotes').onclick=()=>copy(`Live Oak House / rev 06 · ${studyFor(opt)?'Study #'+studyFor(opt).id:opt.form!=='original'?'Edited #'+opt.form:'Custom'} · ${data.outdoor.modern?profiles[opt.profile]:opt.roof} roof, ${data.outdoor.pond?`${opt.drop} ft lounge rise, ${opt.lift} ft dining rise, ${opt.eave} ft eave, `:''}${opt.kitchenette} kitchenette, ${opt.beds} upper bedroom(s), ${data.outdoor.deckArea} ft² deck, ${opt.finish} plaster, ${opt.wood}. ${data.outdoor.sw?`NE garage facing north, ${opt.garageRoof} roof${data.outdoor.wild?'':', '+(opt.garageZ+6)+' ft forward'}. West glass shade ${westShades[opt.westShade]}. `:''}Coordinates in feet (x, height, z), +z north toward street, +x west.\n`+notes.map((n,i)=>`${i+1}. ${n.study?'#'+n.study+' · ':''}${floorName(n.view.floor)} / ${n.place} (${n.x}, ${n.y}, ${n.z}) · ${n.text}`).join('\n'))
 $('openJSON').onclick=jsonPanel
 all('[data-show]').forEach(b=>b.onclick=()=>{let v=notes[b.dataset.show].view;display(v.mode,v.floor,v.camera);toast('Pin '+(+b.dataset.show+1))})
 all('[data-edit]').forEach(b=>b.onclick=()=>edit(notes[b.dataset.edit],+b.dataset.edit))
}
let undo
function jsonPanel(){
 panel('Project JSON',`<p>Copy your settings, current view and pinned notes together. Paste a project below to restore it.</p><textarea id="jsonbody" aria-label="Project JSON" spellcheck="false" autocorrect="off" autocapitalize="off"></textarea><div class="row"><button id="copy" class="action">Copy JSON</button><button id="apply" class="border">Apply JSON</button></div><p class="sub" id="result" role="status">Applying replaces local options and notes. You can undo the last import.</p><div class="row section"><button id="refreshJson">Reload current</button><button id="undo" ${undo?'':'disabled'}>Undo import</button></div>`)
 const t=$('jsonbody');t.value=JSON.stringify(snapshot(),(k,v)=>typeof v==='number'?+v.toFixed(5):v,2)
 $('refreshJson').onclick=jsonPanel;$('copy').onclick=()=>copy(t.value,t)
 function apply(p){let a=validate(p);endPreview(true);opt=a.options;notes=a.notes;display(a.view.mode,a.view.floor,a.view.camera)}
 $('apply').onclick=()=>{try{let before=snapshot();apply(JSON.parse(t.value));undo=before;toast('Project restored')}catch(e){$('result').style.color='#9a361e';$('result').textContent=e.message}}
 $('undo').onclick=()=>{apply(undo);undo=null;toast('Import undone')}
}
$('pin').onclick=place;$('notes').onclick=list;$('json').onclick=jsonPanel;$('options').onclick=()=>options();$('status').onclick=()=>model?.renderNow()
$('close').onclick=close;$('help').onclick=help;$('plus').onclick=()=>current()?.zoom(1.23);$('minus').onclick=()=>current()?.zoom(1/1.23);$('fit').onclick=()=>mode==='plan'?plan.fit():model.cameraAt(button)
all('[data-floor]').forEach(b=>b.onclick=()=>display(mode,+b.dataset.floor))
all('[data-mode]').forEach(b=>b.onclick=()=>display(b.dataset.mode))
all('[data-cancel]').forEach(b=>b.onclick=cancel)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(browsing)display();else close()}})
window.addEventListener('resize',()=>{if(browsing)return;if(mode==='model')model?.resize();else if(mode==='plan')plan.fit()})
try{const item=JSON.parse(localStorage.getItem(key));if(item){const a=validate({options:item.opt,version:1,notes:item.notes,view:{mode:'photo',floor:-1}});opt=a.options;notes=a.notes}}catch{}
const query=new URLSearchParams(location.search),requested=query.get('view'),study=studies.find(s=>s.id===query.get('idea'))
if([...pondCams,...wildCams].includes(requested))button=requested
else if(forms[opt.form]?.wild)button='House'
else if(forms[opt.form]?.pond)button='Dusk'
try{
 if(requested==='Ideas')browse()
 else {
  if(study){baseDesign={...opt};previewId=study.id;opt={...opt,...study.options,furn:true,full:false}}
  if(['Plan','Main'].includes(requested))display('plan',requested==='Plan'?1:0)
  else if(['Upstairs','Downstairs'].includes(requested)){button=study&&!study.wild?'Reverse':'Dollhouse';display('model',requested==='Upstairs'?1:0)}
  else if(requested==='Concept')display('photo',-1)
  else{if(study&&![...pondCams,...wildCams].includes(requested))button=study.wild?'House':study.pond?'Dusk':'Deck';if(button==='Sun'){opt.sun=forms[opt.form]?.sw?225:90;opt.elevation=45}display()}
 }
}catch(e){console.error(e);display('plan',0);toast('The 3D view could not start. Showing floor plans.')}
