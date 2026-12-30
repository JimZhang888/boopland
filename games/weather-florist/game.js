(() => {
  'use strict';
  if (!window.Florist || !window.BooplandI18n) return;
  const F = Florist;
  const $ = id => document.getElementById(id);
  const t = (key, data) => BooplandI18n.t('weather-florist.' + key, data);
  const money = value => '¥' + value;
  const shapes = {
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    cloud:'<path d="M5 18a4 4 0 0 1 0-8 6 6 0 0 1 11.7-2.5A5.4 5.4 0 1 1 18 18Z"/>',
    rain:'<path d="M5 14a3.8 3.8 0 0 1 0-7 5 5 0 0 1 9.6-1.5A4.6 4.6 0 1 1 17 14ZM7 17l-2 4m8-4-2 4m8-4-2 4"/>',
    cash:'<path d="M3 7V5l13-2v4m-13 0h17v14H3Zm18 4h-7v6h7Z"/><circle cx="16.8" cy="14" r=".7"/>',
    booked:'<path d="M5 3h14v18l-3-2-3 2-3-2-5 2Zm3 5h8m-8 4h6"/>',
    walk:'<path d="m4 9 2-6h12l2 6M4 9q0 4 4 2 2 3 4 0 2 3 4 0 4 2 4-2ZM6 13v8h12v-8m-8 8v-6h4v6"/>',
    stock:'<path d="m3 7 9-4 9 4-9 4Zm0 0v10l9 4 9-4V7m-9 4v10"/>',
    wilt:'<path d="M4 21q11-2 12-13m-2 4q-8 0-8-7 7 0 8 7Zm1-2q0-7 6-7 1 6-6 7Z"/>',
    pencil:'<path d="M4 20l2-6L16 4l4 4L10 18Zm10-14 4 4M5 18l2 1"/>',
    receipt:'<path d="M5 2h14v20l-3-2-3 2-3-2-5 2Zm3 5h8m-8 4h8m-8 4h5"/>'
  };
  function node(tag, className, content) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (content !== undefined) e.textContent = content;
    return e;
  }
  function icon(key) {
    const e = node('span','icon');
    e.setAttribute('aria-hidden','true');
    e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' + shapes[key] + '</svg>';
    return e;
  }
  function botanical(i) {
    const e = node('span','botanical');
    e.style.backgroundImage = 'url("' + ['tulip','daisy','rose','iris','carnation'][i] + '.webp")';
    e.setAttribute('aria-hidden','true');
    return e;
  }
  function button(label, action, key, cls) {
    const b = node('button', cls, label);
    b.type = 'button';
    b.dataset.key = key;
    b.addEventListener('click', action);
    return b;
  }
  const stockButton = () => {
    const b = button(t('stock'), () => showDialog('stock'), 'stock', 'plain');
    if(F.canBarter(state)){
      b.textContent=t('stock')+' ⇄ '+t('barter');
      b.title=t('tradeTip');
    }else b.prepend(icon('stock'));
    return b;
  };

  const key = 'boopland-weather-florist';
  const outcomes=['corner','love','gold'];
  const album=new Set();
  const sources = ['booked','walk'];
  const flower = i=>t(F.flowers[i]);
  let state = F.start(), cart = F.empty(), ticket = null, accent = null, plan = [];
  let dialogMode = '', noticeTimer, blocked = false, recovery = '';
  const today = ()=>F.today(state);
  const paid = ()=>state.orders.filter(o=>o.paid).length;
  const sumBy = k=>F.sum(state.ledger.map(d=>d[k]));
  const active = ()=>state.orders.find(o=>o.id===ticket);
  const signed = v=>(v>=0?'+':'−')+money(Math.abs(v));
  function notify(text) {
    clearTimeout(noticeTimer);
    $('notice').hidden = !text;
    $('notice').textContent = text;
    if (text) noticeTimer = setTimeout(()=>notify(''),2100);
  }
  function resetDraft() {
    cart=F.empty(); plan=[]; ticket=accent=null;
  }
  function drawAlbum(body) {
    const grid=node('div','album');
    for (const [i,end] of outcomes.entries()) {
      const seen=album.has(end);
      const stamp=node('div','stamp'+(seen?' earned':''));
      stamp.append(botanical([0,2,1][i]),node('b','',(seen?'✓ ':'')+t(end)));
      grid.append(stamp);
    }
    body.append(grid);
  }
  function save() {
    if (state.phase==='week') {
      const end=F.ending(state);
      if (end) album.add(end);
    }
    try {
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify({version:2,album:[...album],journal:state.journal,cart,plan,ticket,accent}));
      blocked=false;
    } catch { blocked=true; }
  }
  function load() {
    let raw;
    try { raw=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key); } catch { blocked=true; }
    if (!raw) return;
    try {
      if (raw.length>45000) throw Error('size');
      const data=JSON.parse(raw);
      if (data.version===2) {
        if (Array.isArray(data.album)) for (const end of data.album) if (outcomes.includes(end)) album.add(end);
        state=F.replay(data.journal);
        const draft=F.restoreDraft(state,data);
        ({cart,plan,ticket,accent}=draft);
        if (draft.repaired) recovery='draftRecovered';
        if (state.phase==='sell' && ticket===null) choose(state.orders.find(o=>!o.paid)||state.orders[0]);
      } else {
        state=F.migrate(data.state||data);
        if (state.phase==='sell') choose(state.orders.find(o=>!o.paid)||state.orders[0]);
      }
    } catch {
      state=F.start(); resetDraft(); recovery='recovered';
    }
  }
  function names(counts) {
    return counts.map((n,i)=>n?flower(i)+' ×'+n:'').filter(Boolean).join(' · ')||'—';
  }
  function dateName(day=state.day) {
    return new Intl.DateTimeFormat(BooplandI18n.language,{weekday:'short',timeZone:'UTC'})
      .format(new Date(Date.UTC(2024,0,1+day)));
  }
  function errorText(err) {
    return err==='maxKinds' ? t('limit',{n:F.limit(state)}) : t(err);
  }
  function goalText(r) {
    return signed(r.profit)+'/'+r.target+'  ·  '+
      ({served:'✓ ',hearts:'♥ ',lostCost:'↘ ¥'}[r.key])+r[r.key]+(r.key==='lostCost'?' ≤ ':'/')+r.quota;
  }
  function drawHeader() {
    const r=F.result(state), d=today();
    const goal=button('',()=>showDialog('goals'),'goals','goal');
    goal.append(node('strong','',t(F.seasons[state.season])+' '+(state.day+1)+'/7'),
      node('span','',goalText(r)),node('b','','›'));
    goal.title=t('goals');
    $('day').replaceChildren(goal);
    $('marks').replaceChildren(...F.week.map((_,i)=>node('i',i<=state.day?'filled':'')));
    const street=document.querySelector('.street');
    street.dataset.sky=d.sky;
    street.dataset.season=F.seasons[state.season];
    $('sky').replaceChildren(node('small','',dateName()),icon(d.sky),node('span','weather',t(d.sky)));
    $('sky').title=t(d.sky)+(d.festival?' · '+t('festival'):'');
    if (d.festival) $('sky').append(node('span','fair',t('festival')));
    $('rain').hidden=d.sky!=='rain';
    $('cash').textContent=money(state.cash);
    $('paperTitle').textContent=t(state.phase);
    $('paper').dataset.phase=state.phase;
    $('rack').replaceChildren(...state.tools.map(tool=>toolArt(tool)));
    $('pause').classList.toggle('offline',blocked);
  }
  function toolArt(tool) {
    const art=node('span','sketch');
    art.setAttribute('role','img');
    art.setAttribute('aria-label',t(tool));
    art.title=t(tool);
    art.style.backgroundPosition=F.tools.indexOf(tool)*100/3+'% center';
    return art;
  }
  function bundle(core) {
    const group=node('span','mini');
    core.forEach((n,i)=>{
      for (let j=0;j<n;j++) group.append(botanical(i));
    });
    group.setAttribute('aria-label',names(core));
    group.title=names(core);
    return group;
  }
  function addBundle(src,preferred) {
    const change=F.addPlan(state,cart,plan,src,preferred);
    if (change.error) return notify(errorText(change.error));
    plan=change.plan; cart=change.cart;
    update();
    pulse($('cash'));
    pulse(document.querySelector('[data-key="'+src+(preferred?'Like':'Base')+'"]'));
  }
  function forecastCard(source) {
    const d=today(), buying=state.phase==='buy', booked=source==='booked';
    const pick=F.design(state,source);
    const orders=state.orders.filter(o=>o.source===source);
    const pending=orders.filter(o=>!o.paid);
    const count=booked?d.booked[1]:state.tools.includes('phone')?d.arrivals:d.range.join('–');
    const card=buying?node('article','ticket'):button('',()=>{
      choose(pending[0]); update();
    },source,'ticket');
    card.classList.add(booked?'reserved':'visitors');
    if (!buying) {
      card.disabled=!pending.length;
      card.setAttribute('aria-pressed',String(active()?.source===source));
    }
    const label=t(buying&&!booked?'forecast':source);
    const head=node('div','tickethead');
    head.append(icon(source),node('span','',label),
      node('b','count',buying?'× '+count:pending.length?'× '+pending.length:orders.length?'✓':'—'));
    const mid=node('div','ticketmid');
    mid.append(node('strong','',t(pick.recipe)),bundle(pick.core));
    card.append(head,mid);
    if (buying) {
      for (const preferred of [false,true]) {
        const {accent:i,price,stems}=F.design(state,source,preferred?pick.like:pick.base);
        const cnt=plan.filter(([s,k])=>s===source && k===i).length;
        const line=button('',()=>addBundle(source,preferred),source+(preferred?'Like':'Base'),
          'choice'+(preferred?' heart':'')+(cnt?' chosen':''));
        const hint=label+' · '+names(stems)+' · '+money(price)+' · '+t('addBunch');
        line.title=hint;
        line.setAttribute('aria-label',hint);
        line.append(node('i','',preferred?'♥':'◆'),botanical(i),node('span','',flower(i)),
          node('b','',money(price)),node('em','',cnt?'×'+cnt:'＋'));
        card.append(line);
      }
    } else {
      card.append(node('div','ingredients',names(pick.stems)+' · '+money(pick.price)),
        node('b','heart','♥ '+flower(pick.like)+' · '+money(F.design(state,source,pick.like).price)));
    }
    return card;
  }
  function smallCard(label,value,detail,img) {
    const e=node('article','ticket summarycard');
    const h=node('div','tickethead');
    h.append(icon(img),node('span','',t(label)));
    e.append(h,node('strong','',value),node('div','ingredients',detail));
    return e;
  }
  function drawLeft() {
    if (['buy','sell'].includes(state.phase)) {
      $('tickets').replaceChildren(...sources.map(forecastCard));
      return;
    }
    const last=state.ledger[state.day];
    const wilt=state.phase==='week'?F.flowers.map((_,i)=>F.sum(state.ledger.map(r=>r.wilt[i]))):last.wilt;
    $('tickets').replaceChildren(
      smallCard('carry',t('stems',{n:F.sum(last.carry)}),names(last.carry),'stock'),
      smallCard('wilt',t('stems',{n:F.sum(wilt)}),names(wilt),'wilt')
    );
  }
  function change(i,delta) {
    const next=cart.slice(); next[i]+=delta;
    const q=F.quote(state,next);
    if (q.error) return notify(errorText(q.error));
    cart=next;
    if (delta<0) plan=[];
    update(); pulse(document.querySelectorAll('.dial b')[i]);
  }
  function pulse(el) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el?.animate([{transform:'scale(.94)'},{transform:'scale(1.045)'},{transform:'none'}],{duration:240});
  }
  function billLine(key,value) {
    const e=node('div','actionTotal');
    e.append(node('span','',t(key)),node('strong','',value));
    return e;
  }
  function mainButton(key,action) {
    const b=button(t(key),action,key,'primary');
    b.append(node('span','arrow','→'));
    return b;
  }
  function choose(order) {
    ticket=order.id;
    const src=order.source, pick=F.design(state,src);
    const options=[plan.find(p=>p[0]===src)?.[1],pick.like,pick.base,0,1,2,3,4];
    accent=order.accent??options.find(i=>i!=null&&F.canMake(state,F.design(state,src,i)))??pick.base;
  }
  function openShop() {
    if (F.open(state,cart)) return;
    choose(state.orders[0]);
    cart=F.empty();
    update(); pulse(document.querySelector('.florist'));
  }
  function drawBuy() {
    const stock=F.countStock(state);
    const header=node('div','workhead');
    header.append(node('span','',t('quick')+' · '+cart.filter(Boolean).length+'/'+F.limit(state)),stockButton());
    $('work').append(header);
    const list=node('div','flowers');
    F.flowers.forEach((kind,i)=>{
      const row=node('div','flowerrow'+(cart[i]?' picked':''));
      const words=node('div','flowername');
      const due=state.stock.some(l=>l.kind===i && l.expires===state.day);
      words.append(node('strong','',t(kind)),node('small',due?'lacking':'',
        t('life',{n:F.duration(state,i)})+' · '+t('onHand',{n:stock[i]})+(due?' !':'')));
      const dial=node('div','dial');
      const minus=button('−',()=>change(i,-1),'minus'+i,'step');
      minus.disabled=cart[i]===0;
      const plus=button('+',()=>change(i,1),'plus'+i,'step');
      for (const [b,key] of [[minus,'remove'],[plus,'add']]) b.setAttribute('aria-label',t(key,{flower:t(kind)}));
      dial.append(minus,node('b','',cart[i]),plus);
      row.append(botanical(i),words,node('span','price',money(today().prices[i])),dial);
      list.append(row);
    });
    $('work').append(list);
    const clear=button('↺',()=>{resetDraft();update()},'clear','clear');
    clear.title=t('clear');
    clear.setAttribute('aria-label',t('clear'));
    clear.disabled=!plan.length&&!F.sum(cart);
    $('actions').append(billLine('spent',money(F.quote(state,cart).cost)),clear,mainButton('open',openShop));
  }
  function posy(stems) {
    const e=node('div','posy');
    const kinds=stems.flatMap((n,i)=>Array(n).fill(i));
    kinds.forEach((i,j)=>{
      const petal=botanical(i);
      petal.style.setProperty('--turn',(j-(kinds.length-1)/2)*19+'deg');
      petal.style.setProperty('--lift',Math.abs(j-(kinds.length-1)/2)*10+'%');
      e.append(petal);
    });
    e.setAttribute('aria-hidden','true');
    return e;
  }
  function finishDay() {
    $('dialog').close();
    if (F.close(state)) { resetDraft(); update(); }
  }
  const feasible=o=>F.flowers.some((_,i)=>F.canMake(state,F.design(state,o.source,i)));
  function sale(o) {
    const err=F.serve(state,o.id,accent);
    if (err) return notify(t(err));
    const index=plan.findIndex(p=>p[0]===o.source && p[1]===accent);
    if (index!==-1) plan.splice(index,1);
    const next=state.orders.find(order=>!order.paid&&feasible(order))||state.orders.find(order=>!order.paid);
    if (next) choose(next);
    update();
    notify((o.favorite?'♥ ':'')+t('received')+'  +'+money(o.price));
    pulse($('cash'));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const art=document.querySelector('.florist');
      art.animate([{transform:'none'},{transform:'rotate(-4deg) translateY(-3%)',offset:.4},{transform:'none'}],{duration:550});
      const sprig=posy(F.design(state,o.source,o.accent).stems);
      sprig.classList.add('flight');
      document.querySelector('.picture').append(sprig);
      sprig.animate([{opacity:0,transform:'translate(45%,20%) rotate(12deg)'},{opacity:1,offset:.2},
        {opacity:0,transform:'translate(-65%,-35%) rotate(-16deg)'}],{duration:950}).onfinish=()=>sprig.remove();
    }
  }
  function drawSell() {
    const o=active(), pick=F.design(state,o.source,accent);
    const header=node('div','workhead');
    header.append(node('span','',t('delivered')+'  '+paid()+' / '+state.orders.length),stockButton());
    $('work').append(header);
    const receipt=node('div','receipt');
    const lead=node('div','receiptlead'), title=node('div');
    title.append(node('small','',t(o.source)+'   № '+o.id),node('h3','',t(o.recipe)),
      node('strong',pick.favorite?'heart':'',(pick.favorite?'♥ ':'')+money(pick.price)));
    lead.append(posy(pick.stems),title);
    receipt.append(lead);
    const have=F.countStock(state);
    pick.stems.forEach((n,i)=>{
      if (!n) return;
      const row=node('div','needrow'+(!o.paid&&n>have[i]?' lacking':''));
      row.append(node('strong','',flower(i)),node('span','',t('need',{n})),node('small','',t('onHand',{n:have[i]})));
      receipt.append(row);
    });
    if (!o.paid) {
      const palette=node('div','palette');
      F.flowers.forEach((_,i)=>{
        const alt=F.design(state,o.source,i);
        const b=button('',()=>{accent=i; update(); pulse(document.querySelector('.posy'))},'accent'+i,'swatch');
        b.classList.toggle('missing',!F.canMake(state,alt));
        b.setAttribute('aria-pressed',String(accent===i));
        b.setAttribute('aria-label',flower(i)+' · '+money(alt.price));
        b.title=flower(i);
        b.append(botanical(i),node('b',alt.favorite?'heart':'',(alt.favorite?'♥':i===alt.base?'◆':'')+money(alt.price)));
        palette.append(b);
      });
      receipt.append(palette);
    }
    const feedback=o.paid?t('fullfilled'):!F.canMake(state,pick)?
      t(feasible(o)?'swap':'shortStock'):t('choose')+' · '+flower(accent);
    receipt.append(node('div','feedback',feedback));
    $('work').append(receipt);
    if (o.paid) {
      $('actions').append(billLine('sales',money(state.sales)),mainButton('endDay',finishDay));
    } else {
      const close=()=>state.orders.some(x=>!x.paid&&feasible(x))?showDialog('early'):finishDay();
      const b=mainButton('serve',()=>sale(o));
      b.disabled=!F.canMake(state,pick);
      $('actions').append(button(t('endDay'),close,'endDay','secondary'),b);
    }
  }
  function ledgerRow(key,value,cls='') {
    const row=node('div','ledgerrow '+cls);
    row.append(node('span','',t(key)),node('strong','',value));
    return row;
  }
  function drawLedger() {
    const weekly=state.phase==='week', last=state.ledger[state.day], result=F.result(state);
    const book=node('div','ledger');
    const val=k=>weekly?sumBy(k):last[k];
    const ending=F.ending(state);
    if (weekly) {
      const line=button('',()=>showDialog('goals'),'report','outcome '+(result.passed?'won':'lost'));
      line.append(node('strong','',(result.star?'★ ':result.passed?'✓ ':'↺ ')+t(ending||(result.passed?'pass':'fail'))+' ›'),
        node('span','',goalText(result)));
      book.append(line);
    }
    book.append(ledgerRow('opening',money(weekly?state.ledger[0].opening:last.opening)),
      ledgerRow('spent','−'+money(val('spent'))),
      ledgerRow('sales','+'+money(val('sales'))),
      ledgerRow('closing',money(state.cash),'subtotal'),
      ledgerRow('delivered',val('served')+' / '+val('requested')+'  ·  ♥ '+val('hearts')),
      ledgerRow('lossCost',money(val('lostCost'))));
    if (weekly) {
      const trend=node('div','trend');
      trend.append(node('small','',t('trend')));
      const chart=node('div','chart');
      const top=Math.max(1,...state.ledger.map(r=>r.closing));
      state.ledger.forEach(r=>{
        const col=node('div','bar',r.closing);
        col.style.setProperty('--height',Math.max(2,r.closing/top*100)+'%');
        chart.append(col);
      });
      trend.append(chart); book.append(trend);
    }
    $('work').append(book);
    if (weekly) {
      const action=ending?'year':result.passed?'expand':'retry';
      $('actions').append(billLine('profit',signed(result.profit)),
        mainButton(action,()=>action==='retry'?restart('retry'):showDialog(action)));
    } else {
      $('actions').append(stockButton(),mainButton(state.day===6?'finish':'nextDay',()=>{
        if (F.next(state)) update();
      }));
    }
  }
  function restart(mode) {
    $('dialog').close();
    state=mode==='fresh'?F.start():F.rewind(state,mode==='retry');
    resetDraft(); update();
  }
  let offer=null,request=null;
  function exchange(body,counts){
    const set=(giving,i)=>{
      if(giving){offer=i;if(request===i)request=null;}
      else request=i;
      drawDialog();
      body.querySelector('[data-key="'+(giving?'give':'take')+i+'"]')?.focus({preventScroll:true});
    };
    const form=node('div','barter');
    form.append(node('h3','',t('barter')+' · 2 ⇄ 1'),node('p','',t('tradeTip')));
    for(const giving of [true,false]){
      const row=node('div','exchange');
      row.append(node('b','',giving?'−2':'+1'));
      counts.forEach((n,i)=>{
        const b=button('',()=>set(giving,i),(giving?'give':'take')+i,'stem');
        b.append(botanical(i),node('small','',n));
        b.disabled=giving?n<2:i===offer;
        b.setAttribute('aria-pressed',String((giving?offer:request)===i));
        b.title=flower(i);
        b.setAttribute('aria-label',(giving?'−2':'+1')+' '+flower(i)+' · '+t('onHand',{n}));
        row.append(b);
      });
      form.append(row);
    }
    const swap=button((offer===null?'?':flower(offer))+' ×2 → '+(request===null?'?':flower(request)),
      ()=>{if(F.barter(state,offer,request)){$('dialog').close();update();}},'barter','primary');
    swap.disabled=offer===null||request===null||offer===request;
    form.append(swap);
    body.append(form);
  }
  function drawDialog() {
    $('dialogTitle').textContent=t(dialogMode);
    const body=$('dialogBody');
    body.replaceChildren();
    const r=F.result(state), season=F.seasons[state.season];
    const title=text=>body.append(node('h3','',text));
    const para=text=>body.append(node('p','',text));
    const link=(name,action=()=>showDialog(name))=>body.append(button(t(name),action,name,'secondary'));
    const main=(name,action)=>body.append(mainButton(name,action));
    const status=()=>{
      title(t(season)+' · '+t('day',{n:state.day+1})+' / 7');
      para(t(season+'Rule'));
      body.append(ledgerRow('profit',signed(r.profit)+' / '+money(r.target)),
        ledgerRow(r.key==='served'?'delivered':r.key==='lostCost'?'lossCost':'hearts',
          (r.key==='lostCost'?money(r.lostCost)+' ≤ '+money(r.quota):r[r.key]+' / '+r.quota)));
      para(t('star'));
    };
    switch(dialogMode) {
      case 'guide':
        for (const [label,k] of [['goals','play'],['buy','buyTip'],['sell','designTip'],['stock','guide3']]) {
          title(t(label)); para(t(k));
        }
        link('goals'); break;
      case 'pause':
        para(t(blocked?'offline':'saved'));
        main('resume',()=>$('dialog').close());
        for (const k of ['goals','undo','retry','fresh']) link(k);
        break;
      case 'undo': case 'retry': case 'fresh':
        para(t('confirm')); main(dialogMode,()=>restart(dialogMode)); break;
      case 'early':
        para(t('unpaid')); main('endDay',finishDay); break;
      case 'goals': case 'expand': case 'year':
        if (dialogMode==='year') {
          const end=F.ending(state);
          body.append(posy({love:[0,1,2,0,1],corner:[2,1,0,0,0],gold:[1,1,1,1,0]}[end]));
          title(t(end)); para(t(end+'Text'));
          for (const [i,s] of [...state.history,r].entries()) {
            body.append(ledgerRow(F.seasons[i],(s.star?'★ ':'')+signed(s.profit)+' · ♥ '+s.hearts));
          }
          para(t('endings')); drawAlbum(body);
          const report=node('div','year-report');
          report.append(...body.children);
          const actions=node('div','year-actions');
          actions.append(button(t('retry'),()=>showDialog('retry'),'retry','secondary'),
            mainButton('again',()=>showDialog('fresh')));
          body.append(report,actions);
          break;
        }
        if (dialogMode==='goals') {
          status();
          if (state.phase==='week'&&!r.passed) para(t('recover'));
          para(t('endings')); drawAlbum(body);
          if (state.day<6) {
            const s={...state,day:state.day+1}, d=F.today(s);
            title(dateName(s.day)+' · '+t(d.sky));
            para(t('booked')+' ×'+d.booked[1]+' · '+names(F.design(s,'booked').stems)+' · ♥ '+flower(d.likes[0]));
            para(t('forecast')+' ×'+(state.tools.includes('phone')?d.arrivals:d.range.join('–'))+' · '+names(F.design(s,'walk').stems)+' · ♥ '+flower(d.likes[1]));
          }
          if (state.day<6) {
            const d=F.markets[state.season][state.day+1];
            const priceLine=node('div','prices');
            d.prices.forEach((price,i)=>{
              const cell=node('span');
              cell.append(botanical(i),node('b','',money(price)));
              cell.title=flower(i);
              priceLine.append(cell);
            });
            body.append(priceLine);
          }
          if (state.tools.length) title(t('expand'));
        } else {
          const next=F.seasons[state.season+1];
          title(t(next)); para(t(next+'Rule')); para(t('install'));
        }
        for (const tool of F.tools) {
          const pick=dialogMode==='expand';
          if (pick===state.tools.includes(tool)) continue;
          const line=pick?button('',()=>{
            if (F.expand(state,tool)) {
              $('dialog').close(); resetDraft(); update(); notify(t(tool)+' ✓');
            }
          },tool,'tool'):node('div','tool');
          const text=node('div');
          text.append(node('strong','',t(tool)),node('p','',t(tool+'Text')));
          line.append(toolArt(tool),text);
          body.append(line);
        }
        if (dialogMode==='goals'&&state.phase==='week') link('retry');
        break;
      case 'stock': {
        const counts=F.countStock(state);
        if(F.canBarter(state))exchange(body,counts);
        F.flowers.forEach((kind,i)=>{
          const due=F.sum(state.stock.filter(l=>l.kind===i&&l.expires===state.day).map(l=>l.qty));
          const row=node('div','stockrow');
          const text=node('div');
          text.append(node('strong','',t(kind)),node('small',due?'lacking':'',t('wiltTonight',{n:due})));
          row.append(botanical(i),text,node('b','',t('stems',{n:counts[i]}))); body.append(row);
        });
        para(t('guide3')); break;
      }
    }
  }
  function showDialog(mode) {
    if(mode==='stock')offer=request=null;
    notify(''); dialogMode=mode; drawDialog();
    if (!$('dialog').open) $('dialog').showModal();
    else $('dismiss').focus();
    $('dialogBody').scrollTop=0;
  }
  function render() {
    const focusedKey=document.activeElement?.dataset.key;
    drawHeader(); drawLeft();
    $('work').replaceChildren(); $('actions').replaceChildren();
    if (state.phase==='buy') drawBuy();
    else if (state.phase==='sell') drawSell();
    else drawLedger();
    if ($('dialog').open) drawDialog();
    else if (focusedKey) document.querySelector('button[data-key="'+focusedKey+'"]:not(:disabled)')?.focus({preventScroll:true});
  }
  function update() { notify(''); save(); render(); }
  $('walletIcon').append(icon('cash'));
  $('help').addEventListener('click',()=>showDialog('guide'));
  $('pause').addEventListener('click',()=>showDialog('pause'));
  $('dismiss').addEventListener('click',()=>$('dialog').close());
  $('dialog').addEventListener('click',e=>{
    if (e.target!==$('dialog')) return;
    const r=$('dialog').getBoundingClientRect();
    if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) $('dialog').close();
  });
  window.addEventListener('boopland:languagechange',()=>{notify('');render();});
  // All changes are saved synchronously. A tab hiding later must not overwrite a newer game.
  window.addEventListener('pagehide',()=>notify(''));
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      if (!$('dialog').open) showDialog('pause');
    }
  });
  load(); update();
  if (blocked||recovery) notify(t(blocked?'offline':recovery));
})();
