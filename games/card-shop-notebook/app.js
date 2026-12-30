(function () {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  const E = window.CardShop, A = window.ShopArt, I = window.BooplandI18n;
  const KEY = 'boopland-card-shop-notebook-v1';
  const $ = id => document.getElementById(id);
  const t = (key, vars) => I.t('cardShop.' + key, vars);
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const text = (key, vars) => escape(t(key, vars));
  const series = id => t('set' + id);
  const cardName = id => t('card' + id);
  let oldSave = null, storageAvailable = true, badSave = false;
  try { const raw = localStore().getItem(KEY); oldSave = raw ? E.load(raw) : null; badSave = !!raw && !oldSave; } catch { storageAvailable = false; }
  let state = oldSave || E.create((Date.now() ^ 0xace17) >>> 0);
  let selected = E.currentGuest(state)?.set ?? E.trend(state), tab = 'shop', albumSet = 0, draftGoal = state.goal;
  let modalKind = '', modalData = null, previousFocus = null, toastTimer;
  const canManage = () => ['prep', 'trade', 'closing'].includes(state.phase);
  const disabled = yes => yes ? ' disabled' : '';
  const btn = (label, action, attrs = '', dis = false, cls = '') => '<button class="' + cls + '" data-action="' + action + '" ' + attrs + disabled(dis) + '>' + label + '</button>';
  function persist() {
    try { localStore().setItem(KEY, E.save(state)); storageAvailable = true; }
    catch { storageAvailable = false; toast(t('cannotSave')); }
  }
  function toast(message) {
    clearTimeout(toastTimer); $('toast').textContent = message; $('toast').classList.add('visible');
    const note = $('actionbar').querySelector('.phase-label small');
    if (note) { note.textContent = message; note.title = message; note.classList.add('status-feedback'); }
    toastTimer = setTimeout(() => { $('toast').classList.remove('visible'); const label = $('actionbar').querySelector('.phase-label small'); if (label) { label.textContent = t(storageAvailable ? 'saved' : 'cannotSave'); label.title = ''; label.classList.remove('status-feedback'); } }, 3300);
  }
  const pets = i => text('animal'+i)+' / '+text('animal'+(i+6));
  const planKeys = ['club','fair','gallery','party'];
  const goalKey = goal => ({shop:'Shop',album:'Album',club:'Club'})[goal];
  const goalTitle = () => state.long ? 'master' : 'goal'+goalKey(state.goal);
  const line = (label,v) => '<div class="progress-line"><span>'+label+'</span><strong>'+v+'</strong></div>';
  function status(d) {
    return [text('club'),d.fair+'/8',d.shown+'/5','↔'+d.swaps+' ♥'+d.hearts+'/4'][d.plan];
  }
  function activity() {
    const d=state.daily;
    const button=$('club');
    button.classList.toggle('ready',!!E.eventReady(d));
    button.innerHTML=A.seal(d.plan)+'<span>'+text(planKeys[d.plan])+'</span>'+(d.plan?'<b>'+status(d)+'</b>':'');
    button.setAttribute('aria-label',t('club')+' · '+t(planKeys[d.plan])+' '+status(d));
  }
  function clubPanel() {
    const d=state.daily,g=E.currentGuest(state),offer=E.offer(state);
    const faces=state.bonds.map((n,i)=>'<div class="'+(g?.regular&&g.face===i?'here':'')+'"><img src="customer'+i+'.webp" alt=""><b>'+text('name'+i)+'</b><span>♥ '+n+'</span><small>'+pets(i)+'</small></div>').join('');
    const plans = (d.plan ? [d.plan] : [1,2,3]).map(id=>{
      const lock = id===2 && state.showcase<0;
      const desc='<strong>'+text(planKeys[id])+' · '+(d.plan?status(d)+(E.eventReady(d)?' ✓':''):'−12')+'</strong><span>'+text('plan'+id)+'</span>';
      return '<div class="program">'+A.seal(id)+'<div>'+desc+'</div>'+(d.plan ? '' : lock ? btn(text('tabAlbum'),'toAlbum') : btn(text('book'),'plan','data-plan="'+id+'"',!E.canPlan(state)||state.cash<12,'primary'))+'</div>';
    }).join('');
    return (offer>=0 ? btn(text('swap')+' · '+escape(cardName(offer)),'exchange','','','primary') : '')+
      '<p>'+text('event'+E.market(state))+'</p><p>'+text('meet')+' · '+[0,1,2].map(i=>text('name'+E.host(state,i))).join(' → ')+'</p><p>'+text('planInfo')+'</p>'+plans+
      '<h3>'+text('regulars')+'</h3><div class="faces">'+faces+'</div><p>'+text('heartInfo')+'</p><p>'+text('motifInfo')+'</p><p>'+text('swapInfo')+'</p>';
  }
  function swapPanel() {
    const take=E.offer(state),g=E.currentGuest(state);
    const dupes=E.CARDS.filter(c=>c.id!==take&&state.cards[c.id]>1).sort((a,b)=>E.swapCost(state,a.id)-E.swapCost(state,b.id));
    return '<div class="trade-cards"><img src="customer'+g.face+'.webp" alt="">'+A.card(take)+'<div><h3>'+escape(cardName(take))+'</h3>'+text('rarity'+E.CARDS[take].rarity)+' · ♥ +2<p>'+text('ink')+' '+state.ink+'</p></div></div>'+
      '<h3>'+text(dupes.length?'give':'spares')+'</h3><div class="offers">'+dupes.map(c=>{
        const price=E.swapCost(state,c.id,take);
        return btn(A.card(c.id)+'<span>'+escape(cardName(c.id))+' ×'+state.cards[c.id]+'<br>'+text('ink')+' −'+price+'</span>','swap','data-card="'+c.id+'" data-take="'+take+'"',state.ink<price);
      }).join('')+'</div><p>'+text('swapInfo')+'</p>';
  }
  function clubGoals(o) {
    return '<section class="ledger-block"><h3>'+text('goalClub')+' <span class="badge">'+text(o.community?'achieved':'pending')+'</span></h3><p>'+text('targetClub')+'</p>'+
      line(text('regulars'),o.friends+'/6')+line(text('stamps'),o.stamps+'/7')+line(text('variety'),o.variety+'/2')+line(text('worth'),o.wealth+'/500')+'</section>';
  }
  function longGoals(o) {
    return '<h3>'+text('master')+'</h3><p>'+text('marathon')+'</p>'+[0,1].map(i=>{
      const w=E.week(state,i);
      return '<section class="ledger-block"><h3>'+(i?'22 – 28':'15 – 21')+' · '+text(w.won?'achieved':'pending')+'</h3>'+w.tasks.map(([k,n,m])=>line(text(k),n+'/'+m+(n>=m?' ✓':''))).join('')+'</section>';
    }).join('')+line(text('collection'),o.unique+'/48')+line(text('worth'),o.wealth+'/850')+'<small>'+text('marginNote')+'</small>';
  }
  function report(r) {
    const prior = r.day===1 ? 240 : state.history[r.day-2].cash;
    const delta = r.cash-prior;
    const details = [['revenue',r.revenue],['sold',r.sold],['opened',r.opened],['missed',r.missed],['fee',-r.fee],['cash',r.cash]];
    return '<div class="receipt">'+A.seal(r.plan)+'<div><strong>'+text('balance')+' '+(delta>0?'+':'')+delta+'</strong><p>'+text('collection')+' '+r.unique+'/48 · ♥ +'+r.hearts+'</p></div></div>'+
      (r.plan?line(text(planKeys[r.plan])+' · '+status(r),r.stamp?'✓ +'+(r.plan===1?'42':(r.plan===2?'12 ':'8 ')+text('ink')):'×'):'')+
      '<div class="summary-grid">'+details.map(([k,v])=>'<div class="summary-item"><span>'+text(k)+'</span><strong>'+v+'</strong></div>').join('')+'</div>'+
      (r.day<E.finalDay(state)?'<p>'+text('tomorrow',{set:series(E.trend(state,r.day+1))})+'</p>':'')+
      (r.day<=state.migrated?'<p>'+text('old')+'</p>':line(text('stockSpend'),-r.stockSpend)+line(text('upgradeSpend'),-r.upgradeSpend)+line(text('refund'),r.returnIncome+r.duplicateIncome)+line(text('club'),r.eventIncome-r.eventSpend)+line(text('debt'),r.aidIncome-r.repaid)+line(text('margin'),r.margin)+'<small>'+text('marginNote')+'</small>')+
      (r.aid?'<p class="save-warning">'+text('aid',{n:r.aid})+'</p>':'');
  }
  function stats() {
    $('stats').innerHTML = '<div class="stat daystat"><strong>' + text(state.long?'day28':'day', { n: state.day }) + '</strong><span>' + text('event' + E.market(state)) + '</span></div>'
      + [['cash', state.cash], ['collection', E.unique(state) + '/48'], ['worth', E.netWorth(state)]].map(([label, value]) => '<div class="stat"><span>' + text(label) + '</span><strong>' + value + '</strong></div>').join('');
  }
  function scene() {
    const g = E.currentGuest(state);
    $('scene').classList.remove('arrive');
    $('scene').innerHTML = '<div class="scene-illustration">' + A.scene(state) + '</div><div class="scene-note"><div class="trend-note"><span>' + text('trend') + '</span><strong>' + escape(series(E.trend(state))) + '</strong></div></div>'
      + '<div class="guest-note">' + (g ? '<strong>' + (g.regular?text('name'+g.face)+' ♥'+state.bonds[g.face]:text('kind'+g.kind)) + '</strong><div>' + escape(series(g.set)) + '</div><div class="budget">' + text('budgetShort')+' '+g.budget+' · ×'+g.quantity + '</div>'+(g.regular?'<div class="pet-line">♡ '+pets(g.face)+'</div>':'') : '<strong>' + text(state.phase === 'ended' ? state.outcome === 'win' ? 'win' : state.outcome === 'bankrupt' ? 'bankrupt' : state.long?'pending':'loss' : state.phase === 'closing' || state.phase === 'summary' ? 'closeDay' : 'prep') + '</strong><div class="budget">' + (state.day < E.finalDay(state) ? text('tomorrow', { set: series(E.trend(state, state.day + 1)) }) : text('reserve', { n: E.fee(state) })) + '</div>') + '</div>'
      + '<div class="shelf-choices">' + E.SETS.map(set => '<button class="shelf-choice ' + (selected === set.id ? 'selected ' : '') + (!E.unlocked(state, set.id) ? 'locked' : '') + '" data-action="select" data-set="' + set.id + '" aria-label="' + escape(series(set.id) + ' · ' + t('shelf') + ' ' + state.shelf[set.id] + ' · ' + t('stock') + ' ' + state.stock[set.id]) + '" aria-pressed="' + (selected === set.id) + '"><i class="set-icon" style="background:' + set.color + '">'+A.card(set.id*12+[0,1,7,9][set.id])+'</i><span class="set-name">' + escape(series(set.id)) + '</span><span class="count">' + (E.unlocked(state, set.id) ? state.shelf[set.id] + ' / ' + state.stock[set.id] : '◷ ' + set.unlock) + '</span></button>').join('') + '</div>';
  }
  function tabs() {
    $('tabs').innerHTML = ['shop', 'album', 'upgrades', 'ledger'].map(k => btn(text('tab' + k[0].toUpperCase() + k.slice(1)), 'tab', 'data-tab="' + k + '" aria-pressed="' + (tab === k) + '"', false, tab === k ? 'selected' : '')).join('');
  }
  function pairOptions() {
    if(E.currentGuest(state)?.quantity!==2 || !state.shelf[selected])return [];
    return E.SETS.filter(x=>x.id!==selected && E.unlocked(state,x.id) && state.shelf[x.id]);
  }
  function pairTag() {
    if(!pairOptions().length)return '<div class="product-art">'+A.card(selected*12+[0,1,7,9][selected])+'</div>';
    return btn('1＋1','mix','aria-label="'+text('mix')+'" title="'+text('mix')+'"',false,'pair-open');
  }
  function pairQuote() {
    const guest=E.currentGuest(state);
    const prices=state.prices.map((p,i)=>Math.min(p,i===selected?Math.floor(guest.budget/2):Math.ceil(guest.budget/2)));
    showModal('mix',{pair:pairOptions()[0].id,prices});
  }
  function pairArgs() {
    const {pair,prices}=modalData;
    return {set:selected,pair,price:prices[selected],second:prices[pair]};
  }
  function pairPanel(quote) {
    const g=E.currentGuest(state), {pair,prices}=modalData;
    const tag=id=>{
      const price=prices[id],limit=4*E.SETS[id].price;
      const step=(n,key,label,blocked)=>btn(label,'mixPrice','aria-label="'+escape(series(id))+' '+text(key)+'" data-set="'+id+'" data-delta="'+n+'"',blocked);
      return '<section>'+A.card(id*12+[0,1,7,9][id])+'<strong>'+(id===g.set?'♥ ':'')+escape(series(id))+'</strong><small>'+text('list')+' '+E.SETS[id].price+' · '+Math.round(E.demand(state,id,price)*100)+'%</small>'+
        '<div>'+step(-1,'decrease','−',price<=1)+'<b>'+price+'</b>'+step(1,'increase','+',price>=limit)+'</div></section>';
    };
    const list=pairOptions();
    const choices=list.length>1?'<div class="pair-options">'+list.map(x=>btn(escape(series(x.id)),'mixSet','data-set="'+x.id+'" aria-pressed="'+(x.id===pair)+'"')).join('')+'</div>':'';
    return choices+'<div class="pair-cards">'+tag(selected)+tag(pair)+'</div>'+
      '<p class="pair-result" data-over="'+!quote.probability+'">'+text('budgetShort')+' '+quote.amount+'/'+g.budget+' · '+text('margin')+' '+quote.margin+' · '+text('demand',{n:Math.round(quote.probability*1000)/10})+'</p>'+
      '<p>'+text('mixInfo')+'</p><small>'+text('marginNote')+'</small>';
  }
  function shopPanel() {
    const isOpen = E.unlocked(state, selected), manageable = canManage() && isOpen, p = state.prices[selected];
    const chances = E.currentGuest(state) ? Math.round(E.demand(state, selected) * 100) : null;
    return '<div class="product"><div class="product-heading">' + pairTag() + '<div><h3>' + escape(series(selected)) + '</h3><p>' + (isOpen ? text('wholesale', { n: E.cost(state, selected) }) : text('locked', { n: E.SETS[selected].unlock })) + '</p></div></div>'
      + '<div class="inventory-row"><span>' + text('stock') + ' <b>' + state.stock[selected] + '</b></span><span>' + text('shelf') + ' <b>' + state.shelf[selected] + '/' + E.capacity(state) + '</b></span></div>'
      + '<div class="price-row">' + btn('−', 'price', 'data-delta="-1" aria-label="' + text('decrease') + '"', !manageable || p <= 1)
      + btn('<span>'+text('price')+' · '+text('list')+' '+E.SETS[selected].price+'</span><strong>'+p+'</strong>','resetPrice','',!manageable,'price-value') + btn('+', 'price', 'data-delta="1" aria-label="' + text('increase') + '"', !manageable || p >= E.SETS[selected].price * 4) + '</div>'
      + (chances !== null ? '<div class="chance"><span>' + (!state.stock[selected]?text(isOpen?'buy':'pending'):!state.shelf[selected]?text('fill'):chances===0?text('decrease'):text('demand', { n: chances })+' · +'+p*Math.min(state.shelf[selected],E.currentGuest(state).quantity,Math.floor(E.currentGuest(state).budget/p))) + '</span><span class="chance-bar"><i style="width:' + chances + '%"></i></span></div>' : '<div class="chance"><span>' + text('fee') + ': ' + E.fee(state) + '</span></div>')
      + '<div class="product-actions">' + btn(text('buy'), 'buy', '', !manageable || state.cash < E.cost(state, selected) * 6 || E.totalStock(state) > 194) + btn(text('fill'), 'fill', '', !manageable || state.shelf[selected] >= Math.min(state.stock[selected], E.capacity(state))) + btn(text('open'), 'open', '', !manageable || !state.stock[selected]) + '</div>'
      + '<div class="secondary-row"><p>' + (E.currentGuest(state) ? E.currentGuest(state).regular?text('kind'+E.currentGuest(state).kind)+' · ♡ '+pets(E.currentGuest(state).face)+(state.showcase%6===E.currentGuest(state).face?' ✓ +2 '+text('ink'):''):text('kind'+E.currentGuest(state).kind)+' · '+text('fee')+' '+E.fee(state) : state.day===1 && !state.shift?text('quick'):text('reserve',{n:E.fee(state)})) + '</p>' + btn(text('return', { n: Math.floor(E.SETS[selected].cost / 2) }), 'return', '', !manageable || !state.stock[selected]) + '</div>'
      + (E.canRescue(state) ? '<div class="secondary-row">' + btn(text('rescue'), 'rescue') + '</div>' : '') + '</div>';
  }
  function albumPanel() {
    return '<div class="album-tools"><strong>' + text('ink') + ' ' + state.ink + '</strong>' + btn(text('sellDup'), 'duplicates', 'data-mode="sell"', !canManage() || !E.duplicateValue(state)) + btn(text('recycleDup'), 'duplicates', 'data-mode="recycle"', !canManage() || !E.duplicateValue(state)) + '</div><p class="album-note">' + text('duplicateHelp', { n: E.duplicateValue(state) }) + '</p>'
      + '<div class="filter-row">' + E.SETS.map(s => btn('<span style="color:' + ['#566d45','#477482','#8c6f33','#7d638e'][s.id] + '">✦</span> ' + E.setUnique(state, s.id) + '/12', 'filter', 'data-set="' + s.id + '" aria-label="' + escape(series(s.id)) + '" aria-pressed="' + (albumSet === s.id) + '"', false, albumSet === s.id ? 'selected' : '')).join('') + '</div>'
      + '<h3>' + escape(series(albumSet)) + '</h3><p class="album-note">' + (state.wish>=0?'☆ '+escape(cardName(state.wish))+' · ':'')+text('noCard') + '</p><div class="album-grid">'
      + E.CARDS.filter(c => c.set === albumSet).map(c => '<button class="album-card ' + (state.cards[c.id] ? 'owned' : 'unowned') + (state.showcase === c.id ? ' displayed' : '') + '" data-action="card" data-card="' + c.id + '" aria-label="' + escape(cardName(c.id) + ' · ' + t('rarity' + c.rarity) + ' · ' + t('qty', { n: state.cards[c.id] })) + '">' + A.card(c.id, !state.cards[c.id]) + '<span class="number">' + String(c.id + 1).padStart(2, '0') + (state.wish===c.id ? ' ☆' : state.cards[c.id] ? ' ✓' : '') + '</span><span>' + escape(cardName(c.id)) + '</span></button>').join('') + '</div>';
  }
  function upgradePanel() {
    return '<p class="album-note">' + text('prepOnly') + '</p>' + ['shelves','table','display'].map((key, i) => {
      const price = E.upgradeCost(state, key);
      return '<div class="upgrade-card"><div class="upgrade-icon" aria-hidden="true">' + ['▥','♧','◇'][i] + '</div><div><h3>' + text(key) + '</h3><small>' + text('level', { n: state.upgrades[key] }) + '</small><p>' + text(key + 'Desc') + '</p></div>' + btn(price === null ? text('max') : text('upgrade', { n: price }), 'upgrade', 'data-key="' + key + '"', state.phase !== 'prep' || price === null || state.cash < price) + '</div>';
    }).join('') + '<div class="ledger-block"><div class="progress-line"><span>' + text('reputation') + '</span><strong>' + state.reputation + '/100</strong></div><div class="progress-line"><span>' + text('debt') + '</span><strong>' + state.debt + '</strong></div><p class="album-note">' + text('rescueHelp') + '</p><div class="album-tools">' + btn(text('rescue'), 'rescue', '', !E.canRescue(state)) + btn(text('repay'), 'repay', '', !canManage() || !state.debt || !state.cash) + '</div></div>';
  }
  function goals() {
    const o = E.objectives(state);
    if (state.long) return longGoals(o);
    const prog = (label, n, total) => '<div class="progress-line"><span>' + text(label) + '</span><strong>' + n + '/' + total + '</strong></div><progress value="' + Math.max(0, n) + '" max="' + total + '" aria-label="' + text(label) + '"></progress>';
    return (state.goal==='club'?clubGoals(o):'')+'<section class="ledger-block"><h3>' + text('goalShop') + ' <span class="badge">' + text(o.business ? 'achieved' : 'pending') + '</span></h3><p>' + text('targetShop') + '</p>' + prog('worth', o.wealth, 850) + prog('sold', o.sold, 160) + '</section>'
      + '<section class="ledger-block"><h3>' + text('goalAlbum') + ' <span class="badge">' + text(o.collection ? 'achieved' : 'pending') + '</span></h3><p>' + text('targetAlbum') + '</p>' + prog('collection', o.unique, 36) + E.SETS.map(set => '<div class="progress-line"><span>' + escape(series(set.id)) + '</span><strong>' + E.setUnique(state, set.id) + '/7</strong></div>').join('') + prog('worth', o.wealth, 180) + '</section>'+(state.goal==='club'?'':clubGoals(o));
  }
  function ledgerPanel() {
    return '<p class="album-note">' + text(goalTitle()) + ' · ' + text('fee') + ' ' + E.fee(state) + '</p>' + goals() + '<div class="ledger-block"><div class="progress-line"><span>' + text('reputation') + '</span><strong>' + state.reputation + '/100</strong></div><div class="progress-line"><span>' + text('debt') + '</span><strong>' + state.debt + '</strong></div><div class="progress-line"><span>' + text('ink') + '</span><strong>' + state.ink + '</strong></div></div>'
      + (state.history.length ? state.history.slice().reverse().map(r => '<div class="ledger-block">' + btn(text('report', { n: r.day }), 'history', 'data-day="' + r.day + '"') + '<div class="progress-line"><span>' + text('revenue') + '</span><strong>' + r.revenue + '</strong></div></div>').join('') : '<p class="album-note">' + text('emptyHistory') + '</p>');
  }
  function actionbar() {
    const g = E.currentGuest(state);
    let action, label;
    if (state.phase === 'prep') { action = 'start'; label = t('startWave', { n: state.shift + 1 }); }
    else if (state.phase === 'trade') { action = 'serve'; label = t('offer'); }
    else if (state.phase === 'closing') { action = 'close'; label = t('closeDay'); }
    else if (state.phase === 'summary') { action = 'next'; label = t('nextDay'); }
    else { action = 'endView'; label = t('endView'); }
    $('actionbar').innerHTML = '<div class="phase-label"><strong>' + (g ? text('guest', { n: state.guest + 1, total: state.queue.length }) : state.phase === 'ended' ? text(state.outcome === 'win' ? 'achieved' : 'pending') : text('wave', { n: Math.min(3, state.shift + 1) })) + '</strong><small>' + (storageAvailable ? text('saved') : text('cannotSave')) + '</small></div>'
      + (E.offer(state)>=0 ? btn('↔ '+text('swap'),'exchange','','','exchange') : '')
      + (g ? btn(text('skip'), 'skip', '', false, 'skip') : '') + btn(escape(label), action, '', g && (!state.shelf[selected] || !E.unlocked(state, selected)), 'primary main-action');
  }
  function render() {
    document.title = t('title');
    const scroll = $('panel').scrollTop;
    activity(); stats(); scene(); tabs();
    $('panel').innerHTML = tab === 'shop' ? shopPanel() : tab === 'album' ? albumPanel() : tab === 'upgrades' ? upgradePanel() : ledgerPanel();
    $('panel').scrollTop = scroll;
    actionbar(); I.apply();
  }
  function goalChoices() {
    return '<p>' + text('chooseGoal') + '</p><div class="goal-options">' + ['shop','album','club'].map(goal => '<button class="goal-option ' + (draftGoal === goal ? 'selected' : '') + '" data-action="goal" data-goal="' + goal + '" aria-pressed="' + (draftGoal === goal) + '"><strong>' + A.seal(['shop','album','club'].indexOf(goal)+1)+text('goal'+goalKey(goal)) + '</strong><span>' + text('target'+goalKey(goal)) + '</span></button>').join('') + '</div>';
  }
  function rules() { return ['how1','how2','how3','how4','how5','how6','planInfo','heartInfo','motifInfo','swapInfo','mixInfo','marathon'].map(i => '<p class="rule">' + text(i) + '</p>').join(''); }
  function showModal(kind, data = null) {
    if ($('modal-wrap').hidden) previousFocus = document.activeElement;
    $('modal-body').scrollTop=0;
    modalKind = kind; modalData = data;
    $('game-shell').inert = true; $('modal-wrap').hidden = false;
    drawModal();
    requestAnimationFrame(() => $('modal-footer').querySelector('button.primary,button')?.focus({preventScroll:true}));
  }
  function drawModal() {
    let title = '', body = '', footer = '';
    $('modal').dataset.kind=modalKind;
    if (modalKind === 'mix') {
      const quote=E.bundle(state,pairArgs());
      if(!quote)return hideModal();
      title=t('mix');
      body=pairPanel(quote);
      footer=btn(text('cancel'),'dismiss')+btn(text('offer'),'bundle','',!quote.probability,'primary');
    } else if (modalKind === 'pause') {
      title=t('pause');
      body='<div class="receipt">'+A.seal(state.daily.plan)+'<div><h3>'+text(goalTitle())+'</h3>'+text(state.long?'day28':'day',{n:state.day})+' · '+text(storageAvailable?'saved':'cannotSave')+'</div></div>';
      footer=btn(text('restart'),'restartAsk')+btn(text('continue'),'dismiss','',false,'primary');
    } else if (modalKind==='club' || modalKind==='exchange') {
      title=t(modalKind==='club'?'club':'swap');
      body=modalKind==='club'?clubPanel():swapPanel();
      footer=btn(text('tabAlbum'),'toAlbum')+btn(text('close'),'dismiss','',false,'primary');
    } else if (modalKind === 'welcome' || modalKind === 'help') {
      title = t(modalKind === 'welcome' ? 'welcome' : 'help');
      body = '<div class="intro"><img class="welcome-banner" src="cover-art-v2.webp" alt=""><div><h3>'+text('title')+'</h3><p>'+text('intro')+'</p></div></div>' + (badSave && modalKind === 'welcome' ? '<p class="save-warning">' + text('badSave') + '</p>' : '') + (!storageAvailable ? '<p class="save-warning">' + text('cannotSave') + '</p>' : '')
        + (modalKind === 'welcome' && !oldSave ? goalChoices() : '<p class="badge">' + text(goalTitle()) + '</p>') + (modalKind==='help'?rules():'<p class="rule">'+text('quick')+'</p>');
      footer = (oldSave || modalKind === 'help' ? btn(text('restart'), 'restartAsk') : '') + btn(text(modalKind === 'help' ? 'close' : oldSave ? 'continue' : 'start'), modalKind === 'help' ? 'dismiss' : 'begin', '', false, 'primary');
    } else if (modalKind === 'restart') {
      title = t('restart'); body = '<p>' + text('restartAsk') + '</p>' + goalChoices();
      footer = btn(text('cancel'), 'dismiss') + btn(text('restart'), 'restartConfirm', '', false, 'primary');
    } else if (modalKind === 'pack') {
      title = t('open');
      body = '<div class="pack-cards">' + dataCards().map((id, index) => '<div>' + A.card(id) + '<h3>' + escape(cardName(id)) + '</h3><p>' + text('rarity' + E.CARDS[id].rarity) + '</p><span class="new-label">' + text(modalData.fresh[index] ? 'fresh' : 'duplicate') + '</span><p>' + text('qty', { n: state.cards[id] }) + '</p></div>').join('') + '</div>';
      footer = btn(text('close'), 'dismiss', '', false, 'primary');
    } else if (modalKind === 'card') {
      const id = modalData, card = E.CARDS[id], owned = state.cards[id] > 0;
      title = cardName(id);
      body = '<div class="card-detail">' + A.card(id, !owned) + '<div><p>' + escape(series(card.set)) + '</p><p>' + text('rarity' + card.rarity) + '</p><p>' + text('qty', { n: state.cards[id] }) + '</p><p>♡ '+text('name'+(id%6))+'</p><p>' + text('ink') + ' ' + state.ink + '</p>' + (!E.unlocked(state, card.set) ? '<p>' + text('locked', { n: E.SETS[card.set].unlock }) + '</p>' : '') + '</div></div>';
      footer = btn(text('close'), 'dismiss') + (owned ? btn(text(state.showcase === id ? 'displayed' : 'show'), 'showcase', 'data-card="' + id + '"', !canManage() || state.showcase === id || state.daily.plan===2, 'primary') : btn(text('craft', { n: E.craftCost(state, id) }), 'craft', 'data-card="' + id + '"', !canManage() || !E.unlocked(state, card.set) || state.ink < E.craftCost(state, id), 'primary'));
      if (!owned && canManage()) body+=btn('☆ '+text(state.wish===id?'unwish':'wish'),'wish','data-card="'+id+'"');
    } else if (modalKind === 'report') {
      const r = modalData;
      title = t('report', { n: r.day });
      body = report(r);
      footer = btn(text('close'), 'dismiss') + (state.phase === 'summary' && r.day === state.day ? btn(text('nextDay'), 'next', '', false, 'primary') : '');
    } else if (modalKind === 'ending') {
      title = t(state.outcome === 'win' ? 'win' : state.outcome === 'bankrupt' ? 'bankrupt' : state.long?'pending':'loss');
      const o = E.objectives(state);
      body = '<div class="receipt">'+A.seal(state.outcome==='win'?3:0)+'<div><h3>'+text(goalTitle())+'</h3>'+text(state.long?'day28':'day',{n:state.day})+'</div></div>'+(state.outcome==='bankrupt'?'<p>'+text('bankruptText')+'</p>':state.long?'':'<p>'+text('marathon')+'</p>'+btn(text('extend'),'extend','','','primary')) + (o.business && o.collection ? '<p class="badge">' + text('both') + '</p>' : '') + goals()+report(state.history.at(-1));
      footer = btn(text('close'), 'dismiss') + btn(text('restart'), 'restartAsk', '', false, 'primary');
    }
    $('modal-title').textContent = title; $('modal-body').innerHTML = body;
    $('modal-footer').innerHTML = '<a href="../../games.html" data-i18n="common.back"></a>' + footer; I.apply($('modal'));
  }
  function dataCards() { return modalData.cards; }
  function hideModal() { $('modal-wrap').hidden = true; $('game-shell').inert = false; modalKind = ''; modalData = null; if (previousFocus?.isConnected) previousFocus.focus(); else $('actionbar').querySelector('.main-action')?.focus(); }
  function execute(action, args = {}) {
    const hearts = state.daily.hearts, ink = state.ink;
    const result = E.act(state, action, args);
    if (!result.ok) { toast(t('err' + result.error)); return; }
    if (['start','serve','bundle','swap','skip','next','extend'].includes(action)) {
      selected = E.currentGuest(state)?.set ?? (['extend','next'].includes(action)?E.trend(state):selected);
      tab='shop'; $('panel').scrollTop=0;
    }
    persist(); render();
    if (['start','serve','bundle','swap','skip'].includes(action)) $('scene').classList.add('arrive');
    if (action === 'open') showModal('pack', result);
    else if (action === 'close') showModal(state.phase === 'ended' ? 'ending' : 'report', result.report);
    else if (action==='next'||action==='extend'||action==='plan'||action==='wish') { hideModal(); if (action==='plan') toast(t(planKeys[state.daily.plan])+' −12'); }
    else if (action === 'start') return;
    else if (action === 'craft') { drawModal(); toast(t('fresh')); }
    else if (action === 'showcase') { hideModal(); toast(t('displayed')); }
    else if (action==='serve'||action==='skip'||action==='swap'||action==='bundle') {
      if (action==='swap'||action==='bundle') hideModal();
      const diff = state.daily.hearts-hearts;
      const note = action==='swap' ? '☆ '+cardName(result.take) : result.sold ? t('soldToast',{n:result.sold,amount:result.amount}) : t('noSale');
      toast(note);
      const stamp = document.createElement('div');
      stamp.className='sale-stamp';
      stamp.textContent=(action==='swap'?'↔ ✓':result.sold?'+'+result.amount:'×')+(diff?'  ♥ +'+diff:'')+(ink<state.ink?'  '+t('ink')+' +2':'');
      $('scene').appendChild(stamp);
      setTimeout(()=>stamp.remove(),1450);
    }
    else if (action === 'buy') toast(t('bought', { n: result.count, amount: result.amount }));
    else if (action === 'fill') toast(t('filled'));
    else if (action !== 'price') toast(t('changed'));
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    if (['club','pause','exchange'].includes(action)) showModal(action);
    else if (action==='mix' && pairOptions().length) pairQuote();
    else if ((action==='mixSet'||action==='mixPrice') && modalKind==='mix') {
      const {set,delta}=button.dataset,scroll=$('modal-body').scrollTop;
      if(action==='mixSet') modalData.pair=Number(set);
      else modalData.prices[set]+=Number(delta);
      drawModal();
      $('modal-body').scrollTop=scroll;
      $('modal-body').querySelector('[data-action="'+action+'"][data-set="'+set+'"]'+(delta?'[data-delta="'+delta+'"]':''))?.focus({preventScroll:true});
    }
    else if (action==='bundle' && modalKind==='mix') execute('bundle',pairArgs());
    else if (action==='toAlbum') {hideModal();tab='album';render();$('panel').scrollTop=0;}
    else if (action==='plan') execute('plan',{plan:Number(button.dataset.plan)});
    else if (action==='swap') execute('swap',{card:Number(button.dataset.card),take:Number(button.dataset.take)});
    else if (action==='resetPrice') execute('price',{set:selected,price:E.SETS[selected].price});
    else if (action === 'select') { selected = Number(button.dataset.set); tab = 'shop'; render(); $('panel').scrollTop = 0; }
    else if (action === 'tab') { tab = button.dataset.tab; render(); $('panel').scrollTop = 0; }
    else if (action === 'filter') { albumSet = Number(button.dataset.set); render(); }
    else if (action === 'help') showModal('help');
    else if (action === 'dismiss') hideModal();
    else if (action === 'begin') {
      // Re-read once at the welcome screen so Continue never rolls another shop back.
      const resume = !!oldSave;
      try { oldSave = E.load(localStore().getItem(KEY)); } catch { storageAvailable = false; }
      if (oldSave) {
        state = oldSave; selected = E.currentGuest(state)?.set ?? E.trend(state);
        if (!resume && draftGoal !== state.goal) { render(); showModal('welcome'); return; }
      } else {
        state = E.create(state.seed, draftGoal); selected = E.trend(state); oldSave = state; persist();
      }
      hideModal(); render(); if (state.phase === 'ended') showModal('ending');
    }
    else if (action === 'goal') { draftGoal = button.dataset.goal; const scroll = $('modal-body').scrollTop; drawModal(); $('modal-body').scrollTop = scroll; $('modal-body').querySelector('.goal-option.selected')?.focus({preventScroll:true}); }
    else if (action === 'restartAsk') { draftGoal = state.goal; showModal('restart'); }
    else if (action === 'restartConfirm') { state = E.create(state.seed, draftGoal); oldSave = state; badSave = false; selected = E.trend(state); tab = 'shop'; albumSet = 0; persist(); hideModal(); render(); }
    else if (action === 'card') showModal('card', Number(button.dataset.card));
    else if (action === 'history') showModal('report', state.history.find(r => r.day === Number(button.dataset.day)));
    else if (action === 'endView') showModal('ending');
    else if (action === 'price') { const delta = Number(button.dataset.delta); execute('price', { set: selected, price: state.prices[selected] + delta }); $('panel').querySelector('[data-action="price"][data-delta="' + delta + '"]')?.focus({ preventScroll: true }); }
    else if (['buy','fill','open','return','serve'].includes(action)) execute(action, { set: selected, count: action === 'buy' ? 6 : 1 });
    else if (action === 'duplicates') execute(action, { mode: button.dataset.mode });
    else if (action === 'upgrade') execute(action, { key: button.dataset.key });
    else if (action === 'craft' || action === 'showcase' || action === 'wish') execute(action, { card: Number(button.dataset.card) });
    else execute(action);
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
    if ($('modal-wrap').hidden) { if(event.key==='Escape') showModal('pause'); return; }
    if (event.key === 'Escape' && modalKind !== 'welcome') { event.preventDefault(); hideModal(); }
    if (event.key === 'Tab') {
      const focusable = [...$('modal').querySelectorAll('button:not([disabled]), a[href]')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('boopland:languagechange', () => { render(); if (!$('modal-wrap').hidden) drawModal(); });
  window.CardShopApp = Object.freeze({ getState: () => JSON.parse(JSON.stringify(state)), saveKey: KEY });
  render(); showModal('welcome');
})();
