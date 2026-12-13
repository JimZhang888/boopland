(() => {
  'use strict';
  const E = window.RescueDispatch, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`dispatch.${key}`, values);
  const symbols = ['✚', '⚒', '➤'];
  const coords = [[19, 35], [60, 34], [85, 35], [22, 72], [60, 74], [83, 76]];
  const STORE = 'boopland-rescue-dispatch-v1';
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const time = tick => `${String(8 + Math.floor(tick / 4)).padStart(2, '0')}:${String(tick % 4 * 15).padStart(2, '0')}`;
  let state = E.createGame(), selectedTask = 0, selectedTeam = [], tab = 'dispatch', modal = null, modalFocus = null;
  let saveAvailable = true, corrupted = false, message = null, command = 0;
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) { const restored = E.restore(raw); if (restored) state = restored; else corrupted = true; }
  } catch { saveAvailable = false; }
  const portrait = id => {
    const i = E.HEROES.findIndex(h => h.id === id), def = E.HEROES[i];
    const skin = ['#dfc5a6', '#c6a27f', '#e2c5a7', '#b18c6e', '#d5b798', '#d9b697'][i];
    const hair = ['#684135', '#855538', '#553629', '#494039', '#9b643e', '#745943'][i];
    const headwear = [
      '<path d="M11 27Q4 17 13 13Q11 6 19 7Q23 0 32 7Q44 5 42 17Q48 20 43 28L40 28Q36 22 36 16Q33 22 24 21L27 16Q22 22 15 22L14 28Z"/>',
      '<path fill="#95a866" d="M9 20L14 8Q26 4 39 9L45 22 36 23Z"/><path fill="#b5bd78" d="M6 24Q10 17 26 17T48 24Q27 20 6 24Z"/>',
      '<path d="M10 26Q4 12 17 9Q31 -2 42 13Q51 14 42 29L38 21 35 17Q28 23 20 21L24 15Q21 20 15 22L14 28Z"/><path fill="#d79a46" d="M32 13L41 18 39 20 31 15Z"/>',
      '<path d="M10 26Q4 24 9 17Q5 11 14 10Q16 3 23 6Q29 1 34 7Q46 6 42 16Q48 21 42 27L39 24Q38 16 32 17Q23 21 15 18L14 26Z"/>',
      '<path fill="#a199b5" d="M9 19L15 8Q26 5 38 9L44 21Z"/><path fill="#ccc0ce" d="M5 21Q24 15 49 23Q39 27 6 24Z"/>',
      '<path fill="#fff9e7" d="M13 21Q3 18 9 10Q12 7 18 9Q25 -1 34 8Q50 7 45 18L40 21Z"/><path fill="#f0e4cc" d="M13 16Q25 13 41 17V22Q27 19 13 22Z"/>'
    ];
    return `<svg class="portrait" viewBox="0 0 54 64" aria-hidden="true">
      <path d="M2 3L51 2 52 61 3 62Z" fill="#ffebc8" stroke="#ae8d63"/>
      <g stroke="#654833" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round">
        <path d="M7 60Q6 43 22 41H32Q48 43 48 59Z" fill="${def.color}"/>
        <path d="M22 37V43L27 49 33 43V36" fill="${skin}"/>
        <path d="M17 42L21 40 27 49 32 40 38 43 32 51 27 49 22 51Z" fill="#fff2d4"/>
        <path d="M11 27Q4 5 27 8Q47 8 43 30L38 37H15Z" fill="${hair}"/>
        <path d="M13 26Q7 22 9 30Q10 33 14 33Q19 42 27 41Q38 40 41 32Q47 31 45 26Q44 24 41 26L38 16 24 13 15 17Z" fill="${skin}"/>
        <g fill="${hair}">${headwear[i]}</g>
        <path d="M18 25L22 24M31 24L35 25M23 35Q27 38 31 34M27 29L26 32 28 32" fill="none"/>
        <path d="M20 28V29M34 28V29" stroke-width="2.7"/>
        <path d="M16 32H20M34 32H38" stroke="#c57d63" stroke-width="2.7" opacity=".62"/>
        ${i===3||i===5?'<path d="M15 27H25V30Q20 37 15 30ZM29 27H39V30Q34 37 29 30ZM25 28H29" fill="none"/>':''}
        ${i===0?'<path d="M32 54H40M36 50V58" stroke="#fff5da" stroke-width="2.6"/>':'<path d="M32 53H41V57L36 59 32 57Z" fill="#f8eaca"/>'}
      </g>
    </svg>`;
  };
  function persist() {
    try { localStorage.setItem(STORE, E.serialize(state)); saveAvailable = true; }
    catch { saveAvailable = false; }
  }
  function act(action) {
    const previous = state.phase;
    const result = E.apply(state, { ...action, revision: state.revision, token: `ui-${state.revision}-${++command}` });
    if (!result.ok) { message = result.reason === 'funds' ? 'noFunds' : result.reason; render(); return false; }
    state = result.state;
    selectedTeam = selectedTeam.filter(id => !state.heroes.find(h => h.id === id).busy);
    message = null; persist();
    if (action.type === 'nextDay') { selectedTask = 0; selectedTeam = []; }
    render();
    if (previous !== state.phase && ['night', 'won', 'lost'].includes(state.phase)) openModal(state.phase);
    return true;
  }
  function changeTask(index) { selectedTask = (index + state.tasks.length) % state.tasks.length; message = null; render(); }
  function render() {
    document.title = t('title');
    $('day').textContent = t('day', { day: state.day });
    $('clock').textContent = time(state.tick);
    $('trust').textContent = `♡ ${state.trust}`; $('trust').setAttribute('aria-label', t('trust', { n: state.trust })); $('trust').title = t('trust', { n: state.trust });
    $('funds').textContent = `◇ ${state.funds}`; $('funds').setAttribute('aria-label', t('funds', { n: state.funds })); $('funds').title = t('funds', { n: state.funds });
    $('day-name').textContent = t(`day${state.day}`); $('day-effect').textContent = t(`effect${state.day}`);
    $('progress').textContent = t('progress', { n: state.tasks.filter(m => m.status === 'success').length });
    for (const name of ['dispatch', 'team', 'journal']) $(name + '-view').hidden = name !== tab;
    document.querySelectorAll('[data-tab]').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', String(on)); });
    renderDesk();
    if (tab === 'team') renderTeam();
    if (tab === 'journal') renderJournal();
    $('dispatch').hidden = tab !== 'dispatch';
    $('advance').textContent = t(state.phase === 'ready' ? 'start' : state.phase === 'night' ? 'nextDay' : ['won', 'lost'].includes(state.phase) ? 'newGame' : 'advance');
    $('notice').textContent = t(message || (!saveAvailable ? 'saveUnavailable' : corrupted ? 'corrupt' : 'saved'));
  }
  function renderDesk() {
    const task = state.tasks[selectedTask], p = E.preview(state, task.id, selectedTeam);
    const useTotals = task.totals || p.totals;
    $('pins').innerHTML = state.tasks.map((m, i) => `<button class="pin ${m.status}${i === selectedTask ? ' chosen' : ''}" data-pin="${i}" style="left:${coords[i][0]}%;top:${coords[i][1]}%" aria-label="${esc(t('missionNumber', { n: i + 1, status: t(m.status) }) + ': ' + t(m.kind))}" aria-pressed="${i === selectedTask}">${m.status === 'success' ? '✓' : ['failed', 'missed'].includes(m.status) ? '×' : i + 1}</button>`).join('');
    $('routes').innerHTML = state.tasks.filter(m => m.team.length && m.returnAt > state.tick).map(m => {
      const [x, y] = coords[m.index], returning = m.status !== 'active';
      return `<path d="M574 294 Q${x * 6.6} 170 ${x * 6.6} ${y * 4}" stroke="${returning ? '#9c7962' : '#638c7d'}" stroke-width="3" stroke-dasharray="7 6" fill="none"/>`;
    }).join('');
    $('task-number').textContent = t('missionNumber', { n: selectedTask + 1, status: t(task.status) });
    $('mission-name').textContent = t(task.kind);
    $('mission-info').setAttribute('aria-label', t(task.kind) + ' · ' + t('details'));
    $('mission-info').title = t('details');
    $('mission-window').textContent = t('window', { open: time(task.open), due: time(task.due) });
    $('mission-work').textContent = t('work', { distance: task.distance, duration: task.duration });
    $('requirements').innerHTML = E.SKILLS.map((skill, i) => `<div class="requirement ${useTotals[i] >= task.need[i] ? 'enough' : 'short'}" aria-label="${esc(t('skillNeed', { skill: t(skill), have: useTotals[i], need: task.need[i] }))}"><span>${symbols[i]} ${esc(t(skill))}</span><strong>${useTotals[i]} / ${task.need[i]}</strong></div>`).join('');
    $('crew').innerHTML = state.heroes.filter(h => h.hired).map(h => {
      const busyTask = h.busy && state.tasks.find(m => m.id === h.busy);
      const status = busyTask ? time(busyTask.returnAt) : `${10 - h.fatigue}/10`;
      return `<button class="crew-button${selectedTeam.includes(h.id) ? ' chosen' : ''}${h.busy ? ' busy' : ''}" data-hero="${h.id}" ${h.busy || state.phase !== 'playing' ? 'disabled' : ''} aria-pressed="${selectedTeam.includes(h.id)}" aria-label="${esc(t(h.id) + ' · ' + (busyTask ? t('returnAt', { time: time(busyTask.returnAt) }) : t('energy', { n: 10 - h.fatigue })) + ' · ' + E.SKILLS.map((skill, i) => `${t(skill)} ${E.heroStats(h)[i]}`).join(' · '))}">${portrait(h.id)}<span class="crew-info"><b>${esc(t(h.id))}</b><small>${h.busy ? '◷' : '▰'} ${status}</small><span class="energy"><span style="width:${(10 - h.fatigue) * 10}%"></span></span></span></button>`;
    }).join('');
    const forecast = $('forecast'); forecast.classList.toggle('risk', p.chance < 100 && p.ok);
    if (task.status === 'active') {
      forecast.innerHTML = `<b>${esc(t('active'))} · ${task.chance}%</b><div><span>${esc(t('travelForecast', { finish: time(task.finishAt), back: time(task.returnAt) }))}</span></div>`;
    } else if (['success', 'failed', 'missed'].includes(task.status)) {
      forecast.textContent = t(task.status) + (task.status === 'success' ? ` · ◇ +${task.reward}` : '');
    } else if (p.ok) {
      forecast.innerHTML = `<div><strong>${p.chance}%</strong> <small>${esc(t('forecast'))}</small></div><div><span>${esc(t('travelForecast', { finish: time(p.finishAt), back: time(p.returnAt) }))}</span><span>${esc(t('effortForecast', { n: p.effort }))}</span></div>`;
    } else { forecast.textContent = t(p.reason); }
    $('dispatch').disabled = !p.ok;
  }
  function renderTeam() {
    $('base-upgrades').innerHTML = [['bikes', 10], ['beds', 8]].map(([upgrade, cost]) => `<article class="upgrade-card"><div><b>${esc(t(upgrade))}</b><p>${esc(t(upgrade + 'Desc'))}</p></div><button data-upgrade="${upgrade}" ${state.upgrades[upgrade] || state.funds < cost || !['playing', 'night'].includes(state.phase) ? 'disabled' : ''}>${esc(t(state.upgrades[upgrade] ? 'built' : 'build', { n: cost }))}</button></article>`).join('');
    $('team-cards').innerHTML = state.heroes.map((h, i) => {
      const def = E.HEROES[i], stats = E.heroStats(h), cost = E.trainingCost(h);
      const canManage = ['playing', 'night'].includes(state.phase);
      return `<article class="hero-card ${h.hired ? '' : 'locked'}"><header>${portrait(h.id)}<div><h3>${esc(t(h.id))}</h3><p>${esc(t(def.trait))} · ${esc(t('energy', { n: 10 - h.fatigue }))}</p></div></header><p>${esc(t(def.trait + 'Desc'))}</p><p class="numbers">${stats.map((n, j) => `${symbols[j]} ${esc(t(E.SKILLS[j]))} ${n}`).join(' · ')}</p>${h.hired ? `<p>${esc(t('training'))}</p><div class="training">${E.SKILLS.map((skill, j) => `<button data-train="${h.id}" data-skill="${skill}" ${h.busy || h.training[j] >= 2 || h.training.reduce((a, b) => a + b, 0) >= 4 || state.funds < cost || !canManage ? 'disabled' : ''} aria-label="${esc(t('train', { skill: t(skill), n: cost }))}">${symbols[j]} +1<br>◇ ${cost}</button>`).join('')}</div>` : `<button data-recruit="${h.id}" ${state.day < def.unlock || state.funds < def.cost || !canManage ? 'disabled' : ''}>${esc(t(state.day < def.unlock ? 'unlock' : 'recruit', { day: def.unlock, n: def.cost }))}</button>`}</article>`;
    }).join('');
  }
  function logText(entry) {
    const values = { ...entry.values };
    for (const key of ['kind', 'hero', 'skill', 'upgrade']) if (values[key]) values[key] = t(values[key]);
    return t('log_' + entry.key, values);
  }
  function renderJournal() {
    $('journal-content').innerHTML = `<div class="journal-heading"><h2>${esc(t('day' + state.day))}</h2><p>${esc(t('effect' + state.day))}</p><p>${esc(t('goal'))}</p></div><div class="reports">${state.history.map(report => `<div class="report"><b>${esc(t('day', { day: report.day }))}</b><p>${esc(t('report', report))}</p></div>`).join('')}</div>${[...state.log].reverse().map(entry => `<div class="log-line"><time>${entry.day} · ${time(entry.tick)}</time><span>${esc(logText(entry))}</span></div>`).join('')}`;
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
    if (kind === 'help' || kind === 'welcome') {
      title = t('help');
      html = `<img src="cover-art-v2.webp" alt=""><p>${esc(t('tutorialIntro'))}</p><ol>${[1, 2, 3, 4, 5].map(i => `<li>${esc(t('rule' + i))}</li>`).join('')}</ol><p class="rule-note">${esc(t('effect' + state.day))}</p>`;
      actions = [button(state.phase === 'ready' ? 'start' : 'resume', () => { closeModal(); if (state.phase === 'ready') act({ type: 'start' }); })];
    } else if (kind === 'restart') {
      title = t('newGame'); html = `<p>${esc(t('restartConfirm'))}</p>`;
      actions = [button('cancel', closeModal, false), button('newGame', () => { const seed = state.seed; state = E.createGame(seed); selectedTask = 0; selectedTeam = []; tab = 'dispatch'; corrupted = false; message = null; closeModal(); persist(); render(); openModal('welcome'); })];
    } else if (kind === 'night') {
      title = t('nightTitle', { day: state.day });
      html = `<div class="result-art">✦</div><p>${esc(t('report', state.history[state.history.length - 1]))}</p><p>${esc(t('nightText'))}</p><p class="rule-note">${esc(t('day' + (state.day + 1)))} · ${esc(t('effect' + (state.day + 1)))}</p>`;
      actions = [button('team', () => { closeModal(); tab = 'team'; render(); }, false), button('nextDay', () => { closeModal(); act({ type: 'nextDay' }); })];
    } else if (kind === 'won' || kind === 'lost') {
      title = t(kind === 'won' ? 'winTitle' : 'loseTitle');
      const n = state.history.reduce((sum, r) => sum + r.successes, 0) + (state.tick < E.DAY_LENGTH ? state.tasks.filter(m => m.status === 'success').length : 0);
      html = `<div class="result-art">${kind === 'won' ? '✦ ✦ ✦' : '◇'}</div><p>${esc(t(kind === 'won' ? 'winText' : 'loseText'))}</p><p class="rule-note">${esc(t('campaignSummary', { n }))}<br>${esc(t('trust', { n: state.trust }))}</p>`;
      actions = [button('journal', () => { closeModal(); tab = 'journal'; render(); }, false), button('newGame', () => openModal('restart'))];
    } else {
      const task = state.tasks[selectedTask], p = E.preview(state, task.id, selectedTeam);
      title = t(task.kind);
      html = `<p class="task-description">${esc(t('taskDesc', { site: t(task.site), reward: task.reward }))}</p><p>${esc(t('window', { open: time(task.open), due: time(task.due) }))}<br>${esc(t('work', { distance: task.distance, duration: task.duration }))}</p>${task.depends.length ? `<p class="rule-note">${esc(t('dependencies'))} ${esc(t('minTeam'))}</p>` : ''}<p>${esc(t('rule1'))}</p><p>${esc(t('rule3'))}</p>${E.HEROES.filter(h => selectedTeam.includes(h.id)).map(h => `<p><b>${esc(t(h.id))} · ${esc(t(h.trait))}</b><br>${esc(t(h.trait + 'Desc'))}</p>`).join('')}<div class="mission-tags">${(p.traits || []).map(trait => `<span class="tag">${esc(t(trait))}</span>`).join('')}</div>`;
      actions = [button('close', closeModal)];
    }
    $('modal-title').textContent = title; $('modal-content').innerHTML = html; $('modal-content').scrollTop = 0;
    $('modal-actions').replaceChildren(...actions.map(a => {
      const b = document.createElement('button'); b.textContent = t(a.key); b.className = a.primary ? 'primary' : '';
      b.addEventListener('click', a.fn); b.dataset.modalAction = a.key; return b;
    }));
    $('modal-close').focus();
  }
  $('pins').addEventListener('click', event => { const b = event.target.closest('[data-pin]'); if (b) changeTask(Number(b.dataset.pin)); });
  $('prev').addEventListener('click', () => changeTask(selectedTask - 1)); $('next').addEventListener('click', () => changeTask(selectedTask + 1));
  $('crew').addEventListener('click', event => {
    const b = event.target.closest('[data-hero]'); if (!b || b.disabled) return;
    selectedTeam = selectedTeam.includes(b.dataset.hero) ? selectedTeam.filter(id => id !== b.dataset.hero) : [...selectedTeam, b.dataset.hero];
    message = null; render();
  });
  $('dispatch').addEventListener('click', () => act({ type: 'dispatch', task: state.tasks[selectedTask].id, team: selectedTeam }));
  $('advance').addEventListener('click', () => {
    if (['won', 'lost'].includes(state.phase)) openModal('restart');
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
  $('mission-info').addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openModal('details'); } });
  $('restart').addEventListener('click', () => openModal('restart')); $('modal-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal) { event.preventDefault(); closeModal(); }
    if (event.key === 'Tab' && modal) {
      const nodes = [...$('overlay').querySelectorAll('a, button')].filter(el => !el.disabled && el.getClientRects().length);
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('boopland:languagechange', () => { render(); if (modal) openModal(modal); });
  window.addEventListener('pagehide', persist);
  Object.defineProperty(window, 'DispatchGame', { value: Object.freeze({ getState: () => JSON.parse(JSON.stringify(state)), storageKey: STORE }) });
  render();
  if (state.phase === 'ready') openModal('welcome');
  else if (['night', 'won', 'lost'].includes(state.phase)) openModal(state.phase);
})();
