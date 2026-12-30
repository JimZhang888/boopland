(() => {
  'use strict';
  const localProgress = window.BooplandProgress({collection:{field:'photos', valid:s=>valid(s)}});
  const P=CottonPaint, $=id=>document.getElementById(id), canvas=$('art'),ctx=canvas.getContext('2d');
  const album=document.querySelector('dialog'), feed=window.BooplandFeed;
  const t=(key,values)=>BooplandI18n.t('cotton.'+key,values);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const key='boopland-cotton-cloud-v1', animals=6;
  const modes=['spin','ear','face','deco','eat'];
  const paths=[
    'M12 16c0-7 9-6 9 .5C21 24 7 24 7 15S18 2 24 9c7 9-2 19-11 18M8 24l5 3-3 4',
    'M11 14C-2 1 13-3 15 13h2C18-2 34 1 21 14C32 21 24 28 16 28S0 22 11 14Z',
    'M28 16A12 12 0 1 1 4 16A12 12 0 1 1 28 16ZM11 13v2M21 13v2M12 20q4 5 8 0',
    'M16 3l4 9 10 1-8 6 2 10-8-5-9 5 2-10-7-6 10-1Z',
    'M26 17c-6 1-7-3-7-6-4 1-7-2-6-7C0 8 1 27 15 28q10 0 11-11ZM9 14h1m6 7h1m8-14h1'
  ];
  const clone=obj=>JSON.parse(JSON.stringify(obj));
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const now=()=>performance.now()/1000;
  const fresh=animal=>({
    seed:Math.floor(Math.random()*2e9),phase:0,animal,flavor:[0,2,1,4,5,3][animal],
    turn:0,layers:[],ears:[null,null],parts:[null,null,null],expression:0,
    tool:0,sweets:[],bites:[]
  });
  let storage,limited=false;
  try{storage=feed?.storage??localProgress}catch{limited=true}
  let state=fresh(feed?.pick(animals)??0), photos=[],undo=[],drag=null;
  function valid(s){
    const int=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
    const pts=(list,len)=>Array.isArray(list)&&list.every(pt=>Array.isArray(pt)&&pt.length===len&&pt.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e6));
    return s&&int(s.seed,2e9)&&int(s.phase,6)&&int(s.animal,6)&&int(s.flavor,6)&&int(s.tool,6)&&int(s.expression,6)
      &&Number.isFinite(s.turn)&&s.turn>=0&&s.turn<=100&&pts(s.layers,2)&&s.layers.length<=24&&s.layers.every(m=>int(m[0],6))
      &&s.ears?.length===2&&Array.isArray(s.ears)&&pts(s.ears.filter(Boolean),2)
      &&s.parts?.length===3&&Array.isArray(s.parts)&&pts(s.parts.filter(Boolean),2)
      &&(s.mate==null||int(s.mate,6))&&(s.lastString==null||int(s.lastString,91))
      &&pts(s.sweets,6)&&s.sweets.length<=90&&pts(s.bites,3)&&s.bites.length<500;
  }
  try{
    const data=JSON.parse(storage?.getItem(key)||'null');
    if(valid(data?.state))state=data.state;
    if(Array.isArray(data?.photos))photos=data.photos.filter(valid);
  }catch{ /* A broken draft can be replaced by the next gesture. */ }
  function save(){
    if(storage)try{storage.setItem(key,JSON.stringify({state,photos}));limited=false;}catch{limited=true}
  }
  const cache=new Map();
  const palette=Array.from({length:4},(_,n)=>Array.from({length:6},(_,i)=>P.icon(n,i)));
  const names=['flavors','animals','expressions','sweets'];
  let texture,base,baseSeed,pic,mask,remaining,photo,pose,particles=[],liftAt=-5,popAt=-5,raf=0,shown=-1;
  const upcoming=()=>state.phase===1?state.ears.indexOf(null):state.phase===2?state.parts.indexOf(null):-1;
  function snapshot(){
    undo.push(clone(state));if(undo.length>80)undo.shift();
    $('undo').disabled=false;
  }
  function writeUI(){
    const n=state.phase;
    document.body.dataset.phase=modes[n]||'finished';
    const selected=[state.flavor,state.animal,state.expression,state.tool][n];
    const catalog=n<4?t(names[n]).split('|'):[];
    const max=state.turn<100?0:state.ears.includes(null)?1:state.parts.includes(null)?2:3;
    if(shown!==n){
      $('choices').replaceChildren();
      if(n<4)palette[n].forEach((item,i)=>{
        const btn=document.createElement('button');btn.append(item);
        btn.addEventListener('click',()=>choose(i));$('choices').append(btn)
      });
      shown=n;
    }
    Array.from($('choices').children).forEach((el,i)=>{
      el.classList.toggle('mate',n===3&&i===state.mate);
      el.title=catalog[i];el.setAttribute('aria-label',catalog[i]);el.setAttribute('aria-pressed',i===selected)
    });
    Array.from($('steps').children).forEach((el,i)=>{
      el.title=t(modes[i]);el.setAttribute('aria-label',el.title);
      el.disabled=i>max&&!(i===4&&n>=4);
      if(i===Math.min(n,4))el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')
    });
    $('undo').disabled=!undo.length&&!(state.bites.length||state.sweets.length&&n===3);
    $('count').textContent=photos.length||'';
    $('tray').hidden=n>=4;
    $('actions').hidden=n<3&&n===max;
    $('edit').hidden=n<4;
    const threading=n===3&&state.mate!=null;
    $('strand').hidden=n!==3;
    $('strand').setAttribute('aria-pressed',String(threading));
    $('done').firstElementChild.textContent=t(n<3?'next':n===3?'save':'new');
    $('flavor').textContent=threading?catalog[state.mate]+' · '+catalog[selected]:catalog[selected]||'';
    const hint=n===0?t(state.turn?'spinning':'start'):n<3?t(upcoming()===-1?'adjust':n===1?'pinch':'dots'):n===3?t(threading?'stringRule':'decorate'):n===4?t('bite'):t('finished');
    $('hint').textContent=hint;
    canvas.setAttribute('aria-label',hint);
    if(album.open)albumLabels();
    fit();
  }
  function choose(i){
    if(drag||state.phase>=4)return;
    const prop=['flavor','animal','expression','tool'][state.phase];
    if(state[prop]===i)return;
    snapshot();state[prop]=i;
    if(state.phase===1)state.ears=state.ears.map(a=>a?[0,1]:null);
    if(state.phase===0&&state.turn===0)repaintBase();
    redraw();writeUI();save()
  }
  function go(n){
    if(drag||n===state.phase||n===4)return;
    snapshot();
    if(n===0){
      state.turn=0;state.layers=[];state.seed=Math.floor(Math.random()*2e9);
    }
    state.bites=[];state.phase=n;liftAt=-5;
    refresh()
  }
  paths.forEach((d,i)=>{
    const el=document.createElement('button');
    el.innerHTML='<svg viewBox="0 0 32 32"><path d="'+d+'"/></svg>';
    el.onclick=()=>go(i);$('steps').append(el);
  });
  $('strand').onclick=()=>{
    if(drag||state.phase!==3)return;
    state.mate=state.mate==null?state.tool:null;
    writeUI();save();
  };
  $('undo').onclick=()=>{
    if(drag)return;
    if(undo.length)state=undo.pop();
    else if(state.bites.length){state.bites.pop();state.phase=4}
    else if(state.phase===3){
      state.sweets.splice(-(state.lastString||1));
      state.lastString=0;
    }
    liftAt=-5;refresh();
  };
  function nextCandy(){
    if(drag)return;
    album.close();snapshot();state=fresh((state.animal+1)%animals);
    liftAt=-5;refresh()
  }
  $('new').onclick=nextCandy;$('edit').onclick=()=>go(3);
  $('done').onclick=()=>{
    if(drag)return;
    if(state.phase>=4){nextCandy();return}
    if(state.phase===3){
      snapshot();state.phase=4;
      const card=clone(state);
      delete card.mate;delete card.lastString;
      const id=JSON.stringify(card);
      photos=[card,...photos.filter(p=>JSON.stringify(p)!==id)];
      popAt=now();refresh();celebrate(240,203,44);
    }else go(state.phase+1)
  };
  function albumLabels(){
    $('note').textContent=[feed?.saveNote||(limited?t('temporary'):''),photos.length?t('open'):null].filter(Boolean).join(' · ');
    $('empty').hidden=!!photos.length;
    const animals=t('animals').split('|');
    Array.from($('photos').children).forEach((el,i)=>el.setAttribute('aria-label',animals[photos[i].animal]+' '+(photos.length-i)));
    Array.from($('collection').children).forEach((el,i)=>el.setAttribute('aria-label',animals[i]));
  }
  let openedAt=-1;
  function showAlbum(){
    if(album.open)return;
    if(drag)up();
    openedAt=now();
    $('collection').replaceChildren();$('photos').replaceChildren();
    palette[1].forEach((el,i)=>{
      const thumb=P.surface(84,84,1);thumb.drawImage(el,0,0,84,84);
      if(!photos.some(s=>s.animal===i))thumb.canvas.className='missing';
      thumb.canvas.setAttribute('role','img');
      $('collection').append(thumb.canvas)
    });
    photos.forEach((data,i)=>{
      const item=document.createElement('button'),cv=P.surface(200,200,1);
      item.append(cv.canvas);$('photos').append(item);
      item.onclick=()=>{
        snapshot();state=clone(data);state.phase=4;state.bites=[];
        album.close();liftAt=-5;refresh();
      };
      // Only draw cards that enter the visible portion of a long album.
      observer.observe(item);
    });
    albumLabels();album.showModal();album.scrollTop=0;$('photos').scrollTop=0;
  }
  const observer=new IntersectionObserver(entries=>{
    for(const ent of entries)if(ent.isIntersecting){
      const item=ent.target;
      const data=photos[Array.from($('photos').children).indexOf(item)];
      if(!data)continue;
      const id=JSON.stringify(data);
      if(!cache.has(id)){
        if(cache.size>=48)cache.delete(cache.keys().next().value);
        cache.set(id,P.portrait(data,200));
      }
      item.firstChild.getContext('2d').drawImage(cache.get(id),0,0);
      observer.unobserve(item)
    }
  },{root:$('photos'),rootMargin:'100px'});
  album.addEventListener('close',()=>{observer.disconnect();wake()});
  // After a swipe mobile browsers can suppress the next synthetic click.
  // Handle the actual touch release and ignore its duplicate backdrop click.
  $('album').addEventListener('pointerup',e=>{
    if(e.pointerType!=='touch'||!e.isPrimary)return;
    const r=$('album').getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)showAlbum();
  });
  $('album').onclick=()=>{if(now()-openedAt>.32)showAlbum()};
  $('close').onclick=()=>album.close();
  album.addEventListener('click',e=>{
    const rect=album.getBoundingClientRect();
    if(now()-openedAt>.32&&e.target===album&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))album.close();
  });

  function repaintBase(){
    if(baseSeed!==state.seed){texture=P.fluff(state.seed);baseSeed=state.seed}
    base=P.body(state,texture)
  }
  function redraw(){
    if(state.phase>=1){
      pic=P.candy(state,base,true).getContext('2d');
      if(state.phase>=4){
        mask=P.surface(204,197,1);mask.scale(.5,.5);mask.translate(204,233);mask.drawImage(pic.canvas,-204,-233,408,394);
        state.bites.forEach(erase);
        remaining=area();
        if(state.phase===5)photo=P.portrait(state,740);
      }
    }
    wake()
  }
  function refresh(){
    particles=[];repaintBase();redraw();writeUI();save()
  }
  function fit(){
    const box=$('stage').getBoundingClientRect();
    const s=Math.max(.01,Math.min(box.width/480,box.height/460,1.85));
    const d=Math.min(s*(devicePixelRatio||1),2.5);
    canvas.style.width=480*s+'px';canvas.style.height=460*s+'px';
    const w=Math.round(480*d),h=Math.round(460*d);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.setTransform(w/480,0,0,h/460,0,0);wake();
  }
  function celebrate(x,y,n,kind=1){
    const start=now();
    if(reduced.matches)return;
    for(let i=0;i<n;i++){
      const a=i*2.4,r=35+Math.random()*(n>20?182:51);
      particles.push({x,y,t:start,vx:Math.cos(a)*r,vy:Math.sin(a)*r-69,r:3+Math.random()*6,
        n:i%4?0:kind,col:P.colors[1+i%5],life:.42+Math.random()*.51});
    }
  }
  function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
  function draw(){
    raf=0;
    const time=now(),anim=reduced.matches?0:time;
    if(drag&&drag.mode===0&&state.turn<100){
      const dt=Math.min(.055,time-drag.last);drag.last=time;
      if(time-drag.start>.17&&time-drag.lastMove>.08)grow(dt*21,drag.angle+time*2.3)
    }
    ctx.clearRect(0,0,480,460);
    const lift=clamp((time-liftAt)/.43,0,1);
    if(state.phase===0||lift<1)P.spin(ctx,state,base,anim,drag,lift<1?lift*lift:0);
    else if(state.phase===5)P.complete(ctx,photo);
    else{
      const age=time-popAt;
      const v=age<.5&&!reduced.matches ? .06*Math.sin(age*17)*Math.exp(-age*5) : 0;
      pose={x:240,y:234+Math.sin(anim*2)*2,kx:1.07+v,ky:1.07-v};
      P.render(ctx,pic.canvas,pose,state.phase,upcoming(),anim)
    }
    particles=particles.filter(p=>time-p.t<p.life);
    P.burst(ctx,particles,time);
    if(!album.open&&(!reduced.matches&&state.phase!==5||drag||particles.length||lift<1))wake()
  }
  function grow(delta,angle){
    if(state.turn===100)return;
    const next=clamp(state.turn+delta,0,100);
    const count=Math.ceil(next*.24);
    if(!state.turn){$('hint').textContent=t('spinning');canvas.setAttribute('aria-label',t('spinning'))}
    state.turn=next;
    if(state.layers.length<count){
      while(state.layers.length<count)state.layers.push([state.flavor,Math.round(angle*100)]);
      repaintBase();
      if(drag)celebrate(drag.x,drag.y,3);
    }
    if(next===100){
      state.phase=1;liftAt=reduced.matches?-5:now();
      redraw();writeUI();save();celebrate(240,147,34)
    }
  }
  function area(){
    const data=mask.getImageData(0,0,204,197).data;
    let n=0;for(let i=3;i<data.length;i+=4)if(data[i]>75)n++;
    return n
  }
  function erase(b,index){
    P.bite(pic,...b,index);P.bite(mask,...b,index)
  }
  function takeBite(x,y){
    if(state.phase!==4||drag?.lastBite&&Math.hypot(drag.lastBite[0]-x,drag.lastBite[1]-y)<52)return;
    const b=[Math.round(x),Math.round(y),49];
    P.bite(mask,...b,state.bites.length);
    const n=area();
    if(n===remaining){
      // A miss does not consume a turn or move the bite to another spot.
      return;
    }
    if(!drag.lastBite)snapshot();
    drag.lastBite=b;state.bites.push(b);remaining=n;
    P.bite(pic,...b,state.bites.length-1);
    celebrate(drag.x,drag.y,16);popAt=now();
    if(n<480){
      state.phase=5;photo=P.portrait(state,740);
      celebrate(240,202,42,2);writeUI();
    }
    wake()
  }
  function pointer(e){
    const rect=canvas.getBoundingClientRect();
    return [(e.clientX-rect.left)*480/rect.width,(e.clientY-rect.top)*460/rect.height];
  }
  function local(x,y){
    return [(x-(pose?.x??240))/(pose?.kx??1.07),(y-(pose?.y??234))/(pose?.ky??1.07)]
  }
  // Sample distance along the stroke, not the number of pointer events.
  function thread(stroke,x,y,emit){
    x=clamp(x,-136,136);y=clamp(y,-108,92);
    const dx=x-stroke.x,dy=y-stroke.y,d=Math.hypot(dx,dy);
    if(!d)return;
    for(let at=stroke.left;at<=d;at+=stroke.step){
      emit(stroke.x+dx*at/d,stroke.y+dy*at/d);
    }
    stroke.left=(stroke.left-d)%stroke.step;
    if(stroke.left<=0)stroke.left+=stroke.step;
    stroke.x=x;stroke.y=y;
  }
  function bead(x,y){
    if(state.lastString>=90)return;
    const kind=state.lastString%2?state.tool:state.mate;
    if(state.sweets.length===90)state.sweets.shift();
    const edge=Math.max(1,Math.hypot(x/139,y/107));
    state.sweets.push([kind,x/edge,y/edge,.46,(Math.random()-.5)*.38,Math.floor(Math.random()*100000)]);
    state.lastString++;
  }
  function adjust(x,y){
    if(drag.ear!=null){
      const i=drag.ear;
      state.ears[i]=[
        clamp((x-drag.u)*(i?1:-1)/122+drag.initial[0],-.36,.56),
        clamp((drag.v-y)/108+drag.initial[1],.64,state.animal===0?1.08:1.32)
      ]
    }else if(drag.part!=null){
      const i=drag.part,[cx,cy]=P.defaults[i];
      state.parts[i]=[cx+clamp(drag.initial[0]+x-drag.u-cx,-25,25),cy+clamp(drag.initial[1]+y-drag.v-cy,-27,27)];
    }else if(drag.strand){
      thread(drag.strand,x,y,bead);
    }else if(drag.item){
      const s=drag.item;
      s[1]=clamp(x,-143,143);s[2]=clamp(y,-151,102);
    }
    redraw()
  }
  function put(x,y){
    const n=state.phase;
    if(n===1||n===2&&y<-77&&Math.abs(x)>36){
      let i=x>0?1:0;
      if(n===1&&state.ears[i]&&upcoming()!==-1)i=1-i;
      drag.ear=i;drag.initial=state.ears[i]||[0,1];state.ears[i]=drag.initial;
    }else if(n===2){
      let i=upcoming();
      const near=state.parts.findIndex(p=>p&&Math.hypot(p[0]-x,p[1]-y)<24);
      if(i===-1)i=near!==-1?near:y>12&&Math.abs(x)<34?2:x<0?0:1;
      else if(state.parts[1]===null&&x>22&&y<20)i=1;
      else if(state.parts[2]===null&&Math.abs(x)<25&&y>10)i=2;
      drag.part=i;
      const [cx,cy]=P.defaults[i];
      drag.initial=state.parts[i]||[cx+clamp((x-cx)*.12,-7,7),cy+clamp((y-cy)*.12,-6,6)];
      state.parts[i]=drag.initial;
    }else if(n===3){
      state.lastString=0;
      if(state.mate!=null){
        const step=[state.mate,state.tool].includes(3)?40:29;
        drag.strand={x:clamp(x,-136,136),y:clamp(y,-108,92),step,left:step};
        bead(drag.strand.x,drag.strand.y);
        redraw();celebrate(drag.x,drag.y,5);return;
      }
      const seed=Math.floor(Math.random()*100000);
      if(state.sweets.length>=90)state.sweets.shift();
      const d=(x/145)**2+(y/111)**2;
      const f=d>1&&y>-103?1/Math.sqrt(d):1;
      const item=[state.tool,clamp(x*f,-143,143),clamp(y*f,-151,102),.72+Math.random()*.28,(Math.random()-.5)*.6,seed];
      drag.item=item;state.sweets.push(item)
    }
    redraw();celebrate(drag.x,drag.y,8);popAt=now()
  }
  function down(e){
    if(drag||e.button!==0||state.phase===5||album.open)return;
    if(state.phase>0)liftAt=-5;
    const [x,y]=pointer(e),[u,v]=local(x,y),time=now();
    drag={id:e.pointerId,x,y,u,v,mode:state.phase,start:time,last:time,lastMove:time,angle:Math.atan2(y-142,x-240)};
    if(e.pointerId!=null)canvas.setPointerCapture(e.pointerId);
    if(state.phase===4)takeBite(u,v);
    else{
      snapshot();
      if(state.phase===0)grow(5,drag.angle);else put(u,v)
    }
    wake()
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id||state.phase!==drag.mode)return;
    const [x,y]=pointer(e);
    if(drag.mode===0){
      const angle=Math.atan2(y-142,x-240);
      const da=Math.abs(Math.atan2(Math.sin(angle-drag.angle),Math.cos(angle-drag.angle)));
      const distance=Math.hypot(x-drag.x,y-drag.y);
      drag.angle=angle;drag.lastMove=now();
      grow(Math.min(distance*.11,da*5.7)+distance*.015,angle);
    }
    drag.x=x;drag.y=y;
    if(drag.mode===4)takeBite(...local(x,y));
    else if(drag.mode>0)adjust(...local(x,y))
  }
  function up(e){
    if(!drag||e&&e.pointerId!==drag.id)return;
    const n=drag.mode;drag=null;
    if((n===1||n===2)&&upcoming()===-1&&!undo.at(-1)?.[n===1?'ears':'parts'].every(Boolean)){
      state.phase++;redraw();
    }
    writeUI();save();wake()
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,up);
  canvas.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(![' ','Enter'].includes(e.key)||e.repeat||drag)return;
    e.preventDefault();
    const rect=canvas.getBoundingClientRect(),idx=upcoming();
    let point=[0,0];
    if(state.phase===1)point=[idx===0?-72:72,-105];
    if(state.phase===2)point=P.defaults[Math.max(idx,0)];
    if(state.phase===3){
      const a=state.sweets.length*2.4-1.15;point=[104*Math.cos(a),75*Math.sin(a)];
    }
    if(state.phase===4){
      const data=mask.getImageData(0,0,204,197).data;
      for(let i=3;i<data.length;i+=4)if(data[i]>75){const j=i>>2;point=[j%204*2-204,Math.floor(j/204)*2-207];break}
    }
    down({button:0,clientX:rect.left+rect.width*(240+point[0]*1.07)/480,clientY:rect.top+rect.height*(234+point[1]*1.07)/460});
    if(drag?.mode===0)grow(12,state.turn*.15);
    if(drag?.strand){
      const start=Math.atan2(drag.strand.y/75,drag.strand.x/104);
      for(let j=1;j<=16;j++)adjust(104*Math.cos(start+j*.115),75*Math.sin(start+j*.115));
    }
    up();
  });
  new ResizeObserver(fit).observe($('stage'));
  window.addEventListener('resize',fit);
  window.addEventListener('boopland:languagechange',writeUI);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){up();cancelAnimationFrame(raf);raf=0;save()}
    else wake();
  });
  window.addEventListener('pagehide',()=>{up();save()});
  window.addEventListener('pageshow',wake);
  reduced.addEventListener('change',wake);
  document.body.style.backgroundImage='url('+P.tooth.toDataURL()+')';
  refresh();
})();
