(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const { lines, points } = FiveDiceScorebook;
  const t = (key, values) => BooplandI18n.t('fiveDice.' + key, values);
  const get = id => document.getElementById(id);
  const recordKey = 'boopland-five-dice-scorebook-best';
  const faceLines = { fours: 4, fives: 5, sixes: 6 };
  const idleDice = [4, 2, 6, 3, 5];
  const pips = [[], [[50,47]], [[30,27],[70,66]], [[30,27],[50,47],[70,66]],
    [[30,27],[70,27],[30,66],[70,66]], [[30,27],[70,27],[50,47],[30,66],[70,66]],
    [[30,27],[70,27],[30,47],[70,47],[30,66],[70,66]]];
  const shapeMarks = {
    short: '<path d="M2 18h4v-4h5v-4h5V6h5M2 21h19"/>',
    long: '<path d="M1 19h4v-4h4v-4h4V7h4V3h5M2 22h20"/>',
    house: '<path d="m2 11 10-8 10 8M5 9v11l14-.3V9M10 20v-7h4v7"/>',
    five: '<path d="m12 2 3 6.2 7 1.1-5.1 5 .9 7-5.9-3.2-6.3 3.1 1.3-7-5-5 7-1.1z"/>',
    chance: '<path d="M10.5 13C1 9 6 2 10 5c1-5 8-4 6.1 2.6 6.5-3.3 9.3 3.7 3.1 6.4 4.9 4.1-.6 9.7-5.3 4.1-3.8 5.3-9.3 1.2-6.5-2.8M13 12c-1.2 4.2-4 7.4-9 10"/>'
  };
  const scoreRule = line => faceLines[line] ? t('faceRule', { face: faceLines[line] }) : t(line + 'Rule');
  const svg = (body, cls, viewBox) => '<svg class="' + cls + '" viewBox="' + viewBox + '" focusable="false" aria-hidden="true">' + body + '</svg>';
  function dieArt(n) {
    const color = n === 1 || n === 4 ? '#bc492f' : '#394f38';
    const spots = pips[n].map(([x,y]) => {
      const r = n === 1 ? 9.6 : 6.6;
      return `<g transform="translate(${x} ${y})">
        <circle cy="1" r="${r+.6}" fill="#fff7d5"/>
        <circle r="${r}" fill="${color}"/>
        <path d="M-4 0Q-3-5 2-4" fill="none" stroke="#23170f" opacity=".45" stroke-linecap="round" stroke-width="1.5"/>
        <ellipse cx="2.5" cy="2.8" rx="1.7" ry="1" fill="#fff1ca" opacity=".65"/>
      </g>`;
    }).join('');
    const face = '<image href="./ivory.webp" x="5" y="4" width="90" height="87" preserveAspectRatio="none"/>';
    return svg(face + spots, 'die-face', '0 0 100 100');
  }
  function lineIcon(line) {
    if (!faceLines[line]) return svg(shapeMarks[line], 'icon line-illustration', '0 0 24 24');
    const dots = pips[faceLines[line]].map(([x,y]) => '<circle cx="' + x + '" cy="' + y + '" r="7.2"/>').join('');
    return svg('<path d="m3 3 17-.6q1.7 0 1.5 1.8l-.3 15.7q0 1.4-1.6 1.4l-16 .2q-1.4 0-1.4-1.5l-.4-15.4Q1.7 3 3 3z"/><g fill="currentColor" stroke="none" transform="scale(.24)">' + dots + '</g>', 'icon line-illustration', '0 0 24 24');
  }
  function makeControls() {
    for (let i = 0; i < 5; i++) {
      const die = document.createElement('button');
      die.className = 'die';
      die.type = 'button';
      die.innerHTML = '<span class="die-picture"></span><span class="keep-label" hidden></span>';
      die.addEventListener('click', () => { if (game.left && book.toggle(i)) changed(); });
      get('dice').append(die);
    }
    for (const line of lines) {
      const row = document.createElement('button');
      row.type = 'button';
      row.dataset.line = line;
      row.className = 'line';
      row.innerHTML = lineIcon(line) + '<span class="line-copy"><span class="line-name"></span><span class="line-rule"></span></span><span class="value"><svg class="icon" hidden aria-hidden="true"><use href="#i-check"/></svg><span></span></span>';
      row.addEventListener('click', () => {
        if (book.entries.has(line)) return showHistory(game, game.history.findIndex(h=>h.line===line));
        if (!book.rolls || game.reserved(line)) return;
        showDialog(line);
      });
      get('lines').append(row);
    }
  }
  function renderDice() {
    const dice = book.rolls ? book.dice : idleDice;
    Array.from(get('dice').children).forEach((die, i) => {
      if (die.dataset.face !== String(dice[i])) {
        die.dataset.face = dice[i];
        die.querySelector('.die-picture').innerHTML = dieArt(dice[i]);
      }
      die.disabled = !book.rolls || game.left === 0 || book.done;
      die.setAttribute('aria-pressed', String(book.held[i]));
      die.setAttribute('aria-label', t('die', { i: i + 1, n: dice[i] }));
      const label = die.querySelector('.keep-label');
      label.hidden = !book.held[i];
      label.textContent = '✓';
      node(label,'span',' '+t('keep'));
    });
  }
  function renderLines() {
    const preview = book.rolls ? points(book.dice) : null;
    for (const row of get('lines').children) {
      const line = row.dataset.line;
      const locked = book.entries.has(line);
      const n = locked ? book.entries.get(line) : preview?.[line];
      const omitted = game.task && !game.task.lines.includes(lines.indexOf(line));
      const reserved = game.reserved(line);
      row.classList.toggle('omitted',!!omitted);
      row.disabled = omitted || reserved || (!locked && !preview);
      row.classList.toggle('locked', locked);
      row.classList.toggle('available', !row.disabled && !locked);
      row.classList.toggle('zero', !row.disabled && n === 0);
      row.querySelector('.line-name').textContent = t(line);
      row.querySelector('.line-rule').textContent = reserved ? t('lock') : scoreRule(line);
      const status = omitted ? '—' : reserved ? t('lock') : locked ? t('locked',{n}) : preview ? t('preview',{n}) : t('pending');
      row.setAttribute('aria-label', [t(line),scoreRule(line),status].join(' · '));
      row.querySelector('.value .icon').toggleAttribute('hidden', !locked || !!omitted);
      row.querySelector('.value span').textContent = omitted ? '×' : reserved ? '◆' : n ?? '–';
    }
  }

  const {advice,odds,validSeed,puzzles,merge} = DiceStrategy;
  const saveKey = 'boopland-five-dice-scorebook-v2';
  const dialog = get('dialog'), body = get('body');
  let game, book, best = null, record = false, stored = true, archive = [], stars = [], personal = [];
  let dialogMode, pending, review, reviewIndex, codeDraft, defaultDay, zeroChoice;
  const isScore = n => Number.isInteger(n) && n >= 0 && n <= 250;
  function readBest() {
    try {
      const raw = pageStorage().getItem(recordKey);
      return /^\d+$/.test(raw) && isScore(+raw) ? +raw : null;
    } catch { stored = false; return null; }
  }
  function load() {
    best = readBest();
    let data;
    try { data = JSON.parse(pageStorage().getItem(saveKey)); } catch {}
    if (data?.v === 2) {
      if (Array.isArray(data.stars)) stars = puzzles.map((_,i) => [1,2].includes(data.stars[i]) ? data.stars[i] : 0);
      if (Array.isArray(data.personal)) personal = data.personal.slice(0,24).filter(r => validSeed(r?.code) && isScore(r.n));
      if (Array.isArray(data.archive)) for (const item of data.archive.slice(0,6)) {
        try { const past = DiceSession.unpack(item); if (past.book.done) archive.push(past); } catch {}
      }
      try { game = DiceSession.unpack(data.game); } catch {}
    }
    game ??= new DiceSession();
    book = game.book;
  }
  let sessionOnly=false;
  function save() {
    try {
      const day=today();
      sessionOnly=false;
      if(game.mode==='seed' && game.code===openedOn && day!==openedOn){
        let peer;
        try { peer=JSON.parse(pageStorage().getItem(saveKey)); } catch {}
        if(peer?.v===2 && peer.game?.mode==='seed' && peer.game.code===day){
          // A dated score can join the book without replacing the newer live dice.
          sessionOnly=true;
          if(book.done){
            const others=Array.isArray(peer.personal)?peer.personal:[];
            const previous=others.find(p=>p?.code===game.code)?.n;
            const n=Math.max(book.total,isScore(previous)?previous:0);
            peer.personal=[{code:game.code,n},...others.filter(p=>p?.code!==game.code)].slice(0,24);
            const history=Array.isArray(peer.archive)?peer.archive:[];
            const packed=game.pack();
            peer.archive=[packed,...history.filter(g=>JSON.stringify(g)!==JSON.stringify(packed))].slice(0,6);
            pageStorage().setItem(saveKey,JSON.stringify(peer));
          }
          return;
        }
      }
      pageStorage().setItem(saveKey,JSON.stringify({v:2,game:game.pack(),archive:archive.map(g=>g.pack()),stars,personal}));
      stored = true;
    } catch { stored = false; }
  }
  function changed() { save(); render(); }
  function finish() {
    archive.unshift(game);
    archive.length = Math.min(6,archive.length);
    if (game.mode === 'solo') {
      const old = readBest();
      if (old !== null) best = Math.max(best ?? 0,old);
      record = best === null || best < book.total;
      if (record) {
        best = book.total;
        try { pageStorage().setItem(recordKey,String(best)); } catch { stored = false; }
      }
    }
    if (game.cleared) stars[game.code] = Math.max(stars[game.code] || 0,book.total === game.task.max ? 2 : 1);
    if (game.mode === 'seed') {
      const n = personal.find(p => p.code === game.code)?.n;
      record = n === undefined || n < book.total;
      personal = [{code:game.code,n:Math.max(n || 0,book.total)},...personal.filter(p => p.code !== game.code)].slice(0,24);
    }
  }
  const set = (id,s) => { get(id).textContent = s; };
  const pad = n => String(n).padStart(2,'0');
  const title = g => t(g.mode) + (g.task ? ' '+pad(g.code+1) : g.code ? ' · '+g.code : '');
  const lastRule = task => task.last === undefined ? '' : t('last',{name:t(lines[task.last])});
  const pet = mode => svg('<use href="#i-'+(mode==='owl'?'owl':'fox')+'"/>','avatar','0 0 120 105');
  const today = () => {
    const now = new Date();
    return now.getFullYear() + '-' + pad(now.getMonth()+1) + '-' + pad(now.getDate());
  };
  function outcome(g) {
    if (g.task) return t(g.cleared ? (g.book.total === g.task.max ? 'peak':'cleared') : 'failed');
    if (g.rival) return t(g.book.total === g.rival.total ? 'tie' : g.book.total > g.rival.total ? 'won':'lost');
    return t(g===game && record ? 'record':'finished');
  }
  function render() {
    const {history,task,rival,mode} = game;
    const last = history.at(-1);
    set('round',pad(Math.min(history.length+1,game.length)));
    document.querySelector('.denom').textContent = '/ '+pad(game.length);
    set('total',book.total);
    set('best',mode==='seed' ? personal.find(p=>p.code===game.code)?.n ?? '—' : best ?? '—');
    document.querySelector('.best').hidden = !!task || !!rival;
    document.querySelector('.best span').textContent = t('best')+(mode==='seed'?' · #':'');
    document.querySelector('.roll-meter').hidden = book.done;
    [...get('ticks').children].forEach((node,i) => {
      node.classList.toggle('used', i<book.rolls);
      node.hidden = !!task && i >= Math.max(1,book.rolls)+game.budget;
    });
    get('ticks').setAttribute('aria-label',t('rolls')+' '+book.rolls+' / '+get('ticks').querySelectorAll('i:not([hidden])').length);
    const status = get('status');
    status.querySelector('use').setAttribute('href',mode === 'owl' || task ? '#i-owl':'#i-fox');
    status.querySelector('span').textContent = task ? title(game)+' · '+t('goal')+' '+task.target+' · '+t('budget',{n:game.budget})
      : rival ? title(game)+'  '+ rival.total + (last ? ' · '+t(last.rival.line)+' +'+last.rival.n : ' · '+t(mode+'Style'))
      : title(game) + (mode==='solo' ? ' · '+t('goal')+' 150' : '');
    get('dice').hidden = book.done;
    get('result').hidden = !book.done;
    const hint = get('hint');
    let msg = !book.rolls ? (last ? t('nextHint',{name:t(last.line),n:last.n}) : t('startHint'))
      : !game.left ? t('pick') : game.mask === 31 ? t('allHint') : game.mask ? t('againHint') : t('turnHint');
    if (task && book.rolls && game.left) msg = t('forecast')+'  →  '+game.next.map((n,i)=>book.held[i]?'✓':n).join('　');
    if (task && !book.rolls) msg = [t('noZero'),lastRule(task)].filter(Boolean).join(' · ');
    if (book.done) {
      set('result-heading',outcome(game));
      set('final-score',book.total);
      msg = rival ? t(mode)+'  '+rival.total : task ? (history.some(h=>!h.n) ? t('noZero') : t('peak')+' '+task.max) : mode==='solo' ? t('goal')+' 150 · '+t(book.total>=150?'cleared':'failed') : '';
    }
    hint.textContent = msg;
    hint.classList.toggle('forecast',!!task && !!book.rolls && game.left>0);
    const compare = get('compare');
    compare.textContent = t(book.done ? 'history' : task ? 'forecast' : book.rolls ? 'compare':'task');
    const main = get('roll');
    const action = book.done ? task ? (game.cleared && game.code+1 < puzzles.length ? 'next':'restart') : mode==='seed' ? 'retrySame':'again'
      : !book.rolls ? 'roll' : !game.left ? 'pick' : game.mask===31 ? 'release':'reroll';
    main.disabled = !book.done && book.rolls>0 && !game.left;
    main.querySelector('span').textContent = t(action)+(action==='reroll'?' ×'+book.held.filter(v=>!v).length:'');
    main.querySelector('use').setAttribute('href',action==='pick'?'#i-pencil':'#i-die');
    renderDice();
    renderLines();
    if (dialog.open) renderDialog();
  }

  // All dynamic copy goes through textContent, including challenge codes.
  function node(parent,tag,text,cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }
  const para = (s,cls) => node(body,'p',s,cls);
  function btn(parent,id,text,fn,cls='secondary') {
    const el = node(parent,'button',text,cls);
    if (id) el.id = id;
    el.onclick = fn;
    return el;
  }
  function mini(parent,dice,mask=0) {
    const row = node(parent,'div',undefined,'mini');
    dice.forEach((n,i) => {
      const keep = mask & 1<<i;
      const d = node(row,'span',undefined,keep?'kept':'');
      d.setAttribute('aria-label',n+(keep?' '+t('keep'):''));
      d.setAttribute('role','img');
      d.innerHTML = dieArt(n);
    });
  }
  const close = () => { dialogMode = null; dialog.close(); };
  function showDialog(mode) {
    zeroChoice = false;
    dialogMode = mode;
    if (mode === 'modes') {
      defaultDay = game.mode==='seed' ? null : today();
      codeDraft = defaultDay ?? game.code;
    }
    renderDialog();
    if (!dialog.open) dialog.showModal();
    get('dismiss').focus({preventScroll:true});
    dialog.scrollTop = 0;
  }
  function start(mode, code='') {
    lastRoll = -Infinity;
    game = new DiceSession(mode,code);
    book = game.book;
    record = false;
    close();
    changed();
    get('roll').focus({preventScroll:true});
  }
  function request(mode,code='') {
    if (book.done || (!book.rolls && !game.history.length)) return start(mode,code);
    pending = {mode,code};
    showDialog('replace');
  }
  function menu() {
    const modes = node(body,'div',undefined,'mode-grid');
    btn(modes,'solo',t('solo')+' · 8',()=>request('solo'));
    btn(modes,'tasks',t('task')+'  '+stars.filter(Boolean).length+' / '+puzzles.length,()=>showDialog('tasks'));
    for (const m of ['fox','owl']) {
      const b = btn(modes,m,'',()=>request(m),'versus');
      b.innerHTML = pet(m);
      node(b,'b',t(m));
      node(b,'span',t(m+'Style'));
    }
    btn(modes,'open-reels','↕ '+t('reels')+' · '+DiceStrategy.reels.length,()=>showDialog('reels'));
    para(t('fair'),'note');
    const label = node(body,'label',t('seed'),'section');
    label.htmlFor = 'code';
    const row = node(body,'div',undefined,'seed-row');
    const input = node(row,'input');
    input.id = 'code'; input.value = codeDraft; input.maxLength = 16; input.autocomplete = 'off';
    const play = btn(row,'seed',t('start'),()=>{if (validSeed(codeDraft)) request('seed',codeDraft);},'primary');
    input.oninput = () => {
      codeDraft = input.value.trim().toUpperCase();
      if (codeDraft !== defaultDay) defaultDay = null;
      play.disabled = !validSeed(codeDraft);
    };
    input.onkeydown = e => { if (e.key==='Enter') play.click(); };
    input.oninput();
    btn(body,'today',t('today')+' · '+today(),()=>request('seed',today()),'link');
    para(t('seedInfo'),'note');
    if (!stored) para(t('offline'),'warn');
  }
  let reelIndex=0, offsets=[0,0,0,0,0];
  function placeReel(index) {
    reelIndex=index;
    offsets.fill(0);
    showDialog('reels');
  }
  function turnColumn(col,dir) {
    offsets[col]=(offsets[col]+dir+3)%3;
    renderDialog();
    for(const die of body.querySelectorAll('[data-col="'+col+'"]')){
      bounce(die,[{transform:'translateY('+(-dir*10)+'px)',opacity:.5},{transform:'none',opacity:1}],155);
    }
    get('down'+col)?.focus({preventScroll:true});
  }
  function reels() {
    const tasks=DiceStrategy.reels;
    const rows=DiceStrategy.align(tasks[reelIndex],offsets);
    const solved=rows.every(r=>r.met);
    const bar=node(body,'div',undefined,'reel-bar');
    btn(bar,'previous-reel','‹',()=>placeReel(reelIndex-1)).disabled=reelIndex===0;
    node(bar,'b',pad(reelIndex+1)+' / '+tasks.length+(solved?'  ✓ '+t('cleared'):''));
    btn(bar,'next-reel','›',()=>placeReel(reelIndex+1)).disabled=reelIndex===tasks.length-1;
    para(t('reelRule'),'note');
    const grid=node(body,'div',undefined,'reel-grid');
    for(const {line,dice,met} of rows) {
      const title=t(line)+(faceLines[line]?' ×3+':'');
      const heading=node(grid,'strong',(met?'✓ ':'○ ')+title,met?'matched':'');
      heading.title=scoreRule(line);
      dice.forEach((n,i)=>{
        const die=node(grid,'span',undefined,met?'matched':'');
        die.dataset.col=i;
        die.innerHTML=dieArt(n);
        die.setAttribute('aria-label',t('die',{i:i+1,n}));
        die.setAttribute('role','img');
        die.onclick=()=>turnColumn(i,1);
      });
    }
    for(let i=0;i<5;i++) {
      const b=btn(grid,'down'+i,'↓ '+(i+1),e=>turnColumn(i,e.shiftKey?-1:1));
      b.oncontextmenu=e=>{e.preventDefault();turnColumn(i,-1);};
      b.onkeydown=e=>{
        if(['ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault();turnColumn(i,e.key==='ArrowUp'?-1:1);
        }
      };
    }
    const row=node(body,'div',undefined,'choices');
    btn(row,'reset-reel',t('restart'),()=>placeReel(reelIndex));
    if(solved && reelIndex+1<tasks.length)btn(row,'advance-reel',t('next'),()=>placeReel(reelIndex+1),'primary');
    else btn(row,'reel-back',t('modes'),()=>showDialog('modes'));
  }
  function tasks() {
    btn(body,'reels-from-tasks','↕ '+t('reels')+' · '+DiceStrategy.reels.length,()=>showDialog('reels'));
    para(t('taskRule'));
    const list = node(body,'div',undefined,'tasks');
    puzzles.forEach((p,i)=>{
      const b = btn(list,'task'+i,'',()=>request('task',i));
      node(b,'b',pad(i+1)+'   '+(stars[i]===2?'★':stars[i]?'✓':'')+'  ≥ '+p.target);
      node(b,'span',p.lines.map(k=>t(lines[k])).join(' · '));
      node(b,'small',lastRule(p) || t('budget',{n:p.budget}));
    });
  }
  function switchHold(mask) {
    if (game.hold(mask)) {close(); changed();}
  }
  function move(parent,choice,label,score,apply=true,dice=book.dice) {
    const card = node(parent,'div',undefined,'move');
    node(card,'b',label);
    node(card,'strong',score);
    if (choice.i !== undefined) {
      const line = lines[choice.i];
      const text = t(line)+' +'+points(dice)[line];
      if (apply) btn(card,'',text,()=>showDialog(line));
      else node(card,'span',text);
    } else {
      mini(card,dice,choice.mask);
      if (apply) btn(card,'',t(choice.mask ? 'use':'release'),()=>switchHold(choice.mask));
    }
  }
  function compare() {
    const {writes,trials,current,best} = advice(game.open,book.dice,game.left,game.mask);
    const total = v => '≈ '+(book.total+v).toFixed(1);
    move(body,best,t('recommend'),total(best.value));
    if (current && current.id !== best.id) move(body,current,t('current'),total(current.value),false);
    const other = trials.find(trial=>trial.id!==best.id && trial.id!==current?.id);
    if (other) move(body,other,t('reroll'),total(other.value));
    const grid = node(body,'div',undefined,'compare-grid');
    const showOdds = game.canRoll;
    for (const s of [t('now'),'+',t('expected'),showOdds?'%':'']) node(grid,'small',s);
    for (const w of writes) {
      btn(grid,'',t(lines[w.i]),()=>showDialog(lines[w.i]),'link');
      node(grid,'b',w.n);
      node(grid,'span',total(w.value));
      const p = showOdds && odds(book.dice,game.mask,w.i)*100;
      node(grid,'span',showOdds ? p>0 && p<0.1 ? '<0.1%' : +p.toFixed(1)+'%' : '');
    }
    para(t('estimate'),'note');
  }
  function forecast() {
    const task = game.task;
    para([t('goal')+' ≥ '+task.target,'★ '+task.max,t('budget',{n:game.budget}),lastRule(task)].filter(Boolean).join(' · '),'section');
    para(t('taskRule'),'note');
    if (book.rolls) {
      const out = node(body,'div');
      btn(out,'hint-step',t('hint'),()=>{
        out.replaceChildren();
        const plan = game.plan();
        if (plan.value < task.target) node(out,'p',t('impossible'),'warn');
        else move(out,plan,t('recommend'),'→ '+plan.value);
      });
      if (game.left) {
        para(t('current')+' → '+t('forecast'));
        mini(body,merge(book.dice,game.mask,game.next),game.mask);
      }
    }
    const table = node(body,'div',undefined,'forecast-table');
    game.rows.forEach((round,j)=>{
      const col = node(table,'div',undefined,j===game.history.length?'active':'');
      node(col,'b',t('round')+' '+(j+1));
      round.forEach((r,k)=>node(col,'div',r.join(' '),j===game.history.length && k===book.rolls?'active':''));
    });
    btn(body,'retry',t('restart'),()=>request(game.mode,game.code));
  }

  function showHistory(g=game,index=g.history.length-1) {
    review = g; reviewIndex = index;
    showDialog('history');
  }
  function recap() {
    const g = review, h = g.history[reviewIndex];
    para([title(g),g.book.total+(g.rival?' / '+g.rival.total:''),g.book.done ? outcome(g) : ''].join('  '),'section');
    if (g.task) para([t('goal')+' ≥ '+g.task.target,t('noZero'),lastRule(g.task)].filter(Boolean).join(' · '),'note');
    if (h) {
      if (!g.task && g.book.done) {
        const order = DiceStrategy.reassign(g.history);
        const details = node(body,'details',undefined,'order');
        node(details,'summary',t('order')+' · '+g.book.total+' → '+order.score);
        node(details,'p',t('orderNote'),'note');
        for (const [i,option] of order.rows.entries()) {
          const original = g.history[i];
          const row = node(details,'div',undefined,original.line===option.line && original.n===option.n ? 'same':'swap');
          node(row,'b',i+1);
          node(row,'span',t(original.line)+' +'+original.n);
          node(row,'span','→');
          node(row,'span',t(option.line)+' +'+option.n);
        }
      }
      const bar = node(body,'div',undefined,'turns');
      g.history.forEach((_,i)=>{
        const b = btn(bar,'',i+1,()=>showHistory(g,i));
        b.setAttribute('aria-pressed',i===reviewIndex);
      });
      for (const [side,turn] of [[t('sheet'),h],[t(g.mode),h.rival]]) {
        if (!turn) continue;
        para(side+' · '+t(turn.line)+' +'+turn.n+' → '+turn.total,'section');
        for (const step of turn.rolls) mini(body,step.dice,step.mask);
        para(scoreRule(turn.line)+(turn.zero && points(turn.rolls.at(-1).dice)[turn.line] ? ' · '+t('zero') : ''),'note');
      }
      if (!g.task) {
        const open = 255 - g.history.slice(0,reviewIndex).reduce((s,r)=>s+(1<<lines.indexOf(r.line)),0);
        const last = h.rolls.at(-1);
        const {best,writes} = advice(open,last.dice,3-h.rolls.length);
        const chosen = writes.find(w=>lines[w.i]===h.line);
        const delta = best.value-chosen.value+chosen.n-h.n;
        move(body,best,t('recommend')+' · '+t('expected'),'+'+Math.max(0,delta).toFixed(1),false,last.dice);
        if (h.rolls.length>1) {
          const details = node(body,'details');
          node(details,'summary',t('compare')+' · '+t('reroll'));
          h.rolls.slice(0,-1).forEach((step,i)=>{
            const a = advice(open,step.dice,2-i,h.rolls[i+1].mask);
            const prefix = t('rolls')+' '+(i+1)+' · ';
            move(details,a.current,prefix+t('current'),'≈ '+(h.total-h.n+a.current.value).toFixed(1),false,step.dice);
            move(details,a.best,prefix+t('recommend'),'≈ '+(h.total-h.n+a.best.value).toFixed(1),false,step.dice);
          });
        }
      }
      if (g.book.done && (g.task || g.mode==='seed')) {
        btn(body,'retry',t(g.task?'restart':'retrySame'),()=>request(g.mode,g.code));
      }
    } else para(t('empty'));
    if (archive.length) {
      para(t('archive'),'section');
      for (const past of archive) btn(body,'',title(past)+' · '+past.book.total+(past.rival?' / '+past.rival.total:'')+' · '+outcome(past),()=>showHistory(past),'archive');
    }
  }
  function confirm(line) {
    const n = points(book.dice)[line];
    para(scoreRule(line));
    mini(body,book.dice);
    para(zeroChoice ? t('zeroConfirm',{n}) : t('total')+'   '+book.total+' + '+n+' → '+(book.total+n),'section');
    if (!n || zeroChoice) {
      const options = lines.filter(k=>!book.entries.has(k) && !game.reserved(k));
      const high = Math.max(...options.map(k=>points(book.dice)[k]));
      para((game.task ? t('noZero')+' · ' : '')+t('zero')+(high?'  /  '+t(options.find(k=>points(book.dice)[k]===high))+' +'+high:''),'warn');
    }
    para(t(game.task ? 'ink':'warning'),'note');
    const choices = node(body,'div',undefined,'choices');
    if (!zeroChoice) {
      btn(choices,'write',t('write',{n}),()=>write(line,false),n?'primary':'danger');
      if (n) btn(choices,'zero',t('zero'),()=>{
        zeroChoice = true; renderDialog(); get('dismiss').focus({preventScroll:true});
      },'link');
      else btn(choices,'cancel',t('cancel'),close);
    } else {
      btn(choices,'cancel',t('cancel'),()=>showDialog(line));
      choices.classList.add('reversed');
      btn(choices,'confirm-zero',t('zero'),()=>write(line,true),'danger');
    }
  }
  function renderDialog() {
    const m = dialogMode;
    if (!m) return;
    body.replaceChildren();
    set('dialog-title',t(m==='help'?'helpTitle':m==='tasks'?'task':m==='replace'?'start':m));
    if (m==='help') {
      const list = node(body,'ol');
      for (const k of ['help1','help2','help3']) node(list,'li',t(k));
      para(t('estimate')); para(t('fair')); para(t('taskRule')); para(t('keyboard'),'note');
      btn(body,'got-it',t('close'),close,'primary');
    } else if (m==='modes') menu();
    else if (m==='tasks') tasks();
    else if (m==='reels') reels();
    else if (m==='forecast') forecast();
    else if (m==='compare') compare();
    else if (m==='history') recap();
    else if (m==='replace') {
      para(t('replace'),'warn');
      para(t(pending.mode)+' '+(pending.mode==='task'?pending.code+1:pending.code));
      const row = node(body,'div',undefined,'choices');
      btn(row,'cancel',t('cancel'),close);
      btn(row,'replace',t('start'),()=>start(pending.mode,pending.code),'primary');
    } else if (m==='pause') {
      para(title(game)+' · '+t('total')+' '+book.total);
      para(sessionOnly?BooplandI18n.t('common.sessionOnly'):t(stored?'saved':'offline'),'note');
      const row = node(body,'div',undefined,'choices');
      btn(row,'resume',t('resume'),close,'primary');
      btn(row,'restart',t('restart'),()=>request(game.mode,game.code));
      const back = node(body,'a',BooplandI18n.t('common.back'),'nav-link');
      back.href = BooplandI18n.withLanguage('../../games.html');
    } else confirm(m);
  }
  function bounce(el,frames,ms) {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate?.(frames,{duration:ms,easing:'ease-out'});
  }
  function write(line,zero) {
    if (dialogMode !== line || !game.write(line,zero)) return;
    close();
    if (book.done) finish();
    changed();
    const row = document.querySelector('[data-line="'+line+'"] .value');
    bounce(row,[{scale:'1.7',opacity:0},{scale:'.92',opacity:1},{scale:'1'}],300);
    bounce(get('total'),[{scale:'1.35',color:'#ac482e'},{scale:'1'}],340);
    bounce(document.querySelector('.pet'),[{rotate:'0deg'},{rotate:'-13deg',translate:'0 -4px'},{rotate:'4deg'},{rotate:'0deg'}],440);
    get('roll').focus({preventScroll:true});
  }
  let lastRoll = -Infinity;
  function roll() {
    if (book.done) {
      const next = game.cleared && game.code+1<puzzles.length;
      return start(game.mode,next?game.code+1:game.code);
    }
    if (game.mask===31 && game.left) return switchHold(0);
    if (performance.now()-lastRoll<220 || !game.roll()) return;
    lastRoll = performance.now();
    changed();
    for (const [i, die] of Array.from(get('dice').children).entries()) {
      if (book.held[i]) continue;
      const dx = (2-i)*5;
      bounce(die.querySelector('.die-picture'),[
        {transform:'translate('+dx+'px,4px) rotate(-35deg)',opacity:.7},
        {transform:'translateY(-7px) rotate(13deg)'},
        {transform:'translateY(2px) rotate(-4deg)'},{transform:'none'}
      ],240+i*15);
    }
    if (!game.left) get('lines').querySelector('.available')?.focus({preventScroll:true});
  }
  get('roll').onclick = roll;
  get('compare').onclick = () => book.done ? showHistory() : showDialog(game.task?'forecast':book.rolls?'compare':'tasks');
  get('status').onclick = () => game.task && !book.done ? showDialog('forecast') : game.history.length ? showHistory() : showDialog('modes');
  get('history').onclick = () => showHistory();
  get('pause').onclick = () => {save(); showDialog('pause');};
  get('help').onclick = () => showDialog('help');
  get('modes').onclick = () => showDialog('modes');
  get('dismiss').onclick = close;
  dialog.oncancel = () => { dialogMode = null; };
  document.addEventListener('keydown', e=>{
    if(dialog.open && dialogMode==='reels' && /^[1-5]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey){
      e.preventDefault();if(!e.repeat)turnColumn(+e.key-1,1);return;
    }
    if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat || document.hidden) return;
    const k = e.key.toLowerCase();
    if (/^[1-5]$/.test(k)) get('dice').children[+k-1].click();
    else if (k==='r' && !book.done) get('roll').click();
    else if (k==='p') get('pause').click();
    else if (k==='c') get('compare').click();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && !dialog.open && !book.done && (book.rolls || game.history.length)) showDialog('pause');
  });
  window.BooplandDay?.onChange(() => {
    if (!dialog.open || dialogMode !== 'modes') return;
    const day=today();
    get('today').textContent=t('today')+' · '+day;
    if (defaultDay) codeDraft=get('code').value=defaultDay=day;
  });
  window.addEventListener('boopland:languagechange',render);
  window.addEventListener('storage',event=>{
    if (event.key===recordKey || event.key===null) { best=readBest(); render(); }
  });
  const openedOn=today();
  load();
  makeControls();
  render();
})();
