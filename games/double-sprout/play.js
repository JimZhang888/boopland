(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (key,data) => BooplandI18n.t('doubleSprout.'+key,data);
  const key = 'boopland.doubleSprout.v1';
  const rows = Gardens.campaign.length, pairCount = Gardens.pairs.length*2;
  const dateID = () => {
    const d = new Date();
    return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  };
  const fresh = () => ({mode:0,id:0,paths:{},records:{},bestTwins:{},guides:{},recent:[],peak:0,harvests:0,doubles:0,day:dateID(),round:0,maxRound:0,unseen:false});
  let data = fresh(), temporary = false;
  try {
    const prior = JSON.parse((window.BooplandFeed?.storage ?? localStorage).getItem(key));
    if (prior && typeof prior==='object') {
      for(const name of ['mode','id','peak','harvests','doubles','day','round','maxRound']) {
        const value=prior[name];
        if(Number.isSafeInteger(value) && value>=0 && value<=100000000) data[name]=value;
      }
      data.unseen = !!prior.unseen;
      if(Array.isArray(prior.recent))data.recent=[...new Set(prior.recent.filter(i=>Number.isInteger(i)&&i>=0&&i<8))];
      if(data.mode>2 || data.id >= [rows,pairCount,Infinity][data.mode]) { data.id=0; data.mode=0; }
      for(const [code,path] of Object.entries(prior.paths || {})) {
        if(/^(0|1|2)-\d{1,8}$/.test(code) && typeof path==='string' && /^[1-4]{0,7}$/.test(path)) data.paths[code]=path;
      }
      for(const [code,kind] of Object.entries(prior.guides || {})) {
        if(Object.hasOwn(data.paths,code)&&(kind==='finish'||kind==='stars'))data.guides[code]=kind;
      }
      for(const [code,n] of Object.entries(prior.records || {})) {
        if(/^(0|1|2)-\d{1,8}$/.test(code) && [1,2,3].includes(n)) data.records[code]=n;
      }
      // V1 kept only the latest attempt. Carry over any finished twin runs
      // without ever promoting a partial or damaged path to a personal best.
      for(let i=0;i<pairCount;i++) {
        const code='1-'+i;
        const twin=twinLevel(i);
        const best=Sprout.replay(twin,prior.bestTwins?.[code]);
        const current=Sprout.replay(twin,data.paths[code]);
        if(best&&!best.seed)data.bestTwins[code]=best.path;
        if(current&&!current.seed&&(!best||best.seed||current.score>best.score)) data.bestTwins[code]=current.path;
      }
    }
  } catch { /* Fresh paper after an unreadable save. */ }
  function save() {
    try {
      (window.BooplandFeed?.storage ?? localStorage).setItem(key,JSON.stringify(data)); temporary=false;
    } catch { temporary=true; }
  }
  function newDate() {
    if (data.day === dateID()) return;
    data.day=dateID(); data.round=0;
    for (const key of Object.keys(data.paths)) if(key.startsWith('2-')){
      delete data.paths[key];delete data.guides[key];
    }
    if (data.mode===2) data.id=0;
  }
  function twinLevel(id) {
    const [record,...change]=Gardens.pairs[Math.floor(id/2)];
    const first=Sprout.parse(record);
    return id%2?Sprout.modified(first,...change):first;
  }
  function dailyIndex() {
    if(data.day!==dateID())return 0;
    const last=data.round-1, previous=data.paths['2-'+last];
    if(last>=0 && previous!==undefined && data.paths['2-'+data.round]===undefined) {
      const restored=Sprout.replay(Sprout.daily(data.day+last*218525),previous);
      if(restored?.seed)return last;
    }
    return data.round;
  }
  newDate();
  const randomStart = window.BooplandFeed?.pick(rows);
  if(randomStart != null) { data.mode=0; data.id=randomStart; }

  const board=FieldArt.make($('board')), targets=Array.from($('spots').children);
  const saveNote=() => window.BooplandFeed?.saveNote ?? t(temporary?'temporary':'saved');
  const cropName=(side,value)=>t('names').split('|')[side*4+value];
  const join=stack=>stack.join(' → ') || '–';
  const laneText=ends=>t('pairLabel',{up:join(ends[0].map(v=>cropName(0,v))), down:join(ends[1].map(v=>cropName(1,v)))});
  const modeNames=['fields','pairs','daily'];
  let level,state,goal,code,change,dialog,modeTab,result,callout,accent,recovery;
  let dragging=null, held=-1, freshInBook=[];
  const fieldLabel=(mode,id)=>mode===0?t('bed',{n:id+1}):mode===1?t('twin',{n:Math.floor(id/2)+1,letter:id%2?'B':'A'}):t('day',{n:id+1});
  const counters=()=>{
    const count=(mode,n,threshold)=>Array.from({length:n},(_,i)=>(data.records[mode+'-'+i] || 0)>=threshold).filter(Boolean).length;
    let twinWins=0;
    for(let i=0;i<pairCount;i+=2) if(data.records['1-'+i]===3&&data.records['1-'+(i+1)]===3) twinWins++;
    return [count(0,rows,1),data.doubles,data.peak,data.harvests,count(0,rows,3),twinWins,count(0,rows,1),data.maxRound];
  };
  const medals=[1,1,5,3,12,1,rows,3];
  function stamps() {return counters().map((n,i)=>n>=medals[i]);}

  function setLevel(mode,id) {
    if(mode===2) {
      const was=data.day;
      newDate();
      if (data.day!==was) id=0;
    }
    data.mode=mode; data.id=id; code=mode+'-'+id; change=null;
    if(mode===0) level=Sprout.parse(Gardens.campaign[id]);
    if(mode===1) {
      level=twinLevel(id);
      change=Gardens.pairs[Math.floor(id/2)].slice(1,3);
    }
    if(mode===2) level=Sprout.daily(data.day + id*218525);
    goal=Sprout.solve(level).best;
    state=Sprout.replay(level,data.paths[code]) || Sprout.replay(level);
    callout=null; accent=-1;
    recovery=state.stuck?Sprout.branch(level,state):null;
    if(state.seed&&!state.stuck&&data.guides[code]){
      const stars=data.guides[code]==='stars';
      const plan=Sprout.branch(level,state,stars?goal:0);
      if(plan?.rewind)recovery={...plan,stars};
      else delete data.guides[code];
    }
    render(); save();
  }
  function enter(path,action=null,guidance=null) {
    const before=stamps();
    state=Sprout.replay(level,path);
    data.paths[code]=path;
    data.peak=Math.max(data.peak,state.peak);
    data.harvests=Math.max(data.harvests,state.baskets);
    data.doubles=Math.max(data.doubles,state.doubles);
    if (!state.seed) {
      const rating=Sprout.stars(state.score,goal);
      if (data.mode===2) {
        data.round=Math.max(data.round,data.id+1);
        data.maxRound=Math.max(data.round,data.maxRound);
      }
      else {
        data.records[code]=Math.max(rating,data.records[code]||0);
        if(data.mode===1){
          const best=Sprout.replay(level,data.bestTwins[code]);
          if(!best||best.seed||best.score<state.score)data.bestTwins[code]=path;
        }
      }
    }
    stamps().forEach((value,i)=>{
      if(value&&!before[i]){data.unseen=true;data.recent.push(i);}
    });
    accent=-1;
    callout=null;
    recovery=state.stuck?Sprout.branch(level,state):null;
    if(action){
      const {harvests,merges:[u,d],gain}=action.move;
      const note=harvests.some(Boolean)?'harvest':!gain?'planted':Math.max(u,d)>1?'cascade':'gain';
      callout={key:note,type:'good',vars:{u,d}};
    }
    if(data.mode===0 && data.id===0 && path==='2') callout={key:'again',type:'good'};
    if(guidance){
      if(path===guidance.prefix) recommend(guidance);
      else recovery={...guidance,rewind:path.length-guidance.prefix.length};
    }
    if(recovery)data.guides[code]=recovery.stars?'stars':'finish';
    else delete data.guides[code];
    save(); render(action);
  }
  function blockedMessage(move){
    const plots=state.moves.flatMap((m,i)=>m.blocked?[]:[i+1]);
    return plots.length?t('room'+move.blocked,{plots:plots.join(' · ')}):t('rescue',{n:recovery.rewind});
  }
  function plant(plot) {
    if(sheet.open || !state.seed || plot<0 || plot>3) return;
    const move=state.moves[plot], action={move,plot,from:state};
    if(move.blocked) {
      callout={blocked:move,type:'bad'}; accent=plot; render(action);
    } else enter(state.path+(plot+1),action);
  }
  function undo() {
    if(state.path) enter(state.path.slice(0,-1),null,recovery);
  }
  function recommend(route){
    accent=route.plot;
    callout={key:route.best===goal?'advice':'safe',type:'good',vars:{n:accent+1}};
  }
  function hint() {
    if(!state.seed)return;
    if(recovery){enter(recovery.prefix,null,recovery);return;}
    const plan=Sprout.branch(level,state,goal);
    if(plan.rewind){recovery={...plan,stars:true};accent=-1;data.guides[code]='stars';save();}
    else recommend(plan);
    render();
  }
  function advance() {
    if(state.seed)return;
    let {mode,id}=data;
    if(mode===0 && id+1===rows) setLevel(1,0);
    else if(mode===1 && id+1===pairCount) setLevel(2,dailyIndex());
    else if(mode===2) {
      delete data.paths[code]; setLevel(mode,id+1);
    } else setLevel(mode,id+1);
  }
  function notice() {
    let note;
    $('variety').hidden=true;
    if(!state.seed) note={key:state.score===goal?'perfect':'done',vars:{n:Sprout.stars(state.score,goal)},type:'good'};
    else if(recovery) note={key:recovery.stars?'recover':'rescue',type:recovery.stars?'good':'bad',vars:{n:recovery.rewind}};
    else if(callout) note=callout;
    else if(change&&(!state.path||state.path.length===change[0])) {
      const [i,s]=change;
      const other=twinLevel(data.id^1).seeds[i][s];
      const values=[level.seeds[i][s],other];
      if(data.id%2)values.reverse();
      $('variety').hidden=false;
      $('variety').setAttribute('aria-label',values.map((v,k)=>(k?'B':'A')+' '+cropName(s,v)).join(' · '));
      FieldArt.varieties($('variety'),s,values,data.id%2);
      note={key:'contrast',vars:{n:i+1,arrow:s?'↓':'↑'}};
    } else if(data.mode===0 && data.id===0 && state.path==='2') note={key:'again'};
    else if(data.mode===0 && data.id===0 && !state.path) note={key:'lesson'};
    else if(data.mode===0 && data.id===1 && !state.path) note={key:'chainGoal'};
    else note={key:'guide'};
    $('message').textContent=note.blocked?blockedMessage(note.blocked):t(note.key,note.vars);
    $('message').dataset.type=note.type || '';
    if(result && data.mode===1) {
      const first=data.id-(data.id%2);
      const paths=[data.bestTwins['1-'+first],data.bestTwins['1-'+(first+1)]];
      if(paths.every(path=>path?.length===level.seeds.length)){
        const replay=document.createElement('span');
        replay.className='routes';
        replay.textContent=t('best')+' '+paths.map((path,i)=>(i?'B':'A')+' '+[...path].join('·')).join('　');
        $('message').append(replay);
      }
    }
  }
  function diagrams() {
    FieldArt.queue($('queue'),level.seeds,state.path,change);
  }
  function render(action=null) {
    releasePreview();
    result=!state.seed;
    const {mode,id}=data;
    $('menu').setAttribute('aria-label',t('choose')+' · '+fieldLabel(mode,id));
    $('location').textContent=fieldLabel(mode,id);
    $('twin').hidden=mode!==1;
    $('twin').lastElementChild.textContent=id%2?'A':'B';
    $('twin').setAttribute('aria-label',t('swap')+' · '+$('twin').lastElementChild.textContent);
    $('points').textContent=state.score;
    $('target').textContent='/ '+goal;
    $('order').textContent=Math.min(state.path.length+1,level.seeds.length)+' / '+level.seeds.length;
    $('journal').classList.toggle('fresh',data.unseen);
    $('journal').dataset.count=data.recent.length || '★';
    $('journal').setAttribute('aria-label',t('journal')+(data.unseen?' · '+t('newStamp')+' '+(data.recent.length||''):''));
    $('stars').hidden=!result;
    if(result) FieldArt.stars($('stars'),Sprout.stars(state.score,goal));
    $('undo').disabled=!state.path;
    $('reset').disabled=!state.path;
    $('hint').hidden=result;
    $('hint').classList.toggle('rescue',!!recovery);
    $('hint').querySelector('use').setAttribute('href',recovery?'#branch':'#bulb');
    $('hint').lastElementChild.textContent=recovery?t('backSteps',{n:recovery.rewind}):t('hint');
    $('next').hidden=!result;
    $('queue').setAttribute('aria-label',level.seeds.map((pair,i)=>t('seedLabel',{n:i+1})+' '+laneText(pair.map(v=>[v]))+
      (state.path[i]?' → '+t('plot',{n:state.path[i]}):'')).join('. '));
    $('ranks').setAttribute('aria-label',laneText([[0,1,2,3],[0,1,2,3]]));
    targets.forEach((target,j)=>{
      const move=state.moves[j];
      target.setAttribute('aria-label',t('plot',{n:j+1})+' · '+laneText(state.field[j])+
        (move?.blocked?' · '+t('over'+move.blocked):''));
      target.setAttribute('aria-disabled',String(result));
      target.tabIndex=result?-1:0;
    });
    notice(); diagrams(); board.show(state,accent,action);
  }
  const content=$('contents'), sheet=$('sheet');
  function append(tag,text,className='',parent=content) {
    const e=document.createElement(tag);
    if(text)e.textContent=text;
    e.className=className; parent.append(e); return e;
  }
  function labels() {
    const tabBar=append('div',null,'tabs');
    modeNames.forEach((name,index)=>{
      const tab=append('button',t(name),'',tabBar);
      tab.setAttribute('aria-pressed',String(index===modeTab));
      tab.onclick=()=>{modeTab=index;fillSheet();content.querySelectorAll('.tabs button')[modeTab].focus({preventScroll:true});};
    });
  }
  function grid() {
    labels();
    const selected=data.mode===modeTab;
    if(modeTab===2) {
      const number=dailyIndex();
      append('h3',new Date().toLocaleDateString(BooplandI18n.language,{year:'numeric',month:'long',day:'numeric'}));
      append('p',t('calendar',{n:dateID()===data.day?data.round:0}));
      const start=append('button',fieldLabel(2,number),'primary');
      start.onclick=()=>{sheet.close(); setLevel(2,number);};
    } else {
      append('p',t(modeTab===0?'fieldNote':'twinNote'));
      const group=append('div',null,'level-grid'+(modeTab===1?' twins':''));
      const len=modeTab===0?rows:pairCount;
      for(let i=0;i<len;i++) {
        if(modeTab===0 && i%12===0) append('h3',t('chapters').split('|')[i/12],'',group);
        const label=modeTab===0?i+1:(Math.floor(i/2)+1)+(i%2?'B':'A');
        const button=append('button',label,'',group);
        const rating=data.records[modeTab+'-'+i]||0, resume=data.paths[modeTab+'-'+i];
        button.setAttribute('aria-current',String(selected&&data.id===i));
        button.setAttribute('aria-label',fieldLabel(modeTab,i)+' · '+rating+' / 3 ★');
        const stars=append('canvas',null,'',button);
        stars.width=168; stars.height=56;
        FieldArt.stars(stars,rating);
        if(resume && !rating) button.classList.add('started');
        button.onclick=()=>{sheet.close();setLevel(modeTab,i);};
      }
    }
    append('p',saveNote(),'foot');
  }
  function help() {
    append('p',t('intro'));
    append('p',t('previewGuide'));
    const canvas=append('canvas',null,'example');
    canvas.width=560; canvas.height=226;
    canvas.setAttribute('role','img'); canvas.setAttribute('aria-label',$('ranks').getAttribute('aria-label'));
    FieldArt.ranks(canvas);
    for(const key of ['chain','limit','scoring','keys']) append('p',t(key),key==='keys'?'foot':'');
    append('p',saveNote(),'foot');
  }
  function journal() {
    const values=counters(), badges=stamps(), names=t('badges').split('|');
    append('h3',t('collected',{n:badges.filter(Boolean).length,total:medals.length}));
    const book=append('div',null,'stamps');
    const order=badges.map((_,i)=>i).sort((a,b)=>Number(freshInBook.includes(b))-Number(freshInBook.includes(a)));
    order.forEach(i=>{
      const earned=badges[i],item=append('div',null,earned?'collected':'',book);
      if(freshInBook.includes(i))append('small',t('newStamp'),'freshMark',item);
      const drawing=append('canvas',null,'',item);
      drawing.width=drawing.height=180;
      Orchard.crop(drawing.getContext('2d'),i%2,Math.floor(i/2),90,90,170,0,1,earned);
      append('span',names[i],'',item);
      append('strong',(earned?'✓ ':'')+Math.min(values[i],medals[i])+' / '+medals[i],'',item);
    });
    append('p',saveNote(),'foot');
  }
  function fillSheet() {
    $('sheetTitle').textContent=t(dialog);
    content.replaceChildren();
    ({choose:grid,help,journal})[dialog]();
    sheet.scrollTop=0;
  }
  function open(name) {
    if(sheet.open)return;
    releasePreview();board.stop();
    if(name==='journal'){
      freshInBook=data.recent; data.recent=[]; data.unseen=false;
      $('journal').classList.remove('fresh'); $('journal').setAttribute('aria-label',t('journal'));save();
    }
    modeTab=data.mode; dialog=name;
    sheet.showModal(); fillSheet();
    $('dismiss').focus({preventScroll:true});
    if(name==='choose'){
      const current=content.querySelector('[aria-current=true]');
      if(current && current.offsetTop>sheet.clientHeight-65) sheet.scrollTop=current.offsetTop-sheet.clientHeight*.48;
    }
  }
  sheet.addEventListener('close',()=>{if(!sheet.open)dialog=null;});
  sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return;
    const r=sheet.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) sheet.close();
  });
  $('dismiss').onclick=()=>sheet.close();
  $('help').onclick=()=>open('help');
  $('journal').onclick=()=>open('journal');
  $('menu').onclick=()=>open('choose');
  $('twin').onclick=()=>setLevel(1,data.id^1);
  $('undo').onclick=undo;
  $('hint').onclick=hint;
  $('reset').onclick=()=>enter('');
  $('next').onclick=advance;

  const spots=$('spots');
  function hit(e) {
    const r=spots.getBoundingClientRect();
    if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>=r.right)return -1;
    return Math.floor(4*(e.clientX-r.left)/r.width);
  }
  function showPreview(plot,keyboard=false){
    if(held===plot)return;
    held=plot;
    const move=state.moves[plot];
    const panel=$('lookahead');
    panel.hidden=!move;
    board.point(plot,!!move);
    if(!move)return;
    panel.classList.toggle('unsuitable',!!move.blocked);
    $('forecast').hidden=!!move.blocked;
    if(move.blocked){
      $('lookText').textContent=blockedMessage(move);
    } else {
      FieldArt.forecast($('forecast'),move,plot);
      $('forecast').setAttribute('aria-label',laneText(move.field[plot])+' · '+t('gain',{u:move.merges[0],d:move.merges[1]}));
      $('lookText').textContent=t(keyboard?'confirmKey':'release');
    }
  }
  function releasePreview() {
    if(dragging)clearTimeout(dragging.timer);
    dragging=null;
    showPreview(-1);
  }
  spots.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || result || sheet.open)return;
    releasePreview();
    const plot=hit(e);
    const press=dragging={id:e.pointerId,plot};
    spots.setPointerCapture(e.pointerId);
    board.point(plot);
    press.timer=setTimeout(()=>{
      if(dragging!==press)return;
      showPreview(press.plot);
    },125);
  });
  spots.addEventListener('pointermove',e=>{
    if(result||sheet.open)return;
    if(dragging?.id===e.pointerId){
      const plot=hit(e);
      if(plot!==dragging.plot){
        dragging.plot=plot;
        clearTimeout(dragging.timer);showPreview(plot);if(plot<0)board.point(-1);
      }
    } else if(e.pointerType==='mouse'&&!dragging){
      showPreview(-1);board.point(hit(e));
    }
  });
  spots.addEventListener('pointerup',e=>{
    if(dragging?.id!==e.pointerId)return;
    const plot=hit(e);
    releasePreview();board.point(-1);plant(plot);
  });
  spots.addEventListener('pointerleave',()=>{if(!dragging&&held===-1)board.point(-1);});
  for(const type of ['lostpointercapture','pointercancel'])spots.addEventListener(type,e=>{
    if(e.pointerId===dragging?.id){releasePreview();board.point(-1);}
  });
  spots.addEventListener('contextmenu',e=>{if(dragging)e.preventDefault();});
  spots.addEventListener('focusin',e=>{
    if(!dragging&&e.target.matches(':focus-visible')&&!result)showPreview(targets.indexOf(e.target),true);
  });
  spots.addEventListener('focusout',()=>{if(!dragging){releasePreview();board.point(-1);}});
  targets.forEach((target,i)=>target.onclick=e=>{
    if(!e.detail || !window.PointerEvent) plant(i);
  });
  document.addEventListener('keydown',e=>{
    if(sheet.open || e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    const k=e.key.toLowerCase();
    if(k==='escape'){releasePreview();board.point(-1);}
    else if(/^[1234]$/.test(k)) plant(Number(k)-1);
    else if(k==='z') undo();
    else if(k==='h') hint();
    else if(k==='r') enter('');
    else if(k==='arrowleft'||k==='arrowright'){
      if(!state.seed)return;
      const i=targets.indexOf(document.activeElement);
      targets[i<0?0:(i+(k==='arrowright'?1:3))%4].focus();
    } else return;
    e.preventDefault();
  });
  window.addEventListener('boopland:languagechange',()=>{render();if(sheet.open)fillSheet();});
  window.addEventListener('blur',()=>{releasePreview();board.point(-1);});
  window.addEventListener('pagehide',()=>{releasePreview();save();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){releasePreview();board.stop();save();}});
  const observer=new ResizeObserver(items=>{
    for(const {target} of items) {
      if(target===$('queue')) diagrams();
      else if(target===$('ranks')) FieldArt.ranks(target);
      else board.paint();
    }
  });
  for(const id of ['board','queue','ranks']) observer.observe($(id));
  Orchard.star($('star').getContext('2d'),36,36,31);
  setLevel(data.mode,data.id);
})();
