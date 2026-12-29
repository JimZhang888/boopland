(() => {
  'use strict';
  const {routes,begin,legOf,move,sail,play,solve,balance,waiting,seats,weights}=Ferry;
  const $=id=>document.getElementById(id);
  const t=(key,args)=>BooplandI18n.t('animal-ferry.'+key,args);
  const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const canvas=$('boatView'), sheet=$('sheet'), scene=FerryScene.build(canvas);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const key='boopland.animal-ferry.v1';
  const count=routes.length;
  let memoryOnly=false;
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    levels:['drafts'],
    merge(next,other,before){
      next.stars.forEach((v,i)=>{
        const n=other.stars?.[i];
        if([1,2,3].includes(n))next.stars[i]=Math.max(v,n);
      });
      if(next.number===before.number&&other.number===next.number&&next.assisted===before.assisted&&
          JSON.stringify(next.log)===JSON.stringify(before.log)&&Array.isArray(other.log)&&other.log.length<=10000){
        next.log=other.log;
        next.planned=other.planned;
        next.assisted=other.assisted===true;
      }
    }
  });
  function storage(){return window.BooplandFeed?.storage ?? localProgress;}
  function read() {
    try {return JSON.parse(storage().getItem(key))||{};} catch {memoryOnly=true;return {};}
  }
  const saved=read();
  const score=Array.from({length:count},(_,i)=>[1,2,3].includes(saved.stars?.[i])?saved.stars[i]:0);
  let number=window.BooplandFeed?.pick(count) ?? (Number.isInteger(saved.number)&&routes[saved.number]?saved.number:0);
  let route=routes[number], s=begin(route), history=[],log=[], assisted=false, sound=saved.sound!==false;
  let leg,values,pending,selected='',tip=-1,over=-1,keyboard=-1,note=null,drag=null;
  let planned=[],draft=[],cursor=0,rider='';
  let modal='',trip=null,jump=null,pose=null,clock=0,frameId=0,previous=0,actx;
  function completed(){return s.step===route.legs.length;}
  const drafts=routes.map((_,i)=>{
    const d=saved.drafts?.[i];
    return Array.isArray(d?.log)&&d.log.length<=10000?{log:d.log,assisted:d.assisted===true,planned:d.planned}:null;
  });
  function save(setting) {
    drafts[number]=!completed()&&(log.length||assisted||planned.length)?{log,assisted,planned}:null;
    try{storage().setItem(key,JSON.stringify({number,log,planned,stars:score,sound,assisted,drafts}),setting);memoryOnly=false;}
    catch{memoryOnly=true;}
  }
  function restore(source) {
    if(!Array.isArray(source?.log))return;
    for(const op of source.log.slice(0,10000)) {
      const next=play(route,s,op);
      if(!next)break;
      log.push(op);history.push(s);s=next;
    }
    assisted=source.assisted===true;
    if(Ferry.rehearse(route,s,source.planned))planned=source.planned.slice();
  }
  // Small, non-musical contact sounds.
  function tick(type=0) {
    if(!sound||document.hidden)return;
    try{
      if(!actx)actx=new AudioContext();
      if(actx.state==='suspended')actx.resume().catch(()=>{});
      const osc=actx.createOscillator(), vol=actx.createGain(),now=actx.currentTime;
      const [start,end,len]=[[470,270,.075],[292,560,.115],[162,83,.21],[350,810,.24]][type];
      osc.type=type===2?'triangle':'sine';osc.frequency.setValueAtTime(start,now);
      osc.frequency.exponentialRampToValueAtTime(end,now+len);
      vol.gain.setValueAtTime(.001,now);vol.gain.linearRampToValueAtTime(.064,now+.008);
      vol.gain.exponentialRampToValueAtTime(.0001,now+len);
      osc.connect(vol);vol.connect(actx.destination);osc.start();osc.stop(now+len+.01);
    }catch{}
  }
  function face(id) {
    const c=document.createElement('canvas');c.className='portrait';
    c.setAttribute('aria-label',t(id));c.setAttribute('role','img');
    Puppets.icon(c,id);return c;
  }
  function faces(parent,ids) {
    for(const a of ids)parent.append(face(a));
  }
  function weather(l) {
    const {wx:x,wz:z}=l;
    return x||z?'<em>'+(x?(x>0?'→':'←')+Math.abs(x):'')+' '+(z?(z>0?'↓':'↑')+Math.abs(z):'')+'</em>':icon('wave');
  }
  function label(el,title) {el.title=title;el.setAttribute('aria-label',title);}
  function updateHeader(){
    $('route').innerHTML=String(number+1).padStart(2,'0')+'<span> / '+count+'</span>';
    label($('levels'),t('levels')+' '+(number+1));
    $('audio').innerHTML=icon(sound?'sound':'mute');label($('audio'),t('audio'));
    $('audio').setAttribute('aria-pressed',String(sound));
  }
  function paintPanel() {
    updateHeader();
    $('stop').innerHTML=(planned.length?'✓ ':'✎ ')+t('plan')+'<b>'+Math.min(s.step+1,route.legs.length)+' / '+route.legs.length+'</b>';
    $('out').innerHTML=t('off')+'<b></b>';
    faces($('out').lastChild,leg.off);
    $('weather').innerHTML=t('wave')+'<b>'+weather(leg)+'</b>';
    $('allowance').innerHTML=icon('swap')+t(s.step?'moves':'free',{n:leg.limit-s.used});
    $('undoOp').disabled=(!history.length&&!selected)||!!trip;
    $('restart').disabled=$('hint').disabled=$('levels').disabled=$('plan').disabled=$('manual').disabled=!!trip;
    $('sail').innerHTML=icon(trip?'pause':'boat')+'<span>'+t(trip?'pause':'sail')+'</span>';
    $('sail').dataset.kind=trip?'':pending.length?'wait':values.min<0?'bad':'';
    $('passengers').replaceChildren();
    for(const a of leg.ids) {
      const b=document.createElement('button');
      b.dataset.id=a;b.className='rider'+(pending.includes(a)?' wait':'');
      b.innerHTML='<b>'+weights[a]+'</b>';b.prepend(face(a));
      b.setAttribute('aria-pressed',String(selected===a));b.disabled=!!trip;
      label(b,t(a)+' · '+weights[a]+(pending.includes(a)?' · '+t('on'):''));
      b.onclick=e=>{if(!e.detail)pick(a);};
      $('passengers').append(b);
    }
    $('srSeats').replaceChildren();
    for(const i of seats) {
      const b=document.createElement('button');
      const a=s.board[i];
      b.textContent=t('place',{i:i+1,a:a==='.'?t('empty'):t(a)+' '+weights[a]});
      b.tabIndex=-1;b.onclick=()=>tapSeat(i);
      $('srSeats').append(b);
    }
    message();
  }
  function message() {
    let msg=note;
    if(!msg) {
      if(trip)msg=[trip.fail?'wet':'sail',trip.fail?'bad':''];
      else if(selected)msg=pending.includes(selected)?['seat','',{a:t(selected)}]:['change',''];
      else if(!log.length&&[1,3,7,10].includes(number))msg=['intro'+number,'tip',{a:t(pending[0])}];
      else if(pending.length)msg=['board','tip',{a:t(pending[0])}];
      else if(values.min<0)msg=['risk','bad'];
      else msg=['ready',''];
    }
    $('speech').dataset.kind=msg[1]||'';
    $('speech').textContent=t(msg[0],msg[2]);
  }
  function resetPick(){
    note=null;selected='';tip=-1;over=-1;drag=null;$('ghost').hidden=true;
  }
  function sync() {
    leg=legOf(route,s)||route.legs.at(-1);
    const board=completed()?history.at(-1).board:s.board;
    values=balance(leg,board);pending=waiting(leg,board);
    resetPick();paintPanel();save();wake();
  }
  function start(i,draft) {
    close();number=i;route=routes[i];s=begin(route);
    log=[];history=[];planned=[];assisted=false;trip=null;pose=null;jump=null;keyboard=-1;
    restore(draft);
    sync();
  }
  function pick(a) {
    if(trip||modal)return;
    const old=selected;resetPick();
    if(a==='x') note=['fixed','tip'];
    else if(a && a!=='.' && old!==a) selected=a;
    tick();paintPanel();wake();
  }
  function put(a,i) {
    if(i<0||!a||s.board[i]===a||modal||trip)return;
    const next=move(route,s,a,i);
    if(!next) {
      note=s.board[i]==='x'?['fixed','tip']:pending.includes(a)?['seat','tip',{a:t(a)}]:['limit','bad'];
      message();tick(2);wake();return;
    }
    const from={[a]:s.board.indexOf(a)};
    if(s.board[i]!=='.')from[s.board[i]]=i;
    planned=[];
    jump={from,p:0};history.push(s);log.push(a+i);s=next;
    sync();tick(values.min<0?0:1);
  }
  function tapSeat(i){
    if(i<0||trip||modal)return;
    const a=s.board[i];
    if(selected&&selected!==a)put(selected,i);
    else if(a==='.'&&pending.length)put(pending[0],i);
    else pick(a);
  }
  function undo() {
    if(trip||modal)return;
    if(history.length){
      s=history.pop();log.pop();jump=null;planned=[];
    }
    tick();sync();
  }
  function advise() {
    if(trip||modal)return;
    assisted=true;resetPick();save();
    const path=solve(route,s,1)||solve(route,s);
    if(!path)note=[log.at(-1)==='>'?'rewind2':'rewind','tip'];
    else if(path[0]==='>')note=['good',''];
    else {
      selected=path[0][0];tip=+path[0][1];
      note=['suggest','tip',{a:t(selected)}];
    }
    tick(1);paintPanel();wake();
  }
  function go() {
    if(modal)return;
    if(trip){open('paused');return;}
    if(pending.length){resetPick();selected=pending[0];note=['seat','tip',{a:t(selected)}];paintPanel();tick(2);wake();return;}
    resetPick();
    trip={p:0,fail:values.min<0};keyboard=-1;previous=0;
    tick(trip.fail?2:1);paintPanel();wake();
  }
  function land() {
    trip=null;
    const next=sail(route,s);
    if(!next){paintPanel();open('wet');return;}
    planned=planned[0]==='>'?planned.slice(1):[];
    history.push(s);log.push('>');s=next;
    if(completed()) {
      score[number]=Math.max(score[number],stars());
      paintPanel();save();tick(3);open('win');
    }else {sync();tick(1);}
  }
  function stars(){return 1+Number(s.record.every(n=>n>=1))+Number(!assisted);}
  function badges(n) {
    return '<div class="stars">'+[1,2,3].map(i=>'<svg class="'+(i<=n?'won':'')+'"><use href="#star"/></svg>').join('')+'</div>';
  }
  function action(text,fn,main=false) {
    const el=document.createElement('button');el.textContent=t(text);
    if(main)el.className='primary';el.onclick=fn;$('sheetFoot').append(el);
  }
  const endOfLeg=(ops,from=0)=>{
    const stop=ops.indexOf('>',from);
    return stop<0?ops.length:stop;
  };
  function planner(parent){
    const chart=document.createElement('section');
    chart.className='rehearsal';parent.append(chart);
    const demo=Ferry.rehearse(route,s,draft)[cursor],leg=legOf(route,demo);
    const values=balance(leg,demo.board),pending=waiting(leg,demo.board);
    const info=document.createElement('p');
    info.className='faces';
    info.innerHTML='<strong>'+t('stop')+' '+(demo.step+1)+'/'+route.legs.length+'</strong> '+weather(leg)+' · '+t(demo.step?'moves':'free',{n:leg.limit-demo.used})+' · '+t('off');
    faces(info,leg.off);chart.append(info);
    const board=document.createElement('div');board.className='plan-seats';
    function refresh(){open('plan');}
    function choose(a){rider=rider===a?'':a;refresh();}
    for(const i of seats){
      const a=demo.board[i],seat=document.createElement('button');
      seat.dataset.seat=i;seat.setAttribute('aria-pressed',String(rider===a));
      label(seat,t('place',{i:i+1,a:a==='.'?t('empty'):t(a)+' '+weights[a]}));
      if(a==='.')seat.textContent='·';
      else if(a==='x')seat.textContent='▣ 3';
      else seat.append(face(a),String(weights[a]));
      const corner=Ferry.corners.indexOf(i);
      if(corner!==-1){
        const mark=document.createElement('small');mark.textContent=values.heights[corner];
        mark.className=values.heights[corner]<0?'low':'safe';seat.append(mark);
      }
      const next=rider&&move(route,demo,rider,i);
      seat.disabled=a==='x'||!!rider&&a!==rider&&!next;
      seat.onclick=()=>{
        if(next&&cursor<300){draft=draft.slice(0,cursor);draft.push(rider+i);cursor++;rider='';refresh();}
        else if(a!=='.'&&a!=='x')choose(a);
      };
      board.append(seat);
    }
    chart.append(board);
    const queue=document.createElement('div');queue.className='plan-queue';
    for(const a of pending){
      const b=document.createElement('button');b.dataset.rider=a;
      b.append(face(a),String(weights[a]));b.setAttribute('aria-pressed',String(rider===a));
      b.onclick=()=>choose(a);queue.append(b);
    }
    if(pending.length)chart.append(queue);
    const text=document.createElement('p');text.className='note';text.textContent=t('planInfo');chart.append(text);
    const buttons=document.createElement('div');buttons.className='plan-buttons';chart.append(buttons);
    function command(key,fn,locked){
      const b=document.createElement('button');b.id='plan-'+key;b.disabled=locked;b.textContent=t(key);b.onclick=fn;buttons.append(b);
    }
    command('undo',()=>{
      if(rider)rider='';
      else {cursor--;draft=draft.slice(0,cursor);}
      refresh();
    },!rider&&!cursor);
    if(demo.step+1<route.legs.length)command('simulate',()=>{
      if(cursor===draft.length)draft.push('>');
      cursor=endOfLeg(draft,cursor+1);rider='';refresh();
    },cursor>=300||!sail(route,demo));
    command('useSeats',()=>{
      const n=endOfLeg(draft);
      const states=Ferry.rehearse(route,s,draft);
      // Apply only submitted seat moves. The player still launches every leg.
      history.push(...states.slice(0,n));log.push(...draft.slice(0,n));s=states[n];
      planned=draft.slice(n);jump=null;close();sync();tick();
    },false);
  }
  function open(mode) {
    if(mode==='plan'&&modal!=='plan'){
      draft=planned.slice();cursor=endOfLeg(draft);rider='';
    }
    modal=mode;drag=null;over=-1;$('ghost').hidden=true;
    const body=$('sheetBody');
    body.replaceChildren();$('sheetFoot').replaceChildren();
    $('closeSheet').hidden=mode==='win';
    $('exit').hidden=mode!=='win';
    $('sheetTitle').textContent=t(mode==='win'&&score.every(Boolean)?'all':mode);
    if(mode==='help'){
      body.innerHTML=['how1','how2','how3','how4'].map(k=>'<p>'+t(k)+'</p>').join('')+
        '<h3>'+t('badges')+'</h3><p>'+['arrive','margin','alone'].map(k=>t(k)).join(' · ')+'</p><p class="note">'+t('keys')+'</p>';
    }else if(mode==='plan'){
      planner(body);
      const grid=document.createElement('div');grid.className='chart';
      for(const title of ['stop','on','off','wave']){
        const b=document.createElement('b');b.textContent=t(title);grid.append(b);
      }
      route.legs.forEach((l,i)=>{
        const cells=Array.from({length:4},()=>document.createElement('div'));
        cells[0].textContent=i+1;
        faces(cells[1],l.on);faces(cells[2],l.off);cells[3].innerHTML=weather(l);
        cells.forEach(el=>el.className='faces'+(i===s.step+draft.slice(0,cursor).filter(op=>op==='>').length?' current':''));
        grid.append(...cells);
      });
      body.append(grid);
      const p=document.createElement('p');p.className='note';p.textContent=t('how3')+' '+t('how4');body.append(p);
    }else if(mode==='levels'){
      body.innerHTML='<p>'+t('complete',{n:score.filter(Boolean).length})+'</p><div id="levelList"></div>';
      score.forEach((n,i)=>{
        const el=document.createElement('button');
        el.innerHTML=(i+1)+badges(n);el.setAttribute('aria-current',String(i===number));
        if(drafts[i])el.dataset.resume='';
        label(el,(i+1)+' · '+n+'/3'+(drafts[i]?' · '+t('inProgress'):''));
        el.onclick=()=>i===number&&!completed()?close():start(i,drafts[i]);
        $('levelList').append(el);
      });
      const p=document.createElement('p');p.className='note';
      p.textContent=window.BooplandFeed?.saveNote || (memoryOnly?t('nosave'):'');body.append(p);
    }else if(mode==='restart'){
      body.textContent=t('confirm');action('cancel',close);action('restart',()=>start(number),true);
    }else if(mode==='paused'){
      action('resume',close,true);
    }else if(mode==='wet'){
      body.textContent=t('why',{n:values.min});
      action('hint',()=>{close();advise();});action('retry',close,true);
    }else if(mode==='win'){
      body.innerHTML=badges(stars())+'<div class="summary"></div>';
      faces(body.querySelector('.summary'),[...new Set(route.legs.map(l=>l.off).join(''))].join(''));
      for(const [k,ok] of [['arrive',true],['margin',Math.min(...s.record)>0],['alone',!assisted]]) {
        const row=document.createElement('div');row.className='result';
        row.innerHTML=t(k)+'<b>'+(ok?'✓':'—')+'</b>';body.append(row);
      }
      action('again',()=>start(number));
      if(number===count-1)action('levels',()=>open('levels'),true);
      else action('next',()=>start(number+1,drafts[number+1]),true);
    }
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
    if(mode==='win')$('sheetFoot').lastChild.focus({preventScroll:true});
  }
  function close() {
    if(!modal)return;
    modal='';sheet.close();previous=0;wake();
  }
  function dismiss() {
    if(completed()){if(modal!=='win')open('win');return;}
    close();
  }
  $('closeSheet').onclick=dismiss;
  sheet.oncancel=e=>{e.preventDefault();dismiss();};
  sheet.addEventListener('click',e=>{
    if(e.target===sheet){
      const r=sheet.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
    }
  });
  for(const [id,k] of [['manual','help'],['plan','plan'],['levels','levels'],['restart','restart']]){
    $(id).onclick=()=>open(k);
  }
  $('audio').onclick=()=>{sound=!sound;save('sound');updateHeader();if(sound)tick();};
  $('undoOp').onclick=undo;$('sail').onclick=go;$('hint').onclick=advise;
  const locate=(e,drop=false)=>{
    const r=canvas.getBoundingClientRect();
    return scene.hit(e.clientX-r.left,e.clientY-r.top,drop);
  };
  function pointerStart(e) {
    if(modal||trip||drag||e.button!==0||!e.isPrimary)return;
    const button=e.target.closest('.rider');
    if(!button&&e.target!==canvas)return;
    keyboard=-1;
    const i=button?-1:locate(e),id=button?button.dataset.id:s.board[i];
    if(!button&&i<0)return;
    const a=id==='x'?'':id==='.'?selected||pending[0]:id;
    drag={x:e.clientX,y:e.clientY,i,a:button?button.dataset.id:a,token:e.pointerId,active:false};
    e.target.setPointerCapture(e.pointerId);
    e.preventDefault();wake();
  }
  function pointerMove(e){
    if(!drag||drag.token!==e.pointerId||!drag.a||trip||modal)return;
    if(!drag.active){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      drag.active=true;
      const g=$('ghost');
      const c=g.getContext('2d');c.clearRect(0,0,220,220);
      Puppets.draw(c,drag.a,110,211,203,{mood:1});
      g.hidden=false;
    }
    $('ghost').style.transform='translate(-50%,-82%)';
    $('ghost').style.left=e.clientX+'px';$('ghost').style.top=e.clientY+'px';
    over=locate(e,true);wake();
  }
  function pointerUp(e){
    if(!drag||drag.token!==e.pointerId)return;
    const d=drag;
    drag=null;over=-1;$('ghost').hidden=true;
    if(e.type==='pointerup'){
      if(d.active)put(d.a,locate(e,true));
      else if(d.i<0)pick(d.a);
      else tapSeat(d.i);
    }
    wake();
  }
  document.addEventListener('pointerdown',pointerStart);
  document.addEventListener('pointermove',pointerMove);
  document.addEventListener('pointerup',pointerUp);
  document.addEventListener('pointercancel',pointerUp);
  // A fast drop can start a browser fling and swallow the first tap on Sail.
  // Consume motion only on the two drag surfaces, leaving taps and menus alone.
  function consumeDrag(e){
    if(drag && e.cancelable)e.preventDefault();
  }
  for(const surface of [canvas,$('passengers')]){
    surface.addEventListener('touchmove',consumeDrag,{passive:false});
  }
  window.addEventListener('keydown',e=>{
    if(modal||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Escape'){
      if(trip){
        // Keep this press from immediately cancelling the new pause dialog.
        e.preventDefault();
        open('paused');
      }else pick('');
      return;
    }
    if(trip)return;
    if(e.key.toLowerCase()==='z'){undo();return;}
    if(e.key.startsWith('Arrow')){
      e.preventDefault();canvas.focus({preventScroll:true});
      if(keyboard<0)keyboard=4;
      else {
        const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
        const i=keyboard+n;
        if(i>=0&&i<=8&&(Math.abs(n)===3||Math.floor(i/3)===Math.floor(keyboard/3)))keyboard=i;
      }
      wake();
    }
    if((e.key==='Enter'||e.key===' ')&&e.target===canvas){
      e.preventDefault();if(!e.repeat)tapSeat(keyboard<0?4:keyboard);
    }
  });
  canvas.onblur=()=>{keyboard=-1;wake();};
  function draw(dt=0) {
    const motion=!reduced.matches;
    if(motion)clock+=dt;
    if(jump){
      jump.p+=motion?dt/.32:1;
      if(jump.p>=1)jump=null;
    }
    if(trip) {
      trip.p+=dt/(motion?trip.fail?.8:1.25:.22);
      if(trip.p>=1)land();
    }
    const selectedId=drag?.active?drag.a:selected;
    const preview=over>=0?move(route,s,selectedId,over):null;
    const readings=preview?balance(leg,preview.board):values;
    const travel=trip&&!trip.fail&&motion?Math.sin(trip.p*Math.PI):0;
    const fail=trip?.fail;
    if(!pose||!motion)pose={x:values.x,z:values.z,base:values.base};
    const speed=1-Math.exp(-dt*10);
    for(const key of ['x','z','base']){
      const target=values[key]*(fail&&key!=='base'?1.55:1);
      pose[key]+=(target-pose[key])*speed;
    }
    scene.render({time:clock,board:completed()?history.at(-1).board:s.board,values:readings,
      selected:selectedId,target:preview?over:-1,tip,keyboard,motion:+motion,travel,pose,jump,fail,
      waveX:leg.wx,waveZ:leg.wz,depart:travel?leg.off:'',progress:trip?.p});
  }
  function frame(now) {
    frameId=0;
    if(document.hidden||modal)return;
    const elapsed=previous?now-previous:0;
    // Some embedded browsers suspend animation without a visibility event.
    if(trip && elapsed>800){open('paused');return;}
    if(elapsed>0 && elapsed<31&&!trip&&!jump&&!drag){wake();return;}
    previous=now;
    draw(Math.min(.06,elapsed/1000));
    if(!reduced.matches||trip||jump)wake();
  }
  function wake(){if(!frameId&&!document.hidden&&!modal)frameId=requestAnimationFrame(frame);}
  function background() {
    if(frameId)cancelAnimationFrame(frameId);
    frameId=0;previous=0;drag=null;over=-1;$('ghost').hidden=true;
    if(trip&&!modal)open('paused');
    save();
  }
  function resize(){scene.resize();draw();wake();}
  document.addEventListener('visibilitychange',()=>document.hidden?background():wake());
  document.addEventListener('freeze',background);
  document.addEventListener('resume',wake);
  window.addEventListener('blur',()=>{if(trip&&!modal)open('paused');});
  window.addEventListener('pagehide',background);
  window.addEventListener('pageshow',wake);
  window.addEventListener('boopland:languagechange',()=>{
    resetPick();paintPanel();if(modal)open(modal);wake();
  });
  reduced.addEventListener?.('change',wake);
  $('paper').style.backgroundImage='url("'+FerryScene.paper()+'")';
  restore(saved);sync();resize();
  if(completed())open('win');
  new ResizeObserver(resize).observe(canvas);
})();
