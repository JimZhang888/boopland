(() => {
  'use strict';
  const $=q=>document.querySelector(q);
  const E=Silk, A=SilkArt, canvas=$('#field'), sheet=$('#sheet');
  const t=(key,values)=>BooplandI18n.t('silkwood.'+key,values);
  const icons={
    back:'M20 12H4m6 -7l-7 7 7 7',
    moon:'M16 4A9 9 0 1 0 20 17A10 10 0 0 1 16 4Z M6 14Q8 17 11 17 M20 3V9 M17 6H23',
    reset:'M5 9A8 8 0 1 1 5 16 M4 3v7h7',
    sound:'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
    quiet:'M3 9H7L13 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
    help:'M3 12C3 0 21 0 21 12C21 24 3 24 3 12ZM9 9C9 5 16 5 15 10Q15 11 12 13V14M12 17V17.4',
    heart:'M12 21C7 17 2 14 2 9C2 3 9 2 12 7C15 2 22 3 22 9C22 14 17 17 12 21ZM6 9Q6 7 8 7',
    map:'M2 6l7 -3 7 3 6 -3v15l-6 3 -7 -3 -7 3ZM9 3v15M16 6v15',
    chev:'M8 5l7 7 -7 7',
    play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
    pause:'M7 4h3v16H7ZM15 4h3v16h-3Z',
    swap:'M3 9h17l-4 -4M21 15H4l4 4',
    up:'M4 11L12 3L20 11M12 4V20M5 20h14',
    pulse:'M2 8Q6 12 2 16M22 8Q18 12 22 16M5 12H9L12 4L15 20L17 12H19M5 5Q9 8 8 9M19 5Q15 8 16 9',
    close:'M6 6L18 18M6 18L18 6',
    star:'M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z',
    lock:'M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7V10M12 14V17'
  };
  function svg(name,fill){
    const f=fill??({heart:'#da735c',moon:'#f4be55',map:'#c3d4b5',play:'currentColor',pause:'currentColor'})[name]??'none';
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+f+'" d="'+icons[name]+'"/></svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
  const key='boopland:silkwood-watch:1';
  const feed=window.BooplandFeed;
  let db={current:0,best:{},runs:{},sound:true,rate:1};
  function validState(state,id) {
    if(!state||state.id!==id||!Number.isInteger(state.w)||!E.levels[id]?.waves[state.w])return false;
    const pair=(a,test)=>Array.isArray(a)&&a.length===2&&a.every(test);
    return ['plan','fight','won','lost'].includes(state.phase)
      &&Number.isInteger(state.life)&&state.life>=0&&state.life<=5&&Number.isInteger(state.kills)
      &&typeof state.single==='boolean'&&Number.isFinite(state.time)&&Number.isFinite(state.pulse)
      &&pair(state.down,Number.isFinite)
      &&pair(state.posts,(v,i)=>Number.isInteger(v)&&v>=0&&v<5&&E.cost(i,v)<=E.levels[id].limits[i])
      &&pair(state.plus,v=>Number.isInteger(v)&&v>=0&&v<=2)&&state.plus[0]+state.plus[1]<=state.w
      &&pair(state.silk,v=>Number.isInteger(v)&&v>=0&&v<=Math.min(2,id))
      &&Array.isArray(state.units)&&state.units.length<50&&state.units.every(u=>u&&E.levels[id].roads[u.lane]
        &&Object.hasOwn(E.speed,u.kind)&&[u.hp,u.max,u.birth,u.d,u.wet].every(Number.isFinite));
  }
  function readSave(){
    try{
      const raw=JSON.parse((window.BooplandFeed?.storage??window.BooplandStorage??localStorage).getItem(key));
      if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
      if(!Number.isInteger(raw.current)||!E.levels[raw.current])raw.current=0;
      raw.sound=raw.sound!==false;
      if(![1,2,3].includes(raw.rate))raw.rate=1;
      if(raw.best?.constructor!==Object)raw.best={};
      if(raw.runs?.constructor!==Object)raw.runs={};
      for(const [id,run] of Object.entries(raw.runs)){
        if(!validState(run?.state,+id)||(run.checkpoint&&!validState(run.checkpoint,+id))
          ||(run.state.phase==='fight'&&!run.checkpoint))delete raw.runs[id];
      }
      for(const [id,stars] of Object.entries(raw.best)){
        if(!E.levels[id]||!Number.isInteger(stars)||stars<1||stars>7)delete raw.best[id];
      }
      return raw;
    }catch{return null}
  }
  db=readSave()??db;
  let savedRun='',progressed=false;
  const random=window.BooplandFeed?.pick(E.levels.length);
  const ui={active:0,drag:null,lifted:0,t};
  let held=0;
  let s,checkpoint,paused=false,modal='',fx=[],acc=0,last=0,lastTick=0;
  let message='',until=0,forecast=0,flash=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const level=()=>E.levels[s.id], plan=()=>s.phase==='plan', fight=()=>s.phase==='fight';
  const current=()=>level().waves[s.w];
  const clone=obj=>JSON.parse(JSON.stringify(obj));
  function save(mode='game'){
    // Settings in another tab and records from other nights are independent.
    // A hiding tab owns only the running wave it last wrote.
    const latest=readSave();
    if(mode==='leave'&&(!progressed||(latest&&(latest.current!==s.id||
      JSON.stringify(latest.runs[s.id])!==savedRun))))return;
    if(latest){
      if(mode!=='sound')db.sound=latest.sound;
      if(mode!=='rate')db.rate=latest.rate;
      for(const [id,bits] of Object.entries(latest.best))db.best[id]=(db.best[id]||0)|bits;
      db.runs=latest.runs;
      db.current=latest.current;
    }
    if(!latest||mode==='game'||mode==='leave'){
      db.current=s.id;
      db.runs[s.id]={state:s,checkpoint};
      savedRun=JSON.stringify(db.runs[s.id]);
      progressed=false;
    }
    try{(window.BooplandFeed?.storage??window.BooplandStorage??localStorage).setItem(key,JSON.stringify(db))}catch{}
  }
  function load(id,fresh=false){
    const run=!fresh&&db.runs[id];
    if(run?.state?.id===id&&E.levels[id].waves[run.state.w]&&run.state.posts?.length===2&&run.state.units){
      s=run.state;checkpoint=run.checkpoint;
    } else {s=E.create(id);checkpoint=null}
    enter();
  }
  function enter(){
    paused=fight();message='';ui.active=0;release();fx=[];acc=0;
    save();refresh();
    if(!plan()&&!fight())openSheet(s.phase);
  }
  let audio;
  function unlock(){
    if(!db.sound)return;
    try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
  }
  function tickSound(hz,duration=.08,volume=.033,fall=.58) {
    if(!db.sound||audio?.state!=='running'||document.hidden)return;
    const osc=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime;
    osc.type='triangle';osc.frequency.setValueAtTime(hz,time);
    osc.frequency.exponentialRampToValueAtTime(hz*fall,time+duration);
    gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(volume,time+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
    osc.connect(gain).connect(audio.destination);osc.start();osc.stop(time+duration+.01);
  }
  document.addEventListener('pointerdown',unlock,{passive:true});
  function emit(kind,u,n){
    const [x,y]=u?E.at(level().roads[u.lane],u.d):[0,0];
    fx.push({kind,n,x,y,age:0,life:kind==='pluck'?.38:kind==='cut'||kind==='gust'?.85:.54});
    if(kind==='pluck')tickSound(n?602:501,.12,.025,1.36);
    if(kind==='catch')tickSound(995,.11,.026,.68);
    if(kind==='cut'||kind==='leak')tickSound(235,.23,.07,.29);
    if(kind==='pulse')tickSound(260,.36,.085,3.5);
  }

  function node(tag,cls='',txt=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el;
  }
  function labelBtn(el,txt){el.title=txt;el.setAttribute('aria-label',txt)}
  function picture(kind) {
    const el=node('canvas');el.width=el.height=128;el.setAttribute('aria-hidden','true');
    Field.portrait(el,kind);return el;
  }
  const cards=[0,1].map(i=>{
    const card=node('div','twin');
    const select=node('button','duo'),type=node('button','switch'),up=node('button','grow');
    select.append(picture(i));
    select.insertAdjacentHTML('beforeend','<span><b></b><small></small></span>');
    type.innerHTML='<span class="rowLabel"><b></b><i>'+svg('swap')+'</i></span><small></small>';
    up.innerHTML='<i>'+svg('up')+'</i><span></span>';
    card.append(select,type,up);$('#twins').append(card);
    select.onclick=()=>choose(i);
    type.onclick=()=>{
      if(!plan())return;
      ui.active=i;s.silk[i]=(s.silk[i]+1)%Math.min(3,s.id+1);
      notify(['tech','intro1','intro2'][s.silk[i]]);refresh();save();tickSound(748);
    };
    up.onclick=()=>{
      if(!plan()||s.plus[i]===2)return;
      if(s.plus[0]+s.plus[1]===s.w){
        if(!s.plus[1-i])return;
        s.plus[1-i]--;
      }
      ui.active=i;s.plus[i]++;message='';refresh();save();tickSound(780,.2,.06,1.48);
    };
    return {card,select,type,up};
  });
  function notify(key){message=key;until=performance.now()+3700}
  function hint(){
    if(paused)return 'paused';
    if(ui.lifted)return 'loose';
    if(message)return message;
    if(fight())return s.units.some(u=>u.kind==='c'&&!u.spent)?'lift':'live';
    if(plan()&&s.w>s.plus[0]+s.plus[1])return 'earn';
    if(current().some(u=>u.kind==='q'))return 'queen';
    if(s.id===0)return forecast?'first':'ready';
    if(s.id===1)return 'intro1';
    if(s.id===2)return 'intro2';
    if(s.id===3)return 'fork';
    if(current().some(u=>u.kind==='c'))return 'cutter';
    return 'silks';
  }
  function updateHint(){
    const k=hint();
    $('#hint').textContent=k==='tech'?t('tech').split(/[。.!]/)[0]:t(k);
  }
  function updateCards(){
    cards.forEach(({card,select,type,up},i)=>{
      const sel=ui.active===i;
      card.classList.toggle('on',sel);select.setAttribute('aria-pressed',String(sel));
      select.querySelector('b').textContent=t(i?'right':'left');
      select.querySelector('small').textContent=E.cost(i,s.posts[i])+' / '+level().limits[i];
      type.querySelector('b').textContent=t('s'+s.silk[i]);
      type.style.color=A.silk[s.silk[i]];
      type.querySelector('i').hidden=!s.id||!plan();
      type.disabled=!plan()||!s.id;
      type.querySelector('small').textContent='◆ '+([2,1,4][s.silk[i]]+s.plus[i]);
      type.title=t('swap')+' · '+t('s'+s.silk[i]);
      up.disabled=!plan()||s.plus[i]>=2||s.plus[i]>=s.w;
      up.querySelector('span').textContent='+'+s.plus[i];
      up.title=t('upgrade');
      up.setAttribute('aria-label',t(i?'right':'left')+' · '+t('upgrade')+' +'+s.plus[i]);
    });
  }
  function waveGroups(){
    const groups=[];
    for (const u of current()){
      let g=groups.find(g=>g.kind===u.kind&&g.max===u.max);
      if(!g){g={kind:u.kind,max:u.max,lanes:[0,0]};groups.push(g)}
      g.lanes[u.lane]++;
    }
    return groups;
  }
  function refresh(){
    wake();
    if(plan())forecast=E.preview(s);
    $('#nights span').textContent=String(s.id+1).padStart(2,'0')+' · '+t('n'+s.id);
    $('#nights').setAttribute('aria-label',t('nights')+' '+$('#nights span').textContent);
    const sound=$('#sound');
    sound.innerHTML=svg(db.sound?'sound':'quiet');labelBtn(sound,t(db.sound?'mute':'unmute'));
    $('#rate').textContent=db.rate+'×';
    $('#rate').setAttribute('aria-label',t('speed')+' '+db.rate+'×');
    $('#waveText').textContent=t('wave',{w:s.w+1,n:level().waves.length});
    $('#pack').replaceChildren();
    const pack=waveGroups();
    for (const {kind,lanes} of pack) {
      const bunch=node('span','bunch');bunch.append(picture(kind),node('span','','×'+(lanes[0]+lanes[1])));
      $('#pack').append(bunch);
    }
    $('#wave').setAttribute('aria-label',t('intel')+' '+$('#waveText').textContent+' '+pack.map(g=>t(g.kind)+' ×'+(g.lanes[0]+g.lanes[1])).join(', '));
    const action=fight()?paused?'resume':'pause':'go';
    $('#go').innerHTML='<i>'+svg(action==='pause'?'pause':'play')+'</i>';
    $('#go').append(node('span','',t(action)));
    $('#go').disabled=!plan()&&!fight();
    updateCards();updateHint();meters();
    paint();
  }
  function put(el,val){if(el.textContent!==val)el.textContent=val}
  function meters(){
    put($('#life strong'),String(s.life));$('#life').title=t('life');
    const p=$('#pulse');
    p.disabled=!fight()||paused||s.pulse>0||(!s.down.some(Boolean)&&!s.units.some(u=>u.hp>0&&u.birth<=s.time));
    put(p.querySelector('span'),fight()&&s.pulse>0?s.pulse.toFixed(1)+' s':t('pulse'));
    p.title=t('live');
    if(plan()){
      const info=level().table.map((a,k)=>current().some(u=>u.lane===k)?'AB'[k]+' ×'+(a[0][s.posts[0]].length+a[1][s.posts[1]].length):'').filter(Boolean);
      put($('#count'),t('hits')+'  '+info.join(' · '));
      put($('#estimate'),forecast?t('risk',{n:forecast}):t('safe'));
      $('#estimate').classList.toggle('warn',forecast>0);
    }else{
      put($('#count'),t('caught',{n:s.kills})+' · '+s.time.toFixed(1)+' s');
      put($('#estimate'),t(s.posts[0]===s.posts[1]?'one':'two'));
      $('#estimate').classList.remove('warn');
    }
  }

  function choose(i){
    ui.active=i;updateCards();paint();tickSound(380+i*86);
  }
  function tie(i,p){
    if(p<0||p>4||(!plan()&&!fight())||paused)return;
    if(E.cost(i,p)>level().limits[i]){notify('far');tickSound(142,.14)}
    else if(E.move(s,i,p)){
      message='';tickSound(i?545:440,.17,.047,1.55);save();
    }
    refresh();
  }
  function lift(){
    const d=ui.drag;
    const pointer=d?.lifting&&!d.moving?1<<d.sp:0;
    const mask=fight()&&!paused&&!modal ? held|pointer : 0;
    if(mask!==ui.lifted){ui.lifted=mask;updateHint();paint();}
  }
  function release(){
    held=0;ui.drag=null;ui.lifted=0;
  }
  function launch(){
    release();message='';
    if(plan()){
      checkpoint=clone(s);
      E.start(s);paused=false;fx=[];tickSound(405,.18,.048,1.4);
    } else if(fight()) paused=!paused;
    acc=0;last=performance.now();save();refresh();
  }
  function pulse(){
    if(fight()&&!paused&&E.pulse(s,emit)){meters();paint();save()}
  }
  function result(){
    release();message='';
    if(s.phase==='won'){
      const stars=1|(s.life===5?2:0)|(s.single?4:0);
      db.best[s.id]=(db.best[s.id]||0)|stars;
    }
    tickSound(plan()||s.phase==='won'?570:265,.28,.064,s.phase==='lost'?.46:1.55);
    save();refresh();
    if(!plan())openSheet(s.phase);
  }
  function pauseOnLeave(){
    if(!fight()||paused)return;
    paused=true;release();
    save('leave');refresh();
  }
  $('#go').onclick=launch;
  $('#pulse').onclick=pulse;
  $('#rate').onclick=()=>{db.rate=db.rate%3+1;save('rate');refresh();tickSound(330*db.rate)};
  $('#sound').onclick=()=>{db.sound=!db.sound;unlock();tickSound(530);save('sound');refresh()};
  $('#help').onclick=()=>openSheet('guide');
  $('#nights').onclick=()=>openSheet('nights');
  $('#wave').onclick=()=>openSheet('intel');
  $('#reset').onclick=()=>openSheet('retry');
  $('#close').onclick=()=>closeSheet();

  function closeSheet(){
    if(!modal)return;
    modal='';sheet.close();last=performance.now();paint();wake();
  }
  function openSheet(which){
    release();modal=which;updateHint();
    renderSheet();if(!sheet.open)sheet.showModal();
    $('#content').scrollTop=0;
  }
  sheet.oncancel=e=>{e.preventDefault();if(!['lost','won'].includes(modal))closeSheet()};
  function renderSheet(){
    const content=$('#content'),footer=$('footer');
    const result=['won','lost'].includes(modal);
    const add=el=>content.append(el), para=k=>add(node('p','',t(k)));
    const button=(k,fn,primary=false)=>{
      const el=node('button',primary?'primary':'',t(k));
      el.onclick=()=>{closeSheet();fn?.()};footer.append(el);
    };
    content.replaceChildren();footer.replaceChildren();
    $('#close').hidden=result;
    $('#sheetBack').hidden=!result&&(plan()||fight());
    $('#heading').textContent=t(modal==='won'&&s.id===11&&E.levels.every((l,i)=>db.best[i])?'finish':modal);
    const retryWave=()=>{s=clone(checkpoint);checkpoint=null;enter()};
    const restart=()=>load(s.id,true);
    const openMap=()=>openSheet('nights');
    if(modal==='nights'){
      const grid=node('div','levels');
      E.levels.forEach((l,i)=>{
        const btn=node('button',i===s.id?'here':'',String(i+1).padStart(2,'0'));
        const stars=db.best[i]||0;
        btn.disabled=i!==0&&i!==s.id&&i!==random&&!db.best[i-1]&&!stars;
        const rating=[1,2,4].map(n=>stars&n?'★':'☆').join('');
        const info=node('small');
        if(btn.disabled)info.innerHTML=svg('lock');else info.textContent=rating;
        btn.append(info);labelBtn(btn,t('n'+i)+' · '+(btn.disabled?t('locked'):rating));
        btn.onclick=()=>{closeSheet();load(i)};
        grid.append(btn);
      });
      add(grid);
      const total=Object.values(db.best).reduce((v,n)=>v+[1,2,4].filter(b=>n&b).length,0);
      add(node('div','note',t('stars')+'  '+total+' / 36  ·  '+t('star3')));
      if(feed)add(node('p','note',feed.saveNote));
      if(!plan()&&!fight())button('close',()=>openSheet(s.phase));
    }else if(modal==='retry'){
      para('ask');
      button('close');
      if(checkpoint&&fight())button('again',retryWave);
      button('retry',restart,true);
    }else if(modal==='intel'){
      for(const group of waveGroups()) {
        const r=node('div','rule');
        const lanes=group.lanes.map((v,k)=>v?'AB'[k]+' ×'+v:'').filter(Boolean).join('  ');
        r.append(picture(group.kind),node('span','',t(group.kind)+' · '+lanes),node('b','','♥ '+group.max));
        add(r);
      }
      para('bugs');
      if(current().some(u=>u.kind==='c'))para('cutter');
      if(current().some(u=>u.kind==='q'))para('queen');
      para('rules');
    }else if(modal==='guide'){
      add(illustration());
      for(const k of ['ready','manual','rules','tech','live','liftHelp','bugs','cutter','queen','board','keys'])para(k);
      button('close',null,true);
    }else if(result){
      add(illustration());
      add(node('div','note',t('n'+s.id)+' · '+t('caught',{n:s.kills})+' · ♥ '+s.life+'/5'));
      if(modal==='won'){
        [true,s.life===5,s.single].forEach((on,i)=>{
          const row=node('div','rule'),icon=node('i',on?'':'off');icon.innerHTML=svg('star',on?'#f4bf4a':'none');
          row.append(icon,node('span','',t('star'+(i+1))));add(row);
        });
        button('nights',openMap);button('retry',restart);
        if(s.id<11)button('next',()=>load(s.id+1,db.runs[s.id+1]?.state.phase==='won'),true);
      }else{
        para(current().some(u=>u.kind==='q')?'queen':s.id?'live':'first');
        button('nights',openMap);button('retry',restart);if(checkpoint)button('again',retryWave,true);
      }
    }
  }
  function illustration(){
    const el=node('canvas','ill');el.width=330;el.height=172;
    const ctx=el.getContext('2d');A.use(ctx);
    if(modal==='guide'){
      Field.strand([73,40],[254,134],0,0,0);
      A.spider(0,70,51,.94);A.peg(254,123,1.1,[0]);A.bug('m',168,83,1.4,0,-.72);
    }else {
      A.stump(165,90,1.29);
      if(modal==='won'){
        A.spider(0,62,108,.92,0,3);A.spider(1,266,105,.92,0,-3);
        A.star(69,36,1.5);A.star(271,37,1.4);
      }else{A.bug('m',75,69,1.56,0,.31);A.bug('m',260,97,1.2,0,2.85)}
    }
    return el;
  }
  sheet.addEventListener('close',()=>{
    if(!modal&&!plan()&&!fight()&&sheet.isConnected)openSheet(s.phase);
  });
  function pos(e){
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*610/r.height];
  }
  function near(p,[x,y],r){return Math.hypot(p[0]-x,p[1]-y)<r}
  const pegAt=p=>E.pegs.findIndex(q=>Math.abs(p[0]-q[0])<63&&Math.abs(p[1]-q[1])<70);
  canvas.addEventListener('pointerdown',e=>{
    if(ui.drag||paused||modal||e.button!==0||(!plan()&&!fight()))return;
    const p=pos(e),sp=E.anchors.findIndex(a=>near(p,a,65)),peg=pegAt(p);
    if(sp<0&&peg<0)return;
    if(sp>=0)choose(sp);
    canvas.setPointerCapture(e.pointerId);
    ui.drag={id:e.pointerId,start:p,pos:p,peg,moving:false,sp,from:peg,at:performance.now()};
  });
  canvas.addEventListener('pointermove',e=>{
    const d=ui.drag;if(!d||d.id!==e.pointerId)return;
    const p=pos(e);
    if(!d.moving&&!near(d.start,p,15)){
      d.moving=true;lift();
      if(d.from>=0&&s.posts.includes(d.from)&&s.posts[ui.active]!==d.from)choose(1-ui.active);
    }
    if(d.moving){d.pos=p;d.peg=pegAt(p);paint()}
  });
  canvas.addEventListener('pointerup',e=>{
    const d=ui.drag;if(d?.id!==e.pointerId)return;
    ui.drag=null;lift();
    const peg=pegAt(pos(e));
    if(peg>=0)tie(ui.active,peg);else paint();
  });
  for(const type of ['lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{
    if(ui.drag?.id===e.pointerId){ui.drag=null;lift();paint();}
  });
  const strandKey=e=>e.code==='KeyA'?1:e.code==='KeyD'?2:0;
  document.addEventListener('keyup',e=>{
    if(held&strandKey(e)){held&=~strandKey(e);lift();}
  });
  document.addEventListener('keydown',e=>{
    if(e.repeat||modal||e.altKey||e.metaKey||e.ctrlKey)return;
    unlock();
    if(strandKey(e)&&fight()&&!paused){held|=strandKey(e);lift();}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(e.key==='ArrowLeft'?0:1);
    else if(/^[1-5]$/.test(e.key))tie(ui.active,+e.key-1);
    else if(e.key.toLowerCase()==='f')pulse();
    else if(e.code==='Space'&&!e.target.closest?.('a,button'))launch();
    else return;
    e.preventDefault();
  });
  function resize(){
    const r=$('#map').getBoundingClientRect(),k=Math.min((r.width-2)/640,(r.height-2)/610);
    if(k<=0)return;
    canvas.style.width=640*k+'px';canvas.style.height=610*k+'px';
    const scale=Math.min(2.5,Math.max(1.25,k*devicePixelRatio));
    canvas.width=Math.round(640*scale);canvas.height=Math.round(610*scale);
    paint();
  }
  function paint(){
    if(s)Field.field(canvas,s,ui,reduce.matches?0:flash,fx);
  }
  let scheduled=false,idleTimer=0;
  function wake(){
    if(scheduled||document.hidden)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    scheduled=true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    scheduled=false;
    const dt=Math.min(.1,(now-last)/1000);last=now;
    if(!modal&&!paused&&!document.hidden){
      if(message&&now>until){message='';updateHint()}
      flash+=dt;
      const dynamic=fx.length||fight();
      fx=fx.filter(f=>(f.age+=dt)<f.life);
      if(fight()){
        const d=ui.drag;
        if(d&&d.sp>=0&&!d.moving&&!d.lifting&&now-d.at>=165){
          d.lifting=true;lift();
        }
        acc+=dt*db.rate;
        while(acc>=E.dt&&fight()){
          E.step(s,emit,ui.lifted);progressed=true;acc-=E.dt;
          if(!fight()){result();break}
        }
        meters();
      }
      if(dynamic||(!reduce.matches&&now-lastTick>60)){
        lastTick=now;paint();
      }
    }
    if(document.hidden||modal||paused)return;
    if(fight()||fx.length)wake();
    else if(!reduce.matches)idleTimer=setTimeout(wake,55);
    else if(message)idleTimer=setTimeout(wake,Math.max(1,until-now));
  }
  reduce.addEventListener('change',()=>{paint();wake();});
  window.addEventListener('boopland:languagechange',()=>{refresh();if(modal)renderSheet()});
  window.addEventListener('blur',pauseOnLeave);
  window.addEventListener('pagehide',pauseOnLeave);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOnLeave();else wake();last=performance.now()});
  new ResizeObserver(resize).observe($('#map'));
  load(random??db.current);
  resize();
})();
