// Artwork uses world pixels. Static paper platforms and walls are cached.
window.createPaperBlastArt = function (canvas, sketch, invalidate) {
  'use strict';
  const E = window.PaperBlast;
  const scene = canvas.getContext('2d');
  const base = document.createElement('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lastBomb, lastAim, arc;
  function drawAim(c,state){
    if(!E.canAim(state)||!Number.isFinite(state.bomb.angle))return;
    const p=state.player, key=[state.bomb.angle,p.x.toFixed(2),p.vx.toFixed(2)].join('/');
    if(lastBomb!==state.bomb||lastAim!==key){
      lastAim=key;lastBomb=state.bomb;arc=E.trajectory(state);
    }
    c.save();
    for(const {x,y,grounded} of arc.slice(1)){
      c.beginPath();c.arc(x,y,grounded?16:4.5,0,2*Math.PI);
      c.fillStyle=grounded?'#fff1acbd':'#99502e';
      c.strokeStyle=grounded?'#974229':'#fffad9';
      c.lineWidth=grounded?4:2;c.fill();c.stroke();
      if(grounded){c.beginPath();c.arc(x,y,5,0,2*Math.PI);c.fillStyle='#a13828';c.fill();}
    }
    c.restore();
  }
  let cachedRoom = null, cachedSeed, sketchType = null;
  function load(src) {
    const img = new Image();
    img.onload = () => {
      cachedRoom = sketchType = null;
      invalidate();
    };
    img.src = src;
    return img;
  }
  const sheet = load('stationery.webp');
  const courier = load('courier-boop.webp');
  // Trimmed bounds on the transparent 1254px sheet, including the paper edges.
  const sprites = {
    flower:[32,55,267,260], stamp:[348,64,246,244], closed:[657,76,251,225], open:[967,39,246,276],
    pop:[31,364,249,244], gust:[335,414,283,181], echo:[662,355,242,270], pod:[985,358,215,254],
    fan:[36,673,249,249], bell:[352,655,244,264], flag:[674,655,231,286], tower:[1014,645,158,307],
    honey:[16,1059,296,73], sage:[326,1058,294,75], rose:[632,1056,297,78], blue:[942,1059,297,73]
  };
  const papers = ['honey','blue','rose','sage'];
  const inks = {pop:'#bd7029',gust:'#327b9f',echo:'#b04c60'};
  function sprite(c, key, x, y, w, h = w) {
    if (sheet.naturalWidth) c.drawImage(sheet, ...sprites[key], x-w/2, y-h/2, w, h);
  }
  function stroke(c, path, ink, width = 2, fill) {
    const p = new Path2D(path);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke(p);
  }
  function shade(c,x,y,w,h,color='#78441938') {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x,y,w,h,0,0,Math.PI*2);
    c.fill();
  }
  function check(c,x,y) {
    shade(c,x,y,11,11,'#51734c');
    stroke(c,`M${x-5} ${y}l4 4 7-9`,'#fffbe6',3);
  }
  function glint(c,x,y,r) {
    c.save();
    c.translate(x,y);
    c.scale(r,r);
    stroke(c,'M0 -1 Q.1 -.1 .72 0 Q.08 .18 0 1 Q-.15 .1 -.72 0 Q-.09 -.16 0 -1Z','#c97a25',.12,'#fff4ab');
    c.restore();
  }
  function ground(c,{x,y,w,h},random) {
    c.save();
    c.translate(x,y);
    const wash = c.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,'#d59653');
    wash.addColorStop(.14,'#ffe1a6');
    wash.addColorStop(.65,'#ffeec9');
    wash.addColorStop(1,'#f1d5a5');
    c.fillStyle=wash;
    c.fillRect(0,0,w,h);
    c.beginPath(); c.rect(0,0,w,h); c.clip();
    // Open edges of a book, with a few curling leaves between the pages.
    for(let i=0;i<7;i++) {
      const v=13+i*11;
      stroke(c,`M0 ${v} q${w*.32} ${random()*13-5} ${w} ${random()*9-4}`,'#b0824f61',1.1);
    }
    for(let i=0;i<w;i+=155) {
      const f = i + random()*48;
      stroke(c,`M${f} 58q26 -8 62 -4l-33 5Z`,'#ba824c60',1,'#fffae1');
      for(let j=0;j<6;j++)stroke(c,`M${f+32+j*3} 55l4 -3`,'#a176453b',1);
    }
    for(let i=0;i<w*3;i++)shade(c,random()*w,random()*h,1.8,.7,'#a2603024');
    stroke(c,`M0 0h${w}v8q${-w*.6} 3 ${-w} 1Z`,'#946032',2.6,'#ffebb6');
    stroke(c,`M0 0v${h}M${w} 0v${h}`,'#9e6d3e',5);
    c.restore();
  }
  function spine(c,{x,y,w,h},kind) {
    const solid=!kind, hard=kind==='hard';
    const [ink,face,light]=solid?['#536851','#8fa883','#d4deb3']:
      hard?['#9c4756','#df8591','#ffd8cf']:['#9f5e26','#efb05a','#ffebba'];
    c.save();
    c.translate(x,y);
    stroke(c,`M0 0h${w}v${h}H0Z`,ink,2,face);
    stroke(c,`M3 2v${h-4}M${w-4} 2v${h-4}`,light,2);
    if (solid) {
      for (const v of [6,12,h-12,h-6]) stroke(c,`M1 ${v}h${w-2}`,light,2.5);
    } else {
      c.setLineDash([4,4]);
      for(let v=0;v+28<=h;v+=28) {
        stroke(c,`M1 ${v}l${w-2} 14L1 ${v+28}`,ink,1.5,light);
      }
      c.setLineDash([]);
      shade(c,w/2,h/2,14,14,'#fffae6');
      sprite(c,hard?'echo':'pop',w/2,h/2,24);
    }
    c.restore();
  }
  function backdrop(room,seed) {
    if (cachedRoom===room && cachedSeed===seed && base.width===canvas.width && base.height===canvas.height) return;
    cachedRoom=room;
    cachedSeed=seed;
    base.width=canvas.width; base.height=canvas.height;
    const c=base.getContext('2d'), ch=room.chapter;
    c.scale(base.width/E.W,base.height/E.H);
    c.lineJoin='round';
    c.fillStyle='#fff5df'; c.fillRect(0,0,E.W,E.H);
    const random=E.seeded(seed+room.id);
    for(const b of room.ground)ground(c,b,random);
    for(const b of room.walls)spine(c,b);
    for(const {x,y,w,h} of room.platforms) {
      shade(c,x+w/2,y+h+3,w*.45,4);
      c.shadowColor='#854a24'; c.shadowBlur=2;
      if(sheet.naturalWidth) sprite(c,papers[ch],x+w/2,y+h/2,w+2,h+2);
      else { c.fillStyle='#e7af60';c.fillRect(x,y,w,h); }
      c.shadowBlur=0;
    }
    if(room.id>0) {
      stroke(c,'M6 487l16 -14h23v29H22Z','#87623e',1.7,'#fff1cd');
      stroke(c,'M36 487H17l8 7m-8-7 8-7','#755434',2.6);
    }
  }
  function gate(c,ready,final) {
    if(final) {
      sprite(c,'tower',915,392,89,174);
      if(ready) for(const dx of [-24,0,24])sprite(c,'pop',916+dx,310+Math.abs(dx)*.6,33);
    }
    if(!ready)spine(c,{x:866,y:430,w:22,h:90});
    shade(c,919,519,35,4);
    c.save();
    c.shadowColor='#803d18a0'; c.shadowBlur=3;
    sprite(c,ready?'open':'closed',919,ready?477:488,ready?77:68,ready?86:64);
    c.restore();
    if(ready) {
      check(c,919,493);
      for(const dx of [-28,0,28])glint(c,919+dx,417+Math.abs(dx)*.4,9);
    } else {
      stroke(c,'M916 490v-4a3 3 0 0 1 6 0v4M915 490h8v6h-8Z','#fff4cc',1.6,'#fff4cc');
    }
  }
  function devices(c,room,progress,time) {
    // In the mixed rooms, keep bells above the pinwheel and stamp. A short
    // pull cord still ends at each relay's exact position in the physics model.
    const pods=room.pods.map(p=>{
      const crowded=[room.stamp,...room.switches].some(o=>Math.hypot(o.x-p.x,o.y-p.y)<42);
      return {...p,y:crowded?p.y-23:p.y,anchor:p.y};
    });
    if(pods.length) {
      const target=room.switches.find(s=>s.type==='echo');
      c.setLineDash([4,6]);
      stroke(c,[...pods,target].map(({x,y},i)=>(i?'L':'M')+x+' '+y).join(' '),'#aa566a',2);
      c.setLineDash([]);
      for(const p of pods) {
        if(p.anchor!==p.y)stroke(c,`M${p.x} ${p.y}V${p.anchor}`,'#aa566a',1.5);
        sprite(c,'pod',p.x,p.y,28,32);
        if(progress.pods.includes(p.id))check(c,p.x,p.y-24);
      }
    }
    for(const {id,x,y,type} of room.switches) {
      const on=progress.switches.includes(id);
      c.save(); c.translate(x,y);
      if(type==='gust') {
        stroke(c,'M0 0l1 31','#916c45',4);
        if(on)c.rotate(time*.003);
        sprite(c,'fan',0,0,48);
      } else {
        if(on)c.rotate(Math.sin(time*.006)*.2);
        sprite(c,'bell',0,0,45,49);
      }
      c.restore();
      if(on)check(c,x+21,y-23);
    }
  }
  function blast(c,e) {
    const k=e.age/.6, radius=(e.relay?162:E.TYPES[e.type].radius)*Math.min(1,.12+1.5*k);
    const ink=inks[e.type];
    c.save(); c.translate(e.x,e.y); c.globalAlpha=1-k;
    if(e.type==='gust') {
      c.scale(e.facing,1);
      for(let i=-1;i<=1;i++) {
        const h=i*radius*.26;
        stroke(c,`M0 ${i*6} Q${radius*.65} ${h*.75-14} ${radius} ${h} q15 8 3 17q-10 2 -9 -7`,ink,3);
      }
    } else {
      for(let i=0;i<12;i++) {
        c.rotate(Math.PI/6);
        stroke(c,`M0 ${-radius*.53} l4 ${-radius*.24}`,ink,2.5);
        if(e.type==='pop' && i%2===0) sprite(c,'pop',0,-radius*.87,19-11*k);
        else glint(c,0,-radius*.94,9-5*k);
      }
      if(e.type==='echo') for(const r of [radius*.75,radius]) {
        c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.strokeStyle=ink;c.lineWidth=3;c.stroke();
      }
    }
    c.restore();
  }
  function actor(c,p,time) {
    const moving=p.grounded && Math.abs(p.vx)>10;
    const step=moving?Math.sin(time*.023):0;
    const h=canvas.clientWidth<520?63:56, w=h*167/220;
    c.save();
    const edge=w*.53;
    c.translate(Math.max(edge,Math.min(E.W-edge,p.x)),p.y+13);
    if(p.grounded)shade(c,0,0,20,3);
    c.scale(p.facing,1);
    c.translate(0,-Math.abs(step)*3);
    c.rotate(step*.07);
    c.shadowColor='#7b4029a6';
    c.shadowBlur=2;
    if(courier.naturalWidth)c.drawImage(courier,-w*.52,-h,w,h);
    else shade(c,0,-17,16,17,'#947139');
    c.restore();
  }
  function draw(state,now) {
    const room=E.ROOMS[state.room], progress=state.rooms[state.room];
    const c=scene,time=reduced.matches?0:now;
    backdrop(room,state.seed);
    c.setTransform(canvas.width/E.W,0,0,canvas.height/E.H,0,0);
    c.lineCap=c.lineJoin='round';
    c.drawImage(base,0,0,E.W,E.H);
    for(const b of room.barriers)if(!progress.broken.includes(b.id))spine(c,b,b.kind);
    gate(c,E.ready(state),room.id===23);
    const cp=room.checkpoint;
    sprite(c,'flag',cp.x-39,cp.y-18,46,62);
    if(state.checkpoint.x===cp.x)check(c,cp.x-42,cp.y-31);
    for(const s of room.seals)if(!progress.seals.includes(s.id)) {
      const y=s.y+Math.sin(time*.003+s.x)*2;
      sprite(c,'flower',s.x,y,39,38);
      glint(c,s.x+19,y-17,6);
    }
    if(!progress.stamp) {
      const {x,y}=room.stamp;
      c.save(); c.translate(x,y); c.rotate(.14);
      c.shadowColor='#895323'; c.shadowBlur=2;
      sprite(c,'stamp',0,0,46,46);
      c.restore();
    }
    devices(c,room,progress,time);
    for(const effect of state.effects)blast(c,effect);
    drawAim(c,state);
    actor(c,state.player,time);
    if(state.room===0 && state.frames<1100 && !state.blasts) {
      c.save();
      c.translate(state.player.x,state.player.y-64+Math.sin(time*.004)*2);
      stroke(c,'M-10 -8L0 1 10 -8','#fff8e2',7);
      stroke(c,'M-10 -8L0 1 10 -8','#77472d',3.5);
      c.restore();
    }
    if(state.bomb) {
      const {x,y,type,facing}=state.bomb;
      c.save();c.translate(x,y-6);c.scale(facing,1);
      shade(c,0,11,18,3);
      sprite(c,type,0,0,type==='gust'?39:30,type==='gust'?25:30);
      stroke(c,'M-17 -10l-7 -9M17 -10l7 -9',inks[type],3);
      c.restore();
    }
    if(sketchType!==state.type)illustrate(state.type);
  }
  function illustrate(type) {
    sketchType=type;
    const c=sketch.getContext('2d');
    c.setTransform(2,0,0,2,0,0);
    c.clearRect(0,0,240,123);
    c.lineCap=c.lineJoin='round';
    c.setLineDash([4,6]);
    stroke(c,type==='pop'?'M53 90Q89 -16 168 43':type==='gust'?'M56 85Q108 55 178 62':'M40 88L194 35',inks[type],1.8);
    c.setLineDash([]);
    if(type==='pop') {
      sprite(c,'honey',53,105,92,18);
      sprite(c,'pop',53,81,35);
      stroke(c,'M28 77l-9 -5M35 62l-6 -9M75 79l10 -3',inks.pop,2);
      if(courier.naturalWidth)c.drawImage(courier,143,6,75,99);
    } else if(type==='gust') {
      stroke(c,'M185 59v47','#937347',4);
      sprite(c,'fan',185,54,74);
      sprite(c,'gust',52,78,76,48);
      stroke(c,'M85 94q19 -11 48 -10M102 49q19 -11 38 -9',inks.gust,2);
    } else {
      sprite(c,'echo',40,88,48);
      sprite(c,'pod',97,68,28,33);
      sprite(c,'pod',140,53,28,33);
      sprite(c,'bell',196,41,57,62);
    }
  }
  return draw;
};
