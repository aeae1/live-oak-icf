// Landscape in model feet. All assets are deterministic and pre-batched by finish.
export function garden(T,{xmin=-42, xmax=38, front=20, back=-20, entryX=0, garage=null,open=false}={},layout=null) {
  const group=new T.Group(); group.name='Live oak garden';
  const G=-.55, pi=Math.PI, tau=2*pi, {sin,cos,max,min,abs}=Math;
  // Site axes: +Z is street north and +X is west. Keep room beyond the
  // western stair and use one street line for all four north garage offsets.
  const northGarage=garage?.x1===-78;
  const x0=northGarage?garage.x1-21:xmin-21, x1=northGarage?95:max(xmax+20,garage?garage.x2+17:0);
  const z0=northGarage?-84:back-(open?54:34), z1=northGarage?68:max(front,garage?garage.z2:front)+15;
  let seed=475501;
  function random(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const range=(a,b)=>a+(b-a)*random();
  const choose=a=>a[Math.floor(random()*a.length)];
  const v=(p,x=0,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z];
  const radial=(p,a,d,h=0)=>v(p,d*cos(a),h,d*sin(a));
  const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const s=1/(Math.hypot(...a)||1); return a.map(k=>k*s);};
  const up=[0,1,0],down=[0,-1,0],batches=new Map();
  function tri(c,a,b,d,out) {
    if(!batches.has(c)) batches.set(c,[]);
    const points=batches.get(c);
    if (out && dot(cross(diff(b,a),diff(d,a)),out)<0) points.push(...a,...d,...b);
    else points.push(...a,...b,...d);
  }
  function quad(c,a,b,d,e,out){tri(c,a,b,d,out);tri(c,a,d,e,out);}
  function slab(x0,z0,x1,z1,bot,top,mat,cut=0,rise=0,riseZ=0){
    const xy=cut?[[x0+cut,z0],[x1-cut,z0],[x1,z0+cut],[x1,z1-cut],[x1-cut,z1],[x0+cut,z1],[x0,z1-cut],[x0,z0+cut]]:[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
    const lower=xy.map(([x,z])=>[x,bot,z]),upper=xy.map(([x,z])=>[x,top+rise*(x1-x)/(x1-x0)+riseZ*(z1-z)/(z1-z0),z]);
    for(let k=0;k<xy.length;k++){
      let j=(k+1)%xy.length;
      quad(mat,lower[k],upper[k],upper[j],lower[j],[xy[j][1]-xy[k][1],0,xy[k][0]-xy[j][0]]);
      if(k>0&&j) {tri(mat,upper[0],upper[k],upper[j],up);tri(mat,lower[0],lower[k],lower[j],down);}
    }
  }
  const walkLen=z1-.15-(front+3.65), np=max(2,Math.round(walkLen/2.7));
  const pathStart=front+3.65+9*walkLen/np,pathEnd=pathStart+2*walkLen/np;
  if(!layout){
    // Warm edge of the presentation model and the tight grass plane.
    slab(x0,z0,x1,z1,G-.87,G-.17,0xe3ddce,1.35);
    slab(x0+.07,z0+.07,x1-.07,z1-.07,G-.17,G,0xb5bd94,1.35);
    slab(entryX-3.68,front-7,entryX+3.68,front+2,G-.02,-.07,0xddd5c3,.06);
    slab(entryX-3.94,front+2.02,entryX+3.94,front+3.65,G-.02,-.29,0xd9d0bb,.06);
    for(let i=0;i<np;i++){
      let z=front+3.65+walkLen*i/np;
      slab(entryX-3,z+.09,entryX+3,z+walkLen/np-.04,G-.03,G+.055,0xe5decf,.03);
    }
    if(northGarage){
      // Each door gets one broad strip of concrete. Slope the first panels
      // down from the garage, meeting the level pedestrian crossing at grade.
      const {x1:a,x2:b,z2:sill}=garage;
      const pad=G+.055, width=(b-a)/3;
      const cut=[sill,(sill+pathStart)/2,pathStart,pathEnd,(pathEnd+z1)/2,z1-.15];
      const elevation=z=>pad+max(0,(pathStart-z)/(pathStart-sill))*(-.035-pad);
      for(let j=0;j<cut.length-1;j++){
        const u=cut[j]+(j ? .026 : 0),w=cut[j+1]-.026;
        for(let k=0;k<3;k++){
          const x=a+width*k;
          slab(x+.026,u,x+width-.026,w,G-.025,elevation(w),j===2?0xe5decf:0xd9d5c6,0,0,elevation(u)-elevation(w));
        }
      }
      const step=(entryX-3-b)/8;
      for(let j=0;j<8;j++){
        const x=b+j*step;
        slab(x+.041,pathStart+.09,x+step-.041,pathEnd-.04,G-.025,pad,0xe5decf,.036);
      }
    }else if(garage) {
      const {x2,z1,z2}=garage,n=max(2,Math.round((z2-z1)/9));
      const d=(x1-.18-x2);
      for(let i=0;i<2;i++) for(let j=0;j<n;j++) {
        const x=x2+d*i/2,z=z1-.65+(z2+1.3-z1)*j/n;
        slab(x,z,x+d/2-.045,z+(z2+1.3-z1)/n-.045,G-.015,G+.05+.185*(1-i),0xd9d5c6,0,.185);
      }
    }
  }
  const spheres=[0,1].map(d=>{const g=new T.IcosahedronGeometry(1,d);const p=g.attributes.position.array;g.dispose();return p;});
  function rock(p,sx,sy,sz,c,rough=.13,detail=0){
    const arr=spheres[detail],a=random()*tau,cc=cos(a),ss=sin(a),q=random()*31;
    const point=i=>{
      const x=arr[i],y=arr[i+1],z=arr[i+2];
      const r=1+rough*sin(q+x*13+y*11+z*8);
      return v(p,r*(x*cc+z*ss)*sx,r*y*sy,r*(z*cc-x*ss)*sz);
    };
    for(let k=0;k<arr.length;k+=9) tri(c,point(k),point(k+3),point(k+6));
  }
  function taper(a,b,ra,rb,c,n=5){
    const dir=norm(diff(b,a)),u=norm(cross(dir,abs(dir[2])>.91?[1,0,0]:[0,0,1])),w=cross(dir,u);
    const radialDir=i=>u.map((e,k)=>e*cos(i*tau/n)+w[k]*sin(i*tau/n));
    const at=(p,r,d)=>p.map((e,k)=>e+r*d[k]);
    for(let k=0;k<n;k++){
      const d=radialDir(k),e=radialDir(k+1);
      tri(c,at(a,ra,d),at(a,ra,e),at(b,rb,e),d);
      if(rb)tri(c,at(a,ra,d),at(b,rb,e),at(b,rb,d),d);
    }
  }
  function chipRing(p,rx,rz,c,n=15){
    const points=Array.from({length:n},(_,i)=>v(p,rx*cos(i*tau/n)*range(.93,1.08),0,rz*sin(i*tau/n)*range(.93,1.08)));
    points.forEach((a,i)=>tri(c,p,a,points[(i+1)%n],up));
  }

  const bark=0x665744,crowns=[0x78814e,0x69784b,0x84905b,0x647449,0x87905b,0x727e50],rocks=[0xbca983,0xc7b491,0xddd0b4,0xd7c7a9,0xcdbb99];
  // Spreading live oak. Low crotch, eccentric limbs and broken multi-layer crown.
  function tree(x,z,s,dir=0){
    const base=[x,G,z],o=(p,a,r,h)=>radial(p,a+dir,r*s,h*s);
    chipRing(v(base,0,.013),4.0*s,3.45*s,0xa19876);
    const trunk=o(base,0,.65,2.8),fork=o(base,1.9,.52,5.25);
    for(let k=0;k<7;k++) taper(o(base,k*tau/7,1.68,-.08),o(base,k*tau/7,.38,.9),s*.16,s*.42,bark,5);
    taper(v(base,0,-.08),trunk,.78*s,.56*s,bark,8);taper(v(trunk,0,-.29*s),fork,.57*s,.41*s,bark,7);
    for(let k=0;k<6;k++){
      const a=k*2.39996+range(-.18,.18), main=(k%2===0?trunk:fork), high=k>=4;
      const bend=o(main,a-.14,high?1.7:2.8,range(2.3,3.6)), reach=o(bend,a+.28,high?1.2:2.85,high?3.35:1.2);
      taper(v(main,0,-.19*s),bend,range(.27,.39)*s,.23*s,bark,6);
      taper(o(bend,a+.2,-.17,-.12),reach,.23*s,.17*s,bark,5);
      for(let j=0;j<3;j++){
        const angle=a+1.07*(j-1);
        const tip=o(reach,angle,range(1.2,2.63),range(1.55,3.25)),mid=o(reach,angle+.32,1.2,.63);
        taper(o(reach,angle,-.15,-.09),mid,.148*s,.102*s,bark,5);
        taper(v(mid,0,-.07*s),tip,.105*s,.046*s,bark,4);
        const c=choose(crowns),r=range(2.4,3.4)*s;
        rock(tip,r,r*range(.61,.84),r*.86,c,.18,1);
        for(let m=0;m<4;m++){
          const f=angle+m*1.57,twig=radial(tip,f,r*.76,r*range(-.31,.51));
          taper(mid,twig,.066*s,.01*s,bark,3);
          rock(twig,.62*r,.46*r,.57*r,choose(crowns),.19);
        }
      }
    }
    rock(o(base,0,.65,12.75),4.1*s,3.48*s,3.93*s,choose(crowns),.17,1);
    for(let i=0;i<6;i++){
      const h=o(base,i*2.4,range(2.1,3.6),.2);
      rock(h,range(.55,1.25)*s,.5*s,.9*s,choose(rocks),.16);
    }
  }

  // Foliage for low-water planting strips.
  const blades=[0x869353,0xa9a860,0xc6b97e,0x8e954f,0xada963], succulents=[0x5d7a69,0x6b8875,0x79917c,0x4f7466], shrub=[0x6d7f51,0x607047,0x838e56,0x8c995f];
  function grass(p,r,bloom=false) {
    const typical=choose(blades);
    for(let i=0;i<18;i++){
      const a=i*2.39996,b=radial(p,a,r*range(0,.26)),rise=r*range(.47,1.39),d=r*range(.36,1.2);
      const mid=radial(b,a,d*.39,rise*.79),tip=radial(b,a,d,rise*range(.64,1.1));
      const l=radial(b,a+pi/2,r*.067),rt=radial(b,a-pi/2,r*.067);
      const m=radial(mid,a+pi/2,r*.046),n=radial(mid,a-pi/2,r*.046);
      const c=i%3?typical:choose(blades);
      quad(c,l,rt,n,m,up);tri(c,m,n,tip,up);
      if(i%4===0&&bloom){
        const t=radial(b,a,d*.55,rise*.7+r*.87);
        taper(b,t,.026,.009,0x7b824e,3);
        taper(v(t,0,-r*.11),radial(t,a,r*.09,r*.53),r*.086,0,choose([0x96739a,0xad91ae,0x816590]),5);
      }
    }
  }
  function agave(p,r) {
    const off=random()*tau;
    for(let j=0;j<17;j++){
      let a=off+j*2.39996,h=j/17,base=radial(p,a,.08*r),lift=(.2+1.1*h)*r,w=r*(.97-.7*h);
      const l=radial(radial(base,a,w*.43,lift*.49),a+pi/2,.141*r);
      const m=radial(radial(base,a,w*.43,lift*.49),a-pi/2,.141*r);
      const tip=radial(base,a,w*range(.9,1.1),lift*range(.85,1.2)),ridge=radial(base,a,w*.56,lift*.38);
      const c=choose(succulents);
      tri(c,base,l,ridge,up);tri(c,l,ridge,tip,up);tri(c,base,m,ridge,up);tri(c,m,ridge,tip,up);
    }
  }
  function bush(p,r) {
    let c=choose(shrub);
    rock(v(p,0,r*.5),r,r*.87,r*.95,c,.15);
    for(let k=0;k<3;k++) rock(radial(p,k*2.1,r*.69,r*range(.23,.65)),.68*r,.65*r,.6*r,choose(shrub),.17);
  }
  function boulder(p,r) {
    rock(v(p,0,r*.23),r,r*.59,r*.84,choose(rocks),.17,1);
    for(let i=0;i<3;i++) rock(radial(p,i*2.4,r*1.07,r*.08),r*.34,r*.24,r*.28,choose(rocks),.21);
  }
  function strip(x,z,ax,az,L,W,nx,nz) {
    if(L<3) return;
    const t0=random()*tau;
    const width=t=>W*(.82+.11*cos(t*11+t0)+.075*cos(t*18+t0*1.45))*min(1,.35+5*t,.35+5*(1-t));
    const point=(t,b,h=.023)=>[x+ax*L*t+nx*b,G+h,z+az*L*t+nz*b];
    const n=max(10,Math.ceil(L/1.3));
    for(let i=0;i<n;i++){
      const t=i/n,j=(i+1)/n,w=width(t),q=width(j);
      quad(0xae997a,point(t,0),point(t,w),point(j,q),point(j,0),up);
      quad(0xcab794,point(t,w),point(t,w+.25,0),point(j,q+.25,0),point(j,q),up);
      if(random()<.5) rock(point(t,w-.17),.24,.14,.2,choose(rocks),.2);
    }
    const count=max(1,Math.round(L/4.3));
    const offset=Math.floor(random()*4);
    for(let i=0;i<count;i++){
      const t=(i+range(.38,.64))/count,w=width(t);
      const fn=[agave,boulder,bush,bush,grass][(i+offset)%5];
      const cent=point(t,w*range(.33,.54));
      fn(cent,min(w*.38,range(.87,1.6)));
      for(let k=0;k<2;k++){
        let b=(i+(k===1?.8:.23))/count;
        grass(point(b,width(b)*range(.57,.81)),range(.48,.99),i%4===2);
      }
    }
  }

  // Keep the primary axes clear of foreground foliage.
  const left=entryX-4.35,right=entryX+4.35;
  // A custom site layout can share the same palette and one mesh per finish.
  if(layout){
    layout({G,slab,tree,boulder,grass,bush,agave,rock,range,choose,taper,chipRing})
  }else if(northGarage){
    const {x1:a,x2:b,z1:rear,z2:sill}=garage;
    // Plant in drifts beside the paths, preserving a clear line from the
    // street to the porch. No planting bed crosses the three garage doors.
    strip(b+1.6,front+1.25,1,0,left-b-5,5.85,0,1);
    strip(right+2.9,front+1.25,1,0,xmax-right-3,5.5,0,1);
    strip(b+1.25,front+2,0,1,pathStart-front-4,4.6,1,0);
    strip(a-1.4,rear+.6,0,1,pathStart-rear-2.7,5.4,-1,0);
    strip(xmin-1.36,back+.1,0,1,rear-back-2.4,4.8,-1,0);
    strip(a+1,rear-1.25,1,0,b-a-7.6,5,0,-1);
    strip(xmin-1,back-1.36,1,0,-xmin-11,5.6,0,-1);
    // Short terraces of limestone cap the planted edges of the approach.
    // Repeat the same pacing of agaves and seed heads around the corner.
    function border(x,z,dx,dz,nx,nz,count){
      const at=(t,w,y=0)=>[x+dx*t+nx*w,G+y,z+dz*t+nz*w];
      const len=count*3.45;
      quad(0xae997a,at(0,0,.02),at(len,0,.02),at(len,4.2,.02),at(0,4.2,.02),up);
      for(let k=0;k<count;k++){
        const t=3.45*k;
        const p=at(t,.12),q=at(t+3.4,.58);
        slab(min(p[0],q[0]),min(p[2],q[2]),max(p[0],q[0]),max(p[2],q[2]),G-.08,G+.43,0xc7b491,.04);
        (k%3===0?agave:k%3===1?bush:grass)(at(t+1.6,2.3),1.06);
        grass(at(t+2.85,3.1),.65,true);
      }
    }
    border(left,front+9,0,1,-1,0,5);
    border(right,front+7,0,1,1,0,4);
    border(b+9,pathStart-1.3,1,0,0,-1,6);
    // Oaks are set well outside the new deck and its stair landings.
    tree(a-12,sill-9,.94,.4);
    tree(-66,-23,1.18,1.85);
    tree(78,33,1.09,.13);
    for(const [x,z,s] of [[-50,-27,1.85],[-48,-30,1.2],[-86,sill+3,1.9],
                          [48,25,1.46],[45,27,.93],[82,-46,1.45],[79,-49,1.16]]){
      const p=[x,G,z];
      boulder(p,s);
      agave(radial(p,.65,s*1.63),1.14);
      grass(radial(p,1.78,s*1.6),1.17,true);
    }
  }else{
    strip(xmin-2,front+.18,1,0,left-xmin+2,5.4,0,1);
    strip(right,front+.18,1,0,(garage?min(garage.x1,xmax):xmax+1)-right,4.7,0,1);
    if(garage) strip(garage.x1+.2,garage.z2+.16,1,0,garage.x2-garage.x1-.6,4.6,0,1);
    strip(xmin-.21,back-.2,0,1,front-back-.2,4.15,-1,0);
    strip(xmin-1,back-.13,1,0,-xmin-(open?12:5),4.6,0,-1);
    strip(xmax+(open?32:7.6),back-27,0,1,18,4.9,1,0);
    tree(xmin-11,back+6,1.04,.3);
    tree(open?74:max(xmax+13,garage?garage.x2-4:0),open?-12:min(back-8,garage?garage.z1-10:back-8),.91,1.91);
    tree(xmin-11,front+3,.66,2.6);
    strip(xmin-16,back-1,0,1,front-back+10,5.35,1,0);
    for(const [x,z,s] of [[xmin-7,back-3,1.65],[xmin-9,front+6,1.55],[xmin-5,front+4,1.1],[xmax+(open?32:10),back-14,1.2]]){
      const p=[x,G,z];boulder(p,s);grass(radial(p,2.1,1.4*s),.91,true);agave(radial(p,.47,s*1.44),1.05);
    }
  }
  for(const [color,data] of batches) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
    geo.computeVertexNormals();
    geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(data.length/3*2),2));
    const mat=new T.MeshStandardMaterial({color,roughness:.97,side:T.DoubleSide});
    const m=new T.Mesh(geo,mat);
    m.name='Garden'; m.receiveShadow=true; m.castShadow=true;
    group.add(m);
  }
  return group;
}
