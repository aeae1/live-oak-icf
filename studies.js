// Stable IDs for lightweight gallery previews and full project links.
export const roofs={shed:'Shed',gable:'Gable',flat:'Flat',butterfly:'Butterfly'}
export const shades={open:'Open deck',arbor:'Lounge pergola',screen:'Timber screen',porch:'Covered wrap'}
export const kitchens={wall:'Wall run',island:'Island',peninsula:'Peninsula'}
export const guards={cable:'Cable',glass:'Glass',picket:'Picket'}
export const studies=Array.from({length:48},(_,i)=>{
 const r=i%4, group=(i>>2)%4, s=(group+r)%4, t=Math.floor(i/16)
 const k=(t+r+group*2)%3, f=(group+t*2)%3
 const options={
  roof:Object.keys(roofs)[r],shade:Object.keys(shades)[s],
  projection:[12,8,10][(t+group+r*2)%3],wrap:[8,10,6][(t*2+r+group)%3],
  deck:[14,18,12,20][(group+t*3+r)%4],
  kitchenette:Object.keys(kitchens)[k],rail:Object.keys(guards)[(r+group*2+t*2)%3],
  wood:(r+group+t)%2?'walnut':'cedar',finish:['warm','sand','mist'][f]
 }
 return {id:String(i+1).padStart(2,'0'),options}
})
export const studyFor=opt=>studies.find(s=>Object.entries(s.options).every(([k,v])=>opt[k]===v))
export function summary({id,options:o}){
 return '#'+id+' · '+roofs[o.roof]+' roof, '+shades[o.shade].toLowerCase()+', '+o.projection+' ft projection, '+o.wrap+' ft wrap, '+o.deck+' ft lounge deck, '+kitchens[o.kitchenette].toLowerCase()+', '+o.rail+' rail, '+o.wood+', '+(o.finish==='warm'?'ivory':o.finish)
}
