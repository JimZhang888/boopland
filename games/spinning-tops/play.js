(() => {
  'use strict';
  const $=id=>document.getElementById(id), tr=(key,params)=>BooplandI18n.t('tops.'+key,params);
  const {dt,start,step,boost}=SpinArena;
  const board=$('board'),paint=TopPaint.create(board),dialog=document.querySelector('dialog');
  const key='boopland:spinning-tops:1';
  const has=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  const defaults=()=>({cup:true,stage:0,target:0,bowl:0,score:[0,0],wins:0,plays:0,best:0,
    streak:0,medals:0,cups:0,type:0,dir:1,balance:0,seed:0,run:null});
  const tabSave = window.BooplandProgress({
    merge(next, other, before) {
      for (const k of ['wins','plays','cups']) if (has(other[k],1e9))
        next[k] = Math.min(1e9, other[k] + Math.max(0, next[k] - (before[k] || 0)));
      if (has(other.best,1e9)) next.best = Math.max(next.best,other.best);
      if (has(other.medals,255)) next.medals |= other.medals;
      if (has(other.seed,1e9)) next.seed = Math.max(next.seed,other.seed);
    }
  });
  let data=defaults();
  try{
    const d=JSON.parse(tabSave.getItem(key));
    if(d&&typeof d==='object'){
      for(const k of ['wins','plays','cups','best','streak','seed'])if(has(d[k],1e9))data[k]=d[k];
      if(has(d.medals,255))data.medals=d.medals;
      if(has(d.target,7))data.target=d.target;
      if(has(d.type,3))data.type=d.type;
      if(has(d.bowl,3))data.bowl=d.bowl;
      if([-1,1].includes(d.dir))data.dir=d.dir;
      if([-1,0,1].includes(d.balance))data.balance=d.balance;
      if(typeof d.cup==='boolean')data.cup=d.cup;
      if(has(d.stage,7)){
        data.stage=d.stage;
        if(Array.isArray(d.score)&&d.score.length===2&&d.score.every(s=>has(s,1)))data.score=d.score;
        if(typeof d.cup==='boolean'&&validRun(d.run))data.run=d.run;
      }
    }
  }catch{}
  let g,mode='setup',panel='',history=[],impact=null,aim=null,drag=null,seen=0;
  let samples=[];
  // Plot both spin histories on a common scale. Each step down is a real loss,
  // so slow motion can be compared with the whole round at the result screen.
  function plot(){
    const chart=$('plot'),c=chart.getContext('2d');
    if(!samples.length||chart.hidden)return;
    const x=t=>16+560*t/Math.max(360,g.tick),y=v=>108-v*.96;
    c.clearRect(0,0,600,120);c.lineCap='round';c.lineJoin='round';
    for(const v of [0,50,100]){
      c.strokeStyle='#beb8a0';c.lineWidth=1.3;c.setLineDash([6,9]);
      c.beginPath();c.moveTo(12,y(v));c.lineTo(587,y(v));c.stroke();
    }
    for(const i of [1,0]){
      c.strokeStyle=c.fillStyle=i?'#bb5939':'#25776c';
      c.setLineDash(i?[10,6]:[]);c.lineWidth=4;c.beginPath();
      for(const s of samples)c.lineTo(x(s[0]),y(s[i+1]));
      const tx=x(g.tick),ty=y(i?g.b.spin:g.a.spin);
      c.lineTo(tx,ty);c.stroke();c.beginPath();
      if(i)c.arc(tx,ty,7,0,Math.PI*2);
      else {c.moveTo(tx,ty-9);c.lineTo(tx+8,ty+6);c.lineTo(tx-8,ty+6)}
      c.fill();
    }
  }
  let last=0,carry=0,stopTick=0,rate=1,freeze=0;
  const isReplay=()=>mode==='slow'||mode==='replay';
  const active=()=>mode==='battle'||isReplay();
  const level=()=>data.cup?data.stage:data.target;
  function config(){
    return {type:data.type,dir:data.dir,balance:data.balance,seed:data.seed,level:level(),
      bowl:data.cup?level()%4:data.bowl,power:1};
  }
  function save(){
    if(mode==='battle')data.run.tick=g.tick;
    try{tabSave.setItem(key,JSON.stringify(data))}catch{}
  }
  function set(id,s){
    const node=$(id);
    if(node.textContent!==s)node.textContent=s;
  }
  function button(id,label,fn,parent,pressed){
    const b=document.createElement('button');
    b.id=id;b.textContent=label;b.onclick=fn;
    if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);
    parent.append(b);return b;
  }
  for(let i=0;i<4;i++){
    const b=button('model'+i,'',()=>{data.type=i;prepare()},$('models'));
    const icon=document.createElement('canvas');b.append(icon);TopPaint.mini(icon,i);
    const label=document.createElement('span');label.id='name'+i;b.append(label);
  }
  function viz(){
    paint.draw(g,history,mode,aim,performance.now()/1000);
  }
  function update(){
    const {a,b}=g;
    const left=Math.max(0,a.ready-g.tick*dt);
    const points=p=>Math.ceil(p.spin);
    set('va',''+points(a));set('vb',''+points(b));
    $('barA').style.transform='scaleX('+a.spin/100+')';
    $('barB').style.transform='scaleX('+b.spin/100+')';
    set('time',mode==='setup'?(data.cup?data.score.join(' : '):'VS'):Math.ceil(30-g.tick*dt)+'″');
    if(mode!=='setup')plot();
    if(!active())return;
    const hit=impact&&g.tick-impact.tick<72;
    const action=$('action');
    const stance=SpinArena.stance(a,g.tick*dt);
    const text=a.spin<=6?'low':stance==='parry'?'parry':stance?'guard':left>1e-8?'wait':'ready';
    const eventText=hit?tr(impact.type)+'   ▲ −'+impact.a+'  /  ● −'+impact.b:tr(text);
    set('event',eventText);
    set('stats',tr('hits')+' × '+a.hits+'    ·    '+tr('wall')+' × '+a.wall);
    if(mode==='battle'){
      const disabled=left>1e-8||a.spin<=6;
      $('counter').disabled=disabled;
      if(action.getAttribute('aria-disabled')!==String(disabled))action.setAttribute('aria-disabled',disabled);
      action.style.setProperty('--fill',100*(1-left/1.4)+'%');
      set('action',a.spin<=6?tr('low'):disabled?tr(text)+'  '+(Math.ceil(left*10)/10).toFixed(1)+' s':tr('dash'));
    }
  }
  function info(){
    const ready=mode==='setup',result=mode==='result';
    const {a,b}=g,run=data.run;
    $('setup').hidden=!ready;$('outcome').hidden=!result;$('battle').hidden=!active();$('plot').hidden=ready;
    $('pause').hidden=!active();$('album').hidden=active();
    set('player','▲ '+tr('player')+' · '+tr('t'+a.type));
    set('opponent','● #'+(g.level+1)+' · '+tr('t'+b.type));
    $('action').removeAttribute('aria-disabled');
    $('counter').hidden=mode!=='battle';
    if(ready){
      for(let i=0;i<4;i++){
        $('model'+i).setAttribute('aria-pressed',data.type===i);
        set('name'+i,tr('t'+i));
        $('model'+i).title=tr('perk'+i);
        $('model'+i).setAttribute('aria-label',tr('t'+i)+' · '+tr('perk'+i));
      }
      set('select',(data.cup?tr('cup')+' '+(level()+1)+'/8':tr('train')+' #'+(level()+1))+'   ·   '+tr('b'+g.bowl));
      set('perk',tr('perk'+data.type));
      $('select').setAttribute('aria-label',tr('setup')+' · '+$('select').textContent);
      set('dir',tr('d0')+(data.dir===1?'  ↻':'  ↺'));
      set('balance',tr('h'+(data.balance+1)));
      set('action',tr('launch'));set('prompt',tr('swipe'));
    }else if(result){
      const winner=g.winner;
      const success=run.advance;
      set('result',tr(success?(g.level===7?'champion':'clear'):['win','loss','draw'][winner])+
        (data.cup?'  '+run.score.join(' : '):''));
      $('result').classList.toggle('loss',winner===1);
      set('summary',tr('finish')+'   '+Math.ceil(a.spin)+' / '+Math.ceil(b.spin)+'    ·    '+tr('hits')+' × '+a.hits);
      set('advice',g.reason==='time'?tr('time'):winner===1?tr(a.wall>2?'advice1':'advice0'):tr(winner===2?'draw':'stop'));
      const next=!data.cup||run.reset?'retry':success?(g.level===7?'newCup':'advance'):'next';
      set('action',tr(next));
      set('prompt','');
    }else if(isReplay()){
      set('prompt',tr(mode)+'  ·  ×'+rate);set('action',tr('end'));
    }else set('prompt',tr('tip'));
    $('prompt').hidden=!$('prompt').textContent;
    update();viz();wake();
  }
  function clearMotion(){
    history=[];samples=[];impact=null;seen=0;aim=drag=null;carry=freeze=last=0;
  }
  function prepare(){
    mode='setup';clearMotion();data.run=null;
    g=start(config());info();save();
  }
  function launch(angle,power){
    if(mode!=='setup'||panel)return;
    const cfg={...config(),angle,power};
    g=start(cfg);data.run={cfg,tick:0,dashes:[],peak:0,peakTick:0};
    data.seed++;mode='battle';clearMotion();rate=1;save();info();
  }
  function dash(x,y){
    if(mode!=='battle'||panel||!boost(g,0,x,y))return;
    data.run.dashes.push([g.tick,x,y]);update();viz();
  }
  function counter(){
    if(mode!=='battle'||panel||!SpinArena.parry(g))return;
    data.run.dashes.push([g.tick,0,0,1]);update();viz();
  }
  function replayMove([,x,y,guard]){
    if(guard===1)SpinArena.parry(g);
    else boost(g,0,x,y);
  }
  function finish(){
    const run=data.run;
    run.tick=g.tick;run.done=true;
    data.plays++;
    if(g.winner===0){
      data.wins++;data.streak++;
      data.best=Math.max(data.streak,data.best);
    }else data.streak=0;
    if(data.cup&&g.winner!==2)data.score[g.winner]++;
    run.score=data.score.slice();
    run.advance=data.cup&&data.score[0]===2;
    run.reset=data.cup&&data.score[1]===2;
    if(run.advance){
      data.medals|=1<<g.level;data.stage=(g.level+1)%8;
      if(!data.stage)data.cups++;
    }
    if(run.advance||run.reset)data.score=[0,0];
    mode='result';aim=drag=null;save();info();
  }
  // A replay stores just launch parameters and the tick of each accepted impulse.
  // Build the same world again for a resumed game, a highlight or a full replay.
  function simulate(playback){
    const run=data.run;
    if(g.tick%6===0)samples.push([g.tick,g.a.spin,g.b.spin]);
    if(playback&&seen<run.dashes.length&&run.dashes[seen][0]===g.tick){
      replayMove(run.dashes[seen++]);
    }
    const oldA=g.a.spin,oldB=g.b.spin;
    if(g.tick%2===0){
      history.push([g.a,g.b].map(({x,y})=>({x,y})));
      if(history.length>16)history.shift();
    }
    step(g);
    if(g.impact&&g.impact.tick===g.tick){
      const a=Math.round(oldA-g.a.spin),b=Math.round(oldB-g.b.spin);
      impact={...g.impact,a,b};
      if(!playback&&g.impact.type==='clash'){
        if(a+b>run.peak){run.peak=a+b;run.peakTick=g.tick}
        if(a+b>15&&!matchMedia('(prefers-reduced-motion: reduce)').matches)freeze=.045;
      }
    }
  }
  function seek(tick){
    clearMotion();g=start(data.run.cfg);
    while(g.tick<tick&&g.winner===null)simulate(true);
  }
  function playAgain(slow){
    mode=slow?'slow':'replay';
    const {peakTick,tick}=data.run,center=peakTick||tick;
    stopTick=slow?Math.min(tick,center+105):tick;rate=slow?.35:1;
    seek(slow?Math.max(0,center-118):0);info();
  }
  function endReplay(){
    mode='result';seek(data.run.tick);info();
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,idle=0;
  function wake(){
    clearTimeout(idle);
    if(!raf&&!panel&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  reduced.addEventListener('change',()=>{if(g)viz();wake()});
  function frame(now){
    raf=0;
    if(document.hidden||panel){last=0;return}
    if(mode==='setup'){
      if(!reduced.matches){last=now;viz();idle=setTimeout(wake,31)}
      return;
    }
    if(!active())return;
    wake();
    const delta=last?Math.min(.1,(now-last)/1000):0;last=now;
    if(freeze>0){freeze-=delta;return}
    carry+=delta*rate;
    while(carry>=dt){
      carry-=dt;simulate(isReplay());
      if(isReplay()&&g.tick>=stopTick){endReplay();return}
      if(g.winner!==null){finish();return}
      if(freeze>0)break;
    }
    update();viz();
  }
  function dismiss(){
    panel='';dialog.close();last=0;aim=drag=null;
    info();
  }
  function show(name){
    if(!name)return;
    panel=name;drag=aim=null;last=0;save();
    const content=$('content');content.replaceChildren();set('heading',tr(name));
    const node=(tag,text,cls,parent=content)=>{
      const el=document.createElement(tag);
      if(text)el.textContent=text;
      if(cls)el.className=cls;
      parent.append(el);return el;
    };
    if(name==='pause'){
      button('resume',tr('resume'),dismiss,content).className='primary';
      if(isReplay())button('end',tr('end'),()=>{endReplay();dismiss()},content);
      else button('restart',tr('restart'),()=>{prepare();dismiss()},content);
    }else if(name==='guide'){
      for(const k of ['swipe','rule','tip','counterTip','cost','build','slope','cupTip'])node('p',tr(k));
    }else if(name==='album'){
      for(const k of ['plays','wins','best','cups']){
        const row=node('div',tr(k),'row');node('strong',String(data[k]),'',row);
      }
      node('h3',tr('marks'));
      const medals=node('div','','medals');
      for(let i=0;i<8;i++){
        const earned=data.medals&(1<<i),card=node('div','',earned?'':'dim',medals);
        TopPaint.mini(node('canvas','','',card),start({level:i}).b.type,1,i*.4);
        node('b',(earned?'★ ':'')+'#'+(1+i),'',card);
      }
    }else if(name==='setup'){
      const row=node('div','','buttons');
      for(const cup of [true,false])button(cup?'cup':'train',tr(cup?'cup':'train'),()=>{
        data.cup=cup;prepare();show('setup');
      },row,data.cup===cup);
      if(!data.cup){
        node('h3',tr('rival')+' · '+tr('t'+g.b.type));
        const choose=node('div','','row');
        for(let i=0;i<8;i++)button('rival'+i,'#'+(i+1),()=>{
          data.target=i;prepare();show('setup');
        },choose,i===data.target);
        node('h3',tr('choose'));
        const terrain=node('div','','row');
        for(let i=0;i<4;i++)button('bowl'+i,tr('b'+i),()=>{
          data.bowl=i;prepare();show('setup');
        },terrain,i===data.bowl);
      }
      node('p',tr('cupTip'));
      button('done',tr(data.cup?'cup':'train')+'    #'+(g.level+1)+'   ·   '+tr('b'+g.bowl)+'    ✓',dismiss,content).className='primary';
    }
    if(!dialog.open){dialog.showModal();content.scrollTop=0;}
  }
  $('dir').onclick=()=>{data.dir*=-1;prepare()};
  $('balance').onclick=()=>{data.balance=data.balance===1?-1:data.balance+1;prepare()};
  $('select').onclick=()=>show('setup');
  $('slow').onclick=()=>playAgain(true);$('replay').onclick=()=>playAgain(false);
  $('guide').onclick=()=>show('guide');$('pause').onclick=()=>show('pause');
  $('album').onclick=()=>show('album');$('close').onclick=dismiss;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  function action(){
    if(mode==='setup')launch(Math.atan2(g.b.y-g.a.y,g.b.x-g.a.x),1);
    else if(mode==='battle')dash(g.b.x-g.a.x+g.b.vx*.17,g.b.y-g.a.y+g.b.vy*.17);
    else if(mode==='result')prepare();
    else endReplay();
  }
  $('action').onclick=action;
  $('counter').onclick=counter;
  board.addEventListener('pointerdown',e=>{
    if(panel||drag||e.button!==0||(mode!=='setup'&&mode!=='battle'))return;
    board.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,...paint.locate(e)};
  });
  function vector(e){
    const pt=paint.locate(e),x=pt.x-drag.x,y=pt.y-drag.y,r=Math.hypot(x,y);
    if(mode==='battle')return {x:pt.x-g.a.x,y:pt.y-g.a.y};
    const power=Math.min(1,r/.68);
    const angle=Math.atan2(y,x),ghost=start({...config(),angle,power}),path=[];
    // The preview ends where the first collision or a player input could change it.
    for(let i=0;i<83&&!ghost.impact;i++){
      if(i%4===0)path.push([ghost.a.x,ghost.a.y]);
      step(ghost);
    }
    return {x:x/.68,y:y/.68,power,angle,r,path};
  }
  board.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    aim=vector(e);
    if(mode==='setup')set('prompt',tr('power',{p:Math.round(aim.power*100)}));
    viz();
  });
  board.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id)return;
    const v=vector(e);aim=drag=null;
    if(mode==='setup'){
      if(v.r>.09)launch(v.angle,v.power);
      else {set('prompt',tr('swipe'));viz()}
    }else dash(v.x,v.y);
  });
  function cancel(){
    drag=aim=null;
    if(mode==='setup')set('prompt',tr('swipe'));
    if(g)viz();
  }
  board.addEventListener('pointercancel',cancel);
  board.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)cancel()});
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.code==='KeyP'&&panel==='pause'){dismiss();return}
    if(panel)return;
    if(active()&&(e.code==='KeyP'||e.code==='Escape')){e.preventDefault();show('pause');return}
    if(e.code==='KeyG'&&mode==='battle'){e.preventDefault();counter();return}
    if(e.code==='Space'&&!e.target.matches('button,a')){
      e.preventDefault();action();
    }
  });
  function sleep(){
    if(drag)cancel();
    if(active()&&!panel)show('pause');
    save();last=0;
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep();else wake()});
  window.addEventListener('blur',()=>{if(drag||active()&&!panel)sleep()});
  window.addEventListener('pagehide',sleep);
  document.addEventListener('freeze',sleep);
  window.addEventListener('boopland:languagechange',()=>{info();if(panel)show(panel)});
  new ResizeObserver(()=>{paint.resize();cancel()}).observe(board);
  const run=data.run;
  function validRun(r){
    const c=r?.cfg;
    return c&&has(c.type,3)&&has(c.level,7)&&has(c.seed,1e9)&&has(c.bowl,3)&&Number.isFinite(c.angle)&&c.power>0&&c.power<=1
      &&[-1,0,1].includes(c.balance)&&[-1,1].includes(c.dir)&&has(r.tick,3600)&&has(r.peakTick,r.tick)
      &&Array.isArray(r.dashes)&&r.dashes.length<=23&&r.dashes.every(v=>Array.isArray(v)&&has(v[0],r.tick)&&Number.isFinite(v[1]+v[2])&&
        (v.length===3||(v.length===4&&v[3]===1&&v[1]===0&&v[2]===0)))
      &&(!r.done||(Array.isArray(r.score)&&r.score.length===2&&r.score.every(s=>has(s,2))));
  }
  if(validRun(run)){
    seek(run.tick);
    if(g.winner!==null&&run.done){mode='result';info()}
    else if(!run.done&&g.winner===null){
      // A page can be hidden between the input and its first simulation tick.
      if(run.dashes[seen]?.[0]===g.tick)replayMove(run.dashes[seen++]);
      mode='battle';info();show('pause');
    }else prepare();
  }else prepare();
})();
