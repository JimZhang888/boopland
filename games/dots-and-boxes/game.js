(function () {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const { newBoard, legal, draw, chooseEdge, outcome } = window.DotsAndBoxes;
  const $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t(`dots-and-boxes.${key}`, values);
  const svg = $('board');
  const dialog = $('dialog');
  const unlockKey = 'boopland-dots-and-boxes-large-v1';
  const {shapes,analyze,run,captures,components}=window.DotsAndBoxes;
  const {standard,restore,start,today,lessons,validDate}=window.DotsPractice;
  const saveKey='boopland-dots-and-boxes-v2';
  const ink=['#526736','#b34f33','#776c59'];
  const paper=['#dce8b8','#ffdaba'];
  let unlocked=false,stored=true,cleared=[],record={},saved;
  try {
    unlocked=pageStorage().getItem(unlockKey)==='1';
  } catch { stored=false; }
  try {
    const raw=pageStorage().getItem(saveKey);
    if (raw && raw.length<8192) {
      const data=JSON.parse(raw);
      if (Array.isArray(data?.cleared)) cleared=lessons.map((_,i)=>data.cleared[i]===true);
      if (validDate(data?.record?.date) && Number.isInteger(data.record.best) &&
          data.record.best>=0 && data.record.best<=13) record={date:data.record.date,best:data.record.best,pass:data.record.pass===true};
      saved=restore(data,unlocked);
    }
  } catch (error) { if (!(error instanceof SyntaxError)) stored=false; }
  let config=saved?.config || standard(),board=saved?.board || start(config),moves=saved?.moves || [];
  let match=config.mode==='match' ? config : standard();
  let pendingTimer,selectedDot=null,focusedEdge=0,invalidPick=false,dialogMode,draft;
  let keyboardBoard=false,edgeViews,dotViews,boxViews,latest,route;
  let cursor=null,guide=null,feedback=null,drag=null,highlights=[];
  let trial=null;
  const duo=()=>config.mode==='match' && config.level==='duo';
  const level=()=>config.mode==='match' ? config.level : 'expert';
  const label=p=>t(duo() ? p ? 'two' : 'one' : p ? 'cpu' : 'you');
  const scoring=()=>board.target!==undefined;
  const completed=()=>scoring() && board.score[0]>=board.target && outcome(board);
  const nextLesson=()=>completed() && config.mode==='lesson' && config.index<lessons.length-1;
  const shapeName=name=>name==='small'?'3 × 3':name==='large'?'5 × 5':name==='tiny'?'2 × 2':t(name);

  function save() {
    try {
      if (unlocked) pageStorage().setItem(unlockKey,'1');
      const day=today();
      let latest;
      if(config.mode==='daily' && config.date!==day){
        try {latest=JSON.parse(pageStorage().getItem(saveKey));} catch {}
        if(latest?.config?.mode==='daily' && latest.config.date===day)return;
      }
      const stamp=latest?.record?.date===day ? latest.record : record;
      pageStorage().setItem(saveKey,JSON.stringify({config,moves,cleared,record:stamp}));
      stored=true;
    } catch { stored=false; }
  }

  function make(parent, tag, attrs) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
    parent.append(element);
    return element;
  }

  function buildBoard() {
    selectedDot = null;
    invalidPick = false;
    focusedEdge = 0;
    guide=null;
    drag=null;
    svg.replaceChildren();
    const span = board.size * 100 + 36, height=board.height*100+36;
    svg.setAttribute('viewBox', `-18 -18 ${span} ${height}`);
    const defs = make(svg, 'defs', {});
    const bead = make(defs, 'radialGradient', { id:'bead', cx:'.32', cy:'.26', r:'.78' });
    for (const [offset, color] of [[0,'#aab977'],[.62,'#70844b'],[1,'#425334']]) {
      make(bead, 'stop', { offset, 'stop-color':color });
    }
    const grid = make(defs, 'pattern', {
      id: 'notebook-rule', width: 20, height: 20, patternUnits: 'userSpaceOnUse',
      patternTransform: 'translate(-.5 .5)'
    });
    make(grid, 'path', {
      d: 'M20 0H0V20', fill: 'none', stroke: '#b3a582', 'stroke-width': .62, opacity: .48
    });
    make(svg, 'rect', {
      x: -18, y: -18, width: span, height, fill: 'url(#notebook-rule)',
      'pointer-events': 'none', 'aria-hidden': 'true'
    });
    for (let side = 0; side < 2; side++) {
      const pattern = make(defs, 'pattern', { id: `grain-${side}`, width: 9, height: 9, patternUnits: 'userSpaceOnUse' });
      make(pattern, 'path', { d: side ? 'M-2 2 7 11 M7 2l4 4' : 'M-2 7 7-2 M6 9l4-4', fill: 'none', stroke: ink[side], 'stroke-width': .8, opacity: .21 });
    }
    const paperCells = make(svg,'g',{'aria-hidden':true});
    const cells = make(svg, 'g', { 'aria-hidden': 'true' });
    boxViews = board.boxes.map((_, i) => {
      const {x:col,y:row}=board.boxes[i],x=100*col,y=100*row;
      make(paperCells,'rect',{x,y,width:100,height:100,fill:'#fffbec',opacity:.42});
      const group = make(cells, 'g', { transform: `translate(${x} ${y})`, visibility: 'hidden' });
      const wash = make(group, 'path', { d: 'M.8 2 Q49-.8 99 1.6L98.7 97.5Q46 100 1.6 98Z' });
      const hatch = make(group, 'rect', { x: 4, y: 4, width: 92, height: 92 });
      const mark = make(group, 'image', {
        class: 'mark', x: 26, y: 26, width: 48, height: 48
      });
      return { group, wash, hatch, mark };
    });
    const strokes = make(svg, 'g', { 'aria-hidden': 'true' });
    route=make(svg,'g',{'aria-hidden':true,'pointer-events':'none'});
    const inputs = make(svg, 'g', {});
    latest=make(inputs,'path',{class:'latest',d:'M42 -11 Q52 -14 58 -10 M50 -11 l1 -5',visibility:'hidden'});
    edgeViews = board.edges.map(edge => {
      const length = 100;
      const group = make(strokes, 'g', { transform: edgeTransform(edge) });
      const guide = make(group, 'path', { class: 'guide', d: 'M4 0H96' });
      const offset = ((edge.id * 7) % 9 - 4) * .31;
      const line = `M0 0 Q24 ${offset} 50 ${-offset} T${length} 0`;
      const drawn = make(group, 'path', { class: 'drawn', d: line, visibility: 'hidden' });
      const echo = make(group, 'path', { class: 'echo', d: `M2 2.7 Q35 ${offset + 3.4} 66 2.6 T98 2.1`, visibility: 'hidden' });
      const flecks = make(group, 'path', {
        class: 'pencil-flecks',
        d: `M7 -2.6l9 -.5 M23 ${offset - 2.1}l7 .3 M47 -2.2l18 -.2 M77 -2.65l6 .5 M91 -.62l5 .52`,
        visibility: 'hidden'
      });
      const hitGroup = make(inputs, 'g', { transform: edgeTransform(edge) });
      const hit = make(hitGroup, 'path', {
        class: 'edge-hit', d: 'M0 0 48 -47 52 -47 100 0 52 47 48 47Z',
        role: 'button', tabindex: -1, 'data-edge': edge.id
      });
      make(hitGroup, 'path', { class: 'ghost', d: 'M7 0Q52-.8 93 0' });
      return { guide, drawn, echo, flecks, hit };
    });
    const dots = make(svg, 'g', { 'aria-hidden': 'true' });
    dotViews = [];
    for (let y = 0; y <= board.height; y++) {
      for (let x = 0; x <= board.size; x++) {
        const id = y * (board.size + 1) + x;
        if (!board.edges.some(e=>(e.x===x && e.y===y) || (e.x+!e.vertical===x && e.y+Number(e.vertical)===y))) continue;
        const center = { cx: x * 100, cy: y * 100 };
        const hit = make(dots, 'circle', { ...center, r: 15, class: 'node-hit', 'data-dot': id });
        const ring = make(dots, 'circle', { ...center, r: 10, class: 'node-ring' });
        make(dots, 'path', {
          transform: 'translate(' + center.cx + ' ' + center.cy + ') rotate(' + ((id * 17) % 57 - 28) + ')',
          d: 'M-5.7.5C-6.5-3.8-1.8-6.8 2.3-5.1 6.8-3.7 6.9 1.7 3.5 4.6-.5 7-5 5.4-5.7.5Z',
          class: 'graph-dot'
        });
        dotViews[id]={ hit, ring };
      }
    }
  }

  function edgeTransform(edge) {
    return `translate(${edge.x * 100} ${edge.y * 100})${edge.vertical ? ' rotate(90)' : ''}`;
  }


  function hasHumanTurn() {
    return !outcome(board) && (trial!==null || (cursor===null && (!board.turn || duo())));
  }

  function future(b,rank) {
    const rest=b.boxes.length-b.score[0]-b.score[1];
    return b.score[b.turn]+(rest+rank)/2;
  }
  function hintFor(b) {
    const a=analyze(b,'expert',()=>0),e=b.edges[a.id];
    const chain=components(b)?.find(p=>p.edges.has(e));
    const handout=!a.cap && chain?.tips && chain.n===chain.leave;
    const cells=a.cap || a.gift ? run(b,e) : [];
    if (handout) return {...a,key:'hold',cells:[...chain.cells]};
    // Trace the optimal run only as far as the next handout.
    if (a.cap && a.values) {
      const clone=typeof structuredClone==='function'?structuredClone(b):JSON.parse(JSON.stringify(b));
      let next=a, path=[];
      while (next.cap) {
        path.push(...draw(clone,next.id).closed);
        if (outcome(clone)) break;
        next=analyze(clone,'expert',()=>0);
      }
      return {...a,key:'collect',cells:path};
    }
    return {...a,key:a.cap?'collect':a.gift?'offer':'quiet',cells};
  }
  function paintRoute() {
    route.replaceChildren();
    if (trial) trial.line.slice(0,trial.step).forEach((id,k)=>{
      const [a,b]=center(board.edges[id]),x=100*a,y=100*b;
      make(route,'circle',{class:'trial-edge',cx:x,cy:y,r:11,fill:'#fff8e9',stroke:'#68527d','stroke-width':2});
      make(route,'text',{x,y:y+5,fill:'#513a6d','font-size':14,'font-weight':700,'text-anchor':'middle'}).textContent=k+1;
    });
    if (!guide) return;
    guide.cells.forEach((i,k)=>{
      const b=board.boxes[i],x=b.x*100+50,y=b.y*100+50;
      make(route,'circle',{cx:x,cy:y,r:20,fill:'#ffebaf',stroke:'#a56832','stroke-dasharray':'4 3','stroke-width':1.5});
      make(route,'text',{x,y:y+9,fill:'#7b481d','font-size':26,'font-weight':'bold','text-anchor':'middle'}).textContent=guide.key==='collect'?k+1:'·';
    });
  }
  function copy(result,hint) {
    const p=label(board.turn),n=board.last?.closed.length;
    let title=duo()?t('turn',{p}):t(board.turn?'cpuTurn':'yourTurn'),msg;
    if (trial) {
      title=t('branch')+' '+trial.step+'/'+trial.line.length+' · '+(result ?
        label(0)+' '+board.score[0]+' – '+board.score[1]+' '+label(1) : t('turn',{p}));
      msg=invalidPick ? t('invalid') : selectedDot!==null ? t('neighbor') : t('branchTip');
    } else if (cursor!==null) {
      title=t('replay')+' · '+cursor+' / '+moves.length;
      msg=feedback?.risk ? t('avoid',{n:feedback.risk}) : feedback?.loss ? t('better',feedback)
        : feedback ? feedback.p+'  +'+n+(feedback.m!==undefined?' · '+t('predict',{n:feedback.m}):'')
        : scoring()?t('challenge'):t('basic');
    } else if (result) {
      title=scoring()?t(completed()?'cleared':'missed',{n:board.target-board.score[0]})
        : duo() && result!=='tie'?t('wins',{p:label(result==='loss'?1:0)}):t(result);
      const final=label(0)+' '+board.score[0]+' · '+label(1)+' '+board.score[1];
      msg=!stored?t('noSave'):config.mode==='daily'?t('best',{n:record.best})+' · '+final
        : config.mode==='match' && config.shape==='small' ? t('unlocked') : final;
    } else if (guide) {
      msg=t(guide.key,{n:guide.cells.length});
      if (guide.values) msg+=' '+t('predict',{n:future(board,guide.rank)});
    } else if (invalidPick) msg=t('invalid');
    else if (selectedDot!==null) msg=t('neighbor');
    else if (n) {
      msg=!hasHumanTurn()?t('againCpu',{n}):t(n===2?'double':'again');
      if (board.combo>1) title+=' · '+t('streak',{n:board.combo});
    }
    else if (!hasHumanTurn()) msg=t('wait');
    else if (config.mode==='lesson' && !moves.length) msg=t('tip'+config.index);
    else if (config.mode==='daily' && !moves.length) msg=t('challenge');
    else if (!moves.length) msg=t('first');
    else if (hint) msg=t('capture');
    else msg=t(board.moves>4?'safe':'basic');
    $('turn-title').textContent=title;
    $('turn-tip').textContent=msg;
    $('turn-box').dataset.side=(result ? result==='loss' : board.turn) ? 'cpu':'you';
  }

  function render() {
    const human=hasHumanTurn(), result=outcome(board);
    const hint=human && !trial && level()==='easy' && !guide && board.size===3 ?
      board.edges.find(e=>legal(board,e.id) && captures(board,e)) : null;
    if (!legal(board,focusedEdge)) focusedEdge=board.edges.find(e=>legal(board,e.id))?.id ?? -1;
    for (const edge of board.edges) {
      const v=edgeViews[edge.id],taken=edge.owner!==null;
      v.guide.style.visibility=taken?'hidden':'visible';
      v.guide.classList.toggle('hint',edge===hint);
      v.guide.classList.toggle('gold',edge.id===guide?.id);
      for (const path of [v.drawn,v.echo,v.flecks]) {
        path.style.visibility=taken?'visible':'hidden';
        if (taken) path.setAttribute('stroke',ink[edge.owner]);
      }
      v.hit.parentNode.style.display=human && !taken?'':'none';
      v.hit.setAttribute('tabindex',human && edge.id===focusedEdge?'0':'-1');
      v.hit.setAttribute('aria-label', t(edge.vertical?'vEdge':'hEdge',{row:edge.y+1,col:edge.x+1})+(edge.id===guide?.id?' · '+t('hint'):''));
    }
    paintRoute();
    latest.setAttribute('visibility',board.last?'visible':'hidden');
    if (board.last) latest.setAttribute('transform',edgeTransform(board.edges[board.last.id]));
    board.boxes.forEach((box,i)=>{
      const {group,wash,hatch,mark}=boxViews[i];
      if (box.owner===null) { group.setAttribute('visibility','hidden'); return; }
      wash.setAttribute('fill',paper[box.owner]);
      hatch.setAttribute('fill','url(#grain-'+box.owner+')');
      mark.setAttribute('href',box.owner?'./cross.webp':'./circle.webp');
      mark.classList.toggle('just-closed',group.getAttribute('visibility')==='hidden' && cursor===null);
      group.setAttribute('visibility','visible');
    });
    dotViews.forEach(({hit,ring},id)=>{
      hit.style.display=human?'':'none';
      ring.classList.toggle('selected',selectedDot===id);
    });
    $('sheet-name').textContent=config.mode==='lesson' ? (config.index+1)+' · '+t('l'+config.index) :
      config.mode==='daily' ? config.date : t(config.level);
    $('dimensions').textContent=scoring()?t('target',{n:board.target}):shapeName(config.shape);
    for (let i=0;i<2;i++) {
      $('label'+i).textContent=label(i);
      const score=$(i?'cpu-score':'you-score');
      score.textContent=board.score[i];
      score.parentElement.classList.toggle('active',result?board.score[i]>=board.score[1-i]:board.turn===i);
      score.parentElement.classList.toggle('victory',!!result && board.score[i]>board.score[1-i]);
    }
    $('move-count').textContent=t('lines',{used:board.moves-board.base,total:board.edges.length-board.base});
    $('ink-fill').style.width=(100*(board.moves-board.base)/(board.edges.length-board.base))+'%';
    $('normal').hidden=cursor!==null;
    $('review').hidden=cursor===null;
    const step=trial ? trial.step : cursor || 0;
    const total=trial ? trial.line.length : moves.length;
    $('prev').disabled=!step;
    $('next').disabled=step===total;
    $('mistake').disabled=!!trial || !highlights.some(i=>i!==cursor);
    $('branch').textContent=t(trial?'original':'branch');
    $('branch').setAttribute('aria-pressed',!!trial);
    $('branch').disabled=!trial && !!result;
    $('seek').max=total;
    $('seek').value=step;
    $('hint').disabled=!human;
    $('hint').setAttribute('aria-pressed',!!guide);
    $('undo').disabled=!!result || undoIndex()<0;
    $('replay').disabled=!moves.length;
    $('setup-label').textContent=t('setup');
    $('lesson-label').textContent=t(nextLesson()?'nextLesson':'lessons');
    $('progress').textContent=cleared.filter(Boolean).length+'/'+lessons.length;
    $('daily-mark').textContent=record.date===today() && record.pass?'✓':'';
    copy(result,hint);
    if (dialog.open) renderDialog();
  }
  function haltComputer() {
    clearTimeout(pendingTimer);
    pendingTimer=null;
  }
  function queueComputer() {
    haltComputer();
    if (duo() || board.turn!==1 || outcome(board) || dialog.open || document.hidden || cursor!==null) return;
    pendingTimer=setTimeout(()=>{
      pendingTimer=null;
      if (!dialog.open && !document.hidden && cursor===null) {
        const random=scoring()?()=>0:Math.random;
        move(chooseEdge(board,level(),random));
      }
    },board.last?.closed.length?520:600);
  }
  function move(id) {
    if (trial) {
      if (!legal(board,id)) return;
      trial.line=trial.line.slice(0,trial.step).concat(id);
      seekTrial(trial.step+1);
      if (keyboardBoard) (outcome(board)?$('prev'):edgeViews[focusedEdge].hit).focus({preventScroll:true});
      return;
    }
    const played=draw(board,id);
    if (!played) return;
    moves.push(id);
    guide=null;
    selectedDot=null;
    invalidPick=false;
    if (played.done) {
      if (config.mode==='match' && config.shape==='small') unlocked=true;
      if (completed() && config.mode==='lesson') cleared[config.index]=true;
      if (config.mode==='daily') {
        const best=Math.max(record.date===config.date?record.best:0,board.score[0]);
        record={date:config.date,best,pass:best>=board.target};
      }
    }
    save();
    render();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      edgeViews[id].drawn.animate([{strokeDasharray:'0 106'},{strokeDasharray:'106 106'}],{duration:145});
      const n=played.closed.length;
      if (n) {
        const badge=$(played.player?'cpu-score':'you-score').parentElement;
        badge.querySelector('.buddy').animate([{translate:'0 0'},{translate:'0 -8px',rotate:'-8deg'},{translate:'0 0'}],{duration:360});
        for (const i of played.closed) {
          const group=boxViews[i].group;
          const spark=make(group,'path',{d:'M21 30l-7-5M31 21l-1-9M73 66l10 1M68 76l5 7',stroke:'#b67b22','stroke-width':3,'stroke-linecap':'round',fill:'none'});
          spark.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}).onfinish=()=>spark.remove();
        }
      }
    }
    if (keyboardBoard && !dialog.open) {
      if (played.done) {
        keyboardBoard=false;
        $('replay').focus({preventScroll:true});
      } else if (hasHumanTurn()) edgeViews[focusedEdge].hit.focus({preventScroll:true});
    }
    queueComputer();
  }

  function undoIndex() {
    for (let i=moves.length-1;i>=0;i--) if (duo() || board.edges[moves[i]].owner===0) return i;
    return -1;
  }
  function at(index) {
    const b=start(config);
    for (let i=0;i<index;i++) draw(b,moves[i]);
    return b;
  }
  function undo() {
    const i=undoIndex();
    if (i<0 || outcome(board)) return;
    haltComputer();
    moves=moves.slice(0,i);
    board=at(i);
    selectedDot=guide=null;
    invalidPick=false;
    save();
    render();
  }
  function evaluate(b,id) {
    const a=analyze(b,'expert',()=>0);
    const stat={p:label(b.turn),id:a.id,loss:0};
    if (a.values) {
      stat.n=future(b,a.values.get(id));
      stat.m=future(b,a.rank);
      stat.loss=stat.m-stat.n;
    } else {
      // A local warning is useful before the exact horizon, but cannot
      // prove the move loses points. Exclude deliberate handouts.
      const edge=b.edges[id];
      if (!a.gift && !a.cap && edge.cells.some(i=>b.boxes[i].sides===2)
          && !b.boxes.some(c=>c.sides===3)) stat.risk=run(b,edge).length;
    }
    return stat;
  }
  function seekTrial(step) {
    if (!trial) return;
    const next=window.DotsPractice.variation(config,moves,cursor,trial.line,step);
    if (!next) return;
    cancelDrag();
    board=next;
    trial.step=step;
    selectedDot=guide=null;
    invalidPick=false;
    render();
  }
  function review(index) {
    cancelDrag();
    trial=null;
    haltComputer();
    cursor=index;
    invalidPick=false;
    selectedDot=guide=feedback=null;
    if (cursor===null) board=at(moves.length);
    else {
      board=at(Math.max(0,index-1));
      if (index) {
        feedback=evaluate(board,moves[index-1]);
        if (feedback.loss || feedback.risk) guide={id:feedback.id,cells:[]};
        draw(board,moves[index-1]);
      }
    }
    render();
    if (cursor===null) queueComputer();
  }
  function critical() {
    if (cursor===null) {
      const b=start(config),entries=[];
      moves.forEach((id,i)=>{
        if (duo() || b.turn===0) {
          const {loss,risk}=evaluate(b,id);
          if (loss || risk) entries.push({i:i+1,weight:loss?100+loss:risk});
        }
        draw(b,id);
      });
      highlights=entries.sort((x,y)=>y.weight-x.weight).map(o=>o.i);
    }
    const next=highlights.indexOf(cursor)+1;
    review(highlights[next] || highlights[0] || moves.length);
  }
  $('undo').onclick=undo;
  $('replay').onclick=()=>{critical();$('seek').focus({preventScroll:true});};
  $('exit').onclick=()=>{review(null);$('replay').focus({preventScroll:true});};
  $('branch').onclick=()=>{
    if (trial) return review(cursor);
    if (cursor===null || outcome(board)) return;
    trial={line:[],step:0};
    seekTrial(0);
    if ($('branch').matches(':focus-visible')) edgeViews[focusedEdge].hit.focus({preventScroll:true});
  };
  $('prev').onclick=()=>trial?seekTrial(trial.step-1):review(cursor-1);
  $('next').onclick=()=>trial?seekTrial(trial.step+1):review(cursor+1);
  $('seek').oninput=()=> (trial?seekTrial:review)(Number($('seek').value));
  $('mistake').onclick=critical;
  $('hint').onclick=()=>{
    if (!hasHumanTurn()) return;
    selectedDot=null;
    invalidPick=false;
    guide=guide ? null:hintFor(board);
    if (guide) focusedEdge=guide.id;
    render();
    if (guide && $('hint').matches(':focus-visible')) edgeViews[guide.id].hit.focus({preventScroll:true});
  };

  function pickDot(id) {
    guide=null;
    if (selectedDot === null || selectedDot === id) {
      selectedDot = selectedDot === id ? null : id;
      invalidPick = false;
    } else {
      const stride = board.size + 1;
      const ax = selectedDot % stride, ay = Math.floor(selectedDot / stride);
      const bx = id % stride, by = Math.floor(id / stride);
      if (Math.abs(ax - bx) + Math.abs(ay - by) === 1) {
        const edge = board.edges.find(e => e.x === Math.min(ax, bx) && e.y === Math.min(ay, by) && e.vertical === (ax === bx));
        if (edge && legal(board, edge.id)) return move(edge.id);
      }
      invalidPick = true;
      selectedDot = id;
    }
    render();
  }

  // Pointer capture keeps a drag from turning into two taps when it
  // leaves the SVG. Only adjacent endpoints commit a stroke.
  const readDot=e=>document.elementFromPoint(e.clientX,e.clientY)?.dataset.dot;
  svg.addEventListener('pointerdown',e=>{
    if (e.button || !hasHumanTurn() || !e.isPrimary || dialog.open) return;
    const {dot,edge}=e.target.dataset;
    if (dot===undefined && edge===undefined) return;
    drag={id:e.pointerId,dot,edge,x:e.clientX,y:e.clientY};
    svg.setPointerCapture(e.pointerId);
    if (dot!==undefined) dotViews[dot].ring.classList.add('selected');
  });
  function cancelDrag() {
    if (drag?.dot!==undefined) dotViews[drag.dot].ring.classList.toggle('selected',Number(drag.dot)===selectedDot);
    drag=null;
  }
  // A secondary finger may lose implicit capture on a child without
  // cancelling the stroke captured by the board.
  svg.addEventListener('lostpointercapture',e=>{
    if (e.target===svg && drag?.id===e.pointerId) cancelDrag();
  });
  svg.addEventListener('pointercancel',e=>{
    if (drag?.id===e.pointerId) cancelDrag();
  });
  svg.addEventListener('pointerup',e=>{
    if (!drag || drag.id!==e.pointerId || !hasHumanTurn() || dialog.open) return;
    const {dot,edge,x,y}=drag;
    cancelDrag();
    const end=readDot(e);
    if (dot!==undefined && end!==undefined && end!==dot) {
      selectedDot=Number(dot);
      pickDot(Number(end));
    } else if (Math.hypot(e.clientX-x,e.clientY-y)<15) {
      if (dot!==undefined) pickDot(Number(dot));
      else move(Number(edge));
    }
  });
  svg.addEventListener('click',e=>{
    if (e.detail===0 && e.target.dataset.edge!==undefined && hasHumanTurn() && !dialog.open) move(Number(e.target.dataset.edge));
  });
  document.addEventListener('pointerdown', () => { keyboardBoard = false; });
  document.addEventListener('focusin', event => {
    if (!svg.contains(event.target) && event.target !== document.body) keyboardBoard = false;
  });
  function center(edge) {
    return [edge.x + (edge.vertical ? 0 : .5), edge.y + (edge.vertical ? .5 : 0)];
  }
  svg.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || !hasHumanTurn() || event.target.dataset.edge === undefined) return;
    keyboardBoard = true;
    const from = Number(event.target.dataset.edge);
    if (['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      if (!event.repeat) move(from);
      return;
    }
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!dir) return;
    event.preventDefault();
    const [x, y] = center(board.edges[from]);
    let best = Infinity, pick = from;
    for (const edge of board.edges) {
      if (!legal(board, edge.id)) continue;
      const [nx, ny] = center(edge);
      const ahead = (nx - x) * dir[0] + (ny - y) * dir[1];
      const side = Math.abs((nx - x) * dir[1] - (ny - y) * dir[0]);
      const distance = ahead + 1.5 * side;
      if (ahead > 0 && distance < best) { best = distance; pick = edge.id; }
    }
    edgeViews[from].hit.setAttribute('tabindex', '-1');
    focusedEdge = pick;
    edgeViews[pick].hit.setAttribute('tabindex', '0');
    edgeViews[pick].hit.focus();
  });


  function fresh(c) {
    haltComputer();
    config=c;
    if (c.mode==='match') match=c;
    board=start(c);
    moves=[];
    cursor=trial=null;
    keyboardBoard=false;
    buildBoard();
    save();
    render();
    queueComputer();
  }

  const options=$('options');
  function makeText(tag,txt,container=options) {
    const el=document.createElement(tag);
    el.textContent=txt;
    container.append(el);
    return el;
  }
  function buttons(items,field) {
    const group=makeText('div','');
    group.className=field;
    items.forEach(([value,name])=>{
      const btn=makeText('button',name,group);
      btn.id=field==='shape'?value:field+value;
      if (field==='shape') {
        const rows=shapes[value];
        const art=make(btn,'svg',{viewBox:'0 0 '+rows[0].length+' '+rows.length,'aria-hidden':true});
        rows.forEach((line,y)=>[...line].forEach((ch,x)=>{
          if (ch==='#') make(art,'rect',{x:x+.06,y:y+.06,width:.88,height:.88,rx:.13,fill:'currentColor',opacity:.85});
        }));
        btn.prepend(art);
        if (value==='large' && !unlocked) btn.disabled=true;
      }
      btn.setAttribute('aria-pressed',draft[field]===value);
      btn.onclick=()=>{
        if (draft[field]===value) return;
        if (field==='shape' && draft.level==='easy' && value==='large') draft.level='normal';
        draft[field]=value;
        const top=dialog.scrollTop;
        renderDialog();
        $(btn.id).focus({preventScroll:true});
        dialog.scrollTop=top;
      };
    });
  }
  function renderDialog() {
    const mode=dialogMode;
    const actions={rules:'okay',setup:'confirm',reset:'confirm',pause:'resume',lesson:'confirm',daily:'confirm',lessons:'close'};
    $('dialog-heading').textContent=t(mode==='reset'?'restart':mode==='lesson'?'lessons':mode);
    $('rule-content').hidden=mode!=='rules';
    $('confirm-copy').hidden=mode!=='reset' && !(mode==='setup' && moves.length && !outcome(board));
    $('cancel').hidden=mode!=='reset';
    $('cancel').textContent=t(mode==='lesson'?'lessons':'cancel');
    $('accept').textContent=t(actions[mode]);
    options.replaceChildren();
    if (mode==='setup') {
      buttons(Object.keys(shapes).map(name=>[name,shapeName(name)]),'shape');
      if (!unlocked) makeText('p',t('unlock'));
      buttons(['easy','normal','expert','duo'].map(key=>[key,t(key)]),'level');
      makeText('p',t(draft.level+'Tip'));
      makeText('h3',t('firstMove'));
      buttons([0,1].map(i=>[i,t(draft.level==='duo'?i?'two':'one':i?'cpu':'you')]),'first');
    } else if (mode==='lessons') {
      makeText('p',t('challenge'));
      const group=makeText('div','');
      group.className='lesson-grid';
      lessons.forEach((_,i)=>{
        const btn=makeText('button',(i+1)+' · '+t('l'+i)+(cleared[i]?' ✓':''),group);
        btn.id='lesson'+i;
        if (cleared[i]) btn.className='passed';
        btn.onclick=()=>{
          draft={mode:'lesson',index:i};
          showDialog('lesson');
        };
      });
    } else if (mode==='lesson' || mode==='daily') {
      const puzzle=start(draft);
      const daily=mode==='daily';
      $('dialog-heading').textContent=daily?t('daily')+' · '+draft.date:t('l'+draft.index);
      $('accept').textContent=t('confirm');
      makeText('h3',t('target',{n:puzzle.target})+(daily && record.date===draft.date?' · '+t('best',{n:record.best}):''));
      makeText('p',daily?t('challenge'):t('tip'+draft.index));
      if (moves.length && !outcome(board)) $('confirm-copy').hidden=false;
      if (!daily) $('cancel').hidden=false;
    } else if (mode==='pause') {
      makeText('p',stored?$('sheet-name').textContent+' · '+$('move-count').textContent:t('noSave'));
      makeText('h3',label(0)+'  '+board.score[0]+'   /   '+label(1)+'  '+board.score[1]);
    }
    options.hidden=!options.childElementCount;
  }
  function showDialog(mode) {
    haltComputer();
    cancelDrag();
    dialogMode=mode;
    renderDialog();
    if (!dialog.open) dialog.showModal();
    $('close').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  $('setup').onclick=()=>{
    draft={...match};
    showDialog('setup');
  };
  $('reset').onclick=()=>moves.length && !outcome(board)?showDialog('reset'):fresh(config);
  $('lessons').onclick=()=>{
    if (nextLesson()) {
      draft={mode:'lesson',index:config.index+1};
      showDialog('lesson');
    } else showDialog('lessons');
  };
  $('daily').onclick=()=>{draft={mode:'daily',date:today()};showDialog('daily');};
  $('pause').onclick=()=>showDialog('pause');
  $('help').onclick=()=>showDialog('rules');
  $('close').onclick=()=>dialog.close();
  $('cancel').onclick=()=>dialogMode==='lesson'?showDialog('lessons'):dialog.close();
  $('accept').onclick=()=>{
    dialog.close();
    if (dialogMode==='reset') fresh(config);
    if (['setup','lesson','daily'].includes(dialogMode)) fresh(draft);
  };
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape'&&!e.altKey&&!e.ctrlKey&&!e.metaKey && !dialog.open) {
      e.preventDefault();
      if (trial) review(cursor);
      else if (cursor!==null) review(null);
      else if (selectedDot!==null || guide) {
        selectedDot=guide=null;
        invalidPick=false;
        render();
      } else showDialog('pause');
    }
  });
  dialog.addEventListener('close',queueComputer);
  document.addEventListener('visibilitychange',queueComputer);
  window.addEventListener('pagehide',haltComputer);
  window.addEventListener('pageshow',queueComputer);
  window.BooplandDay?.onChange(() => {
    $('daily-mark').textContent=record.date===today() && record.pass?'✓':'';
    if(dialog.open&&dialogMode==='daily'){
      draft={mode:'daily',date:today()};
      renderDialog();
    }
  });
  window.addEventListener('boopland:languagechange',()=>!trial && cursor!==null?review(cursor):render());
  buildBoard();
  render();
  queueComputer();
})();