(() => {
  'use strict';
  if (!window.BooplandI18n || typeof Orchard==='undefined' || typeof Paint==='undefined')return;
  const $ = id => document.getElementById(id);
  const {levels, replay, status, put, hint} = Orchard;
  const t = (name,args) => BooplandI18n.t('hamster-cheeks.'+name,args);
  const txt = (name,n) => t(name,{n});
  const directions = ['L','R'];
  const sideName = dir => t(dir==='L'?'left':'right');
  const padKey = 'boopland.hamster-cheeks.v1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = $('panel');
  const face = $('hamster').getContext('2d');
  const strip = $('queue').getContext('2d');
  const badge = $('badge').getContext('2d');
  face.scale(2,2); strip.scale(2,2);

  // Store choices, never derived counters. Every restored move has to replay legally.
  const fresh = index => ({paths:[levels[index][0].start], clean:true});
  const validIndex = n => Number.isInteger(n) && n>=0 && n<levels.length;
  function validRun(run,i) {
    if (!Array.isArray(run?.paths) || !run.paths.length || run.paths.length>3 ||
        typeof run.clean!=='boolean') return false;
    return run.paths.every((path,j) => {
      const row=levels[i][j];
      const state=typeof path==='string' && replay(row,path);
      return state && (j===run.paths.length-1 ? (j===2||status(row,state)!=='clear') : status(row,state)==='clear');
    });
  }
  // A basket is independent of the level book. Keep winning paths, not just
  // scores, so each review shows the actual decisions that earned the record.
  function validBasket(b) {
    if (!Array.isArray(b?.history) || b.history.length<1 || b.history.length>5 ||
        !b.history.every(ids=>Array.isArray(ids) && ids.length===3 &&
          ids.every((id,i)=>Number.isInteger(id) && id>=0 && id<Orchard.decks[i].length)) ||
        !Array.isArray(b.records) || b.records.length!==3 ||
        !Array.isArray(b.paths) || !b.paths.length || b.paths.length>3 ||
        ![-1,0,1,2].includes(b.trial))return false;
    const rows=Orchard.challenge(b.history[0]);
    const passed=(r,path)=>typeof path==='string' && replay(r,path) && status(r,replay(r,path))==='clear';
    if (!b.records.every((path,i)=>path===null || passed(rows[i],path)))return false;
    if (b.trial>=0 && (b.paths.length!==3 || b.records.includes(null)))return false;
    return b.paths.every((path,i)=>{
      const r=rows[i];
      if (typeof path!=='string' || !replay(r,path))return false;
      if (b.trial>=0)return i===b.trial || passed(r,path);
      if (passed(r,path))return !!b.records[i] && (i<b.paths.length-1 || i===2);
      return i===b.paths.length-1;
    });
  }
  const book={rush:{i:0,path:'',wins:{}},index:0, runs:{}, awards:{}, paused:false, mix:false, basket:null};
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    scores: { awards: 'max' },
    levels: ['runs'],
    merge(next, other, before) {
      if(next.rush && other.rush){
        for(const [i,path] of Object.entries(other.rush.wins||{})){
          if(!next.rush.wins[i] && Orchard.ending(+i,path)?.result==='clear')next.rush.wins[i]=path;
        }
        if(before.rush?.i===next.rush.i && before.rush.path===next.rush.path &&
           Orchard.ending(other.rush.i,other.rush.path)){
          next.rush.i=other.rush.i;next.rush.path=other.rush.path||'';
        }
      }
      if (validBasket(other.basket) && JSON.stringify(next.basket) === JSON.stringify(before.basket))
        next.basket = other.basket;
    }
  });
  let sessionOnly=false;
  try {
    const data=JSON.parse(tabSave.getItem(padKey));
    if (validIndex(data?.index)) {
      book.index=data.index;
      if(data.rush&&Orchard.ending(data.rush.i,data.rush.path)){
        book.rush.i=data.rush.i;book.rush.path=data.rush.path||'';
        for(let i=0;i<Orchard.endingCount;i++){
          const path=data.rush.wins?.[i];
          if(Orchard.ending(i,path)?.result==='clear')book.rush.wins[i]=path;
        }
        book.rushOpen=data.rushOpen===true;
      }
      book.paused=data.paused===true;
      if(validBasket(data.basket)){
        book.basket=data.basket;
        book.mix=data.mix===true;
      }
      levels.forEach((_,i)=>{
        if (validRun(data.runs?.[i],i)) book.runs[i]=data.runs[i];
        if ([1,2].includes(data.awards?.[i])) book.awards[i]=data.awards[i];
      });
    }
  } catch { /* A malformed entry can be replaced on the next move. */ }
  book.index=window.BooplandFeed?.pick(levels.length) ?? book.index;
  function save() {
    try {tabSave.setItem(padKey,JSON.stringify(book));sessionOnly=false;}
    catch {sessionOnly=true}
  }
  let run, rows, round, row, s, outcome, anim=null, overlay='', returnPage='';
  let suggestion=null, notice='', tone='', prevFocus, padMode=false, receipt='';
  let frame=0, blinkTimer=0, blinkAt=performance.now()+2900;
  const setNotice=(text='',style='notice') => {notice=text;tone=style;receipt=''};
  const drilling=()=>book.mix && run.trial>=0;
  const high=i=>run.records[i]?replay(rows[i],run.records[i]).best:0;
  function read() {
    run=book.mix ? book.basket : (book.runs[book.index] ??= fresh(book.index));
    rows=book.mix ? Orchard.challenge(run.history[0]) : levels[book.index];
    round=drilling()?run.trial:run.paths.length-1;
    row=rows[round];
    if(drilling())row={...row,target:row.cap};
    s=replay(row,run.paths[round]);outcome=status(row,s);
    if (outcome==='clear' && !book.mix)book.awards[book.index]=Math.max(run.clean?2:1,book.awards[book.index]||0);
  }
  function switchMode() {
    finish();
    if (overlay && !['pause','clear','blocked','leftover','short','levels'].includes(overlay))return;
    if (!book.mix && !book.basket){newBasket();return}
    resetTransient();book.mix=!book.mix;read();save();showState();
  }
  function newBasket() {
    resetTransient();
    const recent=book.basket?.history || [];
    const ids=Orchard.deal(recent);
    book.mix=true;
    book.basket={history:[ids,...recent.slice(0,4)],paths:[''],records:[null,null,null],trial:-1,clean:true};
    read();save();showState();
  }
  function sameBasket(){
    resetTransient();run.trial=-1;run.paths=[''];run.clean=true;
    read();save();showState();
  }
  function reviewSet(i=-1) {
    resetTransient();
    run.paths=run.records.slice();run.trial=i;
    if (i>=0)run.paths[i]='';
    read();save();showState();
  }
  function restart(){
    if (!book.mix)go(book.index,true);
    else if (drilling())reviewSet(round);
    else sameBasket();
  }
  function viewStats() {
    let stored=0,best=0,total=0;
    rows.forEach((r,j)=>{
      total+=r.fruit.length/2;
      if(j<=round || drilling()){
        const a=replay(r,run.paths[j]);
        stored+=a.pairs;best=Math.max(best,a.best);
      }
    });
    return {stored,best,total};
  }
  function description() {
    if (suggestion) {
      const {undo,move}=suggestion;
      return undo?txt('rewind',undo):t('trySide',{side:sideName(move)});
    }
    if (notice)return notice;
    for(const dir of directions) {
      const n=put(row,s,dir)?.chain;
      if (n>=2)return t('resultHint',{side:sideName(dir),n});
    }
    if(book.mix && !s.path.length)return txt('chase',row.cap);
    if(round && !s.path.length)return txt('newSet',round+1);
    if (!book.mix && book.index===0 && !round && s.path.length===1)return t('first');
    if (row.target>1 && s.best<row.target && s.path.length<3)return t('trick');
    if (!s.path.length || !s.cups.some(Boolean))return t('intro');
    return t('push');
  }
  function queue(r,state) {
    const words=[...r.fruit].map((k,i)=>(i===state.path.length?t('now')+' ':'')+t(k));
    $('queue').setAttribute('aria-label', [t('queue'),...words].join(' · '));
    strip.clearRect(0,0,640,108);
    Paint.queue(strip,r.fruit,state.path.length);
  }
  function track(state=s,active=round) {
    const el=$('chainTrack');
    el.hidden=!book.mix;
    if (!book.mix)return;
    const parts=rows.map((r,j)=>{
      const current=j===active;
      const score=current?state.best:j<active||drilling()?replay(r,run.paths[j]).best:0;
      const cell=document.createElement('span');
      cell.className=current?'now':'';
      cell.setAttribute('aria-label',txt('round',j+1)+' · '+txt('best',score)+' / '+r.cap);
      cell.textContent=score+' / '+r.cap;
      for(let n=r.cap-1;n>=0;n--){
        const seed=document.createElement('i');
        if(n<score)seed.className='ripe';
        cell.prepend(seed);
      }
      return cell;
    });
    el.replaceChildren(...parts);
  }
  function showPairs(keys) {
    const cap=$('caption');
    cap.className='notice harvest';
    cap.textContent=keys.length>1?txt('chain',keys.length):t('paired');
    const group=document.createElement('canvas');
    group.width=keys.length*146;group.height=88;
    group.setAttribute('role','img');
    group.setAttribute('aria-label',[...keys].map(k=>t(k)+' × 2').join(' · '));
    Paint.harvest(group.getContext('2d'),keys);
    cap.append(group);
  }
  function paintUI() {
    const {stored,total}=viewStats(), front=row.fruit[s.path.length];
    $('level').textContent=book.mix?t('mode'):txt('level',book.index+1);
    $('mode').querySelector('span').textContent=t(book.mix?'normal':'mode');
    $('mode').querySelector('use').setAttribute('href',book.mix?'#i-grid':'#i-chain');
    $('mode').title=t(book.mix?'returnGame':'mix')+' · C';
    $('mode').setAttribute('aria-label',$('mode').title);
    document.body.classList.toggle('mix',book.mix);
    track();
    $('round').textContent=txt('round',round+1);
    $('total').textContent=stored+' / '+total;
    $('stash').title=txt('pairs',stored);
    $('stash').setAttribute('aria-label',txt('pairs',stored));
    const met=row.target>1 && s.best>=row.target;
    $('target').textContent=(met?'✓ ':'')+(row.target===1?t('goal'):txt('goalN',row.target));
    $('target').classList.toggle('met',met);
    $('caption').textContent=description();
    $('caption').className=suggestion?'notice':notice?tone:'';
    if(receipt && !suggestion)showPairs(receipt);
    $('undo').disabled=s.path.length<=row.start.length;
    $('retry').disabled=$('undo').disabled;
    const names=[];
    directions.forEach((dir,i)=>{
      const stack=s.cups[i], count=stack.length;
      $(dir).classList.toggle('capacity',count===4);
      $(dir).classList.toggle('suggest',suggestion?.move===dir && !suggestion.undo);
      $(dir).querySelector('b').textContent=count+'/4';
      const name=sideName(dir)+' '+count+'/4 · '+([...stack].reverse().map(k=>t(k)).join(', ')||t('empty'));
      const chain=put(row,s,dir)?.chain;
      $(dir).setAttribute('aria-label',name+(chain?' · '+txt('chain',chain):''));
      names.push(name);
    });
    if (front)names.unshift(t('now')+' · '+t(front));
    $('hamster').setAttribute('aria-label',names.join(' · '));
    queue(row,s);
  }

  function draw(view) {
    face.clearRect(0,0,640,480);Paint.hamster(face,view);
  }
  function still(blink=1) {
    // These are immediate consequences only. No look-ahead or route solving.
    const preview=directions.map(dir=>put(row,s,dir)?.chain || 0);
    draw({cups:s.cups,next:row.fruit[s.path.length],blink,preview,smile:outcome==='clear'});
  }
  function showState() {
    paintUI();still();
    if (outcome!=='play')open(outcome);
  }
  function finish() {
    if (!anim)return;
    if(anim.after.chain)receipt=anim.matched;
    anim=null;$('combo').textContent='';
    showState();
  }
  function animation(now) {
    const a=anim;
    const dt=now-a.begin;
    const drop=190, pop=260;
    if (dt>=drop+pop*a.after.chain || reduced.matches) {
      finish(); return;
    }
    if (dt<drop){
      const v=Math.min(1,Math.max(0,dt/drop));
      const f=v*v*(3-2*v);
      draw({cups:a.filled,dir:a.dir,shift:1-f,lean:a.dir*Math.sin(Math.PI*v),moving:a.fruit,fly:f});
      return;
    }
    const p=(dt-drop)/pop, j=Math.floor(p), step=p-j;
    const cups=a.filled.map(v=>v.slice(0,v.length-j));
    const chain=j+1;
    if (a.shown!==chain) {
      a.shown=chain;
      directions.forEach((d,i)=>{
        $(d).querySelector('b').textContent=cups[i].length+'/4';
        $(d).classList.toggle('capacity',cups[i].length===4);
      });
      showPairs(a.matched.slice(0,chain));
      if(book.mix)track({best:Math.max(a.best,chain)},a.index);
      $('total').textContent=(a.stats.stored+chain)+' / '+a.stats.total;
    }
    const label=chain>1?'× '+chain:'';
    if(label!==$('combo').textContent)$('combo').textContent=label;
    const slide=Math.max(0,Math.min(1,(step-.14)/.66));
    draw({cups,smile:step>.18,chew:Math.sin(step*Math.PI),paired:true,
      burst:slide*slide*(3-2*slide),settle:Math.max(0,(step-.52)/.48)});
  }
  // Logic commits on input. The next input can finish a flourish immediately.
  function move(dir) {
    finish();
    if (overlay || outcome!=='play')return;
    const after=put(row,s,dir);
    suggestion=null;
    if(!after) {
      setNotice(t('full'),'warn');paintUI();
      if (!reduced.matches)$(dir).animate?.([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:150});
      return;
    }
    const filled=s.cups.slice(), i=directions.indexOf(dir), fruit=row.fruit[s.path.length];
    filled[i]+=fruit;
    const matched=Array.from({length:after.chain},(_,j)=>filled[0].at(-j-1)).join('');
    anim={after,dir:i===0?-1:1,filled,fruit,matched,best:s.best,index:round,stats:viewStats(),begin:performance.now()};
    if (!reduced.matches) {
      $(dir).animate?.([{transform:'translateY(2px)',filter:'brightness(1.2)'},{transform:'translateY(0)',filter:'brightness(1)'}],{duration:185});
    }
    run.paths[round]=after.path;
    setNotice(after.chain>1?txt('chain',after.chain):after.chain?t('paired'):'');
    const won=status(row,after)==='clear';
    if(won && book.mix && after.best>high(round))run.records[round]=after.path;
    const advance=won && round<2 && !drilling();
    if(advance)run.paths.push(rows[round+1].start);
    read();save();
    if(after.chain){
      if(advance)setNotice();
      $('caption').className='';$('caption').textContent=t('push');
      queue(advance?rows[round-1]:row,after);
      for(const dir of directions)$(dir).classList.remove('suggest');
    } else paintUI();
    if(reduced.matches)finish();else wake();
  }
  function resetTransient(){
    anim=null;suggestion=null;
    $('combo').textContent='';setNotice();
    if (overlay)shut();
  }
  function go(index,reset=false) {
    resetTransient();
    book.mix=false;book.index=index;
    if(reset || book.runs[index]?.paths.length===3 &&
       status(levels[index][2],replay(levels[index][2],book.runs[index].paths[2]))==='clear')
      book.runs[index]=fresh(index);
    read();save();showState();
  }
  function backtrack(count,guide=false) {
    if (!count || count>s.path.length-row.start.length)return;
    resetTransient();
    run.clean=false;
    run.paths[round]=s.path.slice(0,-count);
    read();
    if (guide)suggestion=hint(row,s);
    save();showState();
  }
  function guide() {
    finish();
    if (overlay)return;
    if(suggestion?.undo){backtrack(suggestion.undo,true);return}
    run.clean=false;suggestion=hint(row,s);
    setNotice();save();paintUI();
  }

  // Dialog contents are rebuilt from the run on every language change.
  function shut() {
    panel.close();overlay='';book.paused=false;book.rushOpen=false;save();wake();
    if(prevFocus?.isConnected && !prevFocus.disabled && padMode)prevFocus.focus({preventScroll:true});
  }
  function dismiss() {
    if(overlay==='levels'||overlay==='help'){
      if(returnPage){open(returnPage);return}
    }
    if(outcome==='play')shut();
    else if(overlay!==outcome)open(outcome);
  }
  function open(type,from='') {
    if (!overlay)prevFocus=document.activeElement;
    returnPage=from;
    overlay=type;book.rushOpen=type==='rush';
    clearTimeout(blinkTimer);
    book.paused=type==='pause'||from==='pause';
    save();renderDialog();
  }
  function openFromGame(type) {
    finish();if(!overlay)open(type);
  }
  function artWin() {
    badge.setTransform(1,0,0,1,0,0);badge.clearRect(0,0,600,384);
    badge.save();badge.translate(50,0);badge.scale(.78,.78);
    Paint.hamster(badge,{cups:['',''],smile:true,next:'A',cover:true});
    for(let i=0;i<3;i++)for(const dir of [-1,1])
      Paint.star(320+dir*[211,245,211][i],[78,197,335][i],[18,12,20][i],'#d99434');
    badge.restore();
  }
  function focus(target) {
    panel.querySelectorAll('.padfocus').forEach(el=>el.classList.remove('padfocus'));
    target?.focus({preventScroll:true});
    if(padMode && target)target.classList.add('padfocus');
    target?.scrollIntoView({block:'nearest'});
  }
  function routeEnding(command){
    const r=book.rush, turn=Orchard.ending(r.i,r.path);
    if(command==='next' && turn.result==='clear'){
      r.i=(r.i+1)%Orchard.endingCount;r.path='';
    }else if(command==='undo')r.path=r.path.slice(0,-1);
    else if(command==='retry')r.path='';
    else if(turn.result==='play' && directions.includes(command)){
      const next=Orchard.ending(r.i,r.path+command);
      if(!next)return;
      r.path=next.state.path;
      if(next.result==='clear')r.wins[r.i]=r.path;
    }else return;
    save();renderDialog();
  }
  function renderDialog() {
    const type=overlay, content=$('content'), options=$('options');
    const {stored,best}=viewStats();
    const medals=Object.values(book.awards);
    const win=type==='clear';
    const end=win || ['blocked','leftover','short'].includes(type);
    const review=win && book.mix;
    $('badge').hidden=!win || review;$('close').hidden=end;
    panel.classList.toggle('review',review);
    panel.classList.toggle('rush',type==='rush');
    if(win && !review)artWin();
    $('heading').textContent=t(win?(medals.length===levels.length?'all':'win'):type);
    content.replaceChildren();options.replaceChildren();
    function text(value,tag='p',klass=''){
      const el=document.createElement(tag);el.textContent=value;el.className=klass;
      content.append(el);return el;
    }
    function choice(name,task,main=false,label=t(name)) {
      const b=document.createElement('button');
      b.type='button'; b.textContent=label; b.dataset.action=name;
      b.className=main?'primary':'secondary';b.addEventListener('click',task);
      options.append(b);
      return b;
    }
    if (type==='rush'){
      const r=book.rush,{row:line,state,result}=Orchard.ending(r.i,r.path);
      $('heading').textContent=t('rush')+' · '+(r.i+1)+' / '+Orchard.endingCount;
      const fruits=text('','canvas','end-queue'),view=text('','canvas','end-face');
      fruits.width=640;fruits.height=108;view.width=640;view.height=480;
      Paint.queue(fruits.getContext('2d'),line.fruit,r.path.length);
      Paint.hamster(view.getContext('2d'),{cups:state.cups,next:line.fruit[r.path.length],smile:result==='clear'});
      const read=cup=>[...cup].reverse().map(k=>t(k)).join(', ')||t('empty');
      view.setAttribute('role','img');
      view.setAttribute('aria-label',t('left')+' '+read(state.cups[0])+' · '+t('right')+' '+read(state.cups[1]));
      fruits.setAttribute('role','img');
      fruits.setAttribute('aria-label',t('queue')+' · '+[...line.fruit.slice(r.path.length)].map(k=>t(k)).join(', '));
      text(result==='play'?txt('goalN',line.target):result==='clear'?'✓ '+txt('best',state.best):t(result),'strong');
      text(Array.from({length:4},(_,i)=>r.path[i]==='L'?'←':r.path[i]==='R'?'→':'·').join('  ')+'　✓ '+Object.keys(r.wins).length,'div','route');
      if(result==='play'){
        for(const [i,dir] of directions.entries()){
          const button=choice(dir,()=>routeEnding(dir),false,sideName(dir)+' '+state.cups[i].length+'/4');
          button.disabled=!put(line,state,dir);
        }
      }else if(result==='clear')choice('next',()=>routeEnding('next'),true);
      else choice('retry',()=>routeEnding('retry'),true);
      choice('undo',()=>routeEnding('undo')).disabled=!r.path;
    } else if (type==='help'){
      for(const key of ['rule1','rule2','rule3'])text(t(key),'p','rule');
      text(t('instant'),'p','rule');
      text(t('mix')+' · C / ↑ · '+t('mixHelp'),'p','rule');
      text(t('bonus'),'small');
      text('← → · '+t('undo')+' Z · '+t('hint')+' H · '+t('retry')+' R · '+t('pause')+' Esc','small');
      text('◀ ▶ / LB RB · X '+t('undo')+' · Y '+t('hint')+' · Start '+t('pause'),'small');
      choice('resume',dismiss,true);
    } else if (type==='pause') {
      text((book.mix?t('mix'):txt('level',book.index+1))+' · '+txt('round',round+1),'strong');
      text(txt('pairs',stored)+'　'+txt('best',best));
      text(window.BooplandFeed?.saveNote || t(sessionOnly?'memory':'saved'),'small');
      choice('resume',shut,true);
      choice('levels',()=>open('levels','pause'));
      choice('help',()=>open('help','pause'));
      if(drilling())choice('recap',()=>reviewSet());
      else choice(book.mix?'same':'restart',restart);
      choice(book.mix?'returnGame':'mix',switchMode);
    } else if (type==='levels'){
      text('✓ '+medals.length+' / 36　 ★ '+medals.filter(v=>v===2).length+' / 36','strong');
      const map=text('','div','map');
      levels.forEach((level,i)=>{
        const b=document.createElement('button'),award=book.awards[i];
        b.textContent=i+1;b.dataset.index=i;
        b.classList.toggle('done',!!award);b.classList.toggle('gold',award===2);
        b.classList.toggle('current',i===book.index);
        b.setAttribute('aria-label',txt('level',i+1)+(award===2?' '+t('medal'):award?' ✓':''));
        b.addEventListener('click',()=>go(i));map.append(b);
      });
      text(t('bonus'),'small');
      choice('rush',()=>open('rush'),false,t('rush')+' · B');
      choice('close',dismiss,true);
    } else if (review){
      const scores=rows.map((_,j)=>high(j));
      const total=scores.reduce((v,n)=>v+n,0);
      $('heading').textContent=t(total===9?'mastered':'recap');
      text(t('records')+'　'+total+' / 9','strong');
      const grid=text('','div','recaps');
      rows.forEach((r,i)=>{
        const btn=document.createElement('button');
        btn.dataset.review=i;
        const path=run.records[i];
        const history=Array.from(path,(d,j)=>t(r.fruit[j])+' '+sideName(d)).join(', ');
        const label=txt('round',i+1)+' · '+txt('best',scores[i])+' / '+r.cap;
        btn.setAttribute('aria-label',label+' · '+t('retrySet')+' · '+history);
        btn.title=label+' · '+t('retrySet');
        const count=document.createElement('b');
        count.textContent=scores[i]+' / '+r.cap;
        const graph=document.createElement('canvas');
        graph.width=720;graph.height=116;
        graph.setAttribute('aria-hidden','true');
        Paint.review(graph.getContext('2d'),r.fruit,path);
        const arrow=document.createElement('span');
        arrow.textContent='↻';
        btn.classList.toggle('maxed',scores[i]===r.cap);
        btn.append(count,graph,arrow);grid.append(btn);
        btn.onclick=()=>reviewSet(i);
      });
      text(t('review'),'small');
      choice('deal',newBasket,true);
      choice('same',sameBasket);
      choice('returnGame',switchMode);
    } else if (win){
      text(txt('level',book.index+1)+' · '+txt('pairs',stored)+' · '+txt('best',best),'strong');
      text(t(run.clean?'medal':'bonus'));
      if (book.index<levels.length-1)choice('next',()=>go(book.index+1),true);
      else choice('levels',()=>open('levels',type),true);
      choice('restart',()=>go(book.index,true));
      if(book.index<levels.length-1)choice('levels',()=>open('levels',type));
      choice('mix',switchMode);
    } else {
      const h=hint(row,s);
      text(txt('round',round+1)+' · '+txt('best',s.best),'strong');
      text(type==='short'?txt('goalN',row.target):t('failTip'));
      choice('retry',()=>backtrack(s.path.length-row.start.length),true);
      choice('undo',()=>backtrack(1));
      choice('restore',()=>backtrack(h.undo,true),false,txt('restore',h.undo));
      if(drilling())choice('recap',()=>reviewSet());
      else if(book.mix)choice('returnGame',switchMode);
      else choice('levels',()=>open('levels',type));
    }
    if (!panel.open)panel.showModal();
    panel.scrollTop=0;$('paper').scrollTop=0;
    focus(panel.querySelector('.current')||options.querySelector('button:enabled'));
  }
  function navigate(dx,dy) {
    const paper=$('paper');
    if (overlay==='help' && dy && paper.scrollHeight>paper.clientHeight &&
        ((dy>0 && paper.scrollTop+paper.clientHeight<paper.scrollHeight-1) || (dy<0 && paper.scrollTop>0))) {
      paper.scrollBy(0,dy*paper.clientHeight*.7);
      return;
    }
    const buttons=[...panel.querySelectorAll('button:not([hidden]),a')];
    const active=document.activeElement;
    const map=panel.querySelector('.map');
    const cols=map?getComputedStyle(map).gridTemplateColumns.split(' ').length:1;
    const step=dy && map && active.parentElement===map ? dy*cols : dx||dy;
    const index=buttons.indexOf(active)+step;
    focus(buttons[(index+buttons.length)%buttons.length]);
  }

  directions.forEach(dir=>$(dir).onclick=()=>move(dir));
  $('hamster').onclick=e=>{
    const rect=$('hamster').getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width;
    if(Math.abs(x-.5)>.045)move(x<.5?'L':'R');
  };
  $('undo').onclick=()=>backtrack(1);
  $('hint').onclick=guide;
  $('retry').onclick=()=>backtrack(s.path.length-row.start.length);
  $('help').onclick=()=>openFromGame('help');
  $('pause').onclick=()=>openFromGame('pause');
  $('choose').onclick=()=>openFromGame('levels');
  $('mode').onclick=switchMode;
  $('close').onclick=dismiss;
  panel.oncancel=e=>{e.preventDefault();dismiss()};
  window.addEventListener('pointerdown',()=>{padMode=false;panel.querySelector('.padfocus')?.classList.remove('padfocus')});
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    const k=e.key.toLowerCase();
    padMode=false;
    if(k==='tab'||k==='enter'||k===' ') {
      if(e.repeat && k!=='tab')e.preventDefault();
      return;
    }
    if(k==='b'&&!e.repeat&&!overlay){e.preventDefault();openFromGame('rush');return}
    if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','z','h','r','p','c','escape','?'].includes(k))return;
    e.preventDefault();if(e.repeat)return;
    if(overlay){
      if(overlay==='rush'){
        const cmd={a:'L',d:'R',arrowleft:'L',arrowright:'R',z:'undo',r:'retry'}[k];
        if(cmd){routeEnding(cmd);return}
      }
      if(k==='escape'||k==='p')dismiss();
      else if(k==='r' && overlay===outcome)outcome==='clear'?restart():backtrack(s.path.length-row.start.length);
      else if(k==='z' && overlay===outcome && outcome!=='clear')backtrack(1);
      else if(k.startsWith('arrow'))navigate((k==='arrowright')-(k==='arrowleft'),(k==='arrowdown')-(k==='arrowup'));
      return;
    }
    if(['a','d','arrowleft','arrowright'].includes(k))document.activeElement.blur();
    if(k==='a'||k==='arrowleft')move('L');
    if(k==='d'||k==='arrowright')move('R');
    if(k==='z')backtrack(1);
    if(k==='r')backtrack(s.path.length-row.start.length);
    if(k==='h')guide();
    if(k==='c')switchMode();
    if(k==='escape'||k==='p')openFromGame('pause');
    if(k==='?')openFromGame('help');
  });

  const padEdges=new Map();
  function controller(){
    let pads;
    try{pads=navigator.getGamepads?.()}catch{return}
    if(!pads)return;
    let connected=false;
    for(const pad of pads){
      if (!pad || !pad.connected || pad.mapping && pad.mapping!=='standard')continue;
      connected=true;
      const old=padEdges.get(pad.index)||{};
      const button=i=>!!pad.buttons[i]?.pressed;
      const axis=(n,dir,key)=>pad.axes[n]*dir>(old[key] ? .42 : .63);
      const state={
        left:button(14)||button(4)||axis(0,-1,'left'),
        right:button(15)||button(5)||axis(0,1,'right'),
        up:button(12)||axis(1,-1,'up'),down:button(13)||axis(1,1,'down'),
        ok:button(0),cancel:button(1),undo:button(2),hint:button(3),
        select:button(8),start:button(9)
      };
      padEdges.set(pad.index,state);
      const key=Object.keys(state).find(k=>state[k]&&!old[k]);
      if(!key)continue;
      padMode=true;
      if(overlay){
        if(key==='ok') {
          if(panel.contains(document.activeElement))document.activeElement.click();
          else focus($('options').querySelector('button'));
        }
        else if(key==='cancel'||key==='start')dismiss();
        else if(['left','right','up','down'].includes(key))
          navigate((key==='right')-(key==='left'),(key==='down')-(key==='up'));
      } else if(key==='left'||key==='right')move(key==='left'?'L':'R');
      else if(key==='undo'||key==='cancel')backtrack(1);
      else if(key==='hint')guide();
      else if(key==='select')openFromGame('levels');
      else if(key==='up')switchMode();
      else if(key==='start'||key==='ok')openFromGame('pause');
      break;
    }
    return connected;
  }
  window.addEventListener('gamepaddisconnected',e=>padEdges.delete(e.gamepad.index));
  function wake() {
    clearTimeout(blinkTimer);
    if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if(document.hidden)return;
    const polling=controller();
    if(anim)animation(now);
    else if(!overlay && !reduced.matches && now>=blinkAt) {
      const f=(now-blinkAt)/160;
      still(f>=1?1:Math.max(.09,Math.abs(1-f*2)));
      if(f>=1)blinkAt=now+3000+Math.random()*3400;
    }
    if(polling||anim)wake();
    else if(!frame&&!overlay&&!reduced.matches) {
      // Only the blink itself needs animation frames.
      if(now>=blinkAt)wake();
      else blinkTimer=setTimeout(wake,blinkAt-now);
    }
  }
  function visible() {
    clearTimeout(blinkTimer);
    cancelAnimationFrame(frame);frame=0;
    if(document.hidden){finish();save()}
    else {still();wake()}
  }
  window.addEventListener('gamepadconnected',wake);
  reduced.addEventListener?.('change',visible);
  window.addEventListener('boopland:languagechange',()=>{
    setNotice();paintUI();
    if(overlay)renderDialog();
  });
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',visible);
  read();showState();
  if(book.rushOpen && !overlay)open('rush');
  else if(book.paused && !overlay)open('pause');
  visible();
})();