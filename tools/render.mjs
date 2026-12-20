import {spawn,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {studies as designs} from '../studies.js'
const here=path.dirname(fileURLToPath(import.meta.url)), base=new URL('../',import.meta.url).href
const {layout}=await import(base+'house.js'),{build}=await import(base+'architecture.js'), {geometryForCPU}=await import(base+'tracing/cpu.js')
global.document={createElement:()=>({getContext:()=>({fillRect(){},getImageData(){return {data:new Uint8ClampedArray(512*512*4)}},putImageData(){}})})}
if(!fs.existsSync(here+'/sketch-bin')||fs.statSync(here+'/sketch-bin').mtimeMs<fs.statSync(here+'/sketch.cpp').mtimeMs) {
 const g=spawnSync('g++',['-O3','-ffast-math','-march=native',here+'/sketch.cpp','-o',here+'/sketch-bin',process.env.WEBP_LINK||'-lwebp'],{stdio:'inherit'})
 if(g.status)throw Error('Compile failed')
}
const mode=process.argv[2]==='upper'?'cut':'rear'
const dir=path.resolve(here,'../previews',mode==='cut'?'upper':'yard')
const studies=designs.map(({id,options})=>({id,...options}))
fs.mkdirSync(dir,{recursive:true})
const tasks=new Set()
for (const m of studies){
 const opt={beds:2,deck:14,wrap:8,projection:12,finish:'warm',roof:'shed',wood:'cedar',furn:true,kitchenette:'wall',...m}
 const scene=build(layout(opt),opt,mode==='cut'?1:-1),tris=geometryForCPU(scene)
 if(!tris.every(isFinite))throw Error('Nonfinite triangle')
 const p=spawn(here+'/sketch-bin',[path.join(dir,m.id+'.webp'),mode],{stdio:['pipe','inherit','inherit']})
 let task=new Promise((res,rej)=>{p.on('error',rej);p.on('exit',code=>code?rej(Error('render failed '+code)):res())})
 tasks.add(task);task.then(()=>tasks.delete(task))
 p.stdin.end(Buffer.from(tris.buffer))
 if(tasks.size>=4)await Promise.race(tasks)
}
await Promise.all(tasks)
