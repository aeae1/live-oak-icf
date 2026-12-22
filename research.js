'use strict'

const $ = id => document.getElementById(id)
const icons = {
  back:'M20 12H4m7-7-7 7 7 7',
  up:'M12 20V4m-7 7 7-7 7 7',
  down:'M12 4v16m-7-7 7 7 7-7',
  external:'M6 18 18 6M7 6h11v11',
  bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  copy:'M9 8h11v13H9ZM5 16H3V3h11v2',
  Court:'M2 3h20v18H2zM7 8h10v8H7zM5 3v5h2m10 8h2v5',
  Section:'M2 21h20M3 17V9l18-6v14h-4M8 21v-3h3v-3h3v-3h3M3 12h5',
  Arrival:'M3 19V4h18v15h-6M3 19h6M12 22v-9m-3 3 3-3 3 3M3 8h5v6H3m18-6h-5v6h5',
  Link:'M2 3h6v16H2zM16 5h6v16h-6zM8 10h8M8 14h8',
  Edge:'M3 3h13v11H3zM3 17h16V3m3 0v17H3m4-6v6m7-6v6m2-11h6',
  Cabin:'M2 11 12 3l10 8M5 9v12h14V9M9 21v-8h6v8m1-15V3h2v5'
}
const svg = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[key]}"/></svg>`
const topics = {
  Court:'Courtyards', Link:'Connections', Section:'Height & light',
  Edge:'Outdoor edges', Arrival:'Entrances', Cabin:'Cabin details'
}
const text = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const study = (id,view='House') => `./?v=6&idea=${id}&view=${view}`
const ext = raw => {
  const url = new URL(raw)
  if(!['https:','http:'].includes(url.protocol))throw Error('Invalid project URL')
  return `href="${text(url.href)}" target="_blank" rel="noopener noreferrer"`
}
const saveKey = 'live-oak-reference-shortlist-v1'
let entries=[], tag='', onlySaved=false, matches=[], layouts={}, previousFilters
const saved = new Set()
const labels = (n,one,plural=one+'s')=>n+' '+(n===1?one:plural)

function article(d,i){
  const numbers = d.ids.map(id=>`<a href="${study(id)}" aria-label="Open study #${id} in 3D">#${id}</a>`).join('')
  const project=ext(d.url)
  const plan=d.plan ? `<a ${ext(d.planUrl||d.url)} title="${d.planUrl?'Open published floor plan':'Find the floor plan in the project gallery'}">Floor plan <i>${svg('external')}</i></a>` : ''
  return `<article>
    <div class="cardTop">
      <span class="topic"><i>${svg(d.tag)}</i>${text(topics[d.tag])}</span>
      <button class="bookmark" data-index="${i}" aria-label="Save ${text(d.name)}" aria-pressed="false"><i>${svg('bookmark')}</i></button>
    </div>
    <h3><a ${project}>${text(d.name)}</a></h3>
    <p class="byline"><strong>${text(d.architect)}</strong><span>${text(d.location)}</span></p>
    <p class="move">${text(d.move)}</p>
    <p class="adapt"><b>Try at Live Oak</b>${text(d.apply)}</p>
    <div class="refs">
      <div class="sources">
        <a ${project}>Project <i>${svg('external')}</i></a>
        ${plan}
      </div>
      ${numbers?`<div class="related"><span>Our ${d.ids.length===1?'study':'studies'}</span>${numbers}</div>`:''}
    </div>
  </article>`
}

function changeHero(){
  const selected=$('idea').value
  const id=Number(selected||113)
  $('title').innerHTML=selected?`Ideas behind <br><em>study #${id}</em>`:'A house among <br>the <em>oaks</em>'
  $('brief').textContent=selected
    ?'Compare the built houses below with our sketch. Follow the floor plans to see how each architect placed the rooms, then try the idea in the 3D model.'
    :'The balcony wraps southwest. The garage faces north. How could the rest of the house bring the woods closer, even across a wide clearing?'
  if(layouts[id]){
    const {title,idea,cost}=layouts[id]
    if(selected){
      $('title').innerHTML=`${text(title)} <br><em>study #${id}</em>`
      $('brief').textContent=idea+' '+cost
    }
    for(const option of $('idea').options){
      const data=layouts[option.value]
      if(data)option.textContent='#'+option.value+' · '+data.title
    }
  }
  $('design').textContent='Our study #'+id
  $('model').src='previews/roof/'+id+'.webp'
  $('model').alt='Roof study for Live Oak House '+id
  $('illustration').href=$('house').href=study(id)
  $('main').href=study(id,'Main')
  $('upper').href=study(id,'Plan')
  const n=selected?entries.filter(d=>d.ids.includes(id)).length:entries.length
  $('jumpText').textContent='Explore '+labels(n,'reference')
}

function render(){
  const terms=clean($('q').value).split(/\s+/).filter(Boolean)
  const group=$('group').value, idea=Number($('idea').value), plans=$('plans').checked
  matches=[]
  entries.forEach((d,i)=>{
    const on=saved.has(d.url)
    const show=(!onlySaved||on)&&(!group||d.group===group)&&(!idea||d.ids.includes(idea))&&
      (!plans||d.plan)&&(!tag||tag===d.tag)&&terms.every(q=>d.search.includes(q))
    const card=$('grid').children[i]
    card.hidden=!show
    card.querySelector('button').setAttribute('aria-pressed',String(on))
    if(show)matches.push(d)
  })
  for(const btn of $('topics').children)btn.setAttribute('aria-pressed',String(btn.dataset.tag===tag))
  $('saved').setAttribute('aria-pressed',String(onlySaved))
  $('numSaved').textContent=saved.size
  $('result').textContent=labels(matches.length,onlySaved?'saved house':'house')+' · '+
    matches.filter(d=>d.plan).length+' with plans'+(idea?' · #'+idea:'')
  $('hint').hidden=matches.length>0
  $('hint').textContent=onlySaved&&!saved.size?'Tap the bookmark on a house to save it in this browser.':'No houses match. Try a different topic or clear the filters.'
  $('copy').hidden=!onlySaved||!matches.length
  $('reset').hidden=!onlySaved&&!terms.length&&!group&&!idea&&!plans&&!tag
  // A copied address reopens the same research filters. Saved projects stay on the device.
  const url=new URL(location.href)
  for(const [k,v] of Object.entries({idea,group,tag,q:$('q').value.trim(),plans:plans?1:0})){
    if(v)url.searchParams.set(k,v)
    else url.searchParams.delete(k)
  }
  if(url.href!==location.href)history.replaceState(null,'',url)
}

function reset(showSaved=false){
  $('q').value=$('group').value=$('idea').value=tag=''
  $('plans').checked=false
  onlySaved=showSaved
  changeHero()
  render()
}
function noteText(){
  return 'Live Oak House · Saved references\n\n'+matches.map(d=>
    d.name+' / '+d.architect+'\n'+d.apply+'\n'+d.url+'\n'+d.ids.map(id=>'#'+id).join(', ')
  ).join('\n\n')
}
async function copyNotes(){
  try{
    await navigator.clipboard.writeText(noteText())
    $('result').textContent='Copied '+labels(matches.length,'reference')+' for chat'
  }catch{
    $('notes').value=noteText()
    $('manual').showModal()
    $('notes').select()
  }
}

async function init(){
  for(const i of document.querySelectorAll('[data-icon]'))i.innerHTML=svg(i.dataset.icon)
  const response=await fetch('research.json?v=6')
  if(!response.ok)throw Error('Could not load the project index')
  const data=await response.json()
  entries=data.map(d=>{
    const ids=d.ids.map(Number).filter(Number.isInteger)
    const search=clean([d.name,d.architect,d.location,d.group,d.move,d.apply,d.tag,topics[d.tag],...ids.map(id=>'#'+id)].join(' '))
    return {...d,ids,search}
  })
  try{
    const stored=JSON.parse(localStorage.getItem(saveKey)||'[]')
    for(const d of entries)if(stored.includes(d.url))saved.add(d.url)
  }catch{}
  $('topics').innerHTML=Object.entries({'':'All topics',...topics}).map(([key,name])=>`<button data-tag="${key}">${name}</button>`).join('')
  const ids=[...new Set(entries.flatMap(d=>d.ids))].sort((a,b)=>a-b)
  for(const id of ids)$('idea').add(new Option('Study #'+id,String(id)))
  const params=new URLSearchParams(location.search)
  for(const key of ['idea','group']){
    const v=params.get(key)
    if(Array.from($(key).options).some(o=>o.value===v))$(key).value=v
  }
  $('q').value=params.get('q')||''
  $('plans').checked=params.get('plans')==='1'
  if(Object.hasOwn(topics,params.get('tag')))tag=params.get('tag')
  $('grid').innerHTML=entries.map(article).join('')
  $('topics').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    tag=btn.dataset.tag
    render()
  }
  $('grid').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const {url}=entries[btn.dataset.index]
    if(saved.has(url))saved.delete(url)
    else saved.add(url)
    render()
    try{localStorage.setItem(saveKey,JSON.stringify([...saved]))}
    catch{$('result').textContent='Saved for this visit only'}
  }
  $('saved').onclick=()=>{
    if(!onlySaved){
      previousFilters=[$('q').value,$('group').value,$('idea').value,$('plans').checked,tag]
      reset(true)
    }else{
      onlySaved=false
      ;[$('q').value,$('group').value,$('idea').value,$('plans').checked,tag]=previousFilters
      changeHero()
      render()
    }
  }
  $('copy').onclick=copyNotes
  $('reset').onclick=()=>reset()
  $('q').oninput=render
  $('group').onchange=$('plans').onchange=render
  $('idea').onchange=()=>{changeHero();render()}
  const floating=()=>{$('float').hidden=scrollY<$('grid').offsetTop+100}
  window.addEventListener('scroll',floating,{passive:true})
  changeHero()
  render()
  floating()
  // Load only the plan descriptions, without starting the 3D viewer.
  try{
    const {families,wildForms}=await import('./wild.js?v=6')
    for(const layout of Object.values(wildForms))layouts[layout.id]={...layout,title:families[layout.family]}
    for(const btn of document.querySelectorAll('.related a')){
      const id=btn.textContent.slice(1)
      if(layouts[id])btn.title=layouts[id].title+' · '+layouts[id].idea
    }
    changeHero()
  }catch{} // Keep the source index usable independently of model files.
}
init().catch(e=>{
  console.warn(e)
  $('result').textContent='Could not load the references. Reload the page to try again.'
})
