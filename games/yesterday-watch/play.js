(() => {
  'use strict';
  const E=Yesterday, A=WatchArt, i18n=BooplandI18n, feed=window.BooplandFeed;
  const $=id=>document.getElementById(id), tr=(id,v)=>i18n.t('yesterday.'+id,v);
  const dayName=d=>tr('day',{d:d+1}), label=(node,text)=>{node.title=text;node.setAttribute('aria-label',text)};
  const txt=(node,str)=>{if(node.textContent!==str) node.textContent=str};
  const make=(kind,attr,parent,s)=>{
    const node=document.createElement(kind);
    if(attr) node.className=attr;
    if(s!=null)node.textContent=s;
    parent.append(node);return node;
  };
  const icons={
    back:'M21 12H4 M11 5L4 12L11 19',
    down:'M4 9L12 16L20 9',
    map:'M3 5L9 3L15 6L21 4V19L15 21L9 18L3 20Z M9 3V18 M15 6V21',
    help:'M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12 M9 9Q9 6 12 6.8Q16 7 14 11L12 13V14 M12 17v.3',
    sound:'M3 9H7L12 4V20L7 15H3Z M15 9Q18 12 15 15 M18 6Q24 12 18 18',
    mute:'M3 9H7L12 4V20L7 15H3Z M16 10L21 15 M16 15L21 10',
    x:'M5 5L19 19 M5 19L19 5',
    key:'M12 12L5 19 M7 17L9 19 M5 19L7 21 M12 12Q5 9 9 5Q13 2 16 8Q21 6 21 11Q20 17 12 12Z',
    book:'M2 5Q7 3 12 6Q17 3 22 5V19Q17 17 12 20Q7 17 2 19Z M12 6V20',
    reset:'M5 5V11H11 M5 11A8 8 0 1 1 6 17',
    undo:'M9 5L3 11L9 17 M3 11Q22 6 21 19Q17 12 10 14',
    lock:'M6 10H18V21H6Z M8 10V7A4 4 0 0 1 16 7V10 M12 14V17',
    go:'M6 4L20 12L6 20Z',
    pause:'M8 5V19 M16 5V19',
    tick:'M4 12L10 18L20 6',
    sun:'M17 12A5 5 0 1 1 7 12A5 5 0 0 1 17 12 M12 2V4 M12 20V22 M2 12H4 M20 12H22 M5 5L6 6 M18 18L19 19 M5 19L6 18 M18 6L19 5',
    heart:'M12 21C-8 8 6 -2 12 7C19 -2 31 9 12 21Z',
    logo:'M9 2H15 M12 2V5 M20 5L18 7 M21 14A9 9 0 1 1 3 14A9 9 0 0 1 21 14 M12 9V14L16 16'
  };
  function ico(name,fill='none'){
    const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
    el.setAttribute('viewBox','0 0 24 24');el.setAttribute('aria-hidden','true');
    const p=document.createElementNS(el.namespaceURI,'path');
    for(const [k,v] of Object.entries({d:icons[name],fill,stroke:'currentColor','stroke-linejoin':'round','stroke-linecap':'round','stroke-width':name==='pause'?3.5:1.8}))p.setAttribute(k,v);
    el.append(p);return el;
  }
  document.querySelectorAll('i[data-ico]').forEach(i=>i.append(ico(i.dataset.ico,({logo:'#f5c879',key:'#f3c780',book:'#f7e6bc'})[i.dataset.ico])));
  document.body.style.setProperty('--grain','url('+A.grain()+')');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland:yesterday-watch:1';
  const speeds=[1,2,3,.5];
  let db={index:0,books:{},speed:1,sound:true,auto:false}, storeOK=true;
  // Validate the small decision logs. Runtime state, including all targets,
  // is always rebuilt by the fixed-step simulation, never read from storage.
  function validTape(tape,index) {
    const m=E.levels[index];
    return Array.isArray(tape)&&tape.length<=m.waves&&tape.every((row,j)=>
      Array.isArray(row)&&row.length===3&&row.every(Number.isInteger)&&
      row[0]>=j*m.gap&&row[0]<2000&&(!j||row[0]>=tape[j-1][0])&&
      !!m.pads[row[1]]&&row[2]>=0&&row[2]<E.types(index));
  }
  const blank=()=>({tapes:[null,null,null],best:0,d:0,attempts:[null,null,null]});
  function load() {
    try {
      const data=JSON.parse((feed?.storage??window.BooplandStorage??localStorage).getItem(key));
      if(!data)return;
      if(speeds.includes(data.speed)) db.speed=data.speed;
      db.auto=!!data.auto;db.sound=data.sound!==false;
      E.levels.forEach((_,i)=>{
        const raw=data.books?.[i];if(!raw)return;
        let b=db.books[i]=blank();
        b.d=[0,1,2].includes(raw.d)?raw.d:0;
        if([1,2,3].includes(raw.best)) b.best=raw.best;
        for(let d=0;d<3;d++){
          if(validTape(raw.tapes?.[d],i))b.tapes[d]=raw.tapes[d];
          const a=raw.attempts?.[d];
          if(a&&validTape(a.tape,i)&&Number.isInteger(a.tick)&&a.tick>=0&&a.tick<=2000)
            b.attempts[d]={tick:a.tick,tape:a.tape,type:Number.isInteger(a.type)&&a.type>=0&&a.type<E.types(i)?a.type:0};
        }
      });
      if(Number.isInteger(data.index)&&E.levels[data.index])db.index=data.index;
    } catch { storeOK=false }
  }
  load();
  const random=feed?.pick(E.levels.length);
  db.index=random??db.index;
  let book,s,mode,view=false,tape=[],type=0,hover=-1,pane='',detailDay=0,checks=[],acc=0,prev=0;
  let audio=null,lastShot=0,guest='',lastFocus,raf=0,dirty=true;
  const ctx=$('world').getContext('2d');
  const index=()=>db.index;
  const unlocked=i=>i===0||i===random||db.books[i]?.best>0||db.books[i-1]?.best>0;
  const nextDay=()=>checks.findIndex(row=>!row||row.result!=='won');
  function validate() {
    checks=book.tapes.map((row,d)=>row&&E.replay(index(),d,book.tapes));
    if(nextDay()<0)book.best=Math.max(book.best,stars());
  }
  function stars(){return Math.max(1,checks.reduce((sum,e)=>sum+e.hp,0)-6)}
  const medals=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  // A paused or background tab must not replace a newer book on pagehide.
  // Compare against our own last snapshot and apply only local edits to the
  // current stored copy, including a separate delta for each day and option.
  let previousLocal='';
  function mergeChanges(remote,prev) {
    if(!remote?.books || typeof remote.books!=='object' || Array.isArray(remote.books))return db;
    for(const k of ['index','sound','auto','speed']){
      if(db[k]!==prev[k])remote[k]=db[k];
    }
    const differs=(x,y)=>JSON.stringify(x)!==JSON.stringify(y);
    for(const [id,b] of Object.entries(db.books)){
      const old=prev.books[id], saved=remote.books[id];
      if(!differs(b,old))continue;
      if(!Array.isArray(saved?.tapes)||!Array.isArray(saved?.attempts)){
        remote.books[id]=b;continue;
      }
      saved.best=Math.max(b.best,Number(saved.best)||0);
      const before=old||blank();
      if(before.d!==b.d)saved.d=b.d;
      for(let d=0;d<3;d++){
        const changed=differs(b.tapes[d],before.tapes[d]);
        if(changed)saved.tapes[d]=b.tapes[d];
        if((changed||!differs(saved.tapes[d],before.tapes[d]))&&differs(b.attempts[d],before.attempts[d]))
          saved.attempts[d]=b.attempts[d];
      }
    }
    return remote;
  }
  function persist() {
    if(!view && s) {
      book.d=s.day;
      book.attempts[s.day]=mode==='won'?null:{tick:s.tick,tape,type};
    }
    const next=JSON.stringify(db);
    if(previousLocal===next)return;
    try {
      const storage=feed?.storage??window.BooplandStorage??localStorage;
      const current=storage.getItem(key);
      let value=next;
      if(previousLocal && current && current!==previousLocal){
        let remote=null;
        try{remote=JSON.parse(current)}catch{}
        value=JSON.stringify(mergeChanges(remote,JSON.parse(previousLocal)));
      }
      if(current!==value) storage.setItem(key,value);
      previousLocal=next;
      storeOK=true;
    } catch { storeOK=false }
  }
  function useAudio() {
    if(!db.sound)return;
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume();
    }catch{}
  }
  function sound(kind) {
    if(!audio||!db.sound||document.hidden||audio.state!=='running')return;
    const t=audio.currentTime;
    if(kind==='shot' && t-lastShot<.12)return;
    if(kind==='shot')lastShot=t;
    const [start,end,dur,volume]=({
      shot:[290,100,.067,.035],cast:[460,920,.13,.075],win:[860,1150,.45,.07],
      lose:[205,78,.49,.08],wave:[740,625,.18,.065],hit:[175,92,.13,.08]
    })[kind];
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.type=kind==='shot'||kind==='hit'?'triangle':'sine';
    osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+dur);
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
    osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+dur);
  }
  function resize(){
    const wrap=$('board').parentNode;
    const w=Math.min(wrap.clientWidth,wrap.clientHeight*640/520);
    $('board').style.width=w+'px';$('board').style.height=w*520/640+'px';
    const density=Math.min(3,window.devicePixelRatio||1);
    $('world').width=Math.max(1,Math.round(w*density));$('world').height=Math.max(1,Math.round(w*density*520/640));
    invalidate();
  }
  function draw(now=performance.now()){
    if(!s)return;
    A.scene(ctx,s,{type,hover,motion:!reduced.matches,now,view});dirty=false;
  }
  function startLevel(i) {
    if(!unlocked(i))return;
    if(s)persist();
    db.index=i;book=db.books[i]??=blank();
    validate();
    const d=nextDay();
    type=0;
    enter(d<0?book.d:Math.min(book.d,d));
  }
  function enter(d,reset=false,watch=false) {
    hide();
    view=watch;hover=-1;acc=0;prev=performance.now();
    const a=reset?null:book.attempts[d];
    if(!watch&&a)type=a.type;
    if(watch || (!reset&&!a&&checks[d]?.result==='won')){
      tape=book.tapes[d].map(row=>row.slice());
      s=E.replay(index(),d,book.tapes,watch?0:Infinity);
      mode=watch?'play':'won';
    } else {
      tape=a?.tape.slice()||[];
      s=E.replay(index(),d,[...book.tapes.slice(0,d),tape],a?.tick||0);
      mode=s.result||(s.tick||tape.length?'pause':'ready');
      // Changing an earlier day can turn a suspended later attempt into a win.
      if(mode==='won'){
        book.tapes[d]=tape.filter(([t])=>t<s.tick);
        validate();
      }
    }
    build();persist();
    if(mode==='won'||mode==='lost')show('result');
  }
  function place(pad) {
    if(view||pane||s.result)return;
    const item=E.cast(s,pad,type);
    if(!item)return;
    tape.push(item);
    if(mode==='ready') {mode='play';prev=performance.now()}
    sound('cast');persist();update();
  }
  function undo() {
    if(!tape.length||view||mode==='won')return;
    hide();
    const tick=tape.pop()[0];
    s=E.replay(index(),s.day,[...book.tapes.slice(0,s.day),tape],tick);
    mode='pause';acc=0;persist();update();
  }
  function go(){
    if(pane)return;
    if(s.result){show('result');return}
    mode=mode==='play'?'pause':'play';prev=performance.now();
    persist();update();
  }
  function finish() {
    mode=s.result;
    if(!view&&mode==='won'){
      book.tapes[s.day]=tape.map(row=>row.slice());
      validate();
    }
    sound(mode==='won'?'win':'lose');persist();build();
    if(view)enter(book.d);
    else show('result');
  }
  function frame(now){
    raf=0;
    if(document.hidden)return;
    if(mode==='play'&&!pane){
      acc+=Math.min(.18,Math.max(0,(now-prev)/1000))*db.speed*E.HZ;
      while(acc>=1){
        acc--;
        const hp=s.hp,w=E.wave(s);
        E.step(s);dirty=true;
        if(s.result){finish();break}
        if(hp>s.hp)sound('hit');
        else if(E.wave(s)!==w){
          sound('wave');
          if(db.auto&&!view){mode='pause';acc=0;persist();break}
        }else if(s.fx.some(f=>f.born===s.tick-1&&f.kind==='shot'))sound('shot');
        if(!view&&s.tick%20===0)persist();
      }
      if(dirty)update();
    }
    if(dirty||(!reduced.matches&&!pane&&mode==='ready'&&s.index===0))draw(now);
    prev=now;
    if(!pane&&mode==='play')requestFrame();
    else if(!pane&&mode==='ready'&&!s.index&&!reduced.matches)idleTimer=setTimeout(requestFrame,30);
  }
  function setBird(n){
    if(view)return;
    if(n>=E.types(index())){show('bird',n);return}
    type=n;persist();update();
  }
  function build(){
    guest='';
    $('level').textContent=String(s.index+1).padStart(2,'0')+'  ·  '+tr('map'+s.index);
    $('maps').title=tr('maps');
    $('days').replaceChildren();$('birds').replaceChildren();$('pads').replaceChildren();
    $('rail').replaceChildren(document.createElement('div'));
    $('legend').replaceChildren();
    for(const v of ['now','past'])make('b','',$('legend'),tr(v));
    s.map.pads.forEach((p,i)=>{
      const b=make('button','',$('pads'));
      b.style.left=p.x/6.4+'%';b.style.top=p.y/5.2+'%';
      b.setAttribute('aria-label',tr('pad',{n:i+1}));
      b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=i;invalidate()}};
      // Hold a pad to inspect its range. Sliding away cancels the tap.
      b.onpointerdown=e=>{
        if(e.pointerType==='touch'){
          hover=i;invalidate();
          if(b.hasPointerCapture(e.pointerId))b.releasePointerCapture(e.pointerId);
        }
      };
      b.onpointerup=b.onpointercancel=e=>{if(e.pointerType==='touch'){hover=-1;invalidate()}};
      b.onfocus=()=>{if(b.matches(':focus-visible')){hover=i;invalidate()}};
      b.onpointerleave=b.onblur=()=>{hover=-1;invalidate()};
      b.onclick=()=>place(i);
    });
    for(let i=0;i<s.map.waves;i++){
      const mark=make('i','',$('rail'));mark.style.left=100*i*s.map.gap/duration()+'%';
    }
    for(const order of s.orders) {
      if(order.day===s.day)continue;
      const dot=make('em','echo',$('rail'));
      dot.style.left=Math.min(100,order.tick/duration()*100)+'%';
      dot.style.top=order.day===0?'-5px':'12px';
      dot.title=dayName(order.day)+' · '+(order.tick/E.HZ).toFixed(2)+' s';
    }
    for(let i=0;i<3;i++){
      const day=make('button',i===s.day?'today':i<s.day?'old':'',$('days'));
      const head=make('span','',day);
      if(i===s.day||checks[i]?.result==='won')head.append(ico(i===s.day?'sun':'tick'));
      head.append(dayName(i));
      make('small','',day,s.map.layers[i].map(row=>'ABC'[row[0].lane]).join(' › '));
      day.onclick=()=>show('day',i);
      const bird=make('button','',$('birds'));
      A.icon(make('canvas','',bird),'tower',i);
      make('span','',bird,tr('gun'+i));
      if(i>=E.types(index())){bird.className='lock';bird.append(ico('lock'))}
      bird.onclick=()=>setBird(i);bird.disabled=view;
      bird.title=tr('spec'+i);
    }
    update();resize();draw();
  }
  function duration(){return s.map.gap*(s.map.waves-1)+200}
  function update(){
    invalidate();
    const w=E.wave(s), band=s.map.layers[s.day][w][0], road='ABC'[band.lane], left=E.keys(s);
    const main=mode==='play'?'pause':mode==='ready'?'start':mode==='pause'?'resume':'report';
    if($('go').lastChild?.textContent!==tr(main)){
      $('go').replaceChildren(ico(mode==='play'?'pause':'go','currentColor'));
      make('span','',$('go'),tr(main));
    }
    const a=db.sound?'off':'on';
    if($('sound').title!==tr(a)) {
      $('sound').replaceChildren(ico(db.sound?'sound':'mute'));label($('sound'),tr(a));
    }
    txt($('speed'),db.speed+'×');label($('speed'),tr('speed')+' '+db.speed+'×');
    $('undo').disabled=view||!tape.length||mode==='won';
    $('reset').disabled=mode==='ready';
    label($('reset'),tr(view?'returning':'retry'));
    if($('reset').dataset.view!==String(view)){
      $('reset').dataset.view=String(view);$('reset').replaceChildren(ico(view?'x':'reset'));
    }
    txt($('status'),view?tr('watching'):feed?.saveNote||tr('see'));
    txt($('keys'),tr('keys',{n:left}));
    txt($('wave'),dayName(s.day)+' · '+tr('wave',{w:w+1,n:s.map.waves}));
    txt($('clock'),(s.tick/E.HZ).toFixed(1)+' s');
    $('rail').firstChild.style.width=Math.min(100,s.tick/duration()*100)+'%';
    [...$('rail').querySelectorAll('i')].forEach((el,j)=>el.classList.toggle('on',j<=w));
    const heart=tr('heart',{n:s.hp});
    if($('hearts').title!==heart){
      label($('hearts'),heart);$('hearts').replaceChildren();
      for(let i=0;i<3;i++){
        const el=ico('heart',i<s.hp?'#e88067':'#eee1cb');
        el.style.color=i<s.hp?'#96503f':'#b3a389';$('hearts').append(el);
      }
    }
    [...$('birds').children].forEach((b,j)=>{
      b.classList.toggle('selected',j===type);
      b.setAttribute('aria-pressed',String(j===type));
    });
    txt($('spec'),tr('spec'+type)+' · 5.5 s');
    const kind=['k','a','r','m'].find(k=>band.members.includes(k));
    if(kind!==guest){guest=kind;A.icon($('guest'),'mouse',kind)}
    const title=tr('front',{lane:road,n:band.members.length});
    txt($('incoming'),(view?tr('watching')+' · ':'')+title+(new Set(band.members).size===1?'  /  '+tr(kind):''));
    const tip=!left?(w+1===s.map.waves?'active':'waiting'):
      !s.index?(s.day?'second':'first'):kind==='k'?'boss':kind==='a'?'armor':band.members.length>=6?'swarm':'deploy';
    txt($('tip'),tr(s.result?(s.result==='lost'?'lost':s.day===2?'clear':'saved'):tip,{s:Math.ceil(((w+1)*s.map.gap-s.tick)/E.HZ)}));
  }
  function hide(){
    pane='';$('veil').hidden=true;
    document.querySelector('.play').inert=false;document.querySelector('nav').inert=false;
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    lastFocus=null;invalidate();
  }
  function previewShift({d,j},area,act){
    const [tick,old,bird]=book.tapes[d][j];
    const variants=s.map.pads.map((_,pad)=>E.relocate(index(),book.tapes,d,j,pad));
    const map=make('div','shiftMap',area);
    const canvas=make('canvas','',map);
    canvas.width=640;canvas.height=520;
    const report=make('div','shiftReport',area);
    report.setAttribute('aria-live','polite');
    make('p','note',area,tr('shiftRule'));
    let selected=null;
    act(tr('back'),()=>show('day',d));
    const apply=act(tr('apply'),()=>{
      if(!selected?.safe)return;
      book.tapes[d]=selected.revised[d];
      validate();
      enter(book.d);
    },true);
    apply.id='applyShift';
    const render=pad=>{
      selected=variants[pad];
      apply.disabled=!selected?.safe;
      const trial=selected?.revised||book.tapes;
      const moment=E.replay(index(),d,trial,tick);
      A.scene(canvas.getContext('2d'),moment,{type:bird,hover:pad,motion:false,now:0,view:true});
      [...map.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pad)));
      report.replaceChildren();
      for(let k=d;k<3;k++) if(checks[k]){
        const a=checks[k],b=selected?.days[k]||a;
        const line=make('div',b.hp?'':'unsafe',report);
        make('strong','',line,dayName(k));
        make('span','',line,'♥ '+a.hp+' → '+b.hp);
        make('span','',line,tr('kills',{x:b.kills,n:b.events.length}));
      }
    };
    s.map.pads.forEach(({x,y},i)=>{
      const b=make('button',i===old?'origin':'',map,i+1);
      label(b,tr('pad',{n:i+1}));
      b.dataset.socket=i;
      b.style.left=x/6.4+'%';b.style.top=y/5.2+'%';
      b.disabled=i!==old&&!variants[i];
      b.onclick=()=>render(i);
    });
    render(old);
  }
  function show(name,param=0){
    if(mode==='play'){mode='pause';persist();update()}
    if(!pane)lastFocus=document.activeElement;
    pane=name;detailDay=param;
    document.querySelector('.play').inert=true;document.querySelector('nav').inert=true;
    $('veil').hidden=false;
    const area=$('content'),actions=$('actions');
    area.replaceChildren();actions.replaceChildren();
    const heading=s=>$('heading').textContent=s;
    const p=(str,cls)=>make('p',cls,area,str);
    function act(str,fn,primary=false){
      const b=make('button',primary?'primary':'',actions,str);b.onclick=fn;return b;
    }
    if(name==='help'){
      heading(tr('help'));
      for(const k of ['rule1','rule2','rule3'])p(tr(k));
      const toggle=make('label','toggle',area), checkbox=make('input','',toggle);
      checkbox.type='checkbox';checkbox.checked=db.auto;
      checkbox.onchange=()=>{db.auto=checkbox.checked;persist()};
      toggle.append(tr('auto'));
      p(tr('keyboard'),'note');p(tr('stars'),'note');
    } else if(name==='bird'){
      heading(tr('gun'+param));
      const row=make('div','report',area);A.icon(make('canvas','',row),'tower',param);
      make('b','',row,tr('locked',{n:param===1?4:6}));p(tr('spec'+param));
    } else if(name==='maps'){
      heading(tr('maps')+'  ·  '+Object.values(db.books).reduce((v,b)=>v+b.best,0)+' / 36 ★');
      const grid=make('div','trio',area);
      E.levels.forEach((_,i)=>{
        const btn=make('button',i===index()?'current':'',grid);
        make('b','',btn,String(i+1).padStart(2,'0'));
        make('span','',btn,tr('map'+i));
        if(unlocked(i)){
          make('span','medal',btn,medals(db.books[i]?.best||0));
          btn.onclick=()=>i===index()?hide():startLevel(i);
        }else {btn.disabled=true;btn.append(ico('lock'))}
      });
      p(feed?.saveNote||(!storeOK?tr('noSave'):tr('stars')),'note');
    } else if(name==='reset'){
      heading(tr('retry'));p(tr('reset'));
      act(tr('back'),hide);act(tr('retry'),()=>enter(s.day,true),true);
    } else if(name==='shift'){
      const [tick,,bird]=book.tapes[param.d][param.j];
      heading(tr('shift')+' · '+tr('gun'+bird)+' · '+(tick/E.HZ).toFixed(2)+' s');
      previewShift(param,area,act);
    } else if(name==='day'){
      const d=param;
      heading(dayName(d)+' · '+tr('log'));
      p(tr('future'),'note');
      for(let i=0;i<s.map.waves;i++){
        const row=make('div','line',area);
        make('strong','',row,(i*s.map.gap/E.HZ)+' s');
        for(let j=0;j<=d;j++){
          const band=s.map.layers[j][i][0], lan='ABC'[band.lane];
          const group=make('span',j===d?'accent':'',row);
          group.append((j===d?'▸ ':'')+lan);
          const kinds=[...new Set(band.members)];
          for(const k of kinds){
            const pic=make('canvas','',group);
            A.icon(pic,'mouse',k);label(pic,tr(k));
            group.append('×'+[...band.members].filter(v=>v===k).length);
          }
          if(band.offset) make('small','',group,' +'+band.offset/E.HZ+'s');
        }
      }
      const canEdit=nextDay()<0||d<=nextDay();
      if(book.tapes[d]){
        p(tr('recorded'),'accent');
        for(const [j,[tick,pad,t]] of book.tapes[d].entries()){
          const row=make('div','line',area);A.icon(make('canvas','',row),'tower',t);
          row.append((tick/E.HZ).toFixed(2)+' s · '+tr('gun'+t)+' · '+tr('pad',{n:pad+1}));
          if(canEdit){
            const b=make('button','shiftButton',row,tr('shift'));
            b.dataset.shift=j;
            b.onclick=()=>show('shift',{d,j});
          }
        }
        p(tr(checks[d].result==='won'?'keep':'invalid'),'note');
        act(tr('view'),()=>enter(d,false,true));
      }
      if(canEdit&&(book.tapes[d]||d!==s.day))act(tr(book.tapes[d]?'record':'start'),()=>enter(d,!!book.tapes[d]),true);
    } else if(name==='result'){
      const ok=mode==='won',next=nextDay(),clear=ok&&next<0;
      const end=clear&&Object.values(db.books).filter(b=>b.best).length===E.levels.length;
      heading(tr(clear?(end?'complete':'clear'):mode));
      const row=make('div','report',area);
      A.icon(make('canvas','',row),ok?'home':'mouse',s.lastLeak?.kind);
      const details=make('div','',row);
      make('b','',details,dayName(s.day)+' · '+tr('heart',{n:s.hp}));
      make('div','',details,tr('kills',{x:s.kills,n:s.events.length}));
      if(clear)make('div','medal',details,medals(stars()));
      if(ok){
        p(tr(clear?'stars':checks[next]?'invalid':'saved'));
        if(!clear&&s.day<2){
          const brief=make('div','line',area);
          make('strong','',brief,dayName(next));
          for(const [band] of s.map.layers[next]){
            const cell=make('span','',brief);
            cell.append('ABC'[band.lane]);
            for(const k of new Set(band.members)){
              A.icon(make('canvas','',cell),'mouse',k);
              cell.append('×'+[...band.members].filter(v=>v===k).length);
            }
          }
        }
        act(tr('record'),()=>enter(s.day,true));
        if(!clear)act(dayName(next)+' →',()=>enter(next,!!checks[next]),true);
        else if(index()+1<E.levels.length)act(tr('next'),()=>startLevel(index()+1),true);
        else act(tr('maps'),()=>show('maps'),true);
      }else{
        p(tr('missed',{lane:'ABC'[s.lastLeak.lane],kind:tr(s.lastLeak.kind)}));
        if(tape.length)act(tr('undo'),undo);
        act(tr('retry'),()=>enter(s.day,true),true);
      }
    }
    area.scrollTop=0;
    $('close').focus({preventScroll:true});
  }
  $('close').onclick=hide;
  $('veil').onclick=e=>{if(e.target===$('veil'))hide()};
  $('maps').onclick=()=>show('maps');
  $('help').onclick=()=>show('help');
  $('go').onclick=go;$('undo').onclick=undo;
  $('reset').onclick=()=>view?enter(book.d):s.result?enter(s.day,true):show('reset');
  $('speed').onclick=()=>{db.speed=speeds[(speeds.indexOf(db.speed)+1)%speeds.length];persist();update()};
  $('sound').onclick=()=>{db.sound=!db.sound;useAudio();sound('wave');persist();update()};
  document.addEventListener('pointerdown',useAudio);
  window.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.closest?.('a,button'))return;
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    useAudio();
    if(e.key==='Escape'){if(pane)hide();else if(mode==='play')go();return}
    if(pane)return;
    if(e.code==='Space'){e.preventDefault();go()}
    if(e.key.toLowerCase()==='z')undo();
    if(/^[123]$/.test(e.key))setBird(Number(e.key)-1);
  });
  function suspend(){
    if(mode==='play'){mode='pause';update()}
    persist();if(audio?.state==='running')audio.suspend().catch(()=>{});
  }
  let idleTimer=0;
  function requestFrame(){
    if(raf||document.hidden)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    raf=requestAnimationFrame(frame);
  }
  function invalidate(){dirty=true;requestFrame();}
  function wake(){prev=performance.now();invalidate();}
  reduced.addEventListener('change',invalidate);
  window.addEventListener('blur',suspend);
  window.addEventListener('focus',wake);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',wake);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake());
  window.addEventListener('boopland:languagechange',()=>{build();if(pane)show(pane,detailDay)});
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe($('board').parentNode);
  startLevel(unlocked(index())?index():0);wake();
})();
