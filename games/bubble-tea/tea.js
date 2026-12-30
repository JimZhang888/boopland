(() => {
  'use strict';
  const localProgress = window.BooplandProgress({levels:['duos','ribbons'],collection:{field:'recipes', limit:256, id:n=>n, valid:n=>valid(n)}});
  const $=id=>document.getElementById(id);
  const cup=$('cup'), ctx=cup.getContext('2d'), stage=$('stage'), tray=$('tray');
  const book=$('gallery'), steps=[...$('steps').children];
  const key='boopland:bubble-tea:1', feed=window.BooplandFeed;
  const palettes=[
    ['sugar','berry','matcha','mango'],
    ['tapioca','honey','peach','stars'],
    ['fresh','oat','coconut','cocoa'],
    ['bunny','bear','cat','frog']
  ];
  const actions=['add','pour','shake','seal','sip','done'];
  const hands=[
    '<path d="M16 20V9a2.5 2.5 0 0 1 5 0v9c7-1 11 3 9 9l-3 5H16L8 21q-.4-5 4-3l4 4M12 13a8 8 0 1 1 13 0"/>',
    '<path d="M15 21V9a2.5 2.5 0 0 1 5 0v9c7-1 11 3 9 9l-3 5H15L7 21q0-5 4-3l4 4M9 11a9 9 0 0 1 18 0"/>',
    '<path d="M3 17h30M10 9l-8 8 8 8M26 9l8 8-8 8"/>',
    '<path d="M8 16q10 3 20 0l-2 15q-8 2-16 0zM6 11q12-2 24 0M18 1v7l-4-4m4 4 4-4"/>',
    '<path d="M8 11q10 3 20 0l-2 19q-8 3-16 0zM6 10h24M18 20l4-17h7M10 22q8-4 17 0"/>',
    '<path d="M5 15a13 13 0 1 1 1 9M5 5v10h10"/>'
  ];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const t=id=>BooplandI18n.t('bubbleTea.'+id);
  const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
  const valid=id=>Number.isInteger(id)&&id>=0&&id<256;
  const decode=id=>[id&3,id>>2&3,id>>4&3,id>>6&3];
  const encode=r=>r[0]+4*r[1]+16*r[2]+64*r[3];
  const names=r=>r.map((n,i)=>t(palettes[i][n]));
  const count=26, pageSize=6;
  let recipes=[],duos={},ribbons={}, page=0, s, drag, scale, raf=0, last=0, quiet=0;
  const grain=BobaArt.texture();
  document.documentElement.style.setProperty('--grain','url("'+grain.toDataURL()+'")');
  const pairing=(base,other)=>Number.isInteger(other)&&other>=0&&other<4&&other!==base?other:-1;
  const sipAt=n=>.035+n/(count-1)*.805;
  // Sample by volume so a slow phone and a fast one pour the same number of layers.
  const portions=36;
  function trail(data) {
    if(!Array.isArray(data))return [];
    const out=[];
    for(const point of data.slice(0,portions)){
      if(!Array.isArray(point)||point.length!==2||!point.every(Number.isInteger)||Math.abs(point[0])>92||point[1]<0||point[1]>3)break;
      out.push(point);
    }
    return out;
  }
  function steer(state,x){
    state.spout=clamp(x,-92,92);
    state.pattern=[];
  }
  function pourMilk(state,amount) {
    state.pour=clamp(state.pour+amount);
    const n=Math.floor(state.pour*portions);
    while(state.lines.length<n){
      const at=state.pattern[state.lines.length]??[Math.round(state.spout),state.r[2]];
      state.lines.push(at);
      if(state.pattern.length)state.spout=at[0];
    }
  }
  function create(id,other=-1,pattern=[]) {
    const r=decode(id);
    return {r,lines:[],pattern:trail(pattern),spout:-15,second:pairing(r[1],other),tip:18,aim:18,sips:[],phase:0,t:0,drop:0,dropping:false,spawned:0,seal:0,pour:0,mixed:0,drank:0,
      balls:[],sparkles:[],wave:0,vWave:0,angle:0,vAngle:0,shift:0,vShift:0,bounce:0,vBounce:0,
      pressing:false,pop:0,boost:0,rest:0,reach:0};
  }
  function ball(i,state,atRest=false) {
    const row=i<8?0:i<15?1:i<23?2:3;
    const col=i-[0,8,15,23][row];
    const x=(col-[3.5,3,3.5,1][row])*22;
    const side=state.second>=0?(i%2?1:-1):0;
    const kind=side>0?state.second:state.r[1];
    return {kind,rank:-1,x:atRest?x:side?side*31+Math.sin(i*11)*26:-27+Math.sin(i*11)*42, y:atRest?445-row*19.6-x*x*.0021:58-6*(i%4),
      vx:atRest?0:side?side*55+Math.cos(i*2.9)*80:36+Math.cos(i*2.9)*154,vy:atRest?0:180+45*(i%3),
      size:1+.064*Math.sin(i*71),spin:Math.sin(i*4)*.42};
  }
  function fillBalls(state) {
    state.balls=Array.from({length:count},(_,i)=>ball(i,state,true));
    state.spawned=count; state.drop=1;
  }
  function makeRecipe(id) {
    const m=create(id,duos[id]);fillBalls(m);
    m.lines=trail(ribbons[id]);m.phase=4;m.pour=m.mixed=m.seal=1;return m;
  }
  function save() {
    try {
      const draft={id:encode(s.r),phase:s.dropping?1:s.phase,pour:s.pour,mixed:s.mixed,drank:s.drank};
      if(s.second>=0)draft.second=s.second;
      if(s.lines.length)draft.lines=s.lines;
      if(s.pattern.length&&s.phase<=1)draft.pattern=s.pattern;
      if(s.phase===1)draft.spout=s.spout;
      if(s.phase>=4){draft.tip=s.aim;draft.sips=s.sips}
      (feed?.storage??localProgress).setItem(key,JSON.stringify({recipes,duos,ribbons,draft}));
    } catch { /* Session play remains available. */ }
  }
  function restore() {
    let saved;
    try {saved=JSON.parse((feed?.storage??localProgress).getItem(key))}catch{}
    if(Array.isArray(saved?.recipes))recipes=Array.from(new Set(saved.recipes.filter(valid))).slice(0,256);
    for(const id of recipes)duos[id]=pairing(decode(id)[1],saved.duos?.[id]);
    for(const id of recipes){
      const points=trail(saved.ribbons?.[id]);
      if(points.length===portions)ribbons[id]=points;
    }
    const d=saved?.draft;
    if(!d||!valid(d.id)||!Number.isInteger(d.phase)||d.phase<0||d.phase>5) {
      // Interleave flavors so the feed's first half also includes all four sticker designs.
      return create(((feed?.pick(256)??0)*149)%256);
    }
    const m=create(d.id,d.second,d.pattern);
    m.phase=d.phase;
    const value=x=>Number.isFinite(x)?clamp(x):0;
    if(m.phase>0)fillBalls(m);
    if(m.phase>=1)m.pour=m.phase>1?1:value(d.pour);
    if(m.phase>=1){
      if(Number.isFinite(d.spout))m.spout=clamp(d.spout,-92,92);
      m.lines=trail(d.lines).slice(0,Math.floor(m.pour*portions));
      pourMilk(m,0);
    }
    if(m.phase>=2)m.mixed=m.phase>2?1:value(d.mixed);
    if(m.phase>=4)m.seal=1;
    if(m.phase===4)m.drank=value(d.drank);
    if(m.phase===5)m.drank=1;
    if(m.phase>=4){
      if(Number.isFinite(d.tip))m.aim=m.tip=clamp(d.tip,-72,72);
      for(const id of Array.isArray(d.sips)?d.sips.slice(0,count):[]){
        if(!Number.isInteger(id)||!m.balls[id]||m.balls[id].rank>=0||m.drank<=sipAt(m.sips.length))break;
        m.balls[id].rank=m.sips.length;m.sips.push(id);
      }
    }
    if(m.phase===5)m.balls=[];
    return m;
  }
  function reset(id,second=s.second,pattern=s.lines) {
    stop();s=create(id,second,pattern);s.pop=1;sync();save();wake();
  }
  function burst(x,y,n,kind) {
    if(reduced.matches)return;
    for(let i=0;i<n;i++) {
      const a=Math.random()*Math.PI*2, v=60+Math.random()*100;
      s.sparkles.push({x,y,kind,vx:Math.cos(a)*v,vy:Math.sin(a)*v-81,r:2+Math.random()*7,life:.42+Math.random()*.32});
    }
  }
  function progress() {
    const fraction=[s.drop,s.pour,s.mixed,s.seal,s.drank,1][s.phase];
    steps.forEach((node,i)=>{
      const f=i<s.phase?1:i>s.phase?0:Math.max(fraction,.09);
      if(node.f!==f){node.style.setProperty('--p',f.toFixed(3));node.f=f}
      node.classList.toggle('now',s.phase===i);
    });
  }
  function markTopping(button,n){
    const active=s.r[1]===n||s.second===n;
    button.setAttribute('aria-pressed',active);
    button.classList.toggle('half',active&&s.second>=0);
    button.setAttribute('aria-label',t(palettes[1][n])+(active&&s.second>=0?' · ½':''));
  }
  function topping(button,n,group){
    let pressed=null,skipClick=false;
    const combine=()=>{
      if(s.dropping||drag||book.open||s.phase!==0)return;
      s.second=pairing(s.r[1],n);
      for(const el of group.children)markTopping(el,+el.dataset.id);
      s.pop=.8;save();wake();
    };
    button.oncontextmenu=e=>e.preventDefault();
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      skipClick=false;
      pressed={id:e.pointerId,t:e.timeStamp,x:e.clientX,y:e.clientY};
    };
    button.onpointercancel=button.onpointerleave=()=>{pressed=null};
    button.onpointerup=e=>{
      if(pressed?.id===e.pointerId){
        if(Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>16)skipClick=true;
        else if(e.timeStamp-pressed.t>=300){skipClick=true;combine()}
      }
      pressed=null;
    };
    button.onkeydown=e=>{
      if(e.shiftKey&&(e.key==='Enter'||e.key===' ')){
        e.preventDefault();
        if(!e.repeat)combine();
      }
    };
    button.onclick=e=>{
      if(skipClick&&e.detail){skipClick=false;return}
      if(e.shiftKey){combine();return}
      if(s.dropping||drag)return;
      s.r[1]=n;s.second=-1;
      for(const el of group.children)markTopping(el,+el.dataset.id);
      s.pop=1;s.vWave+=42;save();wake();
    };
    markTopping(button,n);
  }
  function line(rows,displayOnly=false) {
    const group=document.createElement('div');
    group.className='line';
    if(!displayOnly){
      group.setAttribute('role','group');
      group.setAttribute('aria-label',t(['tea','pearls','milk','label'][rows]));
    }
    for(let j=0;j<4;j++) {
      const row=displayOnly?j:rows, n=displayOnly?s.r[j]:j;
      const b=document.createElement('button'), pic=document.createElement('canvas'), label=document.createElement('span');
      b.className='pick';
      pic.width=pic.height=112;
      BobaArt.trayIcon(pic,row,n,displayOnly?s.second:-1);pic.setAttribute('aria-hidden','true');
      label.textContent=t(palettes[row][n]);
      b.append(pic,label);
      if(displayOnly){
        b.disabled=true;
        if(row===1&&s.second>=0){
          b.classList.add('half');
          b.title=label.textContent+' + '+t(palettes[1][s.second]);
          b.setAttribute('aria-label',b.title);
        }
      }
      else {
        b.dataset.row=row; b.dataset.id=n;
        b.setAttribute('aria-pressed',s.r[row]===n);
        if(row===1)topping(b,n,group);
        else b.onclick=()=>{
          if(s.dropping||drag)return;
          if(row===2)steer(s,s.spout);
          s.r[row]=n;
          for(const el of group.children)el.setAttribute('aria-pressed',el===b);
          s.pop=1;s.vWave+=42;
          if(row===0)s.vBounce=-52;
          if(row===3)burst(0,283,6);
          save();wake();
        };
      }
      group.append(b);
    }
    tray.append(group);
  }
  function badge(text) {
    const tag=document.createElement('div');tag.className='label';tag.textContent=text;tray.append(tag);
  }
  function controls() {
    tray.classList.remove('locked');
    tray.replaceChildren();
    if(!s.phase){line(0);line(1)}
    else if(s.phase<=3){
      badge(t(s.phase===1?'milk':'style'));
      line(s.phase===1?2:3);
    } else {
      line(0,true);
      const pair=document.createElement('div');
      pair.className='pair';
      const replay=document.createElement('button'), surprise=document.createElement('button');
      replay.id='again'; replay.textContent=t('another');
      surprise.id='surprise'; surprise.textContent=t('surprise');
      replay.onclick=()=>reset(encode(s.r));
      surprise.onclick=()=>{
        const choices=Array.from({length:256},(_,i)=>i).filter(i=>!recipes.includes(i));
        reset(choices.length?choices[Math.floor(Math.random()*choices.length)]:(encode(s.r)+1+Math.floor(Math.random()*255))%256,-1,[]);
      };
      pair.append(replay,surprise);tray.append(pair);
    }
  }
  function sync() {
    document.body.dataset.phase=s.phase;
    const message=t(s.phase===1?'drawMilk':actions[s.phase]);
    $('hint').textContent=message;
    $('gesture').innerHTML=hands[s.phase];
    cup.setAttribute('aria-label',message);
    $('count').textContent=recipes.length||'';
    $('book').setAttribute('aria-label',t('book')+' '+recipes.length);
    progress(); controls();
  }
  function shelf() {
    const list=$('shelf');
    list.replaceChildren();
    $('total').textContent=recipes.length+' / 256';
    if(!recipes.length||feed) {
      const el=document.createElement('p');
      el.textContent=[(feed??window.BooplandStorage)?.saveNote,recipes.length?'':t('empty')].filter(Boolean).join(' · ');
      list.append(el);
    }
    const max=Math.ceil(recipes.length/pageSize);
    $('pages').hidden=max<2;
    $('number').textContent=(page+1)+' / '+max;
    $('prev').disabled=page===0;
    $('next').disabled=page+1>=max;
    for(const id of recipes.slice(page*pageSize,page*pageSize+pageSize)) {
      const b=document.createElement('button'), picture=document.createElement('canvas'), label=document.createElement('span'), call=document.createElement('strong');
      b.className='recipe';
      picture.width=picture.height=280;
      const pen=picture.getContext('2d');pen.translate(140,0);pen.scale(280/508,280/508);
      BobaArt.paint(pen,makeRecipe(id));
      const flavors=names(decode(id));
      if(duos[id]>=0)flavors[1]+=' + '+t(palettes[1][duos[id]]);
      label.textContent=flavors.join(' · ');
      call.textContent=t('remake');
      b.append(picture,label,call);
      b.onclick=()=>{book.close(); reset(id,duos[id],ribbons[id]||[])};
      list.append(b);
    }
    list.scrollTop=0;
  }
  $('book').onclick=()=>{stop();page=0;shelf();book.showModal()};
  $('close').onclick=()=>book.close();
  $('prev').onclick=()=>{page--;shelf()};
  $('next').onclick=()=>{page++;shelf()};
  book.addEventListener('click',e=>{
    const b=book.getBoundingClientRect();
    if(e.target===book&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))book.close();
  });
  book.addEventListener('close',()=>{last=0;wake()});
  function advance() {
    quiet=0;s.phase++; s.pop=1;s.vBounce=-78;s.vWave+=85;
    if(s.phase===1)s.dropping=false;
    if(s.phase===2){
      s.pressing=false;
      if(drag){drag.origin=drag.x;drag.moved=0}
    }
    if(s.phase===3){s.pressing=false;burst(0,140,16)}
    if(s.phase===4){
      s.pressing=false;
      const id=encode(s.r);
      // A blend is an option on its base recipe, never an extra collectible.
      duos[id]=s.second;
      ribbons[id]=s.lines.slice();
      recipes=[id,...recipes.filter(other=>other!==id)];
    }
    if(s.phase===5){
      s.pressing=false;
      burst(77,47,16);burst(-88,219,11);
    }
    sync();save();
  }
  function act(id,x) {
    if(drag||book.open)return;
    if(s.phase===5){reset(encode(s.r));return}
    drag={id,x,origin:x,spout:s.spout,tip:s.tip,action:s.phase,moved:0};
    s.pressing=true;s.pop=.68;
    if(s.phase===0){
      if(!s.dropping){
        s.dropping=true; s.vBounce=-59;
        tray.classList.add('locked');
      }
    } else if(s.phase===3)advance();
    else if(s.phase===4 && s.seal<1)s.pressing=true;
    else if(s.phase!==2)s.vBounce=58;
    wake();
  }
  function shake(amt,dir) {
    const k=clamp(amt/42,.08,1);
    s.vWave=clamp(s.vWave-dir*k*256,-440,440);
    s.vAngle=clamp(s.vAngle+dir*k*(reduced.matches?.5:1.6),-2.7,2.7);
    const changed=s.mixed;
    s.mixed=clamp(s.mixed+amt/630);
    for(const b of s.balls) {
      b.vx=clamp(b.vx-dir*k*(116+Math.random()*152),-540,540);
      b.vy=clamp(b.vy-k*(116+Math.random()*209),-760,540);
    }
    if(Math.floor(s.mixed*6)!==Math.floor(changed*6)) burst(-dir*100,166,4,'bubble');
    wake();
  }
  function move(id,x) {
    if(drag?.id!==id)return;
    if(s.phase===1&&drag.action===1){
      if(Math.abs(x-drag.origin)>2||drag.moved){drag.moved=1;steer(s,drag.spout+x-drag.origin)}
      drag.x=x;wake();return;
    }
    if(s.phase===4&&drag.action===4){
      s.aim=clamp(drag.tip+x-drag.origin,-72,72);wake();return;
    }
    if(s.phase!==2)return;
    const dx=x-drag.x;
    drag.moved+=Math.abs(dx);drag.x=x;
    if(Math.abs(dx)>.26)shake(Math.min(174,Math.abs(dx)),Math.sign(dx));
  }
  function stop(id,cancel=true) {
    if(!drag||(id!==undefined&&drag.id!==id))return;
    if(!cancel){
      if(s.phase===2 && drag.action===2 && drag.moved<8) {
        const dir=s.mixed%(.4)<.2?1:-1;
        shake(130,dir);
        s.vShift=dir*510;
      } else if(s.phase===1 && drag.action===1)s.reach=Math.max(s.reach,.13);
      else if(s.phase===4 && s.seal===1 && drag.action===4)s.reach=Math.max(s.reach,.24);
    }
    drag=null;
    s.pressing=false;
    save();wake();
  }
  for(const node of [cup,$('action')]){
    node.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag)return;
      e.preventDefault();node.setPointerCapture(e.pointerId);act(e.pointerId,e.clientX/scale);
    });
    node.addEventListener('pointermove',e=>move(e.pointerId,e.clientX/scale));
    node.addEventListener('pointerup',e=>stop(e.pointerId,false));
    node.addEventListener('pointercancel',e=>stop(e.pointerId));
    node.addEventListener('lostpointercapture',e=>stop(e.pointerId));
    node.addEventListener('contextmenu',e=>e.preventDefault());
    node.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)act('key',0)}
      if(s.phase===1&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
        e.preventDefault();steer(s,s.spout+(e.key==='ArrowLeft'?-20:20));save();wake();
      }
      if(s.phase===4&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
        e.preventDefault();s.aim=clamp(s.aim+(e.key==='ArrowLeft'?-18:18),-72,72);
        save();wake();
      }
      if(s.phase===2&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();shake(130,e.key==='ArrowLeft'?-1:1)}
    });
    node.addEventListener('keyup',e=>{if(drag?.id==='key'&&(e.key===' '||e.key==='Enter')){e.preventDefault();stop('key',false)}});
    node.addEventListener('blur',()=>stop('key'));
    node.addEventListener('click',e=>{if(e.detail===0&&!drag){act('click',0);stop('click',false)}});
  }
  // Choose the closest free pearl at each gulp. The order is fixed when a
  // pearl starts moving, so sliding the straw never swaps pearls mid-sip.
  function drawIn(balls,tip,drank,sips) {
    while(sips.length<count&&drank>sipAt(sips.length)){
      let nearest=-1,best=Infinity;
      for(let i=0;i<balls.length;i++){
        const p=balls[i];
        if(p.rank>=0||p.gone)continue;
        const d=(p.x-tip.x)**2+(p.y-tip.y)**2;
        if(d<best){best=d;nearest=i}
      }
      if(nearest<0)break;
      balls[nearest].rank=sips.length;
      sips.push(nearest);
    }
  }
  // Gravity, liquid drag, sloped cup walls and equal mass collisions.
  function pearls(dt) {
    const balls=s.balls;
    const tip=BobaArt.tube(s.tip);
    if(s.drank>0)drawIn(balls,tip,s.drank,s.sips);
    const level=441-(116+154*s.pour)*(1-s.drank);
    for(let i=0;i<balls.length;i++) {
      const b=balls[i];
      if(b.gone)continue;
      if(b.rank>=0) {
        const p=(s.drank-sipAt(b.rank))/.158;
        if(p>=1){b.gone=true;continue}
        if(p>0){
          if(!b.sucked){b.sucked=true;b.startX=b.x;b.startY=b.y}
          if(p<.4){
            const u=p/.4;
            b.x=b.startX+(tip.x-b.startX)*u;
            b.y=b.startY+(tip.y-b.startY)*u;
          }else{
            const u=(p-.4)/.6;
            b.x=tip.x+tip.dx*u;b.y=tip.y+tip.dy*u;
          }
          continue;
        }
      }
      const wet=b.y>level;
      if(wet&&!b.wet && b.vy>400) {
        s.vWave+=b.x*.22;
        if(i%3===0)burst(b.x,level,3,'bubble');
      }
      b.wet=wet;
      const slow=Math.exp(-dt*(wet?3.4:.25));
      b.vx=(b.vx+dt*(s.angle*1430-s.vShift*1.75))*slow;
      b.vy=(b.vy+(wet?1310:2200)*dt)*slow;
      b.x+=b.vx*dt; b.y+=b.vy*dt;
      b.spin+=b.vx*dt*.026;
    }
    for(let pass=0;pass<3;pass++){
      for(let i=0;i<balls.length;i++){
        const a=balls[i];if(a.gone||a.sucked)continue;
        for(let j=i+1;j<balls.length;j++){
          const b=balls[j];if(b.gone||b.sucked)continue;
          const x=b.x-a.x,y=b.y-a.y,r=10.78*(a.size+b.size);
          if(x*x+y*y>=r*r)continue;
          const d=Math.hypot(x,y)||.01,nx=x/d,ny=y/d;
          const h=(r-d)*.5;
          a.x-=nx*h;a.y-=ny*h;b.x+=nx*h;b.y+=ny*h;
          const kick=Math.min(0,((b.vx-a.vx)*nx+(b.vy-a.vy)*ny)*.59);
          a.vx+=nx*kick;a.vy+=ny*kick;b.vx-=nx*kick;b.vy-=ny*kick;
        }
        const edge=clamp(116-(a.y-145)*.099,85,116);
        if(Math.abs(a.x)>edge) {
          a.x=clamp(a.x,-edge,edge);
          if(a.vx*a.x>0)a.vx*=-.54;
        }
        const floor=444-a.x*a.x*.00209;
        if(a.y>floor) {
          a.y=floor;
          a.vx=a.vx*.9-a.x*dt*1.5;
          if(a.vy>0)a.vy*=-.31;
        }
        if(!s.dropping&&a.y<159) {a.y=159; a.vy=Math.abs(a.vy)*.34}
      }
    }
  }
  function physics(dt) {
    const moving=s.phase===2&&drag;
    const target=moving?clamp((drag.x-drag.origin)*.59,-58,58):0;
    const damp=reduced.matches?.35:1;
    s.vShift+=dt*(182*(target*damp-s.shift)-19*s.vShift);
    s.shift=clamp(s.shift+dt*s.vShift,-66,66);
    s.vAngle+=dt*((s.shift*.0035-s.angle)*148-13*s.vAngle);
    s.angle=clamp(s.angle+s.vAngle*dt,-.198,.198);
    s.vWave+=dt*((-s.angle*86-s.wave)*126-6*s.vWave);
    s.wave=clamp(s.wave+dt*s.vWave,-25,25);
    s.vBounce+=dt*(-s.bounce*182-12*s.vBounce);
    s.bounce=clamp(s.bounce+s.vBounce*dt,-8,8);
    if(s.dropping) {
      s.drop=clamp(s.drop+dt*1.02);
      while(s.spawned<count&&s.spawned<=s.drop*49)s.balls.push(ball(s.spawned++,s));
      if(s.drop===1)advance();
    } else if(s.phase===1){
      if(s.pressing||s.reach>0) {
        s.reach=Math.max(0,s.reach-dt);
        pourMilk(s,dt*.512);
        if(s.pour===1){s.reach=0;advance()}
      }
    } else if(s.phase===2&&s.mixed===1)advance();
    else if(s.phase===4){
      s.tip+=(s.aim-s.tip)*(1-Math.exp(-dt*28));
      if(s.seal<1) {
        const before=s.seal;
        s.seal=clamp(s.seal+dt*1.42);
        if(before<.31&&s.seal>=.31){s.vBounce=145; burst(-93,141,9)}
        if(before<.9&&s.seal>=.9){s.vWave=-130;burst(65,142,8,'bubble')}
      } else if(s.pressing||s.reach>0) {
        s.reach=Math.max(0,s.reach-dt);
        s.drank=clamp(s.drank+dt*.258);
        if(s.drank===1)advance();
      }
    }
    if(s.balls.length)pearls(dt);
    s.pop=clamp(s.pop-dt*2.25);
    for(const p of s.sparkles) {
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*138;p.life-=dt;
    }
    if(s.sparkles.length)s.sparkles=s.sparkles.filter(p=>p.life>0);
  }
  function resize() {
    const w=stage.clientWidth, h=stage.clientHeight;
    if(!w||!h)return;
    scale=Math.min(w/448,h/508);
    const width=Math.min(w,Math.ceil(scale*476));
    const height=Math.ceil(scale*508);
    const dpr=Math.min(2.5,devicePixelRatio||1);
    cup.style.width=width+'px'; cup.style.height=height+'px';
    cup.style.left=(w-width)*.5+'px';cup.style.top=(h-height)*.5+'px';
    cup.width=Math.round(width*dpr);cup.height=Math.round(height*dpr);
    ctx.setTransform(scale*dpr,0,0,scale*dpr,cup.width*.5,0);
    wake();
  }
  function tick(now) {
    raf=0;
    if(document.hidden||book.open)return;
    const elapsed=last?(now-last)*.001:1/60;
    if(quiet>2 && !s.pressing && elapsed<.05){raf=requestAnimationFrame(tick); return}
    last=now;
    const delta=clamp(elapsed,.001,.057);
    quiet+=delta;
    if(!reduced.matches)s.t+=delta;
    if(quiet<2.1||s.pressing||s.dropping||s.reach>0){
      const slices=Math.ceil(delta*120);
      for(let i=0;i<slices;i++)physics(delta/slices);
    }
    progress();
    ctx.clearRect(-250,-5,500,525);
    BobaArt.paint(ctx,s);
    if(quiet<2||!reduced.matches||s.pressing)raf=requestAnimationFrame(tick);
  }
  function wake() {
    quiet=0;
    if(!raf&&!book.open&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  function pause() {stop();save();cancelAnimationFrame(raf);raf=last=0}
  window.addEventListener('blur',pause);
  window.addEventListener('focus',wake);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():wake());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',wake);
  window.addEventListener('boopland:languagechange',()=>{sync();if(book.open)shelf()});
  reduced.addEventListener?.('change',wake);
  s=restore();
  sync();
  new ResizeObserver(resize).observe(stage);
  resize();
})();
