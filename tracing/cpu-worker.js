import {makeWorld,traceTile,denoise} from './cpu-kernel.js?v=3'
let world,view
self.onmessage=({data:d})=>{
 if(d.geometry){world=makeWorld(d.geometry);view=d.view;return}
 if(d.rgba){
  const rgba=denoise(d.rgba,d.guide,view.width,view.height,d.pass)
  self.postMessage({rgba},[rgba.buffer])
  return
 }
 const guide=d.pass===0?new Uint32Array(d.w*d.h):null
 const pixels=traceTile(world,view,d.x,d.y,d.w,d.h,d.pass,guide)
 self.postMessage({...d,pixels,guide},guide?[pixels.buffer,guide.buffer]:[pixels.buffer])
}
