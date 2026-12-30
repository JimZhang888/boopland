(() => {
  'use strict';
  const $=s=>document.querySelector(s), t=BooplandI18n.t;
  const {read,start,move,planner}=BusRules;
  const {draw,place,bus,pal,face,bloom,oval,line,palettes,text}=PicnicArt;
  const {paint,size,motion}=PicnicScene;
  const names=['rabbit','bear','cat','frog','panda'];
  const main=$('main'), note=$('#note'), veil=$('#veil'), article=$('article');
  const store='boopland.picnic-bus.v1';
  if(!window.BooplandProgress)return;
  const book=window.BooplandFeed?.storage ?? window.BooplandProgress({scores:{records:'max'},merge(next,other,before,slots){
    slots(next.drafts,other.drafts,trips.map((_,i)=>before.drafts?.[i]??null));
  }});
  let data,unsaved=false;
  try {data=JSON.parse(book.getItem(store))} catch {unsaved=true}
  if (!data || !Number.isInteger(data.idx) || !trips[data.idx] || !Array.isArray(data.records)) {
    data={idx:0,records:[],audio:true};
  }
  const records=trips.map((_,i)=>[1,2].includes(data.records[i])?data.records[i]:0);
  // Keep each unfinished trip when browsing the map.
  const drafts=trips.map((_,i)=>data.drafts?.[i]||null);
  let idx,level,solve,stack,actions,assisted,geom,view;
  let modal='',returnFocus,hover=-1,mark=-1,msg='',rewind=0,shake=-1,clearAt=0;
  let events=[],began=0,lastTap=-1000,lastLane=-1,raf=0,lastDraw=0;
  const state=()=>stack[stack.length-1];
  const win=()=>state().at===level.line.length;
  const jam=()=>state().parked.length===level.bays;
  const gold=()=>!assisted&&state().best>=level.target;
  const first=()=>!idx&&!actions.length&&!records[0];
  function readTrips(){
    if(unsaved||window.BooplandFeed)return;
    try{
      const current=JSON.parse(book.getItem(store));
      if(!Array.isArray(current?.records))return;
      trips.forEach((_,i)=>{
        records[i]=[1,2].includes(current.records[i])?current.records[i]:0;
        drafts[i]=current.drafts?.[i]||null;
      });
    }catch{unsaved=true;}
  }
  function save(setting){
    drafts[idx]={actions:actions.slice(),assisted};
    try {book.setItem(store,JSON.stringify({idx,records,drafts,audio:data.audio}),setting);unsaved=false}catch{unsaved=true}
  }

  let audio;
  function tone(f,d=.09,delay=0) {
    if (!data.audio||document.hidden) return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const o=audio.createOscillator(),g=audio.createGain(),s=audio.currentTime+delay;
      o.type='sine';o.frequency.setValueAtTime(f*.84,s);o.frequency.exponentialRampToValueAtTime(f,s+.025);
      g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.075,s+.012);
      g.gain.exponentialRampToValueAtTime(.001,s+d);
      o.connect(g).connect(audio.destination);o.start(s);o.stop(s+d+.01);
    }catch{}
  }
  function buttonTitle(el,title){
    el.title=title;el.setAttribute('aria-label',title);
  }
  function label(){
    const sound=$('#sound');
    sound.setAttribute('aria-pressed',String(data.audio));
    buttonTitle(sound,t(data.audio?'off':'on'));
    $('#route').textContent=String(idx+1).padStart(2,'0')+' / '+trips.length;
    $('#routes').setAttribute('aria-label',t('routes')+' '+(idx+1));
    status();
  }
  function passes(){
    const options=[];
    if(!state().line&&state().parked.length){
      for(let i=1;i<6;i++){
        const pass=BusRules.priority(level,state(),i);
        if(pass)options.push({...pass,i});
      }
    }
    return options;
  }
  function status(){
    const total=level.line.length, n=view.at;
    $('#count').textContent=n+' / '+total;
    $('#track i').style.width=(100*n/total)+'%';
    $('#queue').setAttribute('aria-label',t('queue')+' · '+t('board',{n,total}));
    $('#undo').disabled=!actions.length;
    $('#hint span').textContent=t(win()?'win':'hint');
    const bonus=$('#bonus');
    bonus.hidden=!idx&&!records[0];
    bonus.textContent=(gold()?'★':'☆')+'×'+level.target;
    bonus.className=assisted?'missed':gold()?'earned':'';
    buttonTitle(bonus,t('rule4',{n:level.target}));
    const blocked=jam()&&!events.length, finished=win()&&!events.length;
    $('#undo').classList.toggle('ready',blocked||rewind>0);
    const hidden=!level.lanes.some((a,i)=>a[state().pos[i]]?.kind===(state().line||level.line)[state().at]);
    const offer=passes().length>0;
    $('#queue').classList.toggle('boarding',offer);
    note.classList.toggle('warn',blocked||rewind>0||msg==='blocked');
    const key=finished?'win':rewind?'rewind':msg||(offer&&mark<0?'boardTip':blocked?'stuck':mark>=0?'choose':first()?'first':
      hidden&&!events.length?'hidden':idx<2?'follow':'wait');
    note.textContent=t(key,{n:rewind});
  }
  function announce(key,i=-1){
    msg=key;shake=i;clearAt=performance.now()+1650;status();request();
  }
  function clearFeedback(){
    shake=mark=-1;rewind=clearAt=0;msg='';
  }
  function setTarget(el,x,y,width,height){
    Object.assign(el.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'});
  }
  function targets(){
    const root=$('#targets'), {garage,sy,frontH,col,width,roadTop,backH}=geom;
    const active=document.activeElement.dataset.lane;
    root.replaceChildren();
    const lineBtn=document.createElement('button');
    lineBtn.setAttribute('aria-label',t('queue'));lineBtn.onclick=()=>open('queue');
    setTarget(lineBtn,0,0,width,roadTop);root.append(lineBtn);
    const s=state();
    level.lanes.forEach((a,i)=>{
      const b=a[s.pos[i]];if(!b)return;
      const btn=document.createElement('button'),{x,y}=garage(i);
      btn.dataset.lane=i;
      const hh=Math.max(44,frontH+Math.min(18,sy-geom.yardTop));
      setTarget(btn,x-col*.49,sy+frontH-hh,col*.98,hh);
      const describe=bus=>t('lane',{i:i+1,name:t(names[bus.kind]),n:bus.cap});
      btn.setAttribute('aria-label',describe(b));
      btn.onclick=e=>send(i,e.detail>0);
      btn.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=i;request()}};
      btn.onpointerleave=()=>{hover=-1;request()};
      root.append(btn);
      if(a.length-s.pos[i]>1){
        // Only the front bus can move. Describe the rest in order on that control.
        const rear=document.createElement('span'),list=document.createElement('span');
        list.id='waiting-lane-'+i;
        list.hidden=true;
        list.textContent=[t('blocked'),...a.slice(s.pos[i]+1).map(describe)].join(' · ');
        rear.append(list);
        btn.setAttribute('aria-describedby',list.id);
        setTarget(rear,x-col*.49,sy+frontH,col*.98,backH*(a.length-s.pos[i]-1));
        rear.onclick=()=>announce('blocked',i);
        root.append(rear);
      }
      if(String(i)===active)btn.focus({preventScroll:true});
    });
  }
  function resize(){
    geom=size(level,idx);targets();
    if(modal)paint(view,null,0,mark,-1,performance.now(),-1);
    request();
  }
  function load(i,resume=false){
    if(resume)readTrips();
    idx=i;level=read(trips[i]);solve=planner(level);
    const draft=resume&&drafts[i];
    stack=[start(level)];actions=[];assisted=!!draft?.assisted;
    if(Array.isArray(draft?.actions)){
      for(const lane of draft.actions){
        if(!Number.isInteger(lane))break;
        const n=move(level,state(),lane);
        if(!n)break;
        stack.push(n);actions.push(lane);
      }
    }
    hover=-1;lastTap=-1000;clearFeedback();settle();
    resize();label();save();
    if(win()){
      paint(view,null,0,-1,-1,0,-1);open('win');
    }
  }
  function settle(){
    events=[];view=state();status();request();
  }
  function send(i,pointer=false){
    const now=performance.now();
    if(modal)return;
    // Guard against a double tap on the next bus that just moved forward.
    if(pointer&&i===lastLane&&now-lastTap<125)return;
    if(win()){settle();open('win');return}
    if(events.length)settle();
    if(jam()&&i>=0){if(passes().length)return open('queue');tone(170);announce('stuck',i);return}
    const next=move(level,state(),i,events);
    if(!next)return;
    lastTap=now;lastLane=pointer?i:-1;clearFeedback();hover=-1;
    // Save only settled decisions. Animations can be interrupted by a new move.
    view=structuredClone(state());
    if(i<0)view.line=next.line;
    stack.push(next);actions.push(i);
    if(win())records[idx]=Math.max(records[idx],gold()?2:1);
    save();began=now;targets();status();tone(310);request();
  }
  function apply(ev){
    if(ev.type==='arrive'){
      view.parked.push(ev.bus);view.pos[ev.lane]++;
    }else if(ev.type==='hop'){
      view.parked.find(b=>b.slot===ev.bus.slot).used++;
      view.at++;
      tone([523,659,784,880][ev.bus.used],.14);
    }else{
      view.parked=view.parked.filter(b=>b.slot!==ev.bus.slot);
      tone(660+ev.combo*110,.17);tone(880+ev.combo*110,.14,.07);
    }
    status();
  }
  function request(){
    if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=0;
    if(modal||document.hidden)return;
    if(clearAt&&now>=clearAt){msg='';clearAt=0;status()}
    if(shake>=0&&now>=clearAt-1350)shake=-1;
    const ev=events[0];
    if(!ev&&!motion.matches&&shake<0&&now-lastDraw<48){request();return}
    lastDraw=now;
    const duration=motion.matches?35:ev?.type==='hop'?168:ev?.type==='go'?270:260;
    const progress=Math.max(0,Math.min(1,(now-began)/duration));
    if(ev&&progress===1){
      events.shift();apply(ev);began=now;
      if(!events.length){
        settle();
        if(win()){
          paint(view,null,0,-1,-1,now,-1);
          [523,659,784,1046].forEach((f,i)=>tone(f,.22,i*.09));
          open('win');return;
        }
        if(jam())tone(168,.18);
      }
    }
    paint(view,events[0],progress===1?0:progress,mark>=0?mark:first()?0:-1,hover,now,shake);
    if(events.length||!motion.matches||clearAt)request();
  }
  function undo(){
    if(!actions.length)return;
    const left=Math.max(0,rewind-1);
    clearFeedback();actions.pop();stack.pop();assisted=true;rewind=left;
    lastTap=-1000;settle();targets();save();tone(240);
  }
  function hint(){
    if(win()){open('win');return}
    clearFeedback();settle();
    const best=solve(state());
    if(best)mark=best.lane;
    else{
      let i=stack.length-2;
      while(i>0&&!solve(stack[i]))i--;
      rewind=stack.length-1-i;
    }
    assisted=true;status();save();tone(550);
  }

  function add(tag,value='',container=article){
    const el=document.createElement(tag);el.textContent=value;container.append(el);return el;
  }
  function illustration(parent,w,h,fn){
    const canvas=add('canvas','',parent);canvas.width=w*2;canvas.height=h*2;
    canvas.style.width=w+'px';canvas.style.height='auto';
    const c=canvas.getContext('2d');c.scale(2,2);draw(c,fn);return canvas;
  }
  function poster(){
    const k=(state().line||level.line).at(-1);
    const el=illustration(article,285,139,()=>{
      oval(137,120,126,7,'#dcd7b9');
      place(43,14,1,()=>bus({kind:k,used:3,cap:3},false),-.025);
      place(28,116,.67,()=>pal(k,1,true),-.07);
      bloom(251,106,1.2);bloom(267,115,.7);
      line('M247 46L267 42 M247 56L260 57 M22 39L16 29 M31 37L34 24','#d39143',3);
    });
    el.className='poster';el.style.removeProperty('width');
    el.style.maxWidth='min(100%,285px)';
  }
  function open(key){
    if(key==='routes')readTrips();
    if(!modal)returnFocus=document.activeElement;
    if(events.length){
      settle();paint(view,null,0,-1,-1,performance.now(),-1);
    }
    modal=key;main.inert=true;veil.hidden=false;
    const all=records.every(Boolean);
    $('#heading').textContent=t(key==='win'&&all?'all':key==='reset'?'resetAsk':key);
    article.replaceChildren();
    const bar=()=>{const el=add('div');el.className='act';return el};
    const act=(parent,label,fn,primary=false)=>{
      const btn=add('button',t(label),parent);btn.dataset.action=label;
      if(primary)btn.className='primary';
      btn.onclick=fn;return btn;
    };
    if(key==='help'){
      for(let i=1;i<=4;i++){
        const row=add('div');row.className='rule';
        illustration(row,68,54,()=>{
          if(i===1)place(0,9,.35,()=>bus({kind:0,cap:2}));
          if(i===2)place(33,52,.53,()=>pal(0,1));
          if(i===3)place(0,9,.35,()=>bus({kind:1,cap:2,used:2}));
          if(i===4)text('★',34,28,38,'#d99730');
        });
        add('p',t('rule'+i,{n:level.target}),row);
      }
      add('p',t('priority'));
      act(bar(),'continue',close,true);
    }else if(key==='routes'){
      add('b',t('done',{n:records.filter(Boolean).length})+'  ·  '+t('perfect',{n:records.filter(v=>v===2).length}));
      const grid=add('div');grid.id='grid';
      records.forEach((v,i)=>{
        const btn=add('button',i+1,grid);
        if(i===idx)btn.setAttribute('aria-current','true');
        if(v)btn.className=v===2?'done gold':'done';
        btn.setAttribute('aria-label',String(i+1)+(v===2?' '+t('gold'):v?' ✓':''));
        btn.onclick=()=>{close();if(i!==idx||win())load(i,i!==idx&&!records[i])};
      });
    }else if(key==='queue'){
      const waiting=(state().line||level.line).slice(state().at);
      const choices=passes();
      if(!state().line&&!win())add('p',t('priority'));
      for(const {kind,count,i} of choices){
        const b=add('button','');
        b.dataset.priority=i;
        add('span','#'+(i+1)+(count>1?'–'+(i+count):''),b);
        illustration(b,42,42,()=>{
          oval(21,21,20,20,palettes[kind][0],'#674e36',1.5);
          place(21,24,.61,()=>face(kind));
        });
        add('b',t(names[kind])+' × '+count,b);
        add('span','⇢ 1',b);
        b.onclick=()=>{close();send(-i)};
      }
      add('p',t('remain',{n:waiting.length}));
      const cols=8;
      if(waiting.length){
        const el=illustration(article,360,Math.ceil(waiting.length/cols)*51,()=>{
          waiting.forEach((k,i)=>{
            const x=22+45*(i%cols),y=28+Math.floor(i/cols)*51;
            oval(x,y,20,20,palettes[k][0],i===0?'#674e36':null,2);
            place(x,y+4,.62,()=>face(k));
          });
        });
        el.setAttribute('role','img');el.setAttribute('aria-label',waiting.map(k=>t(names[k])).join(', '));
      }
      act(bar(),'continue',close,true);
    }else if(key==='reset'){
      const row=bar();act(row,'cancel',close);act(row,'reset',()=>{close();load(idx)},true);
    }else if(key==='win'){
      poster();
      add('b',(gold()?'★ '+t('gold')+' · ':'')+t('chain',{n:state().best})+'  ·  '+state().at+'/'+level.line.length);
      if(!gold())add('p',t('rule4',{n:level.target}));
      const row=bar();
      act(row,'again',()=>{close();load(idx)});
      act(row,all?'routes':'next',()=>{
        if(all){open('routes');return}
        let i=(idx+1)%trips.length;
        if(idx===trips.length-1)i=records.indexOf(0);
        close();load(i,!records[i]);
      },true);
    }
    article.scrollTop=0;
    const route=$('#grid [aria-current]'), primary=$('#sheet .primary');
    if(route)route.scrollIntoView({block:'nearest'});
    // Keep the beginning of long instructions visible, with a usable first focus.
    const visible=primary && primary.getBoundingClientRect().bottom<=article.getBoundingClientRect().bottom+1;
    (route || (visible ? primary : $('#close'))).focus({preventScroll:true});
  }
  function close(){
    veil.hidden=true;main.inert=false;modal='';
    if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    request();
  }
  $('#close').onclick=close;
  veil.onclick=e=>{if(e.target===veil)close()};
  $('#help').onclick=$('#bonus').onclick=()=>open('help');
  $('#routes').onclick=()=>open('routes');
  $('#queue').onclick=()=>open('queue');
  $('#undo').onclick=undo;
  $('#hint').onclick=hint;
  $('#reset').onclick=()=>actions.length&&!win()?open('reset'):load(idx);
  $('#sound').onclick=()=>{
    data.audio=!data.audio;
    if(!data.audio)audio?.suspend().catch(()=>{});
    else tone(660);
    label();save('audio');
  };
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    if(modal){if(e.key==='Escape')close();return}
    if(/^[1-4]$/.test(e.key))send(+e.key-1);
    if(e.key.toLowerCase()==='z')undo();
    if(e.key.toLowerCase()==='h')hint();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)audio?.suspend().catch(()=>{});
    else {began=performance.now();request()}
  });
  window.addEventListener('boopland:languagechange',()=>{
    label();targets();if(modal)open(modal);
  });
  load(window.BooplandFeed?.pick(trips.length) ?? data.idx,true);
  new ResizeObserver(resize).observe($('#stage'));
  motion.addEventListener('change',request);
})();
