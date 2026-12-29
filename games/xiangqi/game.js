(function () {
  'use strict';
  const E = window.Xiangqi, S = window.XiangqiSession, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('xiangqi.' + key, values);
  const SAVE_KEY = 'boopland-xiangqi-v1';
  if (!window.BooplandProgress) return;
  const storage = window.BooplandProgress();
  let saved = false, raw = null;
  try { raw = storage.getItem(SAVE_KEY); } catch { /* Play without persistence. */ }
  const restored = S.restore(raw);
  let session = restored || S.create();
  let selected = -1, cursor = E.index(4, 6), hintSquare = -1, timer = null, generation = 0;
  let notice = raw ? { key: restored ? 'resumed' : 'saveBad' } : null;
  const cells = [];
  const glyphs = { rK:'帥',rA:'仕',rE:'相',rH:'馬',rR:'車',rC:'炮',rP:'兵',bK:'將',bA:'士',bE:'象',bH:'馬',bR:'車',bC:'砲',bP:'卒' };
  const letters = { K:'K',A:'A',E:'E',H:'N',R:'R',C:'C',P:'P' };
  const state = () => S.current(session);
  const pieceName = p => p ? `${t(p[0] === 'r' ? 'red' : 'black')} ${t('piece' + p[1])}` : t('empty');
  const coord = n => String.fromCharCode(65 + n % 9) + (10 - Math.floor(n / 9));
  const modalOpen = () => document.querySelector('dialog[open]');
  function persist() { saved = S.save(storage, SAVE_KEY, session); }
  function cancelAI() { generation++; if (timer !== null) clearTimeout(timer); timer = null; }
  function scheduleAI() {
    cancelAI();
    if (state().turn !== 'b' || E.status(state()).over || document.hidden || modalOpen()) return;
    const ticket = generation;
    timer = setTimeout(() => {
      timer = null;
      if (ticket !== generation || document.hidden || modalOpen()) return;
      const move = E.chooseMove(state(), session.difficulty, 419 + state().ply * 137 + session.previous.length * 19);
      if (ticket !== generation || !move) return;
      commitMove(move);
    }, 180);
  }
  function commitMove(move) {
    session = S.move(session, move);
    selected = hintSquare = -1;
    notice = null;
    persist();
    render();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = cells[move.from].getBoundingClientRect();
    const target = cells[move.to].getBoundingClientRect();
    const piece = cells[move.to].querySelector('.piece');
    piece.animate?.([
      { transform: `translate(${start.x - target.x}px, ${start.y - target.y}px)`, zIndex: 3 },
      { transform: 'translate(0, 0)', zIndex: 3 }
    ], { duration: 165, easing: 'ease-out' });
  }
  function playSquare(square) {
    cursor = square;
    const s = state();
    if (s.turn !== 'r' || E.status(s).over) return;
    hintSquare = -1; notice = null;
    if (s.board[square]?.[0] === 'r') {
      selected = selected === square ? -1 : square;
    } else if (selected >= 0) {
      const move = E.legalMoves(s).find(m => m.from === selected && m.to === square);
      if (!move) notice = { key: 'illegal' };
      else {
        commitMove(move); scheduleAI(); return;
      }
    }
    render();
  }
  function drawBoard() {
    let lines = '';
    for (let y = 0; y < 10; y++) lines += `<path d="M50 ${50+y*100}H850"/>`;
    for (let x = 0; x < 9; x++) {
      const px=50+x*100;
      lines += x===0||x===8 ? `<path d="M${px} 50V950"/>` : `<path d="M${px} 50V450M${px} 550V950"/>`;
    }
    lines += '<path d="M350 50L550 250M550 50L350 250M350 750L550 950M550 750L350 950"/>';
    for(const [x,y] of [[1,2],[7,2],[1,7],[7,7],[0,3],[2,3],[4,3],[6,3],[8,3],[0,6],[2,6],[4,6],[6,6],[8,6]]) {
      for(const dx of [-1,1])for(const dy of [-1,1]) if((x>0||dx>0)&&(x<8||dx<0)) {
        const px=50+x*100+dx*13,py=50+y*100+dy*13;
        lines+=`<path d="M${px+dx*13} ${py}H${px}V${py+dy*13}"/>`;
      }
    }
    $('board-lines').innerHTML = `
      <path fill="#a57836" opacity=".053" d="M350 50h200v200H350zm0 700h200v200H350z"/>
      <g class="water">
        <path fill="#91b6a9" opacity=".25" d="M50 451h800v71q-90 26-218 18t-208 3q-97-14-187-5t-187-4z"/>
        <path fill="#a6c5bc" opacity=".29" d="M50 470q130 18 240-1t197-4q140 20 363-5v90H50z"/>
        <path id="ripples" d="M78 490q14 5 28-1t24 0m-31 13q22-5 36-1m14 23q15-5 31-2m-2-50 21-1M355 512q10 4 22-1m-53 18q20-3 44 1"/>
        <use href="#ripples" transform="rotate(180 450 500)"/>
      </g>
      <g class="grid-lines">
        <path class="frame" d="M42 42H858V958H42Z"/>
        ${lines}
        <g class="pencil-echo" transform="translate(1.8 -1)">${lines}</g>
      </g>
      <g class="river" text-anchor="middle">
        <text id="river" x="450" y="515"></text>
        <text id="west" x="256" y="517"></text><text id="east" x="644" y="517"></text>
      </g>`;
    for (let y=0;y<10;y++) {
      const row=document.createElement('div');row.className='row';row.setAttribute('role','row');
      for (let x=0;x<9;x++) {
        const n=E.index(x,y),cell=document.createElement('button');
        cell.type='button';cell.className='cell';cell.dataset.square=n;cell.setAttribute('role','gridcell');
        cell.setAttribute('aria-rowindex',y+1);cell.setAttribute('aria-colindex',x+1);
        cell.addEventListener('click',()=>playSquare(n));
        cell.addEventListener('focus',()=>{cursor=n;cells.forEach((c,k)=>{c.tabIndex=k===cursor?0:-1;});});
        cell.addEventListener('keydown',e=>{
      if (e.ctrlKey || e.altKey || e.metaKey) return;
          const shifts={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
          if (shifts[e.key]) {
            e.preventDefault(); const [dx,dy]=shifts[e.key];
            const nx=Math.max(0,Math.min(8,cursor%9+dx)),ny=Math.max(0,Math.min(9,Math.floor(cursor/9)+dy));
            cursor=E.index(nx,ny);cells[cursor].focus();
          } else if (e.key==='Enter'||e.key===' ') { e.preventDefault();if(!e.repeat)playSquare(n); }
          else if (e.key==='Escape') { selected=-1;hintSquare=-1;notice=null;render(); }
        });
        cells.push(cell);row.appendChild(cell);
      }
      $('squares').appendChild(row);
    }
  }
  function render() {
    const s=state(), legal=E.legalMoves(s), result=E.status(s,legal), last=session.moves.at(-1);
    const destinations=new Set(selected<0?[]:legal.filter(m=>m.from===selected).map(m=>m.to));
    const exposed = new Set();
    if (!result.over) for (const to of destinations) {
      const next = E.play(s, { from: selected, to });
      if (E.legalMoves(next).some(reply => reply.to === to)) exposed.add(to);
    }
    const checked=result.reason==='check'||result.reason==='mate';
    const checkedKing=checked?s.board.indexOf(s.turn+'K'):-1;
    cells.forEach((cell,n)=>{
      const p=s.board[n];
      cell.className='cell'+(p?' occupied':'')+(selected===n?' selected':'')+(destinations.has(n)?' legal'+(p?' capture':''):'')+(last&&(n===last.from||n===last.to)?' last':'')+(checkedKing===n?' in-check':'')+(hintSquare===n?' hint-cell':'');
      cell.classList.toggle('at-risk', exposed.has(n));
      cell.title = exposed.has(n) ? t('risk') : '';
      cell.tabIndex=cursor===n?0:-1;
      cell.setAttribute('aria-selected',String(selected===n));
      cell.setAttribute('aria-label',t('square',{coord:coord(n),piece:pieceName(p)})+(destinations.has(n)?', '+t('legalTarget'):'')+(exposed.has(n)?', '+t('risk'):''));
      if(cell.dataset.piece!==(p||'')) {
        cell.dataset.piece=p||'';cell.replaceChildren();
        if(p){const token=document.createElement('span');token.className='piece '+(p[0]==='r'?'red':'black');token.setAttribute('aria-hidden','true');token.textContent=glyphs[p];const tiny=document.createElement('small');tiny.textContent=letters[p[1]];token.appendChild(tiny);cell.appendChild(token);}
      }
    });
    const [west,east] = t('river').split(/\s{2,}/);
    $('river').textContent=east?'':west;
    $('west').textContent=east?west:'';
    $('east').textContent=east||'';
    $('turn').dataset.state=result.over?'finished':checked?'check':s.turn;
    $('red-player').classList.toggle('active',!result.over && s.turn==='r');
    $('black-player').classList.toggle('active',!result.over && s.turn==='b');
    $('mode-label').textContent=t(session.mode);
    $('status').textContent=result.over?t(result.winner==='r'?'won':result.winner==='b'?'lost':'draw'):t(s.turn==='r'?(checked?'checkRed':'turnRed'):(checked?'checkBlack':'thinking'));
    let message=result.over?t(result.reason):selected>=0?t('selected',{piece:pieceName(s.board[selected]),n:destinations.size}):t('select');
    if(!result.over && s.turn==='b')message='';
    if(!result.over&&notice)message=t(notice.key,notice.key==='hintMove'
      ? { ...notice.values, piece:pieceName(s.board[selected]) } : notice.values);
    if(result.over&&session.mode==='match'&&session.previous.length===2) {
      $('status').textContent=t('finishedMatch',{n:S.score(session)});
      message+=' '+t(S.score(session)>3?'matchWin':S.score(session)<3?'matchLoss':'matchDraw');
    }
    $('message').textContent=message;
    $('match').hidden=session.mode!=='match';
    $('round-label').textContent=session.mode==='match'?t('round',{n:session.previous.length+1}):'';
    $('ply-label').textContent=t('ply',{n:s.ply});
    $('difficulty-label').textContent=t(session.difficulty);
    $('score-label').textContent=session.mode==='match'?t('score',{n:S.score(session)}):'';
    $('undo').disabled=!session.moves.length;
    $('hint').disabled=result.over||s.turn!=='r';
    $('next-round').hidden=!(result.over&&session.mode==='match'&&session.previous.length<2);
    $('hint').hidden=!$('next-round').hidden;
    $('save-status').textContent=t(saved?'saved':'storageOff');
    $('save-status').parentElement.classList.toggle('warning',!saved);
    if ($('history').open) renderHistory();
    document.title=t('title');
    updateDescriptions();
  }
  const findings = new WeakMap();
  function looseAt(index) {
    const pos = session.states[index];
    if (!findings.has(pos)) findings.set(pos, E.looseCaptures(pos,session.moves[index-1].to));
    return findings.get(pos);
  }
  function openReview(at, quiz=false) {
    const start = quiz && session.states[at];
    const answers = quiz && looseAt(at);
    const feedback = new WeakMap();
    let note = '';
    PaperReview.open({
      cols:9, states:session.states, moves:session.moves, coord, name:pieceName,
      side:turn=>t(turn==='r'?'red':'black') + (note?' · '+note:''),
      legal:s=>{
        note = s===start ? t('findCapture') : feedback.get(s) || '';
        const moves = E.legalMoves(s);
        return E.status(s,moves).over ? [] : moves;
      },
      apply:(s,m)=>{
        const next=E.play(s,m);
        if (s===start) {
          const solved=answers.some(a=>a.from===m.from&&a.to===m.to);
          feedback.set(next,solved?'✓ '+t('noReply'):'↶ '+t('retryCapture'));
        }
        return next;
      },
      mark:p=>p?'<span class="piece '+(p[0]==='r'?'red':'black')+'">'+glyphs[p]+'</span>':''
    },at);
  }
  document.querySelector('[data-review]').onclick=()=>openReview(session.moves.length);
  function renderHistory(){
    const last=session.moves.at(-1);
    $('last-move').hidden=!last;
    if(last){const prev=session.states[session.states.length-2];$('last-move').textContent=t('lastMove',{piece:pieceName(prev.board[last.from]),from:coord(last.from),to:coord(last.to)});}
    const captured={r:0,b:0};
    const list = document.createDocumentFragment();
    session.moves.forEach(({from,to},n)=>{
      const {board,turn}=session.states[n];
      if(board[to]) captured[turn]++;
      const item=document.createElement('li');
      const token=document.createElement('i');
      token.className='disc '+(turn==='r'?'red':'black');
      token.textContent=glyphs[board[from]];
      token.setAttribute('aria-hidden','true');
      const label=document.createElement('span');
      label.textContent=letters[board[from][1]]+' · '+pieceName(board[from]);
      item.append(token,label,coord(from)+(board[to]?' × ':' → ')+coord(to));
      if (looseAt(n+1).length) {
        const retry=document.createElement('button');
        retry.type='button';
        retry.className='capture-study';
        retry.textContent=t('findCapture')+'  →';
        retry.onclick=()=>openReview(n+1,true);
        item.append(retry);
      }
      list.append(item);
    });
    $('move-list').replaceChildren(list);
    $('captured').textContent=t('captured',captured);
  }
  function updateDescriptions(){
    $('mode-description').textContent=t($('mode').value+'Desc');
    $('difficulty-description').textContent=t($('difficulty').value==='strong'?'aboutStrong':'aboutEasy');
  }
  function resetUI(){cancelAI();selected=-1;hintSquare=-1;notice=null;cursor=E.index(4,6);persist();render();scheduleAI();}
  $('undo').addEventListener('click',()=>{cancelAI();session=S.undo(session);resetUI();});
  $('new-game').addEventListener('click',()=>{
    cancelAI();$('mode').value=session.mode;$('difficulty').value=session.difficulty;updateDescriptions();$('settings').showModal();
  });
  $('help').addEventListener('click',()=>{cancelAI();$('rules').showModal();$('rules').scrollTop=0;});
  $('record').addEventListener('click',()=>{
    cancelAI();
    renderHistory();
    $('history').showModal();
    $('move-list').scrollTop=$('move-list').scrollHeight;
  });
  document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>$(button.dataset.close).close()));
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('close',scheduleAI));
  $('mode').addEventListener('change',updateDescriptions);$('difficulty').addEventListener('change',updateDescriptions);
  $('setup-form').addEventListener('submit',event=>{event.preventDefault();session=S.create($('mode').value,$('difficulty').value);$('settings').close();resetUI();});
  $('restart').addEventListener('click',()=>{session=S.restart(session);$('settings').close();resetUI();});
  $('next-round').addEventListener('click',()=>{const next=S.nextRound(session);if(next){session=next;resetUI();}});
  $('hint').addEventListener('click',()=>{
    const m=S.hint(session);
    if(m){selected=m.from;hintSquare=m.to;notice={key:'hintMove',values:{from:coord(m.from),to:coord(m.to)}};render();}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAI();else scheduleAI();});
  window.addEventListener('pagehide',cancelAI);
  window.addEventListener('pageshow',()=>scheduleAI());
  window.addEventListener('boopland:languagechange',render);
  drawBoard();persist();render();scheduleAI();
})();
