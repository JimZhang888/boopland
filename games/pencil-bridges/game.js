(() => {
  'use strict';
  const E = window.PencilBridges, definitions = window.PencilBridgeLevels, I = window.BooplandI18n;
  const puzzles = definitions.map(E.build), storageKey = 'boopland-pencil-bridges-v1';
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`pencil-bridges.${key}`, values);
  const svg = $('board'), ns = 'http://www.w3.org/2000/svg';
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook({
    pages: ['runs'],
    sets: ['completed', 'doneDays'],
    groups: [['day', 'dailyRun'], ['draft'], ['custom', 'customRun']],
    merge(next, other) {
      next.doneDays = next.doneDays.slice(-366);
      if (other.day === today() && next.day !== other.day) {
        next.day = other.day;
        next.dailyRun = other.dailyRun;
      }
    }
  });
  let storageAvailable = true, raw = null, corrupted = false;
  try { raw = saves.getItem(storageKey); if (raw) { const parsed = JSON.parse(raw); corrupted = parsed?.version !== 1 || !Array.isArray(parsed?.runs); } } catch { if (raw) corrupted = true; else storageAvailable = false; }
  const progress = E.restoreProgress(puzzles, raw);
  let selected = null, erasing = false, hintedEdge = null, pointer = null;
  if (window.BooplandFeed) progress.current = window.BooplandFeed.pick(puzzles.length);
  let status = { key: corrupted ? 'recovered' : raw ? 'resumed' : 'ready', values: { level: progress.current + 1 }, type: '' };
  let lastTime = performance.now(), saveTicks = 0;
  const decoded = corrupted || !raw ? {} : JSON.parse(raw);
  const today = () => {
    const now = new Date();
    return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) / 86400000;
  };
  const dateText = () => new Date(progress.day*86400000).toISOString().slice(0,10);
  const daily = () => definitions.daily[progress.day % definitions.daily.length];
  progress.day = Number.isInteger(decoded.day) && decoded.day>=0 && decoded.day<3000000 ? decoded.day : today();
  let dayPuzzle = E.build(daily());
  progress.dailyRun = E.restoreSession(dayPuzzle,decoded.dailyRun);
  progress.doneDays = Array.isArray(decoded.doneDays) ? [...new Set(decoded.doneDays.filter(n=>Number.isInteger(n)&&n>=0&&n<3000000))].slice(-366) : [];
  const validDraft = grid => Array.isArray(grid) && grid.length===25 && grid.every(n=>Number.isInteger(n)&&n>=0&&n<=8);
  const sites = grid => grid.flatMap((n,i)=>n?[[i%5,Math.floor(i/5),n]]:[]);
  function customPuzzle(grid) {
    const islands = sites(grid);
    if (islands.length<2) return null;
    const p = E.build({islands}), proof = E.inspect(p);
    if (proof.stopped || proof.solutions.length!==1) return null;
    p.solution=proof.solutions[0];
    return p;
  }
  progress.draft = validDraft(decoded.draft) ? decoded.draft : Array(25).fill(0);
  let custom = validDraft(decoded.custom) && customPuzzle(decoded.custom);
  if (custom) {
    progress.custom = decoded.custom;
    progress.customRun = E.restoreSession(custom,decoded.customRun);
  }
  progress.mode = decoded.mode==='daily' && progress.day===today() ? 'daily' :
    decoded.mode==='custom' && custom ? 'custom' : 'book';
  const book = () => progress.mode==='book', isDay = () => progress.mode==='daily';
  const definition = () => book()?definitions[progress.current]:isDay()?daily():custom;
  const puzzle = () => book()?puzzles[progress.current]:isDay()?dayPuzzle:custom;
  const session = () => book()?progress.runs[progress.current]:isDay()?progress.dailyRun:progress.customRun;
  function storeRun(run) {
    if (book()) progress.runs[progress.current]=run;
    else if (isDay()) progress.dailyRun=run;
    else progress.customRun=run;
  }
  let reviewing = false, page = 0, playing = null, lens = false, lesson = null;
  let points = [], radiusNow = 0, flash = null;
  const frame = () => reviewing ? session().history[page] || session().values : session().values;
  const linkName = id => {
    const e = puzzle().edges[id];
    return islandName(e.a)+'–'+islandName(e.b);
  };
  const islandName = id => String.fromCharCode(65 + id);
  const timeText = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  function setStatus(key, values = {}, type = '') { status = { key, values, type }; renderStatus(); }
  function renderStatus() { $('status').textContent = t(status.key, status.values); $('status').className = `status ${status.type}`; }
  function save() {
    try { saves.setItem(storageKey, JSON.stringify(progress)); storageAvailable = true; } catch { storageAvailable = false; }
    $('save-note').textContent = storageAvailable ? '' : t('savedNotAvailable');
  }
  function svgElement(name, attributes = {}, text) {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function shore(radius) {
    const r = radius;
    return `M ${-r} 0 C ${-r - 1} ${-r * .6} ${-r * .5} ${-r - 1} 0 ${-r} C ${r * .65} ${-r + .8} ${r + .6} ${-r * .5} ${r} 0 C ${r - .4} ${r * .6} ${r * .45} ${r + 1} 0 ${r} C ${-r * .6} ${r - .4} ${-r + .3} ${r * .5} ${-r} 0 Z`;
  }
  function renderBoard() {
    const p = puzzle(), s = {values:frame()}, info = E.survey(p,s.values), result = info.analysis;
    const w = Math.max(1, $('board-wrap').clientWidth), h = Math.max(1, $('board-wrap').clientHeight);
    // Let sparse maps spread out, while retaining room for the focus ring on the coast.
    const cols = Math.max(1, p.width - 1), rows = Math.max(1, p.height - 1);
    const radius = Math.min(45, w / (cols * 3.6 + 2.5), h / (rows * 3.6 + 2.5));
    const margin = Math.max(27, radius * 1.52);
    const gap = Math.min(p.width===1?Infinity:(w - 2 * margin) / cols, p.height===1?Infinity:(h - 2 * margin) / rows, 238);
    const r = Math.max(14, Math.min(45, gap * .35, margin - 6, margin / 1.47));
    const sx=Math.min((w-2*margin)/cols,gap*1.5), sy=Math.min((h-2*margin)/rows,gap*1.55);
    const left=(w-sx*(p.width-1))/2, top=(h-sy*(p.height-1))/2;
    radiusNow = r;
    points = p.islands.map(n => ({ x: left + n.x * sx, y: top + n.y * sy }));
    const active = document.activeElement?.getAttribute('data-node');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.replaceChildren();
    const sand = svgElement('radialGradient', { id:'sand', cx:'.37', cy:'.26', r:'.76' });
    for (const [offset, color] of [[0,'#fff6d0'],[.78,'#f6dc9b'],[1,'#ebbf75']]) {
      sand.append(svgElement('stop', { offset, 'stop-color':color }));
    }
    svg.append(sand);
    // Keep shallows below all bridges and outside their pointer hit areas.
    if (gap >= 45) for (const { x, y } of points) {
      const pool = svgElement('g', { transform:`translate(${x} ${y}) scale(${r/23})`, class:'shallows', 'aria-hidden':'true' });
      pool.append(svgElement('path', { d:'M-30 0Q-29-23-4-25C20-27 37-9 29 7Q23 29-3 27Q-32 25-30 0Z', fill:'#99cbc2' }));
      pool.append(svgElement('path', { d:'M-29-12Q-36-2-29 10M-23 17Q-14 26 1 25M12 24Q25 21 28 10M30-5Q28-14 22-17M-24-15L-20-19', fill:'none', stroke:'#fffdf1', 'stroke-width':1.6 }));
      svg.append(pool);
    }
    const focus = selected ?? (lesson?.step===1 ? lesson.focus : null);
    const chosen = focus===null ? -1 : info.ink.group[focus];
    const painted = reviewing || lens || info.stranded.length || info.shortage>=0;
    const marked = reviewing && page ? s.values.findIndex((v,i)=>session().history[page-1][i]!==v) : hintedEdge;
    const trace = (id,cls) => {
      const e=p.edges[id], a=points[e.a], b=points[e.b];
      svg.append(svgElement('path',{class:cls,d:'M'+a.x+' '+a.y+'L'+b.x+' '+b.y}));
    };
    if (lens && !reviewing) {
      const routes = chosen>=0 ? info.exits[chosen] : info.forced;
      for (const id of routes) trace(id,info.forced.includes(id)?'necessary':'outlet');
    }
    if (marked!=null && marked>=0) trace(marked,'highlight');
    const visibleNeighbors = selected === null ? [] : p.incident[selected].map(id => p.edges[id].a === selected ? p.edges[id].b : p.edges[id].a);
    if (selected !== null && !lens) for (const id of p.incident[selected]) {
      const e = p.edges[id], a = points[e.a], b = points[e.b];
      svg.append(svgElement('path', { d: `M${a.x} ${a.y}L${b.x} ${b.y}`, class: 'guide' }));
    }
    for (const e of p.edges) {
      if (!s.values[e.id]) continue;
      const a = points[e.a], b = points[e.b];
      const group = svgElement('g', { 'data-edge': e.id, 'aria-hidden': 'true' });
      const span = Math.min(7,Math.max(3.5,r*.18));
      const offsets = s.values[e.id] === 2 ? [-span,span] : [0];
      const thickness=Math.min(9,Math.max(4.5,r*.24));
      group.style.setProperty('--beam',thickness+'px');
      if (flash===e.id) group.classList.add('new-ink');
      if (lens && info.ink.cuts.includes(e.id)) group.classList.add('spine');
      if (chosen>=0 && lens && info.ink.group[e.a]!==chosen) group.classList.add('dim');
      for (const offset of offsets) {
        const dx = e.horizontal ? 0 : offset, dy = e.horizontal ? offset : 0;
        const d = `M${a.x + dx} ${a.y + dy}L${b.x + dx} ${b.y + dy}`;
        group.append(svgElement('path',{d,class:'shadow'}));
        group.append(svgElement('path', { d, class:'bridge' }));
        group.append(svgElement('path', { d, class:'bridge-echo' }));
        if (r>=22) {
          const length=Math.hypot(a.x-b.x,a.y-b.y);
          for (const at of [r+4,length-r-4]) {
            const x=a.x+dx+(b.x-a.x)*at/length, y=a.y+dy+(b.y-a.y)*at/length;
            group.append(svgElement('circle',{cx:x,cy:y,r:thickness*.31,fill:'#f8d699',stroke:'#634f3c','stroke-width':1.3}));
          }
        }
      }
      group.append(svgElement('path', { d: `M${a.x} ${a.y}L${b.x} ${b.y}`, class: 'edge-hit' }));
      svg.append(group);
    }
    for (const n of p.islands) {
      const point = points[n.id], complete = result.degrees[n.id] === n.need;
      const highlighted = marked>=0 && marked!=null && [p.edges[marked].a,p.edges[marked].b].includes(n.id) || lesson?.step===1 && lesson.focus===n.id;
      const label = t('islandLabel', { id: islandName(n.id), row: n.y + 1, col: n.x + 1, need: n.need, have: result.degrees[n.id], state: t(selected === n.id ? 'islandSelected' : complete ? 'islandDone' : 'islandOpen') });
      const node = svgElement('g', { transform: `translate(${point.x} ${point.y})`, class: `island${complete ? ' complete' : ''}${selected === n.id ? ' selected' : ''}${visibleNeighbors.includes(n.id) ? ' neighbor' : ''}${highlighted ? ' hinted' : ''}`, 'data-node': n.id, tabindex: '0', role: 'button', 'aria-label': label, 'aria-pressed': selected === n.id });
      node.append(svgElement('circle', { r: Math.min(gap * .45, Math.max(22, r + 4)), class: 'touch-target' }));
      node.append(svgElement('path', { d: shore(r), class: 'shore' }));
      node.append(svgElement('image', {
        href: complete ? './grass.webp' : './sand.webp',
        x: -r, y: -r, width: 2*r, height: 2*r,
        'aria-hidden': 'true', 'pointer-events': 'none'
      }));
      node.append(svgElement('circle', { r: r + 4, class: 'focus-ring', 'pointer-events':'none' }));
      node.append(svgElement('text', { x: 0, y: 1, style: `font-size:${Math.min(38, r * 1.06)}px` }, n.need));
      node.append(svgElement('text', { x: -r * .48, y: -r * .54, style: `font-size:${Math.max(7, r * .34)}px;font-weight:400;fill:#60532e` }, islandName(n.id)));
      if (complete) node.append(svgElement('text', { x: r * .47, y: r * .51, class: 'complete-mark', style: `font-size:${Math.max(8, r * .51)}px` }, '✓'));
      if (reviewing) { node.setAttribute('aria-disabled','true'); node.setAttribute('tabindex','-1'); }
      if (painted) {
        const alarm = info.stranded.includes(n.id) || info.shortage===n.id;
        if (alarm || lens && chosen===info.ink.group[n.id]) {
          node.append(svgElement('circle',{r:r+2,fill:'none',stroke:alarm?'#ad3828':'#197668','stroke-width':3,'stroke-dasharray':alarm?'4 2':'none'}));
        }
        if (alarm || lens) {
          const x=r*.68,y=-r*.68,size=Math.max(6,r*.28);
          node.append(svgElement('circle',{cx:x,cy:y,r:size,fill:alarm?'#a63729':'#26665c'}));
          node.append(svgElement('text',{x,y,style:'fill:white;stroke:none;font-size:'+size*1.6+'px'},alarm?'!':info.left[n.id]));
        }
      }
      svg.append(node);
    }
    flash=null;
    if (active !== null && active !== undefined) svg.querySelector(`[data-node="${active}"]`)?.focus({ preventScroll: true });
  }
  function stats() {
    const s=session();
    return t('winStats',{time:timeText(s.elapsed),moves:s.moves,hints:s.hints});
  }
  function renderMeta() {
    const p=puzzle(), s=session(), result=E.analyze(p,frame());
    const name = book()?t('chapter'+definition().tier):isDay()?t('daily'):t('design');
    $('level-number').textContent=book()?String(progress.current+1).padStart(2,'0')+' / '+definitions.length:isDay()?dateText():'5 × 5';
    $('level-number').setAttribute('aria-label',book()?t('levelCount',{level:progress.current+1}):name);
    $('chapter-name').textContent=name;
    $('journey-title').textContent=name;
    $('lesson').textContent=t(reviewing?'caption':lens?'lensHelp':book()?'lesson'+definition().tier:'caption');
    $('island-count').textContent=t('islandCount',{count:result.satisfied,total:p.islands.length});
    $('completed-count').textContent=t('completionCount',{count:progress.completed.length});
    $('groups').textContent=t('groups',{n:result.components});
    $('clock').textContent=timeText(s.elapsed);
    $('pause-button').setAttribute('aria-label',t('pause')+' · '+t('timeLabel',{time:timeText(s.elapsed)}));
    $('undo-button').disabled=!s.history.length;
    $('hint-button').disabled=result.won;
    $('hint-label').textContent=t(!lesson?'hint':lesson.step===1?'explain':'apply');
    $('hint-button').classList.toggle('active',!!lesson);
    $('erase-button').setAttribute('aria-pressed',erasing);
    $('analyze-button').setAttribute('aria-pressed',lens);
    $('review-button').disabled=!s.history.length;
    $('save-note').textContent=storageAvailable?'':t('savedNotAvailable');
    $('replay').hidden=!reviewing;
    document.querySelector('.tools').classList.toggle('reviewing',reviewing);
    if (reviewing) {
      $('scrub').max=s.history.length;
      $('scrub').value=page;
      $('prev').disabled=!page;
      $('forward').disabled=page===s.history.length;
      $('play').textContent=playing?'Ⅱ':'▶';
      $('play').setAttribute('aria-label',t(playing?'pause':'play'));
    }
  }
  function render() { renderMeta(); renderBoard(); renderStatus(); }
  function refreshWin() {
    const all = book() && progress.completed.length===definitions.length;
    $('win-title').textContent=t(all?'allVictory':'victory');
    $('win-description').textContent=book()?t(all?'allDescription':'winDescription',{level:progress.current+1,count:puzzle().islands.length}):
      (isDay()?dateText():t('design'))+' · '+t('caption');
    $('win-stats').textContent=stats();
    $('next-button').hidden=all || !book();
    $('win-review').disabled=!session().history.length;
  }
  function openDialog(id) {
    cancelPointer(); stopPlay();
    if (!$(id).open) $(id).showModal();
    lastTime=performance.now();
  }
  function showWin() { refreshWin(); openDialog('win-dialog'); }
  function clearLesson() { hintedEdge=null; lesson=null; }
  function resetTools() { selected=null; clearLesson(); erasing=false; lens=false; }
  function report(info, fallback, values={},type='') {
    if (info.analysis.disconnected) setStatus('disconnected',{count:info.analysis.components},'error');
    else if (info.stranded.length) setStatus('stranded',{a:islandName(info.stranded[0]),n:info.stranded.length},'error');
    else if (info.shortage>=0) setStatus('shortage',{a:islandName(info.shortage)},'error');
    else if (lens) {
      if (selected!==null) {
        const k=info.ink.group[selected];
        setStatus('exits',{a:islandName(selected),n:info.ink.groups[k].length,x:info.exits[k].length,r:info.left[selected]});
      } else setStatus('survey',{n:info.ink.groups.length,c:info.ink.cuts.length,f:info.forced.length});
    } else setStatus(fallback,values,type);
  }
  function accept(result,hint=false) {
    clearLesson(); selected=null;
    if (!result.ok) { setStatus(result.error,{},'error'); render(); return; }
    storeRun(result.session);
    const info=E.survey(puzzle(),session().values);
    if (info.analysis.won) {
      if (book() && !progress.completed.includes(progress.current)) progress.completed.push(progress.current);
      if (isDay() && !progress.doneDays.includes(progress.day)) progress.doneDays=[...progress.doneDays,progress.day].slice(-366);
    }
    if (hint) hintedEdge=result.edgeId;
    if (result.edgeId!==undefined) {
      const e=puzzle().edges[result.edgeId];
      flash=e.id;
      report(info,hint?result.repaired?'repaired':'applied':'moved',{a:islandName(e.a),b:islandName(e.b),count:session().values[e.id]},hint?'hint':'');
    } else report(info,'undone');
    save(); render();
    if (info.analysis.won) showWin();
  }
  function join(a,b,erase=erasing) {
    if (!reviewing) accept(E.connect(puzzle(),session(),a,b,erase));
  }
  function choose(id) {
    if (reviewing) return;
    const info=E.survey(puzzle(),session().values);
    if (info.analysis.won && !lens) { showWin(); return; }
    clearLesson();
    if (selected===id) { selected=null; report(info,erasing?'eraseOn':'ready'); }
    else if (selected===null || info.analysis.won) {
      selected=id;
      if (lens) report(info,'ready');
      else setStatus('selected',{a:islandName(id),remaining:info.left[id]});
    } else { join(selected,id); return; }
    render();
  }
  function toggleErase() {
    if (reviewing) return;
    erasing=!erasing; selected=null; clearLesson();
    setStatus(erasing?'eraseOn':'drawOn'); render();
  }
  function doUndo() { if (!reviewing) accept(E.undo(puzzle(),session())); }
  function doHint() {
    if (reviewing || $('hint-button').disabled) return;
    const p=puzzle(), s=session();
    if (!lesson) {
      resetTools();
      const detail=E.teach(p,s.values,definition().solution);
      if (!detail) return;
      const focus=detail.rule==='capacity'?detail.island:p.edges[detail.id].a;
      lesson={...detail,focus,step:1};
      setStatus(['block','excess'].includes(detail.rule)?'lookBack':'look',{a:islandName(focus)},'hint');
    } else if (lesson.step===1) {
      lesson.step=2; hintedEdge=lesson.id;
      setStatus(lesson.rule,{a:islandName(lesson.focus),edge:linkName(lesson.id),n:lesson.target,
        r:lesson.left,o:lesson.others,other:lesson.blocked===undefined?'':linkName(lesson.blocked)},'hint');
    } else {
      const move=E.change(p,s,lesson.id,lesson.target,true);
      accept({...move,repaired:s.values[lesson.id]>lesson.target},true); return;
    }
    render();
  }
  function renderLevels() {
    const list=$('level-list'); list.replaceChildren();
    const currentDay=today();
    $('today').textContent=t('daily')+(progress.doneDays.includes(currentDay)?' ✓':'');
    for (let tier=0;tier<definitions.length/6;tier++) {
      const section=document.createElement('section'); section.className='level-section';
      const heading=document.createElement('h3'); heading.textContent=t('chapter'+tier); section.append(heading);
      const grid=document.createElement('div'); grid.className='level-grid';
      for (let i=tier*6;i<tier*6+6;i++) {
        const done=progress.completed.includes(i), current=i===progress.current;
        const b=document.createElement('button');
        b.className='level-cell'+(done?' done':'')+(current?' current':'');
        b.textContent=String(i+1).padStart(2,'0'); b.dataset.level=i;
        b.setAttribute('aria-label',t('levelAria',{level:i+1,chapter:t('chapter'+tier),state:t(done?'levelComplete':current?'levelCurrent':'levelOpen')}));
        if (current) b.setAttribute('aria-current','step');
        b.addEventListener('click',()=>{ $('levels-dialog').close(); loadLevel(i); });
        grid.append(b);
      }
      section.append(grid); list.append(section);
    }
  }
  function loadLevel(index,mode='book') {
    stopPlay(); reviewing=false;
    if (storageAvailable && mode!=='custom') {
      try {
        const recent=JSON.parse(saves.getItem(storageKey));
        if (recent?.version===1 && mode==='daily' && recent.day===progress.day && recent.dailyRun) {
          progress.dailyRun=E.restoreSession(dayPuzzle,recent.dailyRun);
        } else if (recent?.version===1 && mode==='book' && recent.runs?.[index]) {
          progress.runs[index]=E.restoreSession(puzzles[index],recent.runs[index]);
        }
      } catch { /* Keep the current map when storage is unavailable. */ }
    }
    progress.mode=mode; progress.current=index; resetTools(); lastTime=performance.now();
    const info=E.survey(puzzle(),session().values);
    report(info,info.analysis.won?'finished':session().moves && book()?'resumed':'ready',{level:index+1});
    save(); render();
    if (info.analysis.won) showWin();
  }
  function showLevels() {
    renderLevels(); openDialog('levels-dialog');
    $('levels-dialog').querySelector('.reading').scrollTop=0;
    if (progress.current>=18) $('level-list').querySelector('.current')?.scrollIntoView({block:'center'});
  }
  window.BooplandDay?.onChange(() => {
    if ($('levels-dialog').open) $('today').textContent=t('daily')+(progress.doneDays.includes(today())?' ✓':'');
  });
  function showDaily() {
    $('levels-dialog').close();
    if (today()!==progress.day) {
      progress.day=today(); dayPuzzle=E.build(daily());
      progress.dailyRun=E.createSession(dayPuzzle);
    }
    loadLevel(progress.current,'daily');
  }
  function stopPlay() {
    clearInterval(playing); playing=null;
    if (reviewing) renderMeta();
  }
  function seek(i) {
    page=Math.min(session().history.length,Math.max(0,i));
    if (page===session().history.length) stopPlay();
    const values=frame(), prev=page && session().history[page-1];
    const id=page?values.findIndex((v,j)=>v!==prev[j]):-1;
    const info=E.survey(puzzle(),values);
    const change=id<0?'':linkName(id)+' '+prev[id]+'→'+values[id];
    setStatus('frame',{i:page,total:session().history.length,change,n:info.ink.groups.length,c:info.ink.cuts.length},info.stranded.length||info.shortage>=0?'error':'');
    render();
  }
  function startReview() {
    $('win-dialog').close();
    resetTools(); reviewing=true; lens=true; seek(session().history.length);
    $('scrub').focus();
  }
  function exitReview() {
    stopPlay(); reviewing=false; resetTools(); lastTime=performance.now();
    report(E.survey(puzzle(),session().values),'ready'); render();
    if (E.analyze(puzzle(),session().values).won) showWin();
  }
  $('prev').onclick=()=>{stopPlay();seek(page-1);};
  $('forward').onclick=()=>{stopPlay();seek(page+1);};
  $('scrub').oninput=()=>{stopPlay();seek(Number($('scrub').value));};
  $('play').onclick=()=>{
    if (playing) {stopPlay(); return;}
    if (page===session().history.length) seek(0);
    playing=setInterval(()=>seek(page+1),720); renderMeta();
  };
  $('exit').onclick=exitReview;
  $('review-button').onclick=$('win-review').onclick=startReview;
  $('today').onclick=$('daily-button').onclick=showDaily;
  $('analyze-button').onclick=()=>{
    clearLesson(); lens=!lens; erasing=false;
    report(E.survey(puzzle(),session().values),'ready'); render();
  };
  $('pause-button').onclick=()=>{ $('pause-stats').textContent=stats(); openDialog('pause-dialog'); };
  // The preview and the release use exactly the same snap test.
  function cursor(event) {
    const rect=svg.getBoundingClientRect();
    return {x:event.clientX-rect.left,y:event.clientY-rect.top};
  }
  function snap(event) {
    const {x,y}=cursor(event);
    if (x<0 || y<0 || x>svg.clientWidth || y>svg.clientHeight) return null;
    let best=null, distance=Math.max(23,radiusNow+8);
    points.forEach((pt,i)=>{
      const d=Math.hypot(x-pt.x,y-pt.y);
      if (d<distance) {distance=d;best=i;}
    });
    if (best!==null) return best;
    // Allow a short throw on a long crossing. Never jump an intervening island.
    const origin=points[pointer.node], p=puzzle();
    for (const j of p.incident[pointer.node]) {
      const e=p.edges[j], b=e.a+e.b-pointer.node, end=points[b];
      const len=Math.hypot(end.x-origin.x,end.y-origin.y);
      const t=((x-origin.x)*(end.x-origin.x)+(y-origin.y)*(end.y-origin.y))/(len*len);
      const off=Math.abs(e.horizontal?y-origin.y:x-origin.x);
      if (t>.54 && t<1 && off<Math.min(23,len*.22)) return b;
    }
    return null;
  }
  function cancelPointer() {
    if (pointer && svg.hasPointerCapture(pointer.id)) svg.releasePointerCapture(pointer.id);
    pointer=null;
    svg.querySelector('.ghost')?.remove();
    renderStatus();
  }
  function propose(event) {
    const target=document.elementFromPoint(event.clientX,event.clientY);
    if(!target || !svg.contains(target))return null;
    const island=target.closest('[data-node]'),span=target.closest('[data-edge]');
    if(!island && !span)return null;
    const toIsland=island?Number(island.dataset.node):null;
    const toSpan=span?Number(span.dataset.edge):null;
    if(toSpan===pointer.span)return null;
    return E.reroute(puzzle(),session(),pointer.span,toIsland,toSpan);
  }
  function movingSpan(event) {
    const check=propose(event), p=puzzle();
    const g=svgElement('g',{class:'ghost','pointer-events':'none'});
    function highlight(id,label,color) {
      const e=p.edges[id], a=points[e.a], b=points[e.b];
      const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
      g.append(svgElement('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:color,'stroke-dasharray':'6 3','stroke-width':4}));
      g.append(svgElement('circle',{cx:x,cy:y,r:11,fill:color}));
      g.append(svgElement('text',{x,y:y+4,'font-size':12,fill:'white','text-anchor':'middle'},label));
    }
    for(const id of check?.remove||[pointer.span])highlight(id,'−1','#ab4f31');
    if(check?.ok) {
      for(const id of check.add)highlight(id,'+1','#176654');
      $('status').textContent=t('groups',{n:check.analysis.components})+' · '+
        t('islandCount',{count:check.analysis.satisfied,total:p.islands.length});
    }else {
      const target=cursor(event), span=p.edges[pointer.span], a=points[span.a], b=points[span.b];
      g.append(svgElement('line',{x1:(a.x+b.x)/2,y1:(a.y+b.y)/2,x2:target.x,y2:target.y,
        stroke:'#ad5827','stroke-width':2,'stroke-dasharray':'3 4'}));
      $('status').textContent=check?t(check.error):t('reroute');
    }
    svg.insertBefore(g,svg.querySelector('[data-node]'));
  }
  svg.addEventListener('pointerdown',event=>{
    if (reviewing || event.button!==0 || !event.isPrimary || pointer) return;
    const node=event.target.closest('[data-node]');
    pointer={id:event.pointerId,node:node?Number(node.dataset.node):null,x:event.clientX,y:event.clientY};
    const span=!node && !erasing && event.target.closest('[data-edge]');
    if(span)pointer.span=Number(span.dataset.edge);
    svg.setPointerCapture(event.pointerId);
  });
  svg.addEventListener('pointermove',event=>{
    if (!pointer || pointer.id!==event.pointerId || (pointer.node===null && pointer.span==null)) return;
    if (!pointer.drag && Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)<7) return;
    pointer.drag=true;
    svg.querySelector('.ghost')?.remove();
    if(pointer.span!=null){movingSpan(event);return;}
    const a=pointer.node,b=snap(event), start=points[a], end=points[b] || cursor(event);
    const check=b!==null && b!==a?E.connect(puzzle(),session(),a,b,erasing):null;
    const group=svgElement('g',{class:'ghost','pointer-events':'none'});
    const color=check?.ok?'#24695c':check?'#ad3922':'#876038';
    const n=check?.ok?check.session.values[check.edgeId]:0;
    const vertical=b!==null && start.x===end.x;
    for (const d of n===2?[-4,4]:[0]) {
      const dx=vertical?d:0,dy=vertical?0:d;
      group.append(svgElement('line',{x1:start.x+dx,y1:start.y+dy,x2:end.x+dx,y2:end.y+dy,stroke:color,
        'stroke-width':3,'stroke-dasharray':n?'8 3':'3 4','stroke-linecap':'round'}));
    }
    if (check) {
      group.append(svgElement('circle',{cx:end.x,cy:end.y,r:radiusNow+4,fill:'none',stroke:color,'stroke-width':3}));
      const x=(start.x+end.x)/2, y=(start.y+end.y)/2;
      group.append(svgElement('circle',{cx:x,cy:y,r:10,fill:color}));
      group.append(svgElement('text',{x,y:y+4,fill:'white','font-size':13,'text-anchor':'middle'},check.ok?n:'×'));
      $('status').textContent=check.ok?t('moved',{a:islandName(a),b:islandName(b),count:n}):t(check.error);
    } else renderStatus();
    svg.insertBefore(group,svg.querySelector('[data-node]'));
  });
  svg.addEventListener('pointerup',event=>{
    if (!pointer || pointer.id!==event.pointerId) return;
    if(pointer.span!=null && pointer.drag) {
      const proposal=propose(event);
      cancelPointer();
      if(proposal)accept(proposal);
      return;
    }
    const old=pointer, b=old.node===null?null:snap(event);
    cancelPointer();
    if (old.node!==null) {
      if (b!==null && b!==old.node) join(old.node,b);
      else if (b===old.node && !old.drag) choose(b);
    } else if (Math.hypot(event.clientX-old.x,event.clientY-old.y)<12) {
      const edge=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-edge]');
      if (edge && svg.contains(edge)) {
        const e=puzzle().edges[Number(edge.dataset.edge)]; join(e.a,e.b);
      } else {
        selected=null; clearLesson(); report(E.survey(puzzle(),session().values),'ready'); render();
      }
    }
  });
  svg.addEventListener('pointercancel',cancelPointer);
  svg.addEventListener('lostpointercapture',event=>{if (pointer?.id===event.pointerId) cancelPointer();});
  svg.addEventListener('contextmenu',event=>{
    event.preventDefault(); cancelPointer();
    const edge=event.target.closest('[data-edge]');
    if (edge) { const e=puzzle().edges[Number(edge.dataset.edge)]; join(e.a,e.b,true); }
  });
  svg.addEventListener('click', event => { if (event.detail === 0 && !event.pointerType) { const node = event.target.closest('[data-node]'); if (node) choose(Number(node.dataset.node)); } });
  svg.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (reviewing) return;
    const node = event.target.closest('[data-node]'); if (!node) return;
    const id = Number(node.dataset.node);
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) choose(id); return; }
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!directions[event.key]) return;
    event.preventDefault();
    const [dx, dy] = directions[event.key], source = puzzle().islands[id];
    const candidates = puzzle().islands.filter(n => (n.x - source.x) * dx + (n.y - source.y) * dy > 0);
    candidates.sort((a, b) => {
      const score = n => Math.abs((n.x - source.x) * dy - (n.y - source.y) * dx) * 100 + Math.abs(n.x - source.x) + Math.abs(n.y - source.y);
      return score(a) - score(b);
    });
    if (candidates[0]) svg.querySelector(`[data-node="${candidates[0].id}"]`).focus({ preventScroll: true });
  });
  // Keep the editable chart separate from its last successful playtest.
  let pencil=1, edits=[], proof=null, verdict=null, conflict=[];
  function renderDraft() {
    $('draft').replaceChildren(); $('palette').replaceChildren();
    progress.draft.forEach((n,i)=>{
      const b=document.createElement('button');
      b.textContent=n||'·'; b.classList.toggle('filled',!!n);
      b.classList.toggle('conflict',conflict.includes(i));
      b.setAttribute('aria-label',String.fromCharCode(65+i%5)+(1+Math.floor(i/5))+' · '+n);
      b.onclick=()=>{
        const next=progress.draft.slice(); next[i]=next[i]===pencil?0:pencil;
        edit(next); $('draft').children[i].focus({preventScroll:true});
      };
      $('draft').append(b);
    });
    for (const n of [1,2,3,4,5,6,7,8,0]) {
      const b=document.createElement('button');
      b.textContent=n||'⌫';
      if (!n) b.setAttribute('aria-label',t('erase'));
      b.setAttribute('aria-pressed',n===pencil);
      b.onclick=()=>{pencil=n; renderDraft(); $('palette').children[(n+8)%9].focus({preventScroll:true});};
      $('palette').append(b);
    }
    $('check').hidden=!!proof;
    $('try').hidden=!proof;
    $('edit-undo').disabled=!edits.length;
    $('clear').disabled=!progress.draft.some(Boolean);
    $('verdict').textContent=verdict?t(verdict):'';
  }
  function edit(next,remember=true) {
    if (remember) {edits.push(progress.draft); if (edits.length>200) edits.shift();}
    progress.draft=next; proof=null; verdict=null; conflict=[];
    save(); renderDraft();
  }
  $('design').onclick=$('design-button').onclick=()=>{
    $('levels-dialog').close(); renderDraft(); openDialog('editor');
  };
  $('edit-undo').onclick=()=>{ if (edits.length) edit(edits.pop(),false); };
  $('clear').onclick=()=>edit(Array(25).fill(0));
  $('check').onclick=()=>{
    const islands=sites(progress.draft);
    const cell=i=>islands[i][0]+islands[i][1]*5;
    conflict=[];
    if (islands.length<2) verdict='few';
    else {
      const p=E.build({islands});
      const info=E.survey(p,p.edges.map(()=>0));
      if (info.shortage>=0) {verdict='impossible'; conflict=[cell(info.shortage)];}
      else if (info.stranded.length) {verdict='apart'; conflict=info.stranded.map(cell);}
      else if (islands.reduce((s,n)=>s+n[2],0)%2) verdict='odd';
      else {
        const result=E.inspect(p);
        if (result.stopped) verdict='uncertain';
        else if (!result.solutions.length) verdict='none';
        else if (result.solutions.length>1) {
          verdict='many';
          const j=result.solutions[0].findIndex((v,i)=>result.solutions[1][i]!==v);
          conflict=[cell(p.edges[j].a),cell(p.edges[j].b)];
        } else {verdict='unique'; proof=p; proof.solution=result.solutions[0];}
      }
    }
    renderDraft();
    if (proof) $('try').focus();
  };
  $('try').onclick=()=>{
    if (!proof) return;
    if (!custom || progress.custom.some((v,i)=>v!==progress.draft[i])) {
      custom=proof; progress.custom=progress.draft.slice(); progress.customRun=E.createSession(custom);
    }
    $('editor').close(); loadLevel(progress.current,'custom');
  };
  document.addEventListener('keydown',event=>{
    const key=event.key.toLowerCase();
    if (document.querySelector('dialog[open]') || event.repeat || event.altKey || ((event.ctrlKey || event.metaKey) && (key!=='z' || event.shiftKey))) return;
    if (key==='escape') {
      cancelPointer();
      if (reviewing) exitReview();
      else {resetTools();setStatus('ready');render();}
    } else if (key==='z') {event.preventDefault();doUndo();}
    else if (key==='h') {event.preventDefault();doHint();}
    else if (key==='e') {event.preventDefault();toggleErase();}
  });
  $('undo-button').onclick=doUndo;
  $('hint-button').onclick=doHint;
  $('erase-button').onclick=toggleErase;
  $('levels-button').onclick=showLevels;
  $('help-button').onclick=()=>openDialog('help-dialog');
  $('restart-button').onclick=()=>openDialog('restart-dialog');
  $('confirm-restart').onclick=()=>{
    storeRun(E.createSession(puzzle())); resetTools();
    $('restart-dialog').close(); setStatus('ready'); lastTime=performance.now(); save(); render();
  };
  $('start-button').onclick=()=>$('help-dialog').close();
  for (const button of document.querySelectorAll('.close-dialog')) button.onclick=()=>button.closest('dialog').close();
  // A rapid tap after a drag can end without a compatibility click. Own only
  // taps beginning and ending on the same result control; leave scroll alone.
  let resultTap=null;
  $('win-dialog').addEventListener('touchstart',event=>{
    const button=event.target.closest('button'), touch=event.touches[0];
    resultTap=button && event.touches.length===1 ? {button,x:touch.clientX,y:touch.clientY}:null;
  },{passive:true});
  $('win-dialog').addEventListener('touchcancel',()=>{resultTap=null;});
  $('win-dialog').addEventListener('touchend',event=>{
    const start=resultTap, touch=event.changedTouches[0]; resultTap=null;
    if (!start || !event.cancelable || event.touches.length ||
        Math.hypot(touch.clientX-start.x,touch.clientY-start.y)>12 ||
        !start.button.contains(document.elementFromPoint(touch.clientX,touch.clientY))) return;
    event.preventDefault();
    start.button.click();
  },{passive:false});
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('close',()=>{
    lastTime=performance.now();
    if (d.id==='help-dialog') {progress.introSeen=true;save();}
    if (d.id==='win-dialog' && !reviewing && E.analyze(puzzle(),session().values).won) setStatus('finished');
  });
  $('next-button').onclick=()=>{
    $('win-dialog').close();
    let next=(progress.current+1)%definitions.length;
    for (let step=0;step<definitions.length;step++,next=(next+1)%definitions.length)
      if (!progress.completed.includes(next)) break;
    loadLevel(next);
  };
  $('win-levels').onclick=()=>{$('win-dialog').close();showLevels();};
  new ResizeObserver(()=>{cancelPointer();renderBoard();}).observe($('board-wrap'));
  window.addEventListener('boopland:languagechange',()=>{
    render();
    if ($('levels-dialog').open) renderLevels();
    if ($('win-dialog').open) refreshWin();
    if ($('editor').open) renderDraft();
    if ($('pause-dialog').open) $('pause-stats').textContent=stats();
  });
  document.addEventListener('visibilitychange',()=>{
    lastTime=performance.now();
    if (document.hidden) {cancelPointer();stopPlay();save();}
  });
  window.addEventListener('pagehide',save);
  window.addEventListener('pageshow',()=>{lastTime=performance.now();});
  setInterval(()=>{
    const now=performance.now(), delta=Math.min(2,(now-lastTime)/1000);lastTime=now;
    if (!document.hidden && !reviewing && !document.querySelector('dialog[open]') && !E.analyze(puzzle(),session().values).won) {
      session().elapsed=Math.min(31536000,session().elapsed+delta);
      $('clock').textContent=timeText(session().elapsed);
      if (++saveTicks%8===0) save();
    }
  },1000);
  I.apply();
  if (!book()) setStatus('ready');
  if (session().moves) report(E.survey(puzzle(),session().values),book()?'resumed':'ready',{level:progress.current+1});
  render();
  if (!window.BooplandFeed && !progress.introSeen) openDialog('help-dialog');
  else if (E.analyze(puzzle(),session().values).won) showWin();
})();
