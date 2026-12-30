(() => {
  'use strict';
  // The shared loader owns the retry UI if a dependency failed to load.
  if(!window.Slalom||!window.SkiBook||!window.createSlalomScene||!window.BooplandI18n)return;
  const {order,tours,daily,createRun,step,STEP}=window.Slalom;
  const book=window.SkiBook;
  const $=id=>document.getElementById(id);
  const t=(key,params)=>BooplandI18n.t('slalom.'+key,params);
  const canvas=$('scene'),scene=createSlalomScene(canvas);
  const keys=new Set(),fingers=new Map(),edges=[...document.querySelectorAll('.edge')];
  const modes=[...document.querySelectorAll('[data-event]')];
  const {par}=window.Slalom;
  const two=n=>String(n).padStart(2,'0');
  const format=cs=>two(Math.floor(cs/6000))+':'+two(Math.floor(cs/100)%60)+'.'+two(cs%100);
  const seconds=cs=>(cs/100).toFixed(2)+' s';
  const delta=cs=>(cs>0?'+':'')+seconds(cs);
  const sum=a=>a.reduce((v,n)=>v+n,0);
  const label=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  const node=(tag,text='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;};
  const dateCode=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;};
  function today(){
    const day=dateCode(),c=daily(day);
    c.id='day-'+day;c.day=day;c.date=new Date(day*86400000).toISOString().slice(0,10);
    return c;
  }
  const podium=p=>[p,Math.round(p*1.16),Math.round(p*1.4)];
  const medal=(cs,p)=>{
    const i=podium(p).findIndex(n=>cs<=n);
    return i<0?t('offPodium'):t(['target','silver','bronze'][i]);
  };
  const title=c=>c.parts?c.date:t(c.id);
  let run,mode='ready',panel='',frame=0,last=null,carry=0,newBest=false,prior;
  let event='solo',solo=0,cup=0,stages=[],splitUntil=0,marker,trace;
  const count=()=>event==='cup'?4:12;
  const cupPar=()=>sum(tours[cup].map(par));
  const lastStage=()=>event==='cup'&&stages.length===2&&run.sector<0;
  const cupName=i=>t('cup'+i);
  const progress=()=>cupName(cup)+' · '+(stages.length+1)+'/3';
  const gateCount=c=>t('gateCount',{n:c.gates.length});
  function features(c){
    const list=[];
    if(c.ice.length)list.push(t('ice'));
    if(c.gates.some(g=>g.fork))list.push(t('gold'));
    return list.join(' · ');
  }
  function info(c){
    if(event==='cup')return progress()+' · '+seconds(sum(stages));
    if(c.parts)return c.parts.map(p=>t(p.id)+(p.sign<0?'↔':'')).join(' · ');
    const i=order.indexOf(c);
    return two(i+1)+'/12 · '+gateCount(c)+(features(c)?' · '+features(c):'');
  }
  function drawMap(){
    const c=run.course;
    const coords=g=>[12+g.y/c.finish*276,54+g.x*.42];
    let d='M12 54',a=[12,54],markers='';
    for(const g of [...c.gates,{x:0,y:c.finish}]){
      const [x,y]=coords(g),m=(a[0]+x)/2;
      d+=' C'+m+' '+a[1]+' '+m+' '+y+' '+x+' '+y;
      a=[x,y];
      if(g.fork)markers+='<circle fill="#d99a39" r="3" cx="'+x+'" cy="'+coords(g.fork)[1]+'"/>';
    }
    const map=$('map');
    map.innerHTML='<path d="'+d+'" stroke="#d8e1d9" stroke-width="11" fill="none" stroke-linecap="round"/>'+
      '<path d="'+d+'" stroke="#59756d" stroke-width="1.6" stroke-dasharray="3 3" fill="none"/>'+
      '<circle cx="12" cy="54" r="4" fill="#5a7866"/><path d="M288 54v-18l10 4-10 4" stroke="#88482e" fill="#dc704e"/>'+
      markers+c.gates.map((g,i)=>{const [x,y]=coords(g);return '<circle cx="'+x+'" cy="'+y+'" r="3.6" stroke="#fffaf0" fill="'+(i%2?'#286c87':'#bd583b')+'"/>';}).join('')+
      '<path id="trace" fill="none" stroke="#b85d3f" stroke-width="2" stroke-linecap="round"/>'+
      '<circle id="here" cx="12" cy="54" r="5" stroke="white" stroke-width="2" fill="#2e574e"/>';
    marker=$('here');trace=$('trace');
    trace.samples=0;
    const p=event==='cup'?cupPar():par(c);
    $('targets').replaceChildren(...podium(p).map((v,i)=>{
      const span=node('span',seconds(v));
      span.prepend(node('i','', 'medal '+['','silver','bronze'][i]));
      return span;
    }));
  }
  function cue(){
    const g=run.course.gates[run.next],after=run.course.gates[run.next+1];
    if(run.next>=run.end)return '⚑ '+Math.ceil(run.finish-run.y)+' m';
    const arrow=(x,gate)=>Math.abs(x-gate.x)<=gate.width/2-3?'↓':x<gate.x?'↘':'↙';
    const ahead=run.x+Math.sin(run.angle)*run.course.speed*(run.brake?.06:run.ice?.34:.16);
    const next=run.next+1<run.end?'  · '+arrow(g.x,after):'';
    return two(run.next+1)+' '+arrow(ahead,g)+(g.fork?' ★'+arrow(ahead,g.fork):'')+' '+Math.ceil(g.y-run.y)+' m'+next;
  }
  function hud(){
    label($('time'),format(Math.round(run.elapsed*100)));
    label($('gates'),run.passed+' / '+(run.end-run.first));
    label($('penalty'),t('seconds',{n:run.penalty}));
    const active=mode==='running';
    const msg=active&&run.feedback?.until>run.elapsed?run.feedback.kind:'';
    label($('feedback'),msg?t(msg):'');
    if($('feedback').dataset.kind!==msg)$('feedback').dataset.kind=msg;
    label($('forecast'),cue());
    const hop=$('jump');
    const blocked=!active||run.recover>0||run.slow>0;
    if (hop.disabled!==blocked) hop.disabled=blocked;
    hop.style.setProperty('--ready',100*(1-Math.max(run.recover/Slalom.RECOVER,run.slow/1.25))+'%');
    const status=run.air?'↟ ':run.brake?'Ⅱ ':run.boost?'★ ':run.ice?'❄ ':'';
    label($('velocity'),active?status+Math.round(run.velocity)+' m/s':run.course.finish+' m');
    const n=run.splits.length;
    let info='';
    if(active&&run.sector>=0)info=t('practice')+' S'+(run.sector+1);
    if(active&&n&&run.elapsed<splitUntil){
      const cs=run.splits[n-1].cs,prev=prior.splits[n-1];
      info='S'+n+'  '+(prev?delta(cs-prev):seconds(cs));
      $('split').classList.toggle('behind',!!prev&&cs>prev);
    }
    label($('split'),info);
    if(marker&&mode!=='ready'){
      marker.setAttribute('cx',12+run.y/run.course.finish*276);
      marker.setAttribute('cy',54+run.x*.42);
      if(trace.samples!==run.trail.length){
        trace.samples=run.trail.length;
        const p=run.trail.at(-1),x=12+p.y/run.course.finish*276,y=54+p.x*.42;
        trace.setAttribute('d',(trace.getAttribute('d')||'M'+x+' '+y)+' L'+x.toFixed(1)+' '+y.toFixed(1));
      }
    }
  }
  function sync(){
    const c=run.course,locked=mode!=='ready',practice=run.sector>=0;
    modes.forEach(b=>{b.disabled=locked;b.setAttribute('aria-pressed',b.dataset.event===event);});
    for(const id of ['prev','next'])$(id).disabled=locked||event==='daily';
    document.querySelector('.nav').classList.toggle('daily',event==='daily');
    $('choose').disabled=locked;
    label($('track'),title(c));
    label($('note'),practice?t('practice')+' · S'+(run.sector+1):info(c));
    const best=book.best(c);
    label($('best'),best.cs?format(best.cs):'—');
    label($('storage'),book.temporary?t('temporary'):'');
    $('show-ghost').setAttribute('aria-pressed',book.show);
    $('pause').disabled=mode!=='running';
    edges.forEach(btn=>{btn.disabled=mode!=='running';});
    label($('go').querySelector('span'),t(mode==='ready'?'start':'retry'));
    label($('lesson'),features(c)?[c.ice.length?t('iceTip'):'',c.gates.some(g=>g.fork)?t('goldTip'):''].join(' ').trim():t('lesson'));
    label($('steer-note'),t('steer'));
    if(mode==='ready'||!marker)drawMap();
    hud();renderPanel();scene.draw(run,mode);
  }
  function routeList(content){
    const list=node('div');list.id='routes';
    const choices=event==='daily'?[run.course]:event==='cup'?tours:order;
    choices.forEach((c,i)=>{
      const btn=node('button','','route');
      btn.setAttribute('aria-pressed',event==='cup'?i===cup:c===run.course);
      if(event==='cup'){
        const data=book.tour(i),best=data.best.length?sum(data.best):0;
        btn.append(node('b',cupName(i)+' · '+(data.times.length+1)+'/3'),node('small',c.map(title).join(' · ')),
          node('small',t('best')+' '+(best?format(best)+' · '+medal(best,sum(c.map(par))):'—')));
      }else{
        const cs=book.best(c).cs;
        const detail=['meadow','pines','pass'].includes(c.id)?t(c.id+'Note'):gateCount(c)+' · '+c.finish+' m';
        btn.append(node('b',(c.parts?'':two(i+1)+'  ')+title(c)),node('small',detail),
          node('small',features(c)||t('target')+' '+seconds(par(c))),
          node('small',cs?format(cs)+'  '+medal(cs,par(c)):'—'));
      }
      btn.onclick=()=>select(event,i);list.append(btn);
    });
    content.append(list);
    if(event==='daily')content.append(node('p',info(run.course)),node('p',t('dailyTip')));
    if(event==='cup')content.append(node('p',t('cupTip')));
  }
  function renderPanel(){
    const view=panel||mode;
    const open=['routes','help','paused','finish'].includes(view);
    $('overlay').hidden=!open;
    document.querySelector('.race').inert=document.querySelector('.course-paper').inert=open;
    if(!open)return;
    document.querySelector('.slip').dataset.view=view;
    const content=$('content'),c=run.course;
    content.replaceChildren();
    const isHelp=view==='help',isList=view==='routes',done=view==='finish',practice=run.sector>=0;
    const next=done&&!practice&&event==='cup'&&!lastStage();
    const heading=isHelp?'help':isList?(event==='solo'?'courses':event):!done?'paused':practice?'practice':lastStage()?'cupFinish':newBest?'record':'finish';
    label($('state-title'),t(heading));
    label($('course-state'),[title(c),event==='cup'?progress():gateCount(c),practice?'S'+(run.sector+1):''].join('  '));
    $('close').hidden=!isHelp&&!isList;
    const actions=document.querySelector('.actions');
    actions.hidden=isHelp||isList;
    $('restart').hidden=done&&!next&&!practice;
    label($('resume'),t(!done?'resume':next?'advance':lastStage()?'againCup':'retry'));
    label($('restart'),t(practice&&done?'full':'retry'));
    label($('secondary'),t('choose'));
    if(isHelp){
      for(const key of ['steer','lesson','controlTip','jumpTip','iceTip','goldTip','splitTip','cupTip','dailyTip','keys']){
        const row=node('p',t(key));if(['steer','iceTip','goldTip'].includes(key))row.className='good';
        content.append(row);
      }
    }else if(isList)routeList(content);
    else{
      if(done){
        const cs=run.splits.at(-1).cs,total=node('strong',format(cs));total.id='total';
        const breakdown=node('p',t('sum',{time:format(cs-run.penalty*100),penalty:seconds(run.penalty*100)}));breakdown.id='breakdown';
        if(run.clear.size)breakdown.append(' · ↑ '+t('jump')+' ×'+run.clear.size);
        content.append(total,breakdown);
        if(!practice){
          const report=medal(cs,par(c))+' · '+(prior.cs?delta(cs-prior.cs)+' · ':'')+t('best')+' '+format(book.best(c).cs);
          const rank=node('div',report,'rank');
          const i=podium(par(c)).findIndex(n=>cs<=n);
          if(i>=0)rank.prepend(node('i','','medal '+['','silver','bronze'][i]));
          content.append(rank);
          if(event==='cup'){
            const cumulative=sum(stages)+cs;
            content.append(node('div',cupName(cup)+'  '+format(cumulative)+(lastStage()?'  '+medal(cumulative,cupPar())+' · '+t('best')+' '+format(sum(book.tour(cup).best)):''),'rank'));
          }
        }
      }
      if(!practice){
        if(done){
          const review=node('div','','review');
          run.lines.forEach(({index,gold})=>{
            const ok=run.results[index];
            review.append(node('span',(gold?'★':ok?'✓':'×')+two(index+1),gold?'boost':ok?'good':'bad'));
          });
          content.append(review);
        }
        content.append(node('p',t('trySplit')+' · '+t('target')+' '+seconds(par(c)),'report'));
        const sectors=node('div','','sectors');
        for(let i=0;i<3;i++){
          const b=node('button','','sector'),s=run.splits[i],a=run.splits[i-1];
          const cs=s?s.cs-(a?.cs||0):null,ref=prior.splits[i]-(prior.splits[i-1]||0);
          const miss=s?s.miss-(a?.miss||0):0;
          const count=s?s.passed-(a?.passed||0):0;
          b.append(node('b','S'+(i+1)),node('span',cs?seconds(cs):'—'),
            node('span',cs&&ref?delta(cs-ref):'—',cs>ref?'bad':'good'),
            node('span',cs?'✓'+count+' ×'+miss:'',miss?'bad':'good'),node('span',t('practice')+' ›'));
          b.onclick=()=>start(i);sectors.append(b);
        }
        content.append(sectors);
      }else content.append(node('p',t('noRecord'),'report'));
      if(book.temporary)content.append(node('p',t('temporary'),'report'));
    }
    if(window.BooplandFeed)content.append(node('p',window.BooplandFeed.saveNote,'report'));
  }
  function directions(){
    const inputs=[...fingers.values()];
    const l=keys.has('ArrowLeft')||keys.has('KeyA')||inputs.includes(-1);
    const r=keys.has('ArrowRight')||keys.has('KeyD')||inputs.includes(1);
    const brake=keys.has('ArrowDown')||keys.has('KeyS')||inputs.includes(0)||(l&&r);
    return [l,brake,r];
  }
  function inputStyle(){const active=directions();edges.forEach((b,i)=>b.classList.toggle('held',active[i]));}
  function stop(){
    cancelAnimationFrame(frame);frame=0;last=null;keys.clear();fingers.clear();inputStyle();
  }
  function reset(c,sector=-1){
    stop();carry=splitUntil=0;mode='ready';panel='';newBest=false;
    prior=book.best(c);run=createRun(c,sector);
    marker=null;
    if(book.show&&sector<0)run.ghost=prior.trail;
  }
  function select(type,index){
    event=type;
    if(type==='cup'){
      cup=index??cup;stages=[...book.tour(cup).times];reset(tours[cup][stages.length]);
    }else if(type==='daily')reset(today());
    else{solo=index??solo;reset(order[solo]);}
    sync();
  }
  function start(sector=run.sector){
    const c=run.course;
    if(c.parts&&sector<0&&c.day!==dateCode()){
      select('daily');return;
    }
    reset(c,sector);
    play();
  }
  function play(){
    panel='';mode='running';last=null;sync();canvas.focus({preventScroll:true});
    frame=requestAnimationFrame(tick);
  }
  function pause(){
    if(mode!=='running')return;
    stop();mode='paused';sync();$('resume').focus({preventScroll:true});
  }
  function tick(now){
    if(mode!=='running')return;
    if(last!==null){
      const dt=(now-last)/1000;
      if(dt>.40){pause();return;}
      carry+=Math.max(0,dt);
      const [left,brake,right]=directions(),steer=Number(right)-Number(left);
      const n=run.splits.length;
      while(carry>=STEP&&!run.finished){step(run,steer,STEP,brake);carry-=STEP;}
      if(n!==run.splits.length)splitUntil=run.elapsed+1.9;
    }
    last=now;
    if(run.finished){
      stop();mode='finish';newBest=book.save(run,dateCode());
      if(lastStage())book.commit(cup,[...stages,run.splits.at(-1).cs]);
      sync();$('resume').focus({preventScroll:true});return;
    }
    hud();scene.draw(run,mode);frame=requestAnimationFrame(tick);
  }
  function openPanel(view){
    if(mode==='running')pause();
    panel=view;renderPanel();$('content').scrollTop=0;$('close').focus({preventScroll:true});
  }
  function closePanel(){
    const view=panel;panel='';renderPanel();
    $(mode==='ready'?view==='help'?'help':'choose':'resume').focus({preventScroll:true});
  }
  $('help').onclick=()=>panel?closePanel():openPanel('help');
  $('close').onclick=closePanel;
  $('choose').onclick=()=>openPanel('routes');
  modes.forEach(b=>b.onclick=()=>select(b.dataset.event));
  for(const [id,dir] of [['prev',-1],['next',1]])$(id).onclick=()=>select(event,((event==='cup'?cup:solo)+count()+dir)%count());
  $('show-ghost').onclick=()=>{
    book.toggle();run.ghost=book.show&&run.sector<0?prior.trail:[];sync();
  };
  $('go').onclick=()=>start();$('pause').onclick=pause;
  $('resume').onclick=()=>{
    if(mode==='paused')play();
    else if(event==='cup'&&run.sector<0){
      if(!lastStage())book.commit(cup,[...stages,run.splits.at(-1).cs]);
      select('cup');start();
    }else start();
  };
  $('restart').onclick=()=>start(mode==='finish'?-1:run.sector);
  $('secondary').onclick=()=>{
    select(event);$('choose').focus({preventScroll:true});
  };
  function bindSteering(el,direction){
    el.addEventListener('pointerdown',e=>{
      if(mode!=='running'||e.button!==0)return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId,direction(e));inputStyle();
    });
    if(el===canvas)el.addEventListener('pointermove',e=>{
      if(fingers.has(e.pointerId)){fingers.set(e.pointerId,direction(e));inputStyle();}
    });
    const release=e=>{fingers.delete(e.pointerId);inputStyle();};
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,release);
    el.addEventListener('contextmenu',e=>e.preventDefault());
  }
  let swipe;
  function hop(){
    if(mode==='running'&&Slalom.jump(run)) hud();
  }
  $('jump').onclick=hop;
  canvas.addEventListener('pointerdown',e=>{
    if(mode==='running'&&e.button===0)swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!fingers.has(e.pointerId)||swipe?.id!==e.pointerId)return;
    const up=swipe.y-e.clientY;
    if(up>34 && up>Math.abs(swipe.x-e.clientX)*1.5){swipe=null;hop();}
  });
  bindSteering(canvas,e=>e.clientX<canvas.getBoundingClientRect().left+canvas.clientWidth/2?-1:1);
  edges.forEach(b=>bindSteering(b,()=>Number(b.dataset.dir)));
  const steerKeys=['ArrowLeft','ArrowRight','ArrowDown','KeyA','KeyD','KeyS'];
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(panel){
      if(e.code==='Escape'){e.preventDefault();closePanel();}
      return;
    }
    if(['Escape','KeyP'].includes(e.code)&&['running','paused'].includes(mode)){
      e.preventDefault();if(!e.repeat){if(mode==='running')pause();else play();}return;
    }
    if(e.code==='KeyR'&&mode!=='ready'&&!e.repeat){e.preventDefault();start();return;}
    if(mode!=='running')return;
    if(e.code==='ArrowUp'||e.code==='KeyW'){e.preventDefault();if(!e.repeat)hop();return;}
    if(steerKeys.includes(e.code)){e.preventDefault();keys.add(e.code);inputStyle();}
    else if((e.code==='Space'||e.code==='Enter')&&edges.includes(e.target)){
      e.preventDefault();fingers.set('keyboard',Number(e.target.dataset.dir));inputStyle();
    }
  });
  window.addEventListener('keyup',e=>{
    keys.delete(e.code);if(e.code==='Space'||e.code==='Enter')fingers.delete('keyboard');inputStyle();
  });
  window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pause();
    else if(mode==='ready'&&event==='daily'&&run.course.day!==dateCode())select('daily');
  });
  window.addEventListener('orientationchange',pause);
  screen.orientation?.addEventListener?.('change',pause);
  const orientation=matchMedia('(orientation: portrait)');
  if(orientation.addEventListener)orientation.addEventListener('change',pause);
  else orientation.addListener(pause);
  function resize(){scene.resize();scene.draw(run,mode);}
  window.addEventListener('slalom:records',()=>{
    if(mode==='ready'&&!panel)select(event);else sync();
  });
  window.BooplandDay?.onChange(()=>{if(mode==='ready'&&event==='daily'&&!panel)select('daily');});
  window.addEventListener('boopland:languagechange',sync);
  select('solo',window.BooplandFeed?.pick(order.length));resize();
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  window.addEventListener('resize',resize);
})();
