(() => {
  'use strict';
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook({
    pages: ['sessions'], sets: ['completed'], groups: [['previous']],
    merge(next,other) {
      if (next.current?.startsWith('day-') && other.current === 'day-'+E.dayKey()) next.current=other.current;
    }
  });
  const E = window.GardenEngine, levels = window.GardenLevels, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`garden.${key}`, values);
  const storageKey = 'boopland-skyscraper-garden-v1';
  let raw = null, storageAvailable = true;
  try { raw = saves.getItem(storageKey); } catch { storageAvailable = false; }
  let today = E.dailyLevel(levels.daily);
  const archive = E.restoreArchive(raw, [...levels,today]);
  const mainCount = () => archive.completed.filter(id => !id.startsWith('day-')).length;
  let side = 'left', guide = 0, analysisPage = 0, sampleValue = 0, reviewStep = 0, reviewingPrevious = false;
  let previous = null;
  try {
    const last = JSON.parse(raw)?.previous;
    const puzzle = [...levels,today].find(p => p.id === last?.levelId);
    if (puzzle) previous = E.restoreSession(puzzle,last);
  } catch {}
  archive.previous = previous;
  if (window.BooplandFeed) archive.current = levels[window.BooplandFeed.pick(levels.length)].id;
  let level = [...levels,today].find(l => l.id === archive.current), state = archive.sessions[level.id];
  let message = { key: state.history.length || state.elapsed ? 'resumed' : 'statusDefault', values: { size: level.size } };
  let showErrors = false, activeDialog = null, previousFocus = null;
  const modal = $('modal'), board = $('board');
  const formatTime = seconds => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
  function save() {
    archive.current = level.id;
    archive.sessions[level.id] = state;
    try {
      saves.setItem(storageKey, JSON.stringify(archive));
      if (!storageAvailable && message.key === 'storageOff') message = { key: 'statusDefault', values: { size:level.size } };
      storageAvailable = true;
      $('offline').hidden = true;
    }
    catch { if (storageAvailable) message = { key: 'storageOff' }; storageAvailable = false; $('offline').hidden=false; }
  }
  function setMessage(key, values = {}) { message = { key, values }; }
  function paragraph(key, values, className) {
    const p = document.createElement('p'); p.textContent = t(key, values); if (className) p.className = className; return p;
  }
  function button(text, action, className) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
    if (className) b.className = className;
    b.addEventListener('click', action); return b;
  }
  // One window row per floor, from the same drawing in the field guide and grid.
  function tower(height) {
    const roof = 89 - height * 13;
    const windows = Array.from({ length:height }, (_, i) =>
      `<g transform="translate(0 ${roof + 4 + i * 13})">
        <path d="M6 1l7-.2v8H6z M17 1h7v8h-7z" fill="#fff9df" stroke="#775534" stroke-width=".9"/>
        <path d="M6.5 2h6m5 0h6" stroke="#b7c7af" stroke-width="1.6"/>
        <path d="M5 9.7h9m2 0h9" stroke="#78412685" stroke-width="1"/>
      </g>`
    ).join('');
    return `<svg viewBox="0 0 36 96" class="tower" aria-hidden="true" data-height="${height}">
      <ellipse cx="17" cy="91" rx="16" ry="2.2" fill="#85674635"/>
      <g stroke="#856341" stroke-width="1.15" stroke-linejoin="round">
        <path d="M2 91L2 ${roof}l5-4 27 .4-.3 ${90-roof}L29 91Z" fill="var(--wall)"/>
        <rect x="3" y="${roof}" width="26" height="${91-roof}" fill="url(#facade-wash)" stroke="none"/>
        <rect x="3" y="${roof}" width="26" height="${91-roof}" fill="url(#brick-hatch)" stroke="none"/>
        <path d="M29 91V${roof}l5-4-.3 ${90-roof}Z" fill="#78462d38"/>
        <path d="M2 ${roof}l5-4 27 .4-5 4Z" fill="#fff1c1"/>
        <path d="M4 89l-.2 ${roof-87}h23" fill="none" stroke="#fff5cf9e"/>
        <path d="M3 ${roof + 1}h25v3H3Z" fill="#643f232e" stroke="none"/>
        ${windows}
        <path d="M4 91q-4-2-2-5 3-2 4 1 4-2 5 4Z" fill="#91ac56" stroke="#637747" stroke-width=".7"/>
      </g>
    </svg>`;
  }
  // The wren at the near end follows each skyline. A crosshatched canopy
  // extends to the next plot at the height of the tallest roof so far.
  const watcher = `<svg class="wren" viewBox="0 0 82 91" aria-hidden="true">
    <ellipse cx="39" cy="84" rx="33" ry="4" fill="#80553421"/>
    <g stroke="#685037" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path fill="none" d="M32 72l-2 10 6 2m8-12 3 10 7 1m-24-1-5 2m22-2-4 2"/>
      <path fill="#9d7150" d="M24 56L3 39q-3 12 13 25L5 60q1 8 17 11"/>
      <path fill="#edb365" d="M16 47C17 19 51 10 62 36q4 8 1 16c7 30-53 38-47-5Z"/>
      <path fill="#fff2cf" stroke="none" d="M61 34Q39 28 42 47C25 53 24 74 38 76q30-1 24-25z"/>
      <path fill="#b37a4d" d="M32 49Q18 48 11 68q11 3 21-3 10-9 0-16Z"/>
      <path d="M17 65l10-7m-6 8 9-6M28 34l-5 5m7-2-3 4" stroke="#ffdc9e" fill="none"/>
      <path fill="#d47b3f" d="M61 41l12 4-11 4"/>
      <path fill="#8eaa71" d="M12 31Q16 7 42 11q15 3 18 15L71 30q-7 6-24 2-21-6-35-1Z"/>
      <path fill="none" d="M36 12Q24 18 25 28m-10-3q14-4 43 2M32 11Q28 6 36 7"/>
      <path stroke="#fff0c2" stroke-dasharray="2 3" d="M16 27q14-4 36 1" fill="none"/>
      <ellipse cx="54" cy="40" rx="3.4" ry="4.1" fill="#453423" class="blink"/>
      <circle cx="55" cy="39" r="1.3" fill="white" stroke="none"/>
      <ellipse cx="49" cy="48" rx="5" ry="2.8" fill="#ec956b" stroke="none"/>
      <path d="M39 59q3 3 5 0m2 4 4 1 3-3" fill="none" stroke="#ceaa71"/>
    </g></svg>`;
  const isColumn=s=>s==='top'||s==='bottom';
  const lineIndex=s=>isColumn(s)?state.selected%level.size:Math.floor(state.selected/level.size);
  const positions=(s,i)=>E.lineAt(level.givens.map((_,j)=>j),level.size,s,i);
  function chapterName(ch) {return ch<3 ? t('chapter'+ch) : t(ch<6?'oneSide':'middle')+' '+['Ⅰ','Ⅱ','Ⅲ'][ch%3];}
  function sky(values,cells) {
    const trace=E.trace(values);
    return watcher+trace.map(({value,blockedBy,seen},i)=>{
      const tag=cells?'button':'span';
      const label=value ? (seen ? t('height',{value})+' ✓' : t('blocked',{value,by:blockedBy})) : t('empty');
      const selected=cells && cells[i]===state.selected;
      return `<${tag} class="plot${value&&!seen?' shade':''}${selected?' pick':''}" style="--delay:${130*i}ms;--h:${blockedBy?(11+13*blockedBy)/96*100:0}%"
        ${cells?`data-plot="${cells[i]}" aria-pressed="${selected}"`:''} title="${label}" aria-label="${label}">
        <span class="building">${value?tower(value):'<i></i>'}${blockedBy?'<b></b>':''}</span>
        <strong>${value||'·'}${value?seen?'✓':'×':''}</strong></${tag}>`;
    }).join('');
  }
  function renderView(boardData=state.board){
    const line=lineIndex(side), cells=positions(side,line), values=cells.map(i=>boardData[i]);
    const target=level.clues[side][line]||'·';
    $('panorama').innerHTML=sky(values,cells);
    const count=E.visible(values);
    $('panorama').querySelectorAll('[data-plot]').forEach(b=>{
      const i=+b.dataset.plot;
      b.classList.toggle('movable',!!boardData[i]&&!level.givens[i]&&state.status!=='won');
      if(b.classList.contains('movable'))b.title+=' · '+t('swapTip');
    });
    $('panorama').querySelectorAll('[data-plot]').forEach(b=>b.setAttribute('aria-label',loc(+b.dataset.plot)+' '+b.title));
    $('replay').textContent=`▶ ${t(side)} ${line+1}   ${count} / ${target}`;
    $('replay').title=t('viewTip');
    $('replay').setAttribute('aria-label',t('viewTip')+' '+$('replay').textContent);
    $('reverse').title=t('reverse');
  }


  function renderTimer() {
    $('timer').textContent = formatTime(state.elapsed);
    $('timer').setAttribute('aria-label', t('time', { time: formatTime(state.elapsed) }));
  }
  function render() {
    const focusInBoard = board.contains(document.activeElement), focusedValue = document.activeElement?.closest('#keypad [data-value]')?.dataset.value, n = level.size;
    const report = E.analyze(level, state.board), conflicts = new Set(report.conflicts);
    document.title = t('pageTitle');
    $('chapter-name').textContent = level===today ? `${t('daily')} · ${today.id.slice(4)} · ${n}×${n}` : `${chapterName(level.chapter)} · ${t('stage',{number:level.number})} · ${n}×${n}`;
    $('daily').classList.toggle('today',level===today);
    $('daily').classList.toggle('finished',archive.completed.includes('day-'+E.dayKey()));
    $('offline').title = t('storageOff');
    $('offline').setAttribute('aria-label',t('storageOff'));
    $('levels').setAttribute('aria-label', t('levels'));
    $('progress').textContent = `${mainCount()}/72`;
    $('progress').setAttribute('aria-label', t('progress', { done: mainCount() }));
    $('rule-short').textContent = t('ruleShort', { size: n });
    $('input-mode').textContent = t(state.notesMode ? 'noteMode' : 'entryMode');
    $('selection').textContent = t('selection', { row: Math.floor(state.selected / n) + 1, col: state.selected % n + 1 });
    $('notes').setAttribute('aria-pressed', String(state.notesMode));
    $('undo').disabled = !state.history.length;
    $('hint').disabled = state.status === 'won';
    $('erase').disabled = Boolean(level.givens[state.selected]) || state.status === 'won';
    $('status').textContent = t(state.status === 'won' ? 'wonStatus' : message.key, message.values);
    $('status').classList.toggle('error', ['conflictStatus','dead'].includes(message.key) && state.status !== 'won');
    renderTimer();
    renderView();
    const focusSide = document.activeElement?.closest('.clue');
    board.style.setProperty('--tracks', n + 2);
    const fragment = document.createDocumentFragment();
    function corner() {
      if(!fragment.childNodes.length) {
        const b=button('',()=>openDialog('zoom'),'zoom');
        b.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M16 16l6 6M6 10h8m-4-4v8"/></svg>';
        b.title=t('zoom'); b.setAttribute('aria-label',t('zoom'));fragment.append(b);return;
      }
      const el=document.createElement('span');el.className='corner';el.setAttribute('aria-hidden','true');fragment.append(el);
    }
    const viewSide=side;
    function clue(side, index) {
      const val = level.clues[side][index], el = document.createElement('button');
      const line = E.lineAt(state.board, n, side, index), full = line.every(Boolean), wrong = full && E.visible(line) !== val;
      el.className = `clue side-${side}${!val ? ' omitted' : full && !wrong ? ' matched' : showErrors && wrong ? ' wrong' : ''}`;
      el.dataset.side = side; el.dataset.line = index;
      const chosen = side===viewSide && index===lineIndex(side);
      el.classList.toggle('watching',chosen);
      el.setAttribute('aria-pressed',String(chosen));
      el.type='button';
      el.setAttribute('aria-label', val ? t('clueLabel', { side: t(side), index: index + 1, value: val, state: t(full ? wrong ? 'clueWrong' : 'clueMatched' : 'cluePending') }) : t('omitted', { side: t(side), index: index + 1 }));
      const number = document.createElement('span'); number.textContent = val || '·'; number.setAttribute('aria-hidden', 'true');
      if (val) {
        const arrow = document.createElement('small'); arrow.textContent = { top: '↓', right: '←', bottom: '↑', left: '→' }[side]; arrow.setAttribute('aria-hidden', 'true');
        if (side === 'top' || side === 'left') el.append(number, arrow); else el.append(arrow, number);
      } else el.append(number);
      fragment.append(el);
    }
    corner(); for (let c = 0; c < n; c++) clue('top', c); corner();
    for (let r = 0; r < n; r++) {
      clue('left', r);
      for (let c = 0; c < n; c++) {
        const index = r * n + c, value = state.board[index], cell = document.createElement('button');
        cell.type = 'button'; cell.className = 'cell'; cell.dataset.cell = index; cell.tabIndex = index === state.selected ? 0 : -1;
        cell.classList.toggle('first-row', r === 0); cell.classList.toggle('first-col', c === 0);
        cell.classList.toggle('fixed', Boolean(level.givens[index])); cell.classList.toggle('selected', index === state.selected);
        cell.classList.toggle('related', r === Math.floor(state.selected / n) || c === state.selected % n);
        cell.classList.toggle('same', Boolean(value) && value === state.board[state.selected]);
        cell.classList.toggle('conflict', conflicts.has(index));
        cell.classList.toggle('in-view', isColumn(side) ? c===lineIndex(side) : r===lineIndex(side));
        cell.setAttribute('aria-pressed', String(index === state.selected));
        const noteValues = Array.from({ length: n }, (_, j) => j + 1).filter(v => state.notes[index] & (1 << v));
        cell.setAttribute('aria-label', t('cellLabel', { row: r + 1, col: c + 1, value: value ? t('height', { value }) : noteValues.length ? t('noteValues', { values: noteValues.join(', ') }) : t('empty'), extra: [level.givens[index] && t('fixed'), conflicts.has(index) && t('conflict')].filter(Boolean).join(' ') }));
        if (value) { cell.textContent = value; cell.dataset.height = value; cell.insertAdjacentHTML('afterbegin', tower(value)); }
        else if (noteValues.length) {
          const notes = document.createElement('span'); notes.className = 'note-grid'; notes.setAttribute('aria-hidden', 'true');
          for (let v = 1; v <= n; v++) { const note = document.createElement('span'); note.textContent = noteValues.includes(v) ? v : ''; notes.append(note); }
          cell.append(notes);
        }
        fragment.append(cell);
      }
      clue('right', r);
    }
    corner(); for (let c = 0; c < n; c++) clue('bottom', c); corner();
    board.replaceChildren(fragment);
    $('keypad').style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`;
    $('keypad').replaceChildren(...Array.from({ length: n }, (_, i) => {
      const b = button(String(i + 1), () => act({ type: 'input', value: i + 1 }), state.notesMode ? 'note-key' : '');
      b.dataset.value = i + 1;
      if (!state.notesMode) b.insertAdjacentHTML('afterbegin', tower(i + 1));
      b.setAttribute('aria-label', state.notesMode ? t('noteValues', { values: i + 1 }) : t('height', { value: i + 1 }));
      b.disabled = Boolean(level.givens[state.selected]) || state.status === 'won' || Boolean(state.notesMode && state.board[state.selected]); return b;
    }));
    if (focusSide) board.querySelector(`[data-side="${focusSide.dataset.side}"][data-line="${focusSide.dataset.line}"]`)?.focus({preventScroll:true});
    else if (focusInBoard) board.querySelector(`[data-cell="${state.selected}"]`)?.focus({ preventScroll: true });
    else if (focusedValue) $('keypad').querySelector(`[data-value="${focusedValue}"]`)?.focus({ preventScroll: true });
    resizeBoard();
  }
  function resizeBoard() {
    const rect = $('board-area').getBoundingClientRect(), size = Math.max(0, Math.min(rect.width, rect.height, 690));
    $('board-area').style.setProperty('--board-px', `${size}px`);
    $('board-area').style.setProperty('--cell-px', `${size / (level.size + 2)}px`);
  }
  function recordWin() { if (!archive.completed.includes(level.id)) archive.completed.push(level.id); }
  function act(action) {
    // Keyboard edits and a second touch must not leave a stale swap preview.
    cancelLift();
    const before = state;
    if (action.type==='restart' && (state.history.length || state.board.some((v,i)=>v!==level.givens[i]))) {
      archive.previous = previous = state;
    }
    state = E.reduceSession(level, state, action);
    if (action.type==='select' && !['viewTip','statusDefault','storageOff'].includes(message.key)) setMessage('statusDefault',{size:level.size});
    if (action.type === 'select' || action.type === 'notes') { save(); render(); return; }
    if (action.type === 'pencil') setMessage('noteValues',{values:E.inspect(level,state.board,state.selected).common.join(', ')});
    if (action.type === 'check') {
      showErrors = true;
      const report = E.analyze(level, state.board);
      const dead = report.valid && E.solve(level,1,state.board).length===0;
      if (dead) { state={...state,status:'needs-work'}; setMessage('dead'); }
      else setMessage(report.valid ? 'clearStatus' : 'conflictStatus', { filled: report.filled, total: level.size ** 2, duplicates: report.conflicts.length, clues: report.badClues.length });
    } else if (action.type === 'hint' && state !== before) {
      setMessage('hintStatus', { row: Math.floor(state.selected / level.size) + 1, col: state.selected % level.size + 1, value: state.board[state.selected] });
    } else if (action.type === 'undo' && state !== before) setMessage('undoStatus');
    else if (action.type === 'restart') { showErrors = false; setMessage('restarted'); }
    else if (action.type === 'swap' || action.type === 'input' && state!==before && action.value && !state.notesMode) setMessage('swapTip');
    else if (action.type === 'input' && state !== before) setMessage('statusDefault', { size: level.size });
    if (state.status === 'won') recordWin();
    save(); render();
    if (state.status === 'won' && before.status !== 'won') openDialog('win');
  }
  function switchLevel(id) {
    save();
    const target = [...levels,today].find(l => l.id === id);
    if (storageAvailable && level.id !== id) {
      try {
        const fresh=E.restoreArchive(saves.getItem(storageKey),[target]);
        archive.sessions[id]=fresh.sessions[id];
        if(fresh.completed.includes(id)&&!archive.completed.includes(id))archive.completed.push(id);
      } catch { /* The local garden is still playable. */ }
    }
    level = target; side='left'; state = archive.sessions[id] || E.createSession(level); showErrors = false;
    setMessage(state.history.length || state.elapsed ? 'resumed' : level===today ? 'daily' : 'loaded', { number: level.number });
    closeDialog(); save(); render();
    if (state.status === 'won') openDialog('win');
  }
  function closeDialog() {
    if (modal.open) modal.close();
    activeDialog = null;
  }
  function openDialog(type) {
    cancelLift();
    if (!modal.open) previousFocus = document.activeElement;
    activeDialog = type; renderDialog();
    if (!modal.open) modal.showModal();
    $('modal-body').scrollTop=0;
  }
  function renderDialog() {
    const body = $('modal-body'), actions = $('modal-actions'); body.replaceChildren(); actions.replaceChildren();
    const addAction = (key, fn, primary = false) => actions.append(button(t(key), fn, primary ? 'primary' : ''));
    modal.dataset.panel=activeDialog;
    if (activeDialog==='zoom') return zoom(body,actions);
    if (activeDialog==='analysis') return analysis(body,actions,false);
    if (activeDialog==='guide') return analysis(body,actions,true);
    if (activeDialog==='review') return review(body,actions);
    if (activeDialog==='pause') {
      $('modal-title').textContent=t('pause');
      body.append(paragraph('winStats',{time:formatTime(state.elapsed),hints:state.hints},'win-stats'));
      if (state.history.length) addAction('review',()=>startReview(false));
      if (previous?.levelId===level.id) addAction('previous',()=>startReview(true));
      addAction('play',closeDialog,true);
    } else if (activeDialog === 'rules') {
      $('modal-title').textContent = t('rulesTitle'); body.append(paragraph('rulesIntro'));
      const list = document.createElement('ol');
      for (let i = 1; i <= 4; i++) { const item = document.createElement('li'); item.textContent = t(`rule${i}`); list.append(item); }
      body.append(list);
      const example = document.createElement('div'); example.className = 'example'; example.setAttribute('role', 'img'); example.setAttribute('aria-label', t('exampleLabel'));
      [2, 1, 4, 3].forEach((v, i) => {
        const building = document.createElement('span');
        building.innerHTML = tower(v) + v;
        building.setAttribute('aria-hidden', 'true');
        if (i % 2) building.className = 'hidden-tower';
        example.append(building);
      });
      body.append(example, paragraph('helpNotes'), paragraph('helpView'), paragraph('helpZoom'), paragraph('helpHints'), paragraph('keyboard'));
      if(storageAvailable) body.append(paragraph('saveText'));
      if (!storageAvailable) body.append(paragraph('storageOff'));
      addAction('play', closeDialog, true);
    } else if (activeDialog === 'levels') {
      $('modal-title').textContent = t('levelTitle');
      for (let chapter = 0; chapter < 9; chapter++) {
        const section = document.createElement('section'); section.className = 'chapter-section';
        const title = document.createElement('h3'); title.textContent = chapterName(chapter); section.append(title);
        section.append(paragraph('chapterDescription', { size: chapter%3 + 4, difficulty: t(`difficulty${chapter%3}`) }, 'chapter-description'));
        if (chapter===3 || chapter===6) section.append(paragraph(chapter===3?'lesson1':'lesson2'));
        const grid = document.createElement('div'); grid.className = 'level-grid';
        levels.filter(l => l.chapter === chapter).forEach(l => {
          const saved = archive.sessions[l.id], done = archive.completed.includes(l.id), started = saved.history.length || saved.elapsed;
          const b = button(String(l.number).padStart(2, '0'), () => switchLevel(l.id));
          b.dataset.level = l.id; b.classList.toggle('done', done); b.classList.toggle('current', l.id === level.id);
          b.setAttribute('aria-label', t('levelButton', { chapter: chapterName(chapter), number: l.number, state: t(done ? 'solved' : started ? 'saved' : 'fresh') }));
          if (l.id === level.id) b.setAttribute('aria-current', 'true');
          const mark = document.createElement('small'); mark.textContent = done ? '✓' : started ? '·' : ''; mark.setAttribute('aria-hidden', 'true'); b.append(mark); grid.append(b);
        });
        section.append(grid); body.append(section);
      }
      body.append(paragraph(storageAvailable?'saveText':'storageOff')); addAction('play', closeDialog, true);
    } else if (activeDialog === 'restart') {
      $('modal-title').textContent = t('restartTitle'); body.append(paragraph('restartText'));
      addAction('cancel', closeDialog); if(state.history.length) addAction('review',()=>startReview(false)); addAction('restartConfirm', () => { closeDialog(); act({ type: 'restart' }); }, true);
    } else if (activeDialog === 'win') {
      const all = level!==today && mainCount() === levels.length;
      $('modal-title').textContent = t(all ? 'allTitle' : 'winTitle');
      const art = document.createElement('div'); art.className='panorama victory'; art.innerHTML=sky(E.lineAt(state.board,level.size,side,lineIndex(side))); art.setAttribute('aria-hidden', 'true'); body.append(art);
      body.append(paragraph(all ? 'allText' : 'winText'), paragraph('winStats', { time: formatTime(state.elapsed), hints: state.hints }, 'win-stats'));
      if (level!==today && levels.filter(l => l.chapter === level.chapter).every(l => archive.completed.includes(l.id))) body.append(paragraph('chapterWin'));
      if(level===today) body.append(paragraph('dailyDate',{date:today.id.slice(4)}));
      if(state.history.length) addAction('review',()=>startReview(false));
      addAction('viewBoard', closeDialog);
      addAction('retry',()=>{closeDialog();act({type:'restart'});});
      const next = levels[levels.indexOf(level) + 1];
      if (level!==today && next && !all) addAction('next', () => switchLevel(next.id), true);
      else addAction('chooseLevel', () => openDialog('levels'), true);
    }
  }
  board.addEventListener('click', event => {
    const clue=event.target.closest('.clue');
    if (clue) {
      side=clue.dataset.side;
      const path=positions(side,+clue.dataset.line);
      const index=path.includes(state.selected) ? state.selected : path.find(i=>!state.board[i]) ?? path.find(i=>!level.givens[i]) ?? path[0];
      setMessage('viewTip');
      act({type:'select',index}); return;
    }
    const cell = event.target.closest('[data-cell]'); if (!cell) return;
    act({ type: 'select', index: Number(cell.dataset.cell) });
    board.querySelector(`[data-cell="${state.selected}"]`).focus({ preventScroll: true });
  });
  function zoom(body,actions) {
    const n=level.size, line=lineIndex(side), cells=positions(side,line);
    const values=cells.map(i=>state.board[i]), graphic=div('panorama magnified');
    $('modal-title').textContent=t('zoom')+' · '+loc(state.selected);
    const keys=div('keypad'), controls=div('pager');
    function apply(action) { act(action); if(activeDialog==='zoom') renderDialog(); }
    function shift(delta){
      const next=positions(side,(line+n+delta)%n);
      apply({type:'select',index:next[cells.indexOf(state.selected)]});
    }
    const target=level.clues[side][line]||'·';
    const direction=button(t(side)+' '+(line+1)+'  ·  '+E.visible(values)+' / '+target+' ⇄',()=>{side=E.opposite[side];render();renderDialog();});
    const swap=button(isColumn(side)?'↔':'↕',()=>{side=isColumn(side)?'left':'top';render();renderDialog();});
    swap.setAttribute('aria-label',t(isColumn(side)?'across':'down'));
    controls.append(button('‹',()=>shift(-1)),direction,swap,button('›',()=>shift(1)));
    graphic.innerHTML=sky(values,cells);
    graphic.querySelectorAll('[data-plot]').forEach((b,j)=>{
      const idx=cells[j];
      b.classList.toggle('fixed',!!level.givens[idx]);
      b.setAttribute('aria-label',loc(idx)+' '+b.title);
      if(state.notes[idx]) b.querySelector('strong').textContent=Array.from({length:n},(_,i)=>i+1).filter(v=>state.notes[idx]&1<<v).join('');
      b.onclick=()=>apply({type:'select',index:idx});
    });
    keys.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';
    for(let v=1;v<=n;v++) {
      const b=button(v,()=>apply({type:'input',value:v}),state.notesMode?'note-key':'');
      b.disabled=!!level.givens[state.selected] || state.status==='won' || (state.notesMode && !!state.board[state.selected]);
      keys.append(b);
    }
    const tools=div('pager');
    const pencil=button(t('notes'),()=>apply({type:'notes'}));
    pencil.setAttribute('aria-pressed',String(state.notesMode));
    const undo=button(t('undo'),()=>apply({type:'undo'}));undo.disabled=!state.history.length;
    const erase=button(t('erase'),()=>apply({type:'input',value:0}));erase.disabled=!!level.givens[state.selected]||state.status==='won';
    tools.append(pencil,erase,undo);
    body.append(controls,graphic,keys);
    actions.append(tools,button(t('close'),closeDialog,'primary'));
  }
  const div=cls=>{const el=document.createElement('div');el.className=cls;return el;};
  const numbers=a=>a.join(' · ')||'∅';
  const loc=i=>t('selection',{row:Math.floor(i/level.size)+1,col:i%level.size+1});
  function analysis(body,actions,hint) {
    const n=level.size, cell=state.selected, r=Math.floor(cell/n), c=cell%n;
    const work=state.board.slice(), bad=work.some((v,i)=>v && v!==level.solution[i]);
    if(hint && bad) {
      // Other incorrect assumptions cannot justify an elimination.
      work.forEach((v,i)=>{if(v!==level.solution[i]) work[i]=0;});
    }
    const d=E.inspect(level,work,cell), line=lineIndex(side);
    const start=level.clues[side][line]||'·', end=level.clues[E.opposite[side]][line]||'·';
    $('modal-title').textContent=(hint?t('hint')+' '+(guide+1)+'/3':t('analyze'))+' · '+loc(cell);
    const skyBox=div('panorama model');
    const path=positions(side,line);
    const actual=path.map(i=>work[i]);
    const write = button(t('fill'),()=>{closeDialog();act({type:'hint'});},'primary');
    write.id='hint-fill';
    if(hint && !guide) {
      skyBox.innerHTML=sky(path.map(i=>state.board[i]));
      body.append(skyBox,paragraph(bad?'badMove':start===1||end===1?'highest':start===n||end===n?'ascending':'compare',{size:n}));
    } else {
      const table=div('deduction');
      for(const [key,a,s,i] of [['across',d.across,'left',r],['down',d.down,'top',c],['both',d.common]]) {
        const b=div('set');
        const head=document.createElement('span');
        head.textContent=t(key)+(s?`  ${level.clues[s][i]||'·'} ▸ ◂ ${level.clues[E.opposite[s]][i]||'·'}`:'');
        const result=document.createElement('strong'); result.textContent=numbers(a);
        b.append(head,result);table.append(b);
      }
      body.append(table);
      if(hint) {
        body.append(paragraph(bad?'corrected':'compare'));
        if(guide===2) {
          for(const value of d.common) {
            const stop=E.trial(level,work,cell,value);
            if(stop) body.append(paragraph(stop.axis===-1?'branch':'impossible',{value,line:t(stop.axis?'down':'across')+' '+(stop.index+1)}));
          }
          body.append(paragraph('forced',{value:level.solution[cell]},'win-stats'));
        }
      } else {
        body.append(paragraph('local'));
        const chips=div('tests');
        for(let v=1;v<=n;v++){
          const chip=button(String(v)+(d.common.includes(v)?' ✓':' ×'),()=>{
            sampleValue=sampleValue===v?0:v;analysisPage=0;renderDialog();
          });
          chip.dataset.try=v;chip.setAttribute('aria-pressed',String(v===sampleValue));
          chips.append(chip);
        }
        body.append(chips);
        const choices=(isColumn(side)?d.col:d.row).filter(p=>!sampleValue || p[isColumn(side)?r:c]===sampleValue);
        const ordered=choices[analysisPage]?.slice();
        if(ordered && (side==='right'||side==='bottom')) ordered.reverse();
        if(sampleValue) actual[path.indexOf(cell)]=sampleValue;
        const preview=ordered||actual;
        const caption=div('sample-caption');
        caption.textContent=`${t(side)} ${line+1}   ·   ${start} ▸ ${E.visible(preview)}  |  ${E.visible([...preview].reverse())} ◂ ${end}`;
        skyBox.innerHTML=sky(preview);
        const pager=div('pager');
        const step=delta=>{analysisPage=(analysisPage+delta+choices.length)%choices.length;renderDialog();};
        const prev=button('‹',()=>step(-1)), next=button('›',()=>step(1));
        prev.disabled=next.disabled=choices.length<2;
        const flip=button(t('reverse'),()=>{side=E.opposite[side];renderDialog();render();});
        pager.append(prev,paragraph('sample',{i:choices.length?analysisPage+1:0,n:choices.length}),next,flip);
        body.append(caption,skyBox,pager);
        if(sampleValue&&!d.common.includes(sampleValue)) body.append(paragraph('excluded',{value:sampleValue,line:[!d.across.includes(sampleValue)&&t('across'),!d.down.includes(sampleValue)&&t('down')].filter(Boolean).join(' + ')},'problem'));
        if(!state.board[cell] && d.common.length) actions.append(button(t('copy'),()=>{closeDialog();act({type:'pencil'});},'primary'));
      }
    }
    if(hint) {
      if(guide<2) {
        const more=button(t(guide?'why':'analyze'),()=>{guide++;renderDialog();},'more');
        more.id='more';actions.append(more);
      }
      actions.append(write);
    }
    actions.prepend(button(t('close'),closeDialog));
  }
  function startReview(old) {
    reviewingPrevious=old;
    const run=old?previous:state;
    reviewStep=run.history.length;openDialog('review');
  }
  function review(body,actions) {
    const run=reviewingPrevious?previous:state;
    const frames=[...run.history,run], frame=frames[reviewStep], before=frames[reviewStep-1];
    const n=level.size;
    const cell=before?frame.board.findIndex((v,i)=>v!==before.board[i]||frame.notes[i]!==before.notes[i]):-1;
    const event=cell<0?'':loc(cell)+' · '+(frame.hints>before.hints?t('hint')+' ':'')+
      (frame.board[cell] || (frame.notes[cell]?t('noteValues',{values:numbers(Array.from({length:n},(_,i)=>i+1).filter(v=>frame.notes[cell]&1<<v))}):t('erase')));
    const report=E.analyze(level,frame.board);
    $('modal-title').textContent=t(reviewingPrevious?'previous':'review')+' · '+reviewStep+' / '+run.history.length;
    const grid=div('review-board');grid.style.setProperty('--n',n+2);
    for(let y=-1;y<=n;y++) for(let x=-1;x<=n;x++) {
      const square=document.createElement('span');
      if(x<0||x===n||y<0||y===n) {
        const edge=x<0?'left':x===n?'right':y<0?'top':'bottom';
        const line=isColumn(edge)?x:y;
        square.textContent=level.clues[edge][line]??'';
        if(square.textContent==='0') square.textContent='·';
        square.className='margin';
        if(report.badClues.some(b=>b.side===edge&&b.index===line)) square.classList.add('problem');
      } else {
        const j=y*n+x;
        square.textContent=frame.board[j]|| (frame.notes[j]?'✎':'');
        square.classList.toggle('pick',j===cell);
        square.classList.toggle('problem',report.conflicts.includes(j));
        square.classList.toggle('given',!!level.givens[j]);
      }
      grid.append(square);
    }
    const controls=div('pager'), range=document.createElement('input');
    range.type='range';range.min=0;range.max=run.history.length;range.value=reviewStep;
    range.setAttribute('aria-label',t('review'));
    const move=i=>{reviewStep=i;renderDialog();};
    range.onchange=()=>move(+range.value);
    const prev=button('‹',()=>move(reviewStep-1)), next=button('›',()=>move(reviewStep+1));
    prev.disabled=!reviewStep;next.disabled=reviewStep===run.history.length;
    controls.append(prev,range,next);
    const caption=div('sample-caption');caption.textContent=event||t('review');
    body.append(grid,controls,caption);
    if(!report.valid) body.append(paragraph('conflictStatus',{duplicates:report.conflicts.length,clues:report.badClues.length},'problem'));
    const mistake=frames.findIndex(s=>s.board.some((v,i)=>v && v!==level.solution[i]));
    if(mistake>=0) {
      const jump=button(t('firstError')+' · '+mistake,()=>move(mistake));
      jump.id='mistake'; actions.append(jump);
      if(reviewStep===mistake && report.valid) body.append(paragraph('dead',{},'problem'));
    }
    if(!reviewingPrevious) actions.append(button(t('retry'),()=>openDialog('restart')));
    actions.append(button(t('play'),()=>state.status==='won'?openDialog('win'):closeDialog(),'primary'));
  }
  const panorama=$('panorama');
  let lift=null;
  function cancelLift(){
    if(!lift)return;
    lift=null;panorama.classList.remove('lifting');renderView();
  }
  panorama.addEventListener('pointerdown',e=>{
    const plot=e.target.closest('[data-plot]');
    if(!plot||!plot.classList.contains('movable')||e.button!==0||lift)return;
    e.preventDefault();
    lift={from:+plot.dataset.plot,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,to:null,level,side,line:lineIndex(side)};
    panorama.setPointerCapture(e.pointerId);
  });
  function over(e){
    if(!lift||lift.id!==e.pointerId)return;
    if(modal.open||level!==lift.level||side!==lift.side||lineIndex(side)!==lift.line){cancelLift();return;}
    if(!lift.moved&&Math.hypot(e.clientX-lift.x,e.clientY-lift.y)<6)return;
    lift.moved=true;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#panorama [data-plot]');
    const to=target?+target.dataset.plot:null;
    if(lift.to===to)return;
    lift.to=to;
    const preview=E.reduceSession(level,state,{type:'swap',from:lift.from,to});
    panorama.classList.toggle('lifting',preview!==state);
    renderView(preview.board);
    if(preview!==state){
      const near=E.visible(E.lineAt(preview.board,level.size,side,lift.line));
      const far=E.visible(E.lineAt(preview.board,level.size,E.opposite[side],lift.line));
      $('replay').textContent='→ '+near+'   |   '+far+' ←';
      panorama.querySelector('[data-plot="'+to+'"]').classList.add('drop');
    }
  }
  panorama.addEventListener('pointermove',over);
  panorama.addEventListener('pointerup',e=>{
    over(e);
    if(!lift||lift.id!==e.pointerId)return;
    const {from,to,moved}=lift;
    cancelLift();
    if(!moved)act({type:'select',index:from});
    else if(to!==null)act({type:'swap',from,to});
  });
  for(const event of ['lostpointercapture','pointercancel'])panorama.addEventListener(event,e=>{
    if(e.target===panorama&&e.pointerId===lift?.id)cancelLift();
  });
  window.addEventListener('blur',cancelLift);
  $('panorama').onclick=e=>{
    const b=e.target.closest('[data-plot]');if(!b)return;
    act({type:'select',index:+b.dataset.plot});
    $('panorama').querySelector('.pick')?.focus({preventScroll:true});
  };
  $('reverse').onclick=()=>{cancelLift();side=E.opposite[side];render();};
  $('replay').onclick=()=>renderView();
  $('analyze').onclick=()=>{sampleValue=analysisPage=0;openDialog('analysis');};
  $('hint').onclick=()=>{
    const i=state.selected, bad=state.board.findIndex((v,j)=>v && v!==level.solution[j]);
    let index=bad>=0?bad:state.board[i]!==level.solution[i]?i:state.board.indexOf(0);
    if(state.board[i] && state.board[i]!==level.solution[i]) index=i;
    if(index<0)return;
    const r=Math.floor(index/level.size),c=index%level.size;
    side=E.SIDES.find(s=>[1,level.size].includes(level.clues[s][isColumn(s)?c:r]))||side;
    act({type:'select',index});guide=0;openDialog('guide');
  };
  $('pause').onclick=()=>openDialog('pause');
  window.BooplandDay?.onChange(()=>{
    if(level!==today)$('daily').classList.toggle('finished',archive.completed.includes('day-'+E.dayKey()));
  });
  $('daily').onclick=()=>{
    if(today.id!=='day-'+E.dayKey()) {
      const old=today;
      today=E.dailyLevel(levels.daily);
      archive.completed=archive.completed.filter(id=>id!==old.id);
      switchLevel(today.id);
      delete archive.sessions[old.id];save();
    } else switchLevel(today.id);
  };

  $('help').addEventListener('click', () => openDialog('rules'));
  $('levels').addEventListener('click', () => openDialog('levels'));
  $('restart').addEventListener('click', () => openDialog('restart'));
  $('modal-close').addEventListener('click', closeDialog);
  modal.addEventListener('close', () => { if (modal.open) return; activeDialog = null; previousFocus?.isConnected && previousFocus.focus({ preventScroll: true }); });
  modal.addEventListener('cancel', () => { activeDialog = null; });
  for (const id of ['notes', 'undo', 'check']) $(id).addEventListener('click', () => act({ type: id }));
  $('erase').addEventListener('click', () => act({ type: 'input', value: 0 }));
  document.addEventListener('keydown', event => {
    if (modal.open || event.altKey || event.target.matches('input,textarea,select')) return;
    const n = level.size, key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && (key !== 'z' || event.shiftKey)) return;
    let action;
    if (/^[1-6]$/.test(key) && Number(key) <= n) action = { type: 'input', value: Number(key) };
    else if (key === 'backspace' || key === 'delete' || key === '0') action = { type: 'input', value: 0 };
    else if (key === 'n') action = { type: 'notes' };
    else if (key === 'u' || key === 'z' && (event.ctrlKey || event.metaKey)) action = { type: 'undo' };
    else if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      const row = Math.floor(state.selected / n), col = state.selected % n;
      action = { type: 'select', index: key === 'arrowup' ? ((row + n - 1) % n) * n + col : key === 'arrowdown' ? ((row + 1) % n) * n + col : row * n + (col + (key === 'arrowleft' ? n - 1 : 1)) % n };
    }
    if(action?.type==='select'&&event.shiftKey){
      side=['arrowup','arrowdown'].includes(key)?'top':'left';
      action={type:'swap',from:state.selected,to:action.index};
    }
    if (key==='p') {event.preventDefault(); openDialog('pause');return;}
    if (action) { event.preventDefault(); act(action); if(!modal.open) board.querySelector(`[data-cell="${state.selected}"]`).focus({ preventScroll: true }); }
  });
  window.addEventListener('boopland:languagechange', () => { cancelLift(); render(); if (modal.open) renderDialog(); });
  window.addEventListener('resize', resizeBoard);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resizeBoard).observe($('board-area'));
  window.addEventListener('pagehide', save);
  window.addEventListener('beforeunload', save);
  let lastTick = performance.now(), ticks = 0;
  let frozen = false;
  function resumeClock() { frozen=false; lastTick=performance.now(); }
  document.addEventListener('freeze',()=>{ frozen=true; save(); });
  document.addEventListener('resume',resumeClock);
  window.addEventListener('pageshow',resumeClock);
  document.addEventListener('visibilitychange',()=>{ lastTick=performance.now(); save(); });
  modal.addEventListener('close',()=>{ lastTick=performance.now(); });
  setInterval(() => {
    const now = performance.now(), seconds = (now - lastTick) / 1000; lastTick = now;
    if (!frozen && !document.hidden && (!modal.open || activeDialog==='zoom') && state.status !== 'won') {
      state = E.reduceSession(level, state, { type: 'tick', seconds }); renderTimer();
      if (++ticks % 5 === 0) save();
    }
  }, 1000);
  if (state.status === 'won') recordWin();
  save();
  if (!storageAvailable) setMessage('storageOff');
  render();
  if (state.status === 'won') openDialog('win');
})();
