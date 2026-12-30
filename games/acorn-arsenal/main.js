(() => {
  'use strict';
  const $=sel=>document.querySelector(sel), E=Arsenal,F=PineField,A=PineArt;
  const T=(k,v)=>BooplandI18n.t('acorn-arsenal.'+k,v),letter=i=>'ABC'[i];
  const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
  const paths={audio:'M3 9v6h4l6 5V4L7 9z M17 8q4 4 0 8M20 5q6 7 0 14',mute:'M3 9v6h4l6 5V4L7 9z M17 10l5 5m0-5-5 5',
    go:'M6 4v16l13-8Z',pause:'M6 5h4v14H6zM15 5h4v14h-4z',arrow:'M12 20V4M5 11l7-7 7 7',
    flag:'M5 22V4q4-3 8-1t7 0v10q-4 2-8 0t-7 1',brake:'M12 2v20M3 7l18 10M21 7 3 17M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M17 19l-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1',
    change:'M3 8h18l-4-4M21 16H3l4 4'};
  const key='boopland:acorn-arsenal:v1';
  let save,storage;
  try{storage=window.BooplandFeed?.storage??window.BooplandStorage??localStorage;save=JSON.parse(storage.getItem(key))}catch{}
  const medals=E.levels.map((_,i)=>[1,2,3].includes(save?.stars?.[i])?save.stars[i]:0);
  const random=window.BooplandFeed?.pick(E.levels.length);
  let state=E.make(random??0),speed=[1,2,3].includes(save?.speed)?save.speed:1,muted=!!save?.muted;
  function valid(s){
    if(!s||!Number.isInteger(s.level)||!Number.isInteger(s.wave)||!E.levels[s.level]?.[s.wave])return false;
    const [start,,...lines]=E.levels[s.level][s.wave];
    if(!['plan','fight','win','clear','loss'].includes(s.phase)||!Number.isInteger(s.life)||s.life<0||s.life>4||![0,1].includes(s.mode))return false;
    if(![s.lanes,s.belt,s.queue,s.shots].every(Array.isArray)||lines.length!==s.lanes.length)return false;
    let count=s.fired+s.stock+s.reserve;
    for(const [i,l] of s.lanes.entries()){
      if(!Array.isArray(l.bugs)||!Array.isArray(l.ammo)||!l.bugs.every(b=>E.fauna[b.kind]&&s.lanes[b.from]&&Number.isFinite(b.p)))return false;
      const [a,b]=E.tally(s,i).all;count+=a+2*b
    }
    return count===start&&s.shots.every(b=>s.lanes[b.lane])&&s.belt.concat(s.queue).every(o=>s.lanes[o.lane])
  }
  try{if(random==null&&valid(save?.state))state=save.state}catch{}
  let paused=state.phase==='fight',modal='',selected=0,priorFocus=null;
  let notice=null,dirty=true,last=0,accum=0,refresh=0,savedAt=0,ac;
  // Compare against the campaign we actually loaded. A background tab
  // may advance a belt after another tab has already saved a newer wave.
  let baseState=JSON.stringify(save?.state), lastLocal=JSON.stringify(state);
  function mergeStars(other){
    medals.forEach((n,i)=>{
      const star=other?.stars?.[i];
      if([1,2,3].includes(star))medals[i]=Math.max(n,star)
    })
  }
  function persist(action='passive'){
    try{
      if(!storage)return;
      const snapshot=JSON.stringify(state);
      if(action==='passive'&&snapshot===lastLocal)return;
      let latest;
      try{latest=JSON.parse(storage.getItem(key))}catch{}
      const settings=action==='muted'||action==='speed';
      const newer=JSON.stringify(latest?.state)!==baseState;
      mergeStars(latest);
      if(action==='passive'&&newer)return;
      const record={stars:medals,
        speed:action!=='speed'&&[1,2,3].includes(latest?.speed)?latest.speed:speed,
        muted:action!=='muted'&&typeof latest?.muted==='boolean'?latest.muted:muted,
        state:settings&&valid(latest?.state)?latest.state:state};
      storage.setItem(key,JSON.stringify(record));
      if(record.state===state){baseState=snapshot;lastLocal=snapshot}
    }catch{}
  }
  window.addEventListener('storage',event=>{
    if(random!=null||event.key!==key||!event.newValue)return;
    try{
      const other=JSON.parse(event.newValue);mergeStars(other);
      if(typeof other?.muted==='boolean')muted=other.muted;
      if([1,2,3].includes(other?.speed))speed=other.speed;
      update();if(modal==='map')sheet(true)
    }catch{}
  });
  function sound(kind){
    if(muted||document.hidden||!ac||ac.state!=='running')return;
    const spec={send:[435,710,.056],press:[256,150,.045],load:[568,382,.048],shoot:[215,76,.093],hit:[352,168,.068],leak:[161,64,.21],clear:[524,806,.18],win:[540,1020,.28],loss:[219,84,.31],brake:[847,320,.17]};
    if(!spec[kind])return;
    const [start,end,dur]=spec[kind],now=ac.currentTime,osc=ac.createOscillator(),g=ac.createGain();
    osc.type=kind==='shoot'||kind==='press'?'triangle':'sine';
    osc.frequency.setValueAtTime(start,now);osc.frequency.exponentialRampToValueAtTime(end,now+dur);
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(kind==='load'||kind==='press'?.027:.065,now+.008);
    g.gain.exponentialRampToValueAtTime(.0001,now+dur);
    osc.connect(g).connect(ac.destination);osc.start();osc.stop(now+dur+.02)
  }
  function unlock(){
    if(muted)return;
    try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
  }
  document.addEventListener('pointerdown',unlock);
  const label=(el,str)=>{if(el.title===str&&el.hasAttribute('aria-label'))return;el.setAttribute('aria-label',str);el.title=str};
  const stageName=i=>T('stageNames').split('/')[i];
  const stageNo=i=>String(i+1).padStart(2,'0');
  const icon=(name,w=24,h=26)=>'<canvas data-art="'+name+'" aria-hidden="true" width="'+3*w+'" height="'+3*h+'" style="width:'+w+'px;height:'+h+'px"></canvas>';
  function illustrations(parent){
    parent.querySelectorAll('canvas[data-art]').forEach(el=>{
      const c=el.getContext('2d'),name=el.dataset.art,w=el.width/3,h=el.height/3;
      A.use(c);c.setTransform(3,0,0,3,el.width/2,el.height/2);
      if(name==='nut'||name==='blue')A.nut(0,0,h/53,name==='blue'?0:.32,+(name==='blue'));
      else if(name[0]==='m')A.emblem(+name[1],0,0,w/40);
      else if(name==='plate'){
        A.squirrel(-19,1,.58,0,state.phase==='loss');
        A.cannon(42,8,.53,0,0,.36);
        for(const [x,y,r] of [[7,-38,1],[23,-28,.67],[67,-34,.9],[-78,-28,.66]]){
          A.at(x,y,r);
          if(state.phase==='loss')A.line('M0 0 L-4 9 M7 1 L3 10','#6e99ac',2);
          else A.p('M0 -8 L2 -2 7 0 2 2 0 8 -2 2 -7 0 -2 -2Z','#f6ca65','#c79042',1);
          A.end()
        }
      }else A.beetle(name,0,3,w/76);
    })
  }
  function formGuide(l,i){
    const groups=F.group(l).map(([kind,num])=>'<strong>'+icon(kind,34,39)+'×'+num+' <span style="color:#a54d3f">♥'+E.fauna[kind][0]+'</span></strong>').join('');
    return '<div class="fact"><b style="color:'+A.colors[i]+'">'+letter(i)+'</b><div class="pair">'+(groups||'✓')+'</div></div>'
  }
  const inventory=([a,b])=>'<span>'+icon('nut',16,20)+a+' '+icon('blue',16,20)+b+'</span>';
  function manifest(){
    const s=state, el=$('#manifest');
    if(!el.offsetWidth)return;
    const signature=JSON.stringify([BooplandI18n.language,s.level,s.wave,...s.lanes.map((l,i)=>[E.tally(s,i),l.mod])]);
    if(el.dataset.signature===signature)return;
    el.dataset.signature=signature;
    el.innerHTML='<div class="meter">'+E.levels[s.level].map((_,j)=>'<i class="'+(j===s.wave?'here':j<s.wave?'done':'')+'"></i>').join('')+'</div>'+
      '<div class="log"><div class="summary"><span>№</span><span>'+T('ready')+'</span><span>'+T('incoming')+'</span><span>'+T('gear')+'</span></div>'+
      s.lanes.map((l,i)=>{
        const r=E.tally(s,i);
        return '<button class="row" data-lane="'+i+'"><b style="color:'+A.colors[i]+'">'+letter(i)+'</b>'+inventory(r.counts)+inventory(r.inbound)+(l.mod?icon('m'+l.mod):'–')+'</button>'
      }).join('')+'</div><div class="extra pair"><span>'+icon('nut',19,25)+'×2 → 2 × 1 ♥</span>'+(s.level?'<span>'+icon('blue',19,25)+'×1 → 4 ♥</span>':'')+'</div>';
    el.querySelectorAll('.row').forEach(b=>{b.onclick=()=>open('tower',+b.dataset.lane);label(b,T('tower',{l:letter(b.dataset.lane)}))});
    illustrations(el)
  }
  function targets(){
    const s=state,n=s.lanes.length, holder=$('#targets');holder.replaceChildren();
    const add=(id,x,y,w,h,hint,fn)=>{
      const b=document.createElement('button');b.id=id;
      b.style.cssText='left:'+x/7.2+'%;top:'+y/8.36+'%;width:'+w/7.2+'%;height:'+h/8.36+'%';
      b.onclick=fn;label(b,hint);holder.append(b)
    };
    s.lanes.forEach((l,i)=>{
      const x=F.laneX(n,i);
      add('forecast'+i,x,147,700/n,289,T('guide')+' '+letter(i),()=>open('guide'));
      add('tower'+i,x,424,700/n,239,T('tower',{l:letter(i)}),()=>open('tower',i));
    });
    add('split',360,622,129,123,T('split'),()=>open('split'));
    if(s.level)add('mill',360,760,137,115,T('press'),switchAmmo);
  }
  function announce(k,v,alert=false){
    notice={k,v,alert,until:performance.now()+2200}
  }
  function tip(){
    const s=state;
    let k='battle',v={},alert=false;
    if(notice&&performance.now()<notice.until){({k,v,alert}=notice)}
    else if(s.drop)k='delivered';
    else if(paused)k='halt';
    else if(s.reserve&&s.phase==='plan'){k='restock';v={n:s.reserve}}
    else if(s.auto)k='splitTip';
    else if(s.phase==='plan'){
      if(!s.stock){
        const missed=s.lanes.findIndex((l,i)=>!E.tally(s,i).all.some(Boolean));
        if(missed<0)k='loaded';else{k='gap';v={l:letter(missed)};alert=true}
      }
      else if(s.level===0)k=s.wave===0?'t0':'count';
      else if(s.level===1)k=s.wave===0?'t1':'mixed';
      else if(s.lanes.some(l=>l.bugs.some(b=>b.kind==='k'||b.kind==='q')))k='t6';
      else if(s.level===6)k='mixed';
      else if(s.level<=7&&s.wave===0)k='t'+s.level;
      else k=['mixed','splitTip','count','t7'][s.wave%4===3&&s.level<7?0:s.wave%4]
    }else if(s.phase==='fight'){
      if(s.lanes.some(l=>l.ammo.length))k='relay';
      for(let i=0;i<s.lanes.length;i++){
        const r=E.tally(s,i);
        if(!r.counts.some(Boolean)&&s.lanes[i].bugs.some(b=>b.hp>0&&b.p>.05)){
          k=r.inbound.some(Boolean)?'wait':'gap';v={l:letter(i)};alert=k==='gap';
          if(alert)break;
        }
      }
    }
    const line=T(k,v);
    if($('#tip').textContent!==line)$('#tip').textContent=line;
    $('#tip').classList.toggle('alert',alert);
  }
  function update(){
    const s=state,plan=s.phase==='plan', go=$('#go'),brake=$('#brake');
    $('#stage').innerHTML='<b>'+stageNo(s.level)+'</b>'+stageName(s.level);
    $('#wave').innerHTML=svg(paths.flag)+T('wave',{n:(s.wave+1)+'/'+E.levels[s.level].length});
    label($('#stage'),T('map'));label($('#wave'),T('guide'));
    $('#audio').innerHTML=svg(paths[muted?'mute':'audio']);label($('#audio'),T(muted?'audio':'mute'));
    $('#speed').textContent=speed+'×';
    const press=$('#press');
    press.innerHTML='<div>'+icon(s.mode?'blue':'nut',19,22)+'×'+(s.mode||s.stock===1?1:2)+(s.level?svg(paths.change):'')+'</div>'+T(s.mode?'pierce':'normal');
    press.disabled=!s.level;press.classList.toggle('blue',!!s.mode);illustrations(press);
    label(press,T('press')+' · '+T(s.mode?'pierce':'normal'));
    for(let i=0;i<3;i++){
      const b=$('#lane'+i);
      b.hidden=!s.lanes[i];b.innerHTML=svg(paths.arrow)+letter(i);
      label(b,T('send',{l:letter(i)}));
    }
    $('#undo').hidden=!plan;$('#undo').disabled=s.stock+s.reserve===E.levels[s.level][s.wave][0];
    brake.hidden=plan||s.level<3;brake.disabled=s.used;
    brake.innerHTML=svg(paths.brake);
    go.innerHTML=svg(paths[plan||paused?'go':'pause'])+T(plan?'go':paused?'resume':'pause');
    document.body.dataset.phase=paused?'paused':s.phase;
    current();dirty=true;requestFrame();
  }
  function current(){
    const s=state,brake=$('#brake');
    if(s.phase==='plan')$('#undo').disabled=s.stock+s.reserve===E.levels[s.level][s.wave][0];
    const h=s.life+'/4';if($('#life b').textContent!==h)$('#life b').textContent=h;
    label($('#life'),T('life')+' '+h);
    if(s.used&&!brake.hidden){
      brake.classList.toggle('on',s.freeze>0);
      if(s.freeze)brake.textContent=Math.ceil(s.freeze)+'s';
      else if(!brake.querySelector('svg'))brake.innerHTML=svg(paths.brake)
    }else brake.classList.remove('on');
    manifest();tip()
  }
  function send(i) {
    if(modal||!state.lanes[i]||E.ended(state))return;
    if(!E.order(state,i))announce(state.stock?'single':'empty',{},true);
    else {sound('send');notice=null}
    update();persist('play')
  }
  function switchAmmo(){
    if(!state.level||E.ended(state))return;
    state.mode=1-state.mode;
    if(state.stock<=state.mode)state.auto=false;
    sound('send');notice=null;update();persist('play')
  }
  function play(){
    if(E.ended(state)||modal)return;
    if(state.phase==='plan')E.launch(state);else{paused=!paused;state.drop=false}
    notice=null;last=0;update();persist('play')
  }
  function start(s){
    state=s;paused=false;notice=null;accum=0;last=0;F.clear();close();
    targets();update();persist('play')
  }
  function retry(){
    start(E.make(state.level,state.wave,state.entryLife,state.lanes.map(l=>l.mod)))
  }
  function open(name,i=0){
    if(!modal)priorFocus=document.activeElement;
    modal=name;selected=i;last=0;
    $('#shade').hidden=false;$('#workshop').inert=true;
    sheet();persist()
  }
  function close(){
    modal='';$('#shade').hidden=true;$('#workshop').inert=false;
    priorFocus?.focus({preventScroll:true});priorFocus=null;last=0;
    update();persist()
  }
  const para=k=>'<p>'+T(k)+'</p>';
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  function sheet(preserve=false){
    const s=state,d=$('#detail'),foot=$('#foot'), end=modal==='result';
    const scroll=d.scrollTop;
    $('#sheet').dataset.view=modal;
    $('#close').hidden=end;$('#return').hidden=!end;
    d.replaceChildren();foot.replaceChildren();
    function button(parent,k,fn,cls=''){
      const el=document.createElement('button');el.textContent=T(k);el.className=cls;el.onclick=fn;
      el.dataset.action=k;parent.append(el);return el
    }
    const title=k=>$('#heading').textContent=k;
    title(modal==='tower'?'':T(modal==='result'?s.phase:modal));
    if(modal==='map'){
      title(T('map')+' · ★ '+medals.reduce((a,b)=>a+b,0)+' / '+medals.length*3);
      d.innerHTML='<div class="steps"></div>'+para('change');
      E.levels.forEach((_,i)=>{
        const b=button(d.firstChild,'map',()=>{if(i===s.level)return E.ended(s)?open('result'):close();start(E.make(i))},i===s.level?'current':'');
        b.disabled=!(i===0||i===s.level||medals[i]||medals[i-1]||i===random);
        b.innerHTML='<b>'+stageNo(i)+'</b>'+(b.disabled?svg('M6 11V8a6 6 0 0 1 12 0v3M4 11h16v10H4z'):'<span class="stars">'+stars(medals[i])+'</span>');
        label(b,stageName(i)+(b.disabled?' · '+T('locked'):''))
      });
      if(window.BooplandFeed){const note=document.createElement('p');note.textContent=BooplandFeed.saveNote;d.append(note)}
      button(foot,'reset',()=>start(E.make(s.level)));
    }else if(modal==='help'){
      d.innerHTML='<div class="pair">'+icon('nut')+'×2 → 2 × 1 ♥ '+icon('blue')+'×1 → 4 ♥</div>'+
        ['rules','relay','count','supply','supply2','splitTip','mixed','t3','t5','t6','t7'].map(para).join('')+'<p class="key">'+T('keys')+'</p>';
      button(foot,'guide',()=>open('guide'));
      button(foot,'close',close,'primary')
    }else if(modal==='guide'){
      d.innerHTML=para('count')+s.lanes.map(formGuide).join('');
      if(s.lanes.some(l=>l.bugs.some(b=>b.kind==='x')))d.innerHTML+=para('t5');
      if(s.lanes.some(l=>l.bugs.some(b=>b.kind==='k'||b.kind==='q')))d.innerHTML+=para('t6');
      button(foot,'close',close,'primary')
    }else if(modal==='split'){
      d.innerHTML=para('splitTip')+para('supply');
      button(foot,s.auto?'manual':'auto',()=>{
        if(!s.auto&&s.stock<=s.mode){announce(s.stock?'single':'empty',{},true);close();return}
        s.auto=!s.auto;if(s.auto)s.turn=s.lanes.length-1;persist('play');
        notice=null;close()
      },'primary')
    }else if(modal==='tower'){
      const l=s.lanes[selected],r=E.tally(s,selected);
      title(T('tower',{l:letter(selected)}));
      d.innerHTML='<div class="box">'+formGuide(l,selected)+'<div class="pair">'+T('ready')+inventory(r.counts)+T('incoming')+inventory(r.inbound)+'</div></div>';
      if(r.all.some(Boolean)){
        const desc=document.createElement('p');
        desc.textContent=T('relay');d.append(desc);
        const pass=document.createElement('div');pass.className='pair';pass.style.gridColumn='1/-1';d.append(pass);
        s.lanes.forEach((_,i)=>{
          if(i===selected)return;
          r.all.forEach((qty,type)=>{
            if(!qty)return;
            const b=button(pass,'relay',()=>{
              if(!E.relay(s,selected,i,type))return;
              announce('sent',{l:letter(i)});sound('send');persist('play');close();
            });
            b.disabled=!r.counts[type];
            b.innerHTML=icon(type?'blue':'nut',19,22)+' ×1 → '+letter(i);
            label(b,T(type?'pierce':'normal')+' · '+T('send',{l:letter(i)}));
          });
        });
      }
      const limit=E.mods(s.level);
      if(limit&&s.phase==='plan'){
        $('#sheet').dataset.view='upgrade';
        const note=document.createElement('p');note.textContent=T('assign');d.append(note);
        for(let m=1;m<=limit;m++){
          const owner=s.lanes.findIndex(a=>a.mod===m);
          const b=button(d,'m'+m,()=>{E.refit(s,selected,m);sound('send');persist('play');close()},'mod'+(m===l.mod?' selected':''));
          b.innerHTML=icon('m'+m)+'<b>'+T('m'+m)+'</b><small>'+T('d'+m)+'</small>'+(owner<0?'':'<b>· '+letter(owner)+'</b>')
        }
        if(l.mod)button(d,'d0',()=>{E.refit(s,selected,0);persist('play');close()},'wide')
      }else{
        const desc=document.createElement('p');desc.textContent=l.mod?T('m'+l.mod)+' · '+T('d'+l.mod):T('supply');d.append(desc)
      }
      button(foot,'recall',()=>{E.recall(s,selected);notice=null;persist('play');close()}).disabled=!r.all.some(Boolean);
      button(foot,'close',close,'primary')
    }else if(modal==='restart'){
      d.innerHTML=para('retryTip');button(foot,'reset',()=>start(E.make(s.level)));button(foot,'restart',retry,'primary')
    }else if(end){
      if(s.phase==='win'&&medals.every(Boolean))title(T('all'));
      d.innerHTML=icon('plate',168,108).replace('style=', 'class="plate" style=')+
        (s.phase==='win'?'<div class="stars">'+stars(E.medals(s))+'</div>':'')+
        '<div class="pair"><strong>'+T('defeated')+' '+s.kills+'/'+s.total+'</strong><strong>'+T('spent')+icon('nut',18,21)+s.fired+'</strong><strong style="color:#a94b34">♥ '+s.life+'</strong></div>';
      if(s.phase==='loss')d.innerHTML+='<p>'+T('leak',{l:letter(s.lost)})+'</p>';
      if(s.phase==='clear'){
        d.innerHTML+='<div class="box"><h3>'+T('next')+'</h3>'+E.next(s).lanes.map(formGuide).join('')+'</div>';
        button(foot,'restart',retry);button(foot,'next',()=>start(E.next(s)),'primary')
      }else{
        button(foot,'map',()=>open('map'));
        if(s.phase==='loss')button(foot,'restart',retry,'primary');
        else{
          button(foot,'reset',()=>start(E.make(s.level)));
          if(s.level+1<E.levels.length)button(foot,'advance',()=>start(E.make(s.level+1)),'primary')
        }
      }
    }
    illustrations(d);
    d.scrollTop=preserve?scroll:0;
    if(!preserve)(end?foot.querySelector('.primary')||foot.firstChild:$('#close')).focus({preventScroll:true})
  }
  function exitSheet(){
    if(modal==='result')return;
    if(E.ended(state))open('result');else close()
  }
  $('#close').onclick=exitSheet;
  $('#shade').onclick=e=>{if(e.target===$('#shade'))exitSheet()};
  $('#lane0').onclick=()=>send(0);$('#lane1').onclick=()=>send(1);$('#lane2').onclick=()=>send(2);
  $('#undo').onclick=()=>{E.recall(state);notice=null;update();persist('play')};
  $('#brake').onclick=()=>{if(E.brake(state))sound('brake');update();persist('play')};
  $('#speed').onclick=()=>{speed=speed%3+1;update();persist('speed')};
  $('#press').onclick=switchAmmo;$('#go').onclick=play;
  $('#map').onclick=$('#stage').onclick=()=>open('map');$('#help').onclick=()=>open('help');
  $('#wave').onclick=()=>open('guide');$('#restart').onclick=()=>open('restart');
  $('#audio').onclick=()=>{muted=!muted;if(!muted){unlock();sound('send')}update();persist('muted')};
  window.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.closest?.('a,button'))return;
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(modal){if(e.key==='Escape')exitSheet();return}
    unlock();
    const k=e.key.toLowerCase();
    if(k===' '){e.preventDefault();play()}
    if(k==='escape'&&state.phase==='fight')play();
    if('123'.includes(k))send(Number(k)-1);
    if(k==='q')switchAmmo();
    if(k==='f'&&!$('#brake').hidden)$('#brake').click();
    if(k==='z'&&!$('#undo').hidden)$('#undo').click()
  });
  function suspend(){
    if(state.phase==='fight')paused=true;
    last=0;ac?.suspend().catch(()=>{});update();persist()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else requestFrame();last=0});
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('boopland:languagechange',()=>{
    targets();update();if(modal)sheet(true)
  });
  function events(kind,i,arg,type){
    F.fx(state,kind,i,arg,type);sound(kind);
    if(kind==='delivery'){paused=true;notice=null;sound('clear')}
    if(kind==='leak'||kind==='load'||kind==='shoot')current()
  }
  let scheduled=false,idleTimer=0;
  function requestFrame(){
    if(document.hidden||scheduled)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    scheduled=true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    scheduled=false;
    if(!document.hidden){
      const dt=last?Math.min((now-last)*.001,.16):0;
      last=now;
      const running=!paused&&!modal&&!E.ended(state), active=state.phase==='fight'||state.auto||state.belt.length||state.queue.length||state.flash;
      if(running){
        accum+=dt*speed;
        while(accum>=E.DT){
          if(active)E.tick(state,events);
          F.age(E.DT);accum-=E.DT;
          if(paused&&!E.ended(state)){accum=0;update();persist();break}
          if(E.ended(state)){
            paused=false;if(state.phase==='win')medals[state.level]=Math.max(medals[state.level],E.medals(state));
            update();sound(state.phase);open('result');break
          }
        }
        if(active&&now-savedAt>1100){persist();savedAt=now}
      }
      if(notice&&now>=notice.until){notice=null;tip()}
      if(running&&active&&now-refresh>115){refresh=now;current()}
      if(dirty||running&&(active||!reduce.matches&&now-lastPaint>160)){
        F.draw(state,T);dirty=false;lastPaint=now
      }
      if(modal)return;
      if(running&&active)requestFrame();
      else if(running&&!reduce.matches)idleTimer=setTimeout(requestFrame,155);
      else if(notice)idleTimer=setTimeout(requestFrame,Math.max(1,notice.until-now));
      else last=0;
    }
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let lastPaint=0;
  targets();update();F.fit();F.draw(state,T);
  reduce.addEventListener('change',()=>{dirty=true;requestFrame()});
  new ResizeObserver(()=>{F.fit();dirty=true;requestFrame()}).observe($('#field'));
  if(E.ended(state))open('result');
})();
