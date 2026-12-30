(() => {
  'use strict';
  const localProgress = window.BooplandProgress({collection:{field:'works', limit:48, id:w=>w.charm+'/'+w.pearls.join('.'), valid:w=>valid(w)}});
  const $ = id => document.getElementById(id);
  const canvas=$('scene'), ctx=canvas.getContext('2d'), album=$('album');
  const A=Nacre, feed=window.BooplandFeed, i18n=window.BooplandI18n;
  const t=(key,data)=>i18n.t('pearl-bracelet.'+key,data);
  const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos, dist=Math.hypot;
  const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,k)=>a+(b-a)*k;
  const ease=k=>k*k*(3-2*k), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const key='boopland.pearl-bracelet.v1', capacity=48;
  const palettes=[
    [0,1,7,0,1,8], [0,0,2,4,0,5], [0,2,8,2,0,6],
    [0,3,5,0,3,8], [0,4,7,6,4,0], [0,1,5,0,5,3]
  ];
  const nests=[[-94,53],[-3,46],[91,54],[-143,101],[-48,103],[47,99],[139,101],
    [-100,153],[-3,151],[96,150],[-45,197],[44,197]];
  const count=nests.length;
  function fresh(shell) {
    const pearls=[...palettes[shell],...palettes[shell]];
    // A flower pearl turns up in a new spot, in one of the special nacre colours.
    pearls[11]=10+[3,4,5,6,7,8][Math.floor(Math.random()*6)];
    for(let i=pearls.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [pearls[i],pearls[j]]=[pearls[j],pearls[i]];
    }
    return {shell,pearls,phase:0,order:[],charm:shell,strokes:[]};
  }
  const integer=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  const valid=o=>o&&integer(o.shell,6)&&integer(o.charm,6)&&Array.isArray(o.pearls)&&o.pearls.length===count&&
    o.pearls.every(i=>integer(i,19)&&i%10<9);
  function validDraft(o) {
    return valid(o)&&integer(o.phase,5)&&Array.isArray(o.order)&&o.order.every(v=>integer(v,count))&&
      new Set(o.order).size===o.order.length&&o.order.length<=count&&(o.phase>=3?o.order.length===count:o.phase===2?o.order.length<count:!o.order.length)&&
      Array.isArray(o.strokes)&&o.strokes.every(s=>Array.isArray(s)&&s.length===4&&s.every(Number.isFinite));
  }
  let storage, saved, permanent=!feed;
  try {
    storage=feed?.storage??localProgress;
    saved=JSON.parse(storage.getItem(key));
  }catch {if(!storage) permanent=false}
  const works=Array.isArray(saved?.works)?saved.works.filter(valid).slice(0,capacity):[];
  let s=validDraft(saved?.draft)?saved.draft:fresh(feed?.pick(palettes.length)??0);
  let sound=saved?.sound!==false, view=null, page=0;
  let saveTimer;
  function save(setting) {
    clearTimeout(saveTimer);
    try {storage.setItem(key,JSON.stringify({works,draft:s,sound}),setting);permanent=!feed;}
    catch {permanent=false}
  }
  function later() {clearTimeout(saveTimer); saveTimer=setTimeout(save,160)}
  const phase=()=>view?5:s.phase;
  function current() {
    return view||{shell:s.shell,charm:s.charm,pearls:s.order.map(i=>s.pearls[i])};
  }

  // Short physical Foley sounds. The context is only created by a gesture.
  let audio, noise, lastBrush=0;
  function activate() {
    if(!sound || !window.AudioContext) return;
    try {
      if(!audio) {
        audio=new AudioContext();
        noise=audio.createBuffer(1,Math.round(audio.sampleRate*.36),audio.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      }
      if(audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {audio=null}
  }
  function tap(pitch=960,length=.138,volume=.035,rustle=false) {
    if(!sound||!audio||document.hidden) return;
    const now=audio.currentTime, g=audio.createGain();
    let src;
    if(rustle) {
      src=audio.createBufferSource(); src.buffer=noise;
      const band=audio.createBiquadFilter(); band.type='bandpass';
      band.frequency.value=pitch; band.Q.value=.85;
      src.connect(band).connect(g);
    } else {
      src=audio.createOscillator();
      src.frequency.setValueAtTime(pitch,now);
      src.frequency.exponentialRampToValueAtTime(pitch*.88,now+length);
      src.connect(g);
    }
    g.connect(audio.destination);
    g.gain.setValueAtTime(.00001,now); g.gain.linearRampToValueAtTime(volume,now+.006);
    g.gain.exponentialRampToValueAtTime(.00001,now+length);
    src.start(); src.stop(now+length+.01);
  }
  function clink(token) {
    const f=960+(token%10)*63;
    tap(f,.16,.033); tap(f*2.6,.075,.008); tap(480,.06,.02,true);
  }
  function audioLabel() {
    const name=t(sound?'mute':'listen');
    $('sound').setAttribute('aria-label',name); $('sound').title=name;
    $('sound').setAttribute('aria-pressed',String(sound));
  }
  $('sound').onclick=()=>{sound=!sound; audioLabel(); activate(); tap(); save('sound')};

  // All pointer coordinates, including fast strokes, are mapped into the same 520 x 490 drawing.
  let width,height,ratio,scale,cx,top;
  let pointer=null, frame=0, last=0, time=0, angle=0, spin=0, swing=0, swingSpeed=0;
  let lift=s.phase?1:0, curl=s.phase>=3?1:0, closed=s.phase===4?1:0;
  let sandFade=s.phase<2?1:0, focus=-1, particles=[], flights=new Map(), hover=-1;
  let sand, sites=[], clear=0;
  const originY=161;
  const position=i=>({x:nests[i][0],y:originY+nests[i][1]*.91});
  function measure() {
    const rect=canvas.getBoundingClientRect();
    width=rect.width; height=rect.height;
    ratio=Math.min(2.5,devicePixelRatio||1);
    canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio);
    scale=Math.min(width/520,height/490);
    cx=width*.5; top=(height-490*scale)*.5;
    wake();
  }
  function loc(ev) {
    const rect=canvas.getBoundingClientRect();
    return {x:(ev.clientX-rect.left-cx)/scale,y:(ev.clientY-rect.top-top)/scale};
  }
  function wake() {
    if(!frame&&!document.hidden) frame=requestAnimationFrame(draw);
  }
  function burst(x,y,n=7,grit=false) {
    if(reduced.matches) return;
    const many=Math.min(n,110-particles.length);
    for(let i=0;i<many;i++){
      const a=Math.random()*tau, r=23+Math.random()*125;
      particles.push({x,y,vx:cos(a)*r,vy:sin(a)*r-75,r:grit?1+Math.random()*2:3+Math.random()*6,
        grit,life:1,duration:grit?.28:.44+Math.random()*.32});
    }
    wake();
  }
  // Compute the part of each pointer segment that passed through a hit disk.
  function project(a,b,x,y) {
    const dx=b.x-a.x,dy=b.y-a.y;
    const k=limit(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1));
    return {k,d:dist(a.x+k*dx-x,a.y+k*dy-y)};
  }
  function wipe(a,b,restore=false) {
    let changed=false;
    for(const v of sites) {
      if(!v.off&&project(a,b,v.x,v.y).d<42){v.off=true; changed=true}
    }
    if(!changed&&!restore) return;
    A.erase(sand,a,b);
    clear=sites.filter(v=>v.off).length/sites.length;
    if(restore) return;
    s.strokes.push([a.x,a.y,b.x,b.y]); later();
    const now=performance.now();
    if(now-lastBrush>65){lastBrush=now; tap(1200,.133,.07,true)}
    burst(b.x,originY+b.y*.91,5,true);
    if(clear>=.72){
      s.strokes=[]; s.phase=2;
      const rare=s.pearls.findIndex(i=>i>=10), jewel=position(rare);
      burst(jewel.x,jewel.y,17); clink(s.pearls[rare]); save(); sync();
    } else setLabel();
  }
  function loadSand() {
    sand=A.sandLayer(); clear=0; sites=[];
    for(let y=19;y<223;y+=10) for(let x=-180;x<=180;x+=10) {
      if((x/182)**2+((y-110)/111)**2<=1) sites.push({x,y,off:false});
    }
    for(const [x,y,u,v] of s.strokes) wipe({x,y},{x:u,y:v},true);
  }
  function wipeWorld(a,b){
    const toShell=p=>({x:Math.round(p.x),y:Math.round((p.y-originY)/.91)});
    wipe(toShell(a),toShell(b));
  }
  // During collection order is chronological for undo. On the open loop and
  // in the jewelry box it is physical, so older drafts and works keep their shape.
  const pairSlot=i=>i%2?count-1-(i>>1):i>>1;
  function folded(order){
    const line=[];
    order.forEach((bead,i)=>{line[pairSlot(i)]=bead;});
    return line;
  }
  const unfolded=order=>order.map((_,i)=>order[pairSlot(i)]);
  function exchange(order,a,b,pairs){
    const other=count-1-a;
    [order[a],order[b]]=[order[b],order[a]];
    if(pairs&&other!==b)[order[other],order[count-1-b]]=[order[count-1-b],order[other]];
  }
  function togglePair(){
    if(phase()!==2)return;
    s.pair=!s.pair;
    if(!reduced.matches)s.order.forEach((bead,i)=>{
      flights.set(bead,{src:slot(s.pair?i:pairSlot(i),0),start:performance.now()});
    });
    tap();save();sync();
  }
  function collect(a,b) {
    const hits=[];
    for(let i=0;i<count;i++){
      if(s.order.includes(i)) continue;
      const p=position(i), h=project(a,b,p.x,p.y);
      if(h.d<Math.max(32,Math.min(42,21/scale))) hits.push({i,k:h.k,d:h.d});
    }
    hits.sort((p,q)=>p.k-q.k||p.d-q.d);
    for(const {i} of hits) {
      const src=position(i);
      burst(src.x,src.y,5); clink(s.pearls[i]); focus=-1;
      s.order.push(i);
      if(!reduced.matches) flights.set(i,{src,start:performance.now()});
    }
    if(!hits.length) return;
    if(s.order.length===count) {if(s.pair)s.order=folded(s.order);s.phase=3;sync()}
    else {setLabel(); $('undo').disabled=false}
    save(); wake();
  }
  function openShell() {
    if(phase()!==0) return;
    loadSand(); s.phase=1;
    tap(850,.34,.13,true); tap(385,.17,.042);
    save(); sync();
  }
  function unthread(){
    if(phase()===4) {s.order=[]; s.phase=2; angle=spin=0; lift=1; curl=closed=0}
    else if(s.order.length) {
      if(s.phase===3&&s.pair)s.order=unfolded(s.order);
      flights.delete(s.order.pop());s.phase=2;
    }
    focus=-1; hover=-1; tap(620); save(); sync();
  }
  function finish() {
    if(phase()!==3) return;
    const made=current();
    const same=o=>o.charm===made.charm&&o.pearls.every((v,i)=>v===made.pearls[i]);
    const duplicate=works.findIndex(same);
    if(duplicate>=0) works.splice(duplicate,1);
    works.unshift(made); works.length=Math.min(capacity,works.length);
    s.phase=4; angle=0; spin=0; swingSpeed=3;
    tap(1550,.2,.055); tap(360,.13,.045,true);
    burst(0,45,18); burst(0,390,12);
    save(); sync();
  }
  function resetArt() {
    angle=spin=swing=swingSpeed=0; pointer=null; particles=[]; flights.clear(); focus=hover=-1;
    lift=s.phase?1:0; curl=s.phase>=3?1:0; closed=s.phase===4?1:0; sandFade=s.phase<2?1:0;
  }
  function again() {
    s=fresh((s.shell+1)%palettes.length);
    resetArt(); tap(670); save(); sync();
  }
  function progressHint(){
    if(phase()===2&&s.order.length===count-1) return t('last');
    if(s.pair&&phase()===2)return t('weaving');
    if(s.pair&&phase()===3)return t('pairSwap');
    return t('hint'+phase());
  }
  function setLabel() {
    const p=phase();
    $('label').textContent=[
      t('shell'+s.shell),Math.min(99,Math.round(clear/.72*100))+'%',
      s.order.length+' / '+count,t('charm'+s.charm),permanent?t('kept'):feed?.saveNote||t('temporary'),
      view?t('shell'+view.shell)+' · '+t('charm'+view.charm):''
    ][p];
    if(p===2) {
      const token=s.pearls.find(i=>i>=10);
      if(token!=null) {
        const badge=document.createElement('canvas'), total=document.createElement('span');
        badge.width=badge.height=100;
        A.pearl(badge.getContext('2d'),token,50,50,44,false);
        total.textContent=$('label').textContent;
        $('label').replaceChildren(badge,t('rare'+(token%10)),total);
      }
    }
    $('hint').textContent=progressHint();
    canvas.setAttribute('aria-label',t('step'+p)+' · '+$('hint').textContent);
  }
  function choices() {
    const p=phase(), options=$('options');
    options.replaceChildren();
    if(p!==0&&p!==3) return;
    const shells=p===0;
    for(let i=0;i<6;i++){
      const b=document.createElement('button'), thumb=document.createElement('canvas');
      thumb.width=thumb.height=180;
      const c=thumb.getContext('2d'); c.lineCap='round'; c.lineJoin='round';
      if(shells) A.shell(c,i,90,34,.338,.43);
      else A.charm(c,i,90,20,2.28);
      b.append(thumb); options.append(b);
      b.title=t((shells?'shell':'charm')+i); b.setAttribute('aria-label',b.title);
      b.setAttribute('aria-pressed',String((shells?s.shell:s.charm)===i));
      b.onclick=()=>{
        if(shells) {s=fresh(i); lift=0; tap(540,.095)}
        else {s.charm=i; swingSpeed=4; burst(0,408,5); clink(i)}
        for(const el of options.children) el.setAttribute('aria-pressed',String(el===b));
        setLabel(); save(); wake();
      };
    }
  }
  function action(id,label,fn) {
    const el=$(id);
    el.hidden=!label; el.disabled=false; el.onclick=fn||null;
    el.querySelector('span').textContent=label?t(label):'';
  }
  function sync() {
    const p=phase();
    $('studio').dataset.phase=p;
    $('step').textContent=t('step'+p);
    $('count').textContent=works.length||'';
    $('steps').hidden=p>=4;
    [...$('steps').children].forEach((el,i)=>el.className=i===p?'now':i<p?'done':'');
    setLabel(); choices(); audioLabel();
    action('undo',[null,null,'undo','undo','redo','box'][p],p===5?openAlbum:unthread);
    $('undo').disabled=p===2&&!s.order.length;
    if(p===2)$('ok').setAttribute('aria-pressed',String(!!s.pair));
    else $('ok').removeAttribute('aria-pressed');
    action('ok',[null,null,'weave','clasp','again','resume'][p],p===2?togglePair:p===3?finish:p===4?again:()=>{
      view=null; resetArt(); sync();
    });
    if(album.open) showWorks();
    measure();
  }
  function showWorks(){
    const root=$('works'), pages=Math.ceil(works.length/6);
    root.replaceChildren();
    for(let i=page*6;i<Math.min(page*6+6,works.length);i++){
      const b=document.createElement('button'), thumb=document.createElement('canvas');
      thumb.width=thumb.height=340;
      const c=thumb.getContext('2d');
      c.setTransform(.68,0,0,.68,170,6);
      c.lineCap='round'; c.lineJoin='round';
      bracelet(c,works[i],1,1,0,0,true);
      b.append(thumb); root.append(b);
      b.setAttribute('aria-label',t('shell'+works[i].shell)+' · '+t('charm'+works[i].charm)+' '+(works.length-i));
      b.onclick=()=>{
        view=works[i]; album.close(); resetArt(); sync(); canvas.focus({preventScroll:true});
      };
    }
    $('note').textContent=!works.length?[t('empty'),(feed??window.BooplandStorage)?.saveNote].filter(Boolean).join(' · '):permanent?t('recent',{n:capacity}):feed?.saveNote||t('temporary');
    $('page').textContent=(page+1)+' / '+pages;
    $('prev').disabled=!page; $('next').disabled=page>=pages-1;
    $('pager').hidden=pages<2;
  }
  function openAlbum(){
    pointer=null; page=0; showWorks(); album.showModal();
  }
  $('box').onclick=openAlbum;
  $('closeBox').onclick=()=>album.close();
  $('prev').onclick=()=>{page--; showWorks()};
  $('next').onclick=()=>{page++; showWorks()};
  album.addEventListener('close',wake);
  window.addEventListener('boopland:languagechange',sync);

  // The same strand bends continuously from a shallow arc to an open loop.
  function knot(f,k=1,lock=0,rotation=0) {
    const arc=mix(1.04,tau-.31+.31*lock,k);
    const r=mix(446,164*(tau-.31+.31*lock),k)/arc;
    const a=(f-.5)*arc+rotation;
    return {x:r*sin(a),y:mix(459,382,k)+r*(cos(a)-1),a};
  }
  const slot=(i,k=1,lock=0,rotation=0)=>knot((i+.5)/count,k,lock,rotation);
  function bracelet(c,work,k,lock,rotation,pendant,thumb=false) {
    const render=s.phase>=3&&!view&&!thumb;
    const thread=new Path2D();
    for(let j=0;j<=80;j++){
      const a=knot(j/80,k,lock,rotation);
      if(!j)thread.moveTo(a.x,a.y); else thread.lineTo(a.x,a.y);
    }
    for(const [width,color] of [[5,'#a06e43'],[2.8,'#f5c568'],[1,'#fff2b0']]){
      c.lineWidth=width; c.strokeStyle=color; c.stroke(thread);
    }
    if(lock>.93){
      const p=knot(0,k,lock,rotation);
      A.clasp(c,p.x,p.y,.95,-rotation);
    } else {
      for(let i=0;i<2;i++) {
        const a=knot(i,k,lock,rotation);
        A.oval(c,a.x,a.y,8,8,null,'#96633e',4.7);
        A.oval(c,a.x,a.y,8,8,null,'#f3c55f',2.45);
      }
      if(k>.9) {
        A.glint(c,0,31,9+sin(time*.006)*2);
        if(!reduced.matches) {
          const pulse=(time/1500)%1;
          A.oval(c,0,59,37+pulse*10,18+pulse*7,null,'rgba(181,108,54,'+(.65-.65*pulse)+')',1.6);
        }
      }
    }
    for(let i=1;i<count;i++) {
      const p=knot(i/count,k,lock,rotation);
      A.gold(c,p.x,p.y,mix(4.2,8.6,k));
    }
    const weaving=!thumb&&!view&&s.phase===2&&s.pair;
    if(weaving){
      const target=slot(pairSlot(s.order.length),k);
      A.oval(c,target.x,target.y,18,18,'#fff8e0','#287e71',2.8);
      A.glint(c,target.x,target.y,10);
    }
    const drawBead=i=>{
      const token=work.pearls[i];
      const p=slot(weaving?pairSlot(i):i,k,lock,rotation);
      let x=p.x,y=p.y,r=mix(16,34.5,k)*(token>=10?1.055:1);
      if(!thumb&&!view) {
        const fl=flights.get(s.order[i]);
        if(fl){
          const t=limit((time-fl.start)/358),u=1-(1-t)**2;
          x=mix(fl.src.x,p.x,u); y=mix(fl.src.y,p.y,u)-sin(t*pi)*75;
          r=mix(26,r,u)+sin(t*pi)*4;
          if(t===1) flights.delete(s.order[i]);
        }
        if(render&&pointer?.bead===i&&pointer.moved) {x=pointer.last.x; y=pointer.last.y; r+=4}
        if(render&&(hover===i||focus===i||s.pair&&pointer?.moved&&count-1-i===hover)) A.oval(c,x,y,r+4,r+4,null,'#3d7f72',2.6);
      }
      A.pearl(c,token,x,y,r);
    };
    for(let i=0;i<work.pearls.length;i++){
      if(!render||pointer?.bead!==i) drawBead(i);
    }
    if(render&&pointer?.bead>=0)drawBead(pointer.bead);
    if(k>.04){
      const a=knot(.5,k,lock,rotation);
      A.charm(c,work.charm,a.x,a.y,k*1.34,pendant);
    }
    if(k===1&&lock===1&&!thumb) {
      const idx=work.pearls.findIndex(x=>x>=10);
      const p=slot(idx,1,1,rotation);
      A.glint(c,p.x+24,p.y-24,8+sin(time*.005)*2);
    }
  }
  function tray(c) {
    const z=ease(lift), y=mix(72,originY,z), lid=Math.cos(lift*pi);
    const baseHeight=mix(1.23,.91,z);
    A.shadow(c,0,y+baseHeight*218,239,57,.27);
    A.scatter(c,s.shell,-126,y+baseHeight*218,.88);
    A.scatter(c,s.shell+1,163,y+baseHeight*197,.72);
    if(lid<0) A.shell(c,s.shell,0,y+16,1,lid*.58,true);
    A.shell(c,s.shell,0,y,1,baseHeight,true);
    if(lift>.25) {
      A.at(c,0,y,1,baseHeight,0,()=>{
        for(let i=0;i<count;i++) {
          if(s.order.includes(i)) continue;
          const [x,u]=nests[i], special=s.pearls[i]>=10;
          const r=special?27+sin(pi*sandFade)*9:24.5;
          if(focus===i) A.oval(c,x,u,r+6,r+6,null,'#407d70',2.5);
          A.pearl(c,s.pearls[i],x,u,r);
          if(special&&phase()===2) A.glint(c,x+22,u-19,7+2*sin(time*.006));
        }
        if(sandFade>0&&sand) {
          c.globalAlpha*=sandFade;
          c.drawImage(sand.canvas,-223,-4,446,252);
        }
      });
    }
    if(lid>0) A.shell(c,s.shell,0,y-5,1.034,baseHeight*lid,false);
    if(phase()===0&&lift<.08&&!pointer){
      A.glint(c,-179,96,10+1.4*cos(time*.004));
      A.glint(c,192,162,14+2*sin(time*.004));
      A.glint(c,208,141,6);
      const bob=sin(time*.004)*5;
      A.at(c,0,229+bob,1,1,0,()=>{
        const stroke='M-22 -11Q-12 -24 0 -31Q8 -27 21 -11M0 -28Q-2 -7 0 21 M0 32L0 37';
        A.path(c,stroke,null,'#fff8e5',10);
        A.path(c,stroke,null,'#8a553f',4.2);
      });
    }
  }
  function advance(x,target,step) {
    if(reduced.matches) return target;
    return x+limit(target-x,-step,step);
  }
  function draw(stamp){
    frame=0;
    if(document.hidden||album.open||!scale) return;
    if(!pointer&&!particles.length&&!flights.size&&!spin&&stamp-last<30&&!reduced.matches){
      wake(); return;
    }
    const dt=limit((stamp-last)/1000,.001,.05);
    last=stamp; time=reduced.matches?0:stamp;
    const p=phase();
    if(p!==0||!pointer) lift=advance(lift,p?1:0,dt*2.8);
    sandFade=advance(sandFade,p<2?1:0,dt*3.5);
    const flying=p===3&&flights.size>0;
    if(!flying) curl=advance(curl,p>=3?1:0,dt*1.68);
    closed=advance(closed,p>=4?1:0,dt*3.7);
    if(p>=4&&!pointer){
      angle+=spin*dt; spin*=Math.exp(-dt*3.4);
      if(Math.abs(spin)<.004||reduced.matches) spin=0;
    }
    swingSpeed+=(-65*swing-7.7*swingSpeed+spin*2)*dt;
    swing=limit(swing+swingSpeed*dt,-.65,.65);
    if(reduced.matches) swing=swingSpeed=0;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.translate(cx,top); ctx.scale(scale,scale); ctx.lineCap='round'; ctx.lineJoin='round';
    if(p!==5&&curl<1) {
      ctx.save(); ctx.globalAlpha=1-ease(limit(curl*2.4)); tray(ctx); ctx.restore();
    }
    if(p>=2) bracelet(ctx,current(),p===5?1:ease(curl),p===5?1:ease(closed),angle,swing);
    for(const v of particles) {
      v.x+=v.vx*dt; v.y+=v.vy*dt; v.vy+=(v.grit?485:195)*dt; v.life-=dt/v.duration;
      ctx.globalAlpha=limit(v.life*2);
      if(v.grit) A.oval(ctx,v.x,v.y,v.r,v.r*.8,'#d8a665');
      else A.glint(ctx,v.x,v.y,v.r*limit(v.life*2));
    }
    ctx.globalAlpha=1;
    particles=particles.filter(v=>v.life>0);
    const moving=pointer||particles.length||flights.size||spin||Math.abs(swing)+Math.abs(swingSpeed)>.002||
      lift!==(p?1:0)||sandFade!==(p<2?1:0)||curl!==(p>=3?1:0)||closed!==(p>=4?1:0);
    if(moving||!reduced.matches&&p!==1) wake();
  }
  function beadAt(p) {
    for(let i=0;i<count;i++){
      const a=slot(i);
      if(dist(p.x-a.x,p.y-a.y)<42)return i;
    }
    return -1;
  }
  function swap(a,b,pairs=false) {
    if(a<0||b<0||a===b)return;
    exchange(s.order,a,b,pairs);
    if(pairs&&count-1-a!==b){
      const mate=slot(count-1-b);burst(mate.x,mate.y,6);
    }
    const p=slot(b);
    burst(p.x,p.y,7); clink(s.pearls[s.order[b]]); save();
  }
  canvas.addEventListener('pointerdown',ev=>{
    if(pointer||ev.button!==0||!scale) return;
    const at=loc(ev), p=phase();
    activate(); canvas.setPointerCapture(ev.pointerId);
    pointer={id:ev.pointerId,phase:p,start:at,last:at,moved:false,stamp:ev.timeStamp};
    if(p===1) {lift=1; wipeWorld(at,at)}
    if(p===2) collect(at,at);
    if(p===3) {
      pointer.bead=beadAt(at);
      pointer.clasp=Math.abs(at.x)<60&&at.y<102;
    }
    if(p>=4)spin=0;
    wake();
  });
  function move(ev) {
    if(ev.pointerId!==pointer?.id||pointer.phase!==phase())return;
    const b=loc(ev), a=pointer.last, p=pointer.phase;
    if(dist(b.x-pointer.start.x,b.y-pointer.start.y)>8) pointer.moved=true;
    if(p===0) {
      lift=limit((pointer.start.y-b.y)/142);
      if(lift>=.94) openShell();
    } else if(p===1) wipeWorld(a,b);
    else if(p===2) collect(a,b);
    else if(p===3) hover=pointer.bead>=0?beadAt(b):-1;
    else if(p>=4) {
      let delta=(b.x-a.x)/133;
      if(dist(a.x,a.y-218)>77&&dist(b.x,b.y-218)>77) {
        const diff=Math.atan2(b.x,b.y-218)-Math.atan2(a.x,a.y-218);
        delta=Math.atan2(sin(diff),cos(diff));
      }
      if(Math.abs(delta)>.0005){
        const before=Math.floor(angle*count/tau);
        angle+=delta;
        spin=limit(spin*.52+delta*480/Math.max(8,ev.timeStamp-pointer.stamp),-8,8);
        swingSpeed=limit(swingSpeed+delta*7,-8,8);
        if(before!==Math.floor(angle*count/tau)) tap(855+Math.random()*100,.084,.016);
        pointer.stamp=ev.timeStamp;
      }
    }
    pointer.last=b; wake();
  }
  canvas.addEventListener('pointermove',ev=>{
    if(ev.pointerId!==pointer?.id)return;
    const batch=ev.getCoalescedEvents?.();
    if(batch?.length)batch.forEach(move); else move(ev);
  });
  function release(ev) {
    if(ev.pointerId!==pointer?.id)return;
    if(ev.type==='pointerup'){
      move(ev);
      const grip=pointer;
      if(grip.phase===phase()) {
        if(grip.phase===0&&(lift>.32||!grip.moved))openShell();
        if(grip.phase===3){
          if(grip.clasp&&!grip.moved)finish();
          else if(grip.bead>=0){
            if(grip.moved) {swap(grip.bead,hover,s.pair); focus=-1}
            else if(focus>=0){swap(focus,grip.bead); focus=-1}
            else {focus=grip.bead; tap(790)}
          }
        }
        if(grip.phase>=4){
          if(!grip.moved){
            spin=reduced.matches?0:2.2; angle+=reduced.matches?tau/count:0;
            swingSpeed=3; tap(1160); burst(grip.last.x,grip.last.y,4);
          } else if(ev.timeStamp-grip.stamp>130) spin=0;
        }
      }
    }
    pointer=null; hover=-1; wake();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release);
  canvas.addEventListener('keydown',ev=>{
    if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
    const dir=['ArrowRight','ArrowDown'].includes(ev.key)?1:['ArrowLeft','ArrowUp'].includes(ev.key)?-1:0;
    if(!dir&&!['Enter',' '].includes(ev.key))return;
    ev.preventDefault(); activate();
    const p=phase();
    if(p===0){
      if(dir)$('options').children[(s.shell+dir+6)%6].click();
      else openShell();
    } else if(p===1){
      const v=sites.find(o=>!o.off);
      if(v)wipe({x:-198,y:v.y+25},{x:198,y:v.y+25});
    } else if(p===2){
      let i=focus;
      do {i=(i+(dir||1)+count)%count} while(s.order.includes(i));
      if(dir)focus=i;
      else {const b=position(focus>=0?focus:i); collect(b,b)}
    } else if(p===3) {
      if(dir)$('options').children[(s.charm+dir+6)%6].click();
      else if(!ev.repeat)finish();
    } else {
      angle+=(dir||1)*tau/count; swingSpeed=4; tap(930);
    }
    wake();
  });
  function rest(){
    pointer=null; hover=-1; spin=0;
    cancelAnimationFrame(frame); frame=0; save();
    audio?.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>document.hidden?rest():wake());
  window.addEventListener('pagehide',rest);
  window.addEventListener('pageshow',wake);
  window.addEventListener('resize',measure);
  reduced.addEventListener?.('change',()=>{flights.clear();particles=[];wake()});
  new ResizeObserver(measure).observe(canvas);
  document.addEventListener('pointerdown',activate,{passive:true});
  // Chrome may suppress the first synthetic click immediately after a flick.
  // A deliberate single-finger tap on a tool should still work on that frame.
  let finger;
  document.addEventListener('touchstart',ev=>{
    const button=ev.target.closest('button');
    finger=button&&ev.touches.length===1?{button,start:ev.touches[0]}:null;
  },{passive:true});
  document.addEventListener('touchend',ev=>{
    const tap=finger; finger=null;
    if(!tap||!ev.cancelable||ev.touches.length||ev.target.closest('button')!==tap.button)return;
    const end=ev.changedTouches[0];
    if(dist(end.clientX-tap.start.clientX,end.clientY-tap.start.clientY)>12)return;
    ev.preventDefault();
    tap.button.click();
  },{passive:false});
  if(s.phase===1)loadSand();
  sync();
})();

