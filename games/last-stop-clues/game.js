(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({scores:{stamps:'max'}, levels:['notes']});
  const $ = id => document.getElementById(id);
  const {icon,palette,ride,draw,point} = LastSketch;
  const {graph,choices,solve,hint,starts} = LastRoutes;
  const t = (key,values) => BooplandI18n.t('last-stop-clues.'+key,values);
  const n2 = i => String(i).padStart(2,'0');
  const end = p => p[p.length-1];
  const total = LastCases.length;
  const deck = () => book.index>=total?total:0;
  const letter = () => deck()?'B':'A';
  const serial = () => n2(book.index%total+1)+(deck()?'B':'');
  const saveKey = 'boopland-last-stop-clues-v1';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const valid = n => Number.isInteger(n) && n>=0 && n<total*2;
  let book = {index:0, stamps:{}, notes:{}}, canSave = true;
  try {
    const data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(saveKey));
    if (data) {
      if(valid(data.index))book.index=data.index;
      for(let i=0;i<total*2;i++){
        if ([1,2].includes(data.stamps?.[i])) book.stamps[i]=data.stamps[i];
        if (data.notes?.[i] && typeof data.notes[i]==='object') book.notes[i]=data.notes[i];
      }
    }
  } catch { /* Keep a usable blank journal. */ }
  let map, result, state, solved, assisted, steps, duo, history=[], row=0, turn=0;
  let message, timer, panel, replaying=false, suggestion=0, sightings;
  const modeIds=['pick','trace','mark'];
  const name = who => t(who?'bunny':'fox');
  const initial = () => ({mode:'pick',who:0,paths:map.trips.map(trip=>[trip.start]),marks:[],guess:0});
  const isStation = v => Number.isInteger(v)&&v>=1&&v<map.adj.length;
  function restore(s) {
    if (!s || !modeIds.includes(s.mode)|| !Number.isInteger(s.who) || !map.trips[s.who] ||
        !Array.isArray(s.paths) || s.paths.length!==map.trips.length ||
        !Array.isArray(s.marks) || !s.marks.every(isStation) || !(s.guess===0 || isStation(s.guess))) return;
    if (s.paths.some((p,i)=>{
      const trip=map.trips[i];
      return !Array.isArray(p)||p[0]!==trip.start||p.length>steps+1||
        p.some((v,j)=>j>0&&!choices(map,trip,p.slice(0,j)).includes(v));
    })) return;
    return {mode:s.mode,who:s.who,paths:s.paths,marks:[...new Set(s.marks)],guess:s.guess};
  }
  function save() {
    book.notes[book.index]={state,solved,assisted,history:history.slice(-24),row,sightings};
    try {
      (window.BooplandFeed?.storage ?? localProgress).setItem(saveKey,JSON.stringify(book));
      canSave=true;
    } catch {canSave=false;}
  }
  function load(index,fresh=false) {
    stop();
    book.index=index;
    const spec=LastCases[index%total];
    map=graph(deck()?[...spec.slice(0,3),...LastTransfers[index%total]]:spec);
    result=solve(map);
    duo=map.trips.length>1;
    steps=map.trips[0].code.length;
    const note=book.notes[index];
    state=(!fresh&&restore(note?.state))||initial();
    // A found destination remains pencilled in when the player rewinds the path.
    sightings=map.trips.map((_,i)=>{
      const saved=note?.sightings?.[i];
      return fresh||!Array.isArray(saved)?[]:[...new Set(saved.filter(v=>result.ends[i].has(v)))];
    });
    history=!fresh&&Array.isArray(note?.history)?note.history.slice(-24).map(restore).filter(Boolean):[];
    solved=!!(!fresh&&note?.solved&&book.stamps[index]);
    assisted=!!(note?.assisted&&(!fresh||!note.solved));
    row=solved&&Number.isInteger(note.row)&&result.routes[note.row]?note.row:0;
    turn=steps;
    message=null;
    suggestion=0;
    $('desk').classList.toggle('duo',duo);
    $('partner').hidden=!duo;
    $('stations').replaceChildren();
    for(let i=1;i<map.adj.length;i++) {
      const btn=document.createElement('button');
      btn.className='station';
      btn.dataset.v=i;
      btn.innerHTML='<span>'+i+'</span>';
      btn.addEventListener('click',()=>station(i));
      $('stations').append(btn);
    }
    render();save();
  }
  function remember() {
    history.push(JSON.parse(JSON.stringify(state)));
    if(history.length>64)history.shift();
  }
  function say(key,params={},kind='') {
    message={key,params,kind};
  }
  function act(fn) {
    return () => {
      message=null;suggestion=0;
      fn();render();save();
    };
  }
  function pathFor(who) {return state.paths[who];}
  function station(v) {
    if(solved)return;
    const who=state.who, trip=map.trips[who], path=pathFor(who);
    const u=end(path), step=path.length-1;
    // A highlighted fork in a dead-end hint rewinds to that exact visit,
    // even when the route has passed through this station more than once.
    if(v===suggestion && message?.kind==='warn' && Number.isInteger(message.params.cut)) {
      selectTrip(who,message.params.cut);
      return;
    }
    message=null;suggestion=0;
    if(state.mode==='pick') {
      remember();
      state.guess=state.guess===v?0:v;
    } else if(state.mode==='mark') {
      remember();
      if(state.marks.includes(v))state.marks=state.marks.filter(m=>m!==v);
      else state.marks.push(v);
      if(state.guess===v)state.guess=0;
    } else if(step===steps) {
      say('full',{v:u},'warn');
    } else if(choices(map,trip,path).includes(v)){
      remember();path.push(v);state.guess=0;
      if(step+1===steps) {
        state.guess=v;
        if(duo&&!sightings[who].includes(v))sightings[who].push(v);
        if(duo && pathFor(1-who).length===steps+1 && end(pathFor(1-who))!==v){
          say('split',{},'warn');
          state.guess=0;
        } else if(duo&&pathFor(1-who).length<steps+1) say('otherTrail',{v});
      } else if(!choices(map,trip,path).length) {
        deadEnd(path,trip);
      }
    } else if(v===path[step-1])say('backtrack',{v:u},'warn');
    else if(trip.fast>=0&&trip.fast+1===step)say('straight',{v:u},'warn');
    else say('need',{v:u,k:trip.code[step]},'warn');
    render();save();
  }
  function deadEnd(p,trip) {
    const v=end(p), step=p.length-1;
    if(trip.fast>=0&&step===trip.fast+1)say('bend',{v},'warn');
    else if(map.adj[v].some(e=>e.k===trip.code[step]))say('onlyBack',{v},'warn');
    else say('stuck',{v,k:trip.code[step]},'warn');
  }
  function selectTrip(who,cut) {
    if(solved)return;
    message=null;suggestion=0;
    if(cut!==undefined&&cut<pathFor(who).length-1) {
      remember();
      state.paths[who]=pathFor(who).slice(0,cut+1);
    }
    state.mode='trace';state.who=who;
    state.guess=pathFor(who).length>steps?end(pathFor(who)):0;
    render();save();
  }
  modeIds.forEach(id=>$(id).onclick=act(()=>{
    state.mode=id;
    if(id==='trace')state.guess=pathFor(state.who).length>steps?end(pathFor(state.who)):0;
    if(id==='mark')state.guess=0;
  }));
  $('undo').onclick=act(()=>{if(history.length)state=history.pop();});
  $('hint').onclick=act(()=>{
    assisted=true;
    state.mode='trace';state.guess=0;
    if(duo && pathFor(state.who).length>steps && end(pathFor(state.who))===result.end) state.who=1-state.who;
    const who=state.who, path=pathFor(who);
    const tip=hint(map,result,who,path);
    if(tip.done) {
      state.guess=end(path);
      say('ready',{v:state.guess},'good');
    } else if(tip.at!==undefined) {
      const why=tip.miss?'miss':'cut';
      say(why,{v:path[tip.at-1],u:path[tip.at],cut:tip.at-1},'warn');
      suggestion=path[tip.at-1];
    } else {
      const k=map.trips[who].code[path.length-1];
      suggestion=tip.next;
      const misses=duo&&tip.alternative&&result.logs[who].full.some(p=>starts(p,path.concat(tip.alternative)));
      say(misses?'forkMiss':tip.alternative?'fork':tip.options.length>1?'branch':'only',
        {v:end(path),u:tip.next,x:tip.alternative,k},'good');
    }
  });
  function reject(v) {
    assisted=true;
    const fail=result.ends.findIndex(set=>!set.has(v));
    const trip=map.trips[fail],log=result.logs[fail];
    let early=0;
    for(const p of [...log.cuts,...log.full]) {
      early=Math.max(early,p.lastIndexOf(v));
    }
    const k=end(trip.code);
    if(duo&&result.ends[1-fail].has(v))say('apart',{v,who:fail},'warn');
    else if(!map.adj[v].some(e=>e.k===k))say('wrongLine',{v,k},'warn');
    else if(early>0)say('tooSoon',{v,n:early,m:steps},'warn');
    else {
      const from=[...new Set(map.adj[v].filter(e=>e.k===k).map(e=>e.to))];
      const before=log.full.concat(log.cuts).some(path=>from.includes(path[steps-1]));
      say(before?'noLast':'noWay',{v,n:steps-1,who:fail,s:from.join('/')},'warn');
    }
  }
  $('check').onclick=()=>{
    if(!state.guess||solved)return;
    message=null;suggestion=0;
    if(state.guess!==result.end) {
      reject(state.guess);
      render();save();return;
    }
    solved=true;
    book.stamps[book.index]=Math.max(book.stamps[book.index]||0,assisted?1:2);
    row=Math.max(0,result.routes.findIndex(pair=>pair.every((p,i)=>starts(p,pathFor(i)))));
    save();
    startReplay();
  };
  function stop() {
    clearTimeout(timer); replaying=false;
  }
  function tick() {
    turn++;
    if(turn>=steps)stop();
    else timer=setTimeout(tick,700);
    render();
  }
  function startReplay(explicit=false){
    stop();
    if(motion.matches&&!explicit)turn=steps;
    else {
      turn=0;replaying=true;
      timer=setTimeout(tick,480);
    }
    render();
  }
  $('replay').onclick=()=>{
    if(replaying)stop();
    else if(turn===steps){startReplay(true);return;}
    else {replaying=true;timer=setTimeout(tick,200);}
    render();
  };
  $('other').onclick=()=>{
    row=(row+1)%result.routes.length;save();startReplay();
  };
  function swap() {
    if(popup.open)closePanel();
    load(book.index%total+(deck()?0:total));
  }
  $('swap').onclick=swap;
  $('reset').onclick=()=>load(book.index,true);
  function unsolved() {
    return LastCases.map((_,i)=>i+deck()).filter(i=>!book.stamps[i]);
  }
  $('next').onclick=()=>{
    const left=unsolved();
    if(!left.length)openPanel('complete');
    else load(left.find(i=>i>book.index)??left[0]);
  };
  const fmt = (key,params={})=>t(key,{...params,k:t(params.k||'b'),who:name(params.who||0)});
  const routeText = p => p.join(' → ');
  function status() {
    const el=$('status'), trip=map.trips[state.who], path=pathFor(state.who), n=path.length-1;
    let text,kind='';
    if(solved) {
      kind='good';
      text=t(assisted?'found':'perfect',{v:result.end});
      if(!unsolved().length)text=t('found',{v:result.end})+' '+t('all');
    } else if(message) {
      text=fmt(message.key,message.params);kind=message.kind;
    } else if(state.mode==='mark') text=t('note');
    else if(state.mode==='trace'&&n<steps) {
      text=fmt(n===trip.fast+1&&trip.fast>=0?'fastStep':'step',{who:state.who,v:end(path),k:trip.code[n],n:n+1,m:steps});
    } else if(state.guess) text=t('chosen',{v:state.guess});
    else if(duo) text=t(map.trips.some(tr=>tr.fast>=0)?'duoFast':'duo');
    else if(trip.fast>=0)text=t('fast');
    else if(trip.code.includes('w'))text=t('walk');
    else if(book.index===7||book.index===10)text=t('loop');
    else text=t('intro');
    el.className=kind;
    if(el.textContent!==text)el.textContent=text;
  }
  function tickets(paths) {
    const box=$('tickets');
    box.replaceChildren();
    map.trips.forEach(({start,code,fast},i)=>{
      const path=paths[i];
      const line=document.createElement('div');
      line.className='ticketLine'+(i?' blue':'')+(!solved&&state.mode==='trace'&&state.who===i?' active':'');
      line.style.setProperty('--len',steps);
      const stub=document.createElement('button');
      stub.className='stub';
      stub.disabled=solved;
      stub.innerHTML='<img alt="" src="'+(i?'bunny':'fox')+'.webp"><b>'+start+'</b>';
      stub.setAttribute('aria-label',t('start',{who:name(i),v:start}));
      stub.onclick=()=>selectTrip(i);
      line.append(stub);
      [...code].forEach((k,j)=>{
        const button=document.createElement('button');
        const spent=j<path.length-1, first=fast===j, second=fast!==-1&&j===fast+1;
        button.style.cssText='--ink:'+palette[k][3]+';--wash:'+palette[k][2];
        button.className='ticket'+(first?' fastA':second?' fastB':'')+(spent?' used':'')+
          (!spent&&j===path.length-1&&i===state.who&&state.mode==='trace'&&!solved?' now':'');
        const label=(first||second?t('express')+' · ':'')+(j+1)+' · '+t(k)+(spent?' → '+path[j+1]:'');
        button.title=label;
        button.setAttribute('aria-label',label);
        button.innerHTML=ride(k)+(spent?'<b>'+path[j+1]+'</b>':'')+(first?'<i>»</i>':'');
        button.disabled=solved;
        button.onclick=()=>selectTrip(i,j);
        line.append(button);
      });
      box.append(line);
    });
  }
  function stationLayer(paths) {
    const {width,height}=draw(map,paths,solved);
    $('map').style.setProperty('--ratio',width/height);
    $('map').style.setProperty('--unit',100/width+'cqw');
    const tokens=document.querySelectorAll('.token');
    function position(el,v) {
      const [x,y]=point(map,v);
      el.style.left=(100*x/width)+'%';
      el.style.top=(100*y/height)+'%';
    }
    tokens.forEach((el,i)=>{
      el.hidden=!paths[i]||(!solved&&(state.mode!=='trace'||state.who!==i));
      if(!el.hidden)position(el,end(paths[i]));
    });
    for(const btn of $('stations').children) {
      const v=+btn.dataset.v;
      position(btn,v);
      const origin=map.trips.findIndex(tr=>tr.start===v);
      const tag=solved?turn===steps&&v===result.end:state.guess===v;
      const marked=!solved&&state.marks.includes(v);
      const here=paths.some((p,i)=>(solved||state.mode==='trace'&&state.who===i)&&end(p)===v);
      const seen=paths.some(p=>p.length>1&&p.includes(v));
      btn.disabled=solved;
      btn.className=['station',origin===0?'red':origin===1?'blue':'',seen?'seen':'',here?'here':'',tag?'selected':'',
        v>9?'double':'',duo&&!solved&&sightings[0].includes(v)?'dotA':'',duo&&!solved&&sightings[1].includes(v)?'dotB':'',
        marked?'marked':'',suggestion===v?'suggest':'',tag&&message?.kind==='warn'?'wrong':''].join(' ');
      btn.setAttribute('aria-label',t('stop',{v})+(origin<0?'':' · '+name(origin))+(marked?' · '+t('mark'):'')+(!solved&&duo?sightings.map((list,i)=>list.includes(v)?' · '+t('dot',{who:name(i)}):'').join(''):''));
      btn.setAttribute('aria-pressed',String(state.mode==='mark'?marked:!!tag));
    }
  }
  function render() {
    const focused=document.activeElement;
    const ticket=focused.closest?.('.ticketLine');
    const focus=ticket?[[...$('tickets').children].indexOf(ticket),[...ticket.children].indexOf(focused)]:null;
    const paths=solved?result.routes[row].map(p=>p.slice(0,turn+1)):state.paths;
    $('count').textContent=serial()+' / '+total;
    $('chapter').textContent=serial()+'  ·  '+t('ch'+Math.floor((book.index%total)/10));
    $('goal').textContent=t(solved?'resolved':duo?'together':'goal');
    $('desk').classList.toggle('solved',solved);
    tickets(paths);stationLayer(paths);status();
    $('play').hidden=$('modes').hidden=solved;
    $('end').hidden=$('review').hidden=!solved;
    if(solved){
      $('other').hidden=result.routes.length===1;
      $('other').innerHTML=icon('shuffle')+(row+1)+' / '+result.routes.length;
      $('other').setAttribute('aria-label',t('alternate'));
      $('replay').innerHTML=icon(replaying?'pause':'play')+t(replaying?'pause':turn===steps?'replay':'resume');
      $('next').innerHTML=t(unsolved().length?'next':'complete')+icon('right');
    } else {
      modeIds.forEach(id=>$(id).setAttribute('aria-pressed',String(state.mode===id)));
      $('undo').disabled=!history.length;
      $('check').disabled=!state.guess;
      $('check').textContent=t('check')+(state.guess?' · '+state.guess:'');
    }
    if(focus)$('tickets').children[focus[0]]?.children[focus[1]]?.focus({preventScroll:true});
  }

  const popup=$('popup');
  const inside=$('inside');
  function closePanel() {popup.close();panel=null;}
  function el(type,text,cls='',parent=inside) {
    const node=document.createElement(type);
    node.className=cls;node.textContent=text;parent.append(node);return node;
  }
  function storageNote() {
    if(window.BooplandFeed||!canSave)el('p',window.BooplandFeed?.saveNote??t('temporary'));
  }
  function journal() {
    const count=total-unsolved().length;
    const stars=LastCases.filter((_,i)=>book.stamps[i+deck()]===2).length;
    const stats=el('div','','stats');
    stats.innerHTML=letter()+' '+icon('tick')+count+' / '+total+icon('paw')+stars+' / '+total;
    el('p',t('award'));
    storageNote();
  }
  function chapters() {
    journal();
    for(let j=0;j<total/10;j++){
      el('h3',t('ch'+j));
      const grid=el('div','','grid');
      for(let k=0;k<10;k++) {
        const index=deck()+j*10+k;
        const btn=el('button',n2(index%total+1),book.index===index?'current':'',grid);
        btn.setAttribute('aria-label',letter()+' '+n2(index%total+1)+' · '+t('ch'+j));
        if(book.stamps[index])btn.insertAdjacentHTML('beforeend',icon(book.stamps[index]===2?'paw':'tick'));
        btn.onclick=()=>{closePanel();if(index!==book.index)load(index);};
      }
    }
    inside.scrollTop=Math.max(0,inside.querySelector('.current').offsetTop-inside.offsetTop-inside.clientHeight*.5);
  }
  function evidence() {
    map.trips.forEach((trip,i)=>{
      const log=result.logs[i];
      el('h3',name(i)+'  ·  '+t('possible')+'   '+[...result.ends[i]].sort((a,b)=>a-b).join(' / '));
      for(const p of result.winners[i])el('p',routeText(p),'route');
      const alt=log.full.find(p=>end(p)!==result.end);
      if(alt)el('p',routeText(alt)+'   ×  '+t('apart',{v:end(alt),who:name(1-i)}),'muted');
      const dead=log.cuts.slice().sort((a,b)=>b.length-a.length)[0];
      if(dead) {
        const v=end(dead), j=dead.length-1;
        const reason=trip.fast>=0&&j===trip.fast+1?'straight':map.adj[v].some(e=>e.k===trip.code[j])?'backtrack':'wrongLine';
        el('p',routeText(dead)+'   ×  '+fmt('deadProof',{v,n:j+1,k:trip.code[j]})+'  '+(reason==='straight'?'»':reason==='backtrack'?'↶':''),'muted');
      }
    });
    el('h3',t('solution',{n:result.routes.length,v:result.end}));
  }
  function openPanel(type) {
    stop();render();panel=type;
    if(!popup.open)popup.showModal();
    $('popTitle').textContent=t(type)+(type==='list'||type==='complete'?' · '+letter():'');
    inside.replaceChildren();inside.scrollTop=0;
    $('go').textContent=t(type==='list'||type==='complete'?'random':'resume');
    $('go').onclick=()=>{
      closePanel();
      if(type==='list'||type==='complete'){
        let pool=unsolved().filter(i=>i!==book.index);
        if(!pool.length)pool=LastCases.map((_,i)=>i+deck()).filter(i=>i!==book.index);
        const index=pool[Math.floor(Math.random()*pool.length)];
        load(index,!!book.notes[index]?.solved);
      }
    };
    if(type==='list')chapters();
    if(type==='complete'||type==='pause') {
      journal();
      if(type==='complete')el('p',t('all'));
      const exchange=el('button',t('exchange')+' · '+(deck()?'A':'B'),'wide');
      exchange.onclick=swap;
      const restart=el('button',t('reset'),'wide');
      restart.onclick=()=>{closePanel();load(book.index,true);};
      const browse=el('button',t('list'),'wide');
      browse.onclick=()=>openPanel('list');
    }
    if(type==='help') {
      const symbols=el('div','','legend');
      for(const k of 'bstw')el('span',t(k),'',symbols).insertAdjacentHTML('afterbegin',ride(k));
      for(const key of ['rules','trial','note','fast','duoHelp','dots','exchangeHelp','award']) {
        el('p',t(key));
        if(key==='trial') {
          if(window.BooplandFeed||!canSave)storageNote();
          else el('p',t('autosave'));
        }
      }
    }
    if(type==='proof')evidence();
    $('close').focus({preventScroll:true});
  }
  for(const key of ['list','help','pause'])$(key).onclick=()=>openPanel(key);
  $('explain').onclick=()=>openPanel('proof');
  $('close').onclick=closePanel;
  popup.addEventListener('cancel',()=>{panel=null;});
  document.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(popup.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();openPanel('pause');return;}
    if(!solved&&e.key==='Backspace'){e.preventDefault();if(!e.repeat)$('undo').click();}
    if(!solved&&e.target.matches('.station')&&e.key.startsWith('Arrow')) {
      const v=+e.target.dataset.v;
      const shift={ArrowUp:-map.width,ArrowDown:map.width,ArrowLeft:-1,ArrowRight:1}[e.key];
      if(!(shift===1&&v%map.width===0 || shift===-1&&v%map.width===1)) {
        $('stations').children[v-1+shift]?.focus();
      }
      e.preventDefault();
    }
  });
  window.addEventListener('boopland:languagechange',()=>{
    render();if(panel)openPanel(panel);
    for(const el of document.querySelectorAll('[data-i18n-label]'))el.title=el.getAttribute('aria-label');
  });
  function suspend() {
    if(replaying){stop();render();}
    save();
  }
  window.addEventListener('pagehide',suspend);
  document.addEventListener('freeze',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  load(window.BooplandFeed?.pick(total)??book.index);
  for(const el of document.querySelectorAll('[data-i18n-label]'))el.title=el.getAttribute('aria-label');
})();
