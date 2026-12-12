(() => {
  'use strict';
  const E = window.RescueDispatch, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`dispatch.${key}`, values);
  const symbols = ['✚', '⚒', '➤'];
  const coords = [[27, 25], [66, 24], [89, 27], [27, 65], [64, 67], [87, 67]];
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
    const hat = i === 1 ? '<path d="m10 21 6-12 19-1 8 14z" fill="#a2bc6f"/><path d="M8 23h37"/>' : i === 4 ? '<path d="m10 20 7-12 20 1 5 12z" fill="#9890bc"/><path d="M7 22h38"/>' : `<path d="M11 23q-3-17 14-18 19-1 18 18l-9-12-10 7-12-2z" fill="${hair}"/>`;
    return `<svg class="portrait" viewBox="0 0 54 64" aria-hidden="true"><path d="M3 3h48v58H3z" fill="#f8dfac" stroke="#b58a5c" stroke-width="1"/><g stroke="#664a37" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"><path d="M8 60q1-23 19-23t20 23" fill="${def.color}"/><path d="M22 35v7l5 5 6-5v-8" fill="${skin}"/><ellipse cx="27" cy="24" rx="15" ry="17" fill="${skin}"/>${hat}<path d="M20 25v1m13-1v1m-10 6q4 4 8 0" fill="none"/><path d="m17 43 10 6 10-6" fill="none"/>${i === 0 ? '<path d="M24 54h7m-4-4v8" stroke="#f8f0d6" stroke-width="2.4"/>' : '<path d="m35 52 4-3 1 6-5 1z" fill="#e9dec1"/>'}</g></svg>`;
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
      html = `<img src="cover-play.webp" alt=""><p>${esc(t('tutorialIntro'))}</p><ol>${[1, 2, 3, 4, 5].map(i => `<li>${esc(t('rule' + i))}</li>`).join('')}</ol><p class="rule-note">${esc(t('effect' + state.day))}</p>`;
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
