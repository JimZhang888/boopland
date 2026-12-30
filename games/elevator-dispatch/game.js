(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('elevator-dispatch.'+key,values);
  const {Shift,count,today,modes,marks,planFor}=ElevatorDispatch;
  const svgNS='http://www.w3.org/2000/svg';
  const storageKey='boopland:elevator-dispatch:v1';
  const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({
    settings:{speed:[1,2],auto:[false,true],mode:modes},
    levels:['sessions'],
    merge(next,other,before) {
      if(other.v!==1)return;
      const day=today(), current=other.sessions?.[day];
      if(current && JSON.stringify(next.sessions[day])===JSON.stringify(before.sessions?.[day])){
        const active=Shift.restore(current);
        if(active?.index===count && active.date===day)next.sessions[day]=current;
      }
      if(other.current===day && next.current.length===10 && next.current!==day)next.current=day;
      for(const [id,record] of Object.entries(other.book||{})) {
        if(!validRecord(id,record))continue;
        const previous=next.book[id];
        if(!previous||record.stars>previous.stars||record.stars===previous.stars&&record.score>previous.score)
          next.book[id]=record;
      }
      trimDays(next.book);
    }
  });
  const people=new Map();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const pad=n=>String(n).padStart(2,'0');
  const symbol=p=>p.size===2?'+':p.rush?'!':'';
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const rider=p=>'./rider-'+(p.rush?1:p.size===2?0:p.id%3)+'.webp';
  const name=i=>t(i===count?'daily':'shift'+(i+1));
  const day=i=>t('day',{n:1+Math.floor(i/3)});
  const key=(i,date=today())=>i===count?date:String(i);
  const here=()=>key(shift.index,shift.date);
  const seatLabel=p=>p.to+symbol(p);
  const forecast=w=>w[1]+'→'+w.slice(2).join('·');
  const remaining=at=>'+'+Math.ceil(at-shift.now)+'s';
  let shift=new Shift(window.BooplandFeed?.pick(count) ?? 0), book={}, previous={}, sessions={}, volatile=false;
  let mode='all', speed=1, auto=false, modal='', returnFocus, previousModal='';
  let draft=[],draftMode,planError='',draftTarget=0,flash=null;
  let requestId=0,lastFrame=null,lastPaint=-Infinity,lastSave=0;
  let drawingWidth=1,routeSignature='',cabinSignature='',signalSignature='',paintedStops=0;

  function validRecord(id,record) {
    if(!/^(?:[0-9]|1[0-4]|\d{4}-\d{2}-\d{2})$/.test(id)) return false;
    const plan=planFor(id.length===10?count:Number(id),id);
    return record && ['stars','score','delivered','left','best'].every(k=>Number.isInteger(record[k])) &&
      record.stars>=0 && record.stars<=3 && record.left>=0 && record.delivered>=0 &&
      record.left+record.delivered===plan.total && record.best>=0 && record.best<=record.delivered &&
      record.score<=20*record.delivered-5*record.left && record.score>=10*record.delivered-5*record.left;
  }
  function trimDays(log) {
    const days=Object.keys(log).filter(k=>k.length===10).sort();
    while(days.length>31) delete log[days.shift()];
  }
  function load() {
    let saved;
    try { saved=storage.getItem(storageKey); } catch { volatile=true; }
    if(!saved) return;
    try {
      const data=JSON.parse(saved);
      if(data?.v!==1) return;
      for(const [id,record] of Object.entries(data.book||{})) if(validRecord(id,record)) book[id]=record;
      for(const [id,dataSlot] of Object.entries(data.sessions||{})) {
        if(!/^(?:[0-9]|1[0-4])$/.test(id)&&id!==today()) continue;
        const s=Shift.restore(dataSlot);
        if(s&&key(s.index,s.date)===id&&(!s.done||id===data.current)) sessions[id]=s;
      }
      if(Object.hasOwn(sessions,data.current)) shift=sessions[data.current];
      if(data.speed===2) speed=2;
      auto=data.auto===true;
      if(modes.includes(data.mode)) mode=data.mode;
    } catch { /* A malformed private save cannot affect shared preferences. */ }
  }
  function save(setting,checkpoint=false) {
    lastSave=shift.now;
    sessions[here()]=shift;
    const slots={};
    for(const [id,s] of Object.entries(sessions)) {
      if(s===shift||s.started&&!s.done) slots[id]=s.save();
    }
    trimDays(book);
    try {
      if(checkpoint&&storage.canCheckpoint?.(storageKey)===false)return;
      storage.setItem(storageKey,JSON.stringify({v:1,current:here(),sessions:slots,book,speed,auto,mode}),setting);
      volatile=false;
    }
    catch { volatile=true; }
  }
  function finish() {
    const report=shift.report(), id=here(), old=book[id];
    previous[id]=old;
    if(!old||report.stars>old.stars||report.stars===old.stars&&report.score>old.score) book[id]=report;
    save();
    showModal('report');
  }
  function element(tag,attrs={}) {
    const el=document.createElementNS(svgNS,tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    return el;
  }
  function html(tag,value,css) {
    const node=document.createElement(tag);
    if(value!==undefined) node.textContent=value;
    if(css) node.className=css;
    return node;
  }
  function button(value,onClick,css,label) {
    const b=html('button',value,css);
    b.onclick=onClick;
    if(label) { b.title=label; b.setAttribute('aria-label',label); }
    return b;
  }
  function write(node,value) { if(node.textContent!==String(value)) node.textContent=value; }
  function personFigure(p) {
    const group=element('g'),title=element('title');
    const body=element('g',{class:'figure'});
    body.append(element('ellipse',{cx:0,cy:-1,rx:17,ry:3,fill:'#66442435'}),
      element('image',{href:rider(p),x:-18,y:-48,width:36,height:48,preserveAspectRatio:'xMidYMax meet'}));
    if(p.size===2) {
      const luggage=element('g',{fill:'#cb8851',stroke:'#704928','stroke-linecap':'round','stroke-width':1.6});
      luggage.append(element('path',{d:'M10-17l18-1 1 15L10-2zM16-17v-4h6v3'}),
        element('path',{d:'M14-16v12m10-13v12m-11 2v2m12-2v2M12-14h14',stroke:'#805537'}),
        element('path',{d:'M19-13l5 1-1 5-5-1z',fill:'#fff1cf'}));
      body.append(luggage);
    }
    const tag=element('path',{d:'M-20-69Q-20-73-16-73H16Q20-73 20-69V-53Q20-49 16-49H3L0-45-4-49H-16Q-20-49-20-53Z',
      fill:p.rush?'#ffd3b2':p.size===2?'#ffe7ae':p.to>p.from?'#fffbdf':'#e1f1ea',stroke:'#755a3b','stroke-width':1.5});
    const label=element('text',{x:0,y:-54,'text-anchor':'middle',fill:'#314138','font-size':21,'font-weight':750});
    label.textContent=symbol(p)?seatLabel(p):(p.to>p.from?'↑':'↓')+p.to;
    const base=element('rect',{x:-18,y:1,width:36,height:5,rx:2,fill:'#f4ebcf'});
    const bar=element('rect',{x:-18,y:1,height:5,rx:2});
    const warning=element('text',{x:-3,y:-13,'font-size':19,'font-weight':800,fill:'#9d3420',stroke:'#fff4ca','stroke-width':4,'paint-order':'stroke'});
    group.append(title,body,tag,label,base,bar,warning);
    $('people').append(group);
    return {group,title,bar,warning,body};
  }
  function drawFloor() {
    const visible=new Set(), desc=[];
    for(let f=1;f<=5;f++) {
      const line=shift.waiting[f];
      const spacing=Math.min(61,345*drawingWidth/Math.max(1,line.length-1));
      line.forEach((p,i)=>{
        visible.add(p.id);
        if(!people.has(p.id)) people.set(p.id,personFigure(p));
        const figure=people.get(p.id);
        const ratio=Math.max(0,(p.deadline-shift.now)/p.patience);
        const x=249*drawingWidth+i*spacing;
        figure.group.setAttribute('transform','translate('+x+' '+(146+(5-f)*80)+') scale('+Math.min(1,spacing/42)+')');
        figure.bar.setAttribute('width',36*ratio);
        figure.bar.setAttribute('fill',ratio<.25?'#a44225':'#376347');
        const sec=Math.ceil(p.deadline-shift.now);
        write(figure.warning,ratio<.25?sec:'');
        figure.body.classList.toggle('hurry',ratio<.25);
        const info=t('passenger',{n:f,to:p.to,sec})+symbol(p);
        write(figure.title,info);
        desc.push(info);
      });
    }
    for(const [id,fig] of people) if(!visible.has(id)) {
      if(shift.riders.some(p=>p.id===id)&&!reduce.matches) {
        const ghost=fig.body.cloneNode(true), pos=fig.group.transform.baseVal[0].matrix;
        ghost.classList.remove('hurry');
        $('effects').append(ghost);
        const end=154*drawingWidth;
        const motion=ghost.animate([{transform:'translate('+pos.e+'px,'+pos.f+'px)'},{transform:'translate('+end+'px,'+pos.f+'px)',opacity:.1}],{duration:320,easing:'ease-in'});
        motion.onfinish=()=>ghost.remove();
      }
      fig.group.remove(); people.delete(id);
    }
    write($('scene-desc'),[t('scene',{f:shift.floor,n:visible.size}),...desc].join(' · '));
    const e=shift.event();
    const sig=[shift.trip?.to,shift.floor,e,shift.riders.map(p=>p.to),drawingWidth].join(':');
    if(sig!==signalSignature) {
      signalSignature=sig;
      $('signals').replaceChildren();
      for(let f=1;f<=5;f++) {
        const blocked=e?.[2]==='block'&&e[3]===f;
        const exit=shift.riders.some(p=>p.to===f), target=shift.trip?.to===f;
        if(!exit&&!blocked&&!target) continue;
        const marker=element('g',{transform:'translate('+(30*drawingWidth)+' '+(112+80*(5-f))+')'});
        marker.append(element('circle',{r:15,fill:blocked?'#af5138':target?'#b17427':'#497663',stroke:'#fff5d8','stroke-width':2}));
        const text=element('text',{'text-anchor':'middle',y:7,fill:'#fff5df','font-size':21,'font-weight':700});
        text.textContent=blocked?'×':target?'▸':'↗';
        marker.append(text); $('signals').append(marker);
      }
    }
    if(shift.log.length!==paintedStops) {
      paintedStops=shift.log.length;
      const stop=shift.log.at(-1);
      if(stop&&!reduce.matches) {
        const note=element('text',{x:158*drawingWidth,y:127+(5-stop.to)*80,fill:'#374932',stroke:'#fff1cc','stroke-width':5,'paint-order':'stroke','font-size':22,'font-weight':750,'text-anchor':'middle'});
        note.textContent=stop.blocked?'×':(stop.out?'−'+stop.out+' ':'')+(stop.in?'+'+stop.in:'');
        $('effects').append(note);
        note.animate([{transform:'translateY(0)'},{transform:'translateY(-35px)',opacity:0}],{duration:940}).onfinish=()=>note.remove();
      }
    }
  }
  function drawSeats() {
    const sig=shift.riders.map(p=>p.id).join('/')+BooplandI18n.language;
    if(sig===cabinSignature) return;
    cabinSignature=sig;
    $('aboard').replaceChildren(...shift.riders.map((p,i)=>element('image',{
      href:rider(p),x:34+(i-(shift.riders.length-1)/2)*10,y:29,width:24,height:40,preserveAspectRatio:'xMidYMax meet'
    })));
    const slots=shift.riders.flatMap(p=>p.size===2?[p,'+']:[p]);
    for(let i=0;i<4;i++) {
      const el=$('seats').children[i], p=slots[i];
      el.classList.toggle('full',!!p);
      el.classList.toggle('bag',p==='+');
      if(p&&p!=='+') el.style.setProperty('--portrait','url("'+rider(p)+'")');
      write(el.lastChild,p==='+'?'+':p?seatLabel(p):'–');
      el.title=p==='+'?t('bags'):p?t('rider',{n:p.to}):t('vacant');
      el.setAttribute('aria-label',el.title);
    }
  }
  const zoneName=m=>modes.includes(m)?t(m):t('express')+' '+marks[m];
  function drawRoute() {
    const sig=[BooplandI18n.language,shift.pending,shift.zones].join('/');
    if(sig===routeSignature) return;
    routeSignature=sig;
    const buttons=shift.pending.map((f,i)=>{
      const b=button(f+marks[shift.zones[i]],()=>{shift.cancel(i);flash=null;refresh();save();},'ticket',t('remove',{i:i+1,n:f})+' · '+zoneName(shift.zones[i]));
      b.append(html('small','×'));
      return b;
    });
    $('route').replaceChildren(...(buttons.length?buttons:[html('span',t('empty'),'route-empty')]));
  }
  function updateLift() { $('lift').setAttribute('y',80+(5-shift.position)*80); }
  function fitDrawing() {
    const box=document.querySelector('.blueprint').getBoundingClientRect();
    drawingWidth=Math.max(.68,Math.min(1,box.width*500/(Math.max(1,box.height)*660)));
    const short=box.height<270&&drawingWidth===1;
    $('scene').setAttribute('viewBox',short?'0 53 640 433':'0 0 '+(660*drawingWidth)+' 500');
    $('scene').style.overflow=short?'hidden':'visible';
    $('elevation').setAttribute('transform','scale('+drawingWidth+' 1)');
    $('lift').setAttribute('x',108*drawingWidth);
    $('lift').setAttribute('width',92*drawingWidth);
    drawFloor();
  }
  function incident(e) {
    return (e[0]>shift.now?remaining(e[0])+' ':'● ')+t(e[2],{f:e[3]})+(e[0]<=shift.now?' '+Math.ceil(e[1]-shift.now)+'s':'');
  }
  function heading() {
    return shift.index===count?shift.date:day(shift.index)+' · '+pad(shift.index%3+1)+' / 03';
  }
  function mission(p=shift.plan) {
    const rel=['wait','empty'].includes(p.goal)?' ≤ ':' ≥ ';
    return t(p.goal==='empty'?'emptyStops':p.goal)+rel+p.target+(p.goal==='wait'?'s':p.goal==='load'?'%':'');
  }
  function refresh() {
    const i=shift.index, p=shift.plan;
    write($('shift-name'),name(i));
    write($('shift-detail'),i<3?t('detail'+(i+1)):t('traits'));
    write($('goal'),t('liveGoal')+' · '+mission());
    write($('shift-number'),heading());
    const sec=Math.ceil(Math.max(0,p.close-shift.now));
    const time=pad(Math.floor(sec/60))+':'+pad(sec%60);
    write($('clock'),time);
    $('clock').setAttribute('aria-label',shift.closed?t('lastRun'):time);
    write($('capacity'),shift.used+' / 4');
    write($('waiting'),t('waiting',{n:shift.waitingCount}));
    write($('objective'),'★ '+shift.delivered+' / '+p.quota);
    $('objective').title=t('quota',{n:p.quota});
    for(const field of ['delivered','left','score']) write($(field),shift[field]);
    const target=shift.trip?.to??shift.pending[0];
    write($('next'),(target??'—')+(marks[shift.trip?.mode??shift.zones[0]]||''));
    write($('action-icon'),shift.started?'Ⅱ':'▸');
    write($('action-label'),t(shift.started?'pause':'start'));
    write($('speed'),speed+'×');
    $('speed').title=t('speed');
    $('speed').setAttribute('aria-label',t('speed')+' '+speed+'×');
    const e=p.events.find(ev=>ev[1]>shift.now);
    const waves=p.waves.slice(shift.wave,shift.wave+2);
    const w=waves[0];
    write($('waves'),w?remaining(w[0])+'  '+w[1]+'→'+w.slice(2).join('·'):t('lastRun'));
    write($('incident'),e?incident(e):waves[1]?remaining(waves[1][0])+'  '+forecast(waves[1]):'');
    $('incident').classList.toggle('active',!!shift.event());
    $('forecast').classList.toggle('event',!!e);
    let message=t(shift.notice.key,shift.notice.values);
    if(!shift.started) message=i<3?t('first'):t('traits');
    else if(shift.notice.key==='ready'&&target) message=t('send',{n:target});
    else if(!target&&shift.riders.length&&shift.doorUntil<=shift.now) message=t('send',{n:shift.riders[0].to});
    if(shift.closed) message=t('closing');
    if(flash&&flash.until>shift.now) message=t(flash.key,flash.values)+(flash.extra?' · '+t(flash.extra):'');
    write($('message'),message);
    for(const b of $('keys').children) {
      b.setAttribute('aria-label',t('send',{n:b.value})+' · '+t(mode));
      b.classList.toggle('wanted',shift.riders.some(r=>r.to===+b.value));
      b.classList.toggle('called',shift.waiting[+b.value].length>0);
    }
    drawFloor();drawSeats();drawRoute();updateLift();
  }
  function stopClock() {
    cancelAnimationFrame(requestId);
    requestId=0;lastFrame=null;lastPaint=-Infinity;
  }
  function tick(now) {
    requestId=0;
    if(modal||!shift.started||shift.done||document.hidden) return;
    const stops=shift.log.length;
    if(lastFrame!==null) shift.advance(Math.min(.12,Math.max(0,(now-lastFrame)/1000))*speed);
    lastFrame=now;
    updateLift();
    const arrived=shift.log.length!==stops;
    if(shift.done||arrived||now-lastPaint>=120) {refresh();lastPaint=now;}
    if(shift.done) return finish();
    if(arrived||shift.now-lastSave>3) save(null,true);
    if(arrived&&auto) return showModal('planner');
    requestId=requestAnimationFrame(tick);
  }
  function runClock() {
    if(shift.started&&!shift.done&&!modal&&!document.hidden&&!requestId) requestId=requestAnimationFrame(tick);
  }
  function notify(key,values,extra) { flash={key,values,extra,until:shift.now+2.5}; }
  function dispatch(floor) {
    if(modal||shift.done) return;
    for(const b of $('keys').children) b.classList.remove('quality-hint');
    if(!shift.request(floor,mode)) notify(shift.pending.length>=5?'full':'duplicate');
    else {flash=null;save();}
    refresh();runClock();
  }
  function zones(box,selected,choose) {
    const controls=modes.map(m=>{
      const b=button(t(m),()=>choose(m),'zone',t(m)+' · '+t('zoning'));
      b.dataset.mode=m;
      b.setAttribute('aria-pressed',String(m===selected));
      return b;
    });
    box.replaceChildren(...controls);
  }
  function setMode(m) {
    mode=m;
    for(const b of $('zones').children) b.setAttribute('aria-pressed',String(b.dataset.mode===m));
    notify(m,{},'zoneInfo');
    refresh();save('mode');
  }
  function metrics(data,fields=['delivered','left','score','best','wait','load','empty','quick']) {
    const list=html('dl',undefined,'report');
    for(const key of fields) {
      const row=html('div');
      row.append(html('dt',t(key==='empty'?'emptyStops':key)),html('dd',data[key]+(key==='wait'?'s':key==='load'?'%':'')));
      list.append(row);
    }
    return list;
  }
  function renderRoster(content) {
    const daily=button('',()=>switchTo(count),'daily');
    const record=book[today()];
    daily.append(html('b',name(count)+' · '+today()),html('span',record?stars(record.stars)+' '+record.score:'→'));
    content.append(daily);
    if(volatile) content.append(html('p',t('volatile'),'alert'));
    for(let i=0;i<count;i+=3) {
      const row=html('section',undefined,'day');
      const group=[i,i+1,i+2];
      const total=group.reduce((sum,n)=>sum+(book[n]?.stars||0),0);
      row.append(html('h3',day(i)+' · '+t('theme'+(i/3))+'   '+total+'/9 ★'));
      for(const n of group) {
        const r=book[n];
        const entry=button('',()=>switchTo(n),'entry');
        if(here()===String(n)) entry.classList.add('selected');
        entry.append(html('b',name(n)),html('span',(sessions[n]?.started&&!sessions[n].done?'Ⅱ ':'')+(r?stars(r.stars)+' '+r.score:'☆')));
        entry.title=mission(planFor(n));
        row.append(entry);
      }
      content.append(row);
    }
  }
  function summarize(content) {
    const r=shift.report(), p=shift.plan, i=shift.index;
    const badge=html('div',stars(r.stars)+'  '+r.score+' · '+t('score'),'stamp');
    const portrait=html('img');
    portrait.src=rider({id:r.stars%3});
    portrait.alt='';
    badge.prepend(portrait);
    content.append(badge);
    const check=b=>b?'✓ ':'○ ';
    content.append(html('p',check(r.delivered>=p.quota)+t('quota',{n:p.quota})+'   '+check(!r.left)+t('perfect')),
      html('p',check(r.bonus)+mission()+'  ·  '+r.value+(p.goal==='wait'?'s':p.goal==='load'?'%':'')));
    const worst=shift.losses.indexOf(Math.max(...shift.losses));
    const advice=worst?t('adviceLost',{f:worst,n:shift.losses[worst]}):
      p.goal==='load'&&!r.bonus?t('adviceLoad'):r.empty?t('adviceEmpty'):r.quick<r.delivered?t('adviceWait'):t('perfect');
    const tip=html('div',undefined,'tip');
    if(shift.longest) {
      const {from,to,elapsed}=shift.longest;
      tip.append(html('b',t('longest')+'   '+from+' → '+to+'   '+elapsed.toFixed(1)+'s'));
    }
    tip.append(html('p',advice));
    content.append(tip,metrics(r));
    const best=book[here()];
    if(best) content.append(html('p',GameQuality.t('best')+'  '+stars(best.stars)+' '+best.score+
      (previous[here()]?'  (Δ '+(r.score-previous[here()].score)+')':'')));
    if(i<count&&i%3===2) {
      const sums={delivered:0,left:0,score:0,best:0};
      const table=html('table',undefined,'breakdown');
      const head=table.createTHead().insertRow();
      for(const k of ['shift','delivered','left','score']) head.append(html('th',t(k)));
      const body=table.createTBody();
      for(const n of [i-2,i-1,i]) {
        const data=sessions[n]?.done?sessions[n].report():book[n];
        const row=body.insertRow();
        row.append(html('th',name(n)));
        for(const k of ['delivered','left','score']) {
          row.append(html('td',data?.[k]??'—'));
          sums[k]+=data?.[k]||0;
        }
        sums.best=Math.max(sums.best,data?.best||0);
      }
      content.append(html('h3',t('final')),table,metrics(sums,['delivered','left','score','best']));
      content.append(button(t('again')+' · '+day(i),()=>switchTo(i-2,true),'minor replayDay'));
    }
    const details=html('details');
    details.append(html('summary',t('log')),html('p',t('projection')));
    for(const stop of shift.log) details.append(stopLine(stop,0));
    details.addEventListener('toggle',()=>{
      // At the bottom of the report an expanded log would otherwise open below the fold.
      if(details.open && details.isConnected) details.scrollIntoView({block:'start',behavior:'instant'});
    });
    content.append(details);
    if(volatile) content.append(html('p',t('volatile'),'alert'));
  }
  function stopLine(stop,origin) {
    const p=html('div',undefined,'prediction');
    p.append(html('b','+'+(stop.at-origin).toFixed(1)+'s'),html('b',stop.to+marks[stop.mode]),
      html('span','−'+stop.out+' / +'+stop.in),html('span',stop.used+'/4'),html('span',stop.blocked?'×':String(stop.left)));
    if(stop.blocked||(!stop.out&&!stop.in)) p.classList.add('alert');
    return p;
  }
  function renderPlan(content) {
    const plan=html('div',undefined,'plan');
    const display=html('div'), alert=html('p',undefined,'alert');
    const z=html('div',undefined,'zones'), keys=html('div',undefined,'keys');
    function preview() {
      const s=shift.fork();
      s.pending=draft.map(pair=>pair[0]);
      s.zones=draft.map(pair=>pair[1]);
      s.started=true;
      s.depart();
      const sim=s.project(), rows=[];
      for(let i=0;i<draft.length;i++) {
        const [f,m]=draft[i];
        const chip=button(f+marks[m]+' ×',()=>{
          draft.splice(i,1);
          draft=draft.filter(([n],j,a)=>n!==(j?a[j-1][0]:shift.trip?.to));
          planError='';preview();
        },'ticket',t('remove',{i:i+1,n:f})+' · '+zoneName(m));
        rows.push(chip);
      }
      const queue=html('div',undefined,'route');
      queue.append(...(rows.length?rows:[html('span',t('empty'),'route-empty')]));
      display.replaceChildren(queue,html('p',t('projection'),'sub'),...sim.log.map(h=>stopLine(h,shift.now)));
      if(sim.log.length) {
        const summary=html('div',undefined,'delta');
        summary.append(html('span',t('after')+'  '+t('cabin')+'  '+(sim.riders.map(seatLabel).join(' · ')||'—')),
          html('b',t('score')+'  '+sim.score));
        display.append(summary);
      }
      write(alert,planError?t(planError):(sim.left>shift.left?t('walked',{n:sim.left-shift.left}):''));
    }
    zones(z,draftMode,m=>{
      draftMode=m;
      for(const b of z.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.mode===m));
    });
    const pair=html('label',undefined,'express');
    const target=html('select');
    target.id='express';
    for(let i=0;i<=5;i++){
      const option=html('option',i?'→ '+i:'—');
      option.value=String(i);target.append(option);
    }
    pair.append(html('span',t('direct')),target);
    z.append(pair);
    target.value=String(draftTarget);
    target.onchange=()=>{
      draftTarget=+target.value;
      for(const b of keys.children)b.disabled=+b.dataset.floor===draftTarget;
    };
    for(let i=1;i<=5;i++) {
      const b=button(i,()=>{
      const to=+target.value;
      if(draft.length+(to?2:1)>5) planError='full';
      else if((draft.at(-1)?.[0]??shift.trip?.to)===i) planError='duplicate';
      else {
        // Keep the pair atomic. At pickup, only take this destination.
        // On arrival revert to the chosen boarding zone.
        if(to){
          draft.push([i,'to'+to],[to,draftMode]);
          target.value='0';target.onchange();
        } else draft.push([i,draftMode]);
        planError='';
      }
      preview();
      },'floor-key',t('send',{n:i}));
      b.dataset.floor=i;keys.append(b);
    }
    target.onchange();
    const step=html('label',undefined,'step');
    const checkbox=html('input');
    checkbox.type='checkbox';checkbox.checked=auto;
    checkbox.onchange=()=>{auto=checkbox.checked;save('auto');};
    step.append(checkbox,html('span',t('step')));
    const cabin=shift.riders.map(seatLabel).join(' · ')||'—';
    const tag=t('floor',{f:shift.floor})+(shift.trip?' → '+shift.trip.to:'')+'   '+t('cabin')+'  '+cabin;
    const header=html('div',undefined,'manifest');
    header.append(html('b',tag),html('small',mission()));
    plan.append(header,z,keys,alert,display,step);
    for(let f=5;f>=1;f--) if(shift.waiting[f].length) {
      plan.append(html('p',f+' → '+shift.waiting[f].map(p=>seatLabel(p)+' ('+Math.ceil(p.deadline-shift.now)+'s)').join('  '),'line'));
    }
    plan.append(html('h3',t('forecast')));
    for(const e of shift.plan.events) if(e[1]>shift.now) plan.append(html('p',incident(e)+' · '+(e[1]-e[0])+'s','alert'));
    for(const w of shift.plan.waves.slice(shift.wave)) plan.append(html('p',remaining(w[0])+'   '+forecast(w),'line'));
    plan.append(html('p',t('expressRule'),'tip'),html('p',t('zoning'),'tip'),html('p',t('traits')));
    content.append(plan);preview();
  }
  function drawModal() {
    const content=$('dialog-content'), primary=$('dialog-action'), foot=$('foot');
    content.replaceChildren(); foot.replaceChildren(primary);
    write($('dialog-kicker'),heading()+' · '+name(shift.index));
    let title=modal, action='ok';
    const extra=(id,label,callback)=>{
      const b=button(label,callback,'minor');
      b.id=id;foot.prepend(b);
    };
    const retry=()=>switchTo(shift.index,true);
    if(modal==='report') {
      if(shift.report().stars===0) title='miss';
      summarize(content);
      action=shift.index>=count-1?'roster':'nextShift';
      if(action!=='roster') extra('toRoster',t('roster'),()=>showModal('roster'));
      extra('retry',GameQuality.t('retry'),retry);
    } else if(modal==='help') {
      content.append(html('p',t('quota',{n:shift.plan.quota})+' · '+mission(),'tip'));
      const list=html('ul');
      for(const k of ['rule1','legend','rule2','zoning','traits','events','rule3','rule4','medals','efficiency']) list.append(html('li',t(k)));
      content.append(list);
    } else if(modal==='planner') {
      action='apply';
      renderPlan(content);
      extra('discard',t('discard'),dismiss);
    } else if(modal==='roster') {
      renderRoster(content);
      action='discard';
    } else {
      title='paused';action='resume';
      content.append(html('p',t('floor',{f:shift.floor})+' · '+t('waiting',{n:shift.waitingCount})),
        html('p',t('quota',{n:shift.plan.quota})+' · '+mission(),'tip'),html('p',t('zoning')),html('p',t('traits')));
      extra('toRoster',t('roster'),()=>showModal('roster'));
      extra('retry',GameQuality.t('retry'),retry);
    }
    write($('dialog-title'),t(title));
    write(primary,t(action));
  }
  function showModal(type) {
    if(!modal) returnFocus=document.activeElement;
    previousModal=modal;
    modal=type;
    if(type==='planner') {
      draft=shift.pending.map((f,i)=>[f,shift.zones[i]]);
      draftMode=mode;planError='';draftTarget=0;
    }
    stopClock();save(null,true);
    drawModal();
    $('overlay').hidden=false;
    document.querySelector('.mast').inert=true;
    document.querySelector('.workbench').inert=true;
    $('dialog-content').scrollTop=0;
    $('dialog-action').focus({preventScroll:true});
  }
  function dismiss() {
    if(modal==='roster'&&['report','pause'].includes(previousModal)) return showModal(previousModal);
    modal='';
    $('overlay').hidden=true;
    document.querySelector('.mast').inert=false;
    document.querySelector('.workbench').inert=false;
    refresh();
    (returnFocus?.isConnected&&returnFocus!==document.body?returnFocus:$('action')).focus({preventScroll:true});
    runClock();
  }
  function switchTo(i,retry=false) {
    save();
    const date=retry?shift.date:today(), id=key(i,date);
    if(i===count && !retry && !sessions[id]){
      try{
        const other=JSON.parse(storage.getItem(storageKey));
        const s=Shift.restore(other?.sessions?.[id]);
        if(s?.index===i && s.date===date)sessions[id]=s;
      } catch {}
    }
    const slot=sessions[id];
    shift=!retry&&slot&&!slot.done?slot:new Shift(i,date);
    flash=null;mode='all';paintedStops=shift.log.length;
    people.clear();$('people').replaceChildren();$('effects').replaceChildren();
    routeSignature=cabinSignature=signalSignature='';
    for(const b of $('keys').children) b.classList.remove('quality-hint');
    previousModal='';returnFocus=$('action');
    setupZones();save();dismiss();
    if(shift.started) showModal('pause');
  }
  function closeModal() {
    if(modal==='report') {
      if(shift.index>=count-1) return showModal('roster');
      return switchTo(shift.index+1);
    }
    if(modal==='planner') {
      while(shift.pending.length) shift.cancel(shift.pending.length-1);
      for(const [f,m] of draft) shift.request(f,m);
      mode=draftMode;flash=null;setupZones();save();
    }
    dismiss();
  }
  function act() {
    if(modal) return;
    if(shift.started) showModal('pause');
    else dispatch(1);
  }
  function setupZones() { zones($('zones'),mode,setMode); }
  load();
  setupZones();
  for(let i=1;i<=5;i++) {
    const b=button(i,()=>dispatch(i),'floor-key');
    b.value=i; $('keys').append(b);
  }
  for(let i=0;i<4;i++) {
    const seat=html('div',undefined,'seat');
    seat.setAttribute('role','img');
    const icon=element('svg',{viewBox:'0 0 20 20','aria-hidden':'true',fill:'none',stroke:'currentColor','stroke-width':1.4});
    icon.append(element('circle',{cx:10,cy:5,r:3}),element('path',{d:'M3 17v-2q0-5 7-5t7 5v2z'}));
    seat.append(icon,html('b','–'));
    $('seats').append(seat);
  }
  GameQuality.button('quality-hint','hint',()=>{
    if(modal) return;
    const f=shift.recommend(mode);
    for(const b of $('keys').children) b.classList.toggle('quality-hint',+b.value===f);
    if(f) $('keys').children[f-1].focus({preventScroll:true});
    notify(f?'send':shift.pending.length>=5?'full':'check',{n:f});
    refresh();
  },$('help'));
  $('action').onclick=act;
  $('speed').onclick=()=>{speed=3-speed;refresh();save('speed');};
  for(const id of ['help','planner','roster','forecast']) $(id).onclick=()=>showModal(id==='forecast'?'planner':id);
  $('dialog-action').onclick=closeModal;
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.repeat) return;
    if(event.code==='Space' && event.target.closest?.('button,a,input,select,textarea,summary')) return;
    if(modal) {
      if(event.key==='Tab') {
        const first=$('overlay').querySelector('button,input,summary,a'), last=document.querySelector('.dialog-back');
        if(event.shiftKey&&document.activeElement===first) {event.preventDefault();last.focus();}
        else if(!event.shiftKey&&document.activeElement===last) {event.preventDefault();first.focus();}
      }
      if(event.key==='Escape'&&modal!=='report'||event.code==='Space'&&modal==='pause') {
        event.preventDefault();dismiss();
      }
      if(modal==='planner'&&!event.target.closest('select')&&/^[1-5]$/.test(event.key)) {
        event.preventDefault();document.querySelectorAll('.plan .floor-key')[+event.key-1].click();
      }
      return;
    }
    if(/^[1-5]$/.test(event.key)) {event.preventDefault();dispatch(+event.key);}
    else if(event.key==='Backspace') {event.preventDefault();shift.cancel(shift.pending.length-1);refresh();save();}
    else if(event.code==='Space') {event.preventDefault();act();}
    else if(event.key.toLowerCase()==='p') {event.preventDefault();showModal('planner');}
  });
  function background() {
    if(shift.started&&!shift.done&&!modal) showModal('pause');
    save(null,true);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden) background();});
  window.addEventListener('pagehide',background);
  window.BooplandDay?.onChange(()=>{
    if(modal!=='roster')return;
    const choices=()=>document.querySelectorAll('#dialog-content button');
    const focus=[...choices()].indexOf(document.activeElement);
    drawModal();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange',()=>{
    setupZones();refresh();
    if(modal) {
      const openLog=modal==='report' && $('dialog-content').querySelector('details[open]');
      const focused=openLog && openLog.contains(document.activeElement);
      drawModal();
      if(openLog) {
        const log=$('dialog-content').querySelector('details');
        log.open=true;
        if(focused) log.querySelector('summary').focus({preventScroll:true});
      }
    }
  });
  new ResizeObserver(fitDrawing).observe(document.querySelector('.blueprint'));
  fitDrawing();refresh();
  if(shift.started) showModal(shift.done?'report':'pause');
})();
