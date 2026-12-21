// Worker-local, two-sided triangle tracing. Data is expressed in feet and linear RGB.
// Build a flat binary hierarchy, then reorder faces into contiguous leaves.
export function makeWorld(tris) {
  const count=tris.length/13;
  if(!Number.isInteger(count)) throw Error('Expected 13 floats per triangle');
  const ids=new Uint32Array(count),centers=new Float32Array(count*3);
  const bounds=new Float32Array(Math.max(1,count*2)*9);
  const faces=new Float32Array(count*16);
  for(let i=0;i<count;i++) {
    ids[i]=i;
    for(let j=0;j<3;j++)centers[3*i+j]=(tris[13*i+j]+tris[13*i+j+3]+tris[13*i+j+6])/3;
  }
  let next=0;
  function split(start,end,depth) {
    const at=next;next+=9;
    let X=Infinity,Y=Infinity,Z=Infinity,U=-Infinity,V=-Infinity,W=-Infinity;
    let ax=Infinity,ay=Infinity,az=Infinity,bx=-Infinity,by=-Infinity,bz=-Infinity;
    for(let i=start;i<end;i++) {
      const t=ids[i],k=t*3;
      ax=Math.min(ax,centers[k]);bx=Math.max(bx,centers[k]);
      ay=Math.min(ay,centers[k+1]);by=Math.max(by,centers[k+1]);
      az=Math.min(az,centers[k+2]);bz=Math.max(bz,centers[k+2]);
      for(let j=t*13;j<t*13+9;j+=3){
        const x=tris[j],y=tris[j+1],z=tris[j+2];
        X=Math.min(x,X);Y=Math.min(y,Y);Z=Math.min(z,Z);
        U=Math.max(U,x);V=Math.max(V,y);W=Math.max(W,z);
      }
    }
    bounds[at]=X-.00002;bounds[at+1]=Y-.00002;bounds[at+2]=Z-.00002;
    bounds[at+3]=U+.00002;bounds[at+4]=V+.00002;bounds[at+5]=W+.00002;
    if(end-start<=6||depth>45) {
      bounds[at+6]=start*16;bounds[at+7]=end*16;bounds[at+8]=-1;
      return at;
    }
    let axis=by-ay>bx-ax?1:0;
    if(bz-az>Math.max(bx-ax,by-ay))axis=2;
    const mid=(axis===0?ax+bx:axis===1?ay+by:az+bz)*.5;
    let lo=start,hi=end;
    while(lo<hi) {
      const i=ids[lo];
      if(centers[i*3+axis]<mid)lo++;
      else {ids[lo]=ids[--hi];ids[hi]=i}
    }
    if(lo===end||lo===start)lo=(start+end)>>>1;
    bounds[at+6]=split(start,lo,depth+1);bounds[at+7]=split(lo,end,depth+1);
    bounds[at+8]=axis;
    return at;
  }
  split(0,count,0);
  for(let i=0;i<count;i++){
    const j=ids[i]*13,k=i*16;
    for(let a=0;a<3;a++){
      faces[k+a]=tris[j+a];
      faces[k+a+3]=tris[j+a+3]-tris[j+a];
      faces[k+a+6]=tris[j+a+6]-tris[j+a];
      faces[k+a+9]=tris[j+a+9];
    }
    faces[k+12]=tris[j+12];
    const x=faces[k+3],y=faces[k+4],z=faces[k+5],u=faces[k+6],v=faces[k+7],w=faces[k+8];
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
    const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    faces[k+13]=nx*inv;faces[k+14]=ny*inv;faces[k+15]=nz*inv;
  }
  return {bounds:bounds.slice(0,next),faces,stack:new Int32Array(64),distance:0};
}

function intersect(world,ox,oy,oz,dx,dy,dz,skipGlass,shadow,limit=1e6) {
  const B=world.bounds,F=world.faces,S=world.stack;
  const rx=1/(dx||1e-16),ry=1/(dy||1e-16),rz=1/(dz||1e-16);
  let top=1,far=limit,hit=-1;
  S[0]=0;
  while(top>0){
    const n=S[--top];
    const x0=(B[n]-ox)*rx,x1=(B[n+3]-ox)*rx;
    const y0=(B[n+1]-oy)*ry,y1=(B[n+4]-oy)*ry;
    const z0=(B[n+2]-oz)*rz,z1=(B[n+5]-oz)*rz;
    if(Math.max(0,Math.min(x0,x1),Math.min(y0,y1),Math.min(z0,z1))>
       Math.min(far,Math.max(x0,x1),Math.max(y0,y1),Math.max(z0,z1)))continue;
    const axis=B[n+8];
    if(axis>=0){
      const negative=(axis===0?rx:axis===1?ry:rz)<0;
      S[top++]=B[n+(negative?6:7)];S[top++]=B[n+(negative?7:6)];continue;
    }
    const end=B[n+7];
    for(let j=B[n+6];j<end;j+=16){
      if(skipGlass&&F[j+12]===1)continue;
      const ex=F[j+3],ey=F[j+4],ez=F[j+5];
      const vx=F[j+6],vy=F[j+7],vz=F[j+8];
      const px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx;
      const det=ex*px+ey*py+ez*pz;
      if(Math.abs(det)<1e-12)continue;
      const mx=ox-F[j],my=oy-F[j+1],mz=oz-F[j+2];
      const u=(mx*px+my*py+mz*pz)/det;
      if(u<0||u>1)continue;
      const qx=my*ez-mz*ey,qy=mz*ex-mx*ez,qz=mx*ey-my*ex;
      const v=(dx*qx+dy*qy+dz*qz)/det;
      if(v<0||u+v>1)continue;
      const t=(vx*qx+vy*qy+vz*qz)/det;
      if(t>.00018&&t<far){
        if(shadow)return j;
        far=t;hit=j;
      }
    }
  }
  world.distance=far;
  return hit;
}
function fract(x){return x-Math.floor(x)}
function grain(kind,x,y,z,nx,ny) {
  const u=Math.abs(nx)>.75?z:x,v=Math.abs(ny)>.75?z:y;
  if(kind===4){
    const row=Math.floor(v*1.8);
    const t=fract(v*1.8);
    const pulse=Math.sin(82*t+1.1*Math.sin(u*.94+row*5)+.4*Math.sin(t*27+u));
    return (.79+.16*fract(row*3.843+Math.floor(u/8+row*.411)*.42)+.028*pulse)*(t<.023?.55:1);
  }
  const a=v*1.23,b=u*.54+Math.floor(a)*.49;
  const seed=fract(Math.sin(Math.floor(a)*17+Math.floor(b)*27)*1781);
  return (.78+.21*seed+.025*Math.sin(114*u+39*v))*(fract(a)<.031||fract(b)<.013?.74:1);
}

// A photographed background has already been exposed. Invert the display
// curve on its sRGB samples so it retains that exposure through cpu.js show().
const skyRadiance=Float32Array.from({length:256},(_,i)=>{
  const s=i/255,L=s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4);
  const a=2.51-2.43*L,b=.03-.59*L;
  return (Math.sqrt(b*b+4*a*.14*L)-b)/(2*a);
});
function panorama(sky,x,y,z,out){
  const {width:w,height:h,pixels}=sky;
  // THREE's equirectangular UVs, sampled at texel centers. Wrap longitude,
  // clamp latitude at the poles and account for canvas rows starting on top.
  const u=(Math.atan2(z,x)/(2*Math.PI)+.5)*w-.5;
  const lat=Math.acos(Math.max(-1,Math.min(1,y)))/Math.PI;
  const v=Math.max(0,Math.min(h-1,(sky.flipY===false?1-lat:lat)*h-.5));
  const i=Math.floor(u),j=Math.floor(v),sx=u-i,sy=v-j;
  const left=(i+w)%w,right=(left+1)%w;
  const row=j*w,next=Math.min(j+1,h-1)*w;
  const a=4*(row+left),b=4*(row+right),c=4*(next+left),d=4*(next+right);
  for(let k=0;k<3;k++){
    const top=skyRadiance[pixels[a+k]]*(1-sx)+skyRadiance[pixels[b+k]]*sx;
    const bottom=skyRadiance[pixels[c+k]]*(1-sx)+skyRadiance[pixels[d+k]]*sx;
    out[k]=(top*(1-sy)+bottom*sy)*(sky.intensity??1);
  }
}

// Match the evening fixtures in the preview. A finite shadow segment tests
// the path to the lamp, including transmission through the corner glazing.
function warm(world,lights,x,y,z,nx,ny,nz,offset){
  let light=0;
  for(let i=0;i<lights.length;i++){
    const lamp=lights[i];
    const dx=lamp[0]+offset-x,dy=lamp[1]-y,dz=lamp[2]-offset-z;
    const facing=dx*nx+dy*ny+dz*nz;
    if(facing<=0)continue;
    const d2=dx*dx+dy*dy+dz*dz,ratio=d2/(lamp[4]*lamp[4]);
    if(ratio>=1)continue;
    const falloff=1-ratio*ratio;
    const lum=lamp[3]*falloff*falloff*facing/(Math.PI*Math.sqrt(d2)*Math.max(2,d2));
    if(lum>.001&&intersect(world,x,y,z,dx,dy,dz,true,true,.9999)<0)light+=lum;
  }
  return light;
}

export function traceTile(world,view,x0,y0,w,h,pass,guide=null) {
  const F=world.faces,out=new Float32Array(w*h*3);
  const [ox,oy,oz]=view.origin,[fx,fy,fz]=view.forward,[ux,uy,uz]=view.up;
  const [rx,ry,rz]=view.right,[sx,sy,sz]=view.sun;
  const step=2*view.tan/view.height;
  const dusk=view.duskLights,sky=view.sky,color=new Float32Array(3);
  let state=1,at=0;
  function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state*2.3283064365386963e-10}
  for(let j=y0;j<y0+h;j++)for(let i=x0;i<x0+w;i++){
    state=Math.imul(1+i+view.width*j,0x9e3779b1);
    state=Math.imul(state^(state>>>16),0x85ebca6b);state^=state>>>13;
    // A scrambled nested grid distributes 4, 16 and 64 rays over 2², 4² and
    // 8² subpixels. Use separate Cranley-Patterson rotations for lighting.
    const u=((pass&1)<<2)|((pass&4)>>1)|((pass&16)>>4);
    const v0=((pass&2)<<1)|((pass&8)>>2)|((pass&32)>>5);
    const jx=(rnd()*8)|0,jy=(rnd()*8)|0;
    const X=(i+((jx^u)+fract(rnd()+pass*.41421356))*.125-view.width*.5)*step;
    const Y=(view.height*.5-j-((jy^v0)+fract(rnd()+pass*.73205081))*.125)*step;
    const m=1/Math.sqrt(1+X*X+Y*Y);
    const dx=(fx+rx*X+ux*Y)*m,dy=(fy+ry*X+uy*Y)*m,dz=(fz+rz*X+uz*Y)*m;
    let face=intersect(world,ox,oy,oz,dx,dy,dz,false,false);
    if(face<0){
      if(sky){panorama(sky,dx,dy,dz,color);out[at++]=color[0];out[at++]=color[1];out[at++]=color[2]}
      else if(dusk){out[at++]=.16;out[at++]=.215;out[at++]=.33}
      else{out[at++]=1.78;out[at++]=1.82;out[at++]=1.74}
      continue;
    }
    if(guide){
      // Keep edges at changes of surface, irrespective of the stochastic lighting.
      const material=F[face+12];
      let key=material+1;
      for(let k=9;k<12;k++)key=key*41+Math.floor(F[face+k]*40);
      for(let k=13;k<16;k++)key=key*17+Math.round(8+8*F[face+k]);
      guide[at/3]=material===1?1:key;
    }
    let tr=1,tg=1,tb=1,r=0,g=0,b=0;
    if(F[face+12]===1){
      const nx=F[face+13],ny=F[face+14],nz=F[face+15];
      const dot=nx*dx+ny*dy+nz*dz;
      const fresnel=.11+.86*(1-Math.abs(dot))**5;
      const a=dx-2*dot*nx,c=dy-2*dot*ny,d=dz-2*dot*nz;
      const dist=world.distance-.001;
      const ref=intersect(world,ox+dx*dist,oy+dy*dist,oz+dz*dist,a,c,d,true,false);
      if(ref<0&&sky){
        panorama(sky,a,c,d,color);
        r=fresnel*color[0];g=fresnel*color[1];b=fresnel*color[2];
      }else if(ref<0){
        const light=(c>0?1:.38)*(dusk?.25:1);
        r=fresnel*light*.64;g=fresnel*light*.8;b=fresnel*light;
      }else{
        const gain=fresnel*(dusk?.23:1);
        r=gain*F[ref+9];g=gain*F[ref+10];b=gain*F[ref+11];
      }
      tr=(1-fresnel)*.83;tg=(1-fresnel)*.92;tb=(1-fresnel)*.94;
      face=intersect(world,ox,oy,oz,dx,dy,dz,true,false);
      if(face<0){
        if(sky)panorama(sky,dx,dy,dz,color);
        else if(dusk){out[at++]=r+tr*.16;out[at++]=g+tg*.215;out[at++]=b+tb*.33;continue}
        out[at++]=r+tr*(sky?color[0]:.62);
        out[at++]=g+tg*(sky?color[1]:.76);
        out[at++]=b+tb*(sky?color[2]:.91);
        continue;
      }
    }
    const kind=F[face+12],dist=world.distance;
    if(kind===3){out[at++]=r+tr*5;out[at++]=g+tg*2.3;out[at++]=b+tb*.68;continue}
    let nx=F[face+13],ny=F[face+14],nz=F[face+15];
    if(nx*dx+ny*dy+nz*dz>0){nx=-nx;ny=-ny;nz=-nz}
    const x=ox+dist*dx+nx*.0008,y=oy+dist*dy+ny*.0008,z=oz+dist*dz+nz*.0008;
    const tex=kind===4||kind===5?grain(kind,x,y,z,nx,ny):1;
    tr*=F[face+9]*tex;tg*=F[face+10]*tex;tb*=F[face+11]*tex;
    const a=sx+.084*(fract(rnd()+pass*.754877666)-.5),
          c=sy+.084*(fract(rnd()+pass*.56984029)-.5),
          d=sz+.084*(fract(rnd()+pass*.31662479)-.5);
    let sun=nx*a+ny*c+nz*d;
    if(sun<=0||intersect(world,x,y,z,a,c,d,true,true)>=0)sun=0;
    // Cosine-weighted diffuse path with explicit solar visibility at the second hit.
    const phi=6.28318530718*fract(rnd()+pass*.381966011),
          v=fract(rnd()+pass*.73205081)*2-1,l=Math.sqrt(1-v*v);
    let ax=nx+l*Math.cos(phi),ay=ny+v,az=nz+l*Math.sin(phi);
    const inv=1/Math.sqrt(ax*ax+ay*ay+az*az+1e-14);
    ax*=inv;ay*=inv;az*=inv;
    const p=intersect(world,x,y,z,ax,ay,az,true,false);
    let ar,ag,ab;
    if(dusk){
      // One cosine-weighted bounce of warm light picks up the timber hue.
      // Gather only in-range fixtures, avoiding full sun tests at this hit.
      const offset=(fract(rnd()+pass*.618034)-.5)*.72;
      if(p<0){
        const h=Math.max(0,ay);
        ar=.033+.016*h;ag=.055+.023*h;ab=.096+.041*h;
      }else{
        const t=world.distance;
        let px=F[p+13],py=F[p+14],pz=F[p+15];
        if(px*ax+py*ay+pz*az>0){px=-px;py=-py;pz=-pz}
        const irradiance=warm(world,dusk,x+t*ax+px*.001,y+t*ay+py*.001,z+t*az+pz*.001,px,py,pz,offset);
        const warmth=irradiance*.41+(F[p+12]===3?1.5:0);
        ar=F[p+9]*(.024+warmth);ag=F[p+10]*(.038+.45*warmth);ab=F[p+11]*(.066+.14*warmth);
      }
      const lamp=warm(world,dusk,x,y,z,nx,ny,nz,offset);
      r+=tr*(.019+.052*sun+lamp+ar);
      g+=tg*(.028+.078*sun+.45*lamp+ag);
      b+=tb*(.056+.135*sun+.14*lamp+ab);
    }else{
    if(p<0){
      const height=Math.max(0,ay);
      ar=.34+.03*height;ag=.38+.057*height;ab=.44+.11*height;
    }else{
      const t=world.distance;
      let px=F[p+13],py=F[p+14],pz=F[p+15];
      if(px*ax+py*ay+pz*az>0){px=-px;py=-py;pz=-pz}
      let lambert=px*a+py*c+pz*d;
      if(lambert<=0||intersect(world,x+t*ax+px*.001,y+t*ay+py*.001,z+t*az+pz*.001,a,c,d,true,true)>=0)lambert=0;
      const ambient=.105+.09*py,light=F[p+12]===3?1.9:0;
      ar=F[p+9]*(ambient+lambert*.87+light);
      ag=F[p+10]*(ambient+lambert*.73+light*.66);
      ab=F[p+11]*(ambient+lambert*.56+light*.4);
    }
    r+=tr*(.036+sun*1.17+ar);g+=tg*(.032+sun*.98+ag);b+=tb*(.027+sun*.77+ab);
    }
    if(kind===2){
      const n=-(nx*dx+ny*dy+nz*dz);
      const sky=Math.max(0,dy+2*n*ny),spec=(.022+.22*(1-n)**4)*(.47+sky)*(dusk?.33:1);
      const shine=sun>0&&!dusk?.16*Math.pow(Math.max(0,(dx+2*n*nx)*sx+(dy+2*n*ny)*sy+(dz+2*n*nz)*sz),34):0;
      r+=spec*.74+shine;g+=spec*.84+shine*.85;b+=spec+shine*.71;
    }
    out[at++]=r;out[at++]=g;out[at++]=b;
  }
  return out;
}

// Run after all lighting samples have been accumulated, on a worker. The
// guide isolates geometry edges. Two short passes suppress residual noise
// while the range weights retain shadow transitions and the grain of wood.
export function denoise(rgba,guide,width,height,spp){
  const temp=new Uint8ClampedArray(rgba.length);
  const sigma=spp<=4?37:spp<=16?21:12;
  for(let step=0;step<2;step++){
    const src=step?temp:rgba,dst=step?rgba:temp;
    dst.set(src);
    const radius=step&&spp>4?1:2;
    const range=1/(3*sigma*sigma*(step?.58:1));
    const taps=[];
    for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
      if(dx||dy)taps.push([dx+dy*width,Math.exp(-(dx*dx+dy*dy)/(step?3.0:3.85))]);
    }
    for(let y=radius;y<height-radius;y++)for(let x=radius;x<width-radius;x++){
      const pix=y*width+x,key=guide[pix],i=pix*4;
      if(!key)continue;
      const R=src[i],G=src[i+1],B=src[i+2],scale=key===1?range*3:range;
      let w=spp>16?2:1,r=R*w,g=G*w,b=B*w;
      for(let j=0;j<taps.length;j++){
        const q=pix+taps[j][0];
        if(guide[q]!==key)continue;
        const k=q*4,dr=R-src[k],dg=G-src[k+1],db=B-src[k+2];
        const delta=scale*(dr*dr+dg*dg+db*db);
        if(delta>6.5)continue;
        const f=taps[j][1]/(1+delta*.75+delta*delta*.24);
        w+=f;r+=f*src[k];g+=f*src[k+1];b+=f*src[k+2];
      }
      dst[i]=r/w;dst[i+1]=g/w;dst[i+2]=b/w;
    }
  }
  return rgba;
}
