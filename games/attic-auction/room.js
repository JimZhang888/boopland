'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const t = (key, vars) => BooplandI18n.t('attic-auction.' + key, vars);
  const names = ['you', 'lin', 'yu'];
  const labels = ['maker', 'wear', 'repair'];
  // Percentages in the square catalogue plates, shared by the pins and the loupe.
  const pinPositions = [
    [[53,34],[54,62],[83,61]], [[48,75],[58,33],[60,54]], [[84,71],[25,50],[50,52]],
    [[26,35],[76,60],[49,43]], [[41,73],[56,47],[85,34]], [[46,28],[79,72],[22,51]],
    [[29,30],[75,75],[54,58]], [[64,67],[39,38],[75,82]], [[47,77],[34,48],[59,20]],
    [[48,79],[30,30],[72,44]], [[72,79],[26,49],[34,87]], [[61,31],[31,52],[13,78]]
  ];
  const svgNS = 'http://www.w3.org/2000/svg';
  const A=Auction;
  const key='boopland:attic-auction:tour-v1';
  const seed=()=>Math.floor(Math.random()*25);
  let session=A.create(0,seed()), records=[], saved=true;
  let tab='notes', modal=null, timer=null;
  const signed=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
  const lot=()=>A.current(session);
  const day=()=>A.days[session.day];
  const art=item=>'art/'+item.id+(A.lots.some(x=>x.id===item.id)?'.webp':'.svg');
  const positions=()=>pinPositions[A.catalogue.findIndex(x=>x.id===lot().id)];
  function load(){
    try {
      const raw=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key);
      if(!raw||raw.length>8000)return;
      const data=JSON.parse(raw);
      const tour=A.restoreTour(data);
      if(!tour)return;
      ({session,records}=tour);
      if(data.tab==='archive')tab=data.tab;
    } catch { /* A malformed transcript cannot override a fresh auction. */ }
  }
  function save(){
    if(session.phase==='summary'){
      const best=records[session.day]&&A.ledger(A.restore(records[session.day]));
      const score=A.ledger(session).score;
      if(!best||score>=best.score)records[session.day]=A.pack(session);
    }
    try{ (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify({version:1,current:A.pack(session),records,tab})); saved=true; }
    catch{ saved=false; }
  }
  load();save();
  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function icon(id) {
    const el = document.createElementNS(svgNS, 'svg');
    el.setAttribute('class','icon');
    el.setAttribute('aria-hidden','true');
    const use = document.createElementNS(svgNS, 'use');
    use.setAttribute('href', '#' + id);
    el.append(use);
    return el;
  }
  function button(text, action, cls, graphic) {
    const b = node('button', cls);
    b.type = 'button';
    b.dataset.action = action;
    if (graphic) b.append(icon(graphic));
    b.append(node('span','',text));
    return b;
  }
  function row(label, value, cls = 'sum-row', numberClass = '') {
    const r = node('div',cls);
    r.append(node('span','',label),node('strong',numberClass,value));
    return r;
  }
  function announce(text) { $('announcement').textContent = text; }
  function tabs(){
    const bar=node('div','tabs');
    for (const [key,graphic] of [['notes','eye'],['archive','bookIcon']]){
      const active=tab===key;
      const b=button(t(key),key,active?'active':'',graphic);
      b.setAttribute('aria-pressed',String(active));
      bar.append(b);
    }
    return bar;
  }
  function notes(item,interactive=false){
    const list=node('ol','notes');
    labels.forEach((label,i)=>{
      const li=node('li');
      const note=interactive?node('button','note'):li;
      if(interactive){
        note.type='button';
        note.dataset.action='pin-'+i;
        note.setAttribute('aria-haspopup','dialog');
        li.append(note);
      } else li.className='note';
      const n=node('span','no',i+1);
      if(item.seals) n.replaceChildren(stamp(item.seals[i]));
      const body=node('span','description');
      body.append(node('b','',t(label)),node('span','note-copy',t(item.id+'_'+i)));
      note.append(n,body,node('strong','delta '+(item.changes[i]<0?'negative':'positive'),i?signed(item.changes[i]):''));
      list.append(li);
    });
    return list;
  }
  function stamp(k){return node('span','stamp s'+k,['▲','●','◆'][k]);}
  function seals(item) {
    const strip=node('div','seals');
    for(const k of item.seals){
      strip.append(stamp(k));
    }
    return strip;
  }
  function comparison(item,truth=false){
    const line=node('div','comparison');
    const msg=node('div');
    msg.append(node('b','',t('rule'+session.day)),node('small','',truth?t(String(item.origin>0))+' '+signed(item.origin):t('true')+' +16 · '+t('false')+' −16'));
    line.append(seals(item),msg);
    return line;
  }
  function archive(item,editable=false){
    const box=node('div','archive');
    box.append(row(t('standard'),item.base,'sale-row'),row(t('matching'),item.base+item.changes[0],'sale-row'),
      row(t('wear')+' / '+t('repair'),signed(item.changes[1])+' / '+signed(item.changes[2]),'sale-row'));
    if(item.seals)box.append(comparison(item,session.phase==='reveal'));
    else box.append(node('p','formula',t('rule0')));
    if(editable){
      box.append(node('p','prompt',t('hint')));
      const choices=node('div','choices');
      for(const value of A.options(session)){
        const checked=session.estimate===value;
        const b=button((checked?'✓ ':'')+value,'guess-'+value,checked?'picked':'');
        b.setAttribute('aria-pressed',String(checked));
        choices.append(b);
      }
      box.append(choices);
    } else box.append(node('p','archive-note',t('archiveHint')));
    return box;
  }
  function buyerText(sale) {
    return sale.buyer === null ? t('unsold') : t('soldTo',{ name:t(names[sale.buyer]), n:sale.price });
  }
  function infoLinks(extras) {
    const links = node('div','link-row');
    for (const [key, action, graphic] of extras) links.append(button(t(key),action,'link',graphic));
    return links;
  }
  function moneyQuote(label, amount) {
    const q = node('div','quote');
    q.append(node('span','',label), node('strong','',amount));
    return q;
  }
  function bidPanel() {
    const box=node('div','bidding');
    const leader=session.leader===null?t('noBid'):t('lead',{name:t(names[session.leader])});
    const quote=moneyQuote(leader,session.leader===null?'—':session.price);
    let status;
    if(!session.active[0])status=t('watching');
    else if(session.turn!==0)status=t('turn',{name:t(names[session.turn])});
    else if(A.nextPrice(session)>session.funds[0])status=t('shortage',{n:A.nextPrice(session)-session.funds[0]});
    else status=t('myTurn');
    box.append(quote,node('p','turn',status));
    for(const actor of [1,2]){
      const r=node('div','bidder'+(!session.active[actor]?' out':session.leader===actor?' high':''));
      const who=node('span','who'), face=node('img','face');
      face.src='art/'+names[actor]+'.svg';face.alt='';
      const [low,high]=A.range(session,actor);
      const range=low===high?low:low+'–'+high;
      const name=node('b','',t(names[actor])+' · '+t(day().favorites[actor-1]));
      who.append(name,node('small','',session.active[actor]?t('limit')+' '+range:t('pass')));
      const money=node('strong','balance');
      money.append(icon('chips'),session.funds[actor]);
      r.append(face,who);
      if(session.leader===actor){
        const paddle=node('span','paddle',session.price);
        paddle.setAttribute('aria-hidden','true');r.append(paddle);
      }
      r.append(money);box.append(r);
    }
    const guess=session.estimate;
    const margin=guess-A.nextPrice(session);
    const quick=guess!==null&&session.active[0]&&session.turn===0&&Math.min(guess,session.funds[0])>=A.nextPrice(session);
    box.append(row(guess===null?t('unknown'):t('estimate')+' '+guess,guess===null||!session.active[0]?'—':t('delta')+' '+signed(margin),'margin',margin<0?'negative':'positive'));
    const links=infoLinks([['backNotes','inspect-more','eye'],['history','history','listIcon']]);
    if(quick)links.append(button(t('proxy'),'proxy','link rapid','gavel'));
    box.append(links);
    return box;
  }
  function revealPanel(){
    const item=lot(), sale=session.sales[session.index];
    const box=node('div','reveal-lines');
    const own=sale.buyer===0,price=own?sale.price:A.winningBid(session,sale);
    const margin=price===null?t('broke'):signed(sale.value-price);
    box.append(node('p','outcome',buyerText(sale)),moneyQuote(t('assessed'),sale.value));
    box.append(row(t('base'),item.base));
    for(const [i,change] of item.changes.entries())box.append(row(t(labels[i]),signed(change),'sum-row',change<0?'negative':'positive'));
    if(item.origin)box.append(row(t('origin')+' · '+t(String(item.origin>0)),signed(item.origin),'sum-row wide'));
    const correct=sale.estimate===sale.value;
    box.append(row(t('estimate'),sale.estimate===null?'—':sale.estimate+(correct?' ✓ +4':' ×'),'sum-row wide',correct?'positive':'negative'),
      row(own?t('profit'):t('ifBid')+(price===null?'':' '+price),margin,'sum-row wide highlight',price!==null&&sale.value>=price?'positive':'negative'),
      infoLinks([['backNotes','inspect-more','eye'],['history','history','listIcon']]));
    return box;
  }
  function summaryPanel(){
    const {value,spent,profit,bonus,correct,score,badges}=A.ledger(session);
    const box=node('div','summary-panel');
    box.append(moneyQuote(t(badges[0]?'win':'fail')+' · '+t('goal')+' '+day().goal,score));
    const marks=node('div','medals');
    ['goal','contract','exact'].forEach((k,i)=>marks.append(node('span',badges[i]?'earned':'',(badges[i]?'✓ ':'○ ')+t(k))));
    box.append(marks,row(t('profit')+' · '+value+' − '+spent,signed(profit)),row(t('contract'),signed(bonus)),
      row(t('exact')+' · '+correct+'/6',signed(correct*4)));
    if(session.day===4)box.append(row(t('bestTotal'),records.reduce((n,r)=>r?n+A.ledger(A.restore(r)).score:n,0)));
    box.append(infoLinks([['tour','tour','bookIcon'],['collection','ledger','listIcon']]));
    return box;
  }
  // The workshop marks use the original 512-unit plate, including in magnification.
  const marks = {
    teapot: '<path d="M294 175l4-5 7 1 5-3 8 2-3 5-14 2z" fill="#f7e6c3" stroke="#ad8958"/>',
    binoculars: [125,143].map(x => `<g transform="translate(${x} 179) rotate(-8)">
      <circle r="7" stroke="#e2bc76" fill="#564335" stroke-width="1.5"/>
      <path d="M-4 3L0-4 4 3M-3 0H3" fill="none" stroke="#ebcd88" stroke-width="1.6"/>
    </g>`).join(''),
    map: `<path d="M92 247l43-3 20 2-2 13-24 2-38-2Z" fill="#f2d094" opacity=".53"/>
      <path d="M239 214l28 3-2 42 2 47-31-3 2-26-2-20Z" fill="#fae2a1" opacity=".38" stroke="#99774b"/>
      <path d="M236 270l10-4 12-7 7-2" stroke="#648989" stroke-width="3" fill="none" opacity=".67"/>`,
    bowl: `<g transform="translate(210 374) rotate(4)" fill="none" stroke="#305582" stroke-width="1.8" stroke-linecap="round">
      <path d="M-7 7l4-12 5 7 5-4-2 10M-4 6l11-1m-12-11 4-3"/>
    </g>`
  };
  function engraving(item) {
    const layer = document.createElementNS(svgNS,'svg');
    layer.setAttribute('viewBox','0 0 512 512');
    layer.setAttribute('aria-hidden','true');
    layer.innerHTML = marks[item.id];
    return layer;
  }
  function photo(item, name = '') {
    const img = node('img');
    img.src = art(item);
    img.alt = name;
    img.draggable = false;
    return img;
  }
  function drawPlate() {
    const item = lot(), summary = session.phase === 'summary';
    $('plate').style.setProperty('--tint',summary ? '#d8dfcf' : item.tint);
    $('plate-label').textContent = t(summary ? 'catalogue' : 'lot');
    $('lot-number').textContent = String(session.index + 1).padStart(2,'0');
    if ($('specimen').getAttribute('src')!==art(item)) $('specimen').src = art(item); $('specimen').alt = t(item.id);
    $('specimen').hidden = summary;
    $('print').querySelector('.shadow').hidden = summary;
    $('print').querySelector('.ledger-art')?.remove();
    if (summary) {
      const gallery = node('div','ledger-art');
      session.sales.forEach(sale => {
        const img = photo(session.items[sale.index], t(session.items[sale.index].id) + ' · ' + buyerText(sale));
        if (sale.buyer !== 0) img.className = 'not-owned';
        gallery.append(img);
      });
      $('print').append(gallery);
    }
    const pins = !summary && marks[item.id] ? [engraving(item)] : [];
    if (session.phase === 'inspect') positions().forEach(([x,y],i) => {
      const b = button(String(i + 1),'pin-' + i,'pin');
      b.setAttribute('aria-label',t(labels[i]) + ' · ' + t(item.id+'_'+i));
      b.style.left = x + '%'; b.style.top = y + '%'; pins.push(b);
    });
    $('pins').replaceChildren(...pins);
    const isSold = session.phase === 'reveal' && session.leader !== null;
    $('ticket').hidden = summary || (session.phase === 'reveal' && !isSold);
    $('ticket-label').textContent = t(isSold ? 'sale' : 'opening');
    $('ticket-value').textContent = isSold ? session.price : item.opening;
    $('ticket').classList.toggle('hammered',isSold);
    $('sequence').setAttribute('aria-label',t('catalogue'));
    $('sequence').replaceChildren(...session.items.map((entry,i) => {
      const tile = node('span','tile' + (i < session.sales.length ? ' sold' : '') + (i === session.index && !summary ? ' current' : ''));
      const label = (i+1) + ' · ' + t(entry.id);
      if(Auction.contract(session).goals.includes(i) && !session.contract) tile.classList.add('target');
      tile.append(photo(entry,label)); tile.title = label;
      if (i === session.index && !summary) tile.setAttribute('aria-current','step');
      return tile;
    }));
  }
  function contractText(choice){
    const c=A.contract(session,choice);
    return (choice?t('trio'):c.goals.map((v,i)=>(c.done[i]?'✓':'')+'#'+(v+1)).join(' + '))+'  ·  +'+c.bonus;
  }
  function render(){
    const focus=document.activeElement?.dataset.action;
    const stage=session.phase,summary=stage==='summary';
    document.querySelector('.shell').dataset.stage=stage;
    drawPlate();
    $('date').textContent=t('day',{n:session.day+1})+'  ·  '+t('d'+session.day)+'  ›';
    const c=A.contract(session);
    $('request').replaceChildren(icon('tag'),node('b','',t('contract')),node('span','',contractText(session.contract)),node('strong','',c.complete?'✓':c.done.filter(Boolean).length+'/'+c.done.length),icon('right'));
    $('phase').textContent=t(stage);
    $('type').textContent=summary?t('day',{n:session.day+1})+' / 5':t(lot().type)+'  ·  '+t('goal')+' '+day().goal;
    $('lot-title').textContent=t(summary?'ledger':lot().id);
    $('plate-title').textContent=$('lot-title').textContent;
    const content=$('detail'), actions=$('actions');
    actions.replaceChildren();
    $('balance').textContent=session.funds[0];
    $('score-now').textContent=t('score')+' '+A.ledger(session).score+' / '+day().goal;
    $('save-error').hidden=saved;
    $('save-error').textContent=t('offline');
    if(stage==='inspect'){
      content.replaceChildren(tabs(),tab==='notes'?notes(lot(),true):archive(lot(),true));
      if(tab==='notes'){
        const slip=button(session.estimate===null?t('hint'):t('estimate')+' '+session.estimate,'archive','ref-slip','bookIcon');
        slip.append(node('strong','',t('calculate')),icon('right'));
        content.append(slip);
      }
      actions.append(button(t('start'),'start','primary','gavel'));
    } else if(stage==='bid'){
      content.replaceChildren(bidPanel());
      if(session.active[0]){
        const pass=button(t('pass'),'pass','secondary');
        const raise=button(t('raise',{n:A.nextPrice(session)}),'raise','primary','gavel');
        pass.disabled=session.turn!==0;
        raise.disabled=pass.disabled||session.funds[0]<A.nextPrice(session);
        actions.append(pass,raise);
        if(!session.events.some(e=>e.jump)){
          const jump=button('↑↑ '+(A.nextPrice(session)+A.step),'jump','secondary jump');
          jump.disabled=!A.canJump(session);
          jump.title=t('jumpTip');
          jump.setAttribute('aria-label',jump.title+' · '+(A.nextPrice(session)+A.step));
          actions.append(jump);
        }
      } else actions.append(button(t('skip'),'skip','primary','right'));
    } else if(stage==='reveal'){
      content.replaceChildren(revealPanel());
      actions.append(button(t(session.index===5?'finish':'next'),'next','primary','right'));
    } else {
      content.replaceChildren(summaryPanel());
      actions.append(button(t('retry'),'retry','secondary'),button(t(session.day===4?'newTour':'continue'),'again','primary','right'));
    }
    if(focus&&!modal)document.querySelector('[data-action="'+focus+'"]:enabled')?.focus({preventScroll:true});
  }
  function ledger(state=session){
    const box=node('div');
    for(const [i,item] of state.items.entries()){
      const sale=state.sales[i],name=node('div'),line=node('div','log-row');
      const label=sale?buyerText(sale):t(i===state.index?'current':'waiting')+' · '+t('opening')+' '+item.opening;
      name.append(node('b','',(i+1)+' · '+t(item.id)),node('small','',label));
      if(sale){
        const bid=A.winningBid(state,sale);
        name.append(node('small','',t('assessed')+' '+sale.value+' · '+t('estimate')+' '+(sale.estimate??'—')+(sale.estimate===sale.value?' ✓':'') ),
          node('small','',t('ifBid')+' '+(bid===null?t('broke'):bid+' ('+signed(sale.value-bid)+')')));
      }
      line.append(photo(item),name,node('strong','',sale?.buyer===0?signed(sale.value-sale.price):'—'));
      box.append(line);
    }
    const info=A.ledger(state);
    box.append(row(t('profit'),signed(info.profit)),row(t('score')+' / '+t('goal'),info.score+' / '+A.days[state.day].goal));
    return box;
  }
  function drawDialog(){
    if(!modal)return;
    const body=$('dialog-body');
    body.replaceChildren();
    if(!modal.startsWith('review-')&&!modal.startsWith('pin-'))$('dialog-title').textContent=t(modal);
    if(modal==='help'){
      ['guide1','guide5','guide2','jumpTip','guide3','guide4','guide6'].forEach(k=>body.append(node('p','',t(k))));
    } else if(modal==='ledger'){
      body.append(ledger());
    } else if(modal==='proxy'){
      const n=Math.min(session.estimate,session.funds[0]);
      body.append(node('p','',t('proxyHint',{n})),button(t('proxy')+' ≤ '+n,'auto','primary','gavel'));
    } else if(modal==='pause'||modal==='reset'){
      body.append(node('p','',t('day',{n:session.day+1})+' · '+t('d'+session.day)+' · '+t('progress',{n:session.index+1})),
        node('p','',t('retryHint')),button(t('resume'),'resume','primary'),button(t('retry'),modal==='pause'?'reset':'retry','secondary'));
    } else if(modal==='contract'){
      const editable=session.phase==='inspect'&&session.index===0;
      for(const choice of [0,1]){
        const picked=session.contract===choice;
        const b=button((picked?'✓ ':'')+(choice?'':t('pair')+' · ')+contractText(choice),'choose-'+choice,'contract-card'+(picked?' picked':''));
        if(!choice){
          const pair=node('div','pair');
          day().pair.forEach((v,i)=>{
            const item=session.items[v];
            pair.append(photo(item),node('small','',(A.contract(session,choice).done[i]?'✓ ':'')+t(item.id)));
          });
          b.append(pair);
        }
        b.disabled=!editable;
        body.append(b);
      }
      body.append(node('p','',t('lock')),node('p','',t('guide6')));
    } else if(modal==='tour'){
      for(const [i,d] of A.days.entries()){
        const record=records[i]&&A.ledger(A.restore(records[i]));
        const label=t('day',{n:i+1})+' · '+t('d'+i);
        const line=node(record?'button':'div','log-row'+(i===session.day?' selected':''));
        if(record)line.dataset.action='review-'+i;
        const title=node('div');
        title.append(node('b','',label),node('small','',t('goal')+' '+d.goal+' · '+t('best')+' '+(record?.score??'—')));
        line.append(title,node('strong','',record?record.badges.map(x=>x?'●':'○').join(' ')+'  ›':'—'));
        body.append(line);
      }
      body.append(node('p','',t('guide6')));
    } else if(modal.startsWith('review-')){
      const d=Number(modal.slice(-1)),state=A.restore(records[d]);
      $('dialog-title').textContent=t('day',{n:d+1})+' · '+t('best');
      body.append(button(t('tour'),'tour','link','arrow'),ledger(state));
    } else if(modal==='history'){
      const sale=session.sales[session.index];
      if(sale){
        const bid=A.winningBid(session,sale);
        body.append(row(t('ifBid'),bid??t('broke')));
        for(const actor of [1,2])body.append(row(t(names[actor])+' · '+t('limit'),sale.caps[actor]));
      }
      if(!session.events.length)body.append(node('p','',t('noHistory')));
      for(const event of session.events)body.append(row(t(names[event.actor]),event.price===null?t('pass'):event.price,'history-row'));
    } else if(modal==='inspect-more'){
      $('dialog-title').textContent=t(lot().id);
      body.append(notes(lot()),node('h3','',t('archive')),archive(lot()));
    } else {
      const i = Number(modal.slice(4));
      $('dialog-title').textContent = t(labels[i]);
      const frame = node('div','detail-photo');
      frame.style.backgroundColor = lot().tint;
      const img = photo(lot());
      const [x,y] = positions()[i];
      img.style.setProperty('--x',-x + '%'); img.style.setProperty('--y',-y + '%');
      if (lot().id === 'book' && i === 0) {
        img.src = 'art/book-signature.svg';
        img.className = 'flyleaf';
      }
      frame.append(img);
      if (marks[lot().id]) {
        const layer = engraving(lot());
        layer.style.setProperty('--x',-x + '%');
        layer.style.setProperty('--y',-y + '%');
        frame.append(layer);
      }
      if(lot().seals) frame.append(stamp(lot().seals[i]));
      body.append(frame,node('p','',t(lot().id + '_' + i) + (i?'  '+signed(lot().changes[i]):'')));
    }
  }
  function openDialog(key) {
    clearTimeout(timer);
    modal = key;
    drawDialog();
    $('dialog').showModal();
    $('dialog').scrollTop = 0;
  }
  function closeDialog() {
    modal = null;
    $('dialog').close();
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (modal || document.hidden || session.phase !== 'bid' || session.turn === 0) return;
    timer = setTimeout(() => {
      if (document.hidden || modal) return;
      Auction.computer(session);
      afterAction();
    }, 325);
  }
  function afterAction() {
    save(); render();
    if (session.phase === 'reveal') announce(buyerText(session.sales[session.index]) + ' · ' + t('assessed') + ' ' + Auction.valueOf(lot()));
    else if (session.phase === 'bid') {
      const last = session.events.at(-1);
      if (last) announce(t(names[last.actor]) + ' · ' + (last.price ?? t('pass')));
    }
    schedule();
  }
  $('help').onclick=()=>openDialog('help');
  $('pause').onclick=()=>openDialog('pause');
  $('ledger').onclick=()=>openDialog('ledger');
  $('close').onclick=closeDialog;
  $('dialog').addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
  $('dialog').addEventListener('click',event=>{
    if(event.target===$('dialog')){
      const r=$('dialog').getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog();
      return;
    }
    const action=event.target.closest('[data-action]')?.dataset.action;
    if(!action)return;
    if(action.startsWith('review-')||action==='tour'){
      modal=action;drawDialog();$('dialog').scrollTop=0;$('close').focus();return;
    }
    if(action==='reset'){modal='reset';drawDialog();$('close').focus();return;}
    if(action==='auto'&&modal==='proxy'){
      const cap=Math.min(session.estimate,session.funds[0]);
      while(session.phase==='bid'){
        if(session.turn)A.computer(session);
        else if(A.nextPrice(session)>cap||!A.act(session,0,'raise'))break;
      }
    }
    if(action==='retry')restart();
    if(action.startsWith('choose-')&&session.phase==='inspect'&&session.index===0)session.contract=Number(action.slice(-1));
    closeDialog();afterAction();
  });
  function restart(){
    session=A.create(session.day,session.code);tab='notes';
  }
  document.querySelector('.shell').addEventListener('click',event=>{
    const b=event.target.closest('button[data-action]');
    if(!b||b.disabled||modal)return;
    const action=b.dataset.action;
    if(['notes','archive'].includes(action)){
      tab=action;save();render();return;
    }
    if(action.startsWith('pin-')||['inspect-more','history','contract','tour','ledger','proxy'].includes(action)){
      openDialog(action);return;
    }
    if(action.startsWith('guess-')&&session.phase==='inspect'){
      session.estimate=Number(action.slice(6));announce(t('estimate')+' '+session.estimate);
    }
    if(action==='start')A.start(session);
    if(action==='pass'||action==='raise'||action==='jump')A.act(session,0,action);
    if(action==='skip'&&!session.active[0])while(A.computer(session)){ /* legal turns only */ }
    if(action==='next'){A.next(session);tab='notes';}
    if(session.phase==='summary'&&action==='retry')restart();
    if(session.phase==='summary'&&action==='again'){
      const next=(session.day+1)%5;
      if(!next)records=[];
      session=A.create(next,seed());tab='notes';
    }
    $('detail').scrollTop=0;
    afterAction();
  });
  window.addEventListener('boopland:languagechange',()=>{render();drawDialog();});
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  window.addEventListener('pageshow',schedule);
  render();schedule();
})();
