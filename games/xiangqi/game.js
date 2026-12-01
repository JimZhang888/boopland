(function () {
  'use strict';
  const E = window.Xiangqi, S = window.XiangqiSession, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('xiangqi.' + key, values);
  const SAVE_KEY = 'boopland-xiangqi-v1';
  let storage = null, saved = false, raw = null;
  try { storage = window.localStorage; raw = storage.getItem(SAVE_KEY); } catch { /* Play without persistence. */ }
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
  const modalOpen = () => $('settings').open || $('rules').open;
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
      session = S.move(session, move); selected = -1; hintSquare = -1; notice = null;
      persist(); render();
    }, 180);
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
        session = S.move(session, move); selected = -1; persist(); render(); scheduleAI(); return;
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
    $('board-lines').innerHTML = `<g>${lines}</g><g class="pencil-echo" transform="translate(2 -1)">${lines}</g><text id="river" class="river" x="450" y="510" text-anchor="middle"></text>`;
    for (let y=0;y<10;y++) {
      const row=document.createElement('div');row.className='row';row.setAttribute('role','row');
      for (let x=0;x<9;x++) {
        const n=E.index(x,y),cell=document.createElement('button');
        cell.type='button';cell.className='cell';cell.dataset.square=n;cell.setAttribute('role','gridcell');
        cell.setAttribute('aria-rowindex',y+1);cell.setAttribute('aria-colindex',x+1);
        cell.addEventListener('click',()=>playSquare(n));
        cell.addEventListener('focus',()=>{cursor=n;cells.forEach((c,k)=>{c.tabIndex=k===cursor?0:-1;});});
        cell.addEventListener('keydown',e=>{
          const shifts={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
          if (shifts[e.key]) {
            e.preventDefault(); const [dx,dy]=shifts[e.key];
            const nx=Math.max(0,Math.min(8,cursor%9+dx)),ny=Math.max(0,Math.min(9,Math.floor(cursor/9)+dy));
            cursor=E.index(nx,ny);cells[cursor].focus();
          } else if (e.key==='Enter'||e.key===' ') { e.preventDefault();playSquare(n); }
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
    const checked=result.reason==='check'||result.reason==='mate';
    const checkedKing=checked?s.board.indexOf(s.turn+'K'):-1;
    cells.forEach((cell,n)=>{
      const p=s.board[n];
      cell.className='cell'+(p?' occupied':'')+(selected===n?' selected':'')+(destinations.has(n)?' legal'+(p?' capture':''):'')+(last&&(n===last.from||n===last.to)?' last':'')+(checkedKing===n?' in-check':'')+(hintSquare===n?' hint-cell':'');
      cell.tabIndex=cursor===n?0:-1;
      cell.setAttribute('aria-selected',String(selected===n));
      cell.setAttribute('aria-label',t('square',{coord:coord(n),piece:pieceName(p)})+(destinations.has(n)?', '+t('legalTarget'):''));
      if(cell.dataset.piece!==(p||'')) {
        cell.dataset.piece=p||'';cell.replaceChildren();
        if(p){const token=document.createElement('span');token.className='piece '+(p[0]==='r'?'red':'black');token.setAttribute('aria-hidden','true');token.textContent=glyphs[p];const tiny=document.createElement('small');tiny.textContent=letters[p[1]];token.appendChild(tiny);cell.appendChild(token);}
      }
    });
    $('river').textContent=t('river');
    $('mode-label').textContent=t(session.mode);
    $('status').textContent=result.over?t(result.winner==='r'?'won':result.winner==='b'?'lost':'draw'):t(s.turn==='r'?(checked?'checkRed':'turnRed'):(checked?'checkBlack':'thinking'));
    let message=result.over?t(result.reason):selected>=0?t('selected',{piece:pieceName(s.board[selected]),n:destinations.size}):t('select');
    if(!result.over&&notice)message=t(notice.key,notice.values);
    if(result.over&&session.mode==='match'&&session.previous.length===2) {
      $('status').textContent=t('finishedMatch',{n:S.score(session)});
      message+=' '+t(S.score(session)>3?'matchWin':S.score(session)<3?'matchLoss':'matchDraw');
    }
    $('message').textContent=message;
    $('round-label').textContent=session.mode==='match'?t('round',{n:session.previous.length+1}):t('player');
    $('ply-label').textContent=t('ply',{n:s.ply});
    $('difficulty-label').textContent=t(session.difficulty);
    $('score-label').textContent=session.mode==='match'?t('score',{n:S.score(session)}):t('opponent');
    $('undo').disabled=!session.moves.length;
    $('hint').disabled=result.over||s.turn!=='r';
    $('next-round').hidden=!(result.over&&session.mode==='match'&&session.previous.length<2);
    if(last){const prev=session.states[session.states.length-2];$('last-move').textContent=t('lastMove',{piece:pieceName(prev.board[last.from]),from:coord(last.from),to:coord(last.to)});}else $('last-move').textContent=t('select');
    const captured={r:0,b:0};
    session.moves.forEach((m,n)=>{if(session.states[n].board[m.to])captured[session.states[n].turn]++;});
    $('captured').textContent=t('captured',captured);
    $('save-status').textContent=t(saved?'saved':'storageOff');
    document.title=t('title');
    updateDescriptions();
  }
  function updateDescriptions(){
    $('mode-description').textContent=t($('mode').value+'Desc');
    $('difficulty-description').textContent=t($('difficulty').value==='strong'?'aboutStrong':'aboutEasy');
  }
  function fitBoard(){
    const rect=$('board-area').getBoundingClientRect();
    const width=Math.floor(Math.min(rect.width-16,(rect.height-16)*.9));
    $('board').style.width=Math.max(90,width)+'px';$('board').style.height=Math.max(100,width/.9)+'px';
  }
  function resetUI(){cancelAI();selected=-1;hintSquare=-1;notice=null;cursor=E.index(4,6);persist();render();scheduleAI();}
  $('undo').addEventListener('click',()=>{cancelAI();session=S.undo(session);resetUI();});
  $('new-game').addEventListener('click',()=>{
    cancelAI();$('mode').value=session.mode;$('difficulty').value=session.difficulty;updateDescriptions();$('settings').showModal();
  });
  $('help').addEventListener('click',()=>{cancelAI();$('rules').showModal();});
  document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>$(button.dataset.close).close()));
  for(const id of ['settings','rules'])$(id).addEventListener('close',()=>scheduleAI());
  $('mode').addEventListener('change',updateDescriptions);$('difficulty').addEventListener('change',updateDescriptions);
  $('setup-form').addEventListener('submit',event=>{event.preventDefault();session=S.create($('mode').value,$('difficulty').value);$('settings').close();resetUI();});
  $('restart').addEventListener('click',()=>{session=S.restart(session);$('settings').close();resetUI();});
  $('next-round').addEventListener('click',()=>{const next=S.nextRound(session);if(next){session=next;resetUI();}});
  $('hint').addEventListener('click',()=>{
    if(state().turn!=='r'||E.status(state()).over)return;
    const m=E.chooseMove(state(),'strong',71+state().ply);
    if(m){selected=m.from;hintSquare=m.to;notice={key:'hintMove',values:{piece:pieceName(state().board[m.from]),from:coord(m.from),to:coord(m.to)}};render();}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAI();else scheduleAI();});
  window.addEventListener('pagehide',cancelAI);
  window.addEventListener('pageshow',()=>scheduleAI());
  window.addEventListener('boopland:languagechange',()=>{notice=null;render();requestAnimationFrame(fitBoard);});
  drawBoard();persist();render();
  new ResizeObserver(fitBoard).observe($('board-area'));fitBoard();scheduleAI();
})();
