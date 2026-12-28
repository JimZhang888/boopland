(() => {
  'use strict';
  // A missing startup script leaves the shared loader in charge of retry.
  if(typeof StreetArt==='undefined'||typeof StreetShow==='undefined'||!window.BooplandI18n) return;
  const {scripts,jobs,choice,take,hint} = StreetShow;
  const $ = id => document.getElementById(id);
  const t = (key,values) => BooplandI18n.t('streetStandin.'+key,values);
  const write = (node,str) => { if (node.textContent!==str) node.textContent=str; };
  const label = (node,str) => { node.title=str; node.setAttribute('aria-label',str); };
  const key = 'boopland-street-standin-v1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = StreetArt.stage($('stage'));
  const N=scripts.length;
  let saved, storage, unavailable=false;
  try {
    storage = window.BooplandFeed?.storage ?? localStorage;
    saved = JSON.parse(storage.getItem(key));
  } catch { saved=null; }
  const plans = scripts.map((scene,i) => {
    const p = saved?.plans?.[i];
    return Number.isInteger(p)&&p>=0&&p<scene.limit?p:0;
  });
  const complete = scripts.map((_,i)=>saved?.complete?.[i]===true);
  let index=window.BooplandFeed?.pick(N) ?? (Number.isInteger(saved?.index)&&scripts[saved.index]?saved.index:0);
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
  function save() {
    try { storage.setItem(key,JSON.stringify({index,plans,complete})); }
    catch { unavailable=true; }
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
    } else if(!plans[index]&&index<5) setNote('lesson'+index);
    else if(scene.returns&&!plans[index]) setNote('rest');
    else {
      const q=show.shots[f.i];
      setNote('predict',{n:q.i+1,job:t(jobs[q.job]),delay:sec(q.late)},'bad');
    }
  }
  function showHint() {
    if(state==='playing') return;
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
      const way=t(q.front?'street':'alley');
      route.firstChild.hidden=!q.front;
      write(route.children[1],way+(q.exposed?' !':''));
      write(route.lastChild,sec(q.at-q.depart)+' s');
      route.setAttribute('aria-pressed',q.front); route.disabled=locked;
      label(route,job+' · '+way+' · '+t('faster',{n:sec(q.cut)}));
      if(hat) {
        label(hat,t('carry',{job:t(jobs[q.next]),now:sec(q.cost),later:sec(show.shots[i+1].ready)}));
        hat.setAttribute('aria-pressed',q.pack); hat.disabled=locked;
        write(hat.children[1],q.pack?'✓':'+');
        write(hat.lastChild,'+'+sec(q.cost)+' s');
      }
    });
    const budget=$('budget');
    budget.classList.toggle('danger',show.shots.some(q=>q.exposed));
    write(budget.querySelector('strong'),t(scene.returns?'relay':'carts',{used:show.carts,max:scene.carts}));
    $('hint').disabled=locked||state==='clear';
    $('reset').disabled=locked;
    write($('scenes').querySelector('span'),(index+1)+' / '+N);
    label($('scenes'),t('scenes')+' · '+(index+1)+' / '+N);
    write($('chapter'),act(index));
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
  function load(i,reset=false) {
    index=i; scene=scripts[index];
    if(reset) plans[index]=0;
    show=take(scene,plans[index]);
    state=complete[index]&&!show.fail&&!reset?'clear':'edit';
    pickup=0; preview=-1; current=-1; slow=false; lensSet=false; behind=true; rehearsal=null;
    const lesson=state==='edit'&&index<=1&&plans[index]===0;
    highlight=lesson&&index===1?0:show.fail?.i??0;
    comparison=lesson&&index===1?'hat':'route';
    time=state==='clear'?show.stop:0;
    $('plan').replaceChildren(); rows=show.shots.map(createRow);
    $('plan').dataset.count=String(rows.length);
    spotlight(lesson?{i:highlight,hat:index===1}:null);
    save(); update();
  }
  function toggle(i,hat) {
    if(state==='playing'||!show.shots[i]||(hat&&!rows[i].hat)) return;
    plans[index]^=choice(i,hat);
    show=take(scene,plans[index]);
    pickup=Math.min(pickup,i);
    spotlight(null); comparison=hat?'hat':'route';
    state='edit'; preview=i; highlight=i; slow=false; behind=true; lensSet=false;
    const shot=show.shots[i], from=shot.depart+40;
    time=midpoint(shot);
    rehearsal=reduced.matches?null:{from,until:time,started:performance.now(),duration:shot.pack?1020:740};
    if(rehearsal) time=from;
    save(); update();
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
    const t0=state==='edit'?0:time;
    $('timeline').value=t0;
    write($('time'),sec(time)+' s');
    const active=suggestion?.i??(state==='edit'?highlight:state==='failed'?show.fail.i:show.shots.findIndex(q=>time<q.cue));
    if(current!==active) {
      rows.forEach((row,i)=>row.el.classList.toggle('active',i===active));
      current=active;
    }
    renderer({scene,show,time,preview,behind,clock,active,idle:state==='edit'&&preview===-1,playing:state==='playing'});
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
    frameId=requestAnimationFrame(refresh);
  }
  function resize() {
    const canvas=$('stage'), r=canvas.getBoundingClientRect();
    const dpr=Math.min(2.5,Math.max(1,window.devicePixelRatio||1));
    const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
    if(!w||!h) return;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;draw();}
  }
  function dialogContents() {
    const list=modal==='scenes';
    write($('heading'),t(modal)+(list?' · '+complete.filter(Boolean).length+' / '+N:''));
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
        label(b,t('sceneNo',{n:i+1})+(complete[i]?' · '+t('won'):''));
        b.setAttribute('aria-current',i===index);
        b.onclick=()=>{ $('dialog').close(); load(i); };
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
  }
  function language() {
    fmt=new Intl.NumberFormat(BooplandI18n.language,{minimumFractionDigits:2,maximumFractionDigits:2});
    if(scene) update();
    if($('dialog').open) dialogContents();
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
  $('reset').onclick=()=>load(index,true);
  $('go').onclick=advance;
  $('play').onclick=()=>shoot();
  $('replay').onclick=()=>shoot(true);
  $('help').onclick=()=>open('help');
  $('scenes').onclick=()=>open('scenes');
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
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||$('dialog').open) return;
    const k=e.key.toLowerCase();
    if(k===' '&&e.target.tagName!=='INPUT'){e.preventDefault();advance();}
    else if(k==='v') camera(!behind);
    else if(k==='r'&&state!=='playing') load(index,true);
    else if(k==='h') showHint();
    else if(k==='escape') pause();
    else if(/^Digit[1-4]$/.test(e.code)) toggle(Number(e.code.slice(-1))-1,e.shiftKey);
  });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause(); });
  window.addEventListener('pagehide',()=>{pause();save();cancelAnimationFrame(frameId);});
  window.addEventListener('pageshow',e=>{ if(e.persisted){last=performance.now(); frameId=requestAnimationFrame(refresh);} });
  window.addEventListener('boopland:languagechange',language);
  StreetArt.icon($('cart'),'cart');
  language(); resize(); load(index);
  new ResizeObserver(resize).observe($('frame'));
  last=performance.now(); frameId=requestAnimationFrame(refresh);
})();
