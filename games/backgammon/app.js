(() => {
  'use strict';
  const S = window.PaperStudy, E = window.Backgammon, I = window.BooplandI18n;
  if(!S||!E||!I||!window.BackgammonMessages)return; // The shared loader offers retry.
  const t = (key, values) => I.t('backgammon.' + key, values);
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'boopland-backgammon-v1';
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook(key => key === SAVE_KEY + '-book' ? {
    sets: ['solved'], groups: [['level'], ['records', 'active', 'id', 'state']]
  } : {});
  let match = E.createMatch(), selected = null, hinted = null, timer = null, modalMode = null;
  let saveNote = '', action = null, pathKey = '', pathCache = [], pathMatch=null, pathsNow=[], movesNow=[];
  try {
    const raw = saves.getItem(SAVE_KEY);
    if (raw) {
      const restored = E.restore(raw);
      if (restored) { match = restored; saveNote = 'saveRestored'; }
      else saveNote = 'saveInvalid';
    }
  } catch { saveNote = 'saveUnavailable'; }
  const BOOK = SAVE_KEY+'-book';
  let level=1, records=[], solved=[], active=false, matchId=1;
  let drill=null, suspended=null, dieFilter=null, guide=[], notice='', reviewIndex=0, cursor=0;
  let metric=1, candidate=0, alternatives=[], showStart=false, alternate=false;
  const signature = m => JSON.stringify([m.round,m.score,m.turn?.start||m.position]);
  function validRecord(r){
    return r && Number.isSafeInteger(r.id) && Number.isInteger(r.round) &&
      Array.isArray(r.score) && r.score.length===2 && r.score.every(x=>Number.isInteger(x)&&x>=0&&x<=7) &&
      Array.isArray(r.turns) && r.turns.length>0 && r.turns.length<=512 &&
      r.turns.every(row=>row && [0,1].includes(row.p) && [0,1,2].includes(row.level) &&
        Array.isArray(row.dice) && row.dice.length===2 && row.dice.every(v=>Number.isInteger(v)&&v>=1&&v<=6) &&
        E.validPosition(row.start) && Array.isArray(row.moves) && row.moves.length<=4 &&
        row.moves.every(m=>m && Number.isInteger(m.die) && m.die>=1 && m.die<=6 &&
          (m.to==='off'||Number.isInteger(m.to)) && (m.from==='bar'||Number.isInteger(m.from))));
  }
  try {
    const data=saves.getItem(BOOK);
    const book=data && data.length<1800000 && JSON.parse(data);
    if(book){
      if([0,1,2].includes(book.level)) level=book.level;
      if(Array.isArray(book.solved)) solved=book.solved.filter(i=>Number.isInteger(i)&&i>=0&&i<S.count);
      if(Array.isArray(book.records)) records=book.records.slice(-12).filter(validRecord);
      if(Number.isSafeInteger(book.id)&&book.id>0) matchId=book.id;
      if(saveNote==='saveRestored' && book.state===signature(match)){
        active=!!book.active && records.at(-1)?.id===matchId && records.at(-1).round===match.round;
      } else if(records.length) matchId++;
    }
  } catch { /* Notebook damage cannot invalidate a match. */ }
  function wroteSlot() {
    if (saveNote === 'saveUnavailable' && !window.BooplandStorage?.saveNote) saveNote = '';
  }
  function saveBook(){
    try {
      saves.setItem(BOOK,JSON.stringify({level,records,solved,active,id:matchId,state:signature(suspended?.match||match)}));
      wroteSlot();
    } catch {saveNote='saveUnavailable';}
  }
  function record(m,score){
    if(!active){
      records.push({id:matchId,round:m.round,score,turns:[]});
      records=records.slice(-12); active=true;
    }
    const game=records.at(-1);
    game.turns.push({p:m.player,start:m.turn.start,dice:m.lastRoll.dice,moves:m.turn.moves,level});
    if(game.turns.length>512) game.turns.shift();
    game.score=score;
  }
  const pointName = value => value === 'bar' ? t('bar') : value === 'off' ? t('off') : String(value + 1);
  const playerName = p => t(p === 0 ? 'you' : 'opponent');
  const moveText = move => t('moveLabel', { from: pointName(move.from), to: pointName(move.to), die: move.die });
  function save() {
    if(drill!==null) return;
    try { saves.setItem(SAVE_KEY, JSON.stringify(match)); wroteSlot(); }
    catch { saveNote = 'saveUnavailable'; }
  }
  function paths() {
    if (match.phase !== 'moving') return [];
    if(pathMatch===match)return pathsNow;
    pathMatch=match;movesNow=null;
    const key = JSON.stringify([match.turn.start, match.player, match.turn.dice]);
    if (key !== pathKey) { pathKey = key; pathCache = E.legalTurns(match.turn.start, match.player, match.turn.dice); }
    return pathsNow=pathCache.filter(path => match.turn.moves.every((m, i) => E.sameMove(m, path[i])));
  }
  function choices() {
    if(match.phase!=='moving')return [];
    if(match===pathMatch&&movesNow)return movesNow;
    const found = new Map(), index = match.turn?.moves.length || 0;
    paths().forEach(path => { if (path[index]) found.set(JSON.stringify(path[index]), path[index]); });
    return movesNow=[...found.values()];
  }
  function remainingDice() {
    const dice = match.turn?.dice.slice() || [];
    match.turn?.moves.forEach(m => dice.splice(dice.indexOf(m.die), 1));
    return dice;
  }
  function randomDie() {
    try {
      const sample = new Uint32Array(1);
      do { crypto.getRandomValues(sample); } while (sample[0] >= 4294967292);
      return sample[0] % 6 + 1;
    } catch { return Math.floor(Math.random() * 6) + 1; }
  }
  function stopTimer() { clearTimeout(timer); timer = null; }
  function update(next, lastAction = null) {
    stopTimer(); match = next; selected = null; hinted = null; notice=''; dieFilter=null;
    guide=lastAction?.move && E.sameMove(lastAction.move,guide[0])?guide.slice(1):[];
    if(guide.length){hinted=guide[0]; selected=hinted.from;}
    if (lastAction) action = lastAction;
    if(saveNote==='saveRestored')saveNote='';
    save(); render();
  }
  function roll() {
    if (!['opening', 'roll'].includes(match.phase)) return;
    const a = randomDie(), b = randomDie(), opening = match.phase === 'opening';
    update(E.roll(match, a, b), opening ? { type: 'opening', dice: [a, b] } : { type: 'clear' });
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) for(const d of $('dice').children)
      d.animate([{transform:'translateY(-7px) rotate(-42deg)'},{transform:'rotate(9deg)'},{}],{duration:280});
  }
  function play(move, keyboard = false) {
    if (match.phase !== 'moving') return;
    const player = match.player;
    const hit = move.to !== 'off' && match.position.points[move.to] === (player === 0 ? -1 : 1);
    const start=anchor(move.from,player);
    const displaced=hit?anchor(move.to,1-player):null;
    update(E.play(match, move), { type: hit ? 'hitMove' : 'lastMove', player, move });
    glide(start,anchor(move.to,player),player);
    if(hit) glide(displaced,anchor('bar',1-player),1-player);
    if (keyboard && player === 0) focusChoice();
  }
  function finish() {
    if (match.phase !== 'moving' || choices().length) return;
    if(drill!==null){
      const success=S.solved(drill,match.position);
      if(success&&!solved.includes(drill)){solved.push(drill);saveBook();}
      openModal(success?'success':'miss'); return;
    }
    const done=E.confirm(match);
    record(match,done.score); update(done); saveBook();
    if (['roundOver', 'matchOver'].includes(match.phase)) openModal('result');
  }
  function scheduleAI() {
    stopTimer();
    if (document.hidden || $('modal').open || match.player !== 1 || !['roll', 'moving'].includes(match.phase)) return;
    timer = setTimeout(aiStep, match.phase === 'roll' ? 500 : 420);
  }
  function bestMove() {
    if (!choices().length) return null;
    const tails=paths().map(path=>path.slice(match.turn.moves.length));
    const plan=S.plan(match.position,match.player,tails,level);
    return choices().find(m => E.sameMove(m, plan[0])) || choices()[0];
  }
  function aiStep() {
    timer = null;
    if (document.hidden || $('modal').open || match.player !== 1) return;
    if (match.phase === 'roll') roll();
    else if (match.phase === 'moving') {
      const move = bestMove();
      if (move) play(move); else finish();
    }
  }
  function fastForward() {
    stopTimer();
    if (match.player !== 1) return;
    if (match.phase === 'roll') roll();
    // At most four moves. Do not skip the following human turn or result.
    for (let n = 0; n < 4 && match.phase === 'moving' && match.player === 1; n++) {
      const move = bestMove(); if (!move) break; play(move);
    }
    if (match.phase === 'moving' && match.player === 1 && !choices().length) finish();
  }
  function focusChoice() { ($('move-tray').querySelector('button') || $('primary')).focus({ preventScroll: true }); }
  function selectSource(from, keyboard = false) {
    if (match.phase !== 'moving' || match.player !== 0) return;
    const all=choices();
    if (!allowed(all).some(m => m.from === from)){
      if(!all.length) return;
      notice=match.position.points[from]<=-2?'closed':match.position.bar[0]?'barTip':
        all.some(m=>m.from===from)?'order':selected!==null?'targetTip':'selectTip';
      render();return;
    }
    notice='';guide=[];
    selected = selected === from ? null : from; hinted = null; render();
    if (keyboard) focusChoice();
  }
  function pointClick(point, keyboard = false) {
    if (match.phase !== 'moving' || match.player !== 0) return;
    if (selected !== null) {
      const destinations = allowed(choices()).filter(m => m.from === selected && m.to === point).sort((a, b) => b.die - a.die);
      if(destinations.length>1){notice='both';render();focusChoice();return;}
      if (destinations.length) { play(destinations[0], keyboard); return; }
    }
    selectSource(point, keyboard);
  }
  const allowed = moves=>dieFilter===null?moves:moves.filter(m=>m.die===dieFilter);
  function restriction(){
    if(match.phase!=='moving'||match.player!==0||new Set(remainingDice()).size!==2) return '';
    const moves=choices();
    if(!moves.length||new Set(moves.map(m=>m.die)).size!==1) return '';
    const both=remainingDice().every(d=>E.singleMoves(match.position,0,d).length);
    return paths()[0].length===1 ? (both?'higher':'') : 'forced';
  }
  function anchor(point,p){
    const el=typeof point==='number'?pointButtons[point]:$(point+'-'+(p?'ai':'you'));
    const box=(el.querySelector('.checker:last-child')||el).getBoundingClientRect();
    return {x:box.x+box.width/2,y:box.y+box.height/2};
  }
  function glide(start,end,p){
    if(!document.body.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const ghost=document.createElement('img');
    ghost.src=p?'teal.webp':'lime.webp';ghost.className='flight';ghost.alt='';
    ghost.style.width=$('board').style.getPropertyValue('--chip');
    document.body.append(ghost);
    const at=(x,y)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    const anim=ghost.animate([{transform:at(start.x,start.y)},{transform:at((start.x+end.x)/2,(start.y+end.y)/2-16)+' scale(1.12)'},{transform:at(end.x,end.y),opacity:.45}],{duration:245,easing:'ease-out'});
    anim.onfinish=anim.oncancel=()=>ghost.remove();
  }
  function drawRoute(){
    $('trace')?.remove();
    if(selected===null)return;
    const rect=$('board').getBoundingClientRect(),a=anchor(selected,0);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.id='trace';svg.setAttribute('aria-hidden','true');
    for(const m of allowed(choices()).filter(m=>m.from===selected&&m.to!=='off'&&(!hinted||E.sameMove(hinted,m)))){
      const b=anchor(m.to,0), x=a.x-rect.x,y=a.y-rect.y,u=b.x-rect.x,v=b.y-rect.y;
      const bend=(v<rect.height/2?1:-1)*Math.min(54,rect.height/8);
      const d='M'+x+' '+y+' Q'+(x+u)/2+' '+((y+v)/2+bend)+' '+u+' '+v;
      for(const stroke of ['#fff5d2','#ac4e28']){
        const line=document.createElementNS(svg.namespaceURI,'path');
        line.setAttribute('d',d);line.setAttribute('stroke',stroke);
        line.setAttribute('stroke-width',stroke==='#fff5d2'?5:2.4);
        svg.append(line);
      }
    }
    $('board').append(svg);
  }
  function setGuide(line){
    guide=line;hinted=line[0];selected=hinted.from;dieFilter=null;notice='';render();
  }
  function startPuzzle(i){
    closeModal();
    if(drill===null) suspended={match,action,selected,hinted,guide,dieFilter,notice};
    drill=i;action=null;update(S.puzzle(i));focusChoice();
  }
  function resumeMatch(){
    closeModal();
    ({match,action,selected,hinted,guide,dieFilter,notice}=suspended);
    drill=null;suspended=null;render();
    if(match.result)openModal('result');
  }
  $('level').onclick=()=>openModal('level');
  $('practice').onclick=()=>drill===null?openModal('practice'):resumeMatch();
  $('review').onclick=openReview;
  $('analysis').onclick=()=>{
    const tails=match.turn?paths().map(path=>path.slice(match.turn.moves.length)):[[]];
    const ranked=S.options(match.position,match.player,tails);
    alternatives=ranked.slice(0,1);
    const second=ranked.find(o=>o.path[0]?.die!==ranked[0].path[0]?.die)||ranked[1];
    if(second)alternatives.push(second);
    const third=ranked.find(o=>!alternatives.includes(o)&&o.path[0]?.from!==ranked[0].path[0]?.from)||ranked.find(o=>!alternatives.includes(o));
    if(third)alternatives.push(third);
    candidate=0;metric=1;replyRoll=null;openModal('analysis');
  };
  function openReview(){
    reviewIndex=records.length-1;cursor=records.at(-1)?.turns.length-1;
    alternate=false;showStart=false;openModal('review');
  }
  function element(tag,host,content,style){
    const node=document.createElement(tag);
    if(content!==undefined)node.textContent=content;
    if(style)node.className=style;
    host.append(node);return node;
  }
  function choice(host,text,fn,chosen){
    const b=element('button',host,text); b.onclick=fn;
    if(chosen!==undefined)b.setAttribute('aria-pressed',String(chosen));
    return b;
  }
  const body=()=>$('dialog-body');
  const label=(path)=>path.map(m=>pointName(m.from)+'→'+pointName(m.to)+' ('+m.die+')').join(' · ')||t('pass');
  function headline(text){$('dialog-title').textContent=text;}
  function renderStudy(){
    const page=body();
    if(modalMode==='level'){
      headline(t('opponent'));
      for(let i=0;i<3;i++){
        const b=choice(page,'',()=>{level=i;saveBook();closeModal();render();},i===level);
        b.className='topic';element('strong',b,t('level'+i));element('span',b,t('style'+i));
      }
      addParagraph(t('fair'));
    }else if(modalMode==='practice'){
      headline(t('practice')+' · '+solved.length+'/'+S.count);
      addParagraph(t('practiceLead'));
      const list=element('div',page,undefined,'puzzle-list');
      for(let i=0;i<S.count;i++){
        const b=choice(list,'',()=>startPuzzle(i));
        b.className='topic';element('strong',b,(solved.includes(i)?'✓ ':'')+String(i+1).padStart(2,'0'));
        element('span',b,t('goal'+i));
      }
      if(drill!==null)modalButton('backMatch',resumeMatch);
    }else if(['success','miss'].includes(modalMode)){
      const success=modalMode==='success';
      headline(t(modalMode)+' · '+solved.length+'/'+S.count);
      addParagraph(t('goal'+drill),'rule-lead');
      addParagraph(t('actual')+' · '+label(match.turn.moves));
      const source=S.puzzle(drill);
      const solution=E.legalTurns(source.position,0,source.turn.dice).find(path=>S.solved(drill,S.after(source.position,0,path)));
      if(!success)addParagraph(t('hint')+' · '+label(solution));
      addParagraph(t(drill===3||drill===4?'ruleDice':drill>=3&&drill<=7||drill===11?'ruleOff':drill>=8?'ruleStrategy':'ruleHit'));
      modalButton('backMatch',resumeMatch);
      modalButton('practice',()=>openModal('practice'));
      modalButton('again',()=>startPuzzle(drill),!success);
      if(success&&drill<S.count-1)modalButton('next',()=>startPuzzle(drill+1),true);
    }else if(modalMode==='analysis'){
      renderAnalysis();
    }else if(modalMode==='review'){
      renderReview();
    }else return false;
    return true;
  }
  const riskText=n=>t('risk')+' '+Math.round(n*100/36)+'%';
  let expanded=false,lesson=0,replyRoll=null;
  function renderAnalysis(){
    const p=match.player, foe=match.turn?1-p:p, current=alternatives[candidate];
    headline(t('analysis')+' · '+playerName(foe));
    if(match.turn&&current.path.length){
      addParagraph(t('plans')+' · '+t('steps',{n:paths()[0].length}),'rule-lead');
      alternatives.forEach(({end,path},i)=>{
        const b=choice(body(),'',()=>{candidate=i;renderModal();},i===candidate);
        b.className='topic plan';element('strong',b,label(path));
        element('span',b,end.off[p]===15?t('win'):riskText(S.odds(end,foe).hit));
      });
      if(!p)modalButton('guide',()=>{closeModal();setGuide(current.path);focusChoice();},true);
    }
    if(current.end.off[p]===15){addParagraph(t('win'));return;}
    const o=S.odds(current.end,foe), tabs=element('div',body(),undefined,'metrics');
    const panel=element('details',body());
    element('summary',panel,riskText(o.hit)+' · '+o.hit+'/36');
    panel.open=expanded;
    panel.ontoggle=()=>{if(panel.isConnected)expanded=panel.open};
    panel.append(tabs);
    const metrics=[['hit',1],['bear',2],['win',4],['pass',8]];
    for(const [name,bit] of metrics){
      const b=choice(tabs,t(name),()=>{metric=bit;renderModal();},metric===bit);
      element('strong',b,o[name]+'/36');
    }
    element('p',panel,t('tryRoll'),'rule-lead');
    const grid=element('div',panel,undefined,'chance-grid');
    const reply=element('div',panel,undefined,'reply');
    const eventName=t(metrics.find(([,bit])=>bit===metric)[0]);
    for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){
      if(!i || !j){element('span',grid,i||j||'');continue;}
      const mark=o.grid[(i-1)*6+j-1]&metric;
      const cell=choice(grid,mark?'✓':'·',()=>{
        replyRoll=[i,j];
        showReply();
        reply.scrollIntoView({block:'nearest'});
      });
      if(mark)cell.className='possible';
      cell.title=i+' + '+j+' · '+eventName+' '+(mark?'✓':'–');
      cell.setAttribute('aria-label',cell.title);
    }
    // Keep the chosen dice across plans so exposure can be compared directly.
    function showReply(){
      const [i,j]=replyRoll;
      [...grid.querySelectorAll('button')].forEach((b,n)=>
        b.setAttribute('aria-pressed',String(n===(i-1)*6+j-1)));
      const rows=S.replies(current.end,foe,i,j,metric);
      let index=0, before=false;
      reply.replaceChildren();
      const line=element('p',reply);
      line.setAttribute('aria-live','polite');
      const controls=element('div',reply,undefined,'switch');
      const flip=choice(controls,'',()=>{before=!before;draw();});
      const other=choice(controls,t('other'),()=>{index=(index+1)%rows.length;before=false;draw();});
      other.disabled=rows.length===1;
      const board=element('div',reply);
      function draw(){
        const row=rows[index];
        const tags=metrics.filter(([,bit])=>bit!==8 && row.events&bit).map(([name])=>t(name));
        line.textContent=[playerName(foe)+' '+i+' + '+j,label(row.path),...tags].join(' · ');
        flip.textContent=t(before?'after':'before');
        other.textContent=t('other')+' '+(index+1)+'/'+rows.length;
        board.replaceChildren();
        diagram(before?current.end:row.end,board);
      }
      draw();
    }
    if(replyRoll)showReply();
    element('p',panel,t('oddsText'));
    modalButton('close',closeModal);
  }
  function outcome(row){
    let board=row.start;
    try {board=S.after(row.start,row.p,row.moves);}catch{return null;}
    return board;
  }
  function hits(row){
    return (outcome(row)?.bar[1-row.p]??row.start.bar[1-row.p])-row.start.bar[1-row.p];
  }
  function summary(rows){
    const scores=[0,0];for(const row of rows)scores[row.p]+=hits(row);
    return t('turn',{n:rows.length})+' · '+t('hit')+' '+playerName(0)+' '+scores[0]+' / '+playerName(1)+' '+scores[1];
  }
  function diagram(board,host=body()){
    const paper=element('div',host,undefined,'diagram');
    for(let n=0;n<24;n++){
      const i=n>=12?23-n:n+12, count=board.points[i];
      const cell=element('span',paper,i+1);
      if(count)element('b',cell,Math.abs(count),count>0?'green':'blue');
    }
    element('small',host,t('bar')+' '+board.bar.join(' / ')+' · '+t('off')+' '+board.off.join(' / ')+' · '+t('pips',{n:[0,1].map(p=>E.pipCount(board,p)).join(' / ')}));
  }
  function renderReview(){
    headline(t('review'));
    if(!records.length){addParagraph(t('empty'));return;}
    const game=records[reviewIndex],rows=game.turns,row=rows[cursor];
    const list=element('select',body(),undefined,'history');
    list.setAttribute('aria-label',t('games',{n:records.length}));
    records.forEach((r,i)=>{element('option',list,'#'+r.id+' · '+t('round',{n:r.round})+' · '+r.score.join(' – ')+' · '+t('turn',{n:r.turns.length})).value=i;});
    list.value=reviewIndex;
    function jump(n,control){
      cursor=n;showStart=false;alternate=false;renderModal();
      if(control)body().querySelector(control)?.focus({preventScroll:true});
    }
    list.onchange=()=>{reviewIndex=+list.value;jump(records[reviewIndex].turns.length-1,'select');};
    addParagraph(summary(rows),'rule-lead');
    const nav=element('div',body(),undefined,'scrub');
    const prev=choice(nav,'‹',()=>jump(cursor-1,'.scrub button:first-child'));prev.disabled=cursor===0;
    prev.setAttribute('aria-label',t('turn',{n:Math.max(1,cursor)}));
    const slider=element('input',nav);slider.type='range';slider.min=0;slider.max=rows.length-1;slider.value=cursor;
    slider.setAttribute('aria-label',t('turn',{n:cursor+1}));
    slider.onchange=()=>jump(+slider.value,'input');
    const next=choice(nav,'›',()=>jump(cursor+1,'.scrub button:nth-child(3)'));next.disabled=cursor===rows.length-1;
    next.setAttribute('aria-label',t('turn',{n:Math.min(rows.length,cursor+2)}));
    const nextHit=rows.map((r,i)=>hits(r)?i:-1).filter(i=>i>=0);
    choice(nav,t('moment'),()=>jump(nextHit.find(i=>i>cursor)??nextHit[0])).disabled=!nextHit.length;
    const actual=outcome(row);
    if(!actual){addParagraph(t('empty'));return;}
    const paths=E.legalTurns(row.start,row.p,E.expandDice(...row.dice));
    const other=S.options(row.start,row.p,paths).find(o=>JSON.stringify(o.end)!==JSON.stringify(actual));
    addParagraph(t('turn',{n:cursor+1})+' · '+playerName(row.p)+' · '+row.dice.join(' + ')+' · '+t('level'+row.level));
    const options=element('div',body(),undefined,'switch');
    choice(options,t('before'),()=>{showStart=true;alternate=false;renderModal();},showStart);
    choice(options,t('actual'),()=>{showStart=alternate=false;renderModal();},!showStart&&!alternate);
    choice(options,t('other'),()=>{showStart=false;alternate=true;renderModal();},alternate).disabled=!other;
    const end=alternate?other.end:actual;
    diagram(showStart?row.start:end);
    addParagraph(label(alternate?other.path:row.moves),'rule-lead');
    if(!showStart && !end.off.includes(15)){
      const reply=S.odds(end,1-row.p);
      addParagraph(t('risk')+' '+reply.hit+'/36 · '+playerName(1-row.p)+' '+t('pass')+' '+reply.pass+'/36');
    }
    const complete=records.filter(r=>outcome(r.turns.at(-1))?.off.includes(15));
    if(complete.length){
      const wins=complete.filter(r=>r.turns.at(-1).p===0).length;
      const rows=complete.flatMap(r=>r.turns);
      addParagraph(t('games',{n:complete.length})+' · '+t('wins')+' '+playerName(0)+' '+wins+' / '+playerName(1)+' '+(complete.length-wins),'stats');
      addParagraph(summary(rows)+' · '+t('pass')+' '+[0,1].map(p=>rows.filter(r=>r.p===p&&!r.moves.length).length).join(' / '));
    }
    modalButton('close',closeModal);
  }
  const pointButtons = [];
  for (let i = 0; i < 24; i++) {
    const button = document.createElement('button');
    const top = i >= 12, slot = top ? i - 12 : 11 - i;
    button.className = 'point' + (top ? '' : ' bottom') + (i % 2 ? ' warm' : '');
    button.style.gridColumn = String(slot + 1 + (slot >= 6 ? 1 : 0));
    button.style.gridRow = top ? '1' : '2'; button.dataset.point = String(i);
    button.innerHTML = '<svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true"><polygon points="7,3 94,5 50,390 46,390"></polygon><path d="M12 9 L49 374 M87 12 L54 357 M18 64l15 56m1 17 3 14m34-22-3 42m-1 21-3 10"></path></svg><span class="number"></span><span class="pieces"></span>';
    button.querySelector('.number').textContent = i + 1;
    button.addEventListener('click', event => pointClick(i, event.detail === 0));
    $('board').append(button); pointButtons.push(button);
  }
  function renderBoard(moves) {
    const human = match.phase === 'moving' && match.player === 0;
    for (let i = 0; i < 24; i++) {
      const button = pointButtons[i], n = match.position.points[i], count = Math.abs(n);
      const source = human && moves.some(m => m.from === i);
      const dest = human && selected !== null && moves.some(m => m.from === selected && m.to === i);
      const target=dest && moves.find(m=>m.from===selected&&m.to===i);
      button.dataset.mark=dest ? (n===-1?'×':n>0?'+':'')+target.die : '';
      button.classList.toggle('blot-hit',dest&&n===-1);
      button.classList.toggle('selectable', source); button.classList.toggle('destination', dest);
      button.classList.toggle('selected', selected === i); button.tabIndex = source || dest ? 0 : -1;
      button.setAttribute('aria-label', count ? t('pointLabel', { point: i + 1, player: playerName(n > 0 ? 0 : 1), count }) : t('emptyPoint', { point: i + 1 }));
      button.setAttribute('aria-pressed', selected === i ? 'true' : 'false');
      const container = button.querySelector('.pieces'); container.replaceChildren();
      for (let c = 0; c < Math.min(count, 5); c++) {
        const piece = document.createElement('span'); piece.className = 'checker' + (n < 0 ? ' ai' : '');
        piece.style.setProperty('--i', c); piece.setAttribute('aria-hidden', 'true');
        if (c === 4 && count > 5) { const label = document.createElement('span'); label.textContent = count; piece.append(label); }
        container.append(piece);
      }
    }
    for (const p of [0, 1]) {
      const id = p === 0 ? 'you' : 'ai', bar = $('bar-' + id), off = $('off-' + id);
      bar.textContent = match.position.bar[p]; bar.setAttribute('aria-label', t('barLabel', { player: playerName(p), n: match.position.bar[p] }));
      bar.title = bar.getAttribute('aria-label');
      bar.classList.toggle('selectable', p === 0 && human && moves.some(m => m.from === 'bar'));
      bar.disabled = p === 1 || !human || !moves.some(m => m.from === 'bar');
      if (p === 0) bar.setAttribute('aria-pressed', String(selected === 'bar'));
      off.textContent = t('offLabel', { player: playerName(p), n: match.position.off[p] });
      const canOff = p === 0 && human && selected !== null && moves.some(m => m.from === selected && m.to === 'off');
      off.classList.toggle('destination', canOff);
      if (p === 0) off.disabled = !canOff;
      const score=$('score-'+id);
      score.textContent=match.score[p];
      score.style.setProperty('--filled',Math.min(5,match.score[p]));
      score.closest('.player').classList.toggle('current',match.player===p);
      $('pip-' + id).textContent = t('pips', { n: E.pipCount(match.position, p) });
    }
    $('round').textContent = drill===null?t('round', { n: match.round }):(drill+1)+' / '+S.count;
    document.querySelector('.match-label strong').textContent=t(drill===null?'matchTarget':'practice');
    resizeBoard();drawRoute();
  }
  function renderDice() {
    const container = $('dice'); container.replaceChildren();
    const values = match.turn?.dice || match.lastRoll?.dice || [null, null];
    const left = remainingDice();
    values.forEach((value, i) => {
      const die = document.createElement('button'); let used = false;
      if (match.turn) { const at = left.indexOf(value); used = at < 0; if (!used) left.splice(at, 1); }
      die.className = 'die' + (used ? ' used' : '') + (match.lastRoll?.opening && i === 1 ? ' ai-die' : '');
      if (value) {
        // Diagonal pairs, then the middle pair for six. Odd rolls also use the centre.
        const dots = [[7,7], [25,25], [7,25], [25,7], [7,16], [25,16]].slice(0, value - value % 2);
        if (value % 2) dots.push([16,16]);
        die.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true">' +
          dots.map(([x,y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.2"/>').join('') + '</svg>';
      } else die.textContent = '·';
      die.disabled=used||match.phase!=='moving'||match.player!==0||!choices().length;
      die.classList.toggle('inactive',!used&&!die.disabled&&!choices().some(m=>m.die===value));
      die.setAttribute('aria-pressed',String(dieFilter!==null&&dieFilter===value));
      die.addEventListener('click',()=>{
        if(!choices().some(m=>m.die===value)){notice=restriction()||'blockedDie';render();return;}
        dieFilter=dieFilter===value?null:value;guide=[];hinted=null;notice='';render();
        if(!die.disabled) container.children[i]?.focus({preventScroll:true});
      }); die.setAttribute('aria-label', value ? t(used ? 'dieUsed' : die.classList.contains('inactive')?'unavailable':'dieLabel', { value }) : t('opening'));
      container.append(die);
    });
  }
  function renderTray(moves) {
    const tray = $('move-tray'); tray.replaceChildren();
    if (match.phase !== 'moving' || match.player !== 0 || !moves.length) return;
    tray.scrollLeft=tray.scrollTop=0;
    function button(text, handler, hint = false) {
      const b = document.createElement('button'); b.className = 'move-choice' + (hint ? ' hinted' : '');
      b.textContent = text; b.addEventListener('click', handler); tray.append(b); return b;
    }
    if (selected === null) {
      for (const from of new Set(moves.map(m => m.from))) button(t('fromLabel', { point: pointName(from) }), e => selectSource(from, e.detail === 0), hinted?.from === from);
    } else {
      button('↶', () => { selected = null; guide=[];hinted=null;notice='';dieFilter=null;render(); focusChoice(); }).setAttribute('aria-label', t('changeSource'));
      moves.filter(m => m.from === selected).forEach(move => button(moveText(move)+
        (move.to==='off'?'':match.position.points[move.to]===-1?' × '+t('hit'):match.position.points[move.to]>0?' + '+t('safe'):''), e => play(move, e.detail === 0), E.sameMove(move, hinted)));
    }
  }
  function render() {
    const moves = allowed(choices()), humanMoving = match.phase === 'moving' && match.player === 0;
    if (selected !== null && !moves.some(m => m.from === selected)) selected = null;
    document.title = t('title'); renderBoard(moves); renderDice(); renderTray(moves);
    let status = '', primary = '', primaryDisabled = false;
    $('turn-name').textContent = match.phase === 'opening' ? t('opening') : t(match.player === 0 ? 'yourTurn' : 'aiTurn');
    if (match.phase === 'opening') {
      status = match.lastRoll ? t('tieTip', { n: match.lastRoll.dice[0] }) : t('openingTip'); primary = 'rollOpening';
    } else if (match.phase === 'roll') { status = t('rollTip'); primary = match.player === 0 ? 'rollDice' : 'fastAI'; }
    else if (match.phase === 'moving') {
      if (!moves.length) status = t(match.turn.moves.length ? 'confirmTip' : 'blockedTip');
      else if (hinted) status = t('hintTip', { move: moveText(hinted) });
      else if (match.player === 1) status = t('aiTurn');
      else if (match.position.bar[0]) status = t('barTip');
      else status = t(selected === null ? 'selectTip' : 'targetTip');
      primary = match.player === 1 ? 'fastAI' : moves.length ? 'waitMove' : match.turn.moves.length ? 'endTurn' : 'passTurn';
      primaryDisabled = humanMoving && moves.length > 0;
    } else {
      const final = match.phase === 'matchOver';
      status = t(final ? match.result.winner === 0 ? 'matchWin' : 'matchLoss' : match.result.winner === 0 ? 'roundWin' : 'roundLoss');
      $('turn-name').textContent = t(final ? 'matchTarget' : 'round', { n: match.round });
      primary = final ? 'newMatch' : 'nextRound';
    }
    if(humanMoving&&moves.length&&!hinted&&selected===null){
      if(restriction()&&!notice) notice=restriction();
      else if(!match.position.bar[0]&&new Set(remainingDice()).size>1&&!dieFilter) status=t('order');
    }
    if(notice) status=t(notice,{n:choices()[0]?.die});
    const exits=moves.filter(m=>m.from===selected&&m.to==='off');
    const attack=moves.some(m=>m.from===selected&&match.position.points[m.to]===-1);
    const detail=exits.length?t(exits.some(m=>m.die>m.from+1)?'overshoot':'exact'):attack?t('strike'):'';
    if(!notice&&!hinted&&detail) status=detail;
    if(humanMoving&&!notice&&!hinted&&selected===null&&moves.length&&E.allHome(match.position,0)
        &&!E.allHome(match.turn.start,0)) status=t('ready');
    $('status').textContent = status;
    const note=$('lesson');note.replaceChildren();
    if(match.phase==='opening') note.textContent=t('rulesLead');
    else if(humanMoving&&moves.length){
      const routes=paths().filter(path=>moves.some(m=>E.sameMove(m,path[match.turn.moves.length])&&(selected===null||m.from===selected)));
      const orders=[...new Set(routes.map(path=>path.slice(match.turn.moves.length).map(m=>m.die).join(' → ')))];
      element('strong',note,t('routes',{n:routes.length}));
      element('span',note,orders.join('   /   '));
      if(hinted&&detail)element('span',note,detail);
    }else if(humanMoving&&!match.position.off.includes(15)){
      const risk=S.odds(match.position,1);
      note.textContent=riskText(risk.hit)+' · '+risk.hit+'/36';
    }
    $('steps').textContent=match.turn?t('steps',{n:paths()[0].length})+' · '+match.turn.moves.length+'/'+paths()[0].length:'';
    $('level').textContent='✎ '+t('level'+level);
    $('level').disabled=drill!==null;
    $('practice').textContent=t(drill===null?'practice':'backMatch')+(drill===null?' '+solved.length+'/'+S.count:'');
    $('goal').hidden=drill===null;
    $('goal').textContent=drill===null?'':t('goal'+drill);
    $('pencil').classList.toggle('thinking',match.player===1);
    $('analysis').disabled=match.phase==='opening'||!!match.result;
    $('analysis').textContent=t('analysis');
    $('restart').setAttribute('aria-label',t(drill===null?'restart':'again'));
    $('restart').title=$('restart').getAttribute('aria-label');
    $('primary').textContent = t(primary); $('primary').disabled = primaryDisabled;
    $('undo').disabled = !humanMoving || !match.turn.moves.length;
    $('hint').disabled = !humanMoving || !moves.length;
    $('save-note').textContent = saveNote ? t(saveNote) : '';
    $('last-action').textContent = action?.type === 'opening' ? t('openingResult', { you: action.dice[0], ai: action.dice[1] }) : action?.move ? t(action.type, { player: playerName(action.player), move: moveText(action.move) }) : '';
    const highlight=$('move-tray').querySelector('.hinted');
    if(highlight) $('move-tray').scrollLeft=highlight.offsetLeft-$('move-tray').offsetLeft;
    resizeBoard();scheduleAI();
  }
  function resizeBoard() {
    const p = pointButtons[0], width = p.clientWidth, height = p.clientHeight;
    const chip = Math.max(10, Math.min(44, width * .86, height * .5));
    const step = Math.max(2, Math.min(chip * .92, (height - 35 - chip) / 4));
    $('board').style.setProperty('--chip', chip + 'px'); $('board').style.setProperty('--step', step + 'px');
  }
  function addParagraph(text, className) {
    const p = document.createElement('p'); p.textContent = text; if (className) p.className = className; $('dialog-body').append(p);
  }
  function modalButton(key, handler, primary = false) {
    const button = document.createElement('button'); button.textContent = t(key); if (primary) button.className = 'primary';
    button.addEventListener('click', handler); $('dialog-actions').append(button);
  }
  function closeModal() { $('modal').close(); modalMode = null; scheduleAI(); }
  function resetMatch() { closeModal(); action = null; saveNote = ''; active=false;matchId++;update(E.createMatch());saveBook(); $('primary').focus(); }
  function nextGame() { closeModal(); action = null;active=false;update(E.nextRound(match));saveBook(); $('primary').focus(); }
  function renderModal() {
    $('dialog-body').replaceChildren(); $('dialog-actions').replaceChildren();
    if(renderStudy()) return;
    if (modalMode === 'help') {
      $('dialog-title').textContent = t('rules'); addParagraph(t('rulesLead'), 'rule-lead');
      const topics=['Move','Dice','Hit','Off','Score','Control','Strategy'];
      const nav=element('div',body(),undefined,'lessons');
      topics.forEach((key,i)=>choice(nav,String(i+1),()=>{lesson=i;renderModal()},lesson===i));
      const section=topics[lesson];
      element('h3',body(),t('rule'+section+'Title'));
      addParagraph(t('rule'+section));
      if(lesson===6)addParagraph(t('order')+' '+t('oddsText'));
      if(lesson<4){
        const puzzle=[0,3,1,5][lesson];
        choice(body(),t('practice')+' · '+t('goal'+puzzle)+' ↗',()=>startPuzzle(puzzle));
      }
      if(lesson<6)modalButton('next',()=>{lesson++;renderModal()},true);
      modalButton('practice',()=>openModal('practice'));modalButton('close', closeModal, true);
    } else if (modalMode === 'restart') {
      $('dialog-title').textContent = t('restartTitle'); addParagraph(t('restartText'));
      modalButton('cancel', closeModal); modalButton('newMatch', resetMatch, true);
    } else if (modalMode === 'pause') {
      $('dialog-title').textContent = t('paused'); addParagraph(t('pauseText')); modalButton('resume', closeModal, true);
    } else if (modalMode === 'result') {
      const final = match.phase === 'matchOver', result = match.result;
      $('dialog-title').textContent = t(final ? result.winner === 0 ? 'matchWin' : 'matchLoss' : result.winner === 0 ? 'roundWin' : 'roundLoss');
      addParagraph(t('resultLine', { kind: t(result.kind), player: playerName(result.winner), points: result.points }));
      addParagraph(t('scoreLine', { you: match.score[0], ai: match.score[1] }), 'result-score');
      if(active)addParagraph(summary(records.at(-1).turns),'stats');
      const ribbon=element('div',body(),undefined,'ribbon');
      for(let i=0;i<5;i++){
        const stamp=element('i',ribbon);
        if(i<match.score[result.winner]){
          const coin=element('img',stamp);
          coin.alt='';coin.src=result.winner?'teal.webp':'lime.webp';
          if(i>=match.score[result.winner]-result.points)stamp.className='fresh';
        }
      }
      modalButton('review',openReview);
      modalButton(final ? 'newMatch' : 'nextRound', final ? resetMatch : nextGame, true);
    }
  }
  function openModal(mode) {
    stopTimer(); modalMode = mode; renderModal();
    if (!$('modal').open) $('modal').showModal();
    $('dialog-close').focus({ preventScroll: true });
    $('modal').scrollTop = 0;
  }
  function primaryAction() {
    if ($('modal').open || $('primary').disabled) return;
    if (match.phase === 'opening' || (match.phase === 'roll' && match.player === 0)) roll();
    else if (match.phase === 'roundOver') nextGame();
    else if (match.phase === 'matchOver') resetMatch();
    else if (match.player === 1) fastForward();
    else finish();
  }
  function undoAction() {
    if ($('undo').disabled || $('modal').open) return;
    update(E.undo(match), { type: 'clear' }); focusChoice();
  }
  function showHint() {
    if ($('hint').disabled || $('modal').open) return;
    const tails=paths().map(path=>path.slice(match.turn.moves.length));
    const line=drill===null?S.plan(match.position,0,tails,1):tails.find(path=>S.solved(drill,S.after(match.position,0,path)));
    if(!line){notice='takeBack';render();return;}
    setGuide(line);
  }
  $('move-tray').addEventListener('wheel',e=>{
    const tray=e.currentTarget;
    if(tray.scrollWidth>tray.clientWidth&&!e.ctrlKey&&e.deltaY){
      tray.scrollLeft+=e.deltaY;e.preventDefault();
    }
  },{passive:false});
  $('primary').addEventListener('click', primaryAction);
  $('undo').addEventListener('click', undoAction);
  $('hint').addEventListener('click', showHint);
  $('help').addEventListener('click', () => openModal('help'));
  $('restart').addEventListener('click', () => drill===null?openModal('restart'):startPuzzle(drill));
  $('pause').addEventListener('click', () => openModal('pause'));
  $('dialog-close').addEventListener('click', closeModal);
  $('modal').addEventListener('cancel', event => { event.preventDefault(); closeModal(); });
  $('bar-you').addEventListener('click', event => selectSource('bar', event.detail === 0));
  $('off-you').addEventListener('click', event => pointClick('off', event.detail === 0));
  document.addEventListener('keydown', event => {
    if ($('modal').open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (!['r', 'u', 'h', 'escape'].includes(key)) return;
    event.preventDefault();
    if (key === 'r') primaryAction(); else if (key === 'u') undoAction(); else if (key === 'h') showHint();
    else { selected = null; hinted = null; guide=[];dieFilter=null;notice='';render(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopTimer(); else scheduleAI(); });
  window.addEventListener('pagehide', () => { stopTimer(); save();saveBook(); });
  window.addEventListener('pageshow', scheduleAI);
  window.addEventListener('boopland:languagechange', () => { render(); if ($('modal').open) renderModal(); });
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(()=>{resizeBoard();drawRoute();}).observe($('board'));
  window.addEventListener('resize', resizeBoard);
  save(); render();
  if (['roundOver', 'matchOver'].includes(match.phase)) openModal('result');
})();
