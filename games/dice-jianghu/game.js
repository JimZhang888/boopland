(() => {
  'use strict';
  const E = window.DiceJianghu, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('jianghu.' + key, values);
  const escape = str => String(str).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const SAVE = 'boopland-dice-jianghu-v1', BEST = 'boopland-dice-jianghu-best';
  let stored = true;
  const pending = new Set();
  const read = key => { try { return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key); } catch { return null; } };
  const write = (key, value) => { try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key, value); pending.delete(key); } catch { pending.add(key); } stored = !pending.size; };
  const seed = () => window.crypto?.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now();
  const saved = E.restore(read(SAVE));
  let state = saved ? E.migrate(saved) : E.start(seed());
  const firstFree = () => state.dice.findIndex(d => d.lane === null);
  let selected = firstFree() < 0 ? null : firstFree(), modalKind = null, focusBefore = null;
  const choiceKey = () => state.rng + ':' + state.turns + ':';
  const savedSelection = read(SAVE+'-selected');
  const savedChoice = savedSelection?.startsWith(choiceKey()) ? savedSelection.slice(choiceKey().length) : null;
  if (savedChoice && state.phase==='plan' && (savedChoice==='none'||state.dice[savedChoice]?.lane===null)) selected=savedChoice==='none'?null:Number(savedChoice);
  let page = 0, testHand, draft, lookAhead=1;
  const marks = new Set((read(SAVE+'-seals') || '').split(',').filter(x => /^(wind|tide|spring)[123]$/.test(x)));
  const terminal = () => ['reward','route','won','lost'].includes(state.phase);
  const fresh = () => state.phase === 'ready' && !state.turns;
  const site = s => t((E.branch(s) === 1 ? 'branch' : 'place') + s.stage);
  const symbol = {attack:'✦',guard:'◇',heal:'✚'};
  const schoolHint = { wind:'✦ n, n+1 → +6 ↷', tide:'✦ + ◇ = 7 → ◇+6', spring:'✚ ≥ ✦ → ✦+5', classic:'' };
  function glyph(key) {
    const paths = {
      wind:'M3 19Q19 19 22 10Q26 1 32 6T27 15M7 24Q36 13 33 28Q32 34 26 31M5 30L17 27',
      tide:'M2 26Q9 25 14 14Q20 1 33 13Q22 11 24 20Q27 26 35 24M4 30Q12 26 19 29T34 29M12 24Q17 21 18 16',
      spring:'M19 31Q15 20 3 16Q3 29 19 31Q35 29 35 15Q23 19 19 31M18 22Q10 12 19 4Q27 13 18 22',
      classic:'M5 6Q14 4 19 9Q24 4 33 6V29Q27 27 19 32Q11 27 5 29ZM19 9V32M9 12L14 13M24 13L29 12',
      attack:'M18 3Q21 16 34 18Q22 21 19 34Q16 22 3 20Q15 16 18 3ZM29 5L29 12M25 8L33 8',
      guard:'M18 3L33 10Q32 26 18 34Q5 26 4 10ZM9 13L18 9L28 13M19 12V27',
      heal:'M4 15H33Q32 27 20 29H16Q6 27 4 15ZM11 32H26M14 11Q10 8 14 5M23 11Q19 8 23 3'
    };
    return `<svg class="glyph ${key}" viewBox="0 0 38 38" aria-hidden="true"><path fill="currentColor" opacity=".11" stroke="none" d="M3 23Q1 9 16 6T35 21Q35 32 19 34T3 23Z"/><path d="${paths[key]}" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  // The small diary drawings identify what each path grants.
  function encounter(stage,road) {
    const ink='#725944', gold='#e4b76c', jade='#a1b899', tea='#c6855d', mist='#add1c9';
    const drawings = {
      10: `<path fill="${gold}" d="M25 33l6 1-1 14-6-1z"/><circle cx="28" cy="21" r="17" fill="#eed6a2"/><circle cx="28" cy="21" r="13" fill="${mist}"/><path stroke="#fffbea" stroke-width="3" d="M18 21l9-10m-5 15 11-12"/><path d="M25 40l5 2m-5 2 4 1"/>`,
      11: `<path fill="${tea}" d="M3 27Q24 33 53 24L44 38H15Z"/><path fill="#f6e5bf" d="M12 28Q16 9 32 15Q40 17 41 27Z"/><path d="M24 28Q21 13 32 15Q28 21 33 28M12 33l31-1"/><path stroke="#679c96" d="M3 41q10-2 19 1t24-1M25 46l12-1"/>`,
      20: `<circle cx="28" cy="9" r="5" fill="none"/><path fill="${gold}" d="M8 37Q14 34 14 21C14 7 41 6 41 22Q41 32 48 37Z"/><ellipse cx="28" cy="37" rx="20" ry="4" fill="#c08b52"/><circle fill="${gold}" cx="28" cy="40" r="5"/><path d="M15 26q13-4 26 0M9 16L6 24M46 13l4 7M18 29l1 2m4-3 1 2"/>`,
      21: `<path fill="#faf0d3" d="M7 21Q28 16 49 21Q47 39 28 41Q11 40 7 21Z"/><ellipse cx="28" cy="22" rx="21" ry="5" fill="${jade}"/><path d="M10 30q15 7 36 0M19 42h18M25 22l8-1"/><path stroke="#9e967e" d="M20 15Q14 11 22 6M31 14Q26 10 32 4"/>`,
      30: `<path fill="${gold}" d="M3 29Q26-6 53 28Q32 36 3 29Z"/><path d="M8 25q17 5 40 0M20 28l7-13 11 13M12 25l15-10 18 9"/><path fill="none" d="M17 32Q29 56 39 31"/><path fill="${tea}" d="M27 42l-6 6 10-2 7 2-6-7Z"/>`,
      31: `<ellipse cx="28" cy="33" rx="24" ry="10" fill="${mist}"/><path stroke="#fff8df" d="M9 33Q16 29 26 32T45 32M22 37h12"/><path stroke="#948a78" d="M18 25C9 15 26 16 19 7M28 22C19 12 35 15 28 4M38 25C29 15 46 16 39 7"/>`,
      40: `<path fill="${jade}" d="M28 42Q6 42 3 22Q19 20 28 42Q40 20 53 22Q50 42 28 42Z"/><path fill="#f5ceb3" d="M28 40Q12 25 28 7Q43 23 28 40Z"/><path d="M12 28l8 7M44 28l-9 8M28 19v13M15 45l26-1"/>`,
      41: `<path stroke="#619187" d="M5 12Q22 26 6 41M12 7Q34 26 13 46M51 12Q35 26 50 41M44 7Q23 26 43 46"/><path fill="${gold}" d="M26 11l4 12 10 3-10 4-3 12-3-12-10-3 10-4Z"/>`,
      50: `<path fill="#f5dfb2" d="M9 16l29-9 10 32-31 7z"/><path d="M16 20l17-6M18 25l13-4M20 30l5-1"/><path stroke="#a85238" fill="#e79470" d="M31 28l9-3 3 10-10 3z"/><path stroke="#fff1cb" d="M35 29l2 5m1-6 1 4"/>`,
      51: `<path fill="${jade}" d="M12 23L29 9L45 22V43H12Z"/><path fill="${tea}" d="M3 23L28 5L53 23Q28 27 3 23Z"/><path fill="#fff1ce" d="M22 42V29H34V42Z"/><path d="M18 20l8-10M28 19l1-8M38 20l-6-9M7 44h42"/>`
    };
    return `<svg class="encounter" viewBox="0 0 56 52" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="28" cy="45" rx="21" ry="3" fill="#b58e60" opacity=".18" stroke="none"/>${drawings[10*stage+road]}</svg>`;
  }
  function move(s,p) {
    const f=p.foe;
    return t(f.key,f)+(f.guard && f.key!=='intentGuard'?' · ◇ '+f.guard:'');
  }
  const roadText = (s,p) => E.event(s) ? (p.unlocked?'✓ ':'')+t('road'+E.branch(s)) : t('intent');
  const vitals = (s,p) => `♥ ${s.hp} → ${p.nextHp}　 /　♥ ${s.enemyHp} → ${p.enemyHp}`;

  let best = Math.max(0, parseInt(read(BEST),10) || 0), effectTimer = null;
  const dots = { 1:[5], 2:[1,9], 3:[1,5,9], 4:[1,3,7,9], 5:[1,3,5,7,9], 6:[1,3,4,6,7,9] };
  function die(d, i, placed = false) {
    return `<button class="die${!placed && selected === i ? ' selected' : ''}" data-die="${i}" data-value="${d.value}" aria-label="${escape(t(placed ? 'returnDie' : 'dieLabel', { n:i+1, value:d.value }))}"${placed ? '' : ` aria-pressed="${selected === i}"`}>${dots[d.value].map(n => `<i class="pip" style="grid-area:${Math.ceil(n/3)}/${(n-1)%3+1}" aria-hidden="true"></i>`).join('')}</button>`;
  }
  const icon = lane => symbol[lane];
  function render() {
    const focus = document.activeElement;
    const focusDie = focus?.dataset.die, focusLane = focus?.dataset.lane;
    if (selected !== null && (!state.dice[selected] || state.dice[selected].lane !== null)) selected = null;
    const p = E.preview(state), plan = state.phase === 'plan', ready = state.phase === 'ready';
    const left = state.dice.filter(d => d.lane === null).length;
    document.title = t('title') + ' · Boopland';
    $('chapter').textContent = t('chapter', {n:state.stage+1}); $('round').textContent = t('round', {n:state.round});
    $('journey').innerHTML = E.FOES.map((_,i) => `<i class="${i < state.cleared ? 'passed' : i === state.stage ? 'current' : ''}"></i>`).join('');
    $('hero-hp').textContent = plan ? state.hp+' → '+p.nextHp : state.hp+' / '+state.maxHp;
    $('foe-hp').textContent = plan ? state.enemyHp+' → '+p.enemyHp : state.enemyHp+' / '+E.FOES[state.stage];
    $('hero-hp').classList.toggle('danger', plan && !p.nextHp);
    $('foe-hp').classList.toggle('finish', plan && !p.enemyHp);
    $('school').innerHTML = glyph(state.school)+'<b>'+t(state.school)+'</b> '+(fresh()? t('schools')+' ›':(state.charge?'✦+6 · ':'')+(p.combos.includes(state.school)?'✓ ':'')+schoolHint[state.school]+' ›');
    $('school').classList.toggle('lit',p.combos.includes(state.school));
    $('school').title=t(state.school+'Rule');
    $('trials').textContent=t('trials')+(state.trial ? ' #'+state.seed : '');
    $('review').disabled=!state.history.length;
    document.querySelector('.scene').dataset.stance = p.foe.key;
    document.querySelector('.scene').classList.toggle('linked',plan && !!p.combos.length);
    $('hero-fill').style.width = `${state.hp / state.maxHp * 100}%`; $('foe-fill').style.width = `${state.enemyHp / E.FOES[state.stage] * 100}%`;
    $('foe-name').textContent = t('foe'+state.stage); $('place').textContent = site(state);
    $('intent').textContent = move(state,p);
    $('condition').textContent = roadText(state,p);
    $('outlook').title = E.event(state) ? t(E.event(state)) : t('map');
    $('outlook').dataset.break = (p.unlocked?'✓ ':'')+(E.branch(state)===0?'◇+5':E.branch(state)===1?'✦+5':'');
    $('outlook').classList.toggle('lit',p.unlocked);
    $('dice-hint').textContent = !plan ? (E.event(state)?t(E.event(state)):t('chapter',{n:state.stage+1})+' · '+t('roll')) : t(left === 0 ? 'allAssigned' : selected === null ? 'pickDie' : 'openHand');
    $('dice-pool').innerHTML = plan ? state.dice.map((d,i) => d.lane === null ? die(d,i) : `<span class="die empty" aria-hidden="true">${icon(d.lane)}</span>`).join('') : Array.from({length:4},(_,i) => `<button class="die unrolled" data-roll aria-label="${escape(t('roll'))}"><span aria-hidden="true">?</span></button>`).join('');
    $('roll').textContent = ready ? t('roll') : !state.rerolls ? t('rerollUsed') : E.event(state)==='event10' ? t('flip')+' '+(state.dice[selected]? '→ '+(7-state.dice[selected].value):'') : t('recast')+' ×'+state.rerolls;
    $('roll').disabled = !ready && !(plan && state.rerolls && selected !== null);
    $('upgrade-badge').textContent = t('equipped', state.upgrades);
    $('lanes').innerHTML = E.LANES.map((lane,index) => {
      const combo = ['inch','redirect','return'][index], active = p.combos.includes(combo);
      const next = selected===null ? null : E.preview({...state, dice:state.dice.map((d,i)=>i===selected?{...d,lane}:d)});
      const gain = next ? next[lane]-p[lane] : 0;
      const short = ['2 × (1–2) → +7','1 + 2 → +6 / ↶4','n+n (n≤3) → +5'][index];
      return `<article class="lane ${lane}${selected !== null && plan ? ' ready' : ''}${active ? ' active' : ''}"><button class="lane-target" data-lane="${lane}" aria-label="${escape(t(lane))}" ${!plan || selected === null ? 'disabled' : ''}><span class="lane-icon" aria-hidden="true">${glyph(lane)}</span><span><strong>${escape(t(lane))}</strong><small>${escape(t(lane+'Rule'))}</small></span><b class="lane-total">${p[lane]}${gain?'<em>+'+gain+'</em>':''}</b></button><div class="lane-dice">${state.dice.map((d,i) => d.lane === lane ? die(d,i,true) : '').join('') || '<span class="lane-empty" aria-hidden="true">+</span>'}</div><div class="combo-hint" title="${escape(t(combo+'Hint'))}"><span class="combo-full">${active ? '✓ ' : ''}${escape(t(combo+'Hint'))}</span><span class="combo-short">${active ? '✓ ' : ''}${escape(t(combo))} · ${short}</span></div></article>`;
    }).join('');
    $('harmony').innerHTML = `<span class="combo-full">${p.combos.includes('harmony') ? '✧ ' : '◇ '}${escape(t('harmonyHint'))}</span><span class="combo-short">${escape(t('harmony'))} · 1·2·3 → ✦+3 ◇+3 ✚+2</span>`;
    $('harmony').title = t('harmonyHint');
    $('harmony').classList.toggle('active', p.combos.includes('harmony'));
    $('forecast').innerHTML = [['damage',plan ? Math.min(state.enemyHp,p.damage+p.riposte) : '—'],['incoming',plan ? p.counter : '—'],['healing',plan ? p.healing : '—']].map(([key,value]) => `<span class="${key==='incoming' && plan && p.nextHp===0 ? 'danger' : ''}">${escape(t(key))} <b>${value}</b>${key==='incoming' && plan && p.nextHp===0 ? `<small>${escape(t('lethal'))}</small>` : ''}</span>`).join('');
    $('commit').textContent = t(plan && left ? 'allocate' : 'commit', {n:left}); $('commit').disabled = !plan || left !== 0;
    $('battle-note').textContent = plan && p.combos.length ? p.combos.map(k=>t(k)).join(' · ')+(p.riposte?' ↶'+p.riposte:'') : !plan && state.last ? t('lastNote',state.last) : E.event(state)? t(E.event(state)) : state.last ? t('lastNote',state.last) : t(plan ? 'planNote' : 'readyNote');
    if(plan && left===4 && state.dice.some((_,i)=>state.dice.some((_,j)=>E.canShift(state,i,j))))
      $('battle-note').textContent=t('shiftHint');
    if (['won','lost'].includes(state.phase)) { best = Math.max(best,E.score(state)); write(BEST,String(best)); }
    if(E.medal(state)) { marks.add(state.school+state.trial); write(SAVE+'-seals',[...marks].join(',')); }
    $('best').textContent = t('best',{n:best}); write(SAVE,JSON.stringify(state));
    write(SAVE+'-selected',choiceKey()+(selected===null?'none':String(selected)));
    $('save-status').textContent = stored ? t('autosave') : t('noSave');
    if (focusDie !== undefined) document.querySelector(`[data-die="${focusDie}"]`)?.focus({preventScroll:true});
    else if (focusLane) document.querySelector(`[data-lane="${focusLane}"]:not(:disabled)`)?.focus({preventScroll:true});
    if (modalKind) renderModal();
    else if (terminal()) showModal(state.phase);
  }
  const button = (action,label,primary=false) => `<button data-action="${action}" class="${primary?'primary':''}">${escape(t(label))}</button>`;
  const heading = title => '<h2 id="dialog-title">'+title+'</h2>';
  function mapArt() {
    const classic=state.school==='classic';
    let paths='', nodes='';
    for(let i=0;i<6;i++) {
      const x=22+i*96, picked=i===0?0:state.path[i-1]?.road;
      const pos=(stage,road)=>classic||!stage?50:road?77:23;
      for(let road=0;road<(!i||classic?1:2);road++) {
        const y=pos(i,road), known=i<=state.stage&&(classic||picked===road);
        if(i) for(let prev=0;prev<(i===1||classic?1:2);prev++) {
          const yp=pos(i-1,prev), used=known&&(classic||i===1||state.path[i-2]?.road===prev);
          paths+='<path d="M'+(x-96)+' '+yp+' C'+(x-54)+' '+yp+' '+(x-42)+' '+y+' '+x+' '+y+'" stroke="'+(used?'#537250':'#cbbfa8')+'" stroke-width="'+(used?4:2)+'" '+(used?'':'stroke-dasharray="5 4"')+'/>';
        }
        nodes+=`<g transform="translate(${x} ${y})"><circle r="18" stroke="${known?'#4d6e48':'#b59b77'}" stroke-width="2" fill="${known?'#608057':road?'#e9efdf':'#f9e1c3'}"/><text y="7" text-anchor="middle" fill="${known?'white':'#68563e'}" font-size="20">${known&&i<state.cleared?'✓':i+1}</text></g>`;
      }
    }
    return '<svg class="route-art" viewBox="0 0 524 100" aria-hidden="true" fill="none">'+paths+nodes+'</svg>';
  }
  function routeLabels(i,road) {
    return '<strong>'+t((road?'branch':'place')+i)+'</strong><small>'+t('event'+i+road)+'</small><small>'+t('road'+road)+'</small>';
  }
  function future() {
    if(state.school==='classic') return '';
    const tabs=[1,2,3,4,5].map(i=>'<button data-look="'+i+'" aria-pressed="'+(i===lookAhead)+'">'+(i+1)+'</button>').join('');
    return '<div class="planner">'+tabs+'</div><div class="paths notes">'+[0,1].map(road=>
      '<div>'+(state.path[lookAhead-1]?.road===road?'✓ ':'')+routeLabels(lookAhead,road)+'</div>').join('')+'</div>';
  }
  function atlas() {
    const p=E.preview(state);
    const next=E.intent({...state,round:state.round+1});
    return heading(site(state)+' · '+t('round',{n:state.round}))+mapArt()+
      (!terminal()?'<div class="summary"><b>'+move(state,p)+'</b><span>'+t('nextTurn')+' · '+move(state,{foe:next})+'</span></div>':'')+
      (!terminal()&&E.event(state)?'<p class="rule">'+t(E.event(state))+'<br>'+roadText(state,p)+'</p>':'')+
      '<div class="summary"><b>'+t(state.school)+(state.charge?' · ✦ +6':'')+'</b>'+t(state.school+'Rule')+'</div>'+
      '<p>'+t('equipped',state.upgrades)+'　'+t('result',state)+'</p>'+
      '<p>'+t('trial'+state.trial)+(state.seed?' #'+state.seed:'')+'</p>'+
      future()+button('close','continue',true);
  }
  function setup() {
    const schools = E.SCHOOLS.map(k=>`<button data-school="${k}" aria-pressed="${draft.school===k}">${glyph(k)}${t(k)}</button>`).join('');
    const trials = E.TRIALS.map((n,i)=>`<button data-trial="${i}" aria-pressed="${draft.trial===i}">${marks.has(draft.school+i)?'✓ ':''}${t('trial'+i)}${n?' · #'+n:''}</button>`).join('');
    return heading(t('schools')+' · '+t('trials'))+
      '<div class="schools">'+schools+'</div><p>'+t(draft.school+'Rule')+'</p>'+
      '<div class="trials">'+trials+'</div><p class="trial-info">'+t('trialInfo')+'</p>'+
      (!fresh()&&!terminal()?'<p class="warn">'+t('restartDesc')+'</p>':'')+
      button('begin',fresh()?'select':'restart',true);
  }
  function review() {
    const s=E.replay(state,page), p=E.preview(s), q=E.preview(testHand);
    const row=(k,r)=>`<div class="summary"><b>${t(k)} · ${vitals(s,r)}</b><span>✦ ${r.attack}　◇ ${r.guard}　✚ ${r.heal}　↶ ${r.riposte}　${r.combos.map(c=>t(c)).join(' · ')}</span></div>`;
    return heading(t('review')+' · '+site(s)+' · '+t('round',{n:s.round}))+
      '<p>'+t(s.school)+' · '+move(s,p)+' · '+t('equipped',s.upgrades)+'</p>'+
      (E.event(s)?'<p>'+t(E.event(s))+' · '+roadText(s,p)+'</p>':'')+
      row('original',p)+'<div class="hypothesis">'+testHand.dice.map((d,i)=>
        `<button data-test="${i}"><b>${d.value}</b>${icon(d.lane)} ${t(d.lane)}</button>`).join('')+'</div>'+
      row('alternate',q)+'<p>'+t('rethink')+'</p>'+
      `<div class="pager"><button data-page="-1" ${page?'':'disabled'}>←</button><button data-page="0">${t('original')} · ${page+1}/${state.history.length}</button><button data-page="1" ${page===state.history.length-1?'disabled':''}>→</button></div>`;
  }
  function renderModal() {
    let content = '';
    const s=state;
    if(modalKind==='setup') content=setup();
    if(modalKind==='atlas') content=atlas();
    if(modalKind==='review') content=review();
    if(modalKind==='pause') content=heading(t('pause'))+'<p>'+t(stored?'autosave':'noSave')+'</p>'+button('close','continue',true)+button('setup','restart');
    if(modalKind==='help') content=heading(t('help'))+'<p>'+t('routeHelp')+'</p><p>'+t('shiftRule')+'</p>'+[1,2,3,4].map(i=>'<p class="rule">'+t('help'+i)+'</p>').join('')+'<p>'+t('keyboard')+'</p>'+button('close','continue',true);
    if(modalKind==='restart') content=heading(t('restartTitle'))+'<p>'+t('restartDesc')+'</p>'+button('new','restart',true)+button('close','cancel');
    if(modalKind==='reward') content=heading(t('rewardTitle')+' · ♥ '+s.hp+'/'+s.maxHp)+
      '<div class="reward-head"><p>'+t('rewardDesc')+'</p>'+(s.history.length?button('review','review'):'')+(s.school==='classic'?'':button('atlas','map'))+'</div>'+['blade','guard','heart'].map((kind,i)=>
        `<button class="reward" data-upgrade="${kind}">${glyph(E.LANES[i])}<span><strong>${t(kind==='guard'?'guardUpgrade':kind)} · ${s.upgrades[kind]} → ${s.upgrades[kind]+1}</strong><small>${t(kind+'Desc')}</small></span></button>`).join('');
    if(modalKind==='route') content=heading(t('route')+' · ♥ '+s.hp+'/'+s.maxHp)+mapArt()+
      '<p>'+t('duelOnly')+'</p><div class="paths">'+[0,1].map(road=>
        `<button data-road="${road}">${encounter(s.stage+1,road)}<span>${routeLabels(s.stage+1,road)}</span></button>`).join('')+'</div>';
    if(modalKind==='won'||modalKind==='lost') content='<div class="ending"><img src="hero.webp" alt="">'+
      heading(t(s.phase))+'<img src="guest.webp" alt=""></div><p>'+t(s.phase+'Desc')+'</p>'+
      '<strong>'+t('score',{n:E.score(s)})+' · '+t(s.school)+'</strong><div class="result-stats">'+t('result',s)+' · ♥ '+s.hp+'</div>'+
      (s.trial?'<b>'+(E.medal(s)?'✓ ':'◇ ')+t('trial'+s.trial)+' #'+s.seed+'</b>':'')+
      (s.last?'<p>'+t('lastNote',s.last)+'</p>':'')+
      (s.history.length?button('review','review'):'')+'<div class="paths">'+(s.seed?button('retry','same'):'')+button('new','newGame',true)+'</div>';
    $('modal-content').innerHTML = content;
    if(modalKind==='setup') $('modal-content').classList.toggle('resuming',!fresh());
    $('modal').dataset.view=modalKind;
    $('close-modal').hidden = terminal() && modalKind===s.phase;
  }
  function showModal(kind) {
    const dialog=$('modal');
    if (!dialog.open) focusBefore = document.activeElement;
    if(kind==='atlas'||kind==='reward') lookAhead=Math.min(5, state.stage+1);
    if(kind==='setup') draft={school:state.school,trial:state.trial};
    if(kind==='review') { page=state.history.length-1; testHand=E.replay(state,page); }
    modalKind=kind; renderModal();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
  }
  function closeModal(force=false) {
    if(terminal()&&!force) { if(modalKind!==state.phase) showModal(state.phase); return; }
    $('modal').close(); modalKind=null; focusBefore?.focus({preventScroll:true});
  }
  function newGame(next=E.start(seed())) {
    closeModal(true); state=next; selected=null; render(); $('roll').focus({preventScroll:true});
  }
  function selectDie(index) {
    if (state.phase !== 'plan') return;
    if (state.dice[index]?.lane !== null) E.assign(state,index,null);
    selected = selected === index ? null : index; render();
  }
  function assign(lane) {
    if (selected === null || !E.assign(state,selected,lane)) return;
    selected = firstFree(); if (selected < 0) selected = null;
    render();
    if (selected === null) $('commit').focus({preventScroll:true});
  }
  function roll() {
    if (state.phase === 'ready') { E.roll(state); selected = 0; }
    else if (!E.reroll(state,selected)) return;
    render(); const pool = $('dice-pool'); pool.classList.remove('rolling'); void pool.offsetWidth; pool.classList.add('rolling');
    document.querySelector(`[data-die="${selected}"]`)?.focus({preventScroll:true});
  }
  function commit() {
    if (!E.resolve(state)) return;
    selected = null; render();
    const panel = document.querySelector('.duel-paper'); panel.classList.remove('hit'); void panel.offsetWidth; panel.classList.add('hit');
    $('battle-flash').textContent = state.last.damage + state.last.riposte ? '−'+(state.last.damage+state.last.riposte) : '◇';
    clearTimeout(effectTimer); effectTimer = setTimeout(() => { panel.classList.remove('hit'); $('battle-flash').textContent = ''; },500);
    if (state.phase === 'ready') $('roll').focus({preventScroll:true});
  }
  const pool=$('dice-pool');
  let passing=null, suppressClick=false;
  pool.dataset.dragInput='click';
  function clearShift(){
    passing=null;
    pool.querySelectorAll('[data-delta]').forEach(b=>delete b.dataset.delta);
  }
  function movePip(from,to){
    if($('modal').open||!E.shift(state,from,to))return;
    selected=to;
    render();
  }
  pool.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    suppressClick=false;
    const b=e.target.closest('[data-die]');
    if(!b||!state.rerolls)return;
    passing={id:e.pointerId,from:Number(b.dataset.die),x:e.clientX,y:e.clientY};
    b.setPointerCapture(e.pointerId);
  };
  pool.onpointermove=e=>{
    if(passing?.id!==e.pointerId)return;
    const {from,x,y}=passing;
    if(!suppressClick&&Math.hypot(e.clientX-x,e.clientY-y)<10)return;
    suppressClick=true;
    const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('#dice-pool [data-die]');
    const to=Number(over?.dataset.die);
    passing.to=to;
    const valid=E.canShift(state,from,to);
    for(const b of pool.querySelectorAll('[data-die]')){
      const i=Number(b.dataset.die);
      if(valid && (i===from||i===to))b.dataset.delta=(i===from?'−1':'+1');
      else delete b.dataset.delta;
    }
  };
  pool.onpointerup=e=>{
    if(passing?.id!==e.pointerId)return;
    pool.onpointermove(e);
    const {from,to}=passing;
    clearShift();
    if(suppressClick)movePip(from,to);
  };
  pool.onlostpointercapture=pool.onpointercancel=e=>{if(passing?.id===e.pointerId)clearShift();};
  pool.addEventListener('click',e=>{
    if(suppressClick&&e.detail){e.preventDefault();e.stopPropagation();}
    suppressClick=false;
  },true);
  document.querySelector('.play-layout').addEventListener('click',event => {
    const d = event.target.closest('[data-die]'), lane = event.target.closest('[data-lane]');
    if(event.target.closest('[data-roll]')) roll();
    else if (d) selectDie(Number(d.dataset.die));
    else if (lane && !lane.disabled) assign(lane.dataset.lane);
    else if (event.target.closest('.lane')) assign(event.target.closest('.lane').querySelector('[data-lane]').dataset.lane);
  });
  $('roll').addEventListener('click',roll); $('commit').addEventListener('click',commit);
  $('help').addEventListener('click',()=>showModal('help')); $('restart').addEventListener('click',()=>showModal('restart'));
  $('pause').onclick=()=>showModal('pause');
  $('school').onclick=()=>showModal(fresh()?'setup':'atlas');
  $('atlas').onclick=$('outlook').onclick=()=>showModal('atlas');
  $('trials').onclick=()=>showModal('setup');
  $('review').onclick=()=>showModal('review');
  $('close-modal').onclick=()=>closeModal();
  $('modal').addEventListener('cancel',event => { event.preventDefault(); closeModal(); });
  $('modal-content').addEventListener('click',event => {
    const b=event.target.closest('button');
    if(!b||b.disabled) return;
    const {action,upgrade,road,school,trial,test,page:offset}=b.dataset;
    if(action==='new') newGame();
    else if(action==='retry') newGame(E.start(state.seed,state.school,state.trial));
    else if(action==='close') closeModal();
    else if(b.dataset.look) { lookAhead=Number(b.dataset.look); renderModal(); $('modal-content').querySelector('[data-look="'+lookAhead+'"]').focus({preventScroll:true}); }
    else if(action==='setup'||action==='review'||action==='atlas') showModal(action);
    else if(action==='begin') newGame(E.start(fresh()?state.seed:seed(),draft.school,draft.trial));
    else if(school||trial!==undefined) {
      if(school) { draft.school=school; if(school==='classic') draft.trial=0; }
      else { draft.trial=Number(trial); if(draft.trial&&draft.school==='classic') draft.school='wind'; }
      renderModal();
      $('modal-content').querySelector(school?'[data-school="'+school+'"]':'[data-trial="'+trial+'"]').focus({preventScroll:true});
    }
    else if(test!==undefined || offset!==undefined) {
      if(test!==undefined) {
        const die=testHand.dice[test];
        die.lane=E.LANES[(E.LANES.indexOf(die.lane)+1)%3];
      } else { page+=Number(offset); testHand=E.replay(state,page); }
      renderModal();
      $('modal-content').querySelector(test!==undefined?'[data-test="'+test+'"]':'[data-page="'+offset+'"]').focus({preventScroll:true});
    }
    else if((upgrade&&E.upgrade(state,upgrade)) || (road!==undefined&&E.travel(state,Number(road)))) {
      closeModal(true); render(); if(state.phase==='ready') $('roll').focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown',event => {
    if ($('modal').open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    const key=event.key.toLowerCase();
    if(key==='escape') { event.preventDefault(); showModal('pause'); return; }
    if(event.shiftKey&&/^Digit[1-4]$/.test(event.code)){
      event.preventDefault();movePip(selected,Number(event.code.slice(-1))-1);return;
    }
    if (/^[1-4]$/.test(key)) { event.preventDefault(); selectDie(Number(key)-1); }
    else if ({a:'attack',d:'guard',h:'heal'}[key]) { event.preventDefault(); assign({a:'attack',d:'guard',h:'heal'}[key]); }
    else if (key==='r') { event.preventDefault(); roll(); }
    else if (key===' ' && !['BUTTON','A'].includes(event.target.tagName)) { event.preventDefault(); commit(); }
  });
  window.addEventListener('boopland:languagechange',render);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) { clearTimeout(effectTimer); $('battle-flash').textContent=''; document.querySelector('.duel-paper').classList.remove('hit'); $('dice-pool').classList.remove('rolling'); } });
  render();
})();
