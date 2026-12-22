import {studies} from '../studies.js'
import {layout} from '../house.js'
import {build} from '../architecture.js'
import {makeSunCheck} from '../suncheck.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
global.document={createElement:()=>({getContext:()=>({fillRect(){},getImageData(){return {data:new Uint8ClampedArray(512*512*4)}},putImageData(){}})})}
const stats={}
for (const {id,options:opt} of studies){
 const data=layout(opt),scene=build(data,{...opt,furn:false,solar:true},-1),check=makeSunCheck(scene,data)
 const east=check(90,45),west=check(270,45)
 assert.equal(east.total,data.outdoor.deckArea+(data.outdoor.modern?0:35))
 assert.ok(east.percent>0&&west.percent>0)
 stats[id]={area:east.total,...(data.outdoor.wild?{gross:data.outdoor.grossArea,mainArea:data.outdoor.mainArea}:{}),east:east.percent,west:west.percent,...(data.outdoor.sw?{swSun:check(225,45).percent}:{})}
}
fs.writeFileSync(new URL('../stats.js',import.meta.url),'export const stats='+JSON.stringify(stats)+'\n')
console.table(Object.fromEntries(Object.entries(stats).filter(([id])=>id>=49)))
