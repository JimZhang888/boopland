'use strict';
const Goldfish=(()=>{
  const $=s=>document.querySelector(s), t=(k,v)=>BooplandI18n.t('goldfish.'+k,v);
  const canvas=$('#pond'),modal=$('dialog'),icon=Paint.icon;
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{stars:'max'},
    merge(next,other,before){
      next.counts.forEach((count,i)=>{
        const old=before.counts?.[i],latest=other.counts?.[i];
        if(valid(latest,1000000))next.counts[i]=Math.min(999999,latest+Math.max(0,count-(valid(old,1000000)?old:0)));
      });
      if(Array.isArray(other.items)&&JSON.stringify(next.items)===JSON.stringify(before.items||[]))next.items=other.items;
    }
  });
  const key='boopland:goldfish-scoop:1',valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  const data={counts:Array(12).fill(0),stars:Array(9).fill(0),items:[]};
  let g=Scoop.make(window.BooplandFeed?.pick(Scoop.orders.length)),tank=null,food=null,drag=null,pointer=null,panel='',page=0,storage=true,started=false;
  let last=0,accum=0,lastMessage='',savedSecond=-1;
  const num=()=>data.counts.filter(Boolean).length;
  const name=i=>t('fish').split(',')[i];
  const itemName=i=>t('items').split(',')[i];
  const label=()=>g.level<0?t('pool',{n:g.pool+1}):t('level',{n:g.level+1});
  function sprite(i,item=false){
    const cols=item?3:4;
    return '<span role="img" aria-label="'+(item?itemName(i):name(i))+'" class="sprite'+(item?' decor':'')+'" style="background-position:'+i%(cols)*100/(cols-1)+'% '+Math.floor(i/cols)*100/(item?1:2)+'%"></span>';
  }
  function save(){
    const {level,pool,haul,wet,wear,spare,start,time,result,notice}=g;
    try{
      (window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({...data,tank:!!tank,round:{portions:g.portions,bait:g.bait,h:g.h,level,pool,haul,wet,wear,spare,start,time,result,notice}}));
      storage=true;
    }catch{storage=false}
  }
  function read(){
    let v;
    try{v=(window.BooplandFeed?.storage ?? localProgress).getItem(key)}catch{storage=false}
    try{v=JSON.parse(v)}catch{return}
    if(!v||typeof v!=='object')return;
    data.counts=data.counts.map((_,i)=>valid(v.counts?.[i],1000000)?v.counts[i]:0);
    data.stars=data.stars.map((_,i)=>valid(v.stars?.[i],4)?v.stars[i]:0);
    if(Array.isArray(v.items))for(const o of v.items.slice(0,6)){
      if(valid(o?.id,6)&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&!data.items.some(a=>a.id===o.id)){
        data.items.push({id:o.id,x:Scoop.clamp(o.x,.15,.85),y:Scoop.clamp(o.y,.22,.78)});
      }
    }
    const r=v.round;
    if(!r||!valid(r.level+1,10)||typeof r.level!=='number'||!valid(r.pool,4))return;
    const a=Scoop.make(r.level,r.pool);
    if(!Array.isArray(r.haul)||r.haul.length>a.targets.length||new Set(r.haul).size!==r.haul.length||
      !r.haul.every((id,i)=>data.counts[id]&&(a.level<0?a.targets.includes(id):a.targets[i]===id))||
      !Number.isFinite(r.wet)||r.wet>=100||!valid(r.wear,100)||r.wet<r.wear||
      !['','lost','won','timeout'].includes(r.result)||typeof r.start!=='boolean'||
      (r.result==='won')!==(r.haul.length===a.targets.length))return;
    if(a.level>=0){
      if(!valid(r.spare,a.spare+1)||!Number.isFinite(r.time)||r.time<0||r.time>a.time||
        (r.spare===0)!==(r.result==='lost')||(r.time===0)!==(r.result==='timeout'))return;
      a.spare=r.spare;a.time=r.time;
    }else if(r.result&&r.result!=='won')return;
    a.start=r.start;a.wet=r.wet;a.wear=r.wear;a.result=r.result;a.haul=r.haul;
    a.notice=['kick','rush','heavy','soak','against'].includes(r.notice)?r.notice:'';
    a.fish=a.fish.filter(f=>!a.haul.includes(f.id));
    if(valid(r.portions,3))a.portions=r.portions;
    const b=r.bait;
    if(b&&a.portions<2&&a.fish.some(f=>f.id===b.id)&&Number.isFinite(b.x+b.y+r.h+b.left)&&r.h>0&&b.left>0&&b.left<=3.4){
      a.bait={id:b.id,x:Scoop.clamp(b.x,78,402),y:Scoop.clamp(b.y*a.h/r.h,78,a.h-74),left:b.left}
    }
    g=a;
    if(v.tank===true)makeTank();
  }
  function makeTank(){
    tank=Scoop.make(-1,0,g.h);
    const all=tank.fish.concat(Scoop.make(-1,0,g.h).fish);
    tank.fish=[];
    data.counts.forEach((n,id)=>{
      if(n) tank.fish.push({...all[id],id,x:84+id%4*102,y:g.h*(.22+.28*Math.floor(id/4)),dx:id%2?1:-1});
    });
    food={active:false}
  }
  function redraw(){
    if(started)Paint.draw(tank||g,!!tank,data.items,food)
  }
  function cancel(){
    g.net=null;drag=null;
    if(pointer!==null&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);
    pointer=null
  }
  function layout(){
    if(!started)return;
    cancel();Paint.layout(tank||g,!!tank);redraw()
  }
  function tools(){
    $('#tools').innerHTML=Array.from({length:6},(_,i)=>{
      const on=data.items.some(o=>o.id===i);
      return '<button class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-act="item" data-i="'+i+'" title="'+itemName(i)+'">'+sprite(i,true)+'</button>'
    }).join('');
  }
  function hud(){
    $('#count').textContent=num()+'/12';
    $('#place').dataset.act=tank?'tank':g.level<0?'pools':'levels';
    $('#place').innerHTML=tank?icon('back')+t('back'):icon(g.level<0?'net':'lantern')+label()+icon('down');
    $('#status').innerHTML=tank?icon('tank')+num()+'/12':
      (g.level>=0?'<span id="clock">'+icon('clock')+'<b></b></span>'+(g.targets[g.haul.length]!=null?sprite(g.targets[g.haul.length]):icon('check')):icon('book'))+
      g.haul.length+'/'+g.targets.length;
    $('#nets').innerHTML=icon('net')+'× '+(g.level<0?'∞':g.spare);
    const bait=$('#bait');
    bait.textContent=t('bait')+' ×'+g.portions;
    bait.disabled=!g.portions||!!g.result;
    bait.classList.toggle('on',g.aiming);
    bait.setAttribute('aria-pressed',g.aiming);
    $('#nets').title=t('nets');
    $('#tools').hidden=!tank;$('#meters').hidden=!!tank;
    $('#stats [data-act="retry"]').hidden=!!tank;
    canvas.setAttribute('aria-label',tank?t('feed'):t('guide'));
    if(tank)tools();
    for(const b of document.querySelectorAll('nav button')){
      const on=b.dataset.act===(tank?'tank':g.level<0?'pools':'levels');
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
    }
    lastMessage='';feedback()
  }
  function feedback(){
    const msg=tank?(num()?'feed':'none'):Scoop.message(g);
    if(msg!==lastMessage){
      const id=g.haul.at(-1);
      $('#hint').textContent=t(msg,{fish:name(id)});
      if(msg==='caught'&&data.counts[id]===1)$('#hint').insertAdjacentHTML('afterbegin',icon('book'));
      $('#hint').className=['release','caught'].includes(msg)?'good':['guide','order','aim','follow','feed','none','cast','lure'].includes(msg)?'':'warn';
      lastMessage=msg;
    }
    if(tank)return;
    let wet=Math.floor(g.wet);
    if($('#percent').textContent!==wet+'%'){
      $('#percent').textContent=wet+'%';
      $('#water').style.width=wet+'%';
      $('#water').style.backgroundColor=wet>=84?'#d56846':wet>=65?'#d69b47':'';
    }
    if($('#wear').style.width!==g.wear+'%')$('#wear').style.width=g.wear+'%';
    if(g.level>=0){
      const remain=Math.ceil(g.time);
      if($('#clock b').textContent!==remain+'s')$('#clock b').textContent=remain+'s';
      $('#clock').classList.toggle('warn',remain<=10);
      if(g.start&&remain!==savedSecond){savedSecond=remain;save()}
    }
  }
  const button=(act,text,i='',cls='')=>'<button data-act="'+act+'" class="'+cls+'" data-i="'+i+'">'+text+'</button>';
  const line=ids=>'<div class="line">'+ids.map(id=>sprite(id)).join('')+'</div>';
  const stars=n=>'<div class="medal" aria-label="'+n+'/3">'+icon('star').repeat(n)+'</div>';
  const rating=()=>Math.max(1,3-Scoop.orders[g.level][1]+g.spare);
  function show(view,id=0){
    cancel();panel=view;page=id;
    let title='',body='',actions=button('close',t('resume'),'','primary');
    const retry=button('restart',t('retry'));
    if(view==='help'){
      body='<div class="help">'+[['net','guide'],['tank','cast'],['drop','dry'],['kick','risk'],['lantern','rule'],['star','stars'],['tank','feed']].map(([pic,k])=>'<div><i>'+icon(pic)+'</i>'+t(k)+'</div>').join('')+'</div>';
    }else if(view==='pause'||view==='retry'){
      if(view==='retry'){title=t('reset');actions=button('close',t('close'))+button('restart',t('retry'),'','primary')}
      else if(!tank)actions=retry+actions;
      body='<h3>'+(tank?t('tank'):label())+'</h3>';
      if(!tank&&g.level>=0&&view==='pause'){
        body+='<div class="line">'+g.targets.map((id,i)=>'<span class="'+(i<g.haul.length?'done':i===g.haul.length?'current':'')+'">'+sprite(id)+'</span>').join('')+'</div><p>'+t('order')+'</p>';
      }else body+=line(tank?[]:g.haul)+'<p>'+t('keep')+'</p>';
    }else if(view==='levels'){
      title=t('challenge')+' · '+data.stars.reduce((a,b)=>a+b,0)+'/27';
      body='<p>'+t('rule')+'</p><div class="grid">'+Scoop.orders.map(([ids,n,secs],i)=>
        button('level','<b>'+t('level',{n:i+1})+'</b><div class="mission">'+sprite(ids[0])+' × '+ids.length+'</div><div class="quota">'+icon('net')+n+' · '+secs+'s</div>'+stars(data.stars[i]),i,!tank&&g.level===i?'on':'')).join('')+'</div>';
      actions=button('pools',t('practice'))+actions
    }else if(view==='pools'){
      title=t('practice');
      body='<p>'+t('choose')+'</p><div class="grid pools">'+Scoop.pools.map((ids,i)=>
        button('pool','<b>'+t('pool',{n:i+1})+'</b>'+line(ids),i,!tank&&g.pool===i&&g.level<0?'on':'')).join('')+'</div>';
    }else if(view==='book'){
      title=t('book')+' · '+num()+'/12';
      body='<div class="grid book">'+data.counts.map((n,i)=>button('detail',sprite(i)+'<b>'+name(i)+'</b><small>'+(n?'× '+n:'—')+'</small>',i,(n?'':'locked ')+(i>=8?'rare':''))).join('')+'</div>';
      if(!tank)actions=button('tank',t('tank'))+actions;
    }else if(view==='detail'){
      const pool=Scoop.pools.findIndex(ids=>ids.includes(id));
      title=name(id);
      body='<div class="page">'+sprite(id)+'</div><p>'+(id>=8?t('rare')+' · ':'')+'× '+data.counts[id]+'</p><p>'+t('choose')+'</p>';
      actions=button('book',t('book'))+button('pool',t('find',{n:pool+1}),pool,'primary');
    }else if(view==='result'){
      const win=g.result==='won';
      title=t(g.result);
      body='<h3>'+label()+' · '+g.haul.length+'/'+g.targets.length+'</h3>'+line(g.haul);
      if(win&&g.level>=0)body+=stars(rating())+'<p>'+t('best')+' '+data.stars[g.level]+'/3</p>';
      if(!win)body+=(g.result==='lost'?'<p class="warn">'+t(g.notice)+'</p>':'')+'<p>'+t('order')+'</p>';
      actions=button('tank',t('tank'))+(win?retry+button(g.level===8?'levels':'next',g.level===8?t('challenge'):t('next'),'','primary'):button('restart',t('retry'),'','primary'));
    }
    $('#caption').textContent=title||t(view);
    $('article').innerHTML=body+(storage?'':'<p class="warn">'+t('volatile')+'</p>');
    $('#actions').innerHTML=actions;
    if(!modal.open)modal.showModal();
    $('article').scrollTop=0;
    redraw()
  }
  function close(){modal.close();last=0;panel='';wake()}
  function begin(level,pool=0){
    close();tank=null;g=Scoop.make(level,pool);hud();layout();save()
  }
  function action(act,id){
    switch(act){
      case 'close':
        if(g.result&&!tank){if(panel==='result')begin(g.level,g.pool);else show('result')}
        else close();break;
      case 'bait':
        if(!tank&&g.portions&&!g.result&&pointer===null){g.aiming=!g.aiming;hud()}
        break;
      case 'pool':begin(-1,id);break;
      case 'level':begin(id);break;
      case 'next':g.level<0?begin(-1,(g.pool+1)%4):begin(g.level+1);break;
      case 'restart':begin(g.level,g.pool);break;
      case 'tank':
        close();if(tank)tank=null;else makeTank();
        hud();layout();save();if(!tank&&g.result)show('result');break;
      case 'item':{
        if(!tank)return;
        const i=data.items.findIndex(o=>o.id===id);
        if(i>=0)data.items.splice(i,1);
        else data.items.push({id,x:.2+(id%3)*.3,y:id<3?.77:.47});
        tools();save();break;
      }
      default:show(act,id)
    }
  }

  function point(e){
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)/r.width*480,y:(e.clientY-r.top)/r.height*(tank||g).h}
  }
  function down(e){
    if(!started||modal.open||pointer!==null||!e.isPrimary||e.button!==0)return;
    const {x,y}=point(e);
    if(tank){
      drag=data.items.slice().reverse().find(o=>Math.hypot(x-o.x*480,y-o.y*tank.h)<52);
      if(!drag)food={active:true,x:Scoop.clamp(x,71,409),y:Scoop.clamp(y,76,tank.h-73)};
    }else{
      if(g.aiming){
        if(Scoop.cast(g,x,y)){save();hud();redraw();wake()}
        return
      }
      Scoop.dip(g,x,y);if(!g.net)return
    }
    pointer=e.pointerId;canvas.setPointerCapture(pointer);
    if(timer){last=performance.now();wake()}
    feedback();redraw()
  }
  function move(e){
    if(pointer!==e.pointerId)return;
    const {x,y}=point(e);
    if(!tank)Scoop.move(g,x,y);
    else if(drag){drag.x=Scoop.clamp(x/480,.15,.85);drag.y=Scoop.clamp(y/tank.h,.22,.78)}
  }
  function up(e){
    if(pointer!==e.pointerId)return;
    move(e);
    if(!tank&&g.net){
      const n=g.haul.length;Scoop.lift(g);
      if(g.haul.length>n){
        const id=g.haul.at(-1);data.counts[id]=Math.min(999999,data.counts[id]+1);
        if(g.result==='won'&&g.level>=0)data.stars[g.level]=Math.max(data.stars[g.level],rating());
      }
      hud()
    }
    cancel();save();redraw()
  }
  function tick(){
    if(tank){
      tank.t+=Scoop.dt;
      for(const f of tank.fish)Scoop.swim(tank,f,food);
    }else{
      const was=g.net,result=g.result;
      Scoop.step(g);
      if((was&&!g.net)||result!==g.result){cancel();hud();save()}
      if(g.result&&!g.effect)show('result')
    }
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,timer=0;
  function wake(){
    clearTimeout(timer);timer=0;
    if(!raf&&!modal.open&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=0;
    if(!modal.open&&!document.hidden){
      accum+=last?Math.min(.1,Math.max(0,(now-last)/1000)):0;
      while(accum>=Scoop.dt&&!modal.open){accum-=Scoop.dt;tick()}
      feedback();redraw();last=now;
      if(modal.open)return;
      if(pointer!==null||(!tank&&(g.effect||g.result||g.level>=0&&g.start)))wake();
      else timer=setTimeout(wake,reduced.matches?48:25);
    }
  }
  function suspend(){
    if(!started)return;
    cancel();save();
    if(!modal.open)show(g.result&&!tank?'result':'pause')
  }
  function init(){
    read();
    document.querySelectorAll('[data-art]').forEach(el=>el.innerHTML=icon(el.dataset.art));
    document.addEventListener('click',e=>{
      const b=e.target.closest('button[data-act]');
      if(b)action(b.dataset.act,Number(b.dataset.i||0))
    });
    modal.addEventListener('cancel',e=>{e.preventDefault();action('close')});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&!modal.open){e.preventDefault();show('pause')}});
    canvas.addEventListener('pointerdown',down);
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up);
    for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(e.pointerId===pointer){cancel();save()}});
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else wake()});
    window.addEventListener('pagehide',suspend);
    window.addEventListener('blur',()=>{if(pointer!==null||(!tank&&g.level>=0&&g.start&&!g.result))suspend()});
    window.addEventListener('boopland:languagechange',()=>{hud();if(panel)show(panel,page)});
    started=true;hud();layout();
    if(!tank&&g.result)show('result');
    else if(!tank&&g.level>=0&&g.start)show('pause');
    new ResizeObserver(layout).observe($('#stage'));
    wake();
  }
  const boot=Paint.ready.then(init);
  window.BooplandLoader?.waitFor(boot);
  return {get round(){return tank||g}};
})();

