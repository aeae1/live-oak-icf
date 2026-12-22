import {families} from './wild.js?v=6'
import {forms,profiles} from './forms.js?v=6'
import {studies,kitchens,garageRoofs,westShades} from './studies.js?v=6'

const $=id=>document.getElementById(id)
const storageKey='live-oak-hearts-v2'
const original=s=>s.options.form==='original'
const stairs=['West','East','Center','Split','Turn','Twin']
const stairOf=s=>({Left:'West',Right:'East'}[s.stair]||s.stair||'West')
const studyById=new Map(studies.map(s=>[s.id,s]))

export function createGallery({start,copy,icon,select,toast}){
 let angle=(['front','upper','sun','roof','main','yard'].includes(new URLSearchParams(location.search).get('angle'))?new URLSearchParams(location.search).get('angle'):'roof'),short=false,started=false,previousFilters
 const favorites=new Set()
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'[]')
  for(const id of saved)if(studyById.has(id))favorites.add(id)
 }catch{}

 const menu=(key,label,entries)=>`<select aria-label="${label}" id="${key}Filter">${entries.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`
 $('filterRow').innerHTML=
  menu('series','Study numbers',[['wild','113–136 · Whole house'],['pond','97–112 · Far Pond'],['sw','73–96 · Southwest'],['new','49–72 + 49B'],['original','01–48 · Original'],['','All '+studies.length]])+
  menu('stair','Staircase',[['','All stairs'],...stairs.map(t=>[t,t])])+
  menu('kitchenette','Kitchenette',[['','All kitchenettes'],...Object.entries(kitchens)])+
  menu('garage','Garage roof',[['','All garage roofs'],...Object.entries(garageRoofs)])+
  menu('family','Layout',[['','All layouts'],...families.map((f,i)=>[String(i),f])])
 const menus=Array.from($('filterRow').children)
 const params=new URLSearchParams(location.search)
 const seriesKey=params.get('series')??(params.get('v')?.startsWith('4')?'sw':params.get('v')==='5'?'pond':'wild')
 if(['wild','pond','sw','new','original',''].includes(seriesKey))menus[0].value=seriesKey
 $('angle').insertAdjacentHTML('beforeend','<button data-angle="sun"><i>'+icon('sun')+'</i>Sun</button>')
 $('cards').insertAdjacentHTML('beforebegin','<p id="sunGuide" hidden>Each bar shows the share of the deck in direct sun, with the sun 45° above the horizon in the direction shown. Only the building and overhead structures cast shade. Select a card to explore the shadows in 3D.</p>')
 $('tally').setAttribute('aria-live','polite')
 $('sendList').title='Copy all favorites across all series'
 $('shortlist').title='Show favorites from all series'
 $('showAll').textContent='Show all '+studies.length

 function heart(id){
  if(favorites.has(id))favorites.delete(id);else favorites.add(id)
  try{localStorage.setItem(storageKey,JSON.stringify([...favorites]))}catch{toast('Copy your favorites before closing this browser.')}
  if(short)fill();else counts()
 }
 function counts(){
  $('favCount').textContent=favorites.size
  $('sendList').disabled=!favorites.size
  select($('shortlist'),short)
  for(const b of document.querySelectorAll('[data-like]')){
   const liked=favorites.has(b.dataset.like)
   select(b,liked)
   b.setAttribute('aria-label',(liked?'Remove favorite #':'Favorite #')+b.dataset.like)
  }
 }
 function sunBar(side,n){
  if(!Number.isFinite(n))return ''
  const pct=Math.round(n)
  return `<span class="sunValue">From ${side}<b>${pct}%</b><span class="sunTrack"><span style="width:${pct}%"></span></span></span>`
 }
 function card(s){
  const {id,area,options:o}=s
  const stair=stairOf(s),width=Number.isFinite(s.width)?s.width+'′ ':''
  const f=forms[o.form]
  const info=s.wild?families[f.family]+' · '+s.gross.toLocaleString('en-US')+' ft² · '+(angle==='main'?s.mainArea.toLocaleString('en-US')+' main':angle==='front'?garageRoofs[o.garageRoof]+' garage':angle==='upper'||angle==='sun'?area+' ft² deck':profiles[o.profile]):s.pond&&angle!=='front'?(angle==='upper'||angle==='sun'
   ?(38-f.east)+'′ wide · '+area.toLocaleString('en-US')+' ft² deck · '+kitchens[o.kitchenette]
   :profiles[o.profile]+' · '+(f.runs[0][1]-f.runs[1][1])+'′ projection · '+width+(stair==='Turn'?'turning':stair.toLowerCase())+' stairs')
   :s.sw&&angle==='front'?garageRoofs[o.garageRoof]+' roof · Garage projects '+(6+o.garageZ)+'′ · 3 bays':[stair&&width+(stair==='Turn'?'turning':stair.toLowerCase())+' stairs',Number.isFinite(area)&&area.toLocaleString('en-US')+' ft² deck',s.sw&&angle!=='upper'?westShades[o.westShade]:kitchens[o.kitchenette]].filter(Boolean).join(' · ')
  const sun=angle==='sun'
  const stats=sun?'<span class="sunStats">'+(s.sw?sunBar('SW',s.swSun):sunBar('east',s.east))+sunBar('west',s.west)+'</span>':''
  return `<article class="card${s.wild?' whole':''}">
   <button class="openStudy" data-id="${id}" aria-label="Open #${id} in 3D${sun?' with sun study':''}" aria-describedby="facts${id}">
    <img loading="lazy" decoding="async" width="840" height="504" src="previews/${sun?'upper':angle}/${id}.webp" alt="">
    <span class="idTag">#${id}</span>
    <span class="cardLabel" id="facts${id}">${stats}<span class="cardFacts">${info}<i>${icon('cube')}</i></span>${s.wild?`<span class="blurb">${f.idea}</span>`:''}</span>
   </button>
   ${s.wild?`<div class="cardNav"><button data-floorplan="${id}" aria-label="Open #${id} main plan"><i>${icon('plan')}</i>Floor plan</button><a href="research.html?v=6&idea=${id}" target="_blank" rel="noopener">Related homes ↗</a></div>`:''}
   <button class="like"  data-like="${id}">${icon('heart')}</button>
  </article>`
 }
 function fill(){
  const [series,stair,kitchen,garage,family]=menus.map(m=>m.value)
  const wild=series==='wild',pond=series==='pond'||wild,sw=series==='sw'||pond
  $('gallery').classList.toggle('wholeSet',wild)
  $('familyFilter').hidden=!wild
  $('angle').querySelector('[data-angle="main"]').hidden=!wild
  $('angle').querySelector('[data-angle="roof"]').textContent=wild?'House':'Roof'
  if(!wild&&angle==='main')angle=pond?'roof':'yard'
  $('angle').querySelector('[data-angle="roof"]').hidden=!pond
  $('angle').querySelector('[data-angle="yard"]').textContent=pond?'Dusk':'Yard'
  if(!pond&&angle==='roof')angle='yard'
  const u=new URL(location.href)
  u.searchParams.set('series',series)
  u.searchParams.set('angle',angle)
  history.replaceState(null,'',u)
  $('garageFilter').hidden=!sw
  $('seriesTitle').textContent=wild?'Whole-house studies':pond?'Far Pond studies':sw?'Southwest terraces':'House studies'
  $('seriesIntro').textContent=wild?'Eight layouts · Southwest balcony · Three north-facing garage bays':pond?'Two sloping roofs · Projecting glass dining room · Southwest terrace':sw?'South and west glass · Northeast garage with three north-facing doors':'North front · South yard · Tap a study to explore in 3D.'
  const pool=short?studies.filter(s=>favorites.has(s.id)):studies
  const match=pool.filter(s=>(!series||series===(s.wild?'wild':s.pond?'pond':s.sw?'sw':original(s)?'original':'new'))&&
    (!wild||family===''||forms[s.id].family===Number(family))&&
    (!sw||!garage||s.options.garageRoof===garage)&&
    (!stair||stairOf(s)===stair)&&(!kitchen||s.options.kitchenette===kitchen))
  $('tally').textContent=match.length+' of '+pool.length+(short?' favorites':' studies')
  $('empty').hidden=!!match.length
  if(!match.length){
   const none=short&&!favorites.size
   $('empty').querySelector('h3').textContent=none?'No favorites yet':'No matches'
   $('empty').querySelector('p').textContent=none?'Tap a heart to save a study.':'Try another stair or kitchenette, or browse all series.'
  }
  for(const b of $('angle').children)select(b,b.dataset.angle===angle)
  $('sunGuide').hidden=angle!=='sun'
  $('cards').innerHTML=match.map(card).join('')
  counts()
 }
 function reset(){fill();$('gallery').scrollTop=0}
 $('filterRow').onchange=e=>{
  if(e.target===menus[0]){
   for(const m of menus.slice(1))m.value=''
   angle=menus[0].value==='wild'?'roof':'yard'
  }
  reset()
 }
 $('showAll').onclick=()=>{short=false;for(const m of menus)m.value='';reset()}
 $('shortlist').onclick=()=>{
  // Reveal *all* saved numbers on entry, then restore the previous filters on exit.
  short=!short
  if(short)previousFilters=menus.map(m=>m.value)
  menus.forEach((m,i)=>m.value=short?'':previousFilters[i])
  reset()
 }
 $('angle').onclick=e=>{
  const next=e.target.closest('[data-angle]')?.dataset.angle
  if(next&&next!==angle){angle=next
   fill()}
 }
 $('cards').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.floorplan)start(studyById.get(b.dataset.floorplan),'plan')
  else if(b.dataset.like)heart(b.dataset.like)
  else start(studyById.get(b.dataset.id),angle)
 }
 $('sendList').onclick=()=>copy('Live Oak House · My favorites\n'+[...favorites].map(id=>'#'+id+'  '+location.origin+location.pathname+'?v=6&idea='+id).join('\n'))
 return {
  open(){if(!started){fill();started=true}else counts()},
  monitor(id){
   const b=$('heartStudy')
   b.dataset.like=id
   b.onclick=()=>heart(id)
   counts()
  }
 }
}
