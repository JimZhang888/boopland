(() => {
  'use strict';
  const $=q=>document.querySelector(q), t=BooplandI18n.t;
  const board=$('#board'), ctx=board.getContext('2d'), stage=$('#stage'), dialog=$('dialog');
  const {inset,span,size}=Wood, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const saveKey='boopland.marble-maze.1', unlock=[0,6,18,36,60,90];
  const cap=(v,max)=>Math.min(max,Math.max(0,v));
  const validTime=v=>Number.isFinite(v)&&v>0?v:null;
  const total=()=>records.reduce((s,r)=>s+(r?r.stars:0),0);
  const timeText=v=>v.toFixed(2)+' s';
  if(!window.BooplandProgress)return;
  const archive=window.BooplandFeed?.storage ?? window.BooplandProgress({settings:{skin:[0,1,2,3,4,5]}});
  function read(){try{return JSON.parse(archive.getItem(saveKey))||{}}catch{return {}}}
  let data=read();
  const records=boards.map((_,i)=>{
    const r=data.records?.[i];
    return validTime(r?.time)?{time:r.time,full:validTime(r.full),stars:cap(r.stars|0,3)}:null;
  });
  const unlocked=()=>{const i=records.indexOf(null);return i<0?boards.length-1:i;};
  let index=window.BooplandFeed?.pick(boards.length) ?? cap(data.index|0,unlocked()), sound=data.sound!==false;
  let skin=cap(data.skin|0,5);
  if(total()<unlock[skin]) skin=0;
  function readTimes(){
    const other=read();
    records.forEach((r,i)=>{
      const v=other.records?.[i];
      if(!validTime(v?.time))return;
      const full=Math.min(r?.full??Infinity,validTime(v.full)??Infinity);
      records[i]={time:Math.min(r?.time??Infinity,v.time),full:validTime(full),stars:Math.max(r?.stars||0,cap(v.stars|0,3))};
    });
  }
  function save(at=index,setting) {
    readTimes();
    data={records,index:at,sound,skin};
    try {archive.setItem(saveKey,JSON.stringify(data),setting);} catch {}
  }
  let audio;
  function enableAudio() {
    if (!sound || !window.AudioContext) return;
    try {audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});} catch {}
  }
  function ping(hz,duration=.15,volume=.06,delay=0,sweep=1) {
    if(!sound || !audio || audio.state!=='running' || document.hidden) return;
    const o=audio.createOscillator(), g=audio.createGain(), a=audio.currentTime+delay;
    o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(hz*sweep,a+duration);
    g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(volume,a+.007);
    g.gain.exponentialRampToValueAtTime(.0001,a+duration);
    o.connect(g);g.connect(audio.destination);o.start(a);o.stop(a+duration+.01);
  }
  const canvas=(w,h=w)=>{
    const el=document.createElement('canvas');el.width=w;el.height=h;return el;
  };
  const art=canvas(1), clock=$('#time span');
  let run,u,drag=null,keys=new Set(),ax=0,ay=0,tiltX=0,tiltY=0,modal='',effects=[],trail=[],opened={};
  let now=0,last=0,lastDraw=-1,accum=0,wonAt=0,noticeUntil=0,newSkin=false,record=false,ended=false;
  function sizeBoard() {
    const side=Math.floor(Math.min(stage.clientWidth,stage.clientHeight));
    if(!CSS.supports('container-type:size')) board.style.width=board.style.height=side+'px';
    const dim=Math.max(1,Math.round(side*Math.min(2.5,devicePixelRatio||1)));
    board.width=board.height=art.width=art.height=dim;
    ctx.setTransform(dim/size,0,0,dim/size,0,0);
    const c=art.getContext('2d');c.scale(dim/size,dim/size);
    Wood.tray(c,run,index);render();
  }
  function stars(el,n) {
    const c=el.getContext('2d'),w=el.width/3,h=el.height;
    c.clearRect(0,0,el.width,h);
    for(let i=0;i<3;i++) Wood.star(c,w*(i+.5),h*.46,Math.min(w,h)*.41,n>i,(i-1)*.085);
    el.setAttribute('aria-label',t('stars',{n}));
  }
  function drawBead(el,i) {
    const c=el.getContext('2d'),w=el.width;
    c.clearRect(0,0,w,w);Wood.marble(c,w/2,w*.465,w*.374,i,i%2?.9:0);
  }
  const hop=$('#hop');
  function hopStatus(){
    const state=run.air?'air':run.cool?'cool':run.armed?'armed':'ready';
    if(state!==hop.dataset.phase){
      hop.dataset.phase=state;hop.setAttribute('aria-pressed',String(run.armed));
      hop.disabled=!!(run.cool||run.done||run.fall);
    }else if(state==='ready')hop.disabled=!!(run.fall||run.done);
  }
  function launch(){
    if(modal||!run.hop())return;
    enableAudio();hopStatus();schedule();
  }
  hop.onclick=launch;
  function updateLabels(){
    hopStatus();
    const n=index+1;
    $('#num').textContent=String(n).padStart(2,'0');
    $('#levels').setAttribute('aria-label',t('levels')+' · '+t('level',{n}));
    $('#sound').setAttribute('aria-pressed',sound);
    $('#sound').setAttribute('aria-label',$('#sound').title=t(sound?'audioOff':'audioOn'));
    $('#time').title=records[index]?t('best',{time:timeText(records[index].time)}):'';
    stars($('#stars'),run.found.size);
    drawBead($('#bead'),skin);
    const key=run.m.keys.findIndex(([k])=>!run.open.has(k));
    let hint='drag';
    if (index===15 && !run.started) hint='pit';
    else if(key>=0) hint=run.m.short.includes(key)?'shortcut':'switch';
    else if(run.started && index>0) hint='goal';
    $('#hint').textContent=t(hint);
    $('#note').textContent=t('return');
  }
  function start(i) {
    release();modal='';dialog.close();index=i;
    run=Maze.create(boards[i],onEvent);u=span/run.m.n;
    effects=[];trail=[];opened={};wonAt=noticeUntil=accum=last=tiltX=tiltY=0;
    $('#note').hidden=true;clock.textContent='0.0';
    save();updateLabels();sizeBoard();schedule();
  }
  function onEvent(event,id) {
    const p=typeof id==='number'?Maze.point(id,run.m.n):id;
    const burst=(color,count,pos=p)=>effects.push({color,count,pos,start:now});
    if(event==='bump'){
      ping(132,.085,.036,0,.58);burst('#fffbe4',4);return;
    }
    if(event==='star'){
      ping([659,831,988][run.found.size-1],.35,.086);ping(1320,.18,.025,.065);
      burst('#fff8ae',13);stars($('#stars'),run.found.size);
    }
    if(event==='key'){
      const i=run.m.keys.findIndex(([key])=>key===id),w=run.walls[run.walls.length-run.m.keys.length+i];
      opened[id]=now;
      ping(390,.14);ping(588,.21,.06,.08);
      burst(Wood.colors[i],9);burst('#fffef0',9,{x:(w[0]+w[2])/2,y:(w[1]+w[3])/2});
      updateLabels();
    }
    if(event==='fall'){
      trail=[];release();ping(320,.32,.06,0,.25);
      const upper=run.checkpoint<run.m.n*run.m.n/2;
      $('#note').style.top=upper?'auto':'6%';$('#note').style.bottom=upper?'6%':'auto';
      $('#note').hidden=false;noticeUntil=now+1.12;
    }
    if(event==='back')burst('#fffee2',11);
    if(event==='win'){
      wonAt=now;release();
      [523,659,784,1047].forEach((v,i)=>ping(v,.39,.07,.087*i));
      burst('#fff3a1',18);
      readTimes();
      const r=records[index],n=run.found.size,time=Math.round(run.time*100)/100;
      const before=total();
      record=r && (r.time>time || (n===3 && r.full && r.full>time));
      records[index]={stars:Math.max(n,r?.stars||0),time:Math.min(time,r?.time||Infinity),
        full:n===3?Math.min(r?.full||Infinity,time):r?.full||null};
      newSkin=unlock.some(cost=>cost>before&&cost<=total());
      ended=index===boards.length-1;
      save(ended?index:index+1);
    }
  }
  function direction(){
    const c=$('#direction').getContext('2d');
    c.clearRect(0,0,180,180);c.save();c.translate(90,90);
    c.lineJoin='round';c.lineCap='round';
    c.beginPath();c.arc(0,0,72,0,Math.PI*2);c.fillStyle='#fffaf0';c.fill();c.lineWidth=3;c.strokeStyle='#94856c';c.setLineDash([7,9]);c.stroke();c.setLineDash([]);
    for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(44,-12);c.lineTo(56,0);c.lineTo(44,12);
      c.lineWidth=5;c.strokeStyle='#7a8d70';c.stroke();c.rotate(Math.PI/2);
    }
    const demo=!run.started && !drag && !reduce.matches;
    const x=demo?Math.max(0,Math.sin(now*2.55))**2*.92:ax,y=demo?0:ay;
    c.beginPath();c.moveTo(0,0);c.lineTo(x*58,y*58);c.strokeStyle='#66937f';c.lineWidth=10;c.stroke();
    c.beginPath();c.arc(x*58,y*58,20,0,Math.PI*2);c.fillStyle='#8cb7a1';c.fill();
    c.strokeStyle='#42675a';c.lineWidth=4;c.stroke();
    c.restore();
  }
  function render(){
    lastDraw=now;
    const {m,ball}=run, px=x=>inset+x*u;
    const at=(id,fn)=>{const p=Maze.point(id,m.n);fn(px(p.x),px(p.y));};
    const t=reduce.matches?0:now;
    ctx.clearRect(0,0,size,size);
    ctx.drawImage(art,0,0,size,size);
    ctx.lineJoin=ctx.lineCap='round';
    m.keys.forEach(([id],i)=>{
      const active=run.open.has(id);
      Wood.gate(ctx,i,run.walls[run.walls.length-m.keys.length+i],u,active?cap((now-opened[id])/.165,1):0);
      at(id,(x,y)=>Wood.plate(ctx,i,x,y,u,active));
    });
    at(m.end,(x,y)=>Wood.flag(ctx,x,y,u*.325,t));
    m.stars.forEach((id,i)=>{
      if(run.found.has(id)) return;
      at(id,(x,y)=>{
        const s=Math.sin(t*3.2+i*2);
        ctx.beginPath();ctx.ellipse(x,y+u*.19,u*.159,u*.035,0,0,Math.PI*2);ctx.fillStyle='#95532537';ctx.fill();
        Wood.star(ctx,x,y-u*(.016*s+.045),u*.213,true,(i-1)*.105+s*.04);
        Wood.glint(ctx,x+u*.214,y-u*.186,(.052+.024*s)*u);
      });
    });
    if(index===0 && !run.started){
      const y=px(.5);
      for(let i=0;i<3;i++){
        const x=px(1.02+i*.23);
        ctx.beginPath();ctx.moveTo(x-u*.04,y-u*.061);ctx.lineTo(x+u*.02,y);ctx.lineTo(x-u*.04,y+u*.061);
        ctx.strokeStyle='rgba(62,113,93,'+(.54+.23*Math.sin(t*4-i))+')';ctx.lineWidth=u*.029;ctx.stroke();
      }
    }
    const x=px(ball.x),y=px(ball.y),r=Maze.radius*u;
    if(!reduce.matches) {
      for (const p of trail) {
        const life=1-(now-p.t)/.18;
        if(life<=0) continue;
        ctx.beginPath();ctx.arc(px(p.x),px(p.y),r*.63*life,0,Math.PI*2);
        ctx.fillStyle='rgba(255,255,230,'+(.48*life)+')';ctx.fill();
      }
    }
    const scale=run.fall?Math.max(.01,(run.fall-.08)/.36):run.done?Math.max(.25,1-(now-wonAt)*2.8):1;
    const z=run.air/.29,lift=z*(1-z)*4;
    if(run.air||run.armed){
      ctx.beginPath();ctx.ellipse(x,y+r*.65,r*1.3,r*.59,0,0,2*Math.PI);
      ctx.fillStyle='#72472352';ctx.fill();
      ctx.lineWidth=u*.026;ctx.strokeStyle='#385c4c';ctx.stroke();
    }
    Wood.marble(ctx,x,y-lift*r*1.22,r*scale*(1+lift*.14),skin,ball.roll);
    const strength=Math.hypot(ax,ay);
    if(strength>.01 && !run.fall && !run.done) {
      Wood.place(ctx,x,y,r,Math.atan2(ay,ax),()=>{
        const end=1.37+1.04*strength;
        ctx.beginPath();ctx.moveTo(1,0);ctx.lineTo(end,0);ctx.moveTo(end-.29,-.24);ctx.lineTo(end,0);ctx.lineTo(end-.29,.24);
        ctx.strokeStyle='#fffbea';ctx.lineWidth=.24;ctx.stroke();ctx.strokeStyle='#326b5e';ctx.lineWidth=.125;ctx.stroke();
      });
    }
    effects=effects.filter(e=>now-e.start<.45);
    if(!reduce.matches)for(const e of effects){
      const v=(now-e.start)/.45;
      for(let i=0;i<e.count;i++){
        const a=i*2.4,d=u*(.09+(.51+.08*(i%4))*v);
        Wood.glint(ctx,px(e.pos.x)+Math.sin(a)*d,px(e.pos.y)+Math.cos(a)*d+v*v*u*.18,(1-v)*u*.092,e.color);
      }
    }
    board.style.transform=reduce.matches?'none':'rotateX('+(-tiltY*4)+'deg) rotateY('+(tiltX*4)+'deg)';
    direction();
  }
  let scheduled=false;
  function schedule(){
    if(scheduled||modal||document.hidden)return;
    scheduled=true;requestAnimationFrame(frame);
  }
  function frame(ms) {
    scheduled=false;
    const dt=last?Math.min(.08,(ms-last)/1000):0;last=ms;
    if(!modal && !document.hidden) {
      now+=dt;
      if(keys.size){
        const x=+keys.has('ArrowRight')-keys.has('ArrowLeft'),y=+keys.has('ArrowDown')-keys.has('ArrowUp');
        const z=(keys.has('Shift') ? .295 : 1)/Math.max(1,Math.hypot(x,y));
        ax=x*z;ay=y*z;
      }
      const started=run.started;
      accum+=dt;
      while(accum>=Maze.step){
        run.step(ax,ay);accum-=Maze.step;
      }
      if(started!==run.started)updateLabels();
      hopStatus();
      if(run.started){
        const label=run.time.toFixed(1);
        if(clock.textContent!==label) clock.textContent=label;
      }
      if(!$('#note').hidden && now>noticeUntil) $('#note').hidden=true;
      const f=1-Math.exp(-dt*19);
      tiltX+=(ax-tiltX)*f;tiltY+=(ay-tiltY)*f;
      if(Math.hypot(run.ball.vx,run.ball.vy)>1)trail.push({x:run.ball.x,y:run.ball.y,t:now});
      trail=trail.filter(p=>now-p.t<.18);
      if (run.started || drag || now-lastDraw>1/32)render();
      if(run.done && now-wonAt>=.44) show('result');
    }
    if(!reduce.matches||run.started||drag||keys.size)schedule();
    if(!scheduled)last=0;
  }
  function release(){
    drag=null;keys.clear();ax=ay=0;$('#stick').hidden=true;
  }
  function move(e) {
    if(!drag || e.pointerId!==drag.id)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y,d=Math.hypot(x,y);
    const s=cap((d-2)/drag.range,1)**1.24/Math.max(d,.01);
    ax=x*s;ay=y*s;
    $('#stick i').style.transform='translate('+ax*44+'px,'+ay*44+'px)';
    if(d>drag.range*1.35) {
      // A floating origin makes reversing a long swipe comfortable on small screens.
      const free=1-drag.range*1.35/d;
      drag.x+=x*free;drag.y+=y*free;
    }
    $('#stick').style.left=drag.x+'px';$('#stick').style.top=drag.y+'px';
  }
  for(const area of document.querySelectorAll('.drag')){
    area.onpointerdown=e=>{
      if(e.button!==0||modal||drag||run.done||run.fall)return;
      enableAudio();release();
      area.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,range:e.pointerType==='mouse'?74:50};
      $('#stick').hidden=false;move(e);schedule();
    };
    area.onpointermove=move;
    area.onpointercancel=area.onpointerup=area.onlostpointercapture=e=>{if(drag?.id===e.pointerId)release();};
    area.oncontextmenu=e=>e.preventDefault();
  }
  window.addEventListener('keydown',e=>{
    if(modal||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'||e.key===' ' && !e.target.closest('button,a')) {e.preventDefault();show('pause');return;}
    if(e.code==='KeyJ'){e.preventDefault();if(!e.repeat)launch();return;}
    if(e.code==='KeyR'&&!e.repeat){start(index);return;}
    if(!drag&&!run.done&&!run.fall&&(e.key.startsWith('Arrow')||e.key==='Shift')) {
      if(e.key!=='Shift'){e.preventDefault();enableAudio();}
      keys.add(e.key);schedule();
    }
  });
  window.addEventListener('keyup',e=>{if(keys.delete(e.key)&&!keys.size)ax=ay=0;});
  function suspend(){
    last=0;release();
    if(!modal && run.started)show(run.done?'result':'pause');
  }
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){suspend();audio?.suspend().catch(()=>{});}
    else {last=0;schedule();}
  });
  const inside=$('#inside');
  function el(tag,cls,text='',parent=inside) {
    const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
  }
  function btn(parent,name,fn,cls=''){
    const b=el('button',cls,name,parent);
    b.onclick=()=>{enableAudio();fn();};return b;
  }
  function resume(){
    if(modal==='result')return;
    if(run.done){show('result');return;}
    release();modal='';dialog.close();last=0;schedule();
  }
  function show(kind) {
    release();modal=kind;
    const n=index+1;
    $('#heading').textContent=kind==='result'?t(ended?'finish':'success',{n}):t(kind);
    inside.replaceChildren();
    $('#close').hidden=kind==='result';
    if(kind==='levels'||kind==='skins'){
      readTimes();
      const bar=el('div','summary');
      const s=canvas(90);Wood.star(s.getContext('2d'),45,40,35);bar.append(s);
      el('span','',t('stars',{n:total()})+' / 90',bar);
      if(kind==='levels'){
        const grid=el('div','grid');
        records.forEach((r,i)=>{
          const b=btn(grid,String(i+1),()=>start(i),index===i?'current':'');
          b.disabled=!window.BooplandFeed && i>unlocked();
          if(b.disabled)b.innerHTML='<svg><use href="#lock"/></svg>';
          else {
            const a=canvas(162,56);stars(a,r?.stars||0);b.append(a);
            if(r)b.title=t('best',{time:timeText(r.time)});
          }
          b.setAttribute('aria-label',t('level',{n:i+1})+(r?' · '+t('stars',{n:r.stars})+' · '+b.title:''));
        });
      }else{
        const grid=el('div','grid paints');
        unlock.forEach((cost,i)=>{
          const b=btn(grid,'',()=>{skin=i;save(data.index,'skin');updateLabels();render();ping(700);resume();},skin===i?'current':'');
          const a=canvas(180);drawBead(a,i);b.append(a);
          b.disabled=total()<cost;
          const label=el('span','',skin===i?'✓':'',b);
          if(b.disabled)label.innerHTML='<svg><use href="#lock"/></svg>'+cost+' ★';
          b.setAttribute('aria-label',t('skins')+' '+(i+1)+' · '+cost+' ★');
          b.setAttribute('aria-pressed',skin===i);
        });
      }
    }else if(kind==='how'){
      const tip=(key,draw)=>{
        const row=el('div','tip'),a=canvas(110),c=a.getContext('2d');
        c.lineCap=c.lineJoin='round';draw(c);row.append(a);el('span','',t(key),row);
      };
      tip('goal',c=>Wood.flag(c,52,62,37));
      tip('drag',c=>{Wood.marble(c,32,55,29,skin);c.strokeStyle='#52755c';c.lineWidth=6;c.stroke(new Path2D('M64 55H101L85 40 M101 55L85 70'));});
      tip('keys',c=>Wood.star(c,55,51,37));
      tip('jumpHint',c=>{c.strokeStyle='#52755c';c.lineWidth=5;c.setLineDash([4,7]);c.stroke(new Path2D('M9 91Q51 -20 102 90'));Wood.marble(c,54,35,22,skin);});
      tip('switch',c=>Wood.plate(c,0,55,55,153,false));
      tip('shortcut',c=>Wood.plate(c,1,55,55,153,false));
      tip('pit',c=>{c.fillStyle='#49342c';c.beginPath();c.arc(55,55,40,0,Math.PI*2);c.fill();c.strokeStyle='#ffa88c';c.lineWidth=6;c.stroke(new Path2D('M42 42L68 68 M42 68L68 42'));});
      btn(el('div','actions'),t('resume'),resume,'primary');
    }else{
      const r=records[index],result=kind==='result';
      const a=canvas(530,144);a.className='resultArt';inside.append(a);
      const c=a.getContext('2d');
      Wood.sprig(c,91,92,1.08,3.62);Wood.sprig(c,439,92,1.08,-.35);
      for(let i=0;i<3;i++)Wood.star(c,265+(i-1)*112,i===1?58:80,i===1?56:46,run.found.size>i,(i-1)*.19);
      el('div','score',timeText(run.time));
      if(result && record)el('div','caption',t('newBest'));
      if(r && (!result || r.time!==+run.time.toFixed(2)))el('div','caption',t('best',{time:timeText(r.time)}));
      if(r?.full && r.full!==r.time && (!result || r.full!==+run.time.toFixed(2)))el('div','caption',t('collected',{time:timeText(r.full)}));
      if(result)el('div','caption',t('stars',{n:total()})+' / 90');
      if(result&&newSkin)el('div','summary',t('unlock'));
      const actions=el('div','actions');
      btn(actions,t('retry'),()=>start(index));
      if(!result)btn(actions,t('resume'),resume,'primary');
      else if(ended)btn(actions,t('levels'),()=>show('levels'),'primary');
      else btn(actions,t('next'),()=>start(index+1),'primary');
    }
    if(!dialog.open)dialog.showModal();
    if(kind==='result')dialog.querySelector('.primary').focus({preventScroll:true});
    dialog.scrollTop=0;
    if(kind==='levels')inside.querySelector('.current')?.scrollIntoView({block:'nearest'});
  }
  $('#sound').onclick=()=>{sound=!sound;enableAudio();ping(523);updateLabels();save(data.index,'sound');};
  $('#reset').onclick=()=>start(index);
  $('#close').onclick=resume;
  for(const [id,kind] of Object.entries({guide:'how',pause:'pause',levels:'levels',skins:'skins'}))$('#'+id).onclick=()=>show(kind);
  dialog.oncancel=e=>{e.preventDefault();if(modal!=='result')resume();};
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && modal!=='result' && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))resume();
  };
  window.addEventListener('boopland:languagechange',()=>{updateLabels();if(modal)show(modal);});
  start(index);
  window.addEventListener('resize',release);
  new ResizeObserver(sizeBoard).observe(stage);
reduce.addEventListener('change',()=>{lastDraw=-1;schedule()});
})();