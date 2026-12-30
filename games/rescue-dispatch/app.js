(() => {
  'use strict';
  const E = window.RescueDispatch, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`dispatch.${key}`, values);
  const symbols = ['✚', '⚒', '➤'];
  const coords = [[20, 34], [54, 34], [84, 34], [19, 75], [54, 78], [83, 77]];
  const STORE = 'boopland-rescue-dispatch-v1';
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const time = tick => `${String(8 + Math.floor(tick / 4)).padStart(2, '0')}:${String(tick % 4 * 15).padStart(2, '0')}`;
  let state = E.createGame(), selectedTask = 0, selectedTeam = [], tab = 'dispatch', modal = null, modalFocus = null;
  let saveAvailable = true, corrupted = false, message = null, command = 0;
  const dailyKey = STORE + '-daily';
  const dateSeed = () => {
    const d = new Date();
    return d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate();
  };
  const memory = new Map();
  let reviewDay = 1, roleHero, feedback, candidates = [];
  function load(daily) {
    const key = daily ? dailyKey : STORE;
    corrupted = false;
    state = E.createGame(daily ? dateSeed() : undefined, daily);
    try {
      const raw = !saveAvailable && memory.has(key) ? memory.get(key) : (window.BooplandStorage ?? localStorage).getItem(key);
      if (raw) {
        const restored = E.restore(raw);
        if (!restored || restored.daily !== daily) corrupted = true;
        else if (!daily || restored.seed === dateSeed()) state = restored;
      }
    } catch { saveAvailable = false; }
  }
  load(false);
  const dayLabel = (day=state.day) => state.daily ? t('daily') : t('day',{day}).replace('/8','/'+E.chapter(state));
  const titleOf = s => s.daily ? t('daily') : t(E.route(s) || 'day'+s.day);
  function effect(s) {
    if (!s.daily && s.day <= 8) return t('effect'+s.day);
    const theme = E.theme(s);
    return t(({2:'effect3',4:'effect4'})[theme] || 'theme'+theme, {skill:t(E.SKILLS[E.focus(s)])});
  }
  function goal() {
    if (state.daily) {
      const c = E.contract(state);
      return `${t('dailyGoal')} · ${t(c.kind)} ${c.count}/${c.goal}`;
    }
    return t('finalGoal',{day:E.chapter(state), n:E.target(state)});
  }
  function needs(task) {
    if (!task.depends.length) return task.minTeam > 1 ? t('minimum',{n:task.minTeam}) : '';
    const tasks = task.depends.map(id => {
      const m = state.tasks.find(x => x.id === id);
      return '①②③④⑤⑥'[m.index]+(m.status==='success'?'✓': ['failed','missed'].includes(m.status)?'×':'');
    }).join(' ');
    return t('requires',{ tasks, n:task.minTeam });
  }
  function relay(m) {
    if (!E.route(state) || !m.depends.length) return '';
    const groups = m.depends.map(id=>state.tasks.find(x=>x.id===id)).filter(x=>x.team.length);
    return '<p class="rule-note">'+esc(t('handoff'))+' '+groups.map(x=>'①②③④⑤⑥'[x.index]+' '+esc(names(x.team))).join(' · ')+'</p>';
  }
  const names = team => team.map(id => t(id)).join(' + ');
  const smallStats = a => a.map((v,j)=>symbols[j]+v).join(' ');
  const icon = (name, size=54) => `<svg class="art-icon" width="${size}" height="${size}" viewBox="0 0 80 80" aria-hidden="true">${$(name).innerHTML}</svg>`;
  function roster(team) {
    return `<div class="roster">${team.map(portrait).join('')}</div>`;
  }
  function startView() {
    selectedTask = 0; selectedTeam = []; tab = 'dispatch'; message = feedback = null;
    closeModal(); render();
    if (state.phase === 'ready') openModal('welcome');
    else if (state.phase !== 'playing') openModal(state.phase);
  }
  const pastDaily = () => state.daily && state.seed !== dateSeed();
  function modeSwitch() {
    return `<button class="switch" data-mode>${icon(state.daily?'book':'sun',38)}<span><b>${esc(t(state.daily?'campaign':'daily'))} ›</b><small>${esc(pastDaily() ? state.seed+' · '+I.t('common.sessionOnly') : t('separate'))}</small></span></button>`;
  }
  const portrait = id => {
    const i = E.HEROES.findIndex(h => h.id === id);
    const position = (i % 3) * 50 + '% ' + Math.floor(i / 3) * 100 + '%';
    return '<span class="portrait" aria-hidden="true" style="background-position:' + position + '"></span>';
  };
  function persist() {
    if (pastDaily()) return;
    try {
      const key = state.daily ? dailyKey : STORE, raw = E.serialize(state);
      memory.set(key,raw); (window.BooplandStorage ?? localStorage).setItem(key,raw); saveAvailable = true; }
    catch { saveAvailable = false; }
  }
  function act(action) {
    const previous = state.phase;
    const result = E.apply(state, { ...action, revision: state.revision, token: `ui-${state.revision}-${++command}` });
    if (!result.ok) { message = result.reason === 'funds' ? 'noFunds' : result.reason; render(); return false; }
    const oldTick = state.tick;
    state = result.state;
    const latest = state.log.at(-1);
    const advanced = ['advance','skip'].includes(action.type);
    feedback = (advanced ? latest?.tick > oldTick : !['start','schedule'].includes(action.type)) ? latest : null;
    selectedTeam = selectedTeam.filter(id => !state.heroes.find(h => h.id === id).busy);
    message = null; persist();
    if (['nextDay','extend','retry'].includes(action.type)) { tab = 'dispatch'; selectedTask = 0; selectedTeam = []; }
    render();
    if (previous !== state.phase && ['night', 'won', 'lost'].includes(state.phase)) openModal(state.phase);
    return true;
  }
  function changeTask(index) { selectedTask = (index + state.tasks.length) % state.tasks.length; message = null; render(); }
  function render() {
    document.title = t('title');
    $('day').textContent = dayLabel();
    $('clock').textContent = time(state.tick);
    $('trust').textContent = `♡ ${state.trust}`; $('trust').setAttribute('aria-label', t('trust', { n: state.trust })); $('trust').title = t('trust', { n: state.trust });
    $('funds').textContent = `◇ ${state.funds}`; $('funds').setAttribute('aria-label', t('funds', { n: state.funds })); $('funds').title = t('funds', { n: state.funds });
    $('day-name').textContent = titleOf(state); $('day-effect').textContent = state.daily ? goal() : effect(state);
    $('progress').textContent = t('progress', { n: state.tasks.filter(m => m.status === 'success').length });
    for (const name of ['dispatch', 'team', 'journal', 'plan']) $(name + '-view').hidden = name !== tab;
    document.querySelectorAll('[data-tab]').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', String(on)); });
    if (tab==='dispatch') renderDesk();
    if (tab==='plan') renderPlan();
    $('skip').hidden = state.phase!=='playing';
    $('skip').textContent = '» '+time(E.nextStop(state));
    $('skip').title = t('skip',{time:time(E.nextStop(state))});
    $('skip').setAttribute('aria-label',$('skip').title);
    if (tab === 'team') renderTeam();
    if (tab === 'journal') renderJournal();
    $('dispatch').hidden = tab !== 'dispatch';
    $('advance').textContent = t(state.phase === 'ready' ? 'start' : state.phase === 'night' ? 'nextDay' : ['won', 'lost'].includes(state.phase) ? 'newGame' : 'advance');
    const alert = message || (!saveAvailable ? 'saveUnavailable' : corrupted ? 'corrupt' : null);
    $('notice').textContent = alert ? t(alert) : feedback ? logText(feedback) : state.daily ? goal() : state.day===1 && !state.tick && !state.tasks[0].team.length ? t('intro') : t('saved');
    $('notice').title = $('notice').textContent;
    if (state.phase==='won' && state.day<21 && !state.daily) $('advance').textContent = t('extend');
  }
  function renderDesk() {
    const scroll = $('crew').scrollLeft;
    const task = state.tasks[selectedTask], p = E.preview(state, task.id, selectedTeam);
    const useTotals = task.totals || p.totals;
    $('pins').innerHTML = state.tasks.map((m, i) => `<button class="pin ${m.status}${i === selectedTask ? ' chosen' : ''}" data-pin="${i}" style="left:${coords[i][0]}%;top:${coords[i][1]}%" aria-label="${esc(t('missionNumber', { n: i + 1, status: t(m.status) }) + ': ' + t(m.kind))}" aria-pressed="${i === selectedTask}">${m.status === 'success' ? '✓' : ['failed', 'missed'].includes(m.status) ? '×' : i + 1}</button>`).join('');
    $('routes').innerHTML = state.tasks.filter(m => m.team.length && m.returnAt > state.tick).map(m => {
      const [x, y] = coords[m.index], returning = m.status !== 'active';
      const tx = x*6.6, ty = y*4, start = 'M330 221', end = tx+' '+ty;
      return '<path class="route'+(returning?' returning':'')+'" d="'+start+' Q'+tx+' 210 '+end+'" />';

    }).join('');
    $('pins').insertAdjacentHTML('beforeend',state.tasks.filter(m=>m.returnAt>state.tick).map(m=>{
      const [x,y]=coords[m.index], travel=m.returnAt-m.finishAt;
      const f=Math.min(1,(state.tick-m.startAt+0.45)/travel,(m.returnAt-state.tick-0.45)/travel);
      const u=.13+.69*f;
      const left=50+(x-50)*(2*u-u*u), top=55.25*(1-u)**2+105*(1-u)*u+y*u*u;
      return '<span class="traveller" style="left:'+left+'%;top:'+top+'%">'+portrait(m.team[0])+'</span>';
    }).join(''));
    $('suggest').disabled = !['waiting','future'].includes(task.status) || state.phase!=='playing';
    $('task-number').textContent = (state.pledged && task.index===5?'★ '+t(E.guest(state))+' · ':'')+t('missionNumber', { n: selectedTask + 1, status: t(task.status) });
    $('mission-name').textContent = t(task.kind);
    $('mission-info').setAttribute('aria-label', t(task.kind) + ' · ' + t('details'));
    $('mission-info').title = t('details');
    $('mission-window').textContent = t('window', { open: time(task.open), due: time(task.due) });
    $('mission-work').textContent = t('work', { distance: task.distance, duration: task.duration })+' · ◇'+task.reward;
    $('requirements').innerHTML = E.SKILLS.map((skill, i) => `<div class="requirement ${useTotals[i] >= task.need[i] ? 'enough' : 'short'}" aria-label="${esc(t('skillNeed', { skill: t(skill), have: useTotals[i], need: task.need[i] }))}"><span>${symbols[i]} ${esc(t(skill))}</span><strong>${useTotals[i]} / ${task.need[i]}</strong></div>`).join('');
    $('crew').innerHTML = state.heroes.filter(h => h.hired).map(h => {
      const busyTask = h.busy && state.tasks.find(m => m.id === h.busy);
      const status = busyTask ? time(busyTask.returnAt) : `${10 - h.fatigue}/10`;
      return `<button class="crew-button${selectedTeam.includes(h.id) ? ' chosen' : ''}${h.busy ? ' busy' : ''}" data-hero="${h.id}" ${h.busy || state.phase !== 'playing' ? 'disabled' : ''} aria-pressed="${selectedTeam.includes(h.id)}" aria-label="${esc(t(h.id) + ' · ' + (busyTask ? t('returnAt', { time: time(busyTask.returnAt) }) : t('energy', { n: 10 - h.fatigue })) + ' · ' + E.SKILLS.map((skill, i) => `${t(skill)} ${E.heroStats(h)[i]}`).join(' · '))}">${portrait(h.id)}<span class="crew-info"><b>${esc(t(h.id))}${h.role?" ★":""}</b><em>${smallStats(E.heroStats(h))}</em><small>${h.busy ? '◷' : '▰'} ${status}</small><span class="energy"><span style="width:${(10 - h.fatigue) * 10}%"></span></span></span></button>`;
    }).join('');
    $('crew').scrollLeft = scroll;
    const forecast = $('forecast'); forecast.classList.toggle('risk', p.chance < 100 && p.ok);
    if (task.status === 'active') {
      forecast.innerHTML = `<b>${esc(t('active'))} · ${task.chance}%</b><div><span>${esc(t('travelForecast', { finish: time(task.finishAt), back: time(task.returnAt) }))}</span></div>`;
    } else if (['success', 'failed', 'missed'].includes(task.status)) {
      forecast.textContent = t(task.status) + (task.status === 'success' ? ` · ◇ +${task.reward}` : '');
    } else if (p.ok) {
      forecast.innerHTML = `<div><strong>${p.chance}%</strong> <small>${esc(t('forecast'))}</small></div><div><span>${esc(t('travelForecast', { finish: time(p.finishAt), back: time(p.returnAt) }))}</span><span>${esc(t('effortForecast', { n: p.effort }))}</span></div>`;
    } else if (needs(task) && ['chooseTeam','minTeam','dependencies','notOpen'].includes(p.reason)) {
      forecast.textContent = needs(task);
    } else { forecast.textContent = t(p.reason); }
    if(task.booking&&!p.ok)forecast.textContent='◷ '+time(task.booking.tick)+' · '+names(task.booking.team);
    $('dispatch').disabled = !p.ok;
    $('suggest').textContent = t('suggest')+' ›';
  }
  function renderTeam() {
    $('base-upgrades').innerHTML = [['bikes', 10], ['beds', 8]].map(([upgrade, cost]) => `<article class="upgrade-card"><div><b>${esc(t(upgrade))}</b><p>${esc(t(upgrade + 'Desc'))}</p></div><button data-upgrade="${upgrade}" ${state.upgrades[upgrade] || state.funds < cost || !['playing', 'night'].includes(state.phase) ? 'disabled' : ''}>${esc(t(state.upgrades[upgrade] ? 'built' : 'build', { n: cost }))}</button></article>`).join('');
    $('team-cards').innerHTML = state.heroes.map((h, i) => {
      const def = E.HEROES[i], stats = E.heroStats(h), cost = E.trainingCost(h);
      const canManage = ['playing', 'night'].includes(state.phase);
      return `<article class="hero-card ${h.hired ? '' : 'locked'}"><header>${portrait(h.id)}<div><h3>${esc(t(h.id))}</h3><p>${esc(t(def.trait))} · ${esc(t('energy', { n: 10 - h.fatigue }))}</p></div></header>${roles(h)}<p>${esc(t(def.trait + 'Desc'))}</p><p class="numbers">${stats.map((n, j) => `${symbols[j]} ${esc(t(E.SKILLS[j]))} ${n}`).join(' · ')}</p>${h.hired ? `<p>${esc(t('training'))}</p><div class="training">${E.SKILLS.map((skill, j) => `<button data-train="${h.id}" data-skill="${skill}" ${h.busy || h.training[j] >= 2 || h.training.reduce((a, b) => a + b, 0) >= 4 || state.funds < cost || !canManage ? 'disabled' : ''} aria-label="${esc(t('train', { skill: t(skill), n: cost }))}">${symbols[j]} +1<br>◇ ${cost}</button>`).join('')}</div>` : `<button data-recruit="${h.id}" ${!state.daily && state.day < def.unlock || state.funds < def.cost || !canManage ? 'disabled' : ''}>${esc(t(!state.daily && state.day < def.unlock ? 'unlock' : 'recruit', { day: def.unlock, n: def.cost }))}</button>`}</article>`;
    }).join('');
  }
  function logText(entry) {
    const values = { ...entry.values };
    for (const key of ['kind', 'hero', 'skill', 'upgrade', 'role']) if (values[key]) values[key] = t(values[key]);
    return t('log_' + entry.key, values);
  }
  function roles(h) {
    if (!h.hired) return '';
    const earned = t('earn',{n:h.xp});
    return `<button class="job" data-job="${h.id}" ${h.busy?'disabled':''}>${icon(h.role || 'book',32)}<span>${esc(t(h.role || 'role'))} ${h.xp>=9?'★★':h.xp>=3?'★':''}<small>${esc(earned)} · ${h.xp>=3?'›':`${h.xp}/3`}</small></span></button>`;
  }
  function planNote() {
    const route = E.route(state);
    const carry = state.routes[0] === 'letters' ? 'postPerk' : 'toyPerk';
    return `<section class="brief">${icon(route || (state.daily?'sun':'book'))}<div><b>${esc(titleOf(state))} · ${esc(goal())}</b><p>${esc(effect(state))}</p>${route ? `<p>${esc(t(E.bonus(state)?'sealOn':'seal'))} · ${esc(t(carry))}</p><p>${esc(t('handoff'))}</p>`:''}</div></section>`;
  }
  function badges() {
    if (!E.route(state)) return '';
    const won = state.history.filter(r=>r.stamp);
    return '<div class="badges"><b>'+esc(t('sponsor'))+' ★ '+won.length+'/13</b>'+
      won.map(r=>'<span title="'+esc(dayLabel(r.day)+' · '+t(r.guest))+'">'+portrait(r.guest)+'</span>').join('')+'</div>';
  }
  function openHouse() {
    if (!E.route(state)) return '';
    const hero=E.guest(state);
    const mark = state.pledged ? '✓' : '◇ 40';
    return '<button class="choice sponsor" data-openhouse '+(state.pledged || state.funds<40 || !E.canSchedule(state)?'disabled':'')+'>'+
      portrait(hero)+'<span><b>'+esc(t('sponsor'))+' · '+mark+'</b><small>'+esc(t('pledge',{hero:t(hero)}))+'</small></span></button>';
  }
  function renderPlan() {
    const editable = E.canSchedule(state);
    const rows = state.tasks.map(m => {
      const p = E.options(state,m)[0], blocked = m.depends.some(id=>state.tasks.find(x=>x.id===id).status!=='success');
      const broken = m.depends.some(id=>['failed','missed'].includes(state.tasks.find(x=>x.id===id).status));
      const status = broken ? '× '+t('unavailable') : p ? `${blocked?'◇ ':''}${time(p.tick)} → ${time(p.returnAt)} · ${p.chance}%` :
        ['waiting','future'].includes(m.status) ? t('noWindow') : t(m.status);
      return `<button data-row="${m.index}" class="plan-row ${m.status}"><b>${'①②③④⑤⑥'[m.index]} ${esc(t(m.kind))}</b>
        <span>${time(m.open)}–${time(m.due)} · ◇${m.reward}</span>
        <i class="rail" style="--left:${m.open*100/18}%;--span:${(m.due-m.open)*100/18}%;--now:${state.tick*100/18}%"></i>
        <span>${esc(needs(m)||smallStats(m.need))}</span><strong>${esc(status)} ›</strong></button>`;
    }).join('');
    $('plan-view').innerHTML = `${planNote()}${openHouse()}<div class="shift-row">${E.SHIFTS.map(k=>`<button data-shift="${k}" aria-pressed="${k===state.shift}" ${editable?'':'disabled'}>${esc(t(k))}</button>`).join('')}</div>
      <p class="sub">${esc(t(state.shift+'Desc'))}</p><div class="plan-list">${rows}</div>
      <p class="sub">${esc(t('planHint'))}</p>${modeSwitch()}`;
  }
  function compare() {
    const m = state.tasks[selectedTask];
    const all = E.options(state,m);
    const special = state.pledged ? all.find(p=>p.ids.includes(E.guest(state))) : null;
    const now = all.find(p => p.tick === state.tick);
    const lean = all.find(p => p.ids.length < (all[0]?.ids.length || 1) && p.chance);
    candidates = [...new Set([all[0],now,special,lean,...all].filter(Boolean))].slice(0,5);
    return `<p class="rule-note">${time(m.open)} – ${time(m.due)} · ${smallStats(m.need)} · ◇${m.reward}<br>${esc(needs(m))} ${esc(t('planHint'))}</p>
      ${relay(m)}${m.booking?`<button class="choice" data-unreserve>${time(m.booking.tick)} · ${esc(names(m.booking.team))}<strong>${esc(t('cancel'))}</strong></button>`:''}
      <p>${esc(t('timing'))}</p>${candidates.some(p=>p.tick>state.tick)?'<p>'+esc(t('reserveTip'))+'</p>':''}`+(candidates.map((p,i)=>{
      const ready = E.preview(state,m.id,p.ids).ok && p.tick === state.tick;
      const future=p.tick>state.tick;
      return `<button class="choice" ${future?'data-reserve':'data-pick'}="${i}" ${ready||future?'':'disabled'}><span><b>${state.pledged&&p.ids.includes(E.guest(state))?'★ ':''}${esc(names(p.ids))}</b>
        <small>${time(p.tick)} → ${time(p.finishAt)} → ${time(p.returnAt)}</small>
        <small>${smallStats(p.totals)} · ${esc(t('effortForecast',{n:p.effort}))}</small></span>
        <strong>${p.chance}%<small>${esc(ready?t('pick'):future?t('reserve')+' '+time(p.tick):needs(m))}</small></strong></button>`;
    }).join('') || `<p>${esc(t('noWindow'))}</p>`);
  }
  function review(report) {
    if (!report?.calls) return '';
    return `<div class="ledger">${report.calls.map((c,i)=>{
      const detail = c.status === 'missed' ? '♡ −4' : `${time(c.start)} → ${time(c.back)} · ${c.chance}% · ` +
        (c.status === 'success' ? `◇ +${c.reward}` : `♡ −5 · ${t('shortage')} ${smallStats(c.gap)}`);
      return `<div class="${c.status}"><b>${'①②③④⑤⑥'[i]} ${esc(t(c.kind))} · ${esc(t(c.status))}</b><small>${esc(names(c.team))}</small><small>${esc(detail)}</small></div>`;
    }).join('')}</div>`;
  }
  function renderJournal() {
    $('journal-content').innerHTML = `${planNote()}${badges()}<p class="sub">${esc(t('debrief'))}</p>
      <div class="reports">${[...state.history].reverse().map(r => `<button class="report" data-review="${r.day}"><b>${r.stamp?"★ ":""}${esc(dayLabel(r.day))} ›</b><p>${esc(t('report',r))}</p></button>`).join('')}</div>
      ${[...state.log].reverse().map(e=>`<div class="log-line"><time>${e.day} · ${time(e.tick)}</time><span>${esc(logText(e))}</span></div>`).join('')}`;
  }
  function closeModal() {
    modal = null; $('overlay').hidden = true; document.querySelector('.shell').inert = false;
    if (modalFocus?.isConnected && !modalFocus.disabled) modalFocus.focus();
    else $('help').focus();
  }
  function openModal(kind) {
    if (!modal) modalFocus = document.activeElement;
    modal = kind; $('overlay').hidden = false; document.querySelector('.shell').inert = true;
    let title, html, actions;
    const button = (key, fn, primary = true) => ({ key, fn, primary });
    const resume = () => { closeModal(); if (state.phase === 'ready') act({ type: 'start' }); };
    const restart = () => {
      state = E.createGame(state.seed,state.daily);
      corrupted = false; persist(); startView();
    };
    const resetBtn = state.dawn && state.phase !== 'ready' ? `<button data-retry>${esc(t('retry'))}</button>` : '';
    const canExtend = state.phase === 'won' && !state.daily && state.day < 21;
    if (kind === 'welcome') {
      title = t('title');
      html = `<div class="postcard"><img src="main-street.webp" alt="">${roster(['aya','basil','cleo'])}</div>
        <p class="lead">${esc(state.daily?`${state.seed} · ${goal()}`:t('weeks'))}</p>
        <p class="rule-note">${esc(state.daily?effect(state):t('intro'))}</p>
        ${modeSwitch()}<button data-help class="text-button">${esc(t('help'))}</button>`;
      actions = [button('start',resume)];
    } else if (kind === 'help') {
      title = t('help');
      html = `${planNote()}<ol>${[1,2,3,4,...(state.daily?[]:[5])].map(i=>`<li>${esc(t('rule'+i))}</li>`).join('')}</ol><p>${esc(t('roleHint'))}</p><p>${esc(t('planHint'))}</p>${E.SHIFTS.map(k=>`<p><b>${esc(t(k))}</b> · ${esc(t(k+'Desc'))}</p>`).join('')}`;
      actions = [button(state.phase==='ready'?'start':'resume',resume)];
    } else if (kind === 'pledge') {
      title = t('sponsor');
      const hero=E.guest(state);
      html = roster([hero])+'<p>'+esc(t('pledge',{hero:t(hero)}))+'</p>'+badges();
      actions = [button('cancel',closeModal,false),button('sponsor',()=>{closeModal();act({type:'pledge'});})];
    } else if (kind === 'pause') {
      title = t('pause');
      html = `${planNote()}${modeSwitch()}${resetBtn}`;
      actions = [button('resume',resume)];
    } else if (kind === 'restart' || kind === 'retry') {
      title = t(kind==='retry'?'retry':'newGame');
      html = `<p>${esc(t(kind==='retry'?'retryAsk':'again'))}</p>${kind==='restart'?resetBtn+modeSwitch():''}`;
      actions = [button('cancel',closeModal,false),kind==='retry'?button('retry',()=>{closeModal();act({type:'retry'});}):button('newGame',restart)];
    } else if (kind === 'role') {
      const h = state.heroes.find(h=>h.id===roleHero);
      title = `${t(h.id)} · ${t('earn',{n:h.xp})}`;
      html = `<div class="brief">${portrait(h.id)}<p>${esc(t('roleHint'))}</p></div>` + E.ROLES.map(k=>`<button class="choice" data-role="${k}" ${h.xp<3 || h.role===k || h.role && state.funds<5 || !['night','playing'].includes(state.phase)?'disabled':''}>
        ${icon(k)}<span><b>${esc(t(k))} ${h.role===k?'✓':h.role?'◇ 5':''}</b><small>${esc(t(k+'Desc'))}${h.xp>=9?' ★ +1':''}</small></span></button>`).join('');
      actions = [button('close',closeModal)];
    } else if (kind === 'compare') {
      title = t(state.tasks[selectedTask].kind);
      html = compare();
      actions = [button('details',()=>openModal('details'),false),button('close',closeModal)];
    } else if (kind === 'review') {
      const report = state.history[reviewDay-1];
      title = dayLabel(reviewDay)+' · '+t('record');
      html = `<p>${esc(t('report',report))} · ◇ ${report.funds}</p>${review(report)}`;
      actions = [button('close',closeModal)];
    } else if (kind === 'extend') {
      title = t('extend');
      html = `<p>${esc(t('chooseRoute'))}</p>` + E.PROJECTS.slice(state.day===8?0:2,state.day===8?2:4).map((k,i)=>{
        const chain = i===0?'③ → ④ → ⑥':'② → ⑤ → ⑥';
        const perk = state.day===8?t(i?'toyPerk':'postPerk'):t('finalGoal',{day:21,n:65});
        return `<button data-branch="${k}" class="choice">${icon(k,66)}<span><b>${esc(t(k))} ›</b><small>${chain} · ${symbols[k==='letters'?2:k==='lanterns'?0:1]}</small><small>${esc(t(k+2))} · ${esc(perk)}</small></span></button>`;
      }).join('')+`<p>${esc(t('seal'))} ${esc(t('handoff'))}</p>`;
      actions = [button('cancel',closeModal,false)];
    } else if (kind === 'night') {
      title = t('nightTitle',{day:state.day});
      const next = {...state,day:state.day+1}, report = state.history.at(-1);
      const graduating = state.heroes.filter((h,i)=>h.xp>=3 && !h.role && (state.dawn?.heroes[i].xp || 0)<3);
      const invite = graduating.length ? '<p class="rule-note">★ '+esc(names(graduating.map(h=>h.id)))+' · '+esc(t('team'))+' › '+esc(t('role'))+'<br>'+esc(t('roleHint'))+'</p>' : '';
      html = `<div class="brief">${icon(E.route(state)||'book',64)}<div><b>${esc(t('report',report))}</b><p>${esc(t('nightText'))}</p></div></div>
        <p class="rule-note">${esc(titleOf(next))} · ${esc(effect(next))}${E.bonus(next)?'<br>'+esc(t('sealOn')):''}</p>${invite}${badges()}${review(report)}${resetBtn}`;
      actions = [button('team',()=>{closeModal();tab='team';render();},false),button('nextDay',()=>{closeModal();act({type:'nextDay'});})];
    } else if (kind === 'won' || kind === 'lost') {
      title = t(kind==='lost'?'loseTitle':state.daily?'daily':E.route(state)?E.route(state)+2:'winTitle');
      const n = state.history.reduce((sum,r)=>sum+r.successes,0)+(state.tick<E.DAY_LENGTH?state.tasks.filter(m=>m.status==='success').length:0);
      html = `<div class="result-art">${icon(E.route(state)|| (state.daily?'sun':'book'),80)}${roster(state.heroes.filter(h=>h.hired).map(h=>h.id))}</div>
        <p class="lead">${kind==='won'?'✓':'×'} ${esc(goal())}</p>
        <p>${esc(state.daily?effect(state):state.day<=8?t(kind==='won'?'winText':'loseText'):state.routes.map(k=>t(k+2)).join(' → '))}</p>
        <p class="rule-note">${esc(t('success'))} ${n}/${E.chapter(state)*6} · ${esc(t('trust',{n:state.trust}))} · ⑥ ${esc(t(state.tasks[5].status))}</p>
        ${badges()}${canExtend?`<button class="choice next-week" data-extend>${icon(state.day===8?'letters':'lanterns')}<span><b>${esc(t('extend'))} ›</b><small>${esc(t('chooseRoute'))}</small></span></button>`:''}${resetBtn}${modeSwitch()}`;
      actions = [button('journal',()=>{closeModal();tab='journal';render();},false),button('newGame',()=>openModal('restart'))];
    } else {
      const task = state.tasks[selectedTask], p = E.preview(state, task.id, selectedTeam);
      title = t(task.kind);
      html = `<p class="task-description">${esc(t('taskDesc', { site: t(task.site), reward: task.reward }))}</p><p>${esc(t('window', { open: time(task.open), due: time(task.due) }))}<br>${esc(t('work', { distance: task.distance, duration: task.duration }))}</p>${needs(task) ? `<p class="rule-note">${esc(needs(task))}</p>` : ''}${relay(task)}<p>${esc(t('rule1'))}</p><p>${esc(t('rule3'))}</p>${E.HEROES.filter(h => selectedTeam.includes(h.id)).map(h => `<p><b>${esc(t(h.id))} · ${esc(t(h.trait))}</b><br>${esc(t(h.trait + 'Desc'))}</p>`).join('')}<div class="mission-tags">${(p.traits || []).map(trait => `<span class="tag">${esc(t(trait))}</span>`).join('')}</div>`;
      actions = [button('close', closeModal)];
    }
    $('modal-title').textContent = title; $('modal-content').innerHTML = html; $('modal-content').scrollTop = 0;
    $('modal-actions').replaceChildren(...actions.map(a => {
      const b = document.createElement('button'); b.textContent = t(a.key); b.className = a.primary ? 'primary' : '';
      b.addEventListener('click', a.fn); b.dataset.modalAction = a.key; return b;
    }));
    $('modal-close').focus({ preventScroll:true });
  }
  $('pause').addEventListener('click',()=>openModal('pause'));
  $('skip').addEventListener('click',()=>act({type:'skip'}));
  $('suggest').addEventListener('click',()=>openModal('compare'));
  document.addEventListener('click',event=>{
    const b = event.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if ('mode' in d) { load(!state.daily); startView(); }
    if ('retry' in d) openModal('retry');
    if ('help' in d) openModal('help');
    if ('extend' in d) openModal('extend');
    if ('review' in d) { reviewDay = +d.review; openModal('review'); }
    if (d.branch) { closeModal(); act({type:'extend',route:d.branch}); }
    if ('openhouse' in d) openModal('pledge');
    if (d.shift) { act({type:'schedule',shift:d.shift}); $('plan-view').querySelector(`[data-shift="${d.shift}"]`).focus(); }
    if ('row' in d) {
      tab='dispatch'; selectedTeam=[]; changeTask(+d.row);
      openModal(['waiting','future'].includes(state.tasks[selectedTask].status)?'compare':'details');
    }
    if('reserve' in d){
      const p=candidates[+d.reserve];closeModal();
      act({type:'reserve',task:state.tasks[selectedTask].id,tick:p.tick,team:p.ids});
    }
    if('unreserve' in d){closeModal();act({type:'unreserve',task:state.tasks[selectedTask].id});}
    if ('pick' in d) { selectedTeam = candidates[+d.pick].ids; closeModal(); render(); $('dispatch').focus(); }
    if (d.job) { roleHero=d.job;openModal('role'); }
    if (d.role) { closeModal();act({type:'role',hero:roleHero,role:d.role}); }
  });
  $('pins').addEventListener('click', event => { const b = event.target.closest('[data-pin]'); if (b) changeTask(Number(b.dataset.pin)); });
  $('prev').addEventListener('click', () => changeTask(selectedTask - 1)); $('next').addEventListener('click', () => changeTask(selectedTask + 1));
  $('crew').addEventListener('click', event => {
    const b = event.target.closest('[data-hero]'); if (!b || b.disabled) return;
    selectedTeam = selectedTeam.includes(b.dataset.hero) ? selectedTeam.filter(id => id !== b.dataset.hero) : [...selectedTeam, b.dataset.hero];
    message = null; render();
    $('crew').querySelector('[data-hero='+b.dataset.hero+']').focus({preventScroll:true});
  });
  $('dispatch').addEventListener('click', () => act({ type: 'dispatch', task: state.tasks[selectedTask].id, team: selectedTeam }));
  $('advance').addEventListener('click', () => {
    if (state.phase==='won' && state.day<21 && !state.daily) openModal('extend');
    else if (['won', 'lost'].includes(state.phase)) openModal('restart');
    else act({ type: state.phase === 'ready' ? 'start' : state.phase === 'night' ? 'nextDay' : 'advance' });
  });
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; render(); }));
  $('base-upgrades').addEventListener('click', event => { const b = event.target.closest('[data-upgrade]'); if (b && !b.disabled) act({ type: 'upgrade', upgrade: b.dataset.upgrade }); });
  $('team-cards').addEventListener('click', event => {
    const b = event.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.recruit) act({ type: 'recruit', hero: b.dataset.recruit });
    else if (b.dataset.train) act({ type: 'train', hero: b.dataset.train, skill: b.dataset.skill });
  });
  $('help').addEventListener('click', () => openModal('help')); $('details').addEventListener('click', () => openModal('details'));
  $('mission-info').addEventListener('click', () => openModal('details'));
  $('mission-info').addEventListener('keydown', event => { if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return; if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openModal('details'); } });
  $('restart').addEventListener('click', () => openModal('restart')); $('modal-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
    if (event.key === 'Escape' && modal) { event.preventDefault(); closeModal(); }
    else if (event.key === 'Escape' && !modal) openModal('pause');
    if (event.key === 'Tab' && modal) {
      const nodes = [...$('overlay').querySelectorAll('a, button')].filter(el => !el.disabled && el.getClientRects().length);
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  window.BooplandDay?.onChange(() => {
    if (state.daily && state.phase === 'ready') {
      load(true);
      if (modal === 'welcome') startView(); else render();
    } else if (state.daily && modal === 'pause') openModal('pause');
  });
  window.addEventListener('boopland:languagechange', () => { render(); if (modal) openModal(modal); });
  // Successful commands already saved their revision. Never replace a newer tab on exit.
  Object.defineProperty(window, 'DispatchGame', { value: Object.freeze({ getState: () => JSON.parse(JSON.stringify(state)), get storageKey() { return state.daily ? dailyKey : STORE; } }) });
  render();
  if (state.phase === 'ready') openModal('welcome');
  else if (['night', 'won', 'lost'].includes(state.phase)) openModal(state.phase);
})();
