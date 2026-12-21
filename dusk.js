import * as T from './vendor/three.module.min.js'

// A scene has one set of light fixtures, even when moving between designs.
// Keep the original panorama owned by the viewer. Reuse its evening version
// until the tree distance or source image changes.
const states=new WeakMap()

function twilight(source){
 const img=source.image,c=document.createElement('canvas')
 c.width=Math.min(img.width,2048)
 c.height=Math.round(c.width*img.height/img.width)
 const g=c.getContext('2d')
 g.drawImage(img,0,0,c.width,c.height)
 const tint=g.createLinearGradient(0,0,0,c.height)
 tint.addColorStop(0,'#2c3b6c')
 tint.addColorStop(.35,'#617eba')
 tint.addColorStop(.45,'#a8bee0')
 tint.addColorStop(.49,'#8d9abe')
 tint.addColorStop(.53,'#464e64')
 tint.addColorStop(1,'#333d57')
 g.globalCompositeOperation='multiply'
 g.fillStyle=tint
 g.fillRect(0,0,c.width,c.height)
 g.globalCompositeOperation='screen'
 g.fillStyle='#0d1628'
 g.fillRect(0,0,c.width,c.height)
 const map=new T.CanvasTexture(c)
 map.colorSpace=source.colorSpace;map.mapping=source.mapping;map.wrapS=source.wrapS
 return map
}

function fixtures({volumes:[east,west]}){
 const dining=(east.x1+east.x2)/2,lounge=(west.x1+west.x2)/2
 // x, height, z, luminous intensity, reach in model feet. Each light is
 // inside a room, or just below the covered terrace on the ground floor.
 return [
  [dining,18.2,east.z1+6.6,145,17],
  [dining,17.9,-9.1,94,14],
  [lounge-7,17.8,west.z1+5.7,129,16],
  [31.6,18.4,west.z1+6.2,163,18],
  [30.5,17.4,6.1,68,12],
  [dining,7.7,(east.z1-20)/2,84,13],
  [19,8.1,-21.1,72,13],
  [31.9,7.5,-16.1,93,14]
 ]
}

export function duskLighting(scene,sun,ambient,lawn,outdoor,enabled){
 let state=states.get(scene)
 if(!enabled){
  if(!state?.enabled)return
  state.enabled=false
  scene.remove(state.group)
  delete scene.userData.duskLights
  sun.color.copy(state.direct);sun.intensity=state.strength
  ambient.color.copy(state.hemisphere);ambient.groundColor.copy(state.ground)
  ambient.intensity=state.fill
  lawn.material.color.copy(state.lawn)
  if(scene.background===state.night)scene.background=state.source
  return
 }
 if(!state){
  state={group:new T.Group(),direct:sun.color.clone(),strength:sun.intensity,
   hemisphere:ambient.color.clone(),ground:ambient.groundColor.clone(),
   fill:ambient.intensity,lawn:lawn.material.color.clone(),paper:new T.Color(0x8197bc)}
  states.set(scene,state)
 }
 if(!state.enabled){
  state.enabled=true
  scene.add(state.group)
  sun.color.set(0xacc9ff);sun.intensity=.45
  ambient.color.set(0xa3c5ff);ambient.groundColor.set(0x8790a9);ambient.intensity=.69
  lawn.material.color.set(0x819072)
 }
 if(state.outdoor!==outdoor||!scene.userData.duskLights){
  state.outdoor=outdoor
  const lights=scene.userData.duskLights=fixtures(outdoor)
  lights.forEach(([x,y,z,power,reach],i)=>{
   let light=state.group.children[i]
   if(!light){
    light=new T.PointLight(0xffb264,0,0,2)
    state.group.add(light)
   }
   light.position.set(x,y,z);light.intensity=power;light.distance=reach
  })
 }
 if(scene.background!==state.night){
  if(scene.background!==state.source){
   if(state.night?.isTexture)state.night.dispose()
   state.source=scene.background
   state.night=state.source?.isTexture?twilight(state.source):state.paper
  }
  scene.background=state.night
 }
}
