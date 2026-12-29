(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (key,data) => BooplandI18n.t('doubleSprout.'+key,data);
  const key = 'boopland.doubleSprout.v1';
  const rows = Gardens.campaign.length, pairCount = Gardens.pairs.length*2;
  const sizes=[rows,pairCount,Infinity,Gardens.rotation.length];
  function fixedField(mode,id){
    if(mode===1)return twinLevel(id);
    if(mode===3)return {...Sprout.parse(Gardens.rotation[id]),rotation:true};
    return Sprout.parse(Gardens.campaign[id]);
  }
  const dateID = () => {
    const d = new Date();
    return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  };
  const fresh = () => ({mode:0,id:0,paths:{},future:{},records:{},bestTwins:{},guides:{},recent:[],peak:0,harvests:0,doubles:0,day:dateID(),round:0,maxRound:0,unseen:false});
  let storage, seen, temporary=false;
  try { storage=window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage; } catch { temporary=true; }
  // A bad last planting should cost only the invalid suffix. Each prefix
  // must fit at both ends of the same field, including after an undo.
  function prefix(board,path) {
    if(typeof path!=='string')return null;
    let part=path.slice(0,board.seeds.length);
    while(part&&!Sprout.replay(board,part))part=part.slice(0,-1);
    return Sprout.replay(board,part);
  }
  function restoreField(data,src,code,board) {
    const run=prefix(board,src.paths?.[code]);
    if(!run)return;
    data.paths[code]=run.path;
    const next=prefix(board,src.future?.[code]);
    if(next&&next.path.length>run.path.length&&next.path.startsWith(run.path))data.future[code]=next.path;
    else delete data.future[code];
    const kind=src.guides?.[code];
    if(run.seed&&(kind==='finish'||kind==='stars'))data.guides[code]=kind;
    return run;
  }
  const goals=new Map();
  function read() {
    let prior;
    try {
      const raw=storage?.getItem(key);
      if(!raw || raw===seen)return;
      seen=raw;
      prior=JSON.parse(raw);
    } catch { return; }
    if(!prior || typeof prior!=='object' || Array.isArray(prior))return;
    const data=fresh();
    for(const name of ['mode','id','peak','harvests','doubles','day','round','maxRound']) {
      const value=prior[name];
      if(Number.isSafeInteger(value) && value>=0 && value<=100000000) data[name]=value;
    }
    data.unseen = prior.unseen===true;
    if(Array.isArray(prior.recent))data.recent=[...new Set(prior.recent.filter(i=>Number.isInteger(i)&&i>=0&&i<8))];
    if(data.mode>=sizes.length || data.id >= sizes[data.mode]) { data.id=0; data.mode=0; }
    // V1 kept only the latest attempt. A verified finish can also restore
    // a missing rating. Keep the best twin independent of a replay in progress.
    for(const mode of [0,1,3])for(let i=0;i<sizes[mode];i++) {
      const code=mode+'-'+i, n=prior.records?.[code];
      if([1,2,3].includes(n))data.records[code]=n;
      if(prior.paths?.[code]===undefined&&(mode!==1||prior.bestTwins?.[code]===undefined))continue;
      const board=fixedField(mode,i);
      const run=restoreField(data,prior,code,board);
      const best=mode===1&&Sprout.replay(board,prior.bestTwins?.[code]);
      let win=best&&!best.seed?best:null;
      if(run&&!run.seed&&(!win||run.score>win.score))win=run;
      if(!win)continue;
      if(mode===1)data.bestTwins[code]=win.path;
      if(data.records[code]!==3) {
        if(!goals.has(code))goals.set(code,Sprout.solve(board).best);
        data.records[code]=Math.max(data.records[code]||0,Sprout.stars(win.score,goals.get(code)));
      }
    }
    // Daily fields are generated on demand. Check the path when the player
    // enters its round, without generating every old field at startup.
    for(const [code,path] of Object.entries(prior.paths || {})) {
      if(!/^2-(0|[1-9]\d{0,7})$/.test(code)||typeof path!=='string')continue;
      data.paths[code]=path.slice(0,7);
      if(typeof prior.future?.[code]==='string')data.future[code]=prior.future[code].slice(0,7);
      const kind=prior.guides?.[code];
      if(kind==='finish'||kind==='stars')data.guides[code]=kind;
    }
    return data;
  }
  let data=read() || fresh(), cursor={mode:data.mode,id:data.id};
  // A second tab may have advanced a different field. Only a new move
  // replaces a route. Viewing a journal never selects the old tab's board.
  function sync() {
    const current=read();
    if(!current)return;
    cursor={mode:current.mode,id:current.id};
    for(const stat of ['peak','harvests','doubles','maxRound'])
      current[stat]=Math.max(data[stat],current[stat]);
    for(const [id,n] of Object.entries(data.records))
      current.records[id]=Math.max(n,current.records[id]||0);
    for(const [id,path] of Object.entries(data.bestTwins)) {
      const board=twinLevel(Number(id.slice(2)));
      const best=Sprout.replay(board,current.bestTwins[id]);
      if(!best || best.seed || best.score<Sprout.replay(board,path).score)current.bestTwins[id]=path;
    }
    if(current.day===data.day)current.round=Math.max(current.round,data.round);
    current.mode=data.mode;
    current.id=data.id;
    data=current;
  }
  function save(select=true) {
    if(select)cursor={mode:data.mode,id:data.id};
    try {
      const raw=JSON.stringify({...data,...cursor});
      if(raw!==seen)storage.setItem(key,raw);
      seen=raw;
      temporary=false;
    } catch { temporary=true; }
  }
  function newDate() {
    if (data.day === dateID()) return;
    data.day=dateID(); data.round=0;
    for (const key of Object.keys(data.paths)) if(key.startsWith('2-')){
      delete data.paths[key];delete data.guides[key];delete data.future[key];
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
      const restored=prefix(Sprout.daily(data.day+last*218525),previous);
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
  const modeNames=['fields','pairs','daily','rotation'];
  let level,state,goal,code,change,dialog,modeTab,result,callout,accent,recovery;
  let future='', activeDay;
  let dragging=null, held=-1, freshInBook=[];
  const fieldLabel=(mode,id)=>mode===0?t('bed',{n:id+1}):mode===1?t('twin',{n:Math.floor(id/2)+1,letter:id%2?'B':'A'}):mode===3?t('rotation')+' '+(id+1):t('day',{n:id+1});
  const counters=()=>{
    const count=(mode,n,threshold)=>Array.from({length:n},(_,i)=>(data.records[mode+'-'+i] || 0)>=threshold).filter(Boolean).length;
    let twinWins=0;
    for(let i=0;i<pairCount;i+=2) if(data.records['1-'+i]===3&&data.records['1-'+(i+1)]===3) twinWins++;
    return [count(0,rows,1),data.doubles,data.peak,data.harvests,count(0,rows,3),twinWins,count(0,rows,1),data.maxRound];
  };
  const medals=[1,1,5,3,12,1,rows,3];
  function stamps() {return counters().map((n,i)=>n>=medals[i]);}

  function setLevel(mode,id) {
    sync();
    if(mode===2) {
      const was=data.day;
      newDate();
      if (data.day!==was) id=0;
    }
    data.mode=mode; data.id=id; code=mode+'-'+id; change=null;
    level=mode===2?Sprout.daily(data.day + id*218525):fixedField(mode,id);
    if(mode===1)change=Gardens.pairs[Math.floor(id/2)].slice(1,3);
    goal=Sprout.solve(level).best;
    activeDay=data.day;
    state=restoreField(data,data,code,level)||Sprout.replay(level);
    future=data.future[code] || '';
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
  function rollover() {
    if(data.mode!==2 || activeDay===dateID())return false;
    // Finish the gesture on yesterday's field without planting it on today's.
    sync();
    newDate();
    setLevel(2,dailyIndex());
    if(state.seed && !recovery && !state.path){
      callout={key:'today',type:'good'};
      notice();
    }
    return true;
  }
  function enter(path,action=null,guidance=null,replaying=false) {
    sync();
    const before=stamps();
    if(state.path.length>path.length && state.path.startsWith(path)) {
      if(!future)future=state.path;
    } else if(!replaying || path===future)future='';
    if(future)data.future[code]=future;
    else delete data.future[code];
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
    if(rollover())return;
    if(sheet.open || !state.seed || plot<0 || plot>3) return;
    const move=state.moves[plot], action={move,plot,from:state};
    if(move.blocked) {
      callout={blocked:move,type:'bad'}; accent=plot; render(action);
    } else enter(state.path+(plot+1),action);
  }
  function undo() {
    if(!rollover() && state.path)enter(state.path.slice(0,-1),null,recovery);
  }
  function redo() {
    if(!rollover() && future)enter(future.slice(0,state.path.length+1),null,null,true);
  }
  function restart() {
    if(!rollover() && state.path)enter('');
  }
  function recommend(route){
    accent=route.plot;
    callout={key:route.best===goal?'advice':'safe',type:'good',vars:{n:accent+1}};
  }
  function hint() {
    if(rollover() || !state.seed)return;
    sync();
    if(recovery){enter(recovery.prefix,null,recovery);return;}
    const plan=Sprout.branch(level,state,goal);
    if(plan.rewind){
      recovery={...plan,stars:true};accent=-1;
      data.paths[code]=state.path;data.guides[code]='stars';save();
    }
    else recommend(plan);
    render();
  }
  function advance() {
    if(rollover() || state.seed)return;
    sync();
    let {mode,id}=data;
    if(mode===0 && id+1===rows) setLevel(1,0);
    else if(mode===1 && id+1===pairCount) setLevel(2,dailyIndex());
    else if(mode===3 && id+1===sizes[3])open('choose');
    else if(mode===2) {
      delete data.paths[code];delete data.guides[code];delete data.future[code];
      setLevel(mode,id+1);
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
    } else if(data.mode===3)note={key:'rotateTip'};
    else if(data.mode===0 && data.id===0 && state.path==='2') note={key:'again'};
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
    $('redo').disabled=!future;
    $('reset').disabled=!state.path;
    $('hint').hidden=result;
    $('hint').classList.toggle('rescue',!!recovery);
    $('hint').querySelector('use').setAttribute('href',recovery?'#branch':'#bulb');
    $('hint').lastElementChild.textContent=recovery?t('backSteps',{n:recovery.rewind}):t('hint');
    $('next').hidden=!result;
    const nextKey=mode===3&&id+1===sizes[3]?'choose':'next';
    $('next').firstElementChild.dataset.i18n=nextKey;
    $('next').firstElementChild.textContent=t(nextKey);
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
    if(result && targets.includes(document.activeElement) && document.activeElement.matches(':focus-visible'))
      $('next').focus({preventScroll:true});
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
  const fieldSize=(m,i)=>fixedField(m,i).seeds.length;
  function refreshDailyEntry() {
    const start=content.querySelector('button.primary');
    if(!start || dialog!=='choose' || modeTab!==2)return;
    content.querySelector('h3').textContent=new Date().toLocaleDateString(BooplandI18n.language,{year:'numeric',month:'long',day:'numeric'});
    content.querySelector('p').textContent=t('calendar',{n:dateID()===data.day?data.round:0});
    start.textContent=fieldLabel(2,dailyIndex());
  }
  window.BooplandDay?.onChange(refreshDailyEntry);
  function grid() {
    labels();
    const selected=data.mode===modeTab;
    if(modeTab===2) {
      append('h3');
      append('p');
      const start=append('button',null,'primary');
      refreshDailyEntry();
      start.onclick=()=>{sheet.close(); sync(); setLevel(2,dailyIndex());};
    } else {
      append('p',t(modeTab===0?'fieldNote':modeTab===3?'rotateTip':'twinNote'));
      const group=append('div',null,'level-grid'+(modeTab===1?' twins':''));
      const len=sizes[modeTab];
      for(let i=0;i<len;i++) {
        if(modeTab===0 && i%12===0) append('h3',t('chapters').split('|')[i/12],'',group);
        const label=modeTab!==1?i+1:(Math.floor(i/2)+1)+(i%2?'B':'A');
        const button=append('button',label,'',group);
        const rating=data.records[modeTab+'-'+i]||0, resume=data.paths[modeTab+'-'+i];
        button.setAttribute('aria-current',String(selected&&data.id===i));
        const started=resume && (!rating || resume.length<fieldSize(modeTab,i));
        button.setAttribute('aria-label',fieldLabel(modeTab,i)+' · '+rating+' / 3 ★'+(started?' · '+t('resumePlot'):''));
        const stars=append('canvas',null,'',button);
        stars.width=168; stars.height=56;
        FieldArt.stars(stars,rating);
        if(started) button.classList.add('started');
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
    for(const key of ['chain','limit','rotateTip','scoring','keys']) append('p',t(key),key==='keys'?'foot':'');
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
    sync();rollover();
    if(name==='journal'){
      freshInBook=data.recent; data.recent=[]; data.unseen=false;
      $('journal').classList.remove('fresh'); $('journal').setAttribute('aria-label',t('journal'));save(false);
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
  $('reset').onclick=restart;
  $('redo').onclick=redo;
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
    if(!e.isPrimary || e.button!==0 || sheet.open || dragging || rollover() || result)return;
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
  function focusEntry(el) {
    if(!el)return;
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'nearest'});
  }
  function navigate(e) {
    const button=e.target.closest?.('button');
    if(!button || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const tabs=Array.from(content.querySelectorAll('.tabs button'));
    const grid=content.querySelector('.level-grid');
    const entries=grid ? Array.from(grid.querySelectorAll('button')) : [];
    const i=entries.indexOf(button), tab=tabs.indexOf(button);
    if(i<0 && tab<0)return;
    e.preventDefault();
    const {key}=e;
    if(tab>=0) {
      if(key==='ArrowDown') {
        focusEntry(grid?.querySelector('[aria-current=true]') || entries[0] || content.querySelector('.primary'));
      } else if(key!=='ArrowUp') {
        const j=key==='Home'?0:key==='End'?tabs.length-1:(tab+(key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length;
        tabs[j].click();
      }
      return;
    }
    const cols=getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length;
    if(key==='ArrowUp' && i<cols) return focusEntry(tabs[modeTab]);
    const next=key==='Home'?0:key==='End'?entries.length-1:
      i+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols})[key];
    focusEntry(entries[next]);
  }
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented || e.altKey || e.isComposing || e.keyCode===229)return;
    if(e.target.closest?.('input,select,textarea,[contenteditable]'))return;
    const modified=e.ctrlKey||e.metaKey;
    const k=modified && /^[\u0400-\u04ff]$/.test(e.key) && /^Key[ZY]$/.test(e.code)
      ? e.code[3].toLowerCase() : e.key.toLowerCase();
    if(modified && k!=='z' && k!=='y')return;
    if(e.repeat && !k.startsWith('arrow')){
      if(['enter',' ','z','y','h','r'].includes(k))e.preventDefault();
      return;
    }
    if(sheet.open){if(!modified)navigate(e);return;}
    if(dragging && k!=='escape'){
      if(['enter',' '].includes(k))e.preventDefault();
      return;
    }
    if(k==='escape'){releasePreview();board.point(-1);}
    else if(/^[1234]$/.test(k)) plant(Number(k)-1);
    else if(k==='y'||(k==='z'&&e.shiftKey)) redo();
    else if(k==='z') undo();
    else if(k==='h') hint();
    else if(k==='r') restart();
    else if(k==='arrowleft'||k==='arrowright'){
      if(!state.seed)return;
      const i=targets.indexOf(document.activeElement);
      targets[i<0?0:(i+(k==='arrowright'?1:3))%4].focus({preventScroll:true});
    } else return;
    e.preventDefault();
  });
  window.addEventListener('boopland:languagechange',()=>{
    const preview=!dragging && held>=0 && targets[held]===document.activeElement ? held : -1;
    render();
    if(preview>=0 && !result && !sheet.open)showPreview(preview,true);
    refreshSheet();
  });
  function refreshSheet() {
    if(!sheet.open)return;
    const buttons=[...content.querySelectorAll('button')];
    const index=buttons.indexOf(document.activeElement);
    const top=sheet.scrollTop;
    fillSheet();
    sheet.scrollTop=top;
    if(index>=0)focusEntry(content.querySelectorAll('button')[index]);
  }
  if(!window.BooplandFeed)window.addEventListener('storage',event=>{
    if(event.key!==key || !sheet.open || event.newValue===seen)return;
    sync();
    if(dialog==='choose' && modeTab===2)refreshDailyEntry();
    else if(dialog!=='help')refreshSheet();
  });
  window.addEventListener('blur',()=>{releasePreview();board.point(-1);});
  window.addEventListener('pagehide',releasePreview);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){releasePreview();board.stop();}
    else {
      sync();
      rollover();
      if(sheet.open && dialog==='choose' && modeTab===2)refreshDailyEntry();
    }
  });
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
