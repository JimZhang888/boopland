(() => {
  'use strict';
  const C=Crane, I=BooplandI18n, $=id=>document.getElementById(id);
  const t=(k,v)=>I.t('kitten-crane.'+k,v);
  const glass=$('glass'), sheet=$('sheet'), body=$('body'), hint=$('hint'), act=$('act');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const name=id=>(id>8?'★ ':'')+t('a'+id%9);
  const num=(v,cap)=>Number.isInteger(v)&&v>=0&&v<=cap;
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{best:'min'},
    merge(next,other,before){
      next.book.forEach((v,i)=>{
        const count=other.book?.[i],old=before.book?.[i];
        if(num(count,99999))next.book[i]=Math.min(99999,count+Math.max(0,v-(num(old,99999)?old:0)));
      });
    }
  });
  const key='boopland:kitten-crane:1';
  let book=Array(18).fill(0),best=Array(12).fill(0),record=null,offline=false;
  let game=C.make(),dialog='',tab=0,details=0,lastId='',lastWin=-1,fresh=false;
  let dir=0,held=0,pointer=null,drag=null,rendered=false;
  const playable=()=>['aim','carry'].includes(game.phase);
  function read() {
    try {
      const data=JSON.parse(localProgress.getItem(key));
      if(!data)return;
      book=book.map((_,i)=>num(data.book?.[i],99999)?data.book[i]:0);
      best=best.map((_,i)=>num(data.best?.[i],C.limits[i%4]) && data.best[i]>=C.orders[Math.floor(i/4)][i%4].length?data.best[i]:0);
      const r=data.record;
      if(!r||!num(r.machine,2)||!Number.isInteger(r.order)||!num(r.order+1,4)||!num(r.rack,3)||!num(r.moves,999999))return;
      const s=C.make(r.machine,r.order,r.rack,r.pairs);
      if(r.pairs&&!s.pairs)return;
      if(s.pairs){
        if(!Array.isArray(r.won)||r.moves>=C.pairBudget)return;
        for(let j=1;j<r.won.length;j+=2)if(C.partner(s.pairs,r.won[j-1])!==r.won[j])return;
      }
      if(s.rack!==r.rack || !Array.isArray(r.won)||!Array.isArray(r.toys)||!r.toys.length)return;
      const ids=r.toys.map(p=>p.id).concat(r.won);
      if(ids.length!==s.toys.length||!s.toys.every(p=>ids.includes(p.id))||r.moves<r.won.length)return;
      if(!Number.isFinite(r.x)||r.x<80||r.x>523||!Number.isFinite(r.time)||r.time<0||r.time>1e8)return;
      for(const a of r.toys){
        if(!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.x<160||a.x>550||a.y<180||a.y>475)return;
        const p=s.toys.find(p=>p.id===a.id);
        Object.assign(p,{x:a.x,y:a.y,vx:0,vy:0,a:0});
      }
      s.toys=s.toys.filter(p=>!r.won.includes(p.id)); s.won=r.won;
      if(s.order>=0) {
        const task=C.orders[s.machine][s.order];
        for(let id of s.won) {
          if(task[s.step]===id) s.step++;
          else if(task.includes(id))return;
        }
        if(s.step===task.length||r.moves>=C.limits[s.order])return;
      }
      s.x=s.goal=r.x;s.moves=r.moves;s.resting=false;s.time=r.time;
      if(s.machine===1)s.belt=44*Math.sin(s.time*1.62);
      game=s;record=r;
    } catch { /* Discard an invalid checkpoint without requiring storage to play. */ }
  }
  function save() {
    const {machine,order,rack,moves,won,toys,time,x,phase}=game;
    if(phase==='aim'||phase==='reward')record={machine,order,rack,pairs:game.pairs,moves,won:[...won],toys:toys.map(({id,x,y})=>({id,x,y})),time,x};
    if(phase==='end')record=null;
    try {localProgress.setItem(key,JSON.stringify({book,best,record}));offline=false;}
    catch {offline=true;}
  }
  function el(tag,text='',cls='') {
    const e=document.createElement(tag);
    if(text)e.textContent=text;
    if(cls)e.className=cls;
    return e;
  }
  function button(text,fn,cls='') {
    const b=el('button',text,cls);b.onclick=fn;return b;
  }
  function label(node,msg) {node.setAttribute('aria-label',msg);}
  function add(...children){body.append(...children);}
  function stars(i) {const n=best[i];return n?'★'.repeat(Math.max(1,3-(n-(C.orders[Math.floor(i/4)][i%4].length)))):'☆';}
  function start(m,o,r=0,pairs=null) {
    game=C.make(m,o,r,pairs);lastWin=-1;fresh=false;lastId='';save();close();update();
  }
  function again() {start(game.machine,game.order,game.rack,game.pairs);}
  function deal(rack){
    start(0,-1,rack,C.pairTray(rack));
    open('pairs');
  }
  function close() {
    if(game.result && dialog!=='result') {open('result');return;}
    dialog='';sheet.close();stop();last=0;wake();
  }
  function open(kind) {
    stop();dialog=kind;sheet.dataset.page=kind;body.replaceChildren();
    const s=game,m=s.machine,o=s.order;
    $('heading').textContent=t(kind==='result'?s.result:kind==='detail'?'album':kind);
    $('close').hidden=kind==='result';
    if(kind==='help'){
      for(let i=0;i<3;i++){
        const row=el('div','','rule');
        row.append(el('b',i+1),el('p',t('h'+i)));add(row);
      }
      add(el('small',t('keys')),button(t('resume'),close,'primary'));
    } else if(kind==='again'){
      add(el('p',t('confirm')),button(t('again'),again,'primary'),button(t('resume'),close));
    } else if(kind==='pairs'){
      add(el('p',t('pairRule')));
      for(let j=0;j<s.pairs.length;j+=2){
        const row=el('div','','partners');
        const ids=s.pairs.slice(j,j+2);
        for(const id of ids){
          const delivered=s.won.includes(id);
          const cell=el('span',(delivered?'✓ ':'')+name(id),delivered?'delivered':C.waiting(s)===id?'due':'');
          cell.prepend(Atelier.icon(id));row.append(cell);
        }
        add(row);
      }
      add(button(t('resume')+' · '+t('tries',{n:C.pairBudget-s.moves}),close,'primary'));
    } else if(kind==='choose') {
      const tabs=el('div','','tabs');
      for(let i=0;i<3;i++){
        const b=button(t('m'+i),()=>{tab=i;open('choose');tabsFocus(i)});
        b.setAttribute('aria-pressed',tab===i);tabs.append(b);
      }
      add(tabs,el('p',t('d'+tab)));
      const row=el('div','','row');
      for(let i=0;i<4;i++){
        const b=button((i?'★ ':'')+(i+1),()=>start(tab,-1,i));
        label(b,t('practice')+' '+(i+1)+(i?' · '+name(8+tab*4+i):''));row.append(b);
      }
      add(el('h3',t('practice')+'  ∞'),row);
      if(tab===0)add(button(t('pairs')+'  ·  3 × 2',()=>deal(Math.floor(Math.random()*4)),'option pairs'));
      add(el('h3',t('challenge')),el('small',t('rule')));
      C.orders[tab].forEach((task,i)=>{
        const b=button('',()=>start(tab,i),i===3?'option expert':'option');
        b.append(el('b','0'+(i+1)),...task.map(id=>Atelier.icon(id)),el('span',t('tries',{n:C.limits[i]})),el('em',stars(tab*4+i)));
        label(b,t('challenge')+' '+(i+1)+' · '+task.map(name).join(' → ')+' · '+t('tries',{n:C.limits[i]})+' '+stars(tab*4+i));
        add(b);
      });
    } else if(kind==='album'){
      add(el('p',t('find')));
      for(let a=0;a<2;a++){
        const pool=el('div','','album');
        for(let i=a*9;i<a*9+9;i++) {
          const b=button('',()=>{details=i;open('detail')});
          b.append(Atelier.icon(i,!book[i]),el('div',name(i)),el('span',book[i]?'×'+book[i]:'?'));
          label(b,name(i)+' · '+(book[i]?'×'+book[i]:t('missing')));pool.append(b);
        }
        add(el('h3',t(a?'rare':'base')+'  '+book.slice(a*9,a*9+9).filter(Boolean).length+'/9'),pool);
      }
    } else if(kind==='detail'){
      const i=details,a=i%9,m=i>8?Math.floor(a/3):C.layouts.findIndex(racks=>racks[0].includes(i)),r=i>8?a%3+1:0;
      const box=el('div','','reward');box.append(Atelier.icon(i));
      add(box,el('h3',name(i)+'  ×'+book[i]),el('p',t('m'+m)+' · '+t('practice')+' '+(r+1)),
        button(t('go'),()=>start(m,-1,r),'primary'),button(t('album'),()=>open('album')));
    } else if(kind==='result'){
      const box=el('div','','reward'),i=m*4+o;
      for(let id of s.won)box.append(Atelier.icon(id));
      if(!s.won.length && o>=0)box.append(Atelier.icon(C.orders[m][o][s.step],true));
      add(box,el('h3',t('score',{n:s.moves,k:s.won.length})));
      if(s.result==='lost') add(el('p',t(s.tip==='wrong'?'wrong':'limit')),el('small',t(s.pairs?'pairRule':'rule')));
      if(s.result==='win') add(el('p',stars(i)+'  '+t('best',{n:best[i]})),el('small',t('medal')));
      const next=(i+1)%12;
      if(s.result==='clear') add(button(t('next'),()=>s.pairs?deal((s.rack+1)%4):start(m,-1,(s.rack+1)%4),'primary'));
      if(s.result==='win') add(button(next?t('next'):'↻ '+t('challenge')+' 1',()=>start(Math.floor(next/4),next%4),'primary'));
      const row=el('div','','row');
      row.append(button(t('again'),again,s.result==='lost'?'primary':''),button(t('choose'),()=>{tab=m;open('choose')}));
      add(row);
    }
    if(offline)add(el('small',t('offline')));
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
    (kind==='help'?$('close'):body.querySelector('.primary')||body.querySelector('button'))?.focus({preventScroll:true});
  }
  function tabsFocus(i){body.querySelectorAll('.tabs button')[i]?.focus({preventScroll:true});}
  function choose(){tab=game.machine;open('choose');}
  function update() {
    const s=game,carry=s.phase==='carry',o=s.order,task=C.orders[s.machine][o];
    let status=s.tip;
    if(carry) status=C.dropX(s)<=C.lip-12?'release':s.grip<.4?'danger':'carry';
    else if(status==='caught'&&fresh)status='new';
    const due=C.waiting(s);
    if(s.pairs&&carry&&!C.eligible(s,s.hold.id))status='returnToy';
    if(s.pairs&&s.phase==='aim'&&due!=null&&['aim','caught','new'].includes(status))status='partner';
    const id=[s.phase,s.step,s.moves,s.won.length,status].join('/');
    const pos=Math.round((s.goal-80)/4.43);
    const pointed=carry?s.hold:C.first(s);
    const alt=pos+'%'+(pointed?' · '+name(pointed.id):'')+(carry?' · '+t('grip')+' '+Math.ceil(s.grip*10)*10+'%':'');
    if(glass.getAttribute('aria-valuetext')!==alt)glass.setAttribute('aria-valuetext',alt);
    if(glass.getAttribute('aria-valuenow')!==String(pos))glass.setAttribute('aria-valuenow',pos);
    if(id===lastId)return;
    lastId=id;
    const ready=playable();
    for(let b of [act,$('left'),$('right')])b.disabled=!ready;
    act.classList.toggle('drop',carry);
    act.textContent=t(carry?'drop':ready?'grab':s.phase==='down'||s.phase==='pinch'?'lower':s.phase==='up'?'lift':'wait');
    $('machine').textContent=t('m'+s.machine);
    label($('choose'),t('choose')+' · '+t('m'+s.machine));
    const count=book.filter(Boolean).length+'/18';
    $('count').textContent=count;label($('book'),t('album')+' '+count);
    const target=$('goal');target.replaceChildren();
    if(s.pairs){
      const b=button('',()=>open('pairs'));
      if(due!=null)b.append(Atelier.icon(due));
      else b.append(el('span',t('pairs')));
      b.append(el('b',Math.floor(s.won.length/2)+'/3'),el('span','· '+t('tries',{n:C.pairBudget-s.moves})));
      label(b,t('pairs')+(due!=null?' · '+name(due):'')+' · '+t('tries',{n:C.pairBudget-s.moves}));
      target.append(b);
    }else if(task){
      const b=button('',choose);
      const remaining=C.limits[o]-s.moves,id=task[s.step];
      if(id!=null)b.append(Atelier.icon(id));
      if(task[s.step+1]!=null){
        const next=Atelier.icon(task[s.step+1]);
        next.className='upcoming';b.append(next);
      }
      b.append(el('b',s.step+'/'+task.length),el('span','· '+t('tries',{n:remaining})));
      label(b,t('challenge')+' '+task.slice(s.step,s.step+2).map(name).join(' → ')+' '+s.step+'/'+task.length+' · '+t('tries',{n:remaining}));
      target.append(b);
    } else target.append(el('b',s.won.length+'/'+C.layouts[s.machine][s.rack].length),button(t('challenge'),choose));
    hint.toggleAttribute('data-alert',['danger','slip','outside','miss','edge','wrong','returnToy'].includes(status));
    hint.textContent=t(status,{name:status==='partner'?name(due):lastWin>=0?name(lastWin):''});
  }
  function resize() {
    const {width:w,height:h}=$('stage').getBoundingClientRect();
    if(!w||!h)return;
    const H=C.clamp(h*600/w,558,748),scale=Math.min(w/600,h/H);
    const k=Math.min(2.5,scale*(devicePixelRatio||1));
    glass.width=Math.round(600*k);glass.height=Math.round(H*k);
    glass.style.width=scale*600+'px';glass.style.height=scale*H+'px';rendered=false;
    if(loaded) Atelier.draw(glass,game,reduced.matches);
  }
  function action() {
    if(dialog||!loaded||!playable())return;
    stop();if(game.phase==='aim')save();
    C.action(game);update();wake();
  }
  function point(e) {
    const b=glass.getBoundingClientRect();C.move(game,(e.clientX-b.left)*600/b.width);
    wake();
  }
  function stop() {
    dir=0;held=0;pointer=drag=null;
    $('left').classList.remove('pressed');$('right').classList.remove('pressed');
  }
  function press(d) {
    if(!playable()||dialog)return;
    dir=d;held=0;C.move(game,game.goal+dir*6);wake();
    $(d<0?'left':'right').classList.add('pressed');
  }
  glass.onpointerdown=e=>{
    if(!e.isPrimary||e.button||!playable())return;
    stop();drag=e.pointerId;glass.setPointerCapture(drag);point(e);
  };
  glass.onpointermove=e=>{if(e.pointerId===drag)point(e)};
  glass.onlostpointercapture=()=>drag=null;
  glass.oncontextmenu=e=>e.preventDefault();
  for(let d of [-1,1]){
    const b=$(d===1?'right':'left');
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button)return;
      stop();pointer=e.pointerId;b.setPointerCapture(pointer);press(d);
    };
    b.onlostpointercapture=e=>{if(e.pointerId===pointer)stop()};
    b.onclick=e=>{if(!e.detail){press(d);stop();}};
    b.oncontextmenu=e=>e.preventDefault();
  }
  act.onclick=action;
  $('book').onclick=()=>open('album');$('help').onclick=()=>open('help');
  $('choose').onclick=choose;
  $('reset').onclick=()=>game.moves||game.phase!=='aim'?open('again'):again();
  $('close').onclick=close;
  sheet.oncancel=e=>{e.preventDefault();if(dialog!=='result')close();};
  sheet.onclick=e=>{if(e.target===sheet && dialog!=='result'){
    const b=sheet.getBoundingClientRect();if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)close();
  }};
  window.addEventListener('keydown',e=>{
    if(dialog||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.key;
    if(k==='ArrowRight'||k==='ArrowLeft') {
      e.preventDefault();if(!e.repeat){glass.focus({preventScroll:true});stop();press(k==='ArrowRight'?1:-1);}
    } else if((k===' '||k==='Enter')&&!e.target.closest('button,a')){
      e.preventDefault();if(!e.repeat)action();
    } else if(k==='Escape'||k==='?'){e.preventDefault();open('help')}
    else if((k==='Home'||k==='End')&&e.target===glass){e.preventDefault();C.move(game,k==='Home'?80:523);wake();}
  });
  window.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))stop()});
  let away=false;
  window.addEventListener('blur',()=>{away=true;stop()});
  window.addEventListener('focus',()=>{away=false;last=0;wake()});
  window.addEventListener('boopland:languagechange',()=>{lastId='';update();if(dialog)open(dialog);});
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{
    stop();last=0;if(document.hidden)save();else wake();
  });
  let last=0,lag=0,loaded=false;
  let raf=0;
  function wake(){
    rendered=false;
    if(loaded&&!raf&&!away&&!dialog&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  reduced.addEventListener('change',wake);
  function frame(now) {
    raf=0;
    if(away||dialog||document.hidden){last=0;return;}
    const s=game;
    lag+=Math.min((now-(last||now))/1000,.09);last=now;
    if(rendered && !s.machine && !dir && s.phase==='aim' && s.resting && s.t>1 &&
      Math.abs(s.x-s.goal)+Math.abs(s.v)+Math.abs(s.sv)+Math.abs(s.sway)<.01){last=lag=0;return;}
    while(lag>=C.dt){
      lag-=C.dt;
      if(dir && (held+=C.dt)>.14)C.move(s,s.goal+dir*C.dt*(held>.4?315:160));
      const prev=s.phase;
      C.tick(s);
      if(s.phase!==prev) {
        if(s.phase==='reward'){
          lastWin=s.won.at(-1); fresh=!book[lastWin];book[lastWin]=Math.min(99999,book[lastWin]+1);
        }
        if(s.phase==='aim'||s.phase==='reward') {
          const i=s.machine*4+s.order;
          if(s.order>=0&&s.step===C.orders[s.machine][s.order].length)best[i]=Math.min(best[i]||99,s.moves);
          save();
        }
        if(s.result){
          save();open('result');lag=0;break;
        }
      }
    }
    update();Atelier.draw(glass,s,reduced.matches);rendered=true;
    if(!dialog)raf=requestAnimationFrame(frame);
  }
  const boot=Atelier.ready.then(()=>{
    read();save();loaded=true;update();resize();
    new ResizeObserver(resize).observe($('stage'));window.addEventListener('resize',resize);
    wake();
  });
  window.BooplandLoader?.waitFor(boot);
})();
