(() => {
  'use strict';
  const T=Tides,art=HarborArt,$=q=>document.querySelector(q);
  const tr=(key,values)=>BooplandI18n.t('tidal.'+key,values);
  const name=i=>String(i+1).padStart(2,'0')+' · '+tr('m'+i);
  const text=(q,v)=>{const n=$(q);if(n.textContent!==String(v))n.textContent=v;};
  const symbol=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const img=id=>'<canvas aria-hidden="true" width="132" height="132" data-art="'+id+'"></canvas>';
  const shell=n=>symbol('shell')+'<b>'+n+'</b>';
  function fill(node,html) {
    node.innerHTML=html;
    for(const el of node.querySelectorAll('[data-art]')){
      const id=el.dataset.art;
      art.icon(el,/^[012]$/.test(id)?Number(id):id);
    }
  }
  const copy=s=>JSON.parse(JSON.stringify(s));
  const stage=$('#map'),sheet=$('#sheet'),scene=art.board(stage);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.tidal-outposts.v1',feed=window.BooplandFeed;
  let persistence=true;
  function load(){
    try{return JSON.parse((feed?.storage??window.BooplandStorage??localStorage).getItem(key))||{};}
    catch{ return {}; }
  }
  const record=load();
  function valid(s) {
    if(!s||!Number.isInteger(s.index)||!Number.isInteger(s.wave))return false;
    const chart=T.maps[s.index];
    return !!chart?.waves[s.wave]?.[s.pack]&&['ready','sail','won','lost'].includes(s.phase)&&
      [s.coins,s.hp,s.clock,s.gate,s.kills,s.tide].every(x=>Number.isFinite(x)&&x>=0)&&
      Array.isArray(s.towers)&&s.towers.length===chart.sites.length&&s.towers.every(t=>!t||T.guns[t.type]?.range[t.lv]&&[0,1].includes(t.to))&&
      Array.isArray(s.enemies)&&s.enemies.every(e=>T.bestiary[e?.kind]&&[0,1].includes(e.lane)&&Number.isFinite(e.d));
  }
  const picked=feed?.pick(T.maps.length);
  let s=picked==null&&valid(record.battle)?record.battle:T.create(picked??0);
  let checkpoint=valid(record.before)&&record.before.index===s.index&&record.before.wave===s.wave&&record.before.phase==='ready'?record.before:null;
  let stars=T.maps.map((_,i)=>[1,2,3].includes(record.stars?.[i])?record.stars[i]:0);
  let speed=[1,2,3].includes(record.speed)?record.speed:1,sound=record.sound!==false;
  let selected,berth,wood=true,toast='',expiration=0,modal='',lastFocus;
  let bank=0,visual=0,prev=performance.now(),lastDraw=0,saved=prev,needsDraw=true;
  const done=()=>s.phase==='won'||s.phase==='lost';
  const ready=()=>s.phase==='ready';
  // A parked tab must never roll back a newer battle (or mute choice) on pagehide.
  let baseline=JSON.stringify(record.battle),dirty=false;
  function save(intent='tick') {
    if(!dirty&&intent==='tick')return;
    saved=performance.now();
    try {
      const storage=feed?.storage??window.BooplandStorage??localStorage;
      const latest=load();
      const writeBattle=intent==='command'||!valid(latest.battle)||
        (dirty&&JSON.stringify(latest.battle)===baseline);
      if(intent==='tick'&&!writeBattle&&!done())return;
      stars=stars.map((n,i)=>Math.max(n,[1,2,3].includes(latest.stars?.[i])?latest.stars[i]:0));
      if(intent!=='sound'&&typeof latest.sound==='boolean')sound=latest.sound;
      if(intent!=='speed'&&[1,2,3].includes(latest.speed))speed=latest.speed;
      const battle=writeBattle?s:latest.battle,before=writeBattle?checkpoint:latest.before;
      storage.setItem(key,JSON.stringify({battle,before,stars,speed,sound}));
      persistence=true;
      if(writeBattle)baseline=JSON.stringify(s);
      dirty=false;
    }catch{persistence=false;}
  }
  window.addEventListener('storage',e=>{
    if(feed||e.key!==key)return;
    const remote=load();
    if(typeof remote.sound==='boolean')sound=remote.sound;
    if([1,2,3].includes(remote.speed))speed=remote.speed;
    stars=stars.map((n,i)=>Math.max(n,[1,2,3].includes(remote.stars?.[i])?remote.stars[i]:0));
    update();
  });
  function defaultSpot() {
    selected=s.towers.length-1;
    berth=s.towers[selected]?.to??s.tide;
    wood=true;toast='';bank=0;scene.reset();needsDraw=true;
  }
  defaultSpot();

  // Short unpitched thumps and bubbles. Nothing runs until the first gesture.
  let audio;
  function wake(){
    if(!sound)return;
    try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
  }
  function effect(hz,duration=.09,vol=.05,end=.38) {
    if(!sound||!audio||audio.state!=='running'||document.hidden)return;
    const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime;
    osc.type='sine';osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(hz*end,at+duration);
    gain.gain.value=.0001;gain.gain.exponentialRampToValueAtTime(vol,at+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(at+duration+.02);
  }
  document.addEventListener('pointerdown',wake);
  function resize() {
    const box=$('#field').getBoundingClientRect();
    const k=Math.min(box.width/720,box.height/552);
    if(k<=0)return;
    const size=Math.min(2.6,Math.max(1,k*devicePixelRatio));
    stage.width=Math.round(720*size);stage.height=Math.round(552*size);
    if(!CSS.supports('width','1cqw')){
      $('#chart').style.width=720*k+'px';$('#chart').style.height=552*k+'px';
    }
    paint(0);
  }
  function paint(elapsed){
    scene.draw(s,selected,berth,wood,visual,elapsed,reduced.matches);
    needsDraw=false;
  }
  function notify(key,ms=3600){toast=key;expiration=performance.now()+ms;}
  const lane=l=>tr(l?'bay':'beach');
  const waveTitle=(w=s.wave)=>tr('wave',{n:w+1,max:T.maps[s.index].waves.length});
  function hint() {
    const t=s.towers[selected],count=s.towers.filter(Boolean).length;
    if(s.mark)return 'marked';
    if(toast&&performance.now()<expiration)return toast;
    if(!ready()&&s.enemies.length)return 'mark';
    if(!t&&!wood)return 'fixed';
    if(t?.lock)return 'held';
    if(ready()&&s.index===0&&!s.wave){
      if(!count&&selected===1&&!berth)return 'tip0';
      if(count===1&&s.coins>=45)return 'tip1';
    }
    if(!count)return 'place';
    if(ready()&&T.wave(s).some(g=>g.units.includes('k')))return 'boss';
    if(ready()&&s.wave)return 'ready';
    if(!ready()&&!s.gate&&s.enemies.length>1)return 'push';
    if(t&&!t.raft)return 'fixed';
    return 'drift';
  }
  function siteLabels() {
    const host=$('#sites');
    const spots=T.maps[s.index].sites;
    if(host.children.length!==spots.length*2){
      host.replaceChildren();
      for(let i=0;i<spots.length*2;i++){
        const b=document.createElement('button');
        b.dataset.col=i>>1;b.dataset.side=i%2;host.append(b);
      }
    }
    for(const b of host.children){
      const i=Number(b.dataset.col),l=Number(b.dataset.side);
      const p=spots[i][l],t=s.towers[i];
      b.hidden=!!t&&l!==t.to&&!t.raft;
      b.style.left=p.x/7.2+'%';b.style.top=p.y/5.52+'%';
      const label=t?.raft&&t.to!==l?tr('move'):t?tr('g'+t.type):'+';
      b.setAttribute('aria-label',tr('spot',{route:lane(l),n:i+1})+' · '+label);
      b.setAttribute('aria-pressed',i===selected&&(t?t.to===l:berth===l));
    }
  }
  $('#sites').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    selected=Number(b.dataset.col);berth=Number(b.dataset.side);
    const here=s.towers[selected];
    if(here?.raft&&here.to!==berth&&!here.trip&&!here.oar){command('move');return;}
    toast='';effect(480,.075,.036);update();
  };
  $('#chart').addEventListener('click',event=>{
    if(s.phase!=='sail'||event.target.closest('button'))return;
    const r=stage.getBoundingClientRect();
    let id=0,nearest=Math.max(22,34*r.width/720);
    for(const e of s.enemies){
      const d=Math.hypot(event.clientX-r.left-e.x*r.width/720,event.clientY-r.top-e.y*r.height/552);
      if(d<nearest){id=e.id;nearest=d;}
    }
    if(id||s.mark)command('mark',id);
  });
  function builds(){
    for(const id of ['raft','stone'])art.icon($('#'+id+' canvas'),id);
    fill($('#guns'),T.guns.map((g,i)=>'<button data-cmd="build" data-type="'+i+'">'+img(i)+'<span>'+tr('g'+i)+shell(g.price)+'</span><small>'+tr('d'+i)+'</small></button>').join(''));
  }
  function details() {
    const t=s.towers[selected];
    $('#types').hidden=$('#guns').hidden=!!t;
    $('#info').hidden=$('#options').hidden=!t;
    if(t){
      const price=T.guns[t.type].up[t.lv];
      fill($('#info'),img(t.type)+'<strong>'+tr('g'+t.type)+' '+['Ⅰ','Ⅱ','Ⅲ'][t.lv]+'</strong><span>'+tr('d'+t.type)+'</span><span>✦ '+T.strength(t)+'</span><span>◎ '+T.range(t)+'</span>');
      fill($('#options'),'<button data-cmd="up" '+(!price?'disabled':'')+'>'+tr(price?'up':'max')+(price?'<small>'+shell(price)+'</small>':'★★★')+'</button>'+
        (t.raft?'<button data-cmd="lock" aria-pressed="'+t.lock+'">'+img('anchor')+tr(t.lock?'unlock':'lock')+'</button><button data-cmd="move">'+symbol('swap')+'<span></span></button>':'')+
        '<button data-cmd="sell">'+tr('sell')+'<small>+'+shell(T.refund(s,t))+'</small></button>');
    }else{
      $('#raft').setAttribute('aria-pressed',wood);$('#stone').setAttribute('aria-pressed',!wood);
    }
  }
  function forecast() {
    const groups=T.wave(s);
    const a=groups[s.pack],b=groups[s.pack+1]??T.maps[s.index].waves[s.wave+1]?.[0];
    fill($('#wave'),'<span>'+waveTitle()+'</span><small>'+tr('forecast')+' ›</small>');
    [[a,'current'],[b,'next']].forEach(([g,key])=>{
      const el=$('#'+key);
      el.dataset.lane=g?g.lane:'';
      fill(el,g?img(g.units.includes('k')?'k':g.units[0])+lane(g.lane):tr('last'));
    });
  }
  function sync() {
    const groups=T.wave(s),t=s.towers[selected];
    const next=groups[s.pack+1],last=groups[groups.length-1];
    const time=next?Math.ceil(Math.max(0,next.time-s.clock)):0;
    text('#until',next?time+'s →':s.wave<T.maps[s.index].waves.length-1?'→':'·');
    $('#until').classList.toggle('soon',!!next&&time<=2);
    const progress=done()?1:(s.pack+Math.min(1,(s.clock-groups[s.pack].time)/((next?.time??(last.time+last.gap*last.units.length+7))-groups[s.pack].time)))/groups.length;
    $('#bar').style.width=progress*100+'%';
    text('#hp',s.hp);text('#cash',s.coins);
    $('#hp').parentNode.setAttribute('aria-label',tr('hp')+' '+s.hp);
    $('#cash').parentNode.setAttribute('aria-label',tr('coins')+' '+s.coins);
    text('#hint',tr(hint()));
    $('#sluice').disabled=s.phase!=='sail'||!!s.gate||!s.enemies.length;
    text('#sluice span',s.gate?Math.ceil(s.gate)+'s':tr('gate'));
    if(t){
      const price=T.guns[t.type].up[t.lv];
      $('[data-cmd=up]').disabled=!price||s.coins<price;
      if(t.raft){
        const m=$('[data-cmd=move]');
        m.disabled=!!(t.trip||t.oar);
        if(m.firstElementChild)m.firstElementChild.hidden=!!t.oar;
        text('[data-cmd=move] span',t.oar?Math.ceil(t.oar)+'s':tr('move'));
      }
    }else for(const b of $('#guns').children)b.disabled=T.guns[b.dataset.type].price>s.coins;
  }
  function update(){
    text('#level span',name(s.index));text('#speed',speed+'×');
    const soundText=tr(sound?'off':'on');
    $('#sound').setAttribute('aria-label',soundText);$('#sound').title=soundText;
    fill($('#sound'),symbol(sound?'audio':'mute'));
    fill($('#launch'),symbol(ready()?'play':'pause')+(ready()?tr('go'):tr('action')));
    $('#launch').disabled=ready()&&!s.towers.some(Boolean);
    siteLabels();details();forecast();sync();needsDraw=true;requestFrame();
  }
  function command(cmd,type) {
    if(modal||done())return;
    const t=s.towers[selected];
    if(cmd==='stone'||cmd==='raft'){
      wood=cmd==='raft';
      notify(wood?'drift':'fixed');
    }else{
      if(cmd==='sell'&&t){berth=t.to;wood=t.raft;}
      if(cmd==='start'&&ready()&&s.towers.some(Boolean)){checkpoint=copy(s);prev=performance.now();}
      if(!T.act(s,cmd,selected,type,wood,berth))return;
      toast='';
      if(cmd==='gate')notify('push',3000/speed);
      if(cmd==='lock'&&!t.lock)notify('drift');
      save('command');
    }
    effect(cmd==='gate'?250:cmd==='up'?490:330,cmd==='gate'?.38:.13,.07,cmd==='up'?1.8:.45);
    update();
  }
  $('#work').onclick=e=>{
    const button=e.target.closest('[data-cmd]');
    if(button)command(button.dataset.cmd,Number(button.dataset.type));
  };
  $('#speed').onclick=()=>{speed=speed%3+1;text('#speed',speed+'×');save('speed');};
  $('#sound').onclick=()=>{sound=!sound;if(sound){wake();effect(520);}update();save('sound');};
  $('#sluice').onclick=()=>command('gate');
  $('#launch').onclick=()=>ready()?command('start'):open('pause');
  $('#stop').onclick=()=>open('pause');
  $('#guide').onclick=()=>open('guide');
  $('#forecast').onclick=()=>open('forecast');
  $('#level').onclick=()=>open('menu');

  const starsFor=()=>s.hp===T.hp?3:s.hp>=4?2:1;
  const badge=n=>'<div class="stars">'+'★'.repeat(n)+'☆'.repeat(3-n)+'</div>';
  const button=(cmd,label,primary=false)=>'<button data-page="'+cmd+'"'+(primary?' class="primary"':'')+'>'+tr(label||cmd)+'</button>';
  const unlock=i=>!i||i===s.index||stars[i]||stars[i-1]||i===picked;
  const row=(image,content)=>'<div class="row">'+img(image)+'<p>'+content+'</p></div>';
  let destination=0;
  function open(mode) {
    if(!sheet.open)lastFocus=document.activeElement;
    modal=mode;save();
    let title=tr(mode),content='',actions='';
    const summary='<p>'+name(s.index)+' · '+waveTitle()+'</p>';
    if(mode==='guide'){
      content=row('port',tr('goal'))+'<p>'+tr('place')+' '+tr('pairs')+'</p>'+row('raft',tr('raftHelp'))+row('stone',tr('fixed'))+
        row(0,tr('economy')+' '+tr('stats'))+row('k',tr('foes')+' '+tr('mark')+' '+tr('marked'))+'<p>'+tr('push')+'</p><p>'+tr('keys')+'</p>';
    }else if(mode==='forecast'){
      content='<p>'+tr('pairs')+'</p>';
      T.maps[s.index].waves.forEach((groups,w)=>{
        content+='<p><b>'+waveTitle(w)+'</b></p>';
        for(const g of groups)content+='<div class="row"><b>'+Number(g.time.toFixed(1))+'s</b><strong data-lane="'+g.lane+'">'+lane(g.lane)+'</strong><span>'+g.units.map(img).join('')+'</span></div>';
      });
    }else if(mode==='menu'){
      title+=' · '+stars.reduce((a,b)=>a+b,0)+' / '+stars.length*3+' ★';
      content='<p>'+tr('menuNote')+'</p><div class="chapters">'+stars.map((n,i)=>'<button data-map="'+i+'" '+(unlock(i)?'':'disabled')+' aria-pressed="'+(i===s.index)+'">'+name(i)+badge(n)+'</button>').join('')+'</div>';
    }else if(mode==='confirm'){
      content='<p>'+name(destination)+'</p><p>'+tr('discard')+'</p>';
      actions=button('back','close')+button('new',destination===s.index?'retry':'go',true);
    }else if(mode==='pause'){
      content=summary+'<p>'+tr('goal')+'</p><p>'+tr('hp')+' '+s.hp+' / '+T.hp+' · '+(feed?.saveNote??tr(persistence?'saved':'temporary'))+'</p>';
      actions=button('retry')+button('back','resume',true);
    }else if(done()){
      const win=s.phase==='won';
      title=win&&stars.every(Boolean)?tr('all'):tr(s.phase);
      content='<div class="result">'+img(win?'port':'k')+(win?badge(starsFor()):'')+summary+tr('tally',{n:s.kills})+' · '+tr('hp')+' '+s.hp+'/'+T.hp+'</div>';
      actions=button('new','retry')+(win?(T.maps[s.index+1]?button('advance',null,true):button('menu',null,true)):button('again','retryWave',true));
    }
    text('#headline',title);
    fill($('article'),content);fill($('#actions'),actions);
    $('#dismiss').hidden=mode==='won'||mode==='lost';
    if(!sheet.open)sheet.showModal();
    ($('dialog .primary')||$('#dismiss')).focus({preventScroll:true});
    $('article').scrollTop=0;
    if(mode==='menu')$('.chapters [aria-pressed=true]').scrollIntoView({block:'nearest'});
  }
  function close(){
    if(done()){open(s.phase);return;}
    modal='';sheet.close();prev=performance.now();requestFrame();
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  }
  function begin(state) {
    s=state;checkpoint=null;defaultSpot();close();update();save('command');
  }
  function ask(i) {destination=i;open('confirm');}
  $('#dismiss').onclick=close;
  sheet.oncancel=e=>{e.preventDefault();close();};
  sheet.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.map!==undefined){
      const i=Number(b.dataset.map);
      if(i===s.index&&!done()){close();return;}
      if(!unlock(i))return;
      if(done()||(!s.wave&&ready()&&!s.towers.some(Boolean)))begin(T.create(i));
      else ask(i);
      return;
    }
    switch(b.dataset.page){
      case 'back':close();break;
      case 'menu':open('menu');break;
      case 'advance':begin(T.create(s.index+1));break;
      case 'retry':ask(s.index);break;
      case 'new':begin(T.create(modal==='confirm'?destination:s.index));break;
      case 'again':begin(checkpoint?copy(checkpoint):T.create(s.index));break;
    }
  };
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('a'))return;
    if(modal)return;
    if(e.code==='Space'||e.code==='Escape'){
      if(e.code==='Space'&&document.activeElement.matches('button:focus-visible')&&document.activeElement.id!=='launch')return;
      e.preventDefault();
      if(ready()&&e.code==='Space')command('start');else open('pause');
    }else if(/^[123]$/.test(e.key))command('build',Number(e.key)-1);
    else if(e.code==='KeyF'&&s.enemies.length){
      const next=s.enemies.findIndex(e=>e.id===s.mark)+1;
      command('mark',s.enemies[next]?.id||0);
    }
    else if(e.code==='KeyG')command('gate');
    else if(e.code==='KeyU')command('up');
  });
  function suspend() {
    if(s.phase==='sail'&&!modal)open('pause');
    prev=performance.now();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else {prev=performance.now();requestFrame();}});
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('boopland:languagechange',()=>{
    builds();update();
    if(modal)open(modal);
  });
  function event(kind,a,b,t,i,radius) {
    scene.emit(kind,a,b,t,i,radius);
    if(kind==='fire')effect([220,133,650][t.type],.095,.029);
    if(kind==='leak')effect(175,.35,.09,.22);
    if(kind==='tide'){effect(380,.24,.045,1.4);toast='';}
  }
  let pending=0,lastSync=0;
  let scheduled=false,idleTimer=0;
  function requestFrame(){
    if(document.hidden||scheduled)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    scheduled=true;
    requestAnimationFrame(loop);
  }
  function loop(now) {
    scheduled=false;
    const dt=Math.min(.12,Math.max(0,(now-prev)/1000));prev=now;
    if(document.hidden||modal)return;
    visual+=dt;
    let elapsed=0;
    if(!ready()&&!done()) {
      const pack=s.pack;
      bank+=dt*speed;
      while(bank>=T.dt&&s.phase==='sail'){
        T.tick(s,event);dirty=true;bank-=T.dt;elapsed+=T.dt;
      }
      if(ready()||done()){
        bank=0;
        if(s.phase==='won')stars[s.index]=Math.max(stars[s.index],starsFor());
        if(ready()){
          notify('cleared',4800);checkpoint=null;
          if(!s.towers[selected])berth=s.tide;
        }
        update();paint(reduced.matches?1:.4);save();
        effect(done()&&!s.hp?190:420,.28,.09,s.hp?1.6:.3);
        if(done())open(s.phase);
      }else if(pack!==s.pack)update();
      else if(now-lastSync>85||$('#sluice').disabled!==Boolean(s.gate||!s.enemies.length)){
        sync();lastSync=now;
      }
      if(now-saved>1300)save();
    }else{
      if(toast&&now>=expiration){toast='';sync();}
      elapsed=dt;
    }
    pending+=elapsed;
    if(needsDraw||(!reduced.matches||!ready())&&now-lastDraw>(ready()?47:15)){
      paint(pending);pending=0;lastDraw=now;
    }
    if(modal)return;
    if(!ready()&&!done())requestFrame();
    else if(!reduced.matches)idleTimer=setTimeout(requestFrame,43);
    else if(toast)idleTimer=setTimeout(requestFrame,Math.max(1,expiration-now));
  }
  reduced.addEventListener('change',()=>{needsDraw=true;requestFrame();});
  builds();update();resize();
  new ResizeObserver(resize).observe($('#field'));
  if(done())open(s.phase);
  else if(s.phase==='sail')open('pause');
})();
