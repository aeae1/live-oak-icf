// Furniture for the schematic model. Local +Z is the front, +Y is up. Units are feet.
// All components use indexed triangle geometry with position/normal/uv for batching.
const defaults={
  bed:[6.6,7.2],twin:[3.5,7],nightstand:[1.8,1.5],sofa:[8,3.2],chair:[3,3],
  coffee:[4.2,2.4],rug:[9,7],dining:[11,7],desk:[5,4.5],island:[8,5.5],
  counter:[8,2],fridge:[3,2.6],range:[3,2],wardrobe:[6,2],vanity:[5,2],
  toilet:[1.6,2.6],tub:[5.8,3],shower:[4,4],plant:[1.8,1.8],lounger:[2.6,6.3],
  car:[6.5,16],fireplace:[6,1.8]
};
const stores=new WeakMap();
function stock(T) {
  if(!stores.has(T)){
    const cache = {paint:new Map(), curved:new Map(), box:new T.BoxGeometry(),
       round:new T.CylinderGeometry(.5,.5,1,16), pot:new T.CylinderGeometry(.5,.36,1,14),
       ball:new T.SphereGeometry(.5,10,6), leaf:new T.SphereGeometry(.5,6,4)};
    stores.set(T,cache);
  }
  return stores.get(T);
}
// One curved strip along each edge, all dimensions in local feet.
function softened(T,cache,x,y,z,rad) {
  if(!rad) return cache.box;
  const k=[x,y,z,rad].join(',');
  const known=cache.curved.get(k);
  if(known) return known;
  const geo=new T.BoxGeometry(x,y,z,3,3,3);
  const p=geo.attributes.position,n=geo.attributes.normal,v=new T.Vector3(),dir=new T.Vector3();
  const r=Math.min(x*.49,y*.49,z*.49,rad);
  for(let i=0;i<p.count;i++) {
    v.fromBufferAttribute(p,i);
    const a=Math.sign(v.x),b=Math.sign(v.y),c=Math.sign(v.z);
    dir.set(Math.abs(v.x)>.4*x?a:0,Math.abs(v.y)>.4*y?b:0,Math.abs(v.z)>.4*z?c:0).normalize();
    p.setXYZ(i,a*(x*.5-r)+r*dir.x,b*(y*.5-r)+r*dir.y,c*(z*.5-r)+r*dir.z);
    n.setXYZ(i,dir.x,dir.y,dir.z);
  }
  cache.curved.set(k,geo);
  return geo;
}
export function furnish(T,kind,w,d,variant=0) {
  const result=new T.Group(); result.name=kind;
  if(!defaults[kind])return result;
  const [W,D]=defaults[kind],s=stock(T);
  result.scale.set((w||W)/W,1,(d||D)/D);
  const v=(Number(variant)|0)&3, both=[-1,1], wood=[0xae8059,0x78523c,0xa67856,0xb78c63][v],
      edge=0x6c4d38,dark=0x36332e,iron=0x292c2c,pale=0xede6d8,white=0xfaf7ee,
      stone=0xded7c8,steel=0xb4b6b2,gold=0xb4925e,glass=0x485557,
      linen=[0xdbcdb7,0xb4774d,0x777b5c,0xf0eada][v],
      accent=[0x7e805f,0xebe1cc,0xc18a61,0x526565][v];
  function place(geo,col,x,y,z,a=1,h=1,b=1,rx=0,ry=0,rz=0) {
    let mat=s.paint.get(col);
    if(!mat){
      mat=(col===steel||col===gold||col===glass)?
        new T.MeshStandardMaterial({color:col,roughness:col===glass?.3:.52,metalness:.23}):
        new T.MeshLambertMaterial({color:col});
      s.paint.set(col,mat);
    }
    const m=new T.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(a,h,b);
    if(rx||ry||rz)m.rotation.set(rx,ry,rz);
    m.castShadow=m.receiveShadow=true; result.add(m); return m;
  }
  function box(col,x,y,z,a,h,b,r=0,rx=0,ry=0,rz=0){
    return place(softened(T,s,a,h,b,r),col,x,y,z,r?1:a,r?1:h,r?1:b,rx,ry,rz);
  }
  const cyl=(...args)=>place(s.round,...args), ball=(...args)=>place(s.ball,...args);
  function legs(x,z,width,depth,h,t=.11,col=dark){
    for(const i of both)for(const j of both)box(col,x+i*width/2,h/2,z+j*depth/2,t,h,t);
  }
  function basin(x,y,z,width,depth){
    box(white,x,y+.03,z,width,.06,depth,.03);
    box(0xb3b9b5,x,y+.067,z,width-.2,.02,depth-.16);
    cyl(iron,x,y+.375,z-depth/2-.1,.065,.75,.065);
    box(iron,x,y+.73,z-depth*.32,.065,.065,depth*.36+.2);
    cyl(iron,x,y+.645,z-depth*.14,.064,.17,.064);
  }
  function books(x,y,z) {
    box(0x687267,x,y+.057,z,.91,.114,.66,0,0,.1);
    box(0xe7ddc6,x,y+.181,z,.84,.13,.53,0,0,-.08);
  }
  switch(kind) {
    case 'bed':
    case 'twin': {
      const twin=kind==='twin', n=twin?1:2, step=(W-.6)/n;
      box(edge,0,.34,0,W-.7,.68,D-.8);
      box(wood,0,.78,0,W,.56,D,.07);
      box(wood,0,2.21,.155-D/2,W,4.42,.31,.085);
      box(linen,0,2.91,.48-D/2,W-.36,2.45,.37,.16);
      box(white,0,1.415,.19,W-.28,.82,D-.5,.21);
      box(pale,0,1.84,1,W-.1,.43,D-2.18,.2);
      box(white,0,2.085,1.48-D/2+1.08,W-.12,.15,.79,.07);
      box(accent,0,2.08,D/2-1.26,W-.08,.13,1.35,.048);
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*step;
        box(white,x,2.22,-D/2+1.44,step-.05,.71,1.57,.32,.19);
        box(linen,x,2.32,-D/2+2.07,step*.7,.69,.82,.29,.26);
      }
      break;
    }
    case 'nightstand':
      box(edge,0,.2,0,1.5,.4,1.2);
      box(wood,0,1.02,-.045,1.8,1.36,1.41,.04);
      box(edge,0,1.06,.663,1.7,.028,.02);
      for(const h of [.86,1.48])box(gold,0,h,.701,.42,.035,.08);
      box(stone,0,1.76,-.045,1.8,.12,1.41);
      cyl(dark,0,1.9,-.15,.48,.16,.48);
      cyl(gold,0,2.34,-.15,.075,.85,.075);
      ball(white,0,2.81,-.15,.74,.74,.74);
      break;
    case 'chair':
    case 'sofa': {
      const solo=kind==='chair', n=solo?1:3, pitch=(W-.96)/n;
      legs(0,0,W-.68,D-.73,.59,.16,edge);
      box(wood,0,.59,0,W,.24,D,.075);
      box(linen,0,1.61,-D/2+.38,W,2.18,.76,.19);
      for(const i of both)box(linen,(W/2-.25)*i,1.24,.08,.5,1.19,D-.16,.17);
      for(let j=0;j<n;j++) {
        const x=(j-(n-1)/2)*pitch;
        box(linen,x,1.015,.36,pitch-.036,.65,D-.75,.18);
        box(linen,x,2.04,-D/2+1,pitch-.04,1.59,.67,.19,-.167);
      }
      if(!solo)for(const i of both)
        box(i<0?accent:pale,i*(W/2-1.16),1.99,.1,1.16,1.2,.44,.20,-.28,-.21*i,-.14*i);
      else box(accent,0,1.73,.135,1.58,.72,.46,.215,-.25);
      break;
    }
    case 'coffee':
      cyl(edge,0,.08,0,3.4,.16,1.77);
      for(const i of both)cyl(wood,i*.94,.68,0,.63,1.21,.63);
      cyl(wood,0,1.285,0,4.2,.225,2.4);
      books(-.84,1.399,.08); ball(accent,.66,1.58,-.14,.62,.47,.62);
      cyl(accent,.66,1.795,-.14,.32,.15,.32);
      break;
    case 'rug':
      box([0xc1b299,0xbd926f,0x8d967d,0x8b9d9d][v],0,.017,0,9,.034,7);
      box([0xd7ceba,0xdcbca0,0xb1b59e,0xc0cac4][v],0,.041,0,8.77,.014,6.77);
      for(const i of both) {
        for(let j=0;j<3;j++)box(j===1?white:linen,i*(4.08-j*.14),.053,0,.048,.01,6.73);
      }
      break;
    case 'dining': {
      const n=(w||W)>=12?4:(w||W)<8?2:3;
      box(wood,0,2.49,0,7.82,.22,3.87,.07);
      for(const i of both) {
        box(edge,2.49*i,1.2,0,.39,2.4,2.86);
        for(let j=0;j<n;j++){
          const x=7.35*((j+.5)/n-.5);
          cyl(dark,x,.69,i*2.54,.34,1.38,.34);
          box(linen,x,1.465,i*2.54,1.57,.31,1.58,.09);
          box(wood,x,2.19,i*3.31,1.67,1.51,.17,.07,.08*i);
        }
        cyl(dark,i*4.62,.69,0,.34,1.38,.34);
        box(linen,i*4.62,1.465,0,1.51,.31,1.73,.09);
        box(wood,i*5.34,2.19,0,.17,1.51,1.79,.07,0,0,-.08*i);
      }
      ball(accent,0,2.785,0,1.06,.39,1.06);
      cyl(edge,0,2.981,0,.72,.03,.72);
      break;
    }
    case 'desk':
      box(wood,0,2.48,-1.1,5,.18,2.3,.038);
      box(edge,-1.78,1.2,-1.05,1.25,2.4,2.02);
      box(dark,2.27,1.2,-1.1,.12,2.4,2.07);
      box(iron,.3,2.65,-1.59,1.01,.16,.63);
      box(steel,.3,3.1,-1.69,.18,1.12,.14);
      box(iron,.3,3.84,-1.61,2.18,1.29,.15,.06);
      box(glass,.3,3.84,-1.523,2.04,1.16,.05);
      box(0xbbb9ae,.25,2.608,-.55,1.38,.075,.47);
      books(-1.65,2.57,-1.18);
      cyl(iron,.33,.07,1.11,1.56,.14,1.56);
      cyl(iron,.33,.75,1.11,.22,1.5,.22);
      box(linen,.33,1.5,1.11,1.86,.32,1.79,.15);
      box(linen,.33,2.3,2,1.94,1.96,.34,.14,.07);
      break;
    case 'island': {
      box(edge,0,.19,-1.21,7.35,.38,2.49);
      box(wood,0,1.59,-1.21,7.61,2.55,2.83);
      box(stone,0,2.94,-.86,8,.19,3.78,.038);
      for(const i of both)box(stone,i*3.909,1.46,-.86,.18,2.92,3.78);
      const n=Math.max(2,Math.min(5,Math.round((w||W)/2.4)));
      for(let j=0;j<n;j++) {
        const x=7.39*((j+.5)/n-.5);
        legs(x,1.62,1.01,1.01,1.99,.085);
        box(gold,x,.75,1.10,1.04,.065,.065);
        cyl(linen,x,2.077,1.62,1.52,.29,1.52);
        box(wood,x,2.49,2.32,1.22,.89,.12,.054,.125);
      }
      ball(edge,-1.88,3.19,-.92,1.22,.45,1.22);
      for(const i of both)ball(accent,-1.88+i*.248,3.427,-.93+i*.127,.429,.42,.429);
      break;
    }
    case 'counter':
    case 'vanity': {
      const kit=kind==='counter',n=Math.max(2,Math.min(9,Math.round((w||W)/1.82)));
      box(edge,0,.18,-.105,W-.27,.36,D-.27);
      box(edge,0,1.56,-.102,W-.11,2.57,D-.225);
      for(let j=0;j<n;j++){
        const x=(W-.1)*((j+.5)/n-.5),a=(W-.1)/n-.034;
        box(wood,x,1.56,.837,a,2.53,.11);
        box(dark,x,2.55,.919,a*.41,.055,.043);
      }
      box(stone,0,2.93,0,W,.17,D,.023);
      if(kit) {
        basin(0,3.016,.12,2.36,1.32);
        box(stone,0,3.49,-.953,W,.94,.094);
        box(wood,-2.51,3.052,.042,1.23,.072,.82,.034,0,.135);
      } else {
        for(const x of (w||W)>5.75?[-1.16,1.16]:[0]) {
          basin(x,3.016,.1,1.76,1.24);
          box(gold,x,5.27,-.946,1.96,3.44,.108,.04);
          box(0xbbc7c5,x,5.27,-.882,1.846,3.29,.023);
        }
      }
      break;
    }
    case 'fridge':
      box(0x777b78,0,3.31,-.169,3,6.62,2.26,.058);
      for(const i of both) {
        box(steel,.747*i,4.364,1.061,1.469,4.457,.209,.06);
        box(dark,.144*i,3.801,1.226,.068,2.39,.126,.029);
      }
      box(steel,0,1.139,1.061,2.964,1.911,.209,.044);
      box(dark,0,1.82,1.226,2.44,.068,.126,.028);
      break;
    case 'range':
      box(steel,0,1.5,-.069,3,3,1.856,.043);
      box(iron,0,1.317,.871,2.75,1.78,.05);
      box(glass,0,1.31,.9,2.38,1.411,.04);
      box(dark,0,2.209,.936,2.66,.082,.11);
      box(iron,0,3.028,-.05,3,.062,1.9);
      for(const i of both)for(const j of both){
        cyl(0x73726e,i*.738,3.07,-.04+j*.45,.719,.032,.719);
        cyl(iron,i*.738,3.094,-.04+j*.45,.61,.023,.61);
        cyl(dark,i*(.64+.33*j),2.68,.922,.188,.127,.188,Math.PI/2);
      }
      break;
    case 'wardrobe':{
      const n=Math.max(2,Math.min(10,Math.ceil((w||W)/2)));
      box(edge,0,4,-.075,6,8,1.85);
      for(let j=0;j<n;j++) {
        const x=6*((j+.5)/n-.5);
        box(wood,x,4.06,.871,6/n-.033,7.812,.106);
        box(gold,x+(j%2?-1:1)*(3/n-.175),3.91,.96,.043,1.84,.067);
      }
      break;
    }
    case 'toilet':
      cyl(white,0,.493,.062,1.039,.986,1.693);
      ball(white,0,1.01,.258,1.52,.669,2.056);
      cyl(0xb9b7ad,0,1.28,.258,1.48,.105,2.04);
      cyl(white,0,1.367,.258,1.45,.107,2.02);
      box(white,0,1.343,-.931,1.54,1.928,.736,.119);
      box(pale,0,2.341,-.93,1.596,.137,.74,.066);
      cyl(steel,0,2.422,-.93,.194,.03,.194);
      break;
    case 'tub':
      place(s.pot,white,0,.907,.073,5.79,1.814,2.841);
      cyl(pale,0,1.85,.073,5.8,.09,2.84);
      cyl(0xb3cdcf,0,1.899,.073,5.19,.023,2.227);
      cyl(steel,1.899,1.919,.073,.197,.031,.197);
      cyl(gold,-1.653,1.272,-1.39,.091,2.544,.091);
      box(gold,-1.653,2.522,-.978,.091,.091,.897);
      break;
    case 'shower':
      box(stone,0,.087,0,4,.174,4);
      box(steel,0,.178,-1.51,2.91,.037,.156);
      for(const i of both){
        box(iron,i*1.917,3.74,1.919,.071,7.402,.071);
        box(iron,i*1.917,7.411,0,.071,.071,3.909);
      }
      box(iron,0,7.411,1.919,3.876,.071,.071);
      box(iron,-.055,3.74,1.919,.048,7.402,.048);
      box(iron,-1,0.227,1.919,1.909,.11,.071);
      box(iron,0,5.367,-1.89,.082,4.121,.082);
      box(iron,0,7.39,-1.145,.082,.082,1.57);
      cyl(iron,0,7.295,-.394,.945,.108,.945);
      cyl(gold,0,3.696,-1.79,.386,.19,.386,Math.PI/2);
      break;
    case 'plant':
      place(s.pot,v===3?stone:0xb29d84,0,.63,0,1.28,1.26,1.28);
      cyl(edge,0,1.267,0,1.12,.031,1.12);
      cyl(edge,0,2.4,0,.076,2.37,.076);
      for(let j=0;j<15;j++){
        const theta=j*2.39996, r=(j<10?.464:.274), h=1.756+j*.191;
        const m=place(s.leaf,[0x606e46,0x899461,0x647946,0x7c8a5e][j%4],Math.sin(theta)*r,h,Math.cos(theta)*r,.402,j<10?.952:1.086,.165);
        m.rotation.set(.859-j*.014,theta,0,'YXZ');
      }
      break;
    case 'lounger':{
      legs(0,.125,2.18,5.37,.91,.147,wood);
      box(wood,0,.844,0,2.6,.223,6.3,.065);
      box(linen,0,1.144,1.159,2.44,.38,3.943,.168);
      box(wood,0,1.696,-1.911,2.59,.172,2.575,.08,.614);
      box(linen,0,1.95,-1.73,2.433,.387,2.492,.144,.614);
      box(white,0,2.653,-2.107,1.933,.299,.703,.132,.614);
      break;
    }
    case 'car': {
      const paint=[0xe5e4dd,0x41525b,0x89918a,0xa99886][v];
      box(iron,0,1.296,0,5.644,1.087,15.71,.439);
      box(paint,0,2.19,0,6.083,1.929,16,.61);
      box(glass,0,3.513,-.562,5.579,2.437,9.429,1.084);
      box(paint,0,4.589,-.697,5.357,.446,7.761,.219);
      box(glass,0,4.812,-.56,4.522,.029,4.527);
      for(const i of both){
        box(paint,i*2.782,3.721,-.647,.089,1.457,.346);
        box(paint,i*3.058,3.31,2.61,.382,.302,.576,.14);
        box(white,i*2.014,2.274,7.895,1.157,.406,.196,.092);
        box(0x952e20,i*1.875,2.282,-7.898,1.511,.416,.197,.089);
        for(const j of both){
          cyl(iron,i*2.886,1.173,j*5.22,2.346,.622,2.346,0,0,Math.PI/2);
          cyl(steel,i*3.21,1.173,j*5.22,1.56,.065,1.56,0,0,Math.PI/2);
        }
      }
      box(iron,0,1.587,7.86,3.455,.612,.229,.1);
      break;
    }
    case 'fireplace':
      box(0xcbbda9,0,4.455,-.232,5.812,8.91,1.33);
      box(stone,0,.277,0,6,.554,1.8);
      box(iron,0,1.984,.478,4.371,2.841,.115);
      box(0x1e1d19,0,1.979,.548,4.089,2.564,.032);
      for(const i of both)box(edge,.34*i,1.005,.68,2.632,.203,.225,.076,0,0,.09*i);
      box(wood,0,4.08,.343,5.974,.297,1.076,.035);
      break;
  }
  return result;
}
