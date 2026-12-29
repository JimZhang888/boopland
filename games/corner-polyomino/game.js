(function () {
  'use strict';
  const E = window.CornerEngine, S = window.CornerSession, L = window.CornerLessons, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`corner.${key}`, values);
  const SAVE_KEY = 'boopland-corner-polyomino-v1', BOOK_KEY = SAVE_KEY + '-lessons';
  if (!window.BooplandProgress || !window.BooplandBook) return;
  const storage = window.BooplandBook(key => key === BOOK_KEY ? {
    merge(next, other, before, { pages }) {
      // A fresh tab has empty move lists even before its first save.
      const incoming = L.restore(JSON.stringify(other));
      pages(next.lines, incoming.lines, before.lines || L.empty().lines);
      next.best = next.best.map((line, i) => line.length ? line : incoming.best[i]);
    }
  } : {});
  const board = $('board'), ctx = board.getContext('2d'), pieceButtons = new Map();
  let match = S.create({seed:Date.now()}), session = match, book = L.empty(), chosenMap = 0;
  let selected = 'F5', orientation = 0, cursor = [4,4], pivot = 0, heat = false, review = null;
  let size = 400, timer = null, notice = null, storageOK = true, restored = false, corrupt = false;
  let focusBeforeDialog = null, pointerDown = null, fresh = true;
  const studying = () => book.current !== null;
  const lesson = () => L.courses[book.current];
  const duel = () => studying() && lesson().duel;
  const courseName = i => L.courses[i].duel?'duel':'lesson'+i;
  const objective = (i,n) => t(L.courses[i].duel?'margin':'goal',{n,total:L.courses[i].target});
  const gain = () => L.gain(book.current,session.game);
  const live = () => review?.game || session.game;
  const cache = new WeakMap();
  function area(game, player) {
    if (!cache.has(game)) cache.set(game,[]);
    const item = cache.get(game);
    return item[player] ||= E.space(game,player);
  }
  let forecast;
  function preview() {
    const game = session.game, move = currentMove();
    if (!move || game.turn || !E.validateMove(game,move).ok) return null;
    const key = JSON.stringify(move);
    if (forecast?.game !== game || forecast.key !== key) {
      forecast = { game, key, after:E.applyMove(game,move) };
    }
    return forecast.after;
  }
  const tiles = ['moss','sky'].map(name => {
    const tile = new Image();
    tile.onload = draw;
    tile.src = './' + name + '.webp';
    return tile;
  });
  const dialogs = [...document.querySelectorAll('dialog')];
  function load() {
    try {
      const raw = storage.getItem(SAVE_KEY);
      if (raw) {
        const saved = S.restore(raw);
        if (saved) { session = match = saved; restored = true; notice = {key:'restored'}; }
        else { corrupt = true; notice = {key:'damaged'}; }
      }
    } catch { storageOK = false; notice = {key:'storageUnavailable'}; }
    try {
      book = L.restore(storage.getItem(BOOK_KEY));
      if (studying()) {
        session = L.start(book.current,book.lines[book.current]);
        restored = true;
      }
    } catch { storageOK = false; notice = {key:'storageUnavailable'}; }
    fresh = !restored;
  }
  function save(manual = false) {
    book.activeDuel=!!duel();
    if (studying()) {
      const i = book.current;
      book.lines[i] = L.progress(i,session.game);
      if (session.game.status==='over' && gain()===lesson().target) book.best[i] = book.lines[i];
    } else match = session;
    try {
      if (!studying()) storage.setItem(SAVE_KEY,S.serialize(match));
      storage.setItem(BOOK_KEY,JSON.stringify(book));
      storageOK = true;
      if (manual) notice = {key:'saved'};
    } catch { storageOK = false; notice = {key:'storageUnavailable'}; }
    if (manual) renderText();
  }
  const isOpen = () => dialogs.some(dialog => dialog.open);
  const canPlay = () => !review && session.game.status === 'playing' && session.game.turn === 0 && !isOpen();
  function stopAI() { if (timer !== null) clearTimeout(timer); timer = null; }
  function openDialog(dialog) {
    stopAI(); pointerDown = null;
    focusBeforeDialog = document.activeElement;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function closeAll() { for (const d of dialogs) if (d.open) d.close(); }
  function currentMove() {
    const piece = E.BY_ID[selected];
    if (!piece) return null;
    const anchor = piece.variants[orientation][pivot];
    return {piece:selected,orientation,x:cursor[0]-anchor[0],y:cursor[1]-anchor[1]};
  }
  function choices() { return area(session.game,0).list.filter(m=>m.piece===selected); }
  function same(a,b) { return a && b && a.piece===b.piece && a.orientation===b.orientation && a.x===b.x && a.y===b.y; }
  function setMove(move, point) {
    selected = move.piece; orientation = move.orientation;
    const cells = E.moveCells(move);
    pivot = point ? Math.max(0,cells.findIndex(([x,y])=>point[0]===x && point[1]===y)) : 0;
    cursor = cells[pivot];
  }
  function selectAvailable() {
    const game = session.game;
    if (game.status === 'over' || game.turn) { selected=null; return; }
    if (!selected || game.used[0].includes(selected)) {
      const options = area(game,0).list;
      const move = studying() ? options[0] : options.slice().sort((a,b)=>E.BY_ID[b.piece].size-E.BY_ID[a.piece].size)[0];
      if (move) setMove(move);
    }
  }
  function cycle(list, point) {
    if (!list.length) return;
    const move = currentMove();
    const index = list.findIndex(m=>same(m,move));
    setMove(list[(index+1)%list.length],point);
  }
  function choosePiece(id) {
    selected = id; orientation = pivot = 0; notice = null;
    const moves = choices();
    if (moves.length && !previewVerdict().ok) {
      const distance = m => Math.abs(m.x-cursor[0])+Math.abs(m.y-cursor[1]);
      setMove(moves.sort((a,b)=>distance(a)-distance(b))[0]);
    }
    render(); announceCursor(); board.focus({preventScroll:true});
  }
  function pieceSVG(piece,pose=0) {
    const shape = piece.variants[pose], width = Math.max(...shape.map(c => c[0])) + 1;
    const height = Math.max(...shape.map(c => c[1])) + 1, unit = Math.min(12,40/width,35/height), ox = (44 - width * unit) / 2, oy = (38 - height * unit) / 2;
    const cells = shape.map(([x, y]) =>
      '<image href="./moss.webp" x="' + (ox + x * unit) + '" y="' + (oy + y * unit) + '" width="' + unit + '" height="' + unit + '"/>'
    ).join('');
    return '<svg viewBox="0 0 44 38" aria-hidden="true">' + cells + '</svg>';
  }
  function buildPieces() {
    for (const piece of E.PIECES) {
      const button = document.createElement('button');
      button.className = 'piece'; button.type = 'button'; button.dataset.piece = piece.id;
      button.innerHTML = pieceSVG(piece);
      button.addEventListener('click', () => {
        if (!canPlay()) return;
        choosePiece(piece.id);
      });
      pieceButtons.set(piece.id, button); $('pieces').append(button);
    }
  }
  function previewVerdict() {
    if (!selected) return { ok: false, reason: 'piece' };
    return E.validateMove(session.game, currentMove(), 0);
  }
  function renderText() {
    const game = live(), score = E.score(game), standings = S.standings(session);
    const human = !review && game.status === 'playing' && game.turn===0;
    const piece = E.BY_ID[selected], verdict = previewVerdict();
    const options = human ? choices() : [], after = human ? preview() : null;
    const current = area(game,0), projected = after ? area(after,0) : current;
    const idx = options.findIndex(m=>same(m,currentMove()));
    $('you-left').textContent = score.remaining[0]; $('ai-left').textContent = score.remaining[1];
    $('round').textContent = studying() ? objective(book.current,L.gain(book.current,game)) :
      t('round',{n:(review?.index ?? session.finished.length)+1,total:session.rounds});
    $('match-score').textContent = studying() ? t('courses')+' '+(book.current+1) :
      review ? t('map'+game.map) : t('points',{you:standings.points[0],ai:standings.points[1]});
    $('piece-count').textContent = t('piecesLeft',{n:21-game.used[0].length});
    $('selected').textContent = piece ? t('selection',{piece:selected,n:piece.size}) : t('noSelection');
    $('orientation').textContent = piece ? t('orientation',{n:orientation+1,total:piece.variants.length}) : '';
    if (!review) for (const p of E.PIECES) {
      const button = pieceButtons.get(p.id), used = game.used[0].includes(p.id), active = p.id===selected;
      const locked = human && !used && !current.pieces.has(p.id);
      button.classList.toggle('used',used); button.classList.toggle('selected',active);
      button.classList.toggle('locked',locked);
      button.disabled = used || !human;
      button.setAttribute('aria-pressed',String(active));
      const pose = active ? orientation : 0;
      if (+button.dataset.pose!==pose) { button.innerHTML=pieceSVG(p,pose); button.dataset.pose=pose; }
      button.title = t('pieceLabel',{piece:p.id,n:p.size,count:p.variants.length})+(locked?' · '+t('noFit'):'');
      button.setAttribute('aria-label',button.title);
    }
    $('fit').textContent = t('fit')+'  '+(idx+1)+' / '+options.length+'  ›';
    $('fit').disabled = !options.length;
    $('space').textContent = t('space')+'  '+current.cells.size+(after?' → '+projected.cells.size:'');
    $('space').setAttribute('aria-pressed',String(heat));
    $('space').disabled = !human;
    $('board-help').textContent = heat && human ? t('wash') : studying() ? t(courseName(book.current)) :
      t('boardTip');
    $('preview-status').textContent = human ? !options.length ? t('noFit') : verdict.ok ?
      t('r_valid')+' · '+t('corners')+' '+current.corners.length+' → '+projected.corners.length :
      t('r_'+verdict.reason) : t(game.status==='over'?'ended':'thinking');
    $('preview-status').className = 'preview-status '+(human && verdict.ok ? 'valid' : human ? 'invalid' : '');
    if (game.status==='playing' && game.turn===1 && game.skipped.includes(0)) $('preview-status').textContent=t('stalled');
    $('place').disabled = !human || !verdict.ok;
    $('rotate').disabled = !human || !piece; $('flip').disabled = !human || !piece; $('hint').disabled = !human;
    $('undo').disabled = !session.undo.length;
    $('results').hidden = !!review || game.status!=='over';
    $('watch').disabled = !(session.finished.length || session.game.history.length>(studying()?lesson().history.length:0));
    $('new').textContent = t(studying()?'match':'new');
    $('turn-status').textContent = notice ? t(notice.key, notice.key==='passed' ? {who:t(notice.player===0?'you':'ai')} : notice.values) :
      t(game.status==='over'?'ended':human ? studying()?courseName(book.current):game.used[0].length?'yourTurn':'r_start':'thinking');
    $('save').title = t(storageOK?'saveText':'storageUnavailable');
    $('save-notice').textContent = !storageOK?t('storageUnavailable'):corrupt?t('damaged'):match.game.history.length||restored?t('replaceNotice'):'';
    $('paused-mode').textContent = t('map'+game.map)+' · '+(studying()?t(courseName(book.current)):t(session.difficulty));
    $('resume').hidden = fresh;
    document.body.dataset.turn = review?'review':game.status==='over'?'over':human?'you':'ai';
    if ($('result-dialog').open) renderResults();
    if ($('course-dialog').open) renderCourses();
    if (review) renderTimeline();
  }
  function render() { selectAvailable(); renderText(); draw(); }
  function resize() {
    const box = $('board-frame').getBoundingClientRect();
    const pad = parseFloat(getComputedStyle($("board-frame")).paddingLeft);
    size = Math.max(70, Math.floor(Math.min(box.width,box.height)-2*pad));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    board.style.width = `${size}px`; board.style.height = `${size}px`;
    board.width = Math.round(size * dpr); board.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
  }
  function star(x, y, color) {
    const c = size / E.SIZE, cx = (x + .5) * c, cy = (y + .5) * c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = c * (i % 2 ? .13 : .31);
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.stroke();
  }
  function drawCells(cells, player, preview, valid = true) {
    const c = size / E.SIZE, set = new Set(cells.map(([x, y]) => `${x},${y}`));
    const color = preview && !valid ? '#b97963' : player === 0 ? '#9ab765' : '#84adbb';
    ctx.save();
    if (preview) ctx.globalAlpha = .63;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const [x, y] of cells) {
      if (x < 0 || y < 0 || x >= E.SIZE || y >= E.SIZE) continue;
      const px = x * c, py = y * c;
      const variation = ((x * 7 + y * 11) % 5) * .13;
      if (!preview) {
        ctx.fillStyle = '#50433020';
        ctx.fillRect(px + 2.2, py + 3, c - 2.5, c - 2.9);
      }
      if (valid && tiles[player].naturalWidth) {
        ctx.drawImage(tiles[player], px, py, c, c);
      } else {
        const wash = ctx.createLinearGradient(px,py,px+c*.4,py+c);
        wash.addColorStop(0,preview && !valid ? '#e7a991' : player === 0 ? '#c6d998' : '#b7d4d7');
        wash.addColorStop(.68,color);
        wash.addColorStop(1,preview && !valid ? '#ae6955' : player === 0 ? '#87a55c' : '#769ba9');
        ctx.fillStyle = wash;
        const radius=Math.min(4,c*.15);
        ctx.beginPath();
        ctx.roundRect(px+1.1,py+1.3,c-2.4,c-2.6,[radius,radius-variation,radius,radius*.8]);
        ctx.fill();
        ctx.strokeStyle = '#faf5d9a0';
        ctx.lineWidth = .75;
        ctx.beginPath();
        ctx.moveTo(px + c * .16, py + c * .48);
        ctx.lineTo(px + c * .20, py + c * .22);
        ctx.lineTo(px + c * .56, py + c * .18 + variation);
        ctx.stroke();
      }
      if (player === 1 || (preview && !valid)) {
        ctx.save(); ctx.beginPath(); ctx.rect(px + 2, py + 2, c - 4, c - 4); ctx.clip();
        ctx.strokeStyle = player === 1 ? '#476e815c' : '#843f3766'; ctx.lineWidth = .8;
        for (let offset = -c; offset < c * 2; offset += 6) {
          ctx.beginPath(); ctx.moveTo(px + offset, py); ctx.lineTo(px + offset - c, py + c); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.strokeStyle = preview && !valid ? '#7c3e31' : player === 0 ? '#4d6640' : '#3b6277';
      ctx.lineWidth = preview ? 1.9 : .85; ctx.setLineDash(preview ? [4, 2] : []);
      const edges = [ [0, -1, px + 1, py + 1, px + c - 1, py + 1],
        [0, 1, px + 1, py + c - 1, px + c - 1, py + c - 1],
        [-1, 0, px + 1, py + 1, px + 1, py + c - 1],
        [1, 0, px + c - 1, py + 1, px + c - 1, py + c - 1] ];
      for (const [dx, dy, a, b, ex, ey] of edges) if (!set.has(`${x + dx},${y + dy}`)) {
        ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(ex, ey); ctx.stroke();
      }
    }
    ctx.restore();
  }
  function terrain(map, x, y, c) {
    ctx.save(); ctx.translate(x*c,y*c); ctx.scale(c/32,c/32);
    ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=1.2;
    ctx.fillStyle=['','#c5dcdc','#e2c3a1','#dbac83'][map];
    ctx.fillRect(.6,.6,30.8,30.8);
    if (map===1) {
      ctx.strokeStyle='#547984';
      for (const [a,b] of [[5,13],[9,19]]) {
        ctx.beginPath(); ctx.moveTo(a,b); ctx.bezierCurveTo(a+7,b-6,a+10,b+6,a+16,b); ctx.stroke();
      }
      ctx.strokeStyle='#fffcee'; ctx.beginPath(); ctx.moveTo(14,8);ctx.lineTo(21,9);ctx.stroke();
    } else if (map===2) {
      ctx.fillStyle='#ac9885';ctx.strokeStyle='#715c4e';
      ctx.beginPath();ctx.moveTo(5,21);ctx.quadraticCurveTo(7,5,19,6);
      ctx.quadraticCurveTo(25,7,27,21);ctx.quadraticCurveTo(21,28,5,21);ctx.fill();ctx.stroke();
      ctx.strokeStyle='#ffecd4';ctx.beginPath();ctx.moveTo(11,13);ctx.quadraticCurveTo(13,8,19,9);ctx.stroke();
    } else {
      ctx.fillStyle='#ffedce';ctx.strokeStyle='#855036';
      ctx.beginPath();ctx.roundRect(6,8,20,16,2);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(7,10);ctx.lineTo(16,17);ctx.lineTo(25,10);ctx.stroke();
      ctx.fillStyle='#b65d45';ctx.beginPath();ctx.arc(16,17,2.5,0,7);ctx.fill();
    }
    ctx.restore();
  }
  function mark(x,y,c,error=false,burst=false) {
    ctx.save();ctx.translate(x*c,y*c);ctx.scale(c/32,c/32);ctx.lineCap='round';
    if (error) {
      for (const [color,width] of [['#fff6de',5],['#913e29',3]]) {
        ctx.strokeStyle=color;ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(-4,-4);ctx.lineTo(4,4);ctx.moveTo(4,-4);ctx.lineTo(-4,4);ctx.stroke();
      }
    } else {
      ctx.fillStyle='#cd592d';ctx.strokeStyle='#fffef2';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.arc(0,0,5,0,7);ctx.fill();ctx.stroke();
      if (burst) {
        ctx.strokeStyle='#c77824';ctx.lineWidth=1.7;
        for (let k=0;k<4;k++){
          ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(0,12);ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  function draw() {
    const game = live(), c = size / E.SIZE;
    ctx.clearRect(0, 0, size, size);
    const paper = ctx.createLinearGradient(0,0,size*.3,size);
    paper.addColorStop(0,'#fffaf0'); paper.addColorStop(1,'#f7e6bf');
    ctx.fillStyle = paper; ctx.fillRect(0,0,size,size);
    ctx.strokeStyle = '#7e6e5319'; ctx.lineWidth = .7;
    for (let row = 0; row < E.SIZE; row++) {
      ctx.beginPath();
      for (let col = 0; col < E.SIZE; col++) {
        const x = c * (col + .16 + ((row + col * 3) % 7) * .071);
        const y = c * (row + .14 + ((row * 5 + col) % 8) * .09);
        ctx.moveTo(x, y); ctx.lineTo(x + 1.8, y - .35);
      }
      ctx.stroke();
    }
    ctx.lineWidth = .65; ctx.strokeStyle = '#cdb48b';
    for (let i = 0; i <= E.SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * c, 0); ctx.lineTo(i * c, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * c); ctx.lineTo(size, i * c); ctx.stroke();
    }
    // A second faint pencil line makes the paper grid gently imperfect without moving it.
    ctx.strokeStyle = '#8d99741c';
    for (let i = 2; i < E.SIZE; i += 3) {
      ctx.beginPath(); ctx.moveTo(i * c + 1.4, 0); ctx.lineTo(i * c + .6, size); ctx.stroke();
    }
    game.board.forEach((v,i)=>{if(v===-2) terrain(game.map,i%14,Math.floor(i/14),c);});
    const active = !review && game.status==='playing' && !game.turn;
    if (review?.before && review.at===review.drop) {
      ctx.save();ctx.strokeStyle='#b36a47af';ctx.lineWidth=1.2;
      for (const i of area(review.before,0).cells) {
        if (game.board[i]!==-1 || area(game,0).cells.has(i)) continue;
        const x=(i%14+.5)*c,y=(Math.floor(i/14)+.5)*c;
        ctx.beginPath();
        for (const a of [-.14,0,.14]) {
          ctx.moveTo(x+(a-.18)*c,y+(a+.18)*c);
          ctx.lineTo(x+(a+.18)*c,y+(a-.18)*c);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    if (active && heat) {
      const next = preview() || game;
      ctx.fillStyle='#659a4e42';
      for (const i of area(next,0).cells) ctx.fillRect(i%14*c+1,Math.floor(i/14)*c+1,c-2,c-2);
    }
    for (const move of game.history) drawCells(E.moveCells(move),move.player,false);
    E.STARTS.forEach(([x,y],p)=>{if(!game.used[p].length) star(x,y,p===0?'#4d6640':'#3b6277');});
    const last = game.history.at(-1);
    if (last && (review || last.player===1 || !active)) {
      ctx.save(); ctx.strokeStyle = last.player?'#2f5069':'#414f1c'; ctx.lineWidth = 1.5; ctx.setLineDash([3,2]);
      for (const [x,y] of E.moveCells(last)) ctx.strokeRect(x*c+c*.15,y*c+c*.15,c*.7,c*.7);
      ctx.restore();
      if (review && review.before) for (const p of E.contacts(review.before,last,last.player).links) mark(...p,c);
    }
    if (active) {
      const legal = new Set();
      for (const m of choices()) for (const [x,y] of E.moveCells(m)) legal.add(y*14+x);
      for (const [x,y] of area(game,0).corners) {
        const fits=legal.has(y*14+x);
        ctx.fillStyle=fits?'#497133':'#fff9e9';
        ctx.strokeStyle=fits?'#3b5c2b':'#9f9673';ctx.lineWidth=1.2;
        ctx.beginPath(); ctx.arc((x+.5)*c,(y+.5)*c,c*(fits?.155:.10),0,7);ctx.fill();ctx.stroke();
        if(fits) {ctx.strokeStyle='#faffdd';ctx.beginPath();ctx.arc((x+.5)*c,(y+.5)*c,c*.09,0,7);ctx.stroke();}
      }
      const move = currentMove();
      if (move) {
        const verdict = previewVerdict(), {links,clashes} = E.contacts(game,move,0);
        drawCells(E.moveCells(move),0,true,verdict.ok);
        ctx.fillStyle = verdict.ok ? '#314b29' : '#7b392e'; ctx.strokeStyle='#fff9df'; ctx.lineWidth=1.5;
        ctx.beginPath();ctx.arc((cursor[0]+.5)*c,(cursor[1]+.5)*c,Math.max(2,c*.14),0,7);ctx.fill();ctx.stroke();
        if (verdict.ok) for(const p of links) mark(...p,c,false,true);
        else for(const p of clashes) mark(...p,c,true);
        if (!game.used[0].length) star(...E.STARTS[0],'#884c23');
      }
    }
  }
  function announceCursor() {
    const owner = session.game.board[cursor[1] * E.SIZE + cursor[0]];
    $('announcement').textContent = t('cellLabel', { row: cursor[1] + 1, col: cursor[0] + 1,
      owner: t(owner === -2 ? 'r_rock' : owner === -1 ? 'empty' : owner === 0 ? 'you' : 'ai'),
      piece: selected || t('noSelection'), reason: t(`r_${previewVerdict().reason}`) });
  }
  function transformSelected(kind) {
    if (!canPlay() || !selected) return;
    const piece = E.BY_ID[selected], shape=piece.variants[orientation];
    // Preserve the actual picked square through rotation and reflection.
    const raw = shape.map(([x,y])=>kind==='rotate'?[-y,x]:[-x,y]);
    const ax = raw[pivot][0]-Math.min(...raw.map(p=>p[0]));
    const ay = raw[pivot][1]-Math.min(...raw.map(p=>p[1]));
    orientation = piece.variants.findIndex(s=>E.shapeKey(s)===E.shapeKey(raw));
    pivot = piece.variants[orientation].findIndex(([x,y])=>x===ax && y===ay);
    notice=null; render(); announceCursor();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      pieceButtons.get(selected).querySelector('svg').animate(
        [{transform:kind==='rotate'?'rotate(-90deg)':'scaleX(-1)'},{transform:'none'}],{duration:190});
  }
  function afterMove() {
    fresh = false;
    notice = !studying() && session.game.skipped.length && session.game.status !== 'over'
      ? {key:'passed',player:session.game.skipped[0]} : null;
    save(); render();
    if(session.game.status==='over') showResults();
    else scheduleAI();
  }
  function place() {
    if(!canPlay() || !previewVerdict().ok) return;
    session=S.play(session,currentMove()); afterMove();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('you-left').animate([{transform:'scale(1.22)',color:'#985327'},{transform:'none'}],{duration:310});
    }
  }
  function scheduleAI() {
    stopAI();
    if (review || isOpen() || document.hidden || session.game.status!=='playing' || session.game.turn!==1) return;
    timer=setTimeout(()=>{
      timer=null;
      if (review || isOpen() || document.hidden || session.game.turn!==1 || session.game.status!=='playing') return;
      const move=duel()?L.reply(session.game):S.chooseAI(session);
      if(move) session=S.play(session,move);
      else session={...session,game:E.settle(session.game)};
      afterMove();
    },340);
  }
  function undo() {
    if(review || !session.undo.length) return;
    stopAI();
    const last=session.game.history[session.undo.at(-1)];
    session=S.undo(session);setMove(last);notice={key:'undone'};
    closeAll();save();render();board.focus({preventScroll:true});scheduleAI();
  }
  function hint() {
    if(!canPlay()) return;
    let move;
    if (studying()) {
      const plan=E.solve(session.game);
      if (!plan || (duel()?plan.value:plan.value+E.remaining(session.game,0)-E.remaining(session.game,1)+gain())<lesson().target) {
        notice={key:'backtrack'};renderText();return;
      }
      move=plan.line[0];
    } else move=E.chooseMove(session.game,'hard',E.rng(session.seed+session.game.history.length));
    if(!move) return;
    setMove(move); notice={key:'hintShown'};render();announceCursor();board.focus({preventScroll:true});
    pieceButtons.get(selected)?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function renderResults() {
    $('next').textContent=t(studying()?'nextLesson':'next');
    $('replay').textContent=t(studying()?'retry':'again');
    $('round-scores').replaceChildren();
    $('round-scores').hidden=studying() || session.rounds===1;
    $('overall').hidden=!studying() && session.rounds===1;
    if (studying()) {
      const solved=gain()===lesson().target;
      $('result-title').textContent=t(solved?(duel()?'won':'solved'):'short');
      $('result-kicker').textContent=t('courses')+' '+(book.current+1)+' / '+L.courses.length+' · '+t('map'+lesson().map);
      $('result-detail').textContent=objective(book.current,gain())+' · '+t(courseName(book.current));
      $('overall').textContent=solved?'✓ '+book.best.filter(a=>a.length).length+' / '+L.courses.length:t('backtrack');
      $('next').hidden=!solved || book.current+1===L.courses.length;
      return;
    }
    const result = E.score(session.game), match = S.standings(session), complete = S.complete(session);
    const key = result.winner === 0 ? 'won' : result.winner === 1 ? 'lost' : 'draw';
    const overallKey = match.winner === 0 ? 'matchWon' : match.winner === 1 ? 'matchLost' : 'matchDraw';
    $('result-title').textContent = t(complete && session.rounds === 3 ? overallKey : key);
    $('result-kicker').textContent = t('roundEnd',{n:session.finished.length+1})+' · '+t('map'+session.game.map)+' · '+t(session.difficulty);
    $('result-detail').textContent = t('resultRemaining',{you:result.remaining[0],ai:result.remaining[1]});
    $('round-scores').replaceChildren();
    [...session.finished, session.game].forEach((game, i) => {
      const score = E.score(game), row = document.createElement('div'); row.className = 'round-score';
      const label = document.createElement('span'), value = document.createElement('strong');
      label.textContent = t('roundRow', { n: i + 1 });
      value.textContent = t(score.winner === 0 ? 'won' : score.winner === 1 ? 'lost' : 'draw');
      row.append(label, value); $('round-scores').append(row);
    });
    $('overall').textContent = t('overall', { you: match.points[0], ai: match.points[1], leftYou: match.remaining[0], leftAI: match.remaining[1] });
    $('next').hidden = complete;
  }
  function showResults() { renderResults();openDialog($('result-dialog')); }
  function activate() {
    stopAI();fresh=false;selected=null;notice=null;heat=false;
    closeAll();save();render();board.focus({preventScroll:true});
    if (session.game.status==='over') showResults(); else scheduleAI();
  }
  function startLesson(i,retry=false) {
    const old=L.start(i,book.lines[i]);
    book.current=i;
    session=retry || old.game.status==='over' ? L.start(i) : old;
    activate();
  }
  function resumeMatch() {
    book.current=null;session=match;activate();
  }
  function renderCourses() {
    $('course-title').textContent=t('courses')+' · '+book.best.filter(a=>a.length).length+' / '+L.courses.length;
    $('duel-jump').textContent='↓ '+t('duel')+' · '+(L.lessons.length+1)+'–'+L.courses.length;
    $('duel-jump').onclick=()=>{
      const duel=$('lessons-list').querySelector('.duel');
      duel.focus({preventScroll:true});duel.scrollIntoView({block:'center'});
    };
    $('lessons-list').replaceChildren();
    L.courses.forEach(({map,duel},i)=>{
      if(i===L.lessons.length){
        const divider=document.createElement('p');divider.className='duel-intro';divider.textContent=t('duelInfo');
        $('lessons-list').append(divider);
      }
      const b=document.createElement('button');
      b.dataset.lesson=i;
      if(duel)b.className='duel';
      b.setAttribute('aria-pressed',String(book.current===i));
      const played=L.measure(i,book.lines[i]);
      const complete=book.best[i].length>0;
      const heading=document.createElement('strong');
      heading.textContent=(complete?'✓ ':'')+String(i+1).padStart(2,'0')+' · '+t('map'+map);
      const sub=document.createElement('small');sub.textContent=objective(i,played);
      b.append(heading,t(courseName(i)),sub);
      b.onclick=()=>startLesson(i);
      $('lessons-list').append(b);
    });
  }
  function newMatch() {
    match=S.create({map:chosenMap,difficulty:$('difficulty').value,rounds:Number($('mode').value),seed:Date.now()>>>0});
    corrupt=restored=false;resumeMatch();
  }
  function renderMaps() {
    for (const b of $('maps').children) b.setAttribute('aria-pressed',String(+b.dataset.map===chosenMap));
  }
  function buildMaps() {
    for(let n=0;n<4;n++){
      const b=document.createElement('button');
      b.dataset.map=n;
      const map=E.newGame({map:n});
      let art='<svg viewBox="0 0 70 70" aria-hidden="true"><rect x=".5" y=".5" width="69" height="69" rx="3" fill="#fff3da" stroke="#c4ae85"/>';
      for(let i=5;i<70;i+=5) art+='<path d="M'+i+' 0v70M0 '+i+'h70" stroke="#d6bf92" stroke-width=".45"/>';
      map.board.forEach((v,i)=>{
        if(v===-2) art+='<rect x="'+(i%14*5)+'" y="'+(Math.floor(i/14)*5)+'" width="5" height="5" fill="'+['','#78acbb','#a48a75','#c37754'][n]+'"/>';
      });
      b.innerHTML=art+'<circle cx="22.5" cy="22.5" r="3" fill="#627e35"/><circle cx="47.5" cy="47.5" r="3" fill="#4e7891"/></svg><span data-i18n="corner.map'+n+'"></span>';
      b.onclick=()=>{chosenMap=n;renderMaps();};$('maps').append(b);
    }
  }
  function openSetup() {
    $('difficulty').value=match.difficulty;$('mode').value=String(match.rounds);
    chosenMap=match.game.map;renderMaps();renderText();openDialog($('setup-dialog'));
    document.querySelector('.setup-scroll').scrollTop=0;
  }
  function seek(n) {
    const {states}=review;
    review.at=Math.min(states.length-1,Math.max(0,n));
    review.game=states[review.at];review.before=states[review.at-1];
    render();
  }
  function loadTimeline(index) {
    const source=session.finished[index]||session.game;
    const start=studying()?lesson().history.length:0;
    const states=[E.replay(source.history.slice(0,start),source)];
    for(const m of source.history.slice(start)) states.push(E.applyMove(states.at(-1),m));
    let drop = 0, loss = 0;
    for (let i=1;i<states.length;i++) {
      const delta = area(states[i-1],0).cells.size - area(states[i],0).cells.size;
      if (delta>loss) { drop=i; loss=delta; }
    }
    review={index,states,drop,loss};seek(states.length-1);
  }
  function renderTimeline() {
    const {game,before,at,states,index}=review;
    const m=before?game.history.at(-1):null;
    $('drop').hidden=!review.loss;
    $('drop').textContent=t('drop')+' · −'+review.loss;
    $('drop').setAttribute('aria-pressed',String(at===review.drop));
    $('which').replaceChildren(...[...session.finished,session.game].map((_,i)=>new Option(t('roundRow',{n:i+1}),i)));
    $('which').value=index;$('which').hidden=session.finished.length===0;
    $('caption').textContent=at+' / '+(states.length-1)+' · '+(m?t(m.player?'ai':'you')+' '+m.piece+'  +'+E.BY_ID[m.piece].size:t('first'));
    $('seek').max=states.length-1;$('seek').value=at;
    $('rewind').disabled=$('prev').disabled=!at;
    $('forward').disabled=$('last').disabled=at===states.length-1;
    $('swing').textContent=[0,1].map(p=>{
      const was=area(before||game,p),now=area(game,p);
      return t(p?'ai':'you')+' · '+t('space')+' '+was.cells.size+' → '+now.cells.size+' · '+t('corners')+' '+was.corners.length+' → '+now.corners.length;
    }).join('\n');
    $('board-help').textContent=before && at===review.drop?t('lostCells'):game.status==='over'?t('r_over'):game.skipped.length?t('passed',{who:t(game.skipped[0]?'ai':'you')}):t('timeline');
  }
  function toggleTimeline(active) {
    closeAll();stopAI();
    document.querySelector('.workbench').hidden=active;
    $('timeline').hidden=!active;
    document.querySelector('.footer').hidden=active;
    for(const id of ['new','courses','pause']) $(id).hidden=active;
    if(active) {
      loadTimeline(session.finished.length);$('seek').focus({preventScroll:true});
    } else {
      review=null;render();scheduleAI();board.focus({preventScroll:true});
    }
    resize();
  }
  function aim(event,initial=false) {
    if (!canPlay()) return;
    const rect=board.getBoundingClientRect();
    const point=[event.clientX-rect.left,event.clientY-rect.top].map(n=>Math.min(13,Math.max(0,Math.floor(n*14/rect.width))));
    if(!initial && point[0]===cursor[0] && point[1]===cursor[1]) return;
    const moves=initial ? choices().filter(m=>E.moveCells(m).some(([x,y])=>point[0]===x && point[1]===y)) : [];
    if(moves.length && area(session.game,0).corners.some(([x,y])=>x===point[0] && y===point[1])) {
      const samePose=moves.filter(m=>m.orientation===orientation);
      if (samePose.length && !moves.some(m=>same(m,currentMove()))) setMove(samePose[0],point);
      else cycle(moves,point);
    } else cursor=point;
    notice=null;renderText();draw();announceCursor();
  }
  board.addEventListener('pointerdown', event=>{
    if(!canPlay() || !event.isPrimary || event.button!==0) return;
    event.preventDefault();pointerDown=event.pointerId;board.setPointerCapture(pointerDown);
    board.focus({preventScroll:true});aim(event,true);
  });
  board.addEventListener('pointermove',event=>{if(pointerDown===event.pointerId) aim(event);});
  board.addEventListener('lostpointercapture',()=>{pointerDown=null;});
  board.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (isOpen() || review) return;
    const key = event.key.toLowerCase(), delta = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[key];
    if (delta && canPlay()) {
      event.preventDefault(); cursor = cursor.map((n, i) => Math.min(13, Math.max(0, n + delta[i])));
      notice = null; renderText(); draw(); announceCursor();
    } else if (['r', 'f', 'h', 'u', 'enter', ' ', '[', ']'].includes(key)) {
      event.preventDefault();
      if (event.repeat && (key === 'enter' || key === ' ' || key === 'u' || key === 'h')) return;
      if (key === 'r') transformSelected('rotate'); else if (key === 'f') transformSelected('flip');
      else if (key === 'h') hint(); else if (key === 'u') undo(); else if (key === 'enter' || key === ' ') place();
      else if (canPlay()) {
        const available = E.PIECES.filter(p => !session.game.used[0].includes(p.id));
        const index = available.findIndex(p => p.id === selected), step = key === '[' ? -1 : 1;
        choosePiece(available[(index + step + available.length) % available.length].id);
        render(); announceCursor(); pieceButtons.get(selected).scrollIntoView({ block: 'nearest' });
      }
    }
  });
  $('rotate').onclick=()=>transformSelected('rotate');
  $('flip').onclick=()=>transformSelected('flip');
  $('fit').onclick=()=>{cycle(choices());notice=null;render();announceCursor();};
  $('space').onclick=()=>{heat=!heat;notice=null;render();};
  $('hint').onclick=hint;$('place').onclick=place;
  $('undo').onclick=undo;$('save').onclick=()=>save(true);
  $('new').onclick=()=>studying()?resumeMatch():openSetup();
  $('help').onclick=()=>openDialog($('help-dialog'));
  $('pause').onclick=()=>openDialog($('pause-dialog'));
  $('continue').onclick=()=>$('pause-dialog').close();
  $('courses').onclick=$('lessons').onclick=()=>{renderCourses();openDialog($('course-dialog'));};
  $('match').onclick=resumeMatch;
  $('start').onclick=newMatch;$('resume').onclick=()=>$('setup-dialog').close();
  $('results').onclick=showResults;$('review').onclick=()=>$('result-dialog').close();
  $('replay').onclick=()=>{if(studying()) startLesson(book.current,true);else {closeAll();openSetup();}};
  $('next').onclick=()=>{
    if(studying()) {startLesson(book.current+1);return;}
    if(session.game.status!=='over'||S.complete(session)) return;
    session=S.nextRound(session);activate();
  };
  $('watch').onclick=$('analyse').onclick=()=>toggleTimeline(true);
  $('drop').onclick=()=>seek(review.drop);
  $('live').onclick=()=>toggleTimeline(false);
  $('which').onchange=()=>loadTimeline(+$('which').value);
  $('seek').oninput=()=>seek(+$('seek').value);
  $('rewind').onclick=()=>seek(0);$('prev').onclick=()=>seek(review.at-1);
  $('forward').onclick=()=>seek(review.at+1);$('last').onclick=()=>seek(review.states.length-1);
  for (const d of dialogs) {
    d.querySelector('.close').onclick=()=>d.close();
    d.addEventListener('close',()=>{
      render();scheduleAI();
      if(!isOpen() && !review && document.activeElement===document.body)
        (focusBeforeDialog?.closest('dialog')?board:focusBeforeDialog)?.focus({preventScroll:true});
    });
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stopAI();else scheduleAI();});
  window.addEventListener('pagehide',()=>{stopAI();if(!fresh) save();});
  window.addEventListener('pageshow',scheduleAI);
  window.addEventListener('boopland:languagechange',()=>{render();if(canPlay()) announceCursor();});
  load(); buildPieces(); buildMaps(); I.apply(); render();
  new ResizeObserver(resize).observe($('board-frame'));
  window.addEventListener('resize',resize); resize();
  if(!restored) openSetup();
  else if(session.game.status==='over') showResults();
  else scheduleAI();
})();
