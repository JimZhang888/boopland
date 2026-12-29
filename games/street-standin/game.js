(() => {
  'use strict';
  // A missing startup script leaves the shared loader in charge of retry.
  if(typeof StreetArt==='undefined'||typeof StreetShow==='undefined'||!window.BooplandI18n) return;
  const {jobs,choice,take,hint} = StreetShow;
  const feed=window.BooplandFeed, localCuts=new Map();
  let detour=!feed && location.hash==='#detour';
  let scripts=detour?StreetShow.detours:StreetShow.scripts;
  const $ = id => document.getElementById(id);
  const t = (key,values) => BooplandI18n.t('streetStandin.'+key,values);
  const write = (node,str) => { if (node.textContent!==str) node.textContent=str; };
  const label = (node,str) => { node.title=str; node.setAttribute('aria-label',str); };
  const slot=()=>detour?'boopland-street-standin-detour-v1':'boopland-street-standin-v1';
  let key=slot();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = StreetArt.stage($('stage'));
  const N=scripts.length;
  let storage, unavailable=false;
  try { storage=window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage; }
  catch { unavailable=true; }
  const valid=(p,i)=>Number.isInteger(p) && p>=0 && p<scripts[i].limit && (!detour || !(p&choice(scripts[i].closed)));
  function clean(seq,i,current) {
    const stack=[];
    if(Array.isArray(seq))for(let k=seq.length-1;k>=0&&stack.length<32;k--) {
      const p=seq[k];
      if(valid(p,i)&&p!==current) {
        stack.push(p);
        current=p;
      }
    }
    return stack.reverse();
  }
  function read() {
    let raw;
    try { raw=JSON.parse(storage.getItem(key)); }
    catch { return {}; }
    if(!raw||typeof raw!=='object')return {};
    // An interrupted edit can leave its plan missing while the undo stack
    // is intact. Restore that take once, never as its own undo or redo.
    const plans=[],history=[],future=[];
    for(let i=0;i<N;i++) {
      const current=raw.plans?.[i];
      history[i]=clean(raw.history?.[i],i,current);
      plans[i]=valid(current,i)?current:history[i].pop();
      future[i]=clean(raw.future?.[i],i,plans[i]??0);
    }
    return {index:raw.index,complete:raw.complete,plans,history,future};
  }
  let plans,complete,history,future,index;
  function openCut(){
    scripts=detour?StreetShow.detours:StreetShow.scripts;
    key=slot();
    const saved=localCuts.get(key)||read();
    plans=scripts.map((_,i)=>valid(saved.plans?.[i],i)?saved.plans[i]:0);
    complete=scripts.map((_,i)=>saved.complete?.[i]===true);
    history=saved.history||scripts.map(()=>[]);
    future=saved.future||scripts.map(()=>[]);
    index=feed?.pick(N) ?? (Number.isInteger(saved.index)&&scripts[saved.index]?saved.index:0);
  }
  openCut();
  let show, scene, rows=[], state, time, preview, highlight;
  // A pickup can reuse only the unchanged prefix of an actual take.
  // It is deliberately local to this visit to the current scene.
  let pickup=0, comparison='route', suggestion=null;
  let behind=true, lensSet=false, speed=1, slow=false, modal, current=-1;
  let clock=0, frameId, last, stamp=0, rehearsal=null;
  let fmt;
  const sec = n => fmt.format(n/100);
  const act = i=>t('act'+Math.floor(i/5));
  const prizes=[1,3,4,5,0,2];
  const filmed = chapter => complete.slice(chapter*5,chapter*5+5).filter(Boolean).length;
  // Each scene has its own edit history. Keep the open sheet stable while
  // importing other takes, and never replace the whole reel on pagehide.
  function merge(includeOpen=false) {
    const data=read();
    for(let i=0;i<N;i++) {
      if(data.complete?.[i]===true) complete[i]=true;
      if((includeOpen||i!==index) && valid(data.plans?.[i],i)) {
        plans[i]=data.plans[i];
        history[i]=data.history[i];
        future[i]=data.future[i];
      }
    }
    return data;
  }
  function save(edited=false) {
    const latest=merge();
    const data={index,plans:plans.slice(),complete,history:history.slice(),future:future.slice()};
    if(!edited && valid(latest.plans?.[index],index)) {
      data.plans[index]=latest.plans[index];
      data.history[index]=latest.history[index];
      data.future[index]=latest.future[index];
    }
    const write=()=>{
      storage.setItem(key,JSON.stringify(data));
      unavailable=false;
    };
    try { write(); }
    catch {
      // A small quota should not cost the player a completed scene.
      delete data.history; delete data.future;
      try { write(); } catch { unavailable=true; }
    }
  }
  function remember(plan) {
    if(plan===plans[index])return;
    const past=history[index];
    past.push(plans[index]);
    if(past.length>32)past.shift();
    future[index].length=0;
    plans[index]=plan;
  }
  function step(redo=false) {
    if(state==='playing')return;
    const from=(redo?future:history)[index], to=(redo?history:future)[index];
    if(!from.length)return;
    const target=from.pop(), diff=target^plans[index];
    to.push(plans[index]);
    if(to.length>32)to.shift();
    plans[index]=target;
    const bit=Math.log2(diff&-diff);
    if(!diff || diff&(diff-1)) {
      // Undoing a reset may change several trips at once.
      load(index,false,true);
    } else {
      previewEdit(bit>>1,!!(bit&1));
    }
  }
  function setNote(key,values={},style='') {
    write($('note'),t(key,values)); $('note').className=style;
  }
  function explain() {
    const f=show.fail;
    if(state==='failed') {
      const q=show.shots[f.i];
      setNote(f.type,{n:q.i+1,job:t(jobs[q.job]),delay:sec(q.late)},'bad');
    } else if(state==='clear') {
      const chapter=Math.floor(index/5);
      const msg=complete.every(Boolean)?'all':filmed(chapter)===5?'reward':'success';
      setNote(msg,{n:complete.filter(Boolean).length,total:N,job:t(jobs[prizes[chapter]])},'good');
    } else if(state==='playing'||state==='pause') {
      setNote(state==='pause'?'paused':slow?'slow':'filming');
    } else if(!f) setNote('ready',{},'good');
    else if(f.type!=='late') {
      const q=show.shots[f.i];
      setNote(q.busy?'rest':'risk',{n:q.i+1},'bad');
    } else if(detour&&!plans[index]) setNote('roadwork',{n:scene.closed+1});
    else if(!plans[index]&&index<5) setNote('lesson'+index);
    else if(scene.returns&&!plans[index]) setNote('rest');
    else {
      const q=show.shots[f.i];
      setNote('predict',{n:q.i+1,job:t(jobs[q.job]),delay:sec(q.late)},'bad');
    }
  }
  function showHint() {
    if(state==='playing'||state==='clear') return;
    const move=hint(scene,plans[index]);
    if(!move) { setNote('ready',{},'good'); return; }
    const q=show.shots[move.i];
    setNote(move.hat?(move.on?'bring':'leave'):'via',
      {n:move.i+1,job:t(jobs[move.hat?q.next:q.job]),route:t(move.on?'street':'alley')});
    highlight=move.i; comparison=move.hat?'hat':'route';
    if(state==='edit') {
      preview=move.i; time=midpoint(q); behind=true; rehearsal=null;
      updateCamera(); compare();
    }
    spotlight(move);
    draw();
  }
  function spotlight(move) {
    suggestion=move;
    rows.forEach(({route,hat},i)=>{
      route.classList.toggle('suggest',i===move?.i&&!move.hat);
      hat?.classList.toggle('suggest',i===move?.i&&move.hat);
    });
  }
  // On a phone the film controls are idle while planning. Use their space
  // for a live two-way comparison instead of relying on hover tooltips.
  function compare() {
    const edit=state==='edit';
    $('compare').hidden=!edit;
    $('track').hidden=$('time').hidden=$('replay').hidden=edit;
    if(!edit) {
      const marks=show.shots.filter(q=>q.cue<show.stop).map(q=>{
        const marker=document.createElement('i');
        marker.style.left=(100*q.cue/show.stop)+'%';
        return marker;
      });
      $('cuts').replaceChildren(...marks);
      return;
    }
    const q=show.shots[highlight]||show.shots[0];
    const carrying=comparison==='hat'&&q.next!=null;
    const a=$('costA'),b=$('costB');
    const labelA=a.firstChild, labelB=b.children[1], icon=b.firstChild;
    const count=$('compare').firstElementChild;
    write(count,String(q.i+1));
    count.classList.toggle('danger',q.exposed||q.late>0);
    a.className=b.className='';
    // The two route prices are also direct choices. A packed hat changes
    // both durations together, so its two deltas form a single readout.
    a.disabled=b.disabled=carrying;
    if(carrying) {
      a.removeAttribute('aria-pressed'); b.removeAttribute('aria-pressed');
      write(labelA,t('nowCost')); write(a.lastChild,'+'+sec(q.cost)+' s');
      write(labelB,String(q.i+2)); write(b.lastChild,'−'+sec(show.shots[q.i+1].ready)+' s');
      StreetArt.icon(icon,'hat',q.next);
      a.className='cost'; b.className='saving';
      label($('compare'),t('carry',{job:t(jobs[q.next]),now:sec(q.cost),later:sec(show.shots[q.i+1].ready)}));
    } else {
      a.setAttribute('aria-pressed',!q.front); b.setAttribute('aria-pressed',q.front);
      const allowance=(q.pack?q.cost:0)-(q.reuse?q.ready:0);
      write(labelA,t('alley')); write(a.lastChild,sec(q.walk+allowance)+' s');
      write(labelB,t('street')); write(b.lastChild,sec(q.walk+allowance-q.cut)+' s');
      StreetArt.icon(icon,'cart');
      if(q.closed){
        b.disabled=true;write(labelB,t('closed'));write(b.lastChild,'—');
        label($('compare'),t('roadwork',{n:q.i+1}));a.className='chosen';return;
      }
      (q.front?b:a).className=q.exposed?'cost':'chosen';
      label($('compare'),t('faster',{n:sec(q.cut)}));
    }
  }
  function createRow(q) {
    const el=document.createElement('div'); el.className='row line';
    el.innerHTML='<button class="role"><span class="number"></span><canvas aria-hidden="true"></canvas><small></small></button>'+
      '<div class="rate"><b></b><span></span><small></small></div><button class="route"><canvas aria-hidden="true"></canvas><span></span><small></small></button>'+
      (q.next!=null?'<button class="hat"><canvas aria-hidden="true"></canvas><span></span><small></small></button>':'<span aria-hidden="true">—</span>');
    const role=el.querySelector('.role'), rate=el.querySelector('.rate');
    const route=el.querySelector('.route'), hat=el.querySelector('.hat');
    // Only the two-trip lessons have enough desktop space for a visual
    // comparison of each travel time with Bunny's allotted time.
    if(scene.legs.length===2) {
      const times=document.createElement('div');
      times.className='times'; times.setAttribute('aria-hidden','true');
      times.innerHTML='<canvas></canvas><i></i><canvas></canvas><i></i>';
      StreetArt.icon(times.children[0],'bear',q.job);
      StreetArt.icon(times.children[2],'bunny');
      el.appendChild(times);
    }
    write(role.firstChild,String(q.i+1));
    StreetArt.icon(role.children[1],'prop',q.job);
    StreetArt.icon(route.firstChild,'cart');
    role.onclick=()=>{
      const shot=show.shots[q.i];
      spotlight(null); slow=false; rehearsal=null;
      if(state!=='edit'&&shot.start<show.stop) {
        state='pause'; time=shot.start; preview=-1; highlight=q.i;
        update(); return;
      }
      behind=true; comparison='route';
      state='edit'; preview=q.i; time=midpoint(shot); highlight=q.i;
      update();
      const base=shot.at-shot.depart+(shot.front?shot.cut:0);
      setNote('roleInfo',{job:t(jobs[shot.job]),walk:sec(base),quick:sec(base-shot.cut)});
    };
    route.onclick=()=>toggle(q.i,false);
    if(hat) {
      StreetArt.icon(hat.firstChild,'hat',q.next);
      hat.onclick=()=>toggle(q.i,true);
    }
    $('plan').appendChild(el);
    return {el,role,route,rate,hat};
  }
  function updatePlan() {
    const locked=state==='playing';
    show.shots.forEach((q,i)=>{
      const {el,role,rate,route,hat}=rows[i];
      el.classList.toggle('fault',state==='failed'&&show.fail.i===i);
      el.classList.toggle('risk',q.exposed||q.late>0);
      if(scene.legs.length===2) {
        const total=Math.max(q.at-q.start,q.slot);
        el.style.setProperty('--bear',100*(q.at-q.start)/total+'%');
        el.style.setProperty('--bunny',100*q.slot/total+'%');
      }
      el.classList.toggle('preserved',i<pickup&&state==='edit');
      const job=t(jobs[q.job]), args={job,n:i+1,at:sec(q.at),cue:sec(q.cue)};
      label(role,t('row',args)); write(role.lastChild,job);
      rate.classList.toggle('late',q.late>0);
      write(rate.firstChild,(q.late>0?'! ':'✓ ')+args.at);
      write(rate.children[1],' / '+args.cue);
      write(rate.lastChild,(q.late>0?'+':q.late<0?'−':'')+sec(Math.abs(q.late))+' s');
      route.classList.toggle('exposed',q.exposed);
      route.classList.toggle('closed',q.closed);
      const way=t(q.closed?'closed':q.front?'street':'alley');
      route.firstChild.hidden=!q.front;
      write(route.children[1],way+(q.exposed?' !':''));
      write(route.lastChild,sec(q.at-q.depart)+' s');
      route.setAttribute('aria-pressed',q.front); route.disabled=locked||q.closed;
      label(route,q.closed?t('roadwork',{n:i+1}):job+' · '+way+' · '+t('faster',{n:sec(q.cut)}));
      if(hat) {
        label(hat,t('carry',{job:t(jobs[q.next]),now:sec(q.cost),later:sec(show.shots[i+1].ready)}));
        hat.setAttribute('aria-pressed',q.pack); hat.disabled=locked;
        write(hat.children[1],q.pack?'✓':'+');
        write(hat.lastChild,'+'+sec(q.cost)+' s');
      }
    });
    const budget=$('budget');
    budget.classList.toggle('danger',show.shots.some(q=>q.exposed));
    const counter=t(scene.returns?'relay':'carts',{used:show.carts,max:scene.carts});
    write(budget.querySelector('strong'),counter.replace(/(\d+) \/ (\d+)/,'$1\u202f/\u202f$2'));
    $('hint').disabled=locked||state==='clear';
    $('reset').disabled=locked;
    $('undo').disabled=locked||!history[index].length;
    $('redo').disabled=locked||!future[index].length;
    write($('scenes').querySelector('span'),(index+1)+' / '+N);
    label($('scenes'),t('scenes')+' · '+(index+1)+' / '+N);
    write($('chapter'),detour?t('detour'):act(index));
  }
  function updateCamera() {
    $('behind').setAttribute('aria-pressed',behind);
    $('front').setAttribute('aria-pressed',!behind);
    write($('speed'),(slow ? .5 : speed)+'×');
    label($('speed'),t('speed')+' · '+$('speed').textContent);
  }
  function update() {
    const locked=state==='playing';
    updatePlan(); updateCamera();
    const go=locked?'pause':state==='pause'?'resume':state==='clear'?(complete.every(Boolean)?'scenes':'next'):pickup?'pickup':state==='failed'?'again':'shoot';
    write($('go'),t(go,{n:pickup+1})); write($('play'),locked?'Ⅱ':'▶');
    label($('play'),t(locked?'pause':state==='pause'?'resume':'shoot'));
    $('replay').disabled=state==='edit'||locked;
    $('replay').classList.toggle('show-label',state==='failed'||state==='clear');
    $('timeline').max=show.stop; $('timeline').disabled=state==='edit';
    compare(); explain(); draw();
  }
  const midpoint=q=>(q.run+q.at)/2;
  function load(i,reset=false,edited=false) {
    if(!edited)merge(!reset);
    index=i; scene=scripts[index];
    if(reset)remember(0);
    show=take(scene,plans[index]);
    state=complete[index]&&!show.fail&&!reset?'clear':'edit';
    pickup=0; preview=-1; current=-1; slow=false; lensSet=false; behind=true; rehearsal=null;
    const lesson=!detour&&state==='edit'&&index<=1&&plans[index]===0;
    highlight=lesson&&index===1?0:show.fail?.i??0;
    comparison=lesson&&index===1?'hat':'route';
    time=state==='clear'?show.stop:0;
    $('plan').replaceChildren(); rows=show.shots.map(createRow);
    $('plan').dataset.count=String(rows.length);
    spotlight(lesson?{i:highlight,hat:index===1}:null);
    save(reset||edited); update();
  }
  function toggle(i,hat) {
    if(state==='playing'||!show.shots[i]||(hat&&!rows[i].hat)) return;
    if(!hat&&scene.closed===i){setNote('roadwork',{n:i+1});return}
    remember(plans[index]^choice(i,hat));
    previewEdit(i,hat);
  }
  function previewEdit(i,hat) {
    show=take(scene,plans[index]);
    pickup=Math.min(pickup,i);
    spotlight(null); comparison=hat?'hat':'route';
    state='edit'; preview=i; highlight=i; slow=false; behind=true; lensSet=false;
    const shot=show.shots[i], from=shot.depart+40;
    time=midpoint(shot);
    rehearsal=reduced.matches?null:{from,until:time,started:performance.now(),duration:shot.pack?1020:740};
    if(rehearsal) time=from;
    save(true); update();
    if(hat&&show.fail&&!show.shots.some(q=>q.exposed)) {
      const q=show.shots[i];
      setNote('carry',{job:t(jobs[q.next]),now:sec(q.cost),later:sec(show.shots[i+1].ready)});
    }
  }
  function shoot(replay=false,reshoot=false) {
    if(state==='playing') {pause();return;}
    if(replay||state!=='pause') {
      slow=replay;
      time=slow?Math.max(0,show.stop-175):reshoot?show.shots[pickup].start:0;
      if(!lensSet&&!slow) behind=false;
    }
    spotlight(null); rehearsal=null;
    state='playing'; preview=-1; highlight=-1;
    last=performance.now(); update();
  }
  function pause() {
    if(state!=='playing') return;
    state='pause';update();
  }
  function finish() {
    time=show.stop; state=show.fail?'failed':'clear'; slow=false;
    spotlight(null); pickup=show.fail?.i??0;
    if(!show.fail) complete[index]=true;
    save(); update();
  }
  function advance() {
    if(state!=='clear'){shoot(false,true);return;}
    if(complete.every(Boolean)) {open('scenes');return;}
    let next=(index+1)%N;
    while(complete[next]) next=(next+1)%N;
    load(next);
  }
  function camera(back) { behind=back; lensSet=true; updateCamera();draw(); }
  function faster() {
    speed=(slow ? .5 : speed)===.5?1:speed===1?2:.5; slow=false;
    updateCamera();
    if(state==='playing'||state==='pause') explain();
  }
  function draw() {
    if(!scene) return;
    schedule();
    const t0=state==='edit'?0:time;
    $('timeline').value=t0;
    const stamp=sec(time)+' s';
    write($('time'),stamp);
    if(state!=='edit'&&$('timeline').getAttribute('aria-valuetext')!==stamp)
      $('timeline').setAttribute('aria-valuetext',stamp);
    const active=suggestion?.i??(state==='edit'?highlight:state==='failed'?show.fail.i:show.shots.findIndex(q=>time<q.cue));
    if(current!==active) {
      rows.forEach((row,i)=>row.el.classList.toggle('active',i===active));
      current=active;
    }
    renderer({scene,show,time,preview,behind,clock,active,idle:state==='edit'&&preview===-1,playing:state==='playing'});
  }
  function schedule() {
    if(frameId||document.hidden||$('dialog').open)return;
    if(state==='playing'||(state==='edit'&&(rehearsal||(!reduced.matches&&preview===-1)))) {
      frameId=requestAnimationFrame(refresh);
    }
  }
  function refresh(now) {
    const dt=Math.min(90,Math.max(0,now-last));
    last=now;
    if(!document.hidden&&!$('dialog').open) {
      if(state==='playing') {
        time+=dt*.1*(slow ? .5 : speed);
        if(time>=show.stop) finish(); else draw();
      } else if(rehearsal&&state==='edit') {
        const {started,duration,from,until}=rehearsal;
        const p=reduced.matches?1:Math.max(0,Math.min(1,(now-started)/duration));
        time=from+(until-from)*p*(2-p);
        if(p===1) rehearsal=null;
        draw();
      } else if(!reduced.matches&&state==='edit'&&preview===-1&&now-stamp>85) {
        clock=now*.1; stamp=now;draw();
      }
    }
    frameId=0;
    schedule();
  }
  function resize() {
    const canvas=$('stage'), r=canvas.getBoundingClientRect();
    const dpr=Math.min(2.5,Math.max(1,window.devicePixelRatio||1));
    const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
    if(!w||!h) return;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;draw();}
  }
  function dialogContents() {
    merge();
    const list=modal==='scenes';
    $('cut').hidden=!!feed;$('cutTip').hidden=!!feed;
    write($('cut'),t(detour?'original':'detour'));
    write($('heading'),t(detour&&list?'detour':modal)+(list?' · '+complete.filter(Boolean).length+' / '+N:''));
    $('tips').hidden=list; $('reels').hidden=!list;
    if(list) {
      $('reels').replaceChildren();
      scripts.forEach((_,i)=>{
        if(i%5===0){
          const h=document.createElement('h3'), icon=document.createElement('canvas');
          const chapter=i/5, seen=filmed(chapter), status=document.createElement('small');
          StreetArt.icon(icon,'hat',prizes[chapter]);
          status.textContent=seen+' / 5';
          if(seen===5) {
            h.className='earned';
            label(icon,t('reward',{job:t(jobs[prizes[chapter]])}));
          }
          h.append(icon,document.createTextNode(act(i)),status);
          $('reels').appendChild(h);
        }
        const b=document.createElement('button'); b.textContent=i+1;
        if(complete[i]) b.className='won';
        else if(plans[i])b.className='working';
        label(b,t('sceneNo',{n:i+1})+(complete[i]?' · '+t('won'):plans[i]?' · '+t('working'):''));
        b.setAttribute('aria-current',i===index);
        b.onclick=e=>{
          $('dialog').close();load(i);
          if(!e.detail)$('go').focus({preventScroll:true});
        };
        $('reels').appendChild(b);
      });
    } else {
      $('cast').replaceChildren();
      jobs.forEach((job,i)=>{
        const row=document.createElement('div'),icon=document.createElement('canvas');StreetArt.icon(icon,'prop',i);
        row.append(icon,document.createTextNode(t(job)));$('cast').appendChild(row);
      });
    }
    write($('saved'),window.BooplandFeed?.saveNote ?? t(unavailable?'session':'saved'));
  }
  function open(which) {
    pause();modal=which; dialogContents();$('dialog').showModal();$('dialog').scrollTop=0;
    if(which==='scenes')$('reels').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
  }
  function language() {
    fmt=new Intl.NumberFormat(BooplandI18n.language,{minimumFractionDigits:2,maximumFractionDigits:2});
    if(scene) {
      update();
      if(suggestion?.on!==undefined)showHint();
    }
    refreshDialog();
  }
  function refreshDialog() {
    if($('dialog').open) {
      const focused=Array.from($('reels').querySelectorAll('button')).indexOf(document.activeElement);
      const y=$('dialog').scrollTop;
      dialogContents();
      $('dialog').scrollTop=y;
      if(modal==='scenes') {
        const item=$('reels').querySelectorAll('button')[focused];
        item?.focus({preventScroll:true});
        item?.scrollIntoView({block:'nearest'});
      }
    }
  }
  $('behind').onclick=()=>camera(true);
  $('front').onclick=()=>camera(false);
  [$('costA'),$('costB')].forEach((button,i)=>{
    button.onclick=()=>{
      const shot=show.shots[highlight];
      if(!shot||comparison!=='route'||state!=='edit') return;
      if(shot.front!==!!i) toggle(shot.i,false);
      else rows[shot.i].role.click();
    };
  });
  $('speed').onclick=faster;
  $('hint').onclick=showHint;
  $('undo').onclick=()=>step();
  $('redo').onclick=()=>step(true);
  $('reset').onclick=()=>load(index,true);
  $('go').onclick=advance;
  $('play').onclick=()=>shoot();
  $('replay').onclick=()=>shoot(true);
  $('help').onclick=()=>open('help');
  $('scenes').onclick=()=>open('scenes');
  $('cut').onclick=()=>{
    if(feed)return;
    localCuts.set(key,{plans,complete,history,future,index});
    const sameScene=index;
    detour=!detour;openCut();
    const url=new URL(location.href);url.hash=detour?'detour':'';
    try{window.history.replaceState(window.history.state,'',url)}catch{}
    $('dialog').close();load(sameScene);
    $('go').focus({preventScroll:true});
  };
  $('close').onclick=()=>$('dialog').close();
  $('dialog').addEventListener('click',e=>{
    if(e.target!==$('dialog'))return;
    const b=$('dialog').getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) $('dialog').close();
  });
  $('timeline').oninput=()=>{
    spotlight(null);
    time=Math.min(show.stop,Number($('timeline').value));
    if(time>=show.stop) finish(); else {state='pause';update();}
  };
  function chooseScene(e) {
    if(modal!=='scenes'||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const cells=Array.from($('reels').querySelectorAll('button'));
    const from=cells.indexOf(document.activeElement);
    const delta={ArrowUp:-5,ArrowDown:5,ArrowLeft:-1,ArrowRight:1};
    let next=e.key==='Home'?0:e.key==='End'?N-1:from<0?index:from+delta[e.key];
    const b=cells[next];
    if(b) {
      b.focus({preventScroll:true});
      b.scrollIntoView({block:'nearest'});
    }
    e.preventDefault();
  }
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.isComposing||e.keyCode===229)return;
    if(e.code && !e.repeat)document.body.classList.add('keyboard-used');
    if(e.target.closest?.('input:not([type=range]),select,textarea,[contenteditable]'))return;
    const modified=e.ctrlKey||e.metaKey;
    const k=modified && /^[\u0400-\u04ff]$/.test(e.key) && /^Key[ZY]$/.test(e.code)
      ? e.code[3].toLowerCase() : e.key.toLowerCase();
    if(e.repeat && (k===' '||k==='enter'||k==='escape')){e.preventDefault();return;}
    if($('dialog').open){if(!e.ctrlKey&&!e.metaKey)chooseScene(e);return;}
    if(e.repeat)return;
    if(k==='z'||k==='y') {
      e.preventDefault();step(k==='y'||e.shiftKey);return;
    }
    if(modified)return;
    if(k===' '&&!e.target.closest?.('input,button,a')){e.preventDefault();advance();}
    else if(k==='v') camera(!behind);
    else if(k==='r'&&state!=='playing')load(index,true);
    else if(k==='h') showHint();
    else if(k==='escape') pause();
    else if(/^(Digit|Numpad)[1-4]$/.test(e.code)&&state!=='playing') {
      e.preventDefault();toggle(Number(e.code.at(-1))-1,e.shiftKey);
      $('go').focus({preventScroll:true});
    }
  });
  $('dialog').addEventListener('close',schedule);
  reduced.addEventListener?.('change',schedule);
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause(); else schedule(); });
  window.addEventListener('pagehide',()=>{pause();cancelAnimationFrame(frameId);frameId=0;});
  window.addEventListener('pageshow',e=>{ if(e.persisted){last=performance.now();schedule();} });
  window.addEventListener('boopland:languagechange',language);
  if(!window.BooplandFeed)window.addEventListener('storage',event=>{
    if(event.key===key && modal==='scenes')refreshDialog();
  });
  StreetArt.icon($('cart'),'cart');
  language(); resize(); load(index);
  new ResizeObserver(resize).observe($('frame'));
  last=performance.now();schedule();
})();
