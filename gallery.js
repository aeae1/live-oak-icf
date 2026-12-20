import {studies,roofs,kitchens,shades,summary} from './studies.js?v=2'
const $=id=>document.getElementById(id)
const storageKey='live-oak-hearts-v2'
const choices={roof:['All roofs',roofs],shade:['All shade types',shades],kitchenette:['All kitchenettes',kitchens]}
export function createGallery({start,copy,icon,select,toast}){
 let angle='yard',short=false,started=false
 const favorites=new Set()
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'[]')
  for(const id of saved)if(studies.some(s=>s.id===id))favorites.add(id)
 }catch{}
 const tag=id=>'Study '+id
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
   b.setAttribute('aria-label',(liked?'Remove favorite ':'Favorite ')+tag(b.dataset.like))
  }
 }
 function fill(){
  const match=studies.filter(s=>(!short||favorites.has(s.id))&&Object.keys(choices).every(k=>!$(k+'Filter').value||s.options[k]===$(k+'Filter').value))
  $('tally').textContent=match.length+' of 48 studies'
  $('empty').hidden=match.length>0
  $('cards').innerHTML=match.map(({id,options:o})=>`<article class="card">
    <button class="openStudy" data-id="${id}" aria-label="Open ${tag(id)} in 3D">
      <img loading="lazy" decoding="async" width="840" height="504" src="previews/${angle}/${id}.webp" alt="${roofs[o.roof]} roof with ${shades[o.shade].toLowerCase()}">
      <span class="cardLabel"><strong>${roofs[o.roof]} · ${shades[o.shade]}</strong>
       <span>${o.wrap}′ wrap · ${o.projection}′ wing · ${kitchens[o.kitchenette]}</span>
      </span>
      <span class="idTag">${id}</span><span class="openIcon">${icon('cube')}</span>
    </button>
    <button class="like" data-like="${id}">${icon('heart')}</button>
   </article>`).join('')
  counts()
 }
 $('filterRow').innerHTML=Object.entries(choices).map(([k,[name,dict]])=>`<select aria-label="${name}" id="${k}Filter"><option value="">${name}</option>${Object.entries(dict).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`).join('')
 function reset(){fill();$('gallery').scrollTop=0}
 $('filterRow').onchange=reset
 $('showAll').onclick=()=>{short=false;for(const k of Object.keys(choices))$(k+'Filter').value='';reset()}
 $('shortlist').onclick=()=>{short=!short;reset()}
 $('angle').onclick=e=>{
  if(!e.target.dataset.angle)return
  angle=e.target.dataset.angle
  for(const b of $('angle').children)select(b,b.dataset.angle===angle)
  fill()
 }
 $('cards').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.like)heart(b.dataset.like)
  else start(studies.find(s=>s.id===b.dataset.id),angle)
 }
 $('sendList').onclick=()=>copy('Live Oak House · My favorites\n'+[...favorites].map(id=>summary(studies.find(s=>s.id===id))+'\n'+location.origin+location.pathname+'?v=2&idea='+id).join('\n'))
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
