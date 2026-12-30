(() => {
  'use strict';
  const R=TreeRail, I=BooplandI18n, V=TreeView, levels=TreeLevels.map(R.build).concat(R.express(TreeLevels));
  const $=id=>document.getElementById(id);
  const t=(k,v)=>I.t('tree-train.'+k,v);
  const letter=r=>'ABCD'[r];
  const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const label=(b,text)=>{b.setAttribute('aria-label',text);b.title=text;};
  const btn=(parent,text,fn,cls='')=>{
    const el=document.createElement('button');
    el.className=cls;el.textContent=text;el.onclick=fn;parent.append(el);return el;
  };
  const KEY='boopland:tree-train:1';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    levels:['drafts'],
    merge(next,other,before){
      par.forEach((p,i)=>{
        const n=other.best?.[i];
        if(Number.isInteger(n)&&n>=p)next.best[i]=Math.min(next.best[i]||Infinity,n);
      });
      if(next.level===before.level&&other.level===next.level&&
          JSON.stringify(next.commands)===JSON.stringify(before.commands)&&Array.isArray(other.commands)&&
          other.commands.length<=10000&&other.commands.every(Number.isInteger))next.commands=other.commands;
    }
  });
  let record={}, available=true;
  function save(setting){
    try{(window.BooplandFeed?.storage??localProgress).setItem(KEY,JSON.stringify(record),setting);available=true;}
    catch {available=false;}
  }
  try{
    record=JSON.parse((window.BooplandFeed?.storage??localProgress).getItem(KEY)||'{}')||{};
    if(Array.isArray(record)||typeof record!=='object')record={};
  }catch{record={};}
  const par=levels.map(l=>R.solve(l,l.initial).length);
  record.best=par.map((p,i)=>Number.isInteger(record.best?.[i])&&record.best[i]>=p?record.best[i]:0);
  record.sound=record.sound!==false;
  const rank=(i,score)=>!score?0:score<=par[i]?3:score<=par[i]+Math.ceil(par[i]*.35)?2:1;
  const stars=n=>'<div class="stars">'+[1,2,3].map(i=>'<span class="'+(i>n?'off':'')+'">'+icon('star')+'</span>').join('')+'</div>';
  let AC;
  function sound(type) {
    if(!record.sound||document.hidden)return;
    try{
      AC??=new (window.AudioContext||window.webkitAudioContext)();
      if(AC.state==='suspended')AC.resume();
      // Single mechanical clacks, a soft brake thump and the station bell.
      const [f,end,dur,vol]=({
        roll:[235,95,.095,.055],bell:[1080,960,.33,.044],stop:[128,69,.138,.056],
        ok:[696,741,.119,.041],tap:[530,360,.068,.038],go:[516,628,.212,.037]
      })[type];
      const o=AC.createOscillator(),g=AC.createGain(),now=AC.currentTime;
      o.type=type==='roll'||type==='stop'?'triangle':'sine';
      o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(end,now+dur*.72);
      g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(vol,now+.006);
      g.gain.exponentialRampToValueAtTime(.0001,now+dur);
      o.connect(g);g.connect(AC.destination);o.start();o.stop(now+dur+.02);
    }catch{/* Audio may be disabled. */}
  }
  function grain(){
    const sheet=document.createElement('canvas');sheet.width=sheet.height=176;
    const ctx=sheet.getContext('2d'),im=ctx.createImageData(176,176);
    for(let j=0;j<im.data.length;j+=4){
      im.data[j]=im.data[j+1]=im.data[j+2]=Math.random()*228;
      im.data[j+3]=Math.random()*158;
    }
    ctx.putImageData(im,0,0);
    document.documentElement.style.setProperty('--grain','url('+sheet.toDataURL()+')');
  }
  grain();
  const stage=V.scene($('game')),view={pitch:.267,eye:0};
  let level,l,s,cmds=[],trail=[],selected,plan,note,dialog=null;
  let motion=null,elapsed=0,last=0,raf=0,queue=[],manual=false;
  const current=()=>R.head(l,s);
  const target=()=>current().to;
  const won=()=>R.won(l,s);
  const hold=r=>R.locked(l,s,r);
  const front=()=>R.end(s,current())-1.04;
  const wrap=d=>R.mod(d+6,12)-6;
  const blocked=()=>!plan&&!won();
  record.drafts=levels.map((_,i)=>{
    const c=record.drafts?.[i];
    return Array.isArray(c)&&c.length&&c.length<=10000&&c.every(Number.isInteger)?c:null;
  });
  function persist(){
    record.drafts[level]=cmds.length&&!won()?cmds:null;
    record.level=level;
    record.commands=cmds;
    if(won())record.best[level]=Math.min(record.best[level]||Infinity,cmds.length);
    save();
  }
  function load(i,commands){
    cancel();
    level=i;l=levels[i];s=l.initial;cmds=[];trail=[];note=null;
    if(Array.isArray(commands)){
      for(const cmd of commands.slice(0,10000)){
        if(!Number.isInteger(cmd))break;
        const v=R.step(l,s,cmd);
        if(!v)break;
        trail.push(s);cmds.push(cmd);s=v;
      }
    }
    view.eye=front();view.pitch=.267;manual=false;
    selected=target();plan=R.solve(l,s);persist();update();paint();
    if(won())open('finish');
  }
  function paint(){
    const u=motion?Math.min(1,elapsed/motion.duration):1;
    if(motion){
      const p=motion.cmd===0?Math.min(1,u/motion.rolling):u;
      view.eye=motion.eye+motion.shift*p*p*(3-2*p);
    }
    view.selected=selected;
    view.tutorial=!level&&!cmds.length&&!manual&&!motion;
    const result=stage.render(l,s,view,motion,u,l.ordered?level%4:Math.floor(level/5));
    const puff=$('puff'),smoke=result?.smoke;
    puff.hidden=!smoke||reduced.matches;
    if(smoke)Object.assign(puff.style,{left:smoke[0]+'px',top:smoke[1]+'px',fontSize:smoke[2]+'px'});
  }
  function tick(now){
    raf=0;
    if(!motion||document.hidden||dialog)return;
    elapsed+=last?Math.min(80,now-last):0;
    last=now;
    paint();
    if(elapsed<motion.duration)raf=requestAnimationFrame(tick);
    else finishMove();
  }
  function resume(){
    last=0;
    if(motion&&!document.hidden&&!raf&&!dialog)raf=requestAnimationFrame(tick);
  }
  function cancel(){
    if(raf)cancelAnimationFrame(raf);
    raf=0;motion=null;queue=[];last=0;
  }
  function finishMove(){
    const cmd=motion.cmd;
    motion=null;last=0;
    if(queue.length){act(queue.shift());return;}
    if(!cmd) sound(won()||note?.k==='delivered'||note?.k==='collected'?'bell':'roll');
    else if(R.next(l,s)&&!blocked())sound('ok');
    update();paint();
    if(won())open('finish');
  }
  function rescue(){
    // Return to the previous junction and align a viable exit, leaving
    // departure to the driver. Rescue turns are ordinary undoable actions.
    undo();
    if(!plan?.[0])return;
    let n=1;
    while(plan[n]===plan[0])n++;
    connect(n*Math.sign(plan[0]));
  }
  function act(cmd){
    if(dialog||motion||won())return;
    if(blocked()){if(!cmd)rescue();else sound('stop');return;}
    const v=R.step(l,s,cmd);
    note=null;
    if(!v){
      if(!cmd){selected=target();note={k:hold(selected)?'locked':'gap',r:selected,warn:true};}
      else note={k:'locked',r:Math.abs(cmd)-1,warn:true};
      sound('stop');update();return;
    }
    const before=s;
    trail.push(s);cmds.push(cmd);s=v;
    if(cmd===0){
      selected=target();
      if(s.done!==before.done)note={k:'delivered',n:current().num};
      else if(s.cargo!==before.cargo)note={k:'collected',n:current().num};
      else if(current().mark==='F'&&!won())note={k:'early',warn:true};
      else if(l.ordered&&!current().add&&(s.cargo & 1<<current().num))note={k:'priority',n:R.due(l,s)};
      else if(current().num&&!current().add&&!(s.done & 1<<current().num))note={k:'missing',n:current().num,warn:true};
      manual=false;
    }
    plan=R.solve(l,s);
    persist();
    sound(cmd?'roll':'go');
    const len=current().len;
    const shift=cmd?0:len+wrap(front()-len-view.eye);
    const ride=365+len*122;
    const duration=cmd?174:ride+(before.cargo!==s.cargo?408:88);
    motion={cmd,before,duration,rolling:ride/duration,eye:view.eye,shift};
    elapsed=0;
    if(reduced.matches){view.eye+=shift;finishMove();}
    else {update();resume();}
  }
  function undo(){
    if(!trail.length||dialog)return;
    cancel();s=trail.pop();cmds.pop();
    view.eye=front();manual=false;selected=target();
    note=null;plan=R.solve(l,s);
    persist();sound('tap');update();paint();
  }
  function hint(){
    if(motion||dialog||won())return;
    selected=target();
    const cmd=plan?.[0];
    let n=1;while(plan&&n<plan.length&&plan[n]===cmd)n++;
    note=!plan?{k:'dead',warn:true}:cmd?{k:'hintTurn',r:target(),n,arrow:cmd>0?'→':'←',cue:cmd>0?'right':'left'}:{k:'hintGo',r:target(),cue:'depart'};
    sound('tap');update();
  }
  function connect(steps){
    if(!steps||dialog||motion||won())return;
    selected=target();
    if(hold(selected)){choose(selected);return;}
    queue=Array(Math.abs(steps)-1).fill(Math.sign(steps)*(selected+1));
    turn(Math.sign(steps));
  }
  function turn(dir){
    if(dialog||won())return;
    if(motion){
      if(motion.cmd&&queue.length<3)queue.push(dir*(selected+1));
      return;
    }
    act(dir*(selected+1));
  }
  function choose(r) {
    if(dialog||motion||won())return;
    selected=r;note=hold(r)?{k:'locked',r,warn:true}:null;
    sound(hold(r)?'stop':'tap');update();paint();
  }
  function look(arc) {
    if(motion||dialog)return;
    const t=R.entry(s,arc)+arc.len-.5;
    view.eye=t-.53;manual=true;
    const dest=arc.mark==='F'?'⚑':arc.num?arc.mark:'';
    note={k:'inspect',r:arc.r,n:arc.len,arrow:letter(arc.to),dest};
    update();paint();
  }
  function status(){
    const joint=R.next(l,s),r=letter(target()),held=hold(target());
    if(motion?.cmd===0)return t('moving',{r:letter(current().r)});
    if(won())return t('finish');
    if(blocked())return t(held&&!joint?'trap':'dead');
    if(!level&&joint&&!motion&&s.done===l.all&&note?.k==='delivered')return t('home');
    if(note)return t(note.k,{...note,r:letter(note.r),to:r});
    if(selected!==target())return t('other',{r:letter(selected),to:r});
    if(!level&&!cmds.length)return t('first');
    if(!level&&joint)return t(s.done===l.all?'home':'firstGo');
    if(l.ordered&&!cmds.length)return t('priority',{n:R.due(l,s)});
    if(l.ordered&&joint?.num&&!joint.add&&(s.cargo&1<<joint.num)&&R.due(l,s)!==joint.num)return t('priority',{n:R.due(l,s)});
    if(level===10&&!cmds.length)return t('pickupTip');
    if(level===3&&!cmds.length)return t('tailTip');
    if(level===1&&!cmds.length)return t('forkTip');
    if(!joint)return t('gap',{r});
    const dest=joint.mark==='F'?'⚑':joint.num?joint.mark:'';
    if(held)return t('through',{r});
    if(s.done===l.all&&joint.mark==='F')return t('home');
    const future=R.step(l,s,0);
    return t(R.locked(l,future,joint.to)?'tailNext':'ready',{r,dest,n:joint.len,to:letter(joint.to),tail:letter(joint.to)});
  }
  function drawOrders(){
    const node=$('jobs'), state=motion?.cmd===0?motion.before:s;
    node.replaceChildren();
    function job(arc,done=false){
      const flag=arc.mark==='F';
      const el=btn(node,'',()=>look(arc),'job'+(flag?' flag':'')+(done?' done':''));
      if(l.ordered&&arc.num===R.due(l,state))el.classList.add('due');
      el.style.setProperty('--cl',done?'#59805e':flag?'#455e47':V.colors[arc.num]);
      el.innerHTML='<i>'+(done?icon('ok'):flag?icon('flag'):arc.mark)+'</i>'+letter(arc.r);
      label(el,t(flag?'flag':done?'completed':arc.add?'collect':'deliver',{r:letter(arc.r),n:arc.num}));
    }
    for(const n of l.jobs){
      const done=state.done&1<<n;
      job(done||state.cargo&1<<n?l.job[n]:l.pickup[n],done);
    }
    node.insertAdjacentHTML('beforeend',icon('arrow'));
    job(l.depot);
  }
  function switches(){
    const rings=$('rings'),teeth=$('teeth');
    const active=document.activeElement;
    const focused=[...rings.children].indexOf(active);
    rings.replaceChildren();teeth.replaceChildren();
    l.rings.forEach((_,r)=>{
      const b=btn(rings,letter(r),()=>choose(r),'ring'+(r===target()?' current':''));
      if(hold(r))b.insertAdjacentHTML('beforeend',icon('lock'));
      b.setAttribute('aria-pressed',selected===r);
      b.style.setProperty('--cl',V.layer[r]);
      label(b,t(hold(r)?'locked':'choose',{r:letter(r)}));
      if(focused===r)b.focus({preventScroll:true});
    });
    const opts=R.options(l,s);
    const other=target()!==selected,locked=hold(selected)||blocked()||won();
    teeth.className=other?'away':R.next(l,s)?'joined':'';
    $('left').setAttribute('aria-disabled',locked);
    $('right').setAttribute('aria-disabled',locked);
    if(other){teeth.textContent=t('choose',{r:letter(selected)});return;}
    for(let i=-3;i<=3;i++){
      const a=opts.find(o=>R.mod(o.turn+i)===0)?.b;
      const slot=btn(teeth,'',()=>{
        if(motion||dialog||won())return;
        if(i===0){look(a);return;}
        connect(-i);
      },'slot');
      if(!a){
        slot.disabled=true;slot.setAttribute('aria-hidden','true');continue;
      }
      const mark=a.mark==='F'?icon('flag'):a.num?a.mark:letter(a.to);
      const done=a.num&&(s.done&1<<a.num||a.add&&s.cargo&1<<a.num);
      slot.disabled=locked&&i!==0;
      const color=done?'#668055':V.colors[a.num]||V.layer[a.to]||'#48624d';
      slot.innerHTML='<i class="dot" style="--cl:'+color+'">'+(done?icon('ok'):mark)+'</i>';
      label(slot,t('inspect',{r:letter(a.r),n:a.len,arrow:letter(a.to),dest:a.mark==='F'?'⚑':a.mark==='S'?'':a.mark}));
    }
  }
  function update(){
    $('level').textContent=t('level',{n:level+1});
    $('moves').textContent=t('moves',{n:cmds.length});
    $('target').innerHTML=icon('star')+par[level];
    label($('target'),t('par',{n:par[level]}));
    $('audio').innerHTML=icon(record.sound?'sound':'mute');
    label($('audio'),t(record.sound?'mute':'sound'));
    $('signal').textContent=status();
    $('signal').className=blocked()||note?.warn?'warn':note?'info':'';
    $('rewind').disabled=!cmds.length;
    $('tip').disabled=!!motion||won()||blocked();
    const go=$('depart'),retry=blocked()&&!motion;
    go.classList.toggle('wait',!R.next(l,s)&&!retry&&!won());
    go.innerHTML=icon(retry?'arrow':won()&&!motion?'flag':'train')+'<span>'+t(retry?'rescue':won()&&!motion?'result':'go')+'</span>';
    go.disabled=!!motion;
    for(const id of ['left','right','depart','rewind']){
      $(id).classList.toggle('cue',!motion&&(id===note?.cue||!cmds.length&&!level&&id==='left'||blocked()&&id==='rewind'));
    }
    drawOrders();switches();
    if(dialog)display();
  }
  function close(){
    dialog=null;$('sheet').close();resume();
  }
  function open(type){
    dialog=type;display();
    if(!$('sheet').open)$('sheet').showModal();
    if(raf)cancelAnimationFrame(raf);
    raf=0;last=0;
  }
  function display(){
    const body=$('pages');
    $('heading').textContent=t(dialog);
    body.replaceChildren();
    const p=(txt,cls='')=>{const el=document.createElement('p');el.textContent=txt;el.className=cls;body.append(el);};
    const buttons=document.createElement('div');buttons.className='actionBtns';
    const acts=(name,fn,cls='')=>btn(buttons,t(name),()=>{sound('tap');close();fn?.();},cls);
    if(dialog==='levels'){
      const map=document.createElement('div');
      map.id='map';body.append(map);
      record.best.forEach((best,i)=>{
        if(i===TreeLevels.length)map.append(Object.assign(document.createElement('p'),{className:'manifest',textContent:t('manifest')}));
        const b=btn(map,String(i+1),()=>{sound('tap');close();if(i!==level||won())load(i,record.drafts[i]);});
        b.innerHTML+=stars(rank(i,best));
        if(i===level)b.setAttribute('aria-current','true');
        if(record.drafts[i])b.dataset.resume='';
        label(b,t('level',{n:i+1})+(best?' · '+t('best',{n:best}):'')+(record.drafts[i]?' · '+t('inProgress'):''));
      });
      p(t('passed',{n:record.best.filter(Boolean).length,total:levels.length}),'note');
      if(window.BooplandFeed||!available)p(window.BooplandFeed?.saveNote||t('session'),'note');
    }else if(dialog==='help'){
      for(const k of ['rules','route','hold','orders','manifest','camera','keys'])p(t(k));
      acts('resume',null,'primary');
    }else if(dialog==='finish'){
      body.insertAdjacentHTML('afterbegin',stars(rank(level,cmds.length)));
      p(t('level',{n:level+1})+' · '+t('moves',{n:cmds.length})+' · '+t('best',{n:record.best[level]}),'note');
      p(t('par',{n:par[level]}),'note');
      if(record.best.every(Boolean))p(t(record.best.every((n,i)=>n===par[i])?'perfect':'all'),'note');
      acts('levels',()=>open('levels'));
      acts('retry',()=>load(level));
      const next=(level+1)%levels.length;
      acts(level+1<levels.length?'next':'again',()=>load(next,record.drafts[next]),'primary');
    }
    body.append(buttons);
  }
  $('sheet').oncancel=e=>{e.preventDefault();close();};
  $('closeBtn').onclick=close;
  $('sheet').onclick=e=>{
    const b=$('sheet').getBoundingClientRect();
    if(e.target===$('sheet')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))close();
  };
  $('depart').onclick=()=>won()?open('finish'):act(0);
  $('restart').onclick=()=>{sound('tap');load(level);};
  $('left').onclick=()=>turn(-1);$('right').onclick=()=>turn(1);
  $('select').onclick=()=>open('levels');$('manual').onclick=()=>open('help');
  $('tip').onclick=hint;$('rewind').onclick=undo;
  $('audio').onclick=()=>{record.sound=!record.sound;save('sound');sound('tap');update();};
  function orbit(dir){
    if(motion||dialog)return;
    if(!dir){view.eye=front();view.pitch=.267;manual=false;if(note?.k==='inspect'){note=null;update();}}
    else{view.eye+=dir;manual=true;}
    paint();
  }
  $('center').onclick=()=>orbit(0);
  $('viewLeft').onclick=()=>orbit(-2);
  $('viewRight').onclick=()=>orbit(2);
  let drag;
  const game=$('game');
  game.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||dialog||motion)return;
    game.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,eye:view.eye,tilt:view.pitch};
  };
  game.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||dialog||motion)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<6)return;
    drag.moved=true;manual=true;
    view.eye=drag.eye-dx/Math.min(game.clientWidth,game.clientHeight)*8;
    view.pitch=Math.max(.145,Math.min(.565,drag.tilt+dy*.002));
    paint();
  };
  game.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const tap=!drag.moved;drag=null;
    if(!tap||dialog||motion)return;
    const b=game.getBoundingClientRect(),p=stage.pick(e.clientX-b.left,e.clientY-b.top);
    if(p?.action==='go'){if(manual)orbit(0);else act(0);}
    else if(p?.action==='connect')connect(p.shift);
    else if(p?.arc)look(p.arc);
    else if(p)choose(p.r);
    else orbit(0);
  };
  game.onlostpointercapture=game.onpointercancel=()=>{drag=null;};
  // After using a switch by touch or mouse, Space and Enter still dispatch the train.
  // Tab navigation keeps the focused control's native activation.
  let pointerControl=false;
  window.addEventListener('pointerdown',e=>{
    pointerControl=!!e.target.closest?.('.panel button,.orbit button');
  },true);
  window.addEventListener('keydown',e=>{
    if(e.key==='Tab')pointerControl=false;
    if(e.metaKey||e.ctrlKey||e.altKey||dialog)return;
    const k=e.key.toLowerCase();
    if((k==='enter'||k===' ')&&e.target.closest?.('button,a')){
      if(!pointerControl||!e.target.closest('.panel,.orbit'))return;
      // Keep the release from also clicking the previously tapped control.
      game.focus({preventScroll:true});
    }
    const fn={arrowleft:()=>turn(-1),arrowright:()=>turn(1),
      arrowup:()=>choose(R.mod(selected-1,l.rings.length)),arrowdown:()=>choose((selected+1)%l.rings.length),
      ' ':()=>act(0),enter:()=>act(0),q:()=>orbit(-1),e:()=>orbit(1),
      z:undo,h:hint,r:()=>load(level),escape:()=>orbit(0),'?':()=>open('help')}[k];
    if(fn){e.preventDefault();if(!e.repeat||k==='q'||k==='e')fn();}
  });
  window.addEventListener('boopland:languagechange',()=>{update();paint();});
  function pause(){
    if(raf)cancelAnimationFrame(raf);
    last=0;raf=0;drag=null;
    if(AC?.state==='running')AC.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  window.addEventListener('pagehide',()=>{pause();persist();});
  window.addEventListener('pageshow',resume);
  // Updating the canvas bitmap inside its own observer can resize the grid.
  new ResizeObserver(() => requestAnimationFrame(paint)).observe(game);
  const saved=Number.isInteger(record.level)&&levels[record.level]?record.level:0;
  load(window.BooplandFeed?.pick(levels.length)??saved,record.commands);
})();
