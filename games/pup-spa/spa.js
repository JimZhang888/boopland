(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    levels:['dogs'],
    collection:{field:'photos', limit:80, id:p=>p.id+'/'+p.scarf+'/'+p.clip, valid:p=>recordOK(p)}
  });
  const el=id=>document.getElementById(id), play=el('play'), album=document.querySelector('dialog');
  const i18n=window.BooplandI18n, t=k=>i18n.t('pup-spa.'+k);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland:pup-spa:v1', feed=window.BooplandFeed;
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  const index=(v,max=3)=>Number.isInteger(v)&&v>=0&&v<=max;
  const recordOK=p=>p&&index(p.id)&&index(p.scarf)&&(index(p.clip)||p.clip===-1);
  // A stroke across the crown styles the fringe. A downward pass smooths it out.
  function fringe(dx,dy){
    if(Math.max(Math.abs(dx),Math.abs(dy))<26)return null;
    if(Math.abs(dy)>Math.abs(dx))return dy<0?2:0;
    return dx<0?1:3;
  }
  function start(id){
    return {id,step:0,q:PupArt.spots(id).map(()=>0),tuft:0,scarf:id,clip:-1};
  }
  let store, saved;
  try{
    store=feed?.storage??localProgress;
    saved=JSON.parse(store.getItem(key));
  }catch{saved=null}
  const dogs=Array.from({length:4},(_,id)=>{
    const p=saved?.dogs?.[id], fresh=start(id);
    if(recordOK(p)&&p.id===id&&index(p.step,4)&&Array.isArray(p.q)&&p.q.length===fresh.q.length&&
       p.q.every(v=>Number.isFinite(v)&&v>=0&&v<=1))return {...p,tuft:index(p.tuft)?p.tuft:0};
    return fresh;
  });
  const photos=Array.isArray(saved?.photos)?saved.photos.filter(recordOK).slice(0,80):[];
  let active=feed?.pick(dogs.length)??(index(saved?.active)?saved.active:0);
  let s, pointer=null, time=0, last=0, lastFX=0, idle=0, transition=0, view=-1, frame=0;
  let hintIndex=0, lastProgress=-1, stored=!!store;
  function save(){
    if(!store)return;
    try{store.setItem(key,JSON.stringify({dogs,active,photos}));stored=true}
    catch{stored=false}
  }
  const groups={dog:'pups',clip:'clips',scarf:'scarves'};
  function tile(type,i){
    const canvas=document.createElement('canvas');
    canvas.width=180;canvas.height=type==='dog'?142:180;
    PupArt.button(canvas,type,i,-1);
    canvas.setAttribute('aria-hidden','true');
    return canvas;
  }
  for(let i=0;i<4;i++){
    const li=document.createElement('li');
    li.append(tile('step',i),document.createElement('span'));
    el('steps').append(li);
    for(const type of Object.keys(groups)){
      const btn=document.createElement('button');
      btn.append(tile(type,i));
      if(type==='dog')btn.append(document.createElement('span'));
      btn.addEventListener('click',()=>{
        if(type==='dog'){
          if(active!==i)select(i);
          else hearts(300,115);
        }else{
          s[type]=type==='clip'&&s.clip===i?-1:i;
          dogs[active][type]=s[type];
          hearts(type==='clip'?410:301,type==='clip'?110:385);
          refresh();save()
        }
      });
      el(groups[type]).append(btn);
    }
  }
  function refresh(){
    wake();
    const phase=Math.min(s.step,3);
    for(const [type,id] of Object.entries(groups)){
      [...el(id).children].forEach((b,i)=>{
        const name=t(type+i);
        b.title=name;b.setAttribute('aria-label',name);
        b.setAttribute('aria-pressed',String((type==='dog'?active:s[type])===i));
        if(type==='dog')b.lastChild.textContent=name;
      })
    }
    [...el('steps').children].forEach((li,i)=>{
      li.lastChild.textContent=t('s'+i);
      if(i===phase)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
      PupArt.button(li.firstChild,'step',i,i<s.step?1:i===phase?s.progress:-1);
    });
    play.setAttribute('aria-label',t('dog'+active)+' · '+t('s'+phase));
    el('hint').textContent=t('h'+s.step);
    el('pups').hidden=phase===3;
    el('dress').hidden=s.step!==3;el('after').hidden=s.step!==4;
    el('book').lastElementChild.textContent=photos.length||'';
    if(album.open)show(view);
  }
  function select(id){
    if(pointer!==null)end();
    active=id;
    s={...dogs[id],spots:PupArt.spots(id),tx:300,ty:200,ux:0,uy:0,down:false,
      progress:0,stroke:0,pet:0,shake:0,cue:null,bits:[]};
    transition=0;idle=time-1600;hintIndex=2;lastProgress=-1;
    measure();refresh();save()
  }
  function measure(){
    s.progress=s.step<3?s.q.reduce((a,b)=>a+b,0)/s.q.length:0;
    if(lastProgress!==Math.round(s.progress*100)&&s.step<3){
      lastProgress=Math.round(s.progress*100);
      PupArt.button(el('steps').children[s.step].firstChild,'step',s.step,Math.min(.995,s.progress));
    }
    if(s.step<3&&!transition&&s.progress>.94&&Math.min(...s.q)>.34){
      transition=time+(reduced.matches?60:420);
      s.q.fill(1);s.cue=null;s.progress=1;
      hearts(300,106);
      for(let i=0;i<10;i++)bit('star',115+i*41,124+Math.random()*164);
    }
  }
  function advance(){
    s.step++;s.q.fill(0);s.progress=0;s.stroke=0;
    dogs[active].step=s.step;
    if(s.step===2){
      s.shake=reduced.matches?0:1;
      for(let i=0;i<18;i++)bit('drop',300+(Math.random()-.5)*320,166+Math.random()*112);
    }
    lastProgress=-1;transition=0;idle=time-800;hintIndex=2;
    refresh();save()
  }
  function bit(kind,x,y){
    if(s.bits.length>55||reduced.matches&&s.bits.length>4)return;
    const splash=kind==='drop';
    s.bits.push({kind,x,y,r:splash?3+Math.random()*4:5+Math.random()*10,
      life:1,dx:(Math.random()-.5)*(splash?334:90),dy:-(45+Math.random()*(splash?166:68))});
  }
  function hearts(x,y){
    wake();
    for(let i=0;i<5;i++)bit(i%2?'star':'heart',x+(Math.random()-.5)*89,y+Math.random()*24)
  }
  // Integrate travelled distance in short segments so a fast swipe still leaves a continuous trail.
  function work(x,y,amount){
    if(transition)return;
    if(s.step>=3){
      if(((x-300)/233)**2+((y-201)/170)**2<1||Math.abs(x-300)<160&&y>323&&y<470){
        s.pet=1;
        if(time-lastFX>128){
          bit('heart',x+(Math.random()-.5)*72,y-20);lastFX=time;
        }
      }
      return;
    }
    const brush=[85,97,110][s.step];
    let hit=false;
    s.spots.forEach(([a,b],i)=>{
      // Keep the muzzle accessible to the brush without painting over the eyes and nose.
      const d=Math.hypot(x-300-a,y-220-(i===5?-12:i===10?83:b));
      if(d>=brush)return;
      hit=true;
      const strength=Math.min(1,(1-d/brush)*1.8);
      s.q[i]=Math.min(1,s.q[i]+strength*amount);
    });
    if(!hit)return;
    s.stroke=1;
    if(time-lastFX>42){
      const kind=['bubble','drop','star'][s.step];
      bit(kind,x+(Math.random()-.5)*68,y+(Math.random()-.5)*44);
      if(s.step===1)bit(kind,x,y);
      lastFX=time;
    }
    measure();
  }
  function style(tuft){
    if(s.tuft===tuft||tuft===null)return;
    s.tuft=dogs[active].tuft=tuft;
    bit('star',300+(tuft===2?0:(tuft-2)*26),72);
    wake();
  }
  let combX=0,combY=0;
  function point(e){
    const r=play.getBoundingClientRect();
    const x=(e.clientX-r.left)*600/r.width,y=(e.clientY-r.top)*534/r.height;
    if(s.down&&e.type==='pointermove'){
      const dx=x-s.tx,dy=y-s.ty,len=Math.hypot(dx,dy);
      if((s.step===2||s.step===3)&&Math.abs(x-300)<136&&y>24&&y<178){
        const side=fringe(combX+=dx,combY+=dy);
        if(side!==null){
          style(side);
          combX=combY=0;
        }
      }else combX=combY=0;
      const n=clamp(Math.ceil(len/12),1,100);
      for(let i=1;i<=n;i++)work(s.tx+dx*i/n,s.ty+dy*i/n,len/n/[174,130,148][Math.min(2,s.step)]);
    }
    s.tx=x;s.ty=y;wake();
  }
  function end(e){
    if(e&&e.pointerId!==pointer)return;
    const held=pointer;pointer=null;
    if(held!==null&&play.hasPointerCapture(held))play.releasePointerCapture(held);
    s.down=false;idle=time;s.cue=null;save();wake()
  }
  play.addEventListener('pointerdown',e=>{
    if(pointer!==null||e.button!==0)return;
    e.preventDefault();
    combX=combY=0;pointer=e.pointerId;play.setPointerCapture(pointer);
    point(e);s.down=true;s.cue=null;idle=time;work(s.tx,s.ty,.29);
  });
  play.addEventListener('pointermove',e=>{
    if(pointer===e.pointerId||pointer===null&&e.pointerType==='mouse')point(e)
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])play.addEventListener(type,end);
  play.addEventListener('contextmenu',e=>e.preventDefault());
  play.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(pointer!==null)return;
    if(s.step===2||s.step===3){
      const side=['ArrowDown','ArrowLeft','ArrowUp','ArrowRight'].indexOf(e.key);
      if(side>=0){e.preventDefault();style(side);save();return}
    }
    if(!['Enter',' '].includes(e.key))return;
    e.preventDefault();
    if(e.repeat)return;
    const [x,y]=s.step<3?s.spots[s.q.indexOf(Math.min(...s.q))]:[0,-77];
    s.tx=300+x;s.ty=220+y;work(s.tx,s.ty,.96);
    s.cue=[s.tx,s.ty];idle=time;save();wake();
  });
  let lastPaint=0;
  function wake(){
    if(!frame&&!document.hidden&&!album.open)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(document.hidden||album.open)return;
    const dt=last?clamp(now-last,0,48):0;last=now;time+=dt;
    if(transition&&time>=transition)advance();
    if(s.down)work(s.tx,s.ty,dt*[.0015,.0028,.0023,.001,.001][s.step]);
    const idleTime=time-idle;
    if(!s.down&&!transition&&s.step<3&&idleTime>1380){
      if(!s.cue||s.q[hintIndex]>.8){
        if(s.progress>0)hintIndex=s.q.indexOf(Math.min(...s.q));
        const [x,y]=s.spots[hintIndex];s.cue=[300+x,220+y]
      }
    }else if(!s.down&&idleTime>370)s.cue=null;
    const focus=s.down?[s.tx,s.ty]:s.cue||[s.tx,s.ty];
    const lerp=Math.min(1,dt*.011);
    s.ux+=(clamp((focus[0]-300)/155,-1,1)-s.ux)*lerp;
    s.uy+=(clamp((focus[1]-220)/141,-1,1)-s.uy)*lerp;
    s.stroke=Math.max(0,s.stroke-dt/650);
    s.shake=Math.max(0,s.shake-dt/690);
    s.pet=Math.max(0,s.pet-dt/1180);
    s.bits=s.bits.filter(p=>{
      p.life-=dt/(p.kind==='bubble'?1220:840);
      if(!reduced.matches){
        p.x+=p.dx*dt/1000;p.y+=p.dy*dt/1000;
        if(p.kind==='drop')p.dy+=.57*dt;
      }
      return p.life>0
    });
    // Finish drying, hints, and eye tracking even when decorative motion is off.
    const tracking=Math.abs(clamp((focus[0]-300)/155,-1,1)-s.ux)>.002 ||
      Math.abs(clamp((focus[1]-220)/141,-1,1)-s.uy)>.002;
    const active=s.down||transition||s.stroke||s.shake||s.pet||s.bits.length||tracking;
    if(active||reduced.matches||now-lastPaint>=40){
      PupArt.draw(play,s,reduced.matches?0:time);
      lastPaint=now;
    }
    if(active||!reduced.matches||s.step<3&&!s.cue||s.step>=3&&s.cue)wake();
    else last=0;
  }
  function resume(){
    cancelAnimationFrame(frame);frame=last=lastPaint=0;
    wake();
  }
  function pause(){end();cancelAnimationFrame(frame);frame=last=0}
  reduced.addEventListener?.('change',resume);
  el('snap').onclick=()=>{
    if(s.step!==3)return;
    const pose=s.pet>0?(s.ty>340?3:Math.hypot(s.tx-300,s.ty-227)<43?2:1):0;
    const record={id:active,scarf:s.scarf,clip:s.clip,tuft:s.tuft,pose};
    const prev=photos.findIndex(p=>p.id===active&&p.scarf===s.scarf&&p.clip===s.clip);
    if(prev>=0)photos.splice(prev,1);
    photos.unshift(record);
    s.step=dogs[active].step=4;
    for(let i=0;i<16;i++)bit(i%3?'star':'heart',90+420*Math.random(),100+260*Math.random());
    if(!reduced.matches)play.animate([{opacity:.28},{opacity:1}],{duration:300});
    save();refresh()
  };
  el('change').onclick=()=>{s.step=dogs[active].step=3;refresh();save()};
  el('next').onclick=()=>{
    dogs[active]=start(active);
    select((active+1)%dogs.length);
  };
  function show(i=-1){
    view=i;
    const grid=el('photos'), note=el('note'), preview=el('preview');
    note.textContent=photos.length?(feed||!stored?(feed?.saveNote||t('session')):t('note')):
      [t('empty'),(feed??window.BooplandStorage)?.saveNote].filter(Boolean).join(' · ');
    grid.hidden=i>=0;preview.hidden=i<0;
    grid.replaceChildren();
    if(i>=0){
      const card=el('card');
      PupArt.photo(card,photos[i]);
      card.setAttribute('aria-label',t('dog'+photos[i].id));
      el('download').href=card.toDataURL('image/png');
    }else{
      photos.forEach((p,j)=>{
        const b=document.createElement('button'),canvas=document.createElement('canvas'),name=document.createElement('small');
        canvas.width=canvas.height=296;PupArt.photo(canvas,p);
        name.textContent=t('dog'+p.id);
        b.append(canvas,name);grid.append(b);
        b.onclick=()=>show(j)
      })
    }
    album.scrollTop=0;
  }
  el('book').onclick=()=>{pause();show();album.showModal()};
  el('grid').onclick=()=>show();
  el('close').onclick=()=>album.close();
  album.addEventListener('close',resume);
  window.addEventListener('boopland:languagechange',refresh);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',resume);
  window.addEventListener('blur',pause);
  window.addEventListener('focus',resume);
  select(active);resume();
})();
