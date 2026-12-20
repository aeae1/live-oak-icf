// Top-view architectural symbols. Coordinates in feet; the front faces +Z (+Y on the sheet).
export function symbol(kind, w, d, variant = 0) {
  if (!Number.isFinite(w) || !Number.isFinite(d) || w <= 0 || d <= 0) return '';
  const f = n => +n.toFixed(3);
  const ink = '#958b7b', paper = '#fffdf8', linen = '#efeade', oak = '#dfccb0',
        tile = '#e8eeeb', trim = '#c0b6a6', fabric = (['#eee7da','#d9b699','#c9cdb7','#faf7ef'])[+variant] || '#eee7da';
  const unit = Math.min(.076, w/16, d/16);
  const pad = unit*.6;
  const W = w-2*pad, H = d-2*pad;
  const pt = (a,b) => f(a*W)+','+f(b*H);
  let s = '';
  function rect(x,y,a,b,r=.03,fill=paper,stroke=ink,sw=unit) {
    s += `<rect x="${f(x*W)}" y="${f(y*H)}" width="${f(a*W)}" height="${f(b*H)}" rx="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/>`;
  }
  function oval(x,y,a,b,fill=paper,stroke=ink,sw=unit) {
    s += `<ellipse cx="${f(x*W)}" cy="${f(y*H)}" rx="${f(a*W)}" ry="${f(b*H)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/>`;
  }
  const circle = (x,y,r,fill=paper,stroke=ink,sw=unit) => oval(x,y,r/W,r/H,fill,stroke,sw);
  function path(p,fill='none',stroke=ink,sw=unit) {
    s += `<path d="${p}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/>`;
  }
  function poly(pts,fill='none',stroke=ink,sw=unit) {
    path('M'+pts.map(p=>pt(...p)).join('L') + (fill!=='none'?'Z':''),fill,stroke,sw);
  }
  const line = (x,y,a,b,stroke=ink,sw=unit)=>poly([[x,y],[a,b]],'none',stroke,sw);
  function seat(x,y,width,height,angle) {
    s+=`<g transform="translate(${pt(x,y)}) rotate(${angle})">`;
    const ww=f(width), hh=f(height);
    s+=`<rect x="${f(-ww/2)}" y="${f(-hh/2)}" width="${ww}" height="${hh}" rx=".22" fill="${linen}"/>`;
    const X = f(ww*.5), Y = f(hh*.5);
    path(`M${-X},${f(-Y*.23)} Q${-X},${-Y} ${f(-X*.58)},${-Y} H${f(X*.58)} Q${X},${-Y} ${X},${f(-Y*.23)}`, 'none',ink,unit*1.5);
    s+='</g>';
  }
  function basin(x,y,a,b) {
    rect(x,y,a,b,.12,paper);
    rect(x+.045*a,y+.07*b,.91*a,.86*b,.1,tile,trim,unit*.74);
    circle(x+.5*a,y+.59*b,Math.min(a*W,b*H)*.067,paper,ink,unit*.8);
    line(x+.5*a,y-.12*b,x+.5*a,y+.22*b,ink,unit*1.6);
  }
  switch(kind) {
    case 'bed': case 'twin': {
      const n = kind==='bed'?2:1;
      rect(0,0,1,1,.09,oak);
      rect(.023,.049,.954,.934,.18,paper);
      for(let i=0;i<n;i++) {
        const a=.86/n;
        rect(.085+i*a,.077,a-.03,.196,.18,paper);
      }
      rect(.015,.317,.97,.672,.15,fabric);
      rect(.012,.286,.976,.111,.09,paper);
      line(.04,.367,.96,.367,trim,unit*.75);
      rect(.012,.774,.976,.144,.06,'#ded5bf',trim,unit*.7);
      break;
    }
    case 'nightstand':
      rect(0,0,1,1,.06,oak);
      line(.06,.879,.94,.879);
      circle(.5,.455,Math.min(W,H)*.267,paper);
      circle(.5,.455,Math.min(W,H)*.104,linen,trim,unit*.8);
      break;
    case 'sofa': case 'chair': {
      const n=kind==='chair'?1:Math.max(2,Math.round(W/2.7)), edge=Math.min(.16,.51/W);
      rect(0,0,1,1,.2,fabric);
      for(let i=0;i<n;i++) {
        const a=(1-2*edge)/n, x=edge+i*a;
        rect(x,.214,a,.746,.14,fabric);
        rect(x,.04,a,.237,.14,paper);
      }
      rect(.004,.09,edge-.004,.897,.15,linen);
      rect(1-edge,.09,edge-.004,.897,.15,linen);
      break;
    }
    case 'coffee':
      rect(0,0,1,1,Math.min(W,H)*.25,oak);
      rect(.067,.109,.866,.782,.36,'none',trim,unit*.75);
      rect(.245,.31,.216,.36,.03,paper);
      line(.276,.318,.276,.66,trim,unit*.7);
      break;
    case 'rug':
      rect(0,0,1,1,.04,'#ebe4d6','#d5cbb7',unit*.8);
      rect(.04,.05,.92,.9,.03,'none','#d5cbb7',unit*.8);
      break;
    case 'dining': {
      const a=Math.min(W*.147,H*.236,1.66), ext=a*.84, count=Math.max(2,Math.min(6,Math.round((W-2*ext)/2.6)));
      for(let i=0;i<count;i++) {
        const x=(ext+(W-2*ext)*(i+.5)/count)/W;
        seat(x,a*.5/H,a,a,0); seat(x,1-a*.5/H,a,a,180);
      }
      seat(a*.5/W,.5,a,a,-90); seat(1-a*.5/W,.5,a,a,90);
      rect(ext/W,ext/H,1-2*ext/W,1-2*ext/H,.13,oak);
      rect((ext+.13)/W,(ext+.13)/H,1-(2*ext+.26)/W,1-(2*ext+.26)/H,.1,'none',trim,unit*.67);
      break;
    }
    case 'desk':
      seat(.5,.785,Math.min(1.78,.67*W),.43*H,180);
      rect(0,0,1,.593,.1,oak);
      rect(.226,.075,.548,.087,.05,linen);
      rect(.288,.297,.424,.137,.04,paper,ink,unit*.8);
      oval(.819,.35,.045,.063,paper,ink,unit*.8);
      break;
    case 'island': {
      const n=Math.max(2,Math.min(6,Math.round(W/2.35))), r=Math.min(.757,H*.145,W*.41/n);
      for(let i=0;i<n;i++) {
        const x=(i+.5)/n;
        circle(x,1-r/H,r,oak);circle(x,1-r/H,r*.8,linen,trim,unit*.7);
      }
      rect(0,0,1,.717,.09,paper);
      line(0,.54,1,.54,trim,unit*.77);
      rect(.036,.07,.928,.405,.07,'none',trim,unit*.67);
      break;
    }
    case 'counter':
      rect(0,0,1,1,0,paper);
      line(0,.117,1,.117,trim);
      {const bw = Math.min(.75,2.62/W);basin(.5-.5*bw,.263,bw,.59);}
      break;
    case 'fridge':
      rect(0,0,1,1,.069,tile);
      rect(.005,.8,.99,.18,.047,linen);
      line(.5,.803,.5,.979);line(.324,.923,.45,.923); line(.55,.923,.676,.923);
      break;
    case 'range':
      rect(0,0,1,1,.055,linen);
      rect(.046,.053,.908,.728,.06,paper);
      for (const x of [.27,.73]) for (const y of [.246,.59]) {
        const r = Math.min(W*.163,H*.14)*((x > .5) === (y > .45) ? .8 : 1);
        circle(x,y,r,linen);circle(x,y,r*.49,paper,trim,unit*.7);
      }
      for (let i=0;i<4;i++) circle(.228+.18*i,.892,Math.min(W,H)*.039,paper,ink,unit*.72);
      break;
    case 'wardrobe': {
      rect(0,0,1,1,.02,linen);
      line(.02,.44,.98,.44,trim);
      const count=Math.ceil(W/.56);
      for(let i=0;i<count;i++){
        const x=(i+.48)/count;
        line(x-.17/count,.149,x+.17/count,.777,trim,unit*.82);
      }
      line(0,.885,1,.885);break;
    }
    case 'vanity': {
      rect(0,0,1,1,.03,paper);
      const n=W>=5.7?2:1, bw=Math.min(.78/n,1.78/W);
      for(let i=0;i<n;i++)basin((i+.5)/n-.5*bw,.234,bw,.617);break;
    }
    case 'toilet':
      rect(.046,0,.908,.29,.083,paper);
      rect(.073,.04,.854,.18,.07,'none',trim,unit*.8);
      oval(.5,.622,.42,.378,paper);
      oval(.5,.642,.287,.258,tile,trim,unit*.79);
      break;
    case 'tub':
      rect(0,0,1,1,Math.min(W,H)*.43,paper);
      rect(.063,.113,.874,.774,Math.min(W,H)*.37,tile);
      circle(.192,.5,Math.min(W,H)*.043,paper,ink,unit*.74);
      line(.033,.5,.124,.5,ink,unit*1.5);
      break;
    case 'shower':
      rect(0,0,1,1,.03,tile);
      line(0,0,1,1,trim,unit*.67);line(1,0,0,1,trim,unit*.67);
      circle(.5,.5,Math.min(W,H)*.061,paper);
      line(.5,0,.5,.137);circle(.5,.162,Math.min(W,H)*.066,linen);
      line(.02,.973,.59,.973,ink,unit*1.28);break;
    case 'plant':
      oval(.5,.5,.307,.307,'#c6b696',ink);
      for(let i=0;i<11;i++) {
        const a=i*2.399963, r=.495-.19*(i/10), p=(radius,da=0)=>pt(.5+Math.cos(a+da)*radius,.5+Math.sin(a+da)*radius);
        path(`M${pt(.5,.5)} Q${p(r*.71,-.56)} ${p(r)} Q${p(r*.68,.53)} ${pt(.5,.5)}Z`, ['#a8b296','#c1c9b1','#b6c0a4'][i%3],'#859276',unit*.56);
      }
      break;
    case 'lounger':
      rect(0,0,1,1,.1,oak);
      rect(.064,.028,.872,.944,.1,fabric);
      rect(.064,.028,.872,.315,.1,linen);
      rect(.123,.054,.754,.136,.13,paper);
      break;
    case 'car':
      rect(.067,0,.866,1,.98,'#f4f2eb');
      for (const x of [0,.882]) rect(x,.627,.118,.053,.1,linen);
      poly([[.175,.289],[.133,.138],[.867,.138],[.825,.289]],tile);
      poly([[.174,.54],[.826,.54],[.876,.714],[.124,.714]],tile);
      for(const k of [0,1]) {
        const x=t=>k?1-t:t;
        poly([[x(.115),.203],[x(.17),.304],[x(.17),.534],[x(.115),.641]],tile);
        line(x(.12),.413,x(.17),.413);
        line(x(.157),.93,x(.285),.951);
        line(x(.158),.065,x(.271),.048);
      }
      line(.17,.817,.83,.817,trim,unit*.67);break;
    case 'fireplace':
      rect(0,0,1,1,.01,'#d5c8b6');
      rect(.118,.195,.764,.585,.03,'#877a6d');
      line(.12,.88,.88,.88);
      for(let i=0;i<5;i++) line(.23+i*.131,.41,.27+i*.131,.595,linen,unit*.84);
      break;
    default: return '';
  }
  return `<g transform="translate(${f(-W/2)} ${f(-H/2)})" stroke="${ink}" stroke-width="${f(unit)}" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
}
