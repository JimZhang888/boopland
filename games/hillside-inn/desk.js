(() => {
  'use strict';
  const inn=HillsideInn, {portrait,badge}=InnArt;
  const $=id=>document.getElementById(id);
  const t=(key,v)=>BooplandI18n.t('hillside-inn.'+key,v);
  const icon=k=>'<svg class="ico" aria-hidden="true"><use href="#i-'+k+'"/></svg>';
  const signed=n=>(n>0?'+':'')+n;
  const guestName=id=>t(id);
  const roomName=i=>t('room',{n:inn.rooms[i]});
  const duration=n=>t(n===1?'oneNight':'nights',{n});
  const wishText=(g,w)=>w==='pair'?t('pair',{name:t(g.friend)}):t(w);
  const describe=g=>[t(g.id),duration(g.nights),...g.wishes.map(w=>wishText(g,w)),t('rate',{n:g.rate})].join(' · ');
  const isDesk=()=>state.phase==='desk';
  const classic=()=>inn.classic(state);
  const slots={},storeKey='boopland:hillside-inn';
  let state,selected=null,message=null,sheet=null,reportDay=0,workRoom=0;
  let drag=null,suppressClick=false,volatile=false,recovered=false,history=[];
  function load(){
    let raw;
    try{raw=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storeKey);}catch{volatile=true;}
    if(raw)try{
      const data=JSON.parse(raw);
      if(data?.slots){
        for(const key of Object.keys(inn.modes))if(data.slots[key]){
          const slot=inn.restore(data.slots[key]);
          if(slot?.mode===key) slots[key]=slot;
          else recovered=true;
        }
        if(Object.hasOwn(slots,data.active)) state=slots[data.active];
      }else state=inn.restore(data);
      if(!state) recovered=true;
    }catch{recovered=true;}
    state??=slots.classic||inn.create();
  }
  function save(){
    slots[state.mode]=state;
    try{
      const packed=Object.fromEntries(Object.entries(slots).map(([mode,s])=>[mode,inn.pack(s)]));
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storeKey,JSON.stringify({active:state.mode,slots:packed}));
      volatile=false;
    }catch{volatile=true;}
  }
  function button(cls,html,fn,id){
    const b=document.createElement('button');
    b.type='button';b.className=cls;b.innerHTML=html;
    if(fn)b.addEventListener('click',fn);
    if(id)b.id=id;
    return b;
  }
  function label(el,text){el.title=text;el.setAttribute('aria-label',text);}
  function traits(i){
    const f=inn.features(state,i), type=state.fittings[i];
    return (f.quiet?icon('quiet'):'')+(f.sun?icon('sun'):'')+(!f.quiet&&!f.sun?badge('rain'):'')+
      (type?badge(type):'');
  }
  const detailsText=details=>details.map(d=>(d.ok?'✓ ':'× ')+t(d.reason,{name:d.friend?t(d.friend):''})).join(' · ');
  function renderRooms(line){
    $('rooms').replaceChildren(...inn.rooms.map((n,i)=>{
      const stay=state.beds[i], fixed=stay&&stay.since<state.day;
      const entry=line.entries.find(e=>e.room===n);
      const occupant=stay?t(stay.id):t('empty');
      const desc=[roomName(i),occupant], f=inn.features(state,i);
      for(const w of ['sun','quiet','up','down']) if(f[w])desc.push(t(w));
      if(state.fittings[i])desc.push(t(state.fittings[i]));
      if(stay)desc.push(duration(inn.remaining(state,stay)),detailsText(entry.details));
      if(fixed)desc.push(t('locked'));
      let flag='';
      if(selected && !fixed && isDesk()){
        const trial={...state,beds:state.beds.slice()};
        inn.place(trial,selected,i);
        const e=inn.charge(trial,i), ok=e.details.filter(d=>d.ok).length;
        flag='<small class="match '+(e.praise?'good':'')+'">'+(e.praise?'✓':'×')+ok+'/'+e.details.length+'</small>';
        desc.push(detailsText(e.details),t('fees')+' '+e.fee);
      }else if(stay)flag='<small class="match '+(entry.praise?'good':'')+'">'+(entry.praise?'✓':'×')+entry.fee+'</small>';
      const home=selected&&state.relations[selected]?.home===i;
      const b=button('room'+(stay?' assigned':'')+(inn.east(i)?' east':'')+
        (selected&&stay?.id===selected?' selected':'')+(home?' home':''),
        '<span class="roomTop"><b class="roomNum">'+n+'</b>'+traits(i)+'</span>'+
        (stay?portrait(stay.id,!!entry.praise):'')+
        '<span class="roomBottom"><span class="roomGuest">'+(fixed?icon('lock'):'')+occupant+'</span>'+flag+'</span>',
        null,'room-'+n);
      b.dataset.room=i;
      if(stay&&!fixed)b.dataset.drag=stay.id;
      b.disabled=!isDesk();
      label(b,desc.join(' · '));
      return b;
    }));
  }
  function renderCards(){
    const bookings=inn.bookings(state);
    $('cards').style.setProperty('--count',bookings.length);
    $('cards').replaceChildren(...bookings.map(g=>{
      const i=inn.locate(state,g.id),rel=state.relations[g.id];
      const wishes=g.wishes.map(w=>'<span class="'+w+'">'+icon(w)+(w==='pair'?t(g.friend):
        '<span class="compactWish">'+t(w)+'</span>')+'</span>').join('');
      const marker=i>=0?'<span class="miniRoom">'+icon('check')+inn.rooms[i]+'</span>':
        rel?'<span class="miniRoom love">♥'+inn.rooms[rel.home]+'</span>':'';
      const b=button('card'+(i<0?'':' booked')+(selected===g.id?' selected':''),
        '<span class="memento">'+portrait(g.id,i>=0&&inn.assessment(state,i).every(d=>d.ok))+'</span>'+
        '<span class="cardCopy"><span class="cardTop"><strong class="name">'+t(g.id)+'</strong>'+marker+
        '<span class="rate">'+icon('coin')+g.rate+'</span></span><span class="cardBits"><span>'+icon('moon')+
        '<span class="longNight">'+duration(g.nights)+'</span><span class="shortNight">'+g.nights+'</span></span>'+
        wishes+'</span></span>',null,'card-'+g.id);
      b.dataset.card=b.dataset.drag=g.id;
      b.disabled=!isDesk();b.setAttribute('aria-pressed',selected===g.id);
      label(b,describe(g)+(i<0?'':' · '+roomName(i))+(rel?' · '+t('home')+' '+inn.rooms[rel.home]:''));
      b.style.setProperty('--tag',['#af7858','#829578','#af906d','#779098','#aa796b'][Object.keys(inn.guests).indexOf(g.id)%5]);
      return b;
    }));
  }
  function guidance(){
    if(!isDesk())return t(state.phase==='receipt'?'reviewMsg':classic()?'doneMsg':'ledger');
    if(message){
      const {key,id,n}=message;
      return t(key,{name:id?t(id):'',n});
    }
    if(selected){
      const g=inn.bookings(state).find(g=>g.id===selected);
      return t('pick',{name:t(selected)})+' '+g.wishes.map(w=>wishText(g,w)).join(' · ');
    }
    if(volatile||recovered)return t(volatile?'unsaved':'recovered');
    if(!classic() && state.day>0)return t(inn.event(state)+'Rule');
    return t('select');
  }
  function render(){
    const focus=document.activeElement?.id;
    const line=isDesk()?inn.preview(state):state.book.at(-1);
    const changeDue=line.net+(isDesk()?line.build:0);
    const weather=inn.event(state);
    document.body.dataset.mode=state.mode;
    document.body.dataset.event=weather;
    $('modes').innerHTML=t('modes')+' ▾';
    $('weather').innerHTML=classic()?icon('sun'):badge(weather);
    $('weather').title=classic()?t('day',{n:state.day+1}):t(weather+'Rule');
    $('day').textContent=t('day',{n:state.day+1})+(classic()||state.mode==='free'?'':'/'+inn.modes[state.mode]);
    document.querySelectorAll('.daydots i').forEach((d,i)=>d.classList.toggle('on',i<=state.day));
    $('funds').textContent=t(classic()?'fees':'cash');
    $('cash').textContent=state.cash-(isDesk()?inn.cost(state):0);
    $('stars').textContent=state.rep;
    label($('cash').parentElement,t(classic()?'fees':'cash')+' '+$('cash').textContent);
    label($('stars').parentElement,t('praise')+' '+state.rep);
    $('heading').textContent=classic()?t('rooms'):t(weather)+' · '+t(state.mode+'Short');
    $('occupancy').textContent=t('occupied',{n:line.entries.length});
    $('waiting').textContent=isDesk()?t('waiting',{n:inn.pending(state).length}):'';
    $('quality-forecast').innerHTML=icon('book')+(classic()?GameQuality.t('tomorrow'):t('plan'));
    $('quality-forecast').disabled=classic()&&state.day===2;
    $('renovate').hidden=$('album').hidden=classic();
    $('renovate').disabled=!isDesk();
    $('renovate').innerHTML=icon('key')+t('fit');
    $('album').textContent='♥ '+t('album')+' '+inn.regulars(state);
    $('live').innerHTML=icon('moon')+' '+icon('coin')+signed(changeDue)+' '+icon('praise')+'+'+line.praise+
      (classic()?'':'<span>'+icon(state.contract)+line.count+'/'+inn.contracts[state.contract]+'</span>');
    label($('live'),t('net')+' '+signed(changeDue)+' · '+t('praise')+' '+line.praise);
    $('undo').disabled=!history.length||!isDesk();
    label($('undo'),GameQuality.t('undo'));
    renderRooms(line);renderCards();
    $('guidance').textContent=guidance();
    const pair=selected&&isDesk()&&inn.bookings(state).find(g=>g.id===selected)?.friend;
    $('pairRooms').hidden=!pair;
    $('guidance').hidden=!!pair;
    if(pair){
      $('pairRooms').innerHTML=icon('pair')+t('linkRooms');
      label($('pairRooms'),guidance()+' · '+t('linkRooms'));
    }
    $('unassign').hidden=!(isDesk()&&selected&&inn.locate(state,selected)>=0);
    label($('unassign'),t('remove'));
    $('confirm').firstElementChild.textContent=isDesk()?t('confirm'):
      state.phase==='done'?t(classic()?'final':'ledger'):t('receipt',{n:state.day+1});
    if(sheet)renderSheet();
    else if(focus&&document.activeElement===document.body)$(focus)?.focus({preventScroll:true});
  }
  function choose(id){
    selected=selected===id?null:id;
    message=null;render();
  }
  function change(fn){
    const prev={beds:state.beds.slice(),order:state.order,fittings:state.fittings.slice(),contract:state.contract};
    if(!fn())return false;
    history.push(prev);
    if(history.length>64)history.shift();
    save();return true;
  }
  function undo(){
    if(!isDesk()||!history.length||sheet)return;
    Object.assign(state,history.pop());
    message=selected=null;save();render();
  }
  function assign(id,i){
    const stay=state.beds[i];
    if(stay?.id===id){choose(id);return;}
    if(change(()=>inn.place(state,id,i))){
      selected=null;
      const failed=inn.assessment(state,i).find(d=>!d.ok);
      message=failed?{key:failed.reason,id:failed.friend}:{key:'placed',id,n:inn.rooms[i]};
      render();
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        $('room-'+inn.rooms[i]).querySelector('.portrait').animate?.([{transform:'translateY(8px) rotate(-8deg)'},{transform:'translateY(-3px)'},{transform:'none'}],{duration:280});
      return;
    }
    if(stay)message={key:'lockedMsg',id:stay.id,n:inn.remaining(state,stay)};
    render();
  }
  function takeBack(id){
    if(!change(()=>inn.remove(state,id)))return;
    selected=null;message={key:'movedOut',id};render();
  }
  function tapRoom(i){
    const stay=state.beds[i];
    if(selected)return assign(selected,i);
    if(stay&&stay.since===state.day)return choose(stay.id);
    message=stay?{key:'lockedMsg',id:stay.id,n:inn.remaining(state,stay)}:null;
    render();
  }
  document.querySelector('.desk').addEventListener('click', e => {
    if (!isDesk() || (suppressClick && e.detail !== 0)) return;
    const card = e.target.closest('[data-card]');
    if (card) return choose(card.dataset.card);
    const room = e.target.closest('[data-room]');
    if (room) tapRoom(Number(room.dataset.room));
  });
  $('unassign').addEventListener('click', () => takeBack(selected));

  function stopDrag() {
    if (drag?.node.hasPointerCapture(drag.pointer)) drag.node.releasePointerCapture(drag.pointer);
    drag = null;
    $('ghost').hidden = true;
    document.querySelector('.room.target')?.classList.remove('target');
  }
  document.querySelector('.desk').addEventListener('pointerdown', e => {
    const node = e.target.closest('[data-room],[data-card]');
    if (!isDesk() || !node || e.button !== 0 || !e.isPrimary || drag) return;
    suppressClick = false;
    drag = { pointer:e.pointerId, id:node.dataset.drag, x:e.clientX, y:e.clientY, active:false, node };
    node.setPointerCapture(e.pointerId);
  });
  document.addEventListener('pointermove', e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    if (!drag.active && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.active = true;
    if (!drag.id) return;
    const ghost = $('ghost');
    ghost.hidden = false;
    ghost.textContent = guestName(drag.id);
    ghost.style.left = e.clientX + 'px';
    ghost.style.top = e.clientY + 'px';
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-room]');
    document.querySelector('.room.target')?.classList.remove('target');
    under?.classList.add('target');
  });
  document.addEventListener('pointerup', e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    const { id, active, node } = drag;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    stopDrag();
    suppressClick = true;
    if (!active) {
      if (!node.contains(under)) return;
      if (node.dataset.card) choose(node.dataset.card);
      else tapRoom(Number(node.dataset.room));
      return;
    }
    if (!id) return;
    const room = under?.closest('[data-room]');
    if (room) assign(id, Number(room.dataset.room));
    else if (under?.closest('.orders')) takeBack(id);
  });
  document.addEventListener('pointercancel', e => {
    if (drag?.pointer === e.pointerId) stopDrag();
  });
  document.addEventListener('lostpointercapture', e => {
    if (drag?.pointer === e.pointerId && (e.target === drag.node || e.target === document)) stopDrag();
  });
  window.addEventListener('blur', stopDrag);

  function openSheet(kind, day = state.day) {
    stopDrag();
    sheet = kind;
    reportDay = day;
    renderSheet();
    if (!$('sheet').open) $('sheet').showModal();
    $('sheetBody').scrollTop = 0;
    $('dismiss').focus({ preventScroll:true });
  }
  function closeSheet() {
    sheet = null;
    if ($('sheet').open) $('sheet').close();
  }
  const action=(key,fn,main=true)=>button(main?'primary':'secondary',t(key),fn,'do-'+key);
  const para=k=>'<p>'+t(k)+'</p>';
  const summary=(fee,rep)=>'<div class="sheetTotals"><span>'+icon('coin')+' '+t('nightFees',{n:fee})+
    '</span><span>'+icon('praise')+' '+t('nightPraise',{n:rep})+'</span></div>';
  function progress(){
    const goal=inn.targets(state);
    if(!goal)return '';
    return '<div class="targets">'+[state.cash,state.rep,inn.regulars(state)].map((x,i)=>
      '<span class="'+(x>=goal[i]?'met':'')+'">'+(x>=goal[i]?'✓ ':'')+
      t(['cash','praise','regular'][i])+' <b>'+x+'/'+goal[i]+'</b></span>').join('')+'</div>';
  }
  function resetView(){
    closeSheet();history=[];selected=message=null;
    save();render();
    if(!isDesk())openSheet(state.phase==='receipt'?'receipt':'final');
  }
  function fresh(){
    state=inn.create(state.mode);resetView();
    if(!classic())openSheet('forecast');
  }
  function switchMode(mode){
    const start=!slots[mode];
    if(state.mode===mode){closeSheet();return;}
    state=slots[mode]||inn.create(mode);
    resetView();
    if(start&&!classic())openSheet('forecast');
  }
  function settle(){
    if(!inn.settle(state))return;
    resetView();
  }
  function advance(){
    if(!inn.advance(state))return;
    resetView();
    if(isDesk()){
      if(state.day%7===0)openSheet('forecast');
      else $('card-'+inn.bookings(state)[0].id).focus({preventScroll:true});
    }
  }
  function receipt(day){
    const line=state.book[day];
    let result=summary(line.fee,line.praise);
    if(!classic()){
      const vals=[['cleaning',-line.cleaning],['fit',-line.build]];
      if(line.bill)vals.push(['contract',line.award],['bill',-line.bill]);
      vals.push(['net',line.net],['cash',line.balance]);
      result+='<div class="bill">'+vals.map(([k,n])=>'<div>'+t(k)+(k==='fit'&&line.order?' · '+inn.rooms[line.order.i]+' '+t(line.order.key):'')+
        '<b>'+signed(n)+'</b></div>').join('')+'</div>';
      result+='<p class="event">'+badge(inn.event(state,day))+t(inn.event(state,day)+'Rule')+'</p>';
      result+='<p>'+t('contract')+' · '+icon(line.contract)+t(line.contract==='pair'?'duo':line.contract)+
        ' '+line.count+'/'+inn.contracts[line.contract]+' · '+t('bill')+' '+(line.bill?'✓':inn.rent(state,day))+'</p>';
      if(line.bill){
        const week=state.book.slice(day-6,day+1);
        result+='<div class="weekSummary"><b>'+t('week',{n:inn.week(day)+1})+'</b> '+t('fees')+' '+inn.sum(week,'fee')+
          ' · '+t('cleaning')+' '+inn.sum(week,'cleaning')+' · '+t('fit')+' '+inn.sum(week,'build')+
          ' · '+t('net')+' '+signed(inn.sum(week,'net'))+'</div>';
      }
      result+=progress();
    }
    return result+line.entries.map(e=>{
      const details=e.details.map(d=>'<div class="detail'+(d.ok?'':' miss')+'">'+
        icon(d.ok?'check':'close')+t(d.reason,{name:d.friend?t(d.friend):''})+(d.ok?' +10':'')+'</div>').join('');
      return '<div class="guestRow"><div class="rowHead">'+portrait(e.id,e.praise)+'<b>'+t(e.id)+'</b><span>'+t('room',{n:e.room})+
        '</span><span class="price">'+icon('coin')+e.fee+' '+icon('praise')+e.praise+'</span></div>'+
        '<div class="detail">'+icon('coin')+t('rate',{n:inn.guests[e.id].rate})+'</div>'+details+
        Object.entries(e.tips).map(([k,v])=>'<div class="detail">'+icon('coin')+t(k)+' '+signed(v)+'</div>').join('')+
        (e.stamp?'<div class="detail stamp">♥ '+t('visits')+' '+e.stamp+(e.stamp===2?' · '+t('regular'):'')+'</div>':'')+'</div>';
    }).join('')+line.declined.map(d=>'<div class="guestRow"><b>'+t(d.id)+'</b><div class="detail miss">'+icon('close')+t(d.reason)+'</div></div>').join('');
  }
  function calendar(body){
    const today=state.day;
    if(classic()){
      body.innerHTML=inn.bookings(state,today+1).map(g=>'<div class="guestRow rowHead">'+portrait(g.id)+describe(g)+'</div>').join('');
      return;
    }
    const start=inn.week(today)*7, weather=inn.event(state);
    const count=(isDesk()?inn.preview(state):state.book.at(-1)).count;
    body.innerHTML='<p class="event">'+badge(weather)+t(weather)+' · '+t(weather+'Rule')+'</p>'+
      progress()+'<div class="weekSummary"><b>'+t('week',{n:inn.week(today)+1})+' · '+t('bill')+' −'+inn.rent(state)+'</b> · '+t('finance')+'</div>'+
      '<p>'+t(state.mode==='free'?'freeRule':'goalRule')+'</p>'+para('planRule');
    const options=document.createElement('div');
    options.className='options';body.append(options);
    for(const [k,n] of Object.entries(inn.contracts)){
      const active=k===state.contract;
      const b=button('choice',icon(k)+' '+t(k==='pair'?'duo':k)+'<br>'+(active?'✓ '+count+'/':'')+n,()=>{
        if(!active){change(()=>inn.sign(state,k));render();$('plan-'+k).focus({preventScroll:true});}
      },'plan-'+k);
      b.disabled=today!==start||!isDesk();
      b.setAttribute('aria-pressed',active);options.append(b);
    }
    for(let d=today;d<Math.min(start+8,inn.modes[state.mode]);d++){
      const node=document.createElement('details'),key=inn.event(state,d);
      const guests=inn.bookings(state,d);
      node.innerHTML='<summary>'+badge(key)+' '+t('day',{n:d+1})+' · '+t(key)+' <small>'+
        ['sun','quiet','pair'].map(w=>icon(w)+guests.filter(g=>g.wishes.includes(w)).length).join(' ')+'</small></summary>'+
        para(key+'Rule')+guests.map(g=>'<div class="rowHead guestRow">'+portrait(g.id)+describe(g)+'</div>').join('');
      if(d===today+1)node.open=true;
      body.append(node);
    }
  }
  function workshop(body){
    body.innerHTML='<div class="event">'+icon('coin')+' '+t('cash')+' '+(state.cash-inn.cost(state))+'</div>'+para('upgradeRule');
    const options=document.createElement('div');
    options.className='options upgrades';body.append(options);
    inn.rooms.forEach((room,i)=>{
      const b=button('choice',room+' '+traits(i),()=>{workRoom=i;renderSheet();$('pick-'+room).focus({preventScroll:true});},'pick-'+room);
      b.setAttribute('aria-pressed',i===workRoom);
      options.append(b);
    });
    if(state.order){
      body.insertAdjacentHTML('beforeend','<p class="weekSummary">'+roomName(state.order.i)+' · '+t(state.order.key)+' −'+inn.cost(state)+'</p>');
      body.append(action('undoBuy',()=>{change(()=>inn.fit(state,0,null));render();},false));
    }
    for(const [key,price] of Object.entries(inn.prices)){
      const active=state.fittings[workRoom]===key;
      const b=button('historyBtn upgrade',badge(key)+'<span><b>'+t(key)+'</b><br>'+t(key+'Rule')+'</span><b>'+
        (active?'✓':icon('coin')+price)+'</b>',()=>{
          if(change(()=>inn.fit(state,workRoom,key))){closeSheet();message={key};render();}
        },'buy-'+key);
      b.disabled=active||!!state.order||price>state.cash||(inn.east(workRoom)&&key==='skylight');
      body.append(b);
    }
  }
  function ledger(body){
    body.insertAdjacentHTML('beforeend','<p class="historyHint">'+t('history')+'</p>');
    state.book.forEach((night,i)=>{
      body.append(button('historyBtn','<strong>'+t('receipt',{n:i+1})+'</strong>'+icon('coin')+signed(night.net)+
        ' '+icon('praise')+night.praise+icon('forward'),()=>openSheet('receipt',i),'night-'+i));
    });
  }
  function linkRooms(body){
    const friend=inn.bookings(state).find(g=>g.id===selected).friend;
    const guest=(id,i,plan)=>{
      const fee=plan&&inn.charge(plan,i);
      const mark=fee?(fee.praise?'✓':'×'):icon('lock');
      return '<span>'+portrait(id,!!fee?.praise)+'<b>'+t(id)+'</b> · '+inn.rooms[i]+' '+mark+'</span>';
    };
    body.innerHTML=para('pairRule');
    for(const left of [0,1,3,4])for(const flip of [0,1]){
      const i=left+flip,j=left+1-flip;
      const plan=inn.pairedRooms(state,selected,i,j);
      const pick=button('pairOffer',guest(selected,i,plan)+guest(friend,j,plan),()=>{
        if(!plan||!isDesk())return;
        change(()=>{state.beds=plan.beds;return true;});
        closeSheet();message=selected=null;render();
      },'keys-'+i+'-'+j);
      pick.disabled=!plan||(inn.locate(state,selected)===i&&inn.locate(state,friend)===j);
      if(plan){
        const info=[i,j].map(k=>t(plan.beds[k].id)+' · '+roomName(k)+' · '+detailsText(inn.assessment(plan,k)));
        label(pick,info.join(' / '));
      }
      body.append(pick);
    }
  }
  function renderSheet(){
    const body=$('sheetBody'),actions=$('actions');
    const title=$('sheetTitle');
    $('sheet').dataset.sheet=sheet;
    actions.replaceChildren();
    body.replaceChildren();
    const close=()=>actions.append(action('close',closeSheet));
    title.textContent=['forecast','decline','receipt','final'].includes(sheet)?'':t(sheet);
    if(sheet==='linkRooms'){
      linkRooms(body);close();
    }else if(sheet==='modes'){
      body.innerHTML=para(volatile?'unsaved':'autoSave');
      for(const mode of Object.keys(inn.modes)){
        const slot=slots[mode];
        const b=button('historyBtn mode','<span><b>'+t(mode)+(slot?' · '+t('day',{n:slot.day+1}):'')+'</b><br>'+
          t(mode+'Info')+'</span>'+icon(mode===state.mode?'check':'forward'),()=>switchMode(mode),'mode-'+mode);
        b.setAttribute('aria-pressed',state.mode===mode);body.append(b);
      }
      close();
    }else if(sheet==='forecast'){
      title.textContent=classic()?GameQuality.t('tomorrow'):t('plan');
      calendar(body);close();
    }else if(sheet==='fit'){
      workshop(body);close();
    }else if(sheet==='album'){
      body.innerHTML=progress()+para('loveRule')+'<div class="album">'+Object.keys(inn.guests).map(id=>{
        const r=state.relations[id];
        return '<div class="rowHead">'+portrait(id,r?.visits>=2)+'<span><b>'+t(id)+'</b> '+(r?'♥'+r.visits:'—')+
          (r?'<br>'+icon('key')+' '+inn.rooms[r.home]:'')+'</span></div>';
      }).join('')+'</div>';
      if(state.book.length)ledger(body);close();
    }else if(sheet==='help'){
      const guide=[['key','helpMove'],['quiet','helpRooms'],['coin',classic()?'helpPay':'longPay']];
      if(!classic())guide.push(['book','planRule'],['praise','loveRule'],['key','upgradeRule'],['up','floors']);
      body.innerHTML=guide.map(([i,k])=>'<p class="guideLine">'+icon(i)+'<span>'+t(k)+'</span></p>').join('')+
        (classic()?'':['clear','rain','fair','snow','lantern'].map(k=>'<p class="event">'+badge(k)+t(k)+' · '+t(k+'Rule')+'</p>').join(''));
      actions.append(action('ok',closeSheet));
    }else if(sheet==='pause'){
      body.innerHTML=progress()+para(volatile?'unsaved':'autoSave');
      actions.append(action('resume',closeSheet));
    }else if(sheet==='restart'){
      body.textContent=t('discard');
      actions.append(action('close',closeSheet,false),action('restart',fresh));
    }else if(sheet==='decline'){
      title.textContent=t('declineTitle');
      body.innerHTML=para('willLeave')+'<p><b>'+inn.pending(state).map(g=>t(g.id)).join(' · ')+'</b></p>';
      actions.append(action('cancel',closeSheet,false),action('settleAnyway',settle));
    }else if(sheet==='receipt'){
      title.textContent=t('receipt',{n:reportDay+1});
      body.innerHTML=receipt(reportDay);
      if(state.phase==='done')actions.append(action(classic()?'final':'ledger',()=>openSheet('final')));
      else if(state.phase==='desk'||reportDay!==state.day)actions.append(action('album',()=>openSheet('album')));
      else{
        if(state.mode==='free')actions.append(action('finish',()=>openSheet('finish'),false));
        actions.append(action(inn.outcome(state)?classic()?'final':'ledger':'next',advance));
      }
    }else if(sheet==='finish'){
      body.textContent=t('endRun');
      actions.append(action('close',()=>openSheet('receipt'),false),action('finish',()=>{if(inn.finish(state))resetView();}));
    }else if(sheet==='final'){
      title.textContent=t(classic()?'final':state.result==='closed'?'ledger':state.result);
      body.innerHTML='<div class="salute">'+['sora','iris','reed','robin'].map(id=>portrait(id,['closed','won'].includes(state.result))).join('')+'</div>'+
        (classic()?summary(state.cash,state.rep):progress()+'<p class="weekSummary">'+t('day',{n:state.day+1})+' · '+t('cash')+
          ' '+state.cash+' · '+t('praise')+' '+state.rep+' · '+t('regular')+' '+inn.regulars(state)+'</p>'+
          (state.result==='missed'?para('goalRule'):state.result==='debt'?para('finance'):''));
      ledger(body);
      actions.append(action('modes',()=>openSheet('modes'),false),action(classic()?'replay':'restart',fresh));
    }
  }
  for(const k of ['modes','album','help','restart','pause'])$(k).onclick=()=>openSheet(k);
  $('quality-forecast').onclick=()=>openSheet('forecast');
  $('renovate').onclick=()=>openSheet('fit');
  $('pairRooms').onclick=()=>openSheet('linkRooms');
  $('undo').onclick=undo;
  $('dismiss').onclick=closeSheet;
  $('sheet').addEventListener('cancel',e=>{e.preventDefault();closeSheet();});
  $('sheet').addEventListener('click',e=>{
    if(e.target!==$('sheet'))return;
    const r=$('sheet').getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet();
  });
  $('confirm').onclick=()=>{
    if(!isDesk())return openSheet(state.phase==='done'?'final':'receipt');
    if(inn.pending(state).length)openSheet('decline');else settle();
  };
  document.addEventListener('keydown',e=>{
    if(sheet)return;
    if(e.key==='Escape'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat){e.preventDefault();if(selected){selected=message=null;render();}else openSheet('pause');}
    if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}
  });
  window.addEventListener('boopland:languagechange',()=>{stopDrag();render();});
  window.addEventListener('pagehide',stopDrag);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopDrag();if(!sheet&&isDesk())openSheet('pause');}});
  load();resetView();
})();
