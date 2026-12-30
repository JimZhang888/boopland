(()=>{
  'use strict';
  const M=Meadow, $=id=>document.getElementById(id), t=(name,vars)=>BooplandI18n.t('honey-heist.'+name,vars);
  const types=Object.keys(M.towers), key='boopland:honey-heist:1',feed=window.BooplandFeed;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const dialog=document.querySelector('dialog'),map=$('map');
  let audio,save={stars:[],games:{},id:0,sound:false,speed:1};
  try{
    const data=JSON.parse((feed?.storage??window.BooplandStorage??localStorage).getItem(key));
    if(data&&typeof data==='object'){
      if(Number.isInteger(data.id)&&M.boards[data.id])save.id=data.id;
      if(data.games&&typeof data.games==='object'&&!Array.isArray(data.games))save.games=data.games;
      if(Array.isArray(data.stars))save.stars=data.stars.slice(0,M.boards.length).map(n=>[1,2,3].includes(n)?n:0);
      save.sound=data.sound===true;
      if([1,2,3].includes(data.speed))save.speed=data.speed;
    }
  }catch{}
  const first=feed?.pick(M.boards.length)??save.id;
  let s,check,selected=-1,type='',notice='',mode='',last=0,acc=0,prevSave=0;
  const field=makeField(map,()=>({s,selected,type}));
  function sound(f,d=.07,shape='sine',vol=.04){
    if(!save.sound||document.hidden)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume();
      const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime;
      osc.type=shape;
      osc.frequency.setValueAtTime(f,at);osc.frequency.exponentialRampToValueAtTime(f*.48,at+d);
      gain.gain.setValueAtTime(vol,at);gain.gain.exponentialRampToValueAtTime(.0001,at+d);
      osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(at+d);
    }catch{}
  }
  function valid(x,id){
    return x?.id===id&&Number.isInteger(x.wave)&&M.boards[id].waves[x.wave]&&['plan','run','lost','won'].includes(x.phase)&&
      Array.isArray(x.placed)&&x.placed.length===M.boards[id].pads.length&&
      x.placed.every(o=>o===null||o&&types.includes(o.type)&&[0,1,2].includes(o.rank)&&[o.spent,o.cd,o.idle,o.face].every(Number.isFinite))&&
      Array.isArray(x.units)&&x.units.every(u=>u&&Object.hasOwn(M.kinds,u.kind)&&M.boards[id].paths[u.lane]&&
        [u.hp,u.max,u.x,u.y,u.d,u.freeze,u.shield].every(Number.isFinite))&&
      [x.gold,x.honey,x.clock,x.elapsed,x.stopped,x.rescued].every(Number.isFinite)&&
      Number.isInteger(x.issued)&&x.issued>=0&&x.issued<=M.boards[id].waves[x.wave].ants.length;
  }
  // Compare against this tab's own last snapshot. A stale, untouched tab
  // must never write on pagehide, even if another tab changed the save.
  let snapshot='';
  function persist(automatic=false){
    save.id=s.id;save.games[s.id]={state:s,check};
    const local=JSON.stringify(save);
    if(local===snapshot)return;
    try{
      const store=feed?.storage??window.BooplandStorage??localStorage;
      let output=local;
      if(snapshot){
        const latest=store.getItem(key);
        if(latest&&latest!==snapshot){
          const prev=JSON.parse(snapshot);
          let remote;
          try{remote=JSON.parse(latest)}catch{}
          if(remote?.games&&Array.isArray(remote.stars)){
            const old=JSON.stringify(prev.games[s.id]), now=JSON.stringify(save.games[s.id]);
            const changed=now!==old||prev.id!==s.id;
            // A newer playthrough of this same map takes precedence over an
            // automatic checkpoint from another tab.
            if(automatic&&JSON.stringify(remote.games[s.id])!==old)return;
            if(changed){remote.games[s.id]=save.games[s.id];remote.id=s.id}
            for(const setting of ['sound','speed']){
              if(prev[setting]!==save[setting])remote[setting]=save[setting];
            }
            save.stars.forEach((n,i)=>{
              if(n)remote.stars[i]=Math.max(n,remote.stars[i]||0);
            });
            output=JSON.stringify(remote);
          }
        }
      }
      store.setItem(key,output);
      snapshot=local;
    }catch{}
  }
  function enter(id,fresh=false){
    const old=save.games[id];
    s=!fresh&&valid(old?.state,id)?old.state:M.newGame(id);
    check=!fresh&&valid(old?.check,id)?old.check:null;
    field.clear();reset();sync();persist();
    if(s.phase==='run')show('pause');
    else if(ended())show('result');
    else close();
  }
  function reset(){
    selected=-1;type='';notice='';acc=0;last=0;
  }
  function ended(){return s.phase==='won'||s.phase==='lost'}
  function pop(node,tag,value,cls){
    const el=document.createElement(tag);
    if(value!==null)el.textContent=value;
    if(cls)el.className=cls;
    node.append(el);return el;
  }
  function pic(node,art,variant,cls){
    const el=pop(node,'canvas',null,cls);el.setAttribute('aria-hidden','true');
    return Sketch.icon(art,el,variant);
  }
  function button(node,label,fn,cls){
    const b=pop(node,'button',label,cls);
    b.onclick=()=>{sound(480);fn()};
    return b;
  }
  function label(el,value){
    el.setAttribute('aria-label',value);el.title=value;
  }
  function hint(){
    const item=s.placed[selected],k=item?.type||type;
    $('clear').hidden=selected<0&&!type;
    $('hint').classList.toggle('alert',!!notice);
    if(notice)return t(notice);
    if(k){
      const rank=item?.rank||0;
      return (item?t(k)+' '+['I','II','III'][rank]:t('slot'))+' · '+t(k+'Info',{v:M.towers[k].power[rank]});
    }
    if(selected>=0)return t('choose');
    if(s.phase==='run'){
      const n=s.units.reduce((sum,u)=>sum+(u.back?M.kinds[u.kind].loot:0),0);
      if(s.focus)return t('aim');
      return n?t('risk',{n}):t(s.units.length?'mark':'march');
    }
    const w=M.wave(s);
    if(s.id===0&&!s.wave)return t(s.placed.filter(Boolean).length<2?'first':'ready');
    if(w.ants.some(a=>a.kind==='queen'))return t('queenTip');
    if(s.id===2&&!s.wave)return t('guardTip');
    if(s.id===3&&!s.wave)return t('relayTip');
    return t(s.wave?'again':'fork');
  }
  function price(b,value,sell=false){
    const el=pop(b,'span',null,'cost');
    pic(el,'nut');el.append((sell?'+':'')+value);
    if(!sell)b.dataset.cost=value;
  }
  function deck(){
    const box=$('deck'),item=s.placed[selected];
    box.replaceChildren();
    box.className=item?'manage':'';
    if(!item){
      for(const [i,k] of types.entries()){
        const b=button(box,null,()=>choose(k),type===k?'chosen':'');
        b.id=k;b.setAttribute('aria-pressed',type===k);
        pic(b,k,false,'icon');pop(b,'span',t(k));price(b,M.cost(k));
        b.title=(i+1)+' · '+t(k+'Info',{v:M.towers[k].power[0]});
      }
    }else{
      const max=item.rank===2;
      const b=button(box,null,()=>command('upgrade'));
      b.id='upgrade';b.disabled=max;
      pop(b,'span',max?'Ⅲ':'↑','symbol');
      pop(b,'span',t(max?'max':'upgrade'));
      if(!max){
        price(b,M.cost(item.type,item.rank+1));
        b.title=t(item.type+'Info',{v:M.towers[item.type].power[item.rank+1]});
      }
      if(['cone','bow'].includes(item.type)){
        const swap=button(box,null,()=>command('target'));
        swap.id='target';
        if(item.hold)pic(swap,'jar',false,'icon');
        else pop(swap,'span','⇄','symbol');
        pop(swap,'span',t(item.hold?'hold':'any'));
        pop(swap,'small','↔ '+t('switch'));
      }else box.classList.add('two');
      const sell=button(box,null,()=>command('sell'));
      sell.id='sell';
      pop(sell,'span','−','symbol');pop(sell,'span',t('sell'));price(sell,M.refund(item),true);
    }
  }
  function status(){
    $('gold').textContent=s.gold;
    $('stock').textContent=s.honey+'/5';$('stock').classList.toggle('danger',s.honey<=2);
    $('brief').textContent=hint();
    if(s.phase==='run'){
      const upcoming=M.wave(s).ants.slice(s.issued);
      for(const el of $('column').children){
        const remaining=upcoming.concat(s.units).filter(u=>u.kind===el.dataset.kind).length;
        el.lastChild.textContent='×'+remaining;
        el.style.opacity=remaining?'1':'.46';
      }
    }
    $('paw').disabled=!s.paw||s.phase!=='run'||!s.units.length;
    $('deck').querySelectorAll('[data-cost]').forEach(b=>b.classList.toggle('poor',s.gold<+b.dataset.cost));
  }
  function sync(){
    const w=M.wave(s),l=M.level(s),running=s.phase==='run';
    $('levelName').textContent=String(s.id+1).padStart(2,'0')+' · '+t('map'+s.id);
    $('wave').textContent=t('wave',{n:s.wave+1,m:l.waves.length});
    $('steps').replaceChildren();
    l.waves.forEach((_,i)=>pop($('steps'),'i',null,i===s.wave?'on':i<s.wave?'past':''));
    $('column').replaceChildren();
    for(const name of Object.keys(M.kinds)){
      const count=w.ants.filter(u=>u.kind===name).length;
      if(!count)continue;
      const x=pop($('column'),'span',null);x.title=t(name);x.dataset.kind=name;
      pic(x,name,name==='guard');pop(x,'span','×'+count);
    }
    $('speed').textContent=save.speed+'×';
    $('sound').setAttribute('aria-pressed',save.sound);label($('sound'),t('sound'));
    $('paw').title=t('power');
    $('go').querySelector('span').textContent=t(running?'pause':'start');
    $('goIcon').setAttribute('d',running?'M6 5h3v14H6ZM15 5h3v14h-3Z':'M6 4v16l13-8Z');
    deck();status();field.draw();wake();
  }
  function changed(){
    notice='';sound(570);sync();persist();
  }
  function build(i,k){
    if(M.place(s,i,k)){
      selected=-1;type='';changed();
      field.effect('build',M.level(s).pads[i]);
    }else{
      selected=i;type=k;notice='poor';sync();
    }
  }
  function pick(i){
    sound(370);notice='';
    if(i<0){type='';selected=-1}
    else if(type&&!s.placed[i])return build(i,type);
    else {selected=selected===i?-1:i;type=''}
    sync();
  }
  function choose(k){
    notice='';
    if(selected>=0&&!s.placed[selected])return build(selected,k);
    selected=-1;type=type===k?'':k;
    sync();
  }
  function command(cmd){
    const item=s.placed[selected];
    if(!item)return;
    if(cmd==='upgrade'&&!M.improve(s,selected)){
      if(item.rank<2)notice='poor';
      status();return;
    }
    if(cmd==='sell'){M.sell(s,selected);selected=-1}
    if(cmd==='target')M.toggle(s,selected);
    changed();
  }
  function go(){
    if(s.phase==='run')return show('pause');
    if(ended())return show('result');
    check=clone(s);reset();M.begin(s);changed();
  }
  function slap(){
    if(!M.paw(s,effect))return;
    if(s.phase!=='run')finishWave();
    else {status();persist()}
    field.draw();
  }
  function finishWave(){
    if(s.phase==='won')save.stars[s.id]=Math.max(M.stars(s),save.stars[s.id]||0);
    if(!ended())check=null;
    reset();sync();persist();
    if(ended())show('result');
  }
  function effect(name,u,p,strong){
    if(name==='paw')sound(148,.31,'triangle',.19);
    if(name==='take')sound(645,.09,'sine',.035);
    if(name==='lost')sound(185,.33,'triangle',.11);
    if(name==='bow'||name==='cone')sound(name==='bow'?390:240,.06,'triangle',.026);
    if(name==='save'||name==='wave')sound(850,.14,'sine',.043);
    if(name==='end')sound(s.honey?940:121,.46,'triangle',.16);
    field.effect(name,u,p,strong);
  }
  function resize(){
    const box=$('play').getBoundingClientRect();
    const w=Math.min(box.width,box.height*1.48),h=Math.min(box.height,box.width*1.13);
    map.style.width=w+'px';map.style.height=h+'px';
    field.resize();field.draw();
  }
  let scheduled=false;
  function wake(){
    if(scheduled||document.hidden)return;
    scheduled=true;requestAnimationFrame(animate);
  }
  function animate(time){
    scheduled=false;
    const dt=last?Math.max(0,Math.min(.16,(time-last)/1000)):0;
    last=time;
    if(!mode&&!document.hidden){
      const running=s.phase==='run';
      if(running){
        acc+=dt*save.speed;
        const before=[s.gold,s.honey,s.units.length,s.units.filter(u=>u.back).length].join(',');
        while(acc>=M.D&&s.phase==='run'){M.step(s,effect);acc-=M.D}
        if(s.phase!=='run')finishWave();
        else{
          if(before!==[s.gold,s.honey,s.units.length,s.units.filter(u=>u.back).length].join(',')){
            if(notice&&s.gold!==+$('gold').textContent)notice='';
            status();
          }
          if(time-prevSave>1800){prevSave=time;persist(true)}
        }
      }
      if(running||field.busy())field.draw(dt);
      if(s.phase==='run'||field.busy())wake();
      else last=0;
    }
  }
  function close(){
    mode='';last=0;wake();
    if(dialog.open)dialog.close();
  }
  function dismiss(){
    if(mode==='result')return;
    if(ended())show('result');
    else close();
  }
  function retry(){
    if(!check)return enter(s.id,true);
    s=clone(check);check=null;reset();field.clear();close();sync();persist();
  }
  function show(page){
    mode=page;persist(true);
    const content=$('content'),done=$('done'),won=s.phase==='won',all=M.boards.every((_,i)=>save.stars[i]);
    content.replaceChildren();
    $('heading').textContent=t(page==='result'?won?all?'all':'win':'lose':page);
    $('x').hidden=page==='result';
    done.textContent=t(page==='pause'||page==='menu'?'resume':'ok');done.onclick=dismiss;
    if(page==='help'){
      pop(content,'p',t('rule'));
      pop(content,'p',t('build'));
      pop(content,'p',t('markRule'));
      function entry(k,value){
        const item=pop(content,'div',null,'entry');
        pic(item,k,k==='guard');const text=pop(item,'div',null);
        pop(text,'b',t(k));text.append(value);
      }
      entry('paw',t('power'));
      for(const k of types)entry(k,t(k+'Info',{v:M.towers[k].power[0]}));
      for(const k of ['guard','relay','queen'])entry(k,t(k+'Tip'));
      pop(content,'p',t('stars'));pop(content,'small',t('keys'));
    }else if(page==='levels'){
      pop(content,'p','★ '+save.stars.reduce((sum,n)=>sum+(n||0),0)+' / '+M.boards.length*3+' · '+t('stars'));
      const list=pop(content,'div',null,'list');
      M.boards.forEach((_,i)=>{
        const locked=i!==0&&!save.stars[i-1]&&!save.games[i];
        const b=button(list,(i+1)+' · '+t('map'+i),()=>enter(i),i===s.id?'current':'');
        b.disabled=locked;
        pop(b,'small',locked?t('locked'):stars(save.stars[i]||0));
      });
    }else if(page==='result'){
      const r=pop(content,'div',null,'result');
      pic(r,'bear',won?'yay':'sad');
      if(won)pop(r,'div',stars(M.stars(s)),'medals');
      pop(r,'p',t('score',{h:s.honey,r:s.rescued,n:s.stopped}));
      pop(r,'small',t(won?'stars':s.id===0?'first':'fork'));
      const row=pop(content,'div',null,'row');
      const next=won&&s.id<M.boards.length-1;
      if(!won||next)button(row,t('levels'),()=>show('levels'));
      button(row,t('restart'),()=>enter(s.id,true));
      done.textContent=t(won?next?'next':'levels':'retry');
      done.onclick=()=>won?next?enter(s.id+1):show('levels'):retry();
    }else{
      const r=pop(content,'div',null,'result');
      pic(r,'bear','watch');
      pop(r,'p',t('map'+s.id)+' · '+$('wave').textContent);
      const row=pop(content,'div',null,'row');
      button(row,t('levels'),()=>show('levels'));
      button(row,t('help'),()=>show('help'));
      if(check)button(row,t('retry'),retry);
      button(row,t('restart'),()=>enter(s.id,true));
    }
    if(feed)pop(content,'small',feed.saveNote);
    if(!dialog.open)dialog.showModal();
    content.scrollTop=0;
    done.focus({preventScroll:true});
  }
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  function direct(id){
    if(!M.mark(s,id))return false;
    type='';selected=-1;changed();
    return true;
  }
  map.onclick=e=>{
    const pad=field.nearest(e);
    if(!type&&s.phase==='run'&&direct(field.ant(e)))return;
    pick(pad);
  };
  map.onpointermove=e=>{if(e.pointerType==='mouse')field.hover(field.nearest(e))};
  map.onpointerleave=()=>field.hover(-1);
  $('clear').onclick=()=>pick(-1);
  $('go').onclick=go;
  $('paw').onclick=slap;
  $('speed').onclick=()=>{
    save.speed=save.speed%3+1;$('speed').textContent=save.speed+'×';persist();sound(490);
  };
  $('sound').onclick=()=>{
    save.sound=!save.sound;$('sound').setAttribute('aria-pressed',save.sound);sound(510,.18);persist();
  };
  for(const id of ['menu','help','levels','scout'])$(id).onclick=()=>show(id==='scout'?'help':id);
  $('x').onclick=dismiss;
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  dialog.onclick=e=>{if(e.target===dialog)dismiss()};
  window.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.closest?.('a,button'))return;
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(mode){
      if(mode==='pause'&&e.code==='Space'){e.preventDefault();dismiss()}
      return;
    }
    if(e.code==='Space'){e.preventDefault();go();return}
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      const pads=M.level(s).pads;
      const [dx,dy]=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[e.key];
      let best=Infinity,found=selected;
      pads.forEach((p,i)=>{
        const x=p.x-(pads[selected]?.x??300),y=p.y-(pads[selected]?.y??250);
        const d=x*dx+y*dy;
        const score=Math.hypot(x,y)+Math.abs(x*dy-y*dx)*1.3;
        if(d>0&&score<best){found=i;best=score}
      });
      selected=found<0?0:found;type='';notice='';sync();map.focus();return;
    }
    if(/^[1-4]$/.test(e.key))choose(types[Number(e.key)-1]);
    if(e.code==='KeyU')command('upgrade');
    if(e.code==='KeyF')command('target');
    if(e.code==='KeyP')slap();
    if(e.code==='KeyK'&&s.units.length){
      const next=s.units.findIndex(u=>u.id===s.focus)+1;
      direct(s.units[next]?.id??s.focus);
    }
    if(e.key==='Escape'){e.preventDefault();if(selected>=0||type)pick(-1);else show('menu')}
  });
  window.addEventListener('boopland:languagechange',()=>{sync();if(mode)show(mode);resize()});
  function leave(){
    if(s.phase==='run'&&!mode)show('pause');
    persist(true);last=0;
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else {last=0;wake()}});
  window.addEventListener('blur',leave);
  window.addEventListener('pagehide',leave);
  window.addEventListener('pageshow',()=>{last=0;resize();wake()});
  for(const el of document.querySelectorAll('[data-art]')){
    const id=el.dataset.art;Sketch.icon(id==='carry'?'ant':id,el,id==='carry');el.setAttribute('aria-hidden','true');
  }
  enter(first);resize();
  new ResizeObserver(resize).observe($('play'));
})();

