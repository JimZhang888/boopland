(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other, before) {
      T.levels.forEach((L,i) => {
        const old=other.pages?.[i], page=next.pages[i];
        if (!old || typeof old!=='object' || Array.isArray(old)) return;
        if (!page || JSON.stringify(page)===JSON.stringify(before.pages?.[i])) {
          next.pages[i]=old;
          return;
        }
        // Measurements in the original and revised physics are independent.
        const rank=p=>T.stars(L,p.h,p.w)*10000+score(p.h,p.w);
        function combine(a,b) {
          const plan=savedPlan(b?.best,L), local=savedPlan(a.best,L);
          if (plan && (!local || rank(plan)>rank(local) ||
              (rank(plan)===rank(local) && T.cost(plan.edges)<T.cost(local.edges)))) a.best=plan;
          const strength=L.free && savedPlan(b?.strongest,L);
          if (strength && strength.w>(savedPlan(a.strongest,L)?.w??0)) a.strongest=strength;
        }
        if (page.physics===2) {
          if (old.physics===2) combine(page,old);
          combine(page.legacy??={},old.physics===2?old.legacy:old);
        } else combine(page,old.physics===2?old.legacy:old);
      });
    }
  });
  const T=Tower, scene=TowerScene, $=id=>document.getElementById(id), board=$('board');
  const t=(key,params)=>BooplandI18n.t('tower.'+key,params);
  const key='boopland-paper-tower-v1', last=T.levels.length-1;
  const toolNames=T.types.map(m=>m.name),eraser=T.types.length;
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
  const nullInput=()=>({from:null,hover:null,invalid:false,erase:-1,lens:null});
  let saved={},slot,idx,drag=null,guiding=false,tip=null,open=null,paused=false,speed=1,raf=0;
  let prior=0,remainder=0,keyboard=null,slowSave=false;
  const v={...nullInput(),sim:null,tool:0,guide:null,mark:null};
  function storage(){return window.BooplandFeed?.storage??localProgress;}
  try {
    const data=JSON.parse(storage().getItem(key));
    if(data?.pages && typeof data.pages==='object' && !Array.isArray(data.pages))saved=data;
  } catch { /* Local storage is optional. */ }
  saved.pages??={};
  function persist(){
    saved.index=idx;
    try{storage().setItem(key,JSON.stringify(saved));slowSave=false;}catch{slowSave=true;}
  }
  function validDesign(edges,L=v.L){
    return Array.isArray(edges)&&edges.length<=T.limit&&edges.every(e=>T.valid(e,L))&&T.cost(edges)<=L.budget;
  }
  function validLoad(w,L=v.L){
    return Number.isFinite(w)&&w>0&&(L.free||w<=T.challengeLimit);
  }
  function savedPlan(plan,L=v.L){
    return validLoad(plan?.w,L)&&validDesign(plan.edges,L)&&plan.h===T.deck(plan.edges)?.y*2?plan:null;
  }
  const award=(L,page)=>Math.max(0,...[page?.best,page?.legacy?.best]
    .filter(Boolean).map(p=>T.stars(L,p.h,p.w)));
  function choose(i){
    cancelAnimationFrame(raf);
    idx=i;
    v.L=T.levels[i];
    const old=saved.pages[i]||{};
    // Older measurements used endpoint loading. Preserve drawings and
    // achievements, but compare new runs only with the same physics.
    const archive=old.physics===2?old.legacy:old;
    const current=old.physics===2?old:{};
    const history=a=>Array.isArray(a)?a.filter(edges=>validDesign(edges)).slice(-24):[];
    slot=saved.pages[i]={
      physics:2,
      legacy:{best:savedPlan(archive?.best),strongest:v.L.free?savedPlan(archive?.strongest):null},
      edges:validDesign(old.edges)?old.edges:v.L.start,
      undo:history(old.undo),redo:history(old.redo),
      best:savedPlan(current.best),
      strongest:v.L.free?savedPlan(current.strongest):null,
      w:validLoad(current.w)?current.w:0
    };
    Object.assign(v,nullInput(),{sim:null,tool:0,edges:slot.edges,mark:null});
    guiding=i===0 && JSON.stringify(v.edges)===JSON.stringify(v.L.start);
    tip=null; drag=null; keyboard=null;
    persist();refresh();
  }
  function guide(){
    v.guide=null;
    if(!guiding)return;
    // Extra joints may already divide a suggested beam into shorter pieces.
    const g=v.L.guide.find(e=>T.add(v.edges,e,v.L).error!=='same');
    if(!g){guiding=false;return;}
    v.guide=g;v.tool=g[4];
  }
  function message(k,values){
    tip=k?{k,values:k==='full'?{max:T.limit}:values}:null;
    renderTip();
  }
  const score=(h,w)=>Math.round(h*w);
  function firstFailure(sim){
    const first=sim.firstBreak;
    return t('first',{w:first.load.toFixed(1),n:first.bars.length})+' · '+t(first.reason);
  }
  function renderTip(){
    const {sim,L,edges}=v;
    let msg;
    if(sim){
      if(sim.firstBreak&&(sim.stop||!paused)){
        msg=firstFailure(sim);
      }else if(sim.stop){
        const fail=sim.failed?.reason;
        msg=fail?t(fail):sim.h<L.h?t('short',{n:L.h}):t('bonus',{h:L.h+2,w:L.load*1.5});
        if(!fail&&!L.free&&sim.held===T.challengeLimit)msg=t('max');
      }else msg=t(paused?'paused':sim.failed?sim.failed.reason:L.free?'continuous':'stress');
    }else if(tip)msg=t(tip.k,tip.values);
    else if(v.tool===eraser)msg=t('rub');
    else if(v.from)msg=t('second');
    else if(v.guide)msg=t('follow',{m:t(toolNames[v.tool])});
    else if(v.tool===3)msg=t('concreteTip');
    else if(!edges.length)msg=t('begin');
    else if(!T.deck(edges))msg=t('noDeck');
    else if(v.tool===2)msg=t('ropeTip');
    else if(v.tool===1)msg=t('steelTip');
    else if(L.free)msg=t('continuous');
    else msg=t(T.deck(edges).y*2>=L.h?'try':'grow');
    if($('tip').textContent!==msg)$('tip').textContent=msg;
  }
  function setText(id,str){const el=$(id);if(el.textContent!==String(str))el.textContent=str;}
  function refresh(){
    const {L,sim,edges}=v;
    const h=sim?.h??(T.deck(edges)?.y||0)*2,w=sim?.held??slot.w;
    const cost=T.cost(edges);
    setText('num',L.free?'∞':String(idx+1).padStart(2,'0'));
    setText('name',t('l'+idx));
    $('earned').classList.toggle('members',L.free);
    setText('earned',L.free?t('members')+' '+edges.length+'/'+T.limit:stars(award(L,slot)));
    const weather=$('weather'),wind=L.wind;
    weather.firstChild.style.transform=wind<0?'scaleX(-1)':'';
    weather.lastChild.textContent=[wind?(wind<0?'← ':'→ ')+Math.round(Math.abs(wind)*20)+' m/s':t('calm'),L.offset?t(L.offset<0?'left':'right'):''].filter(Boolean).join(' · ');
    setText('h',h);setText('w',w||'–');setText('cost',cost);
    setText('hGoal',L.free?'':' / '+L.h);setText('wGoal',L.free?'':' / '+L.load);
    setText('budget',' / '+(L.free?'∞':L.budget));
    $('spent').style.width=(cost/L.budget*100)+'%';
    $('h').classList.toggle('ok',h>0 && h>=L.h);
    $('w').classList.toggle('ok',w>=L.load);
    $('edit').hidden=!!sim;$('run').hidden=!sim;
    $('hint').hidden=!!sim;
    if(!sim){
      guide();
      $('hint').setAttribute('aria-pressed',String(guiding));
      $('hint').setAttribute('aria-label',t('hint'));
      $('hint').title=t('hint');
      document.querySelectorAll('[data-tool]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.tool===v.tool)));
      $('undoBtn').disabled=!v.from&&!slot.undo.length;
      $('redoBtn').disabled=!slot.redo.length;
      $('clear').disabled=!edges.length;
    } else stats();
    renderTip();scene.draw(v);
  }
  function resetPointer(){
    Object.assign(v,nullInput());drag=null;tip=null;keyboard=null;
  }
  function change(edges,fromHistory=false){
    if(!fromHistory){
      slot.redo=[];
      slot.undo.push(v.edges);
      if(slot.undo.length>24)slot.undo.shift();
    }
    resetPointer();
    v.edges=slot.edges=edges;slot.w=0;v.mark=null;
    persist();refresh();
  }
  function travel(undo){
    if(v.sim)return;
    if(v.from){resetPointer();refresh();return;}
    const from=undo?slot.undo:slot.redo;
    if(!from.length)return;
    (undo?slot.redo:slot.undo).push(v.edges);
    change(from.pop(),true);
  }
  function select(i){
    if(v.sim)return;
    resetPointer();guiding=false;v.tool=i;refresh();
  }
  document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>select(+b.dataset.tool));
  $('hint').onclick=()=>{
    resetPointer();guiding=!guiding;const wanted=guiding;
    refresh();if(wanted&&!v.guide)message('complete');
  };
  $('undoBtn').onclick=()=>travel(true);
  $('redoBtn').onclick=()=>travel(false);
  $('clear').onclick=()=>{guiding=false;change([]);};
  function connect(a,b) {
    if(same(a,b)){resetPointer();refresh();return;}
    const result=T.add(v.edges,[...a,...b,v.tool],v.L);
    if(result.error){resetPointer();refresh();message(result.error);return;}
    change(result.edges);
  }
  function remove(i){
    if(i>=0){guiding=false;change(v.edges.filter((_,j)=>j!==i));}
  }
  function moveJoint(a,b){
    if(!b||same(a,b)){resetPointer();refresh();return false;}
    const result=T.relocate(v.edges,a,b,v.L);
    if(result.error){resetPointer();refresh();message(result.error);return false;}
    guiding=false;
    change(result.edges);
    return true;
  }
  function point(p) {
    if(!p)return;
    if(v.from)connect(v.from,p);
    else{v.from=p;tip=null;refresh();}
  }
  function hover(p){
    v.hover=p;v.invalid=false;tip=null;
    if(v.from&&p&&!same(p,v.from)){
      const result=T.add(v.edges,[...v.from,...p,v.tool],v.L);
      v.invalid=!!result.error;
      message(result.error||'preview',{n:result.delta>0?'+'+result.delta:result.delta});
    }else renderTip();
    scene.draw(v);
  }
  const near=e=>scene.nearest(e.clientX,e.clientY,v.L);
  const hit=e=>scene.hit(e.clientX,e.clientY,v.edges);
  function lens(e){
    if(!drag||e.pointerType==='mouse')return;
    const r=board.getBoundingClientRect();
    v.lens=[e.clientX-r.x,e.clientY-r.y];
  }
  board.addEventListener('pointerdown',e=>{
    if(v.sim||drag||e.button!==0)return;
    keyboard=null;
    const p=near(e);
    if(v.tool!==eraser&&!p)return;
    board.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,p,held:v.from,
      joint:v.tool===eraser&&p?.[1]>0&&T.nodes(v.edges,v.L).has(p.join())};
    lens(e);
    if(v.tool===eraser){v.erase=hit(e);scene.draw(v);}
    else {v.from??=p;hover(p);}
  });
  board.addEventListener('pointermove',e=>{
    if(v.sim||drag&&drag.id!==e.pointerId)return;
    lens(e);
    if(drag?.joint){
      const b=near(e);
      if(!same(b,drag.p))drag.moved=true;
      v.erase=-1;
      const r=b&&!same(b,drag.p)?T.relocate(v.edges,drag.p,b,v.L):{};
      message(r.error||(r.edges?'preview':'rub'),{n:r.delta>0?'+'+r.delta:r.delta});
      scene.draw({...v,hover:b,invalid:!!r.error,preview:r.edges});
    }else if(v.tool===eraser){v.erase=hit(e);scene.draw(v);}
    else hover(near(e));
  });
  board.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const {p,held,joint,moved}=drag,b=near(e);drag=null;
    v.lens=null;
    if(joint&&(moved||!same(b,p))){moveJoint(p,b);return;}
    if(v.tool===eraser){remove(hit(e));v.erase=-1;scene.draw(v);return;}
    if(!b){resetPointer();refresh();}
    else if(!held&&same(b,p)){v.hover=null;refresh();}
    else connect(held||p,b);
  });
  function cancel(){resetPointer();refresh();}
  board.addEventListener('pointercancel',cancel);
  board.addEventListener('lostpointercapture',()=>{if(drag)cancel();});
  board.addEventListener('pointerleave',()=>{
    if(!drag&&!v.sim){v.hover=null;v.erase=-1;v.invalid=false;if(v.from)message(null);scene.draw(v);}
  });
  board.oncontextmenu=e=>{e.preventDefault();if(!v.sim)cancel();};
  function record(saveNow=true){
    const s=v.sim;
    slot.w=s.held;
    const prev=slot.best;
    const rank=(h,w)=>T.stars(v.L,h,w)*10000+score(h,w);
    if(s.held && (!prev || rank(s.h,s.held)>rank(prev.h,prev.w) ||
      (rank(s.h,s.held)===rank(prev.h,prev.w)&&T.cost(v.edges)<T.cost(prev.edges))))
      slot.best={h:s.h,w:s.held,edges:v.edges};
    if(v.L.free && s.held>(slot.strongest?.w??0))
      slot.strongest={h:s.h,w:s.held,edges:v.edges};
    if(saveNow)persist();
  }
  function loadSteps(s){
    // Challenges show proof steps. In free build sample the confirmed load
    // once a second and keep the current load separate from those samples.
    const continuous=s.L.free;
    const target=s.failed?'broken':s.stop?'held':'active';
    const current=continuous||s.failed?Number(s.load.toFixed(1)):s.goal;
    const sample=continuous?Math.floor(s.tick*T.dt):s.held;
    const stamp=[current,sample,target].join();
    if(s.chart===stamp)return;
    s.chart=stamp;
    if(s.held && s.lastSample!==sample && s.steps.at(-1)!==s.held){
      s.steps.push(s.held);s.lastSample=sample;
    }
    const series=(target==='held'?s.steps:s.steps.concat(current)).slice(continuous?-4:-6);
    $('steps').replaceChildren(...series.map((n,i)=>{
      const bar=document.createElement('span'),label=document.createElement('em');
      bar.className=i===series.length-1?target:'held';
      bar.style.height=(55*n/Math.max(s.L.load,current))+'px';
      label.textContent=n+' t';
      bar.append(label);return bar;
    }));
  }
  function setHidden(id,value){
    const node=$(id);
    if(node.hidden!==value)node.hidden=value;
  }
  function stats(){
    const s=v.sim,done=!!s.stop;
    loadSteps(s);
    const earned=T.stars(v.L,s.h,s.held);
    setText('w',s.held||(done&&v.L.free?'0':'–'));
    $('w').classList.toggle('ok',s.held>=v.L.load);
    setHidden('pause',done);setHidden('speed',done);
    setHidden('extend',s.stop!=='pass');
    setHidden('next',!done||!earned);
    setText('next',t(idx===last-1?'levels':'next'));
    setText('pause',t(paused?'resume':'pause'));
    setText('speed',speed+'×');
    setHidden('stress',done);
    const b=s.firstBreak?.bar;
    setHidden('diagnosis',!b);
    if(b){
      const [kind,value,limit]=b.mode==='bend'?['bending',b.moment*2,b.m.bend*2]:
        b.mode==='shear'?['shearLabel',b.shear,b.m.shear]:
        b.mode==='pull'?['tension',b.force,b.m.pull]:['compression',-b.force,b.compression];
      setText('diagnosis',t(b.m.name)+' · '+t(kind)+' '+value.toFixed(1)+' / '+limit.toFixed(1)+(kind==='bending'?' t·m':' t'));
    }
    if(done){
      setText('phase',t(v.L.free?'capacity':earned?'pass':'retry'));
      setText('now',v.L.free?s.held.toFixed(1)+' t':stars(earned));
      const points=t('points',{n:score(s.h,s.held)});
      setText('summary',v.L.free?t('collapse',{w:s.failed.load.toFixed(1)})+' · '+points:
        points+' · '+t('record',{n:score(slot.best?.h||0,slot.best?.w||0)}));
    }else{
      setText('phase',t(paused?'paused':s.failed?'limit':'testing'));
      setText('now',s.load.toFixed(1)+' t');
      const fill=$('stress').firstChild;
      fill.style.width=Math.min(100,s.peak*100)+'%';
      fill.style.backgroundColor=s.peak<.52?'#579774':s.peak<.8?'#e1ad47':'#d75639';
      setText('summary',t('peak',{n:Math.round(s.peak*100)}));
    }
    renderTip();
  }
  function frame(now){
    const s=v.sim;
    if(!s||s.stop||paused)return;
    if(prior)remainder+=Math.min(100,now-prior)*.001*speed;
    prior=now;
    const w=s.held;
    while(remainder>=T.dt&&!s.stop){T.step(s);remainder-=T.dt;}
    if(w!==s.held||s.stop){
      // Keep the in-memory record current without writing a large plan every frame.
      const saveNow=!s.L.free || s.stop || s.tick-s.savedTick>=1/T.dt;
      record(saveNow);
      if(saveNow)s.savedTick=s.tick;
    }
    if(s.stop){refresh();return;}
    stats();scene.draw(v);
    raf=requestAnimationFrame(frame);
  }
  function play(){
    cancelAnimationFrame(raf);
    paused=false;prior=remainder=0;
    refresh();raf=requestAnimationFrame(frame);
  }
  function pause(){
    if(!v.sim||v.sim.stop)return;
    if(paused)play();
    else{cancelAnimationFrame(raf);paused=true;persist();stats();}
  }
  function build(){
    cancelAnimationFrame(raf);
    persist();
    const s=v.sim;
    v.mark=s.firstBreak?.bars.map(b=>b.i)??null;
    const issue=s.firstBreak?.reason||s.failed?.reason;
    v.sim=null;resetPointer();refresh();
    if(issue)message(issue);
  }
  function start(){
    if(v.sim)return;
    resetPointer();
    v.sim=T.make(v.edges,v.L);
    v.mark=null;
    if(!v.sim){refresh();message('noDeck');return;}
    v.sim.steps=[];
    v.sim.savedTick=0;
    play();
  }
  $('start').onclick=start;
  $('pause').onclick=pause;
  $('speed').onclick=()=>{speed=speed===8?1:speed*2;stats();};
  $('build').onclick=build;
  $('extend').onclick=()=>{T.push(v.sim);play();};
  $('next').onclick=()=>idx===last-1?show('levels'):choose(idx+1);
  function hide(){
    $('modal').close();open=null;
  }
  function show(type){
    if(v.sim&&!v.sim.stop&&!paused)pause();
    if(drag)cancel();
    open=type;
    const root=$('contents');
    root.replaceChildren();
    $('modal').querySelector('h2').textContent=t(type);
    function element(tag,str,parent=root) {
      const el=document.createElement(tag);el.textContent=str;parent.append(el);return el;
    }
    function button(title,action,sub){
      const b=element('button',''),label=element('span',title,b);
      if(sub)element('small',sub,label);
      b.onclick=()=>{hide();action();};return b;
    }
    if(type==='levels'){
      const order=[last,...Array.from({length:last},(_,i)=>i)];
      for(const i of order){
        const L=T.levels[i];
        const b=button((L.free?'∞':String(i+1).padStart(2,'0'))+'  '+t('l'+i),()=>choose(i),
          L.free?t('sandbox'):L.h+' m  ·  '+L.load+' t  ·  '+t('cost')+' '+L.budget);
        if(!L.free)element('span',stars(award(L,saved.pages[i])),b).className='stars';
        if(i===idx)b.className='current';
      }
    }else if(type==='plans'){
      const best=slot.best;
      const load=(e,w=0)=>{if(v.sim)build();guiding=false;change(e);slot.w=w;persist();refresh();};
      button(t('restore'),()=>load(v.L.start),t('l'+idx));
      button(t('best'),()=>load(best.edges,best.w),best?best.h+' m × '+best.w+' t   ·   '+t('points',{n:score(best.h,best.w)}):t('none')).disabled=!best;
      const heavy=slot.strongest;
      if(heavy)button(t('strongest'),()=>load(heavy.edges,heavy.w),heavy.w.toFixed(1)+' t · '+heavy.h+' m');
      for(const [k,p] of [['best',slot.legacy.best],['strongest',slot.legacy.strongest]]){
        if(p)button(t('previous')+' · '+t(k),()=>load(p.edges),p.h+' m × '+p.w+' t');
      }
      button(t(v.L.free?'levels':'l12'),()=>v.L.free?show('levels'):choose(last));
      for(const [name,edges] of [['postExample',T.postExample()],['slim',T.example(false)],['wide',T.example(true)],['loadExample',T.loadExample()]]){
        button(T.deck(edges).y*2+' m · '+t(name),()=>{
          if(!v.L.free)choose(last);
          load(edges);
        },t('l12'));
      }
      element('small',window.BooplandFeed?.saveNote||t(slowSave?'temporary':'saved'));
    }else{
      for(const k of ['how','force','rule','bonusRule','keys']){
        const p=element('p','');
        element('strong',t(k),p);element('span',t(k+'Text'),p);
        if(k==='force'){
          const table=element('table','');
          const row=element('tr','',element('thead','',table));
          for(const name of ['material','compression','tension','shearLabel','mass'])element('th',t(name),row);
          const body=element('tbody','',table);
          for(const m of T.types){
            const tr=element('tr','',body);
            element('th',t(m.name),tr);
            for(const n of [m.push,m.pull,m.shear,Math.round(2000*m.weight)])element('td',n||'—',tr);
          }
          element('small',t('ratings'));
          element('p',t('concreteTip'));
        }
      }
    }
    element('a',BooplandI18n.t('common.back')).href=BooplandI18n.withLanguage('../../games.html');
    if(!$('modal').open)$('modal').showModal();
    $('modal').scrollTop=0;
  }
  for(const k of ['levels','plans','help'])$(k).onclick=()=>show(k);
  $('closeBtn').onclick=hide;
  $('modal').oncancel=()=>{open=null;};
  $('modal').onclick=e=>{
    const r=$('modal').getBoundingClientRect();
    if(e.target===$('modal')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))hide();
  };
  window.addEventListener('keydown',e=>{
    if(open||e.altKey)return;
    const k=e.key.toLowerCase();
    if(e.ctrlKey||e.metaKey){
      if(k==='z'||k==='y'){e.preventDefault();travel(k==='z'&&!e.shiftKey);}
      return;
    }
    if(['button','a'].includes(e.target.localName) && (k==='enter'||k===' '))return;
    if(k===' '){e.preventDefault();if(!e.repeat)v.sim?pause():start();return;}
    if(k==='escape'){v.sim?pause():cancel();return;}
    if(v.sim)return;
    if(['1','2','3','4','x'].includes(k)){select(k==='x'?eraser:Number(k)-1);board.focus();return;}
    if(k.startsWith('arrow')||k==='enter'){
      e.preventDefault();
      if(k==='enter'&&e.repeat)return;
      board.focus();
      const p=keyboard||[0,0];
      let x=p[0]+(k==='arrowright')-(k==='arrowleft'),y=p[1]+(k==='arrowup')-(k==='arrowdown');
      y=Math.max(0,Math.min(y,v.L.max));
      if(!y&&!v.L.anchors.includes(x)){
        const dir=Math.sign(x-p[0]);
        x=v.L.anchors.filter(a=>!dir||Math.sign(a-p[0])===dir).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0]??p[0];
      }
      keyboard=[Math.max(-5,Math.min(5,x)),y];
      if(v.tool===eraser&&e.shiftKey&&k!=='enter'){
        const to=keyboard;
        const ok=moveJoint(p,to);
        keyboard=ok?to:p;
        v.hover=keyboard;scene.draw(v);return;
      }
      if(k==='enter'){
        const cursor=keyboard,before=v.edges;
        if(v.tool===eraser)remove(v.edges.findIndex(e=>same(e,keyboard)||same(e.slice(2),keyboard)));
        else point(keyboard);
        if(before!==v.edges){keyboard=cursor;hover(cursor);}
      }else hover(keyboard);
    }
  });
  function leave(){
    if(v.sim&&!paused&&!v.sim.stop)pause();
    if(drag)cancel();
    persist();
  }
  window.addEventListener('blur',leave);
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});
  window.addEventListener('boopland:languagechange',()=>{refresh();if(open)show(open);});
  const initial=Number.isInteger(saved.index)&&T.levels[saved.index]?saved.index:0;
  choose(window.BooplandFeed?.pick(last)??initial);
  new ResizeObserver(()=>scene.draw(v)).observe(board);
})();
