'use strict';
(() => {
  const $=id=>document.getElementById(id), t=(key,values)=>BooplandI18n.t('bumper-ring.'+key,values);
  const canvas=document.querySelector('canvas'), table=paperTable(canvas,$('atlas'));
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{stars:'max'},
    merge(next,other,before){
      for(const k of ['wins','kos','cups'])if(valid(other[k])){
        const old=valid(before[k])?before[k]:0;
        next[k]=Math.min(1e8,other[k]+Math.max(0,next[k]-old));
      }
      for(const k of ['best','record'])if(valid(other[k]))next[k]=Math.max(next[k],other[k]);
      if(!next.streak&&!before.streak&&valid(other.streak))next.streak=other.streak;
      if(!next.run.round&&!before.run?.round&&other.run?.round)next.run=other.run;
    }
  });
  const storage='boopland:bumper-ring:v1', sheet=$('sheet');
  const blank=()=>({round:0,points:[0,0,0,0]});
  const valid=(x,limit=1e8)=>Number.isInteger(x)&&x>=0&&x<=limit;
  const data={stars:[0,0,0,0,0],quick:0,tour:false,run:blank(),wins:0,kos:0,best:0,cups:0,streak:0,record:0};
  let volatile=false;
  try{
    const raw=JSON.parse(localProgress.getItem(storage))||{};
    for(const k of ['wins','kos','best','cups','streak','record'])if(valid(raw[k]))data[k]=raw[k];
    if(Array.isArray(raw.stars))data.stars=data.stars.map((v,i)=>valid(raw.stars[i],3)?raw.stars[i]:v);
    if(valid(raw.quick,4))data.quick=raw.quick;
    data.tour=raw.tour===true;
    const r=raw.run;
    if(valid(r?.round,4)&&Array.isArray(r.points)&&r.points.length===4&&r.points.every(v=>valid(v,r.round*7)))
      data.run={round:r.round,points:r.points};
  }catch{ /* Use defaults if storage is blocked or malformed. */ }
  function save(){
    try{localProgress.setItem(storage,JSON.stringify(data));volatile=false;}catch{volatile=true;}
  }

  let game,phase='ready',panel='',result=null,stick=null,keys=new Set(),release=null,frame=0;
  let accumulator=0,prev=0,freeze=0,finishDelay=0,toast='',until=0,lastMeter='';
  let returnFocus=null;
  const ready=()=>phase==='ready';
  const set=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
  const label=id=>t(id===0?'you':'rival'+id);
  function clear(){
    stick=null;release=null;keys.clear();
  }
  function reset(){
    clear();result=null;phase='ready';accumulator=freeze=finishDelay=0;
    toast='';until=0;lastMeter='';
    const map=data.tour?data.run.round:data.quick;
    game=Ring.create(map,data.tour?.35+map*.15:.49+map*.075);
    table.reset();refresh();wake();
  }
  function enter(){
    if(!ready())return;
    phase='race';prev=performance.now();refresh();wake();
  }
  function menu(){
    close();reset();canvas.focus({preventScroll:true});
  }
  for(const id of ['quick','tour'])$(id).onclick=()=>{
    data.tour=id==='tour';save();reset();
  };
  for(const id of ['prev','next'])$(id).onclick=()=>{
    data.quick=(data.quick+(id==='prev'?4:1))%5;save();reset();
  };

  function notice(key,duration){
    toast=key;until=game.time+duration;
  }
  function hud(force=false){
    const me=game.cars[0],f=game.floor;
    const edge=f.r-Math.hypot(me.x-f.x,me.y-f.y)<66;
    const warning=edge?'edge':f.warning?'shrink':game.time<until?toast:'';
    $('note').hidden=!warning;
    if(warning)set('note',t(warning,{n:Math.max(1,Math.ceil(f.remaining))}));
    const meter=me.guard?'brace':me.stun?'stun':me.dash?'dash':me.cool?'cool':me.charge===1?'go':me.charge>=.5?'half':'hold';
    $('meter').querySelector('i').style.transform='scaleX('+(me.cool?0:me.charge)+')';
    if(force||lastMeter!==meter){
      set('boost',t(meter==='half'?'hold':meter));
      $('meter').dataset.state=meter;lastMeter=meter;
      set('prompt',t(meter==='go'?'release':'drive'));
      set('sub',t(meter==='go'||meter==='half'?'braceShort':'tip'+game.map));
    }
    set('count',t('alive',{n:game.alive}));
    set('score',t('kos',{n:me.kos}));
    const seconds=Math.floor(game.time);
    set('clock',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'));
  }
  function refresh(){
    const isReady=ready();
    for(const id of ['modes','picker','tag','records'])$(id).hidden=!isReady;
    for(const id of ['live','meter','pause'])$(id).hidden=isReady;
    for(const id of ['prev','next'])$(id).hidden=data.tour;
    $('quick').setAttribute('aria-pressed',!data.tour);
    $('tour').setAttribute('aria-pressed',data.tour);
    if(isReady){
      $('note').hidden=true;
      const prefix=data.tour?(game.map+1)+'/5 · ':'';
      $('map').textContent=prefix+t('map'+game.map);
      if(!data.tour&&data.stars[game.map])badge($('map'),data.stars[game.map]);
      const dots=$('mapdots');
      dots.replaceChildren();
      for(let k=0;k<5;k++){
        const dot=document.createElement('i');
        dot.className=k===game.map?'selected':k<game.map&&data.tour?'past':'';
        dots.append(dot);
      }
      set('rule',t('tip'+game.map));
      set('prompt',t('start'));
      set('sub',data.tour?t('points',{n:data.run.points[0]})+' · '+t('goal'):t('goal'));
    }else hud(true);
    if(panel){$('note').hidden=true;populate();}
  }

  function conclude(){
    const me=game.cars[0];
    // If the player fell early, finish the same simulation offscreen for standings.
    while(!game.done)Ring.step(game);
    const run=data.run;
    const scores=game.cars.map(c=>[0,4,2,1,0][c.place]+c.kos);
    const totals=scores.map((v,i)=>v+run.points[i]);
    const order=[0,1,2,3].sort((a,b)=>totals[b]-totals[a]||game.cars[a].place-game.cars[b].place);
    result={scores,totals,order,final:data.tour&&run.round===4,place:me.place,rank:order.indexOf(0)+1};
    data.kos+=me.kos;
    if(me.place===1){
      data.wins++;data.streak++;data.record=Math.max(data.record,data.streak);
      data.stars[game.map]=Math.max(data.stars[game.map],Math.min(3,1+me.kos));
    }
    else data.streak=0;
    if(data.tour){
      if(result.final){
        data.best=Math.max(data.best,totals[0]);
        if(result.rank===1)data.cups++;
        data.run=blank();
      }else data.run={round:run.round+1,points:totals};
    }
    save();phase='over';show('result');
  }
  function driver(node,id){
    const el=document.createElement('div');el.className='driver';el.setAttribute('aria-hidden','true');
    el.style.backgroundPosition=(id%2?'100%':'0')+' '+(id>1?'100%':'0');
    node.append(el);
  }
  function badge(parent,count){
    const stars=document.createElement('span');
    stars.className='stars';
    stars.setAttribute('role','img');
    stars.setAttribute('aria-label',count+'/3 · '+t('medals'));
    for(let i=0;i<3;i++){
      const star=document.createElement('i');
      if(i<count)star.className='gold';
      stars.append(star);
    }
    parent.append(stars);
  }
  function populate(){
    const copy=$('copy'),actions=$('actions'),art=$('art');
    copy.replaceChildren();actions.replaceChildren();art.replaceChildren();
    const add=(parent,tag,text,cls='')=>{
      const el=document.createElement(tag);el.textContent=text;el.className=cls;parent.append(el);return el;
    };
    const button=(key,fn,primary=true)=>{add(actions,'button',t(key),primary?'primary':'').onclick=fn;};
    const row=(key,value,id)=>{
      const line=add(copy,'div','','row'+(id===0?' mine':''));
      if(id!==undefined)driver(line,id);
      add(line,'span',key);add(line,'b',value);
    };
    if(panel!=='result')set('heading',t(panel));
    if(panel==='result'){
      const me=game.cars[0],r=result,place=r.final?r.rank:r.place;
      set('heading',r.final?t('final',{n:place}):place===1?t('win'):t('place',{n:place}));
      if(!data.tour){
        driver(art,0);
        if(place===1)badge(copy,Math.min(3,1+me.kos));
        add(copy,'p',t(place===1?'last':me.last===null?'fell':'pushed',{who:label(me.last)}));
        for(const k of ['kos','bumps','side'])row(t(k,{n:''}).trim(),me[k]);
        add(copy,'small',t('streak',{n:data.streak}));
      }else{
        add(copy,'p',(game.map+1)+'/5 · '+t('place',{n:me.place})+' · '+t('kos',{n:me.kos}));
        for(const i of r.order)row(label(i),'+'+r.scores[i]+'   →   '+r.totals[i],i);
        add(copy,'small',r.final?t('points',{n:r.totals[0]}):t('next')+' · '+t('map'+(game.map+1)));
      }
      button('menu',()=>{data.tour=false;save();menu();},false);
      button(data.tour&&!r.final?'next':'again',menu);
    }else if(panel==='help'){
      for(const k of ['controls','help2','braceTip','help3','help4'])add(copy,'p',t(k),'tip');
      button('ok',close);
    }else if(panel==='pause'){
      driver(art,0);
      add(copy,'p',t('map'+game.map)+' · '+t('tip'+game.map));
      add(copy,'small',t('controls'));
      button('menu',menu,false);button('resume',close);
    }else{
      for(const k of ['wins','total','record','cups','best'])row(t(k),data[k==='total'?'kos':k]);
      add(copy,'small',t('medals'));
      for(let k=0;k<5;k++){
        const line=add(copy,'div','','row');
        add(line,'span',t('map'+k));badge(line,data.stars[k]);
      }
      if(data.run.round)add(copy,'small',t('tour')+' '+(data.run.round+1)+'/5 · '+t('points',{n:data.run.points[0]}));
      button('ok',close);
    }
    if(volatile)add(copy,'small',t('volatile'));
    sheet.scrollTop=0;copy.scrollTop=0;
    copy.tabIndex=0;
    actions.querySelector('.primary').focus({preventScroll:true});
  }
  function show(name){
    if(panel||finishDelay>0)return;
    clear();$('note').hidden=true;panel=name;returnFocus=document.activeElement;
    $('veil').hidden=false;
    for(const el of document.querySelectorAll('.tools,.strip,.lower,#stage'))el.inert=true;
    document.querySelector('.tools').style.visibility='hidden';
    populate();
  }
  function close(){
    panel='';$('veil').hidden=true;
    for(const el of document.querySelectorAll('.tools,.strip,.lower,#stage'))el.inert=false;
    document.querySelector('.tools').style.visibility='';
    if(phase==='race'){canvas.focus({preventScroll:true});hud(true);}
    else returnFocus?.focus({preventScroll:true});
    prev=performance.now();wake();
  }
  $('help').onclick=()=>show('help');
  $('records').onclick=()=>show('records');
  $('pause').onclick=()=>show('pause');
  function suspend(){
    clear();
    if(phase==='race'&&!panel)show('pause');
  }
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else wake();});
  window.addEventListener('boopland:languagechange',refresh);
  function steering(){
    if(stick)return {x:stick.dx/stick.range,y:stick.dy/stick.range,stick:true,
      guard:Math.hypot(stick.dx,stick.dy)<stick.range*.22};
    const x=Number(keys.has('right'))-Number(keys.has('left')),y=Number(keys.has('down'))-Number(keys.has('up'));
    const d=Math.hypot(x,y)||1;
    return {x:x/d,y:y/d};
  }
  function point(e){
    const b=canvas.getBoundingClientRect();
    return {x:e.clientX-b.left,y:e.clientY-b.top};
  }
  function move(e){
    if(stick?.id!==e.pointerId)return;
    const p=point(e),x=p.x-stick.x,y=p.y-stick.y,d=Math.hypot(x,y);
    if(d<4){stick.dx=stick.dy=0;return;}
    enter();
    const k=Math.min(1,stick.range/d);
    stick.dx=x*k;stick.dy=y*k;stick.x=p.x-stick.dx;stick.y=p.y-stick.dy;
  }
  for(const el of [canvas,$('hint')]){
    el.onpointerdown=e=>{
      if(panel||phase==='over'||finishDelay||stick||e.button!==0)return;
      e.preventDefault();keys.clear();document.body.classList.remove('keyboard');
      canvas.focus({preventScroll:true});
      el.setPointerCapture(e.pointerId);
      stick={...point(e),id:e.pointerId,range:Math.max(32,Math.min(52,canvas.clientHeight*.108)),dx:0,dy:0};
    };
    el.onpointermove=move;
    el.onpointerup=e=>{
      if(stick?.id!==e.pointerId)return;
      move(e);release={...steering(),release:true};stick=null;
    };
    el.onpointercancel=el.onlostpointercapture=e=>{if(stick?.id===e.pointerId)suspend();};
    el.oncontextmenu=e=>e.preventDefault();
  }
  const directions={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};
  window.addEventListener('keydown',e=>{
    document.body.classList.add('keyboard');
    if(e.code==='Escape'){
      if(e.repeat)return;
      if(panel&&panel!=='result')close();
      else if(!panel&&phase==='race')show('pause');
      return;
    }
    if(panel||finishDelay||stick||e.metaKey||e.ctrlKey||e.altKey)return;
    const key=directions[e.code];
    if(key){
      e.preventDefault();
      if(e.repeat)return;
      enter();keys.add(key);canvas.focus({preventScroll:true});
    }else if(e.code==='KeyX'&&phase==='race'){
      e.preventDefault();if(!e.repeat)release={...steering(),guard:true};
    }else if(e.code==='Space'&&keys.size){
      e.preventDefault();if(!e.repeat)release={...steering(),release:true};
    }
  });
  window.addEventListener('keyup',e=>{
    const key=directions[e.code];
    if(!keys.has(key))return;
    if(keys.size===1&&!release?.guard)release={...steering(),release:true};
    keys.delete(key);
  });

  function wake(){
    if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    const elapsed=Math.max(0,Math.min(.066,(now-prev)/1000));prev=now;
    if(panel||document.hidden)return;
    if(phase==='race'){
      if(finishDelay>0){
        finishDelay-=elapsed;
        if(finishDelay<=0){finishDelay=0;conclude();return;}
        game.fade=(game.fade||0)+elapsed;
      }else if(freeze>0)freeze-=elapsed;
      else{
        accumulator+=elapsed;
        while(accumulator>=Ring.dt){
          Ring.step(game,release||steering());release=null;
          accumulator-=Ring.dt;
          for(const e of game.events){
            if(e.type==='out'&&e.by===0)notice('knock',1);
            if(e.type==='side'&&e.id===0)notice('flank',.55);
            if(e.counter===0)notice('brace',.55);
            if(e.player&&e.power>335)freeze=.036;
          }
          table.feedback(game.events);game.events.length=0;
          if(game.cars[0].place){
            finishDelay=.57;clear();break;
          }
          if(freeze)break;
        }
        hud();
      }
    }
    table.draw(game,ready(),stick,now/1000);
    if(phase==='race'||!matchMedia('(prefers-reduced-motion: reduce)').matches)wake();
  }
  new ResizeObserver(()=>{
    table.resize();table.draw(game,ready(),stick,performance.now()/1000);
  }).observe(canvas);
  $('atlas').addEventListener('load',wake);
  table.resize();reset();
})();
