(() => {
  'use strict';
  const R=PaperReversi, B=ReversiBook, {coord}=B;
  const $=id=>document.getElementById(id);
  const t=(key,v)=>BooplandI18n.t('paper-reversi.'+key,v);
  const color=p=>t(p===1?'dark':'light');
  const signed=n=>n>0?'+'+n:String(n);
  const key='paper-reversi:v1';
  const modes=['solo','local','lesson','tour','few'];
  const sheet=$('sheet'), guide=$('guide'), board=$('board');
  let data, opt, line, states, review, preview, report, scan, modal, notice;
  let cursor=19, timer, job=0, worker, temporary=false;
  function read(){
    try { return B.restore(JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key))); }
    catch { return B.restore(); }
  }
  function save(){
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(data)); temporary=false; }
    catch { temporary=true; }
    $('unsaved').hidden=!temporary;
  }
  const cells=Array.from({length:64},(_,i)=>{
    const el=document.createElement('button');
    el.className='square';
    el.dataset.square=i;
    const stone=document.createElement('span');
    stone.className='stone';
    stone.setAttribute('aria-hidden','true');
    el.append(stone);
    board.append(el);
    return el;
  });

  // A single reusable worker also works from file URLs. No fetch/importScripts.
  // In restricted contexts keep the same deterministic search on the main thread.
  function cancel(){
    clearTimeout(timer);
    job++;
    if(worker?.busy){ worker.terminate(); worker=null; }
  }
  function compute(fn,args,done){
    const id=++job;
    // Worker startup can fail after postMessage. Both fallback paths must
    // make the same tie-break choice as the worker during a tour.
    const seed=fn==='chooseMove'&&data.mode==='tour';
    const fallback=()=>setTimeout(()=>{
      if(id===job) done(R[fn](...(seed?[...args,()=>0]:args)));
    },0);
    try{
      if(!worker){
        const url=URL.createObjectURL(new Blob([
          createReversi.toString(),
          '\nconst R=createReversi();onmessage=e=>{const {fn,args,seed}=e.data;if(seed)args.push(()=>0);postMessage(R[fn](...args))}'
        ],{type:'text/javascript'}));
        try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
      }
      worker.busy=true;
      worker.onmessage=e=>{
        if(id!==job) return;
        worker.busy=false;
        done(e.data);
      };
      worker.onerror=e=>{
        e.preventDefault();
        if(id!==job) return;
        worker.terminate(); worker=null; fallback();
      };
      worker.postMessage({fn,args,seed});
    }catch{
      fallback();
    }
  }
  const versus=()=>data.mode==='solo'||data.mode==='few';
  const settings=()=>data.mode==='few'?data.few:data;
  const levelName=level=>t(data.mode==='few'&&level==='greedy'?'fewGreedy':level);
  const balance=value=>signed(opt.key==='few'?-value:value);
  const current=()=>review?review.states[review.at]:states.at(-1);
  const outcome=()=>B.finished(opt,states);
  const cpu=()=>!review&&outcome()===null&&opt.side&&current().turn!==opt.side;
  const open=()=>sheet.open||guide.open||document.hidden;
  const active=()=>review?!!current().turn:outcome()===null&&!cpu();
  const lastIndex=()=>review?review.at:line.length;
  const shownLine=()=>review?review.line:line;

  function schedule(){
    cancel();
    if(open()) return;
    if(cpu()){
      timer=setTimeout(()=>compute('chooseMove',[current(),opt.level],commit),current().passed?970:480);
    }else if(preview?.loading){
      compute('analyze',[current()],list=>{
        preview={list,pick:list[0]};
        paint();
      });
    }else if(scan==='busy'){
      compute('mistakes',[states,line,opt.side],notes=>{
        scan=notes; paint();
        showMistakes();
      });
    }
  }

  function resetView(){
    review=preview=report=scan=notice=null;
  }
  function load(){
    resetView();
    opt=B.options(data);
    line=data.lines[opt.key]??=[];
    states=B.replay(opt.start,line);
    cursor=current().moves[0]?.square??0;
    save(); paint(); schedule();
  }
  function restart(){
    data.lines[opt.key]=[];
    delete data.assisted[opt.key];
    load();
  }
  function commit(square){
    const s=current(), m=s.moves.find(v=>v.square===square);
    if(!m || open()) return;
    const next=R.play(s,square);
    preview=notice=report=null;
    if(review){
      review.base=Math.min(review.base??review.at,review.at);
      review.line.splice(review.at,Infinity,square);
      review.states.splice(++review.at,Infinity,next);
    }else{
      scan=null;
      line.push(square);
      states.push(next);
      if(outcome()){
        const prev=data.awards[opt.key]??0;
        if(data.mode==='lesson') data.awards[opt.key]=Math.max(prev,data.assisted[opt.key]?1:2);
        if(data.mode==='tour') data.awards[opt.key]=Math.max(prev,R.margin(next.board,opt.side));
      }
      save();
    }
    paint(m); schedule();
  }
  function undoPoint(){
    for(let i=line.length-1;i>=0;i--) if(!opt.side||states[i].turn===opt.side) return i;
    return -1;
  }
  function undo(){
    const i=undoPoint();
    if(i<0) return;
    line.length=i;
    data.assisted[opt.key]=true;
    load();
  }
  function rewind(at){
    report=notice=preview=null;
    review={line:line.slice(),states:states.slice(),at,base:null};
    paint(); schedule();
  }
  function jump(at){
    if(!review || at<0 || at>=review.states.length) return;
    preview=report=notice=null;
    const m=at===review.at+1?current().moves.find(m=>m.square===review.line[review.at]):null;
    review.at=at;
    paint(m); schedule();
  }
  function assist(){
    if(!review && data.mode==='lesson') { data.assisted[opt.key]=true; save(); }
    notice=report=null;
    if(!review&&opt.goal){
      const list=current().moves.map(m=>R.inspect(current(),m.square));
      preview={pick:list.find(opt.goal),list};
    }else preview={loading:true};
    paint(); schedule();
  }
  function attempt(i){
    if(open()||!active()||preview?.loading) return;
    if(!current().moves.some(m=>m.square===i)){
      notice=current().board[i]?'occupied':'illegal';
      paint();
      cells[i].animate?.([{opacity:.32},{opacity:1}],{duration:180});
      return;
    }
    notice=null;
    if(preview&&preview.pick.square!==i){
      preview.pick=preview.list.find(m=>m.square===i);
      paint();
    }else commit(i);
  }
  function explain(m){
    const parts=[coord(m.square),t('flip',{n:m.flips.length,r:m.rays})];
    if(m.corner) parts.push(t('stable'));
    if(m.gift!=null) parts.push(t('gift',{p:coord(m.gift)}));
    if(!m.end) parts.push(m.pass?t('again'):t('replies',{n:m.replies}));
    if(m.exact) parts.push(t('exact',{n:balance(m.value)}));
    return parts.join(' · ');
  }
  function compare({actual:a,best:b}){
    if(a.exact) return t('diff',{a:coord(a.square),b:coord(b.square),x:balance(a.value),y:balance(b.value)});
    if(opt.key==='few') return t('alternative',{a:coord(a.square),b:coord(b.square)});
    if(a.gift!=null && b.gift==null) return t('risk',{a:coord(a.square),b:coord(b.square),p:coord(a.gift)});
    if(b.corner&&!a.corner) return t('secure',{a:coord(a.square),b:coord(b.square)});
    if(a.replies>b.replies) return t('restrict',{a:coord(a.square),b:coord(b.square),x:a.replies,y:b.replies});
    return t('alternative',{a:coord(a.square),b:coord(b.square)});
  }
  function message(s,result){
    const lesson=data.mode==='lesson', tour=data.mode==='tour';
    const ended=!review&&result!==null;
    const m=lastIndex()?R.inspect((review?.states||states)[lastIndex()-1],shownLine()[lastIndex()-1]):null;
    let title,detail,tip;
    if(!s.turn){
      const margin=R.margin(s.board,1);
      title=!margin?t('draw'):t('victory',{c:color(Math.sign(margin)*(s.few?-1:1))});
      detail=t('ending',{n:R.empties(s.board)});
    }else{
      title=t(cpu()?'thinkingFor':'turn',{c:color(s.turn)});
      detail=s.passed?t('skip',{c:color(s.passed)}):t('options',{n:s.moves.length});
    }
    tip=!s.turn?t('replayTip'):s.passed?t('again'):m?explain(m):t('first');
    if(!review){
      if(!ended && (lesson||tour)) tip=t('task_'+opt.name);
      if(ended&&lesson){
        title=t(result?'solved':'retry');
        detail=opt.goal?(s.passed?t('skip',{c:color(s.passed)}):t(opt.name)):t('margin',{n:signed(R.margin(s.board,opt.side)),c:color(opt.side)});
        tip=opt.goal?explain(m)+' · '+t(result?'why_'+opt.name:'task_'+opt.name):t(result?'why_'+opt.name:'replayTip');
      }else if(ended&&tour){
        tip=result?t(data.stage===3?'champion':'advance'):t('replayTip');
      }else if(ended && opt.side && result) title=t('win');
      if(!ended&&!cpu()&&!lesson&&!tour&&s.moves.some(m=>[0,7,56,63].includes(m.square))) tip=t('take');
    }else{
      if(report) tip=compare(report);
      else if(scan==='busy') tip=t('scanning');
      else if(review.base!=null) tip=t('branch',{n:review.base})+(s.passed?' · '+t('skip',{c:color(s.passed)}):'');
      else tip=t('sandbox');
      if(!report&&review.base==null&&review.at<line.length) detail+= ' · → '+coord(line[review.at]);
    }
    if(s.few&&!review&&s.turn) tip=t('fewGoal');
    if(preview){
      if(preview.loading) tip=t('scanning');
      else {
        const m=preview.pick;
        detail=t('pick');
        tip=explain(m);
        if(m.value!=null) {
          const best=preview.list[0];
          title=t(m.exact?'optimal':'suggest',{p:coord(best.square)});
        }
      }
    }
    if(notice) tip=t(notice);
    $('status').textContent=title;
    $('detail').textContent=detail;
    $('tip').textContent=tip;
    $('note').classList.toggle('warn',!!notice);
    document.body.dataset.mood=cpu()?'think':ended&&(result||!opt.side)?'happy':preview||report?'study':'normal';
  }


  function paint(move){
    const s=current(), result=outcome(), legal=active();
    const {black,white}=R.count(s.board);
    const last=shownLine()[lastIndex()-1];
    const player=review||!opt.side?0:opt.side;
    for(const p of [1,-1]){
      const id=p===1?'black':'white';
      $(id+'-score').textContent=p===1?black:white;
      $(id+'-owner').textContent=player?(p===player?t('you'):t('cpu')):color(p);
      $(id+'-owner').parentNode.classList.toggle('active',legal||cpu()?p===s.turn:false);
    }
    document.querySelector('.strip i').style.width=black/(black+white)*100+'%';
    $('last').textContent=last==null?'':t('lastMove',{pos:coord(last)});
    const tally=R.count([0,7,56,63].map(i=>s.board[i]));
    const showCorners=!!preview||!!report||!s.turn||(!review&&result!==null);
    $('legend').hidden=showCorners;
    $('corners').hidden=!showCorners;
    $('corners').textContent=t('corners')+'  ● '+tally.black+'  ○ '+tally.white;
    $('corners').setAttribute('aria-label',t('corners')+' '+color(1)+' '+tally.black+' '+color(-1)+' '+tally.white);
    message(s,result);
    if(legal&&!board.contains(document.activeElement)&&!s.moves.some(m=>m.square===cursor)) cursor=s.moves[0].square;
    const chosen=preview?.pick||report?.best;
    cells.forEach((el,i)=>{
      const side=s.board[i], m=legal&&s.moves.find(m=>m.square===i);
      el.classList.remove('hoverFlip'); el.tabIndex=cursor===i?0:-1;
      el.dataset.legal=String(!!m);
      el.setAttribute('aria-disabled',String(!m));
      el.setAttribute('aria-label',coord(i)+' · '+t(side===1?'black':side===-1?'white':m?'legal':'empty')+
        (m?' · '+t('flip',{n:m.flips.length,r:R.inspect(s,i).rays}):''));
      el.classList.toggle('latest',last===i);
      el.classList.toggle('selected',chosen?.square===i);
      el.classList.toggle('marked',!!chosen?.flips.includes(i));
      el.classList.toggle('danger',report?.actual.square===i||!s.few&&chosen?.gift===i);
      const disc=el.firstElementChild;
      disc.className='stone'+(side===1?' dark':side===-1?' light':'');
      if(move&&(move.square===i||move.flips.includes(i))){
        disc.style.setProperty('--delay',28*Math.max(Math.abs((i>>3)-(move.square>>3)),Math.abs((i&7)-(move.square&7)))+'ms');
        void disc.offsetWidth;
        disc.classList.add(i===move.square?'placed':'turned');
      }
    });
    if(move&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('coach').animate([{transform:'translateY(0)'},{transform:'translateY(-5px) rotate(-4deg)'},{transform:'none'}],{duration:360});
    }
    paintTools(result);
  }

  function button(parent,id,text,action,disabled=false){
    const el=document.createElement('button');
    el.textContent=text;
    el.id=id;
    el.disabled=disabled;
    el.onclick=action;
    parent.append(el);
    return el;
  }
  for(const mode of modes) button($('modes'),mode,'',()=>{
    if(data.mode===mode&&['tour','lesson'].includes(mode)) return show('list');
    data.mode=mode; load();
  });
  function paintTools(result){
    const {mode,stage,lesson}=data;
    const {level,side}=settings();
    const tools=$('tools'), focus=tools.contains(document.activeElement)?document.activeElement.id:null;
    const ended=result!==null;
    const add=(id,action,disabled=false,label=t(id))=>button(tools,id,label,action,disabled);
    $('settings').hidden=!!review||mode==='local';
    $('modes').hidden=!!review;
    $('timeline').hidden=!review;
    $('side').hidden=!versus();
    $('side').textContent=t('you')+' · '+color(side)+' ⇄';
    $('select').textContent=(versus()?t('difficulty')+' · '+levelName(level):
      mode==='local'?'':((mode==='tour'?stage:lesson)+1)+' / '+(mode==='tour'?4:12)+'   '+t(opt.name))+'  ▾';
    for(const id of modes){
      $(id).textContent=t(id);
      $(id).setAttribute('aria-pressed',String(mode===id));
    }
    tools.replaceChildren();
    if(preview){
      add('cancel',()=>{preview=notice=null;paint();schedule();});
      add('play',()=>commit(preview.pick.square),!preview.pick,preview.pick?t('play')+' '+coord(preview.pick.square):'…');
    }else if(review){
      add('exit',()=>{resetView();paint();schedule();});
      add('original',()=>rewind(review.base??review.at),review.base==null);
      add('errors',showMistakes,scan==='busy'||!line.length||!!opt.goal);
      add('hint',assist,!active());
    }else{
      add('undo',undo,undoPoint()<0||ended);
      if(ended&&result&&(mode==='lesson'||mode==='tour')){
        const final=mode==='lesson'?lesson===11:stage===3;
        add('advanceBtn',()=>{
          if(final) return show('list');
          if(mode==='lesson') data.lesson++; else data.stage++;
          load();
        },false,t(final?'list':'next'));
      }else add('hint',assist,!active());
      add('review',()=>rewind(Math.max(0,line.length-1)),!line.length);
      add('restart',()=>ended||!line.length?restart():show('restart'),false,t(ended?'againBtn':'restart'));
    }
    if(review){
      $('scrub').max=review.line.length;
      $('scrub').value=review.at;
      $('step').textContent=review.at+'/'+review.line.length;
      $('prev').disabled=!review.at;
      $('next').disabled=review.at===review.line.length;
    }
    if(focus) $(focus)?.focus({preventScroll:true});
  }

  function showMistakes(){
    if(!scan){
      scan='busy';
      paint(); schedule();
    }else if(scan!=='busy') show('errors');
  }
  function show(type){
    cancel(); modal=type;
    const content=$('content');
    content.replaceChildren();
    const option=(id,label,action,disabled=false)=>button(content,id,label,()=>{sheet.close();action();},disabled);
    const text=str=>{const el=document.createElement('p');el.textContent=str;content.append(el);};
    const {mode}=data;
    $('sheetTitle').textContent=t(type==='list'?mode:type);
    if(type==='difficulty'){
      B.levels.forEach((l,i)=>{
        const desc=mode==='few'&&l==='greedy'?'fewDesc':'desc'+i;
        option(l,(settings().level===l?'✓ ':'')+levelName(l)+' · '+t(desc),()=>{settings().level=l;load();});
      });
    }else if(type==='list'){
      const tour=mode==='tour', arr=tour?B.tour:B.lessons;
      text(t(tour?'tourRules':'lessonRules'));
      arr.forEach((entry,i)=>{
        const id=mode+i, medal=data.awards[id];
        const locked=tour&&i>0&&data.awards['tour'+(i-1)]==null;
        const award=medal==null?'':tour?'✓ '+signed(medal):medal===2?'★':'✓';
        const label=(i+1)+'   '+t(entry.name)+'  ·  '+color(entry.side)+(tour?'  ·  '+t(entry.level):'')+'  '+award;
        const item=option(id,label,()=>{if(tour)data.stage=i;else data.lesson=i;load();},locked);
        if(id===opt.key) item.className='chosen';
      });
    }else if(type==='errors'){
      text(t(scan.length?'scanInfo':'none'));
      scan.forEach((note,i)=>option('error'+i,'#'+(note.i+1)+'  '+color(states[note.i].turn)+' · '+compare(note),()=>{
        rewind(note.i); report=note; paint();
      }));
    }else if(type==='pause'){
      const image=document.createElement('img');
      image.src='pieces.svg'; image.alt=''; content.append(image);
      text(t(temporary?'unsaved':'saved'));
      option('resume',t('resume'),()=>{});
    }else{
      text(t('confirm'));
      option('confirm',t(type),()=>{if(type==='swap') settings().side*=-1;restart();});
      option('keep',t('cancel'),()=>{});
    }
    if(!sheet.open) sheet.showModal();
    sheet.scrollTop=0;
  }
  $('select').onclick=()=>show(versus()?'difficulty':'list');
  $('side').onclick=()=>{if(line.length&&outcome()===null) show('swap'); else {settings().side*=-1;restart();}};
  $('prev').onclick=()=>jump(review.at-1);
  $('next').onclick=()=>jump(review.at+1);
  $('scrub').oninput=e=>jump(Number(e.target.value));
  $('pause').onclick=()=>show('pause');
  $('help').onclick=()=>{cancel();guide.showModal();guide.scrollTop=0;};
  sheet.querySelector('.close').onclick=()=>sheet.close();
  for(const dialog of [sheet,guide]) dialog.addEventListener('close',schedule);

  board.addEventListener('click',e=>{
    const el=e.target.closest('.square');
    if(el) attempt(+el.dataset.square);
  });
  board.addEventListener('focusin',e=>{
    const el=e.target.closest('.square');
    if(!el) return;
    cells[cursor].tabIndex=-1;
    cursor=+el.dataset.square;
    el.tabIndex=0;
  });
  board.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey) return;
    const row=cursor>>3,col=cursor&7;
    const keys={ArrowLeft:cursor-(col>0),ArrowRight:cursor+(col<7),ArrowUp:cursor-8*(row>0),ArrowDown:cursor+8*(row<7),Home:8*row,End:8*row+7};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();cells[keys[e.key]].focus();}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat) attempt(cursor);}
  });
  // A hover reveals the captured run only. Touch users can compare moves via Hint.
  board.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||!active()||preview||report) return;
    const el=e.target.closest('.square');
    const move=el&&current().moves.find(m=>m.square===+el.dataset.square);
    if(move) move.flips.forEach(i=>cells[i].classList.add('hoverFlip'));
  });
  board.addEventListener('pointerout',()=>cells.forEach(el=>el.classList.remove('hoverFlip')));
  window.addEventListener('boopland:languagechange',()=>{paint();if(sheet.open)show(modal);});
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pagehide',cancel);
  window.addEventListener('pageshow',schedule);
  data=read();
  for(const src of ['ivory.webp','slate.webp','wood.webp','wash.webp']){
    const img=new Image();img.src=src;
    if(img.decode) window.BooplandLoader?.waitFor(img.decode());
  }
  load();
})();
