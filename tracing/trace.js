// Progressive architectural rendering. The scene handed back to the interactive
// renderer keeps its geometry, lights, materials and environment untouched.
import { WebGLPathTracer, FullScreenQuad } from './integrator.js';

function daylight(T,sun) {
  const w=256,h=128, pixels=new Float32Array(w*h*4);
  const azimuth=sun || new T.Vector3(.55,.68,-.5).normalize();
  for(let j=0;j<h;j++) {
    const latitude=((j+.5)/h-.5)*Math.PI, y=Math.sin(latitude), c=Math.cos(latitude);
    const horizon=Math.exp(-Math.abs(y)*5.1);
    for(let i=0;i<w;i++) {
      const a=((i+.5)/w-.5)*Math.PI*2;
      const alignment=Math.max(0,Math.cos(a)*c*azimuth.x+y*azimuth.y+Math.sin(a)*c*azimuth.z);
      const haze=.32*alignment**6+1.7*alignment**90;
      const k=(j*w+i)*4;
      if(y>0){
        pixels[k]=.34+.42*horizon+1.09*haze;
        pixels[k+1]=.445+.36*horizon+.88*haze;
        pixels[k+2]=.66+.215*horizon+.62*haze;
      } else {
        pixels[k]=.185+.22*horizon;
        pixels[k+1]=.178+.205*horizon;
        pixels[k+2]=.14+.18*horizon;
      }
      pixels[k+3]=1;
    }
  }
  const map=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
  map.mapping=T.EquirectangularReflectionMapping;
  map.wrapS=T.RepeatWrapping;
  map.minFilter=map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

// Clamp isolated bright paths and progressively reduce the spatial filter
// as the Monte Carlo average converges. Never blur input back into the sum.
function displayPass(T){
  return new FullScreenQuad(new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,
    premultipliedAlpha:false,blending:T.NormalBlending,
    uniforms:{image:{value:null},samples:{value:0},mixAmount:{value:0},paper:{value:new T.Color()},paperMode:{value:false}},
    vertexShader:`varying vec2 texCoord;
      void main(){texCoord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 texCoord;
      uniform sampler2D image;
      uniform float samples, mixAmount;
      uniform vec3 paper;
      uniform bool paperMode;
      vec3 readRadiance(ivec2 q,ivec2 hi) {
         return clamp(texelFetch(image,clamp(q,ivec2(0),hi),0).rgb,vec3(0.),vec3(20.));
      }
      void main(){
        ivec2 sizePx=textureSize(image,0), hi=sizePx-ivec2(1);
        vec2 p=texCoord*vec2(sizePx)-.5;
        ivec2 i=ivec2(floor(p));
        vec2 a=fract(p);
        vec3 base=mix(mix(readRadiance(i,hi),readRadiance(i+ivec2(1,0),hi),a.x),
                      mix(readRadiance(i+ivec2(0,1),hi),readRadiance(i+ivec2(1),hi),a.x),a.y);
        vec3 ref=sqrt(base);
        float spread=.010+.40/(samples+2.);
        vec3 acc=vec3(0.);
        float weights=0.;
        for(int y=-1;y<=1;y++){
          for(int x=-1;x<=1;x++){
            ivec2 q=ivec2(floor(p+.5))+ivec2(x,y);
            vec3 v=sqrt(readRadiance(q,hi));
            vec3 e=v-ref;
            vec2 offset=vec2(q)-p;
            float k=exp(-.62*dot(offset,offset)-dot(e,e)/spread);
            acc+=k*v;
            weights+=k;
          }
        }
        vec3 filtered=acc/max(weights,1.e-6);
        float gain=.9/(1.+samples*.021);
        vec3 result=mix(base,filtered*filtered,gain);
        #ifdef TONE_MAPPING
          if(!paperMode || distance(base,paper)>.001)result=toneMapping(result);
        #endif
        gl_FragColor=linearToOutputTexel(vec4(result,mixAmount));
      }`
  }));
}

// Use a compact copy of the visible scene. Reuse the original attribute buffers,
// standardize the vertex colors to RGBA, and isolate texture transform updates.
function traceScene(T,source,camera,owned) {
  source.updateMatrixWorld(true);
  const dst=new T.Scene(), materials=new Map(), textures=new Map();
  dst.background=source.background?.isColor?source.background.clone():source.background;
  dst.backgroundIntensity=source.backgroundIntensity??1;
  let sun=null;
  function traceMaterial(m){
    if(materials.has(m))return materials.get(m);
    let copy;
    if((m.transparent&&m.opacity<.91&&!m.alphaMap&&!m.map)||m.transmission>.5) {
      copy=new T.MeshPhysicalMaterial({color:0xf5fcfb,roughness:.045,metalness:0,transmission:1,ior:1.48,thickness:0,side:T.DoubleSide});
    } else {
      copy=m.clone();
      copy.roughness??=.78;
      for(const prop in copy) {
        const t=copy[prop];
        if(!t?.isTexture) continue;
        if(!textures.has(t)) {
          const t2=t.clone(); t2.needsUpdate=true; textures.set(t,t2); owned.push(t2);
        }
        copy[prop]=textures.get(t);
      }
    }
    materials.set(m,copy);owned.push(copy);return copy;
  }
  source.traverseVisible(o=>{
    if(!camera.layers.test(o.layers))return;
    if(o.isDirectionalLight||o.isRectAreaLight||o.isPointLight||o.isSpotLight) {
      if(o.intensity<=0)return;
      const light=o.clone(false);
      o.matrixWorld.decompose(light.position,light.quaternion,light.scale);
      if(o.target) {
        o.target.getWorldPosition(light.target.position);
        light.target.updateMatrixWorld(true);
      }
      if(!sun&&o.isDirectionalLight) {
        sun=light.position.clone().sub(light.target.position).normalize();
      }
      dst.add(light);
      return;
    }
    if(!o.isMesh||!o.geometry?.attributes?.position?.count||o.userData?.noTrace||o.material?.visible===false)return;
    const base=o.geometry, attrs=base.attributes, n=attrs.position.count;
    const g=new T.BufferGeometry();
    g.index=base.index;
    for(const key of ['position','normal','uv','tangent'])if(attrs[key])g.setAttribute(key,attrs[key]);
    if(attrs.color?.itemSize===4)g.setAttribute('color',attrs.color);
    else if(attrs.color){
      const rgba=new Float32Array(n*4);
      for(let k=0;k<n;k++){
        rgba[k*4]=attrs.color.getX(k);
        rgba[k*4+1]=attrs.color.getY(k);
        rgba[k*4+2]=attrs.color.getZ(k);
        rgba[k*4+3]=1;
      }
      g.setAttribute('color',new T.BufferAttribute(rgba,4));
    }
    let m=Array.isArray(o.material)?o.material[0]:o.material;
    if(!m?.color||m.isShadowMaterial||m.opacity===0)return;
    if(!attrs.tangent&&!m.normalMap)g.setAttribute('tangent',new T.BufferAttribute(new Float32Array(n*4),4));
    const mesh=new T.Mesh(g,traceMaterial(m));
    mesh.matrixAutoUpdate=false;
    mesh.matrix.copy(o.matrixWorld);
    dst.add(mesh);
    owned.push(g);
  });
  dst.environment=daylight(T,sun);
  owned.push(dst.environment);
  return dst;
}

// The integrator already reads its equirectangular background for primary rays
// and transmission. Include reflections off clear panes in that same path until
// the first opaque surface. Keep the separate daylight environment for lighting.
function preparePanorama(material){
  const panorama={value:false}, exposure={value:0};
  material.uniforms.viewPanorama=panorama;
  material.uniforms.viewExposure=exposure;
  // An sRGB panorama is display-referred in THREE's preview. Undo the display
  // pass's ACES fit here so a clear view retains the original sky exposure.
  const decode=`
    uniform bool viewPanorama;
    uniform float viewExposure;
    vec3 panoramaRadiance(vec3 rgb){
      if(!viewPanorama || viewExposure <= 0.)return rgb;
      const mat3 inputMat=mat3(.59719,.076,.0284, .35458,.90834,.13383, .04823,.01566,.83777);
      const mat3 outputMat=mat3(1.60475,-.10208,-.00327, -.53108,1.10813,-.07276, -.07367,-.00605,1.07602);
      vec3 color=clamp(inverse(outputMat)*rgb,0.,1.);
      vec3 a=1.-.983729*color;
      vec3 b=.0245786-.432951*color;
      vec3 v=(sqrt(b*b+4.*a*(.000090537+.238081*color))-b)/(2.*a);
      return max(vec3(0.),inverse(inputMat)*v*(.6/viewExposure));
    }
  `;
  material.fragmentShader=material.fragmentShader
    .replace('vec3 sampleBackground(',decode+'vec3 sampleBackground(')
    .replace('return backgroundIntensity * sampleEquirectColor( backgroundMap, sampleDir );',
             'return panoramaRadiance(backgroundIntensity * sampleEquirectColor( backgroundMap, sampleDir ));')
    .replace('state.transmissiveRay = false;',
             'if (!viewPanorama || surf.transmission < .95) state.transmissiveRay = false;');
  return (on,ev)=>{panorama.value=on;exposure.value=ev};
}

export function createTracer(T,renderer){
  if(!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))throw new Error('Path tracing requires WebGL2 floating-point targets.');
  const compact=globalThis.matchMedia?.('(pointer: coarse)')?.matches||/Android|iPhone|iPad/i.test(globalThis.navigator?.userAgent||'');
  const pt=new WebGLPathTracer(renderer);
  const configureSky=preparePanorama(pt._pathTracer.material);
  pt.bounces=compact?3:4;
  pt.transmissiveBounces=5;
  pt.filterGlossyFactor=.32;
  pt.renderDelay=0;
  pt.renderToCanvas=false;
  pt.rasterizeScene=false;
  pt.textureSize.setScalar(compact?512:768);
  pt._generator.bvhOptions={strategy:0,maxLeafTris:4};
  pt._generator.attributes=['position','normal','uv','color','tangent'];
  const pass=displayPass(T);
  const u=pass.material.uniforms;
  const dims=new T.Vector2();
  let source=null, cam=null, last=0, failed=false;
  const owned=[];
  function clearOwned(){while(owned.length)owned.pop().dispose()}
  function sizing(){
    renderer.getDrawingBufferSize(dims);
    const maxPixels=compact?810000:2380000;
    pt.renderScale=Math.min(1,Math.sqrt(maxPixels/Math.max(1,dims.x*dims.y)));
    const target=compact?132:210;
    pt.tiles.set(Math.max(1,Math.ceil(dims.x*pt.renderScale/target)),Math.max(1,Math.ceil(dims.y*pt.renderScale/target)));
    last=0;
  }
  function setScene(scene,camera) {
    source=scene;cam=camera;clearOwned();sizing();
    const world=traceScene(T,source,cam,owned);
    configureSky(!!world.background?.isTexture,renderer.toneMapping===T.ACESFilmicToneMapping?renderer.toneMappingExposure:0);
    u.paperMode.value=!!world.background?.isColor;
    if(u.paperMode.value)u.paper.value.copy(world.background);
    pt.setScene(world,camera);
  }
  function reset(camera) {
    if(!source)return;
    cam=camera||cam;sizing();pt.setCamera(cam);
  }
  function render(){
    if(!source)throw new Error('Set the scene before rendering.');
    const prev=renderer.getRenderTarget(), auto=renderer.autoClear;
    const report=renderer.debug?.onShaderError;
    if(renderer.debug)renderer.debug.onShaderError=(...args)=>{failed=true;report?.(...args)};
    try {
      pt.renderSample();
      if(failed)throw new Error('The path-tracing shader could not run on this graphics processor.');
      const count=Math.floor(pt.samples+1e-6);
      if(count>last){
        last=count;
        // Fade with completed samples, independent of the machine's frame rate.
        const fade=Math.min(1,Math.max(0,(count-1)/8));
        u.mixAmount.value=fade*fade*(3-2*fade);
        if(fade>0){
          u.samples.value=count;
          u.image.value=pt.target.texture;
          renderer.setRenderTarget(null);
          if(fade<1)renderer.render(source,cam);
          renderer.autoClear=false;
          pass.material.blending=fade<1?T.NormalBlending:T.NoBlending;
          pass.render(renderer);
        }
      }
      if(failed)throw new Error('The path-tracing display shader could not run.');
      return pt.samples;
    } finally {
      renderer.autoClear=auto;
      renderer.setRenderTarget(prev);
      if(renderer.debug)renderer.debug.onShaderError=report;
    }
  }
  function dispose(){
    source=cam=null;
    pass.material.dispose();pass.dispose();
    clearOwned();
    for(const p of [pt._pathTracer,pt._lowResPathTracer]){
      const mat=p.material;
      for(const id of ['bvh','envMapInfo','materialIndexAttribute','attributesArray','materials','stratifiedOffsetTexture','stratifiedTexture','textures','iesProfiles'])mat[id]?.dispose?.();
      mat.lights?.tex?.dispose();
      p._blendQuad.material.dispose();
      p.dispose();
      mat.dispose();
    }
    pt._quad.material.dispose();pt._quad.dispose();pt._generator.geometry.dispose();
    pt._colorBackground?.dispose();
  }
  return {setScene,reset,render,dispose};
}
