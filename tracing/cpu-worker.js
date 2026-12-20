import {makeWorld,traceTile} from './cpu-kernel.js?v=2'
let world,view
self.onmessage=({data:d})=>{
 if(d.geometry){world=makeWorld(d.geometry);view=d.view;return}
 let pixels=traceTile(world,view,d.x,d.y,d.w,d.h,d.pass)
 self.postMessage({...d,pixels},[pixels.buffer])
}
