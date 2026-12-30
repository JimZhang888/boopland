(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  // A failed dependency is handled by the shared loader.
  if (!window.PaperFarm || !window.FarmArt || !window.BooplandI18n) return;
  const E=PaperFarm, A=FarmArt, I=BooplandI18n;
  const $=id=>document.getElementById(id), t=(key,v)=>I.t('farm.'+key,v);
  const KEY='boopland-paper-farm-v1', TRIAL=KEY+'-trial', MODE=KEY+'-mode';
  const dlg=$('dialog'), tabs=['crops','animals','workshop','market'];
  let storageOK=true, recovery='';
  const checkpoints = new Map();
  function read(key, trial) {
    try {
      const raw=pageStorage().getItem(key), s=E.restore(raw);
      checkpoints.set(key,raw);
      if (s && s.trial===trial) return s;
      if (raw && !trial) {
        const repaired=E.recoverHome(raw);
        recovery=repaired?'partialRecovery':'recovered';
        if (repaired) return repaired;
      } else if (raw && !recovery) recovery='partialRecovery';
    } catch { storageOK=false; }
    return null;
  }
  let home=read(KEY,false)||E.create(), trial=read(TRIAL,true), s=home;
  try {
    const mode=pageStorage().getItem(MODE);
    checkpoints.set(MODE,mode);
    if (trial && mode==='trial') s=trial;
  } catch { storageOK=false; }
  let tab='crops', seed='wheat', paused=false, modal=null, lastTime=performance.now(), saveElapsed=0;
  let message=(s.trial && recovery?'partialRecovery':recovery)||'welcome', values={}, gains={};
  const money=n=>n.toLocaleString(I.language);
  const signed=n=>n===0?"0":(n>0?'+':'')+money(n);
  const season=day=>t(E.SEASONS[E.season(day)]);
  const sky=day=>A.weather(E.weather(day))+'<span class="sky-name">'+t(E.weather(day))+'</span>';
  const duration=n=>t('seconds',{n:Math.ceil(n)});
  const count=(n)=>n>=10000 ? '9999+' : n;
  const limited=()=>paused || s.finished;
  const ready=u=>u.active && u.left===0;
  const finalDay=()=>s.trial && s.day===E.DAYS;
  const face=()=>[0,1,2,2,1,2,0,1][s.delivered%8];
  const tag=(id,txt)=>`<span class="tag" title="${t(id)}" aria-label="${t(id)} ${txt}">${A.icon(id)}${txt}</span>`;
  const products=input=>Object.entries(input).map(([id,n])=>tag(id,'×'+n)).join('');
  const needs=(input,named=false)=>Object.entries(input).map(([id,n])=>
    `<span class="need ${s.inventory[id]<n?'missing':''}" title="${t(id)}" aria-label="${t(id)} ${s.inventory[id]}/${n}">${A.icon(id)}${named?t(id)+' ':''}${count(s.inventory[id])}/${n}</span>`).join('');
  const say=(key,v={},delta={})=>{ message=key; values=v; gains=delta; showMessage(); };
  function showMessage() {
    const parts=Object.entries(gains).map(([id,n])=>signed(n)+' '+t(id));
    $('message').textContent=t(message,{...values,crop:values.cropId?t(values.cropId):''})+(parts.length?' · '+parts.join('  '):'');
  }
  function save(checkpoint=false) {
    try {
      const key=s.trial?TRIAL:KEY, mode=s.trial?'trial':'home';
      // A timer or suspended tab cannot replace either farm or switch the active save.
      if (checkpoint && pageStorage().getItem(key)!==checkpoints.get(key)) return;
      const raw=JSON.stringify(s);
      pageStorage().setItem(key,raw);
      checkpoints.set(key,raw);
      if (!checkpoint || pageStorage().getItem(MODE)===checkpoints.get(MODE)) {
        pageStorage().setItem(MODE,mode);
        checkpoints.set(MODE,mode);
      }
      storageOK=true;
    } catch { storageOK=false; }
    $('save-label').textContent=t(storageOK?'saved':'noSave');
    document.body.classList.toggle('no-save',!storageOK);
  }
  function html(el,value) {
    if (el._lastHTML===value) return;
    const focus=el.contains(document.activeElement)?document.activeElement.dataset.focus:null;
    const scroll=el.scrollTop;
    el.innerHTML=value; el._lastHTML=value; el.scrollTop=scroll;
    if (focus) el.querySelector('[data-focus="'+focus+'"]')?.focus({preventScroll:true});
  }
  // Keep all nine native buttons stable as timers change, including during a tap.
  const plots=s.plots.map((_,i)=>{
    const b=document.createElement('button');
    b.dataset.dragInput='click';
    b.dataset.plot=i; b.dataset.focus='plot-'+i; $('plots').append(b);
    return b;
  });
  function refreshPlots() {
    s.plots.forEach((p,i)=>{
      const b=plots[i], n=i+1;
      let cls='locked', art='<span class="plus">+</span>', text=t('landPrice',{n:E.landCost(s)}), hint=t('newLand',{n});
      if (p.open) {
        const amount=p.crop?p.count:E.planting(s,p,seed).count;
        cls=p.crop ? p.left ? p.watered?'watered':'growing' : 'ready' : 'empty';
        text=p.crop ? p.left ? duration(p.left) : t('harvest') : t('sow');
        hint=(p.crop?t('cropPlot',{n,crop:t(p.crop),state:p.left&&!p.watered?t('water')+' · '+text:text})
          :t('emptyPlot',{n,crop:t(seed)}))+' ×'+amount;
        const ratio=p.crop?p.left/E.CROPS[p.crop].seconds:1;
        const stage=!p.left?3:ratio<=.28?2:ratio<=.63?1:0;
        art=`<span class="bed">${A.bed(p.watered)}</span><span class="plants">${A.crop(p.crop,stage)}</span>`;
        if (p.crop&&p.left) art+=`<span class="can">${p.watered?A.icon('water'):A.can}</span>`;
        if (!p.crop && (p.last||p.rich)) art+=`<span class="previous">${p.rich?A.icon('sprout'):A.icon(p.last)}</span>`;
        art+=`<span class="yield ${amount<3?'low':amount>3?'high':''}">×${amount}</span>`;
      }
      if(cls==='ready'&&plots.some((_,j)=>E.canMulch(s,i,j))) hint+=' · '+t('mulchHint')+' (Shift + ↑↓←→)';
      b.className='plot '+cls;
      if (b.title!==hint) { b.title=hint; b.setAttribute('aria-label',hint); }
      html(b,art+`<span class="plot-label">${text}</span>`);
    });
    $('harvest-all').disabled=limited()||!s.plots.some(p=>p.crop&&!p.left);
    $('water-all').disabled=limited()||!s.plots.some(p=>p.crop&&p.left&&!p.watered);
  }
  function sowPlan(){
    const cost=E.CROPS[seed].cost;
    const cap=Math.min(s.trial?s.labor:Infinity,cost?Math.floor(s.coins/cost):Infinity);
    const ids=s.plots.flatMap((p,i)=>p.open&&!p.crop?[i]:[]).slice(0,cap);
    const yieldSum=ids.reduce((n,i)=>n+E.planting(s,s.plots[i],seed).count,0);
    return {ids,cost:cost*ids.length,yieldSum};
  }
  function cropPanel() {

    return `<h2>${t('cropsTitle')}</h2><div class="crop-list">${Object.entries(E.CROPS).map(([id,d])=>{
      const locked=E.level(s)<d.level, info=E.planting(s,{},id);
      return `<button class="item-card" data-seed="${id}" data-focus="seed-${id}" aria-pressed="${seed===id}" ${locked?'disabled':''}>
        <span class="art">${A.icon(id)}</span><span class="info"><strong>${t(id)} · ${count(s.inventory[id])}</strong>
        <small>${duration(info.left)} · ×${info.count}</small></span><span class="cost">${locked?t('unlock',{level:d.level}):d.cost?d.cost+' ◎':t('free')}</span></button>`;
    }).join('')}</div><p class="note">${t('soil')}</p>`;
  }
  const control=(action,id,caption,disabled=false)=>`<button data-action="${action}" data-id="${id}" data-focus="${action}-${id}" aria-label="${t(id)} · ${caption}" ${disabled?'disabled':''}>${caption}</button>`;
  function unitsPanel(animals) {
    const defs=animals?E.ANIMALS:E.MACHINES, units=animals?s.animals:s.machines;
    return `<h2>${t(animals?'animalsTitle':'workshopTitle')}</h2><div class="unit-list">${Object.entries(defs).map(([id,d])=>{
      const u=units[id], locked=E.level(s)<d.level, pending=u.active && u.left>0;
      const info=E.batch(s,id), done=animals?ready(u)?u.count:0:E.ready(u);
      const cost=locked?t('unlock',{level:d.level}):d.cost+' ◎';
      let buttons='';
      if (!u.owned) buttons=control('buy',id,cost,locked || s.coins<d.cost);
      else {
        if (done) buttons+=control('collect',id,t('collect')+' ×'+done);
        if (!u.active) buttons+=control('produce',id,t(animals?'feed':'produce'),!E.canPay(s,d.input));
        if (!animals && pending) {
          if (!E.full(u)) buttons+=control('queue',id,t('queue')+' +1',!E.canPay(s,d.input));
          if (u.queue.length) buttons+=control('cancelBatch',id,t('cancelBatch'));
        }
      }
      const queued=!animals && u.active ? ' · '+(1+u.queue.length+u.ready)+'/3' : '';
      return `<div class="item-card ${locked?'locked':''} ${pending?'busy':''}"><span class="art">${A.icon(id)}</span>
        <div class="info"><strong>${t(id)}${queued}</strong>
        <div class="recipe">${needs(d.input)} → ${tag(d.output,'×'+(animals&&u.active?u.count:info.count))} · <span data-clock="${id}">${duration(pending?u.left:info.left)}</span></div>
        ${pending?`<progress max="${u.duration}" value="${u.duration-u.left}"></progress>`:''}</div>
        <div class="controls">${buttons}</div></div>`;
    }).join('')}</div><p class="note">${t(animals?'animalsIntro':'queueRule')}</p>`;
  }
  function marketPanel() {
    return `<h2>${t('marketTitle')}</h2><div class="market-list">${Object.keys(E.PRICES).map(id=>{
      const n=s.inventory[id];
      return `<div class="item-card"><span class="art">${A.icon(id)}</span><div class="info">${t(id)} ×${n}</div>
      ${control('sell',id,t('sell',{n:E.price(s,id)}),!n)}${control('sellAll',id,t('all'),n<2)}</div>`;
    }).join('')}</div>`;
  }
  function refreshHint(req) {
    let hint=t(paused?'paused':s.trial&&!s.labor?'tired':s.plots.some(p=>p.left&&!p.watered)?'hint3':!s.delivered?'hint1':s.delivered===1&&!s.inventory.egg?'hint2':'fieldHint');
    if(!paused){
      const ripe=s.plots.filter(p=>p.crop&&!p.left);
      const missing=Object.entries(req.needs).find(([id,n])=>s.inventory[id]<n);
      if(ripe.length)hint=plots.some((_,i)=>plots.some((_,j)=>E.canMulch(s,i,j)))?t('mulchHint'):t('harvest')+' ×'+ripe.length;
      else if(!missing)hint=t('deliver',{n:req.coins});
      else if(!s.plots.some(p=>p.left&&!p.watered)){
        const [id,n]=missing;
        const growing=s.plots.filter(p=>p.crop===id);
        if(growing.length)hint=t(id)+' +'+growing.reduce((sum,p)=>sum+p.count,0)+' · '+duration(Math.max(...growing.map(p=>p.left)));
        else if(E.CROPS[id]&&(!s.trial||s.labor))hint=t(id)+' '+s.inventory[id]+'/'+n+' → '+t('sow');
      }
    }
    if ($('hint').textContent!==hint) $('hint').textContent=hint;
  }
  function refresh() {
    const day=s.day, level=E.level(s), req=E.order(s);
    document.body.dataset.season=E.SEASONS[E.season(day)];
    $('coins').textContent=money(s.coins);
    $('level-label').textContent=t('levelLabel',{level,name:t('stage'+level)});
    $('level-note').textContent=level<5?t('levelNote',{n:2-s.delivered%2}):t('grown');
    $('mode').textContent=s.trial?t('labor')+' '+s.labor+'/'+E.LABOR:t('trial');
    $('mode').classList.toggle('active',s.trial);
    $('calendar').title=t('calendar')+' · '+t(E.weather(day));
    $('calendar').setAttribute('aria-label',$('calendar').title+' · '+season(day)+' · '+t('day',{n:day}));
    html($('calendar'),`${sky(day)} <b>${season(day)} · ${t('day',{n:day})}</b> ⌄`);
    html($('forecast'),tag(E.special(day),'+1')+`<span>${t('tomorrow')} ${sky(day+1)}</span>`);
    const fair=day%4===0&&!s.today.festivals, guest=!s.today.guests&&E.customers(s).some(r=>E.canPay(s,r.needs));
    $('visits').textContent=(fair?'★ '+t('festivals'):t('visits'))+(guest?' •':'')+' ›';
    $('visits').classList.toggle('urgent',fair||guest);
    $('night').textContent=finalDay()?t('settle'):'☾ '+t('sleep');
    $('night').disabled=limited();
    refreshHint(req);
    $('pause').textContent=paused?'▷':'Ⅱ';
    $('pause').setAttribute('aria-label',t(paused?'resume':'pause'));
    $('pause').setAttribute('aria-pressed',String(paused));
    $('pause-curtain').hidden=!paused;
    document.body.classList.toggle('is-paused',paused||document.hidden||dlg.open);
    refreshPlots(); showMessage();
    const batch=$('sow-batch'),plan=sowPlan();
    batch.hidden=tab!=='crops'||plan.ids.length<2||!$('water-all').disabled||!$('harvest-all').disabled;
    batch.disabled=limited();
    if(!batch.hidden)batch.textContent=t('sow')+' ×'+plan.ids.length+' · '+plan.cost+' ◎ → '+t(seed)+' ×'+plan.yieldSum;
    $('water-all').hidden=$('harvest-all').hidden=!batch.hidden;
    document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
    html($('panel'),tab==='crops'?cropPanel():tab==='market'?marketPanel():unitsPanel(tab==='animals'));
    $('panel').inert=limited();
    $('order-count').textContent=(s.delivered+1)+' / '+(s.delivered<8?'8':'∞');
    $('order-who').textContent=t('visitor'+face())+' ›';
    $('order-heading').setAttribute('aria-label',t('contracts')+' · '+t('visitor'+face()));
    html($('portrait'),A.portrait(face()));
    html($('order-needs'),needs(req.needs));
    $('deliver').textContent=t('deliver',{n:req.coins});
    $('deliver').disabled=!E.canPay(s,req.needs)||limited();
    $('animal-dot').hidden=!Object.values(s.animals).some(ready);
    $('machine-dot').hidden=!Object.values(s.machines).some(E.ready);
    $('coop-art').classList.toggle('busy',Object.values(s.animals).some(u=>u.left));
    $('workshop-art').classList.toggle('busy',Object.values(s.machines).some(u=>u.left));
    html($('coop-art'),A.coop+(s.animals.cow.owned?'<i>'+A.icon('cow')+'</i>':''));
  }
  function perform(action,id,extra) {
    if (limited()) return;
    const before=E.level(s), inventory={...s.inventory}, coins=s.coins;
    const result=E.act(s,action,id,extra);
    if (result==='invalid') return;
    const delta={};
    for (const k of Object.keys(inventory)) if (s.inventory[k]>inventory[k]) delta[k]=s.inventory[k]-inventory[k];
    if (s.coins!==coins) delta.coins=s.coins-coins;
    if (E.level(s)>before && result!=='prosperous') say('levelUp',{level:E.level(s)},delta);
    else say(['harvested','collected'].includes(result)?'gained':result,{},delta);
    save(); refresh();
    if (result==='prosperous') openDialog('success');
    if (s.finished) openDialog('result');
    if (action==='sleep'&&!s.finished) $('farm-scene').animate?.([{opacity:.55},{opacity:1}],{duration:motion()?400:0});
  }
  function chooseTab(next) {
    if (!tabs.includes(next)) return;
    tab=next; $('panel').scrollTop=0; refresh();
  }
  const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pop(i,id,n) {
    if (!motion()) return;
    const b=plots[i].getBoundingClientRect(), el=document.createElement('div');
    el.className='popup'; el.innerHTML=tag(id,'+'+n);
    el.style.left=(b.left+b.width/2)+'px'; el.style.top=(b.top+b.height/3)+'px';
    document.body.append(el); setTimeout(()=>el.remove(),930);
  }
  function batchPlots(harvest) {
    if (limited()) return;
    const totals={};
    s.plots.forEach((p,i)=>{
      const {crop,count}=p;
      const result=E.act(s,harvest?'harvest':'water',i);
      if (result==='harvested') { totals[crop]=(totals[crop]||0)+count; pop(i,crop,count); }
    });
    say(harvest?'gained':'watered',{},totals); save(); refresh();
  }
  function switchFarm(next) {
    s=next; paused=false; seed='wheat'; tab='crops'; $('panel').scrollTop=0;
    say('welcome'); save(); closeDialog();
    if (s.finished) openDialog('result');
  }
  function togglePause() {
    if (s.finished) return openDialog('result');
    paused=!paused; lastTime=performance.now(); save(true); refresh();
  }
  function closeDialog() {
    dlg.close(); modal=null; lastTime=performance.now(); refresh();
  }
  function showDay(day) {
    return `<div class="line"><b>${season(day)} · ${t('day',{n:day})}</b> ${sky(day)} ${tag(E.special(day),'+1')}</div><p>${t(E.weather(day)+'Effect')}</p>`;
  }
  function goals() {
    const goal=(str,a,b)=>`<div class="line ${a>=b?'good':'missing'}">${str}<b>${a>=b?'✓ ':''}${a} / ${b}</b></div>`;
    return goal(t('contracts'),s.delivered,4)+goal(t('fair0'),s.ribbons[0],1)+goal(t('fair1'),s.ribbons[1],1)+goal(t('net')+' ◎',s.coins-100,E.GOAL);
  }
  function report() {
    const history=[...s.history,s.today];
    const row=(k,n)=>`<div class="line ${k==='net'?'sum':''}">${t(k)}<b>${signed(n)} ◎</b></div>`;
    return '<h3>'+t('day',{n:s.day})+'</h3>'+Object.entries(s.today).map(([k,n])=>row(k,['capital','seeds'].includes(k)?-n:n)).join('')+
      row('net',E.net(s.today))+`<div class="line">${t('total')} · ${s.day-history.length+1}–${s.day}<b>${signed(history.reduce((v,b)=>v+E.net(b),0))} ◎</b></div>
      <div class="history">${history.map((b,i)=>`<span class="${E.net(b)<0?'missing':''}">${t('day',{n:s.day-history.length+i+1})}<b>${signed(E.net(b))}</b></span>`).join('')}</div>`;
  }
  function openDialog(kind,id) {
    modal={kind,id};
    const body=$('dialog-body'), actions=$('dialog-actions');
    actions.replaceChildren(); body.replaceChildren();
    const title=k=>{ $('dialog-title').textContent=t(k); };
    const add=str=>body.insertAdjacentHTML('beforeend',str);
    const p=(k,v)=>add('<p>'+t(k,v)+'</p>');
    function button(key,fn,primary=false,disabled=false,host=actions,values) {
      const b=document.createElement('button');
      b.className=primary?'primary':'secondary'; b.dataset.cmd=key;
      b.textContent=t(key,values); b.onclick=fn; b.disabled=disabled; host.append(b);
      return b;
    }
    const submit=(action,x)=>{ closeDialog(); perform(action,x); };
    const more=(key,dest)=>button(key,()=>openDialog(dest));
    function request(name,req,action,x,done=false,wait=false,desc='') {
      const person=action==='guest'?x:action==='deliver'?face():-1;
      add(`<section class="request"><div class="line">${person>=0?A.portrait(person):A.icon('basket')}<strong>${name}</strong></div>
        ${desc?'<p>'+desc+'</p>':''}<div class="list">${needs(req.needs,true)}</div></section>`);
      const b=button('deliver',()=>submit(action,x),true,limited()||done||wait||!E.canPay(s,req.needs),body.lastChild,{n:req.coins});
      if(done) b.textContent=action==='guest'&&s.lastGuest!==x?'—':'✓';
      b.dataset.cmd=action; b.dataset.person=x;
    }
    const fairCard=()=>{
      const i=E.season(s.day), end=s.day+(4-s.day%4)%4;
      request(t('fair'+i)+' · '+t('day',{n:end}),E.fair(s),'fair',i,!!s.today.festivals,end!==s.day);
    };
    const explain=()=>{ p('trialRule',{goal:E.GOAL}); p('laborRule'); };
    switch (kind) {
      case 'help':
        title('helpTitle');
        add('<div class="guide">'+A.icon('wheat')+' → '+A.icon('can')+' → '+A.icon('basket')+'</div>');
        ['help1','help2','help3','help4','soil','mulchRule','seasonRule','restRule','queueRule','guestRule'].forEach(k=>p(k));
        if (!s.trial) p('help5'); else explain();
        button('gotIt',closeDialog,true); more(s.trial?'retry':'restart','reset'); break;
      case 'reset':
        title('resetTitle'); p('resetBody');
        button('cancel',closeDialog);
        button(s.trial?'retry':'restart',()=>switchFarm(s.trial?(trial=E.create(true)):(home=E.create())),true); break;
      case 'mode':
        title('challenge');
        if (s.trial) add(goals());
        explain();
        if (s.trial) {
          button('homeFarm',()=>switchFarm(home),true);
          more('retry','reset');
        } else button(!trial?'start':trial.finished?'retry':'resume',()=>switchFarm(!trial||trial.finished?(trial=E.create(true)):trial),true);
        break;
      case 'result':
        title(E.win(s)?'won':'lost');
        add('<div class="guide">'+A.portrait(0)+A.portrait(1)+A.portrait(2)+'</div>'+goals());
        p('trialRule',{goal:E.GOAL}); add(report());
        button('retry',()=>switchFarm(trial=E.create(true)),true);
        button('homeFarm',()=>switchFarm(home)); break;
      case 'land':
        title('landTitle'); p('landBody',{n:E.landCost(s)});
        button('cancel',closeDialog);
        button('expand',()=>submit('land',id),true,s.coins<E.landCost(s));
        if (s.coins<E.landCost(s)) p('money'); break;
      case 'sellAll':
        title('all'); add(`<div class="line">${products({[id]:s.inventory[id]})} → +${s.inventory[id]*E.price(s,id)} ◎</div>`);
        button('cancel',closeDialog); button('all',()=>submit('sellAll',id),true); break;
      case 'calendar':
        title('calendar'); add(showDay(s.day)); p('seasonRule'); p('soil');
        add('<h3>'+t('tomorrow')+'</h3>'+showDay(s.day+1));
        for (let i=0;i<4;i++) {
          const day=s.day+(4-s.day%4)%4+4*i, j=E.season(day);
          add(`<div class="line">${t('day',{n:day})} · ${t('fair'+j)} <span>★ ${s.ribbons[j]}</span></div><div class="list">${products(E.FAIRS[j].needs)} → +${E.FAIRS[j].coins} ◎</div>`);
        }
        more('visits','visits'); more('sleep','night'); break;
      case 'visits':
        title('guests'); p('guestRule'); fairCard();
        for (const req of E.customers(s)) {
          const i=req.id;
          request(t('visitor'+i)+' · ♥ '+Math.min(2,s.hearts[i])+'/2',req,'guest',i,!!s.today.guests,false,(s.hearts[i]>=2?'✓ ':'')+t('favor'+i));
        }
        more('calendar','calendar'); break;
      case 'orders':
        title('contracts');
        request(t('visitor'+face())+' · '+(s.delivered+1),E.order(s),'deliver',face());
        p('help4');
        for (let i=1;i<=3;i++) {
          const req=E.ORDERS[(s.delivered+i)%8];
          add(`<div class="line"><b>${s.delivered+i+1}</b>${products(req.needs)} +${req.coins} ◎</div>`);
        }
        more('guests','visits'); break;
      case 'night':
        title(finalDay()?'settle':'sleep');
        if (s.trial) add(goals());
        if (finalDay()) p('settleWarn');
        else { add('<h3>'+t('tomorrow')+'</h3>'+showDay(s.day+1)); p('restRule'); }
        if (s.day%4===0&&!s.today.festivals) fairCard();
        add(`<div class="line sum">${t('day',{n:s.day})} · ${t('net')} <b>${signed(E.net(s.today))} ◎</b></div>`);
        button(finalDay()?'settle':'sleep',()=>submit('sleep'),true,limited());
        more('report','report'); button('cancel',closeDialog); break;
      case 'report':
        title('report'); add(report());
        if (s.trial) add(goals());
        button('gotIt',closeDialog,true); break;
      case 'success':
        title('successTitle'); add('<div class="guide">'+A.icon('bread')+A.icon('jam')+A.icon('milk')+'</div>');
        if (s.trial) p('prosperous'); else p('successBody'); add(report()); button('continue',closeDialog,true); break;
    }
    if (!dlg.open) dlg.showModal();
    $('close-dialog').focus({preventScroll:true}); dlg.scrollTop=0;
    document.body.classList.add('is-paused');
  }
  dlg.addEventListener('close',()=>{ if (!dlg.open) { modal=null; lastTime=performance.now(); refresh(); } });
  $('close-dialog').onclick=closeDialog;
  for (const [id,kind] of Object.entries({help:'help',calendar:'calendar',forecast:'calendar',visits:'visits',
      night:'night',balance:'report',report:'report',mode:'mode','order-heading':'orders'})) {
    $(id).onclick=()=>openDialog(s.finished?'result':kind);
  }
  $('pause').onclick=togglePause; $('resume').onclick=togglePause;
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>chooseTab(b.dataset.tab));
  let hauling=null, dragged=false;
  const beds=$('plots');
  function clearHaul(){
    hauling=null;
    for(const b of plots){delete b.dataset.fertile;delete b.dataset.aim;}
  }
  const under=e=>plots.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-plot]'));
  beds.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||limited())return;
    dragged=false;
    const i=plots.indexOf(e.target.closest('[data-plot]'));
    if(!s.plots[i]?.crop||s.plots[i].left)return;
    hauling={id:e.pointerId,i,x:e.clientX,y:e.clientY};
    plots[i].setPointerCapture(e.pointerId);
  };
  beds.onpointermove=e=>{
    if(hauling?.id!==e.pointerId)return;
    const {i,x,y}=hauling;
    if(!dragged&&Math.hypot(e.clientX-x,e.clientY-y)<10)return;
    dragged=true;
    const to=under(e);
    plots.forEach((b,j)=>{
      if(E.canMulch(s,i,j))b.dataset.fertile='1';
      if(j===to)b.dataset.aim='1';else delete b.dataset.aim;
    });
  };
  beds.onpointerup=e=>{
    if(hauling?.id!==e.pointerId)return;
    beds.onpointermove(e);
    const {i}=hauling,to=under(e);
    clearHaul();
    if(dragged&&E.canMulch(s,i,to))perform('mulch',i,to);
  };
  beds.onpointercancel=beds.onlostpointercapture=e=>{if(hauling?.id===e.pointerId)clearHaul();};
  beds.onkeydown=e=>{
    const delta={ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!e.shiftKey||!delta||e.repeat)return;
    const i=plots.indexOf(e.target);
    e.preventDefault();
    if(E.canMulch(s,i,i+delta))perform('mulch',i,i+delta);
  };
  $('plots').onclick=e=>{
    if(dragged&&e.detail){dragged=false;return;}
    const b=e.target.closest('[data-plot]');
    if (!b || limited()) return;
    const id=Number(b.dataset.plot), p=s.plots[id];
    if (!p.open) openDialog('land',id);
    else if (!p.crop) perform('plant',id,seed);
    else if (!p.left) { pop(id,p.crop,p.count); perform('harvest',id); }
    else if (!p.watered) perform('water',id);
    else say('growing',{cropId:p.crop,n:Math.ceil(p.left)});
  };
  $('panel').onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || limited()) return;
    const {seed:choice,action,id}=b.dataset;
    if (choice) { seed=choice; say('seedSelected',{cropId:seed}); refresh(); }
    else if (action==='sellAll') openDialog('sellAll',id);
    else perform(action,id);
  };
  $('sow-batch').onclick=()=>{
    const {ids,cost}=sowPlan();
    if(limited()||ids.length<2)return;
    for(const i of ids)E.act(s,'plant',i,seed);
    say(s.plots[ids[0]].watered?'rainSow':'planted',{},cost?{coins:-cost}:{});
    save();refresh();
  };
  $('harvest-all').onclick=()=>batchPlots(true);
  $('water-all').onclick=()=>batchPlots(false);
  $('deliver').onclick=()=>perform('deliver');
  window.addEventListener('keydown',e=>{
    if (dlg.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat) return;
    if (/^[1-4]$/.test(e.key)) chooseTab(tabs[Number(e.key)-1]);
    if (e.key.toLowerCase()==='p') togglePause();
  });
  window.addEventListener('boopland:languagechange',()=>{
    $('save-label').textContent=t(storageOK?'saved':'noSave');
    refresh(); if (modal) openDialog(modal.kind,modal.id);
  });
  document.addEventListener('visibilitychange',()=>{ lastTime=performance.now(); save(true); refresh(); });
  window.addEventListener('pagehide',()=>save(true));
  window.addEventListener('pageshow',()=>{ lastTime=performance.now(); });
  $('title-icon').innerHTML=A.icon('sprout');
  $('workshop-art').innerHTML=A.workshop;
  document.querySelectorAll('[data-icon]').forEach(n=>{ n.innerHTML=A.icon(n.dataset.icon); });
  I.apply(); save(); refresh();
  if (s.finished) openDialog('result');
  // Keep production on hold until the two sprite sheets are usable.
  const loaded=Promise.all([...new Set([...document.querySelectorAll('#coop-art image')].map(im=>im.getAttribute('href')))].map(src=>{
    const im=new Image(); im.src=src; return im.decode?.();
  }));
  window.BooplandLoader?.waitFor(loaded);
  loaded.then(()=>{
    lastTime=performance.now();
    setInterval(()=>{
      const now=performance.now(), delta=Math.min(.5,(now-lastTime)/1000); lastTime=now;
      if (limited()||document.hidden||dlg.open) return;
      const jobs=[...s.plots,...Object.values(s.animals),...Object.values(s.machines)].filter(u=>u.left);
      if (!jobs.length) return;
      const completed=jobs.some(u=>u.left<=delta);
      E.tick(s,delta); saveElapsed+=delta;
      if (saveElapsed>=5 || completed) { saveElapsed=0; save(true); }
      if (completed) { refresh(); return; }
      // A live clock must not replace a button between pointerdown and click.
      if (s.plots.some(p=>p.left)) { refreshPlots(); refreshHint(E.order(s)); }
      for (const node of $('panel').querySelectorAll('[data-clock]')) {
        const id=node.dataset.clock, u=s.animals[id]||s.machines[id];
        if (!u.left) continue;
        node.textContent=duration(u.left);
        node.parentNode.nextElementSibling.value=u.duration-u.left;
      }
    },200);
  }).catch(()=>{}); // The shared loader presents its retry screen on image failure.
})();
