import {forms,profiles} from './forms.js?v=6'
import {stats} from './stats.js?v=6'
// Stable IDs for lightweight gallery previews and full project links.
export const garageRoofs={shed:'Shed',flat:'Flat',gable:'Gable',hip:'Hip',saw:'Sawtooth'}
export const westShades={open:'Open',arbor:'Pergola',fins:'Vertical fins',brow:'Canopy'}
export const roofs={shed:'Shed',gable:'Gable',flat:'Flat',butterfly:'Butterfly'}
export const shades={open:'Open deck',arbor:'Lounge pergola',screen:'Timber screen',porch:'Covered wrap'}
export const kitchens={wall:'Wall run',island:'Island',peninsula:'Peninsula'}
export const guards={cable:'Cable',glass:'Glass',picket:'Picket'}
const originals=Array.from({length:48},(_,i)=>{
 const r=i%4, group=(i>>2)%4, s=(group+r)%4, t=Math.floor(i/16)
 const k=(t+r+group*2)%3, f=(group+t*2)%3
 const options={form:'original',profile:'',
  roof:Object.keys(roofs)[r],shade:Object.keys(shades)[s],
  projection:[12,8,10][(t+group+r*2)%3],wrap:[8,10,6][(t*2+r+group)%3],
  deck:[14,18,12,20][(group+t*3+r)%4],
  kitchenette:Object.keys(kitchens)[k],rail:Object.keys(guards)[(r+group*2+t*2)%3],
  wood:(r+group+t)%2?'walnut':'cedar',finish:['warm','sand','mist'][f]
 }
 return {id:String(i+1).padStart(2,'0'),options}
})
export const studies=[...Object.values(forms).sort((a,b)=>Number(!!b.wild)-Number(!!a.wild)||Number(!!b.pond)-Number(!!a.pond)||Number(!!b.sw)-Number(!!a.sw)||a.id.localeCompare(b.id,'en',{numeric:true})).map(f=>({
 id:f.id,wild:!!f.wild,pond:!!f.pond,sw:!!f.sw,garageRoof:f.garageRoof,shade:f.shade,stair:f.stair,width:f.heads[0][2],options:{...originals[0].options,form:f.id,profile:f.profile,...(f.pond?{drop:f.drop,lift:f.lift,eave:f.eave}:{}),...(f.sw?{garageZ:f.garageZ,garageRoof:f.garageRoof,westShade:f.shade}:{}),kitchenette:f.kitchenette,rail:f.rail,wood:['50','54','57','60','63','66','69','70','74','77','80','84','86','89','95'].includes(f.id)?'walnut':'cedar',finish:['55','60','64','65','76','81','85','90','93'].includes(f.id)?'sand':'warm'}
})),...originals].map(s=>({...s,...stats[s.id]}))
export const studyFor=opt=>studies.find(s=>Object.entries(s.options).every(([k,v])=>opt[k]===v))
export function summary({id,options:o}){
 if(o.form!=='original')return '#'+id+' · '+profiles[o.profile]+', '+forms[id].stair.toLowerCase()+' stairs, '+kitchens[o.kitchenette].toLowerCase()+', '+o.rail+' rail'
 return '#'+id+' · '+roofs[o.roof]+' roof, '+shades[o.shade].toLowerCase()+', '+o.projection+' ft projection, '+o.wrap+' ft wrap, '+o.deck+' ft lounge deck, '+kitchens[o.kitchenette].toLowerCase()+', '+o.rail+' rail, '+o.wood+', '+(o.finish==='warm'?'ivory':o.finish)
}
