(() => {
  'use strict';
  const E=Starhold, A=StarArt, I=BooplandI18n, feed=window.BooplandFeed;
  const t=(key,data)=>I.t('starhold.'+key,data);
  const $=selector=>document.querySelector(selector);
  const board=$('#board'), art=A.make(board), modal=$('dialog');
  const key='boopland:clockwork-starhold:v1';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const count=E.waves.length;
  const levelOK=l=>Number.isInteger(l)&&l>=0&&l<count;
  let memory={best:Array(count).fill(0),runs:{},level:0,mute:false}, speed=1;
  let fx=[],popup='',detail=0,previous='',s,frame=0,dirty=true,elapsed=0,then=0,lastSave=0;
  let sound, lastPop=-1;
  const storage=()=>feed?.storage??window.BooplandStorage??localStorage;
  function valid(run,l){
    return run?.level===l && E.waves[l]?.[run.wave] && ['live','ready','won','lost'].includes(run.phase)
      && Array.isArray(run.rings)&&run.rings.length===(l<4?1:2)
      && run.rings.every(r=>[0,1].includes(r?.axis)&&
        (r.winding==null||Number.isInteger(r.winding)&&r.winding>=0&&r.winding<=E.windTicks)&&E.guns[r.type]&&Array.isArray(r.reload)&&r.reload.length===4&&[1,2,3].includes(r.rank))
      && Array.isArray(run.foes)&&run.foes.every(f=>f&&Object.hasOwn(E.foes,f.kind)&&[0,1,2,3].includes(f.gate))
      && Number.isSafeInteger(run.hp)&&run.hp>=0&&run.hp<=5&&Number.isSafeInteger(run.clock)
      && Number.isSafeInteger(run.next)&&run.next>=0&&run.next<=E.plan(run).length;
  }
  function read(){
    try{
      const old=JSON.parse(storage().getItem(key));
      if(!old||typeof old!=='object'||Array.isArray(old))return;
      const runs={};
      for(let l=0;l<count;l++)if(valid(old.runs?.[l],l))runs[l]=old.runs[l];
      const best=Array.from({length:count},(_,i)=>[1,2,3].includes(old.best?.[i])?old.best[i]:0);
      return {best,runs,level:levelOK(old.level)?old.level:0,mute:old.mute===true};
    }catch{}
  }
  memory=read()||memory;
  const first=feed?.pick(count)??memory.level;
  let savedRun=JSON.stringify(memory.runs[first]);
  function merge(other){
    if(!other)return;
    memory.best=memory.best.map((score,i)=>Math.max(score,other.best[i]));
    for(const [l,run] of Object.entries(other.runs))if(+l!==s.level)memory.runs[l]=run;
  }
  // A paused tab never owns a newer window's settings or checkpoint. Only
  // explicit play in this tab can take over a conflicting run of the same map.
  function save(reason='clock'){
    lastSave=performance.now();
    const state=JSON.stringify(s);
    if(reason==='clock'&&state===savedRun)return;
    const other=read();
    merge(other);
    if(reason==='sound'&&other){
      other.mute=memory.mute;
      try{storage().setItem(key,JSON.stringify(other));}catch{}
      return;
    }
    if(other){
      if(reason==='clock'&&JSON.stringify(other.runs[s.level])!==savedRun)return;
      if(reason!=='sound')memory.mute=other.mute;
    }
    memory.runs[s.level]=s; memory.level=s.level;
    try{storage().setItem(key,JSON.stringify(memory));savedRun=state;}catch{}
  }
  window.addEventListener('storage',event=>{
    if(feed||event.key!==key||!s)return;
    const latest=read();
    if(!latest)return;
    merge(latest);
    if(memory.mute!==latest.mute){memory.mute=latest.mute;refresh();}
    if(popup==='map')fill();
  });
  function activate(){
    if(memory.mute)return;
    try{
      sound??=new (window.AudioContext||window.webkitAudioContext)();
      if(sound.state==='suspended')sound.resume().catch(()=>{});
    }catch{}
  }
  // Very short, unpitched mechanical clicks and individual impact effects.
  function blip(event){
    if(!sound || memory.mute || document.hidden || sound.state!=='running')return;
    const time=sound.currentTime;
    if(event==='shot'&&time-lastPop<.095)return;
    if(event==='shot')lastPop=time;
    const [hz,end,length,volume]=({
      turn:[450,90,.064,.05],catch:[830,270,.06,.038],shot:[290,65,.082,.037],
      leak:[165,46,.36,.105],bite:[96,42,.34,.08],hold:[940,65,.46,.047],
      won:[350,1080,.35,.054],lost:[220,48,.49,.07],ready:[320,660,.18,.043]
    })[event]||[670,340,.062,.032];
    const osc=sound.createOscillator(),gain=sound.createGain();
    osc.type='triangle';osc.frequency.setValueAtTime(hz,time);
    osc.frequency.exponentialRampToValueAtTime(end,time+length);
    gain.gain.setValueAtTime(volume,time);gain.gain.exponentialRampToValueAtTime(.0001,time+length);
    osc.connect(gain);gain.connect(sound.destination);osc.start();osc.stop(time+length);
  }
  const svg=(d,extra='')=>'<svg aria-hidden="true" viewBox="0 0 24 24" '+extra+'><path d="'+d+'"/></svg>';
  const arrow=axis=>svg('M12 2V22 M6 8L12 2L18 8 M6 16L12 22L18 16',axis?'style="transform:rotate(90deg)"':'');
  const heart=empty=>svg('M12 21C5 15 1 12 2 7Q5 0 12 6Q19 0 22 7C23 12 19 15 12 21Z',empty?'class="empty"':'');
  const playIcon=svg('M6 4L20 12L6 20Z','fill="currentColor"');
  const hourglass=svg('M4 2H20M4 22H20M6 2Q5 9 11 12Q5 15 6 22M18 2Q19 9 13 12Q19 15 18 22M9 6H15M9 18H15');
  const image=(kind,id,rank=1)=>'<canvas width="154" height="154" aria-hidden="true" data-kind="'+kind+'" data-id="'+id+'" data-rank="'+rank+'"></canvas>';
  const icons=node=>node.querySelectorAll('canvas[data-kind]').forEach(c=>A.icon(c,c.dataset.kind,c.dataset.kind==='foe'?c.dataset.id:+c.dataset.id,+c.dataset.rank));
  const stars=n=>'<div class="stars" role="img" aria-label="'+n+'/3">'+[0,1,2].map(i=>image('star',+(i<n))).join('')+'</div>';
  const label=(el,text)=>{el.setAttribute('aria-label',text);el.title=text;};
  const text=(el,msg)=>{if(el.textContent!==msg)el.textContent=msg;};
  const two=n=>String(n).padStart(2,'0');
  const name=l=>two(l+1)+' · '+t('lv'+l);
  const waveText=()=>t('wave',{n:s.wave+1,m:E.waves[s.level].length});
  const enemies={m:'m',f:'fast',h:'armor',s:'swarm',t:'shield',b:'boss'};
  const isReady=()=>s.phase==='ready';
  const done=()=>['won','lost'].includes(s.phase);
  function hint(){
    const l=s.level,line=E.plan(s), r=s.rings[0];
    if(!l&&!s.wave){
      const axis=s.foes[0]?.gate%2;
      const goal=Number.isInteger(axis)?axis:line[s.next]?.axis;
      if(r.turn)return t('rest');
      if(goal!==undefined&&r.axis!==goal)return t('aim'+goal);
      if(isReady())return t('first');
      return t('watch');
    }
    if(!isReady()){
      const boss=s.foes.find(f=>f.kind==='b');
      if(boss&&boss.bite<=105)return t('warn',{r:t(boss.target?'inner':'outer')});
      if(s.foes.some(f=>f.pos>.72))return t(s.level>=2&&!s.used?'danger':'rest');
      if(s.foes.some(f=>f.kind==='t'&&f.mask!==3))return t('shield');
      if(boss)return t('boss');
      if(l<4&&!r.turn){
        const f=s.foes[0];
        const axis=f?f.gate%2:line[s.next]?.axis;
        if(axis!==undefined&&axis!==r.axis)return t('aim'+axis);
      }
    }
    if(isReady()&&s.wave===1&&l<4)return t('build');
    if(line.some(g=>g.kind==='b'))return t('boss');
    if(l>5)return t(s.wave%2?'dual':'shield');
    return t(['rest','fast','swarm','armor','dual','shield'][l]);
  }
  function renderQueue(){
    const line=E.plan(s);
    const start=Math.min(s.next,Math.max(0,line.length-5));
    const node=$('#queue'); node.replaceChildren();
    for(const [j,g] of line.slice(start,start+5).entries()){
      const tile=document.createElement('div'),idx=j+start;
      tile.className='slot'+(g.at===line[s.next]?.at?' first':'');
      if(idx<s.next)tile.style.opacity='.33';
      tile.innerHTML=image('foe',g.kind)+arrow(g.axis);
      tile.setAttribute('role','img');
      label(tile,t(g.axis?'horiz':'vert')+' · '+t(enemies[g.kind]));
      node.append(tile);
    }
    icons(node);
  }
  function hearts(){
    $('#life').innerHTML=Array.from({length:5},(_,i)=>heart(i>=s.hp)).join('');
    label($('#life'),t('life',{n:s.hp}));
  }
  function refresh(){
    const ready=isReady();
    text($('#map span'),name(s.level));
    label($('#map'),t('map')+' · '+name(s.level));
    hearts();
    text($('#bank b'),String(s.coins));
    $('#bank').disabled=!ready;
    label($('#bank'),t('cogs',{n:s.coins})+' · '+t('shop'));
    text($('#wave'),waveText());
    label($('#sound'),t(memory.mute?'on':'off'));
    $('#speaker').setAttribute('d',memory.mute?'M17 9L23 15M17 15L23 9':'M16 8q4 4 0 8M19 5q7 7 0 14');
    text($('#speed'),speed+'×');
    label($('#speed'),t('speed')+' '+speed+'×');
    renderQueue();
    const rings=$('#rings');
    rings.innerHTML=s.rings.map((r,i)=>
      '<div class="ring"><button class="paper fit" id="fit'+i+'" '+(ready?'':'disabled')+'>'+
      image('gun',r.type,r.rank)+'<span><b>'+t('gun'+r.type)+' '+['','I','II','III'][r.rank]+'</b><small>'+
      (ready?t('fit'):t(i?'inner':'outer'))+' · '+E.duration(s,i)/60+'s</small></span><span class="plus">'+
      (s.coins>=E.price(r)?'↑':'›')+'</span></button><button class="turn" id="turn'+i+'"></button></div>').join('');
    icons(rings);
    s.rings.forEach((r,i)=>{
      const fit=$('#fit'+i);
      label(fit,t(i?'inner':'outer')+' · '+t('gun'+r.type)+' '+r.rank+' · '+t('shop'));
      fit.onclick=()=>isReady()?open('shop',i):act('wind',i);
      $('#turn'+i).onclick=()=>act('turn',i);
    });
    $('#go').innerHTML=(ready?playIcon:s.level>=2?hourglass:svg('M8 5V19 M16 5V19','stroke-width="4"'))+'<span></span>';
    dirty=true;update();requestFrame();
  }
  function update(){
    s.rings.forEach((r,i)=>{
      const b=$('#turn'+i);
      if(!isReady()){
        const fit=$('#fit'+i), msg=r.spring?t('wound'):t('wind');
        const seconds= (r.winding|| (r.spring?E.rapid(s,i):E.windTicks))/60;
        text(fit.querySelector('small'),msg+' · '+seconds.toFixed(2)+'s');
        text(fit.querySelector('.plus'),'↻');
        if(fit.dataset.mode!==msg){
          fit.dataset.mode=msg;
          label(fit,t(i?'inner':'outer')+' · '+msg+' · '+t('spring'));
        }
        fit.disabled=!!(r.spring||r.winding||r.turn||r.jam||done());
        fit.classList.toggle('wound',!!r.spring);
      }
      const msg=r.jam?t('jam',{s:(r.jam/60).toFixed(1)}):r.turn?t('turning'):t('turn'+i);
      b.toggleAttribute('disabled', !!(r.jam||r.turn||r.winding||done()));
      b.classList.toggle('jam',r.jam>0);
      const state=msg+r.axis;
      if(state!==b.dataset.state){
        b.dataset.state=state;
        b.innerHTML=arrow(r.axis)+'<span>'+msg+'</span>';
        label(b,msg+' · '+t(r.axis?'horiz':'vert'));
      }
    });
    text($('#status'),isReady()?t(s.wave?'bonus':'forecast'):t('live',{n:s.kills}));
    text($('#hint'),hint());
    text($('#go span'),isReady()?t('start'):s.level<2?t('pause'):s.hold?t('hold')+' '+(s.hold/60).toFixed(1)+'s':t(s.used?'used':'hold'));
    $('#go').disabled=!isReady()&&(s.used||done());
    const line=E.plan(s);
    const next=line[s.next], prev=line[s.next-1];
    if(next && !isReady()){
      const timer=(s.clock-(prev?.at||0))/Math.max(1,next.at-(prev?.at||0));
      $('#queue').style.setProperty('--incoming',Math.min(1,timer));
    }else $('#queue').style.removeProperty('--incoming');
    $('#bar').style.width=(isReady()?0:Math.min(100,100*s.clock/(line[line.length-1].at+180)))+'%';
  }
  function act(action,i,choice){
    if(!E.command(s,action,i,choice))return;
    if(action==='start')fx=[];
    blip(action);save('input');
    if(action==='turn'||action==='hold'||action==='wind'){dirty=true;update();requestFrame();}
    else refresh();
    if(popup==='shop')fill();
  }
  function select(l,retry=false,initial=false){
    if(modal.open)modal.close();
    popup=previous='';fx=[];speed=1;elapsed=0;
    s=(!retry&&memory.runs[l])||E.create(l);
    refresh();save(initial?'clock':'input');
    if(done())open('result');
    else if(!isReady())open('pause');
  }
  function open(type,num=0){
    previous=popup;
    popup=type;detail=num;
    fill();
    if(!modal.open)modal.showModal();
    if(s.phase==='live')save();
    $('#content').scrollTop=0;
    const focus=type==='result'?$('#foot button:last-child'):$('#close');
    focus?.focus({preventScroll:true});
  }
  function close(){
    if(popup==='result')return;
    if(done())return open('result');
    if(previous==='pause'&&popup!=='pause')return open('pause');
    popup=previous='';modal.close();then=0;dirty=true;requestFrame();
  }
  const para=(v,cls='')=>'<p class="'+cls+'">'+v+'</p>';
  function fill(){
    let title=t(popup), html='';
    const footer=$('#foot');
    footer.replaceChildren();
    function button(msg,fn,major=false,disabled=false){
      const b=document.createElement('button');
      b.textContent=msg;b.className=major?'primary':'paper';b.disabled=disabled;b.onclick=fn;
      footer.append(b);
    }
    const note=feed?.saveNote?para(feed.saveNote,'note center'):'';
    $('#close').hidden=popup==='result';
    if(popup==='guide'){
      html=para(t('goal'))+para(t('route'))+para(t('build'))+para(t('dual'))+para(t('spring'))+para(t('time'))+
        para(t('keys'),'note')+Object.entries(enemies).map(([k,msg])=>
          '<div class="foe">'+image('foe',k)+'<span>'+t(msg)+'</span></div>').join('');
      button(t('close'),close,true);
    }
    if(popup==='pause'){
      html='<div class="prize">'+image('city')+'</div>'+para(name(s.level)+'　'+waveText(),'center')+para(hint(),'note center')+note;
      button(t('retry'),()=>select(s.level,true));
      button(t('map'),()=>open('map'));
      button(t('resume'),close,true);
    }
    if(popup==='shop'){
      const i=detail,r=s.rings[i], cost=E.price(r);
      title=t('shop')+' · '+t(i?'inner':'outer');
      html=para(t('cogs',{n:s.coins})+'　'+t('life',{n:s.hp}))+
        E.guns.map(([power,gap],k)=>'<button data-gun="'+k+'" aria-pressed="'+(r.type===k)+'" class="paper pick">'+
          image('gun',k,r.rank)+'<span>'+t('gun'+k)+' · '+t('g'+k)+'<small>'+
          t('detail',{d:power[r.rank-1]+(i?0:1),s:+(gap/60).toFixed(2)})+'</small></span></button>').join('')+para(t('free'),'note');
      button(t('repair')+' · 3',()=>act('repair'),false,s.hp===5||s.coins<3);
      button(cost===Infinity?t('max'):t('up')+' · '+cost,()=>act('up',i),true,s.coins<cost);
      button(t('close'),close);
    }
    if(popup==='map'){
      const sum=memory.best.reduce((a,b)=>a+b,0);
      html=para('★ '+sum+' / '+count*3,'center')+'<div id="atlas">'+memory.best.map((n,i)=>{
        const lock=!feed&&i>0&&!memory.best[i-1]&&!memory.runs[i];
        return '<button data-l="'+i+'" class="paper '+(i===s.level?'here':'')+'" '+(lock?'disabled':'')+'><b>'+
          two(i+1)+'</b>'+t('lv'+i)+(lock?svg('M6 10H18V21H6ZM8 10V7A4 4 0 0 1 16 7V10'):stars(n))+'</button>';
      }).join('')+'</div>'+note;
      button(t('close'),close,true);
    }
    if(popup==='result'){
      const win=s.phase==='won',end=s.level===count-1;
      title=t(win?(memory.best.every(Boolean)?'complete':'won'):'lost');
      html='<div class="prize">'+image(win?'city':'foe',win?0:(E.plan(s).some(g=>g.kind==='b')?'b':'m'))+'</div>'+
        (win?stars(E.stars(s)):'')+para(name(s.level)+'　'+(win?t('life',{n:s.hp}):waveText()),'center')+
        para(t('stats',{n:s.kills,m:s.turns}),'center note')+(win?'':para(t(E.plan(s).some(g=>g.kind==='b')?'boss':s.level>=5?'shield':'rest'),'center'))+note;
      button(t('map'),()=>open('map'));
      if(win&&!end)button(t('retry'),()=>select(s.level,true));
      button(t(win&&!end?'next':'retry'),()=>win&&!end?select(s.level+1):select(s.level,true),true);
    }
    modal.dataset.page=popup;
    text($('#heading'),title);
    const content=$('#content');
    content.innerHTML=html;icons(content);
    content.querySelectorAll('[data-gun]').forEach(b=>b.onclick=()=>act('gun',detail,+b.dataset.gun));
    content.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{
      const l=+b.dataset.l;
      if(l===s.level&&!done())close();
      else select(l,['won','lost'].includes(memory.runs[l]?.phase));
    });
  }
  function emit(key,f,idx){
    if(key!=='kill')blip(key);
    if(f && (!reduce.matches||key!=='kill')){
      const [x,y]=A.pos(f);
      fx.push({key,age:0,x,y,gate:f.gate,idx,type:s.rings[idx]?.type});
    }
  }
  function loop(stamp){
    frame=0;
    const dt=then?Math.max(0,Math.min(.1,(stamp-then)/1000)):0;
    then=stamp;
    if(!popup&&!document.hidden){
      if(s.phase==='live'){
        elapsed+=dt*speed*E.rate;
        const n=s.next,hp=s.hp;
        fx=fx.filter(f=>(f.age+=dt)<.53);
        while(elapsed>=1&&s.phase==='live'){E.tick(s,emit);elapsed--;}
        if(s.phase!=='live'){
          elapsed=0;
          memory.best[s.level]=Math.max(memory.best[s.level],E.stars(s));
          fx=[];refresh();save();
          if(done())open('result');
        }else{
          if(hp!==s.hp)hearts();
          if(n!==s.next)renderQueue();
          update();
          if(stamp-lastSave>1100)save();
        }
        dirty=true;
      }else if(!reduce.matches&&stamp-(loop.painted||0)>48)dirty=true;
    }
    if(dirty){art.draw(s,reduce.matches?0:stamp,fx);dirty=false;loop.painted=stamp;}
    if(popup||document.hidden)return;
    if(s.phase==='live')requestFrame();
    else if(!reduce.matches)idleTimer=setTimeout(requestFrame,45);
    else then=0;
  }
  function resize(){
    if(!CSS.supports('height:1cqh'))board.style.width=Math.min($('#stage').clientWidth,$('#stage').clientHeight)+'px';
    art.resize();dirty=true;requestFrame();
  }
  function suspend(){
    if(s.phase==='live'&&!popup)open('pause');
    if(s.phase==='live')save();
    then=0;
    if(sound?.state==='running')sound.suspend().catch(()=>{});
    clearTimeout(idleTimer);cancelAnimationFrame(frame);frame=0;
  }
  let idleTimer=0;
  function requestFrame(){
    if(frame||document.hidden)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    frame=requestAnimationFrame(loop);
  }
  function wake(){then=0;requestFrame();}
  reduce.addEventListener('change',()=>{dirty=true;requestFrame();});
  function mainAction(){if(!isReady()&&s.level<2)open('pause');else act(isReady()?'start':'hold');}
  document.addEventListener('pointerdown',activate,{passive:true});
  $('#go').onclick=mainAction;
  $('#help').onclick=()=>open('guide');
  $('#map').onclick=()=>open('map');
  $('#pause').onclick=()=>open('pause');
  $('#bank').onclick=()=>open('shop');
  $('#speed').onclick=()=>{speed=speed===1?2:speed===2?.5:1;refresh();blip();};
  $('#sound').onclick=()=>{memory.mute=!memory.mute;activate();blip();save('sound');refresh();};
  $('#close').onclick=close;
  modal.oncancel=e=>{e.preventDefault();close();};
  let touch=null;
  board.onpointerdown=e=>{
    if(touch||e.button!==0)return;
    const box=board.getBoundingClientRect();
    const dist=Math.hypot(e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
    touch={id:e.pointerId,i:dist<box.width*.16&&s.rings.length===2?1:0};
    board.setPointerCapture(e.pointerId);
  };
  board.onlostpointercapture=board.onpointercancel=()=>{touch=null;};
  board.onpointerup=e=>{
    if(!popup&&touch?.id===e.pointerId)act('turn',touch.i);
    touch=null;
  };
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    activate();
    if(popup){
      if(popup==='pause'&&e.code==='Space'){e.preventDefault();close();}
      return;
    }
    if(e.code==='Space'&&e.target.matches('button,a')&&e.target.matches(':focus-visible')&&e.target.id!=='go')return;
    const actions={KeyA:()=>act(e.shiftKey?'wind':'turn',0),KeyD:()=>act(e.shiftKey?'wind':'turn',1),KeyS:()=>act('hold'),
      Escape:()=>open('pause'),Space:()=>isReady()?mainAction():open('pause')};
    if(actions[e.code]){e.preventDefault();actions[e.code]();}
  });
  window.addEventListener('boopland:languagechange',()=>{refresh();if(popup)fill();});
  window.addEventListener('blur',suspend);
  window.addEventListener('focus',wake);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',wake);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake());
  new ResizeObserver(resize).observe($('#stage'));
  A.icon($('#bank canvas'),'coin');
  select(first,false,true);resize();wake();
})();
