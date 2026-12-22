import {spawn,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {studies as designs} from '../studies.js'
import {houseCamera} from '../viewer.js'
const here=path.dirname(fileURLToPath(import.meta.url)), base=new URL('../',import.meta.url).href
const {layout}=await import(base+'house.js'),{build}=await import(base+'architecture.js'), {geometryForCPU}=await import(base+'tracing/cpu.js')
global.document={createElement:()=>({getContext:()=>({fillRect(){},getImageData(){return {data:new Uint8ClampedArray(512*512*4)}},putImageData(){}})})}
const bin=process.env.SKETCH_BIN||here+'/sketch-bin'
if(!fs.existsSync(bin)||fs.statSync(bin).mtimeMs<fs.statSync(here+'/sketch.cpp').mtimeMs) {
 const g=spawnSync('g++',['-O3','-ffast-math','-march=native',here+'/sketch.cpp','-o',bin,process.env.WEBP_LINK||'-lwebp'],{stdio:'inherit'})
 if(g.status)throw Error('Compile failed')
}
const mode=process.argv[2]==='upper'?'cut':['front','roof','main'].includes(process.argv[2])?process.argv[2]:'rear'
const dir=path.resolve(process.env.PREVIEW_DIR||here+'/../previews',mode==='cut'?'upper':mode==='rear'?'yard':mode)
const series=process.argv[3],only=process.argv[4]?.split(',')
const studies=designs.filter(s=>{
 if(only&&!only.includes(s.id)||mode==='main'&&!s.wild||mode==='roof'&&!s.pond)return false
 if(series==='wild')return s.wild
 if(series==='pond')return s.pond&&!s.wild
 if(series==='sw')return s.sw&&!s.pond
 return series!=='new'||s.options.form!=='original'
}).map(({id,options})=>({id,...options}))
if(!studies.length)throw Error('No studies selected')
const level=mode==='cut'?1:mode==='main'?0:-1
const viewpoint={rear:'Dusk',main:'Dollhouse',cut:'Dollhouse',roof:'House',front:'Front'}[mode]
fs.mkdirSync(dir,{recursive:true})
const tasks=new Set()
for (const m of studies){
 const opt={beds:2,deck:14,wrap:8,projection:12,finish:'warm',roof:'shed',wood:'cedar',furn:true,kitchenette:'wall',...m}
 const data=layout(opt), scene=build(data,opt,level),tris=geometryForCPU(scene)
 if(!tris.every(isFinite))throw Error('Nonfinite triangle')
 const b=data.outdoor.bounds, params=b?[b.x1,b.z1,b.x2,b.z2,data.outdoor.wild?4:data.outdoor.pond?3:data.outdoor.sw?2:data.outdoor.side==="left"?-1:1].map(String):[]
 if(data.outdoor.pond){
  const [east,west]=data.outdoor.volumes
  params.push(...[east.x1,east.x2,east.z1,west.z1].map(String))
 }
 if(data.outdoor.wild){
  const {eye,target,fov}=houseCamera(data,viewpoint,level,5/3,.042,.064)
  params.push(...[...eye,...target,fov].map(String))
 }
 const p=spawn(bin,[path.join(dir,m.id+'.webp'),mode,...params],{stdio:['pipe','inherit','inherit']})
 let task=new Promise((res,rej)=>{p.on('error',rej);p.on('exit',code=>code?rej(Error('render failed '+code)):res())})
 tasks.add(task);task.then(()=>tasks.delete(task))
 p.stdin.end(Buffer.from(tris.buffer))
 if(tasks.size>=4)await Promise.race(tasks)
}
await Promise.all(tasks)
