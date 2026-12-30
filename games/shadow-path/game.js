(() => {
  'use strict';
  const E=Shade,I=BooplandI18n,T=(key,args)=>I.t('shadow-path.'+key,args);
  const $=id=>document.getElementById(id);
  const dialog=document.querySelector('dialog'),dial=$('dial'),canvas=dial.querySelector('canvas');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other){
      if(!Array.isArray(other.best))return;
      for(let i=0;i<total;i++){
        const path=other.best[i];
        if(!Array.isArray(path)||path.length>maxMoves)continue;
        if(next.best[i]&&next.best[i].length<=path.length)continue;
        const all=replay(Trails[i],path);
        if(all.length!==path.length+1||!E.won(all.at(-1)))continue;
        next.best[i]=path;
      }
    }
  });
  const storage='boopland:shadow-path:1',maxMoves=2048;
  const tally=n=>n.toString(2).split('1').length-1;
  const total=Trails.length,par=Trails.map(l=>E.solve(l).length);
  let index=0,best=[],history=[],states=[],level,state,plan,targets,layer;
  let denied=-1,mode='',hint=0,busy=null,pointer=null,preview=null,notice='',expired=0,flash=null;
  let frame=0,tick=0,ready=false,stored=true,previousFocus;
  function replay(l,path){
    if(!Array.isArray(path)||path.length>maxMoves)return [];
    const all=[E.start(l)];
    for(const a of path){
      const next=E.act(l,all.at(-1),a);
      if(!next)break;
      all.push(next);
    }
    return all;
  }
  function restore(){
    let data;
    try{data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(storage))}catch{}
    if(!data||typeof data!=='object')return;
    if(Array.isArray(data.best)){
      for(const [i,l] of Trails.entries()){
        const path=data.best[i],all=replay(l,path);
        if(all.length&&all.length===path.length+1&&E.won(all.at(-1)))best[i]=path;
      }
    }
    if(Number.isInteger(data.index)&&data.index>=0&&data.index<total&&data.index<=best.length){
      index=data.index;
      const all=replay(Trails[index],data.path);
      if(all.length)history=data.path.slice(0,all.length-1);
    }else index=Math.min(total-1,best.length);
  }
  function save(){
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(storage,JSON.stringify({best,index,path:history}));stored=true}
    catch{stored=false}
  }
  function size(){
    const r=$('stage').getBoundingClientRect(),d=Math.min(r.width,r.height,895);
    dial.style.width=d+'px';dial.style.height=d+'px';
    const res=Math.max(1,Math.ceil(d*Math.max(1.6,Math.min(2.5,devicePixelRatio||1))));
    if(canvas.width!==res)canvas.width=canvas.height=res;
    paint();
  }
  function cancel(){
    const aiming=pointer?.aim;
    let id=pointer?.id;pointer=null;preview=null;
    if(aiming&&state)message();
    if(id!=null&&dial.hasPointerCapture(id))dial.releasePointerCapture(id);
    if(ready&&state)paint();
  }
  function setLevel(n,keep=false){
    cancel();busy=null;flash=null;
    close();index=n;level=Trails[n];
    if(!keep)history=[];
    states=replay(level,history);
    sync();
  }
  function sync(){
    state=states.at(-1);hint=0;notice='';
    if(E.won(state)&&(!best[index]||best[index].length>history.length))best[index]=history.slice();
    layer=E.board(level,state.lamp,state.phase);
    targets=level.pads.map((_,i)=>E.act(level,state,12+i)&&layer.route(state.at,i));
    plan=E.solve(level,state);
    save();update();paint();
    if(E.won(state))show('win');
    else if(plan===null)show('lost');
  }
  function commit(a){
    const next=E.act(level,state,a);
    if(!next)return;
    // At the history limit remove a whole cycle and preserve every remaining transition.
    if(history.length>=maxMoves){
      const seen=new Map();
      for(let i=0;i<states.length;i++){
        const k=E.key(states[i]);
        if(seen.has(k)){
          const lo=seen.get(k);
          history.splice(lo,i-lo);states.splice(lo,i-lo);break;
        }
        seen.set(k,i);
      }
    }
    history.push(a);states.push(next);
    if(a>=12)flash={p:level.pads[next.at],time:performance.now()};
    sync();
  }
  function undo(){
    if(!history.length)return;
    cancel();busy=null;flash=null;close();states.pop();history.pop();sync();
  }
  function action(a){
    if(!ready||mode||busy||pointer)return;
    if(a<12){
      if(E.ice(level,state))return tell('frozen');
      if(a!==state.lamp)commit(a);
      paint();return;
    }
    const i=a-12;
    if(i===state.at)return tell('here');
    if(i===1&&state.taken!==E.starMask(level))return tell('locked',i);
    if(state.broken&(1<<i))return tell('gone',i);
    if(!targets[i])return tell('gap',i);
    const path=targets[i],lengths=path.slice(1).map((p,j)=>E.dist(p,path[j])),distance=lengths.reduce((x,y)=>x+y,0);
    if(motion.matches)return commit(a);
    busy={path,lengths,distance,a,elapsed:0,last:performance.now(),duration:Math.min(840,230+distance*1.2)};
    notice='';hint=0;message();paint();
  }
  function paint(){
    if(!ready||!state||document.hidden)return;
    cancelAnimationFrame(frame);clearTimeout(tick);
    const now=performance.now(),t=motion.matches?0:now;
    let at=level.pads[state.at],left=false;
    if(busy){
      if(!mode)busy.elapsed+=Math.min(50,Math.max(0,now-busy.last));
      busy.last=now;
      const {path,lengths,distance,a,elapsed,duration}=busy;
      if(elapsed>=duration||motion.matches){
        busy=null;commit(a);return;
      }
      let d=elapsed*distance/duration;
      for(let i=0;i<lengths.length;i++){
        if(d<=lengths[i]){
          at=E.mix(path[i],path[i+1],d/lengths[i]);
          left=path[i+1][0]<path[i][0];break;
        }
        d-=lengths[i];
      }
    }
    const snap=Math.round(preview)%12;
    const angle=preview!==null&&Math.abs(preview-Math.round(preview))<.18?snap:preview??state.lamp;
    const guide=!index&&!history.length&&!hint&&preview===null;
    if(flash&&(now-flash.time>480||motion.matches))flash=null;
    const tip=pointer?.aim?12+pointer.target:hint===2?plan[0]:hint?plan.find(a=>a>=12):-1;
    const exact=Number.isInteger(angle);
    const aim=pointer?.aim?E.aim(level,state,pointer.target,angle):null;
    const visible=pointer?.aim?level.pads.map((_,i)=>i===pointer.target&&aim?.path):
      !exact?[]:angle===state.lamp?targets:level.pads.map((_,i)=>E.act(level,{...state,lamp:angle},12+i)&&E.board(level,angle,state.phase).route(state.at,i));
    Paper.scene(canvas,level,state,{t,at,left,angle,tip,guide,aim,denied:pointer?.aim&&!aim?pointer.target:notice?denied:-1,walking:!!busy,blink:t%4460>4290,
      shades:exact?E.board(level,angle,state.phase).shade:E.shadows(level,angle,state.phase),
      targets:visible,flash:flash&&[flash.p[0],flash.p[1],(now-flash.time)/480]});
    if(mode||motion.matches)return;
    if(busy||flash)frame=requestAnimationFrame(paint);
    else tick=setTimeout(()=>{frame=requestAnimationFrame(paint)},guide?65:Math.max(80,Math.min(1600,4300-t%4460)));
  }
  function tell(key,i=-1){
    notice=key;denied=i;clearTimeout(expired);
    expired=setTimeout(()=>{notice='';message();paint()},2100);
    message();paint();
  }
  function message(){
    const can=targets.some(Boolean);
    let msg='drag',args={};
    if(pointer?.aim){
      const trial=E.aim(level,state,pointer.target,preview);
      msg=trial?(trial.exits.some((r,i)=>r&&i!==state.at)?'outgoing':'linked'):'aim';
    }
    else if(notice)msg=notice;
    else if(busy)msg='walking';
    else if(hint){
      msg=hint===2&&plan[0]<12?'hintLamp':plan[0]<12?'hintAim':'hintTap';
      args={n:plan[0]||12};
    }else if(E.ice(level,state))msg='frozen';
    else if(index===0&&!history.length)msg='intro';
    else if(!index&&targets[1])msg='door';
    else if(index===1&&!history.length)msg='length';
    else if(index===2&&!history.length)msg='bridge';
    else if(index===3&&!history.length)msg='locked';
    else if(index===8&&!history.length)msg='switch';
    else if(index===12&&!history.length)msg='fragile';
    else if(index===16&&!history.length)msg='ice';
    else if(can)msg=targets[1]?'door':'go';
    else if(state.taken!==E.starMask(level))msg='seek';
    $('status').textContent=T(msg,args);$('status').classList.toggle('warn',!!notice);
    $('hint').querySelector('i').textContent=hint?hint+'/2':'';
  }
  function type(i){
    const k=level.pads[i][2];
    if(i===1)return state.taken===E.starMask(level)?'exit':'locked';
    if(state.broken&(1<<i))return 'gone';
    return k.includes('i')?'ice':k==='s'?'switch':k==='x'?'fragile':k==='*'&&!(state.taken&(1<<i))?'badge':'stone';
  }
  function accessible(){
    const container=$('targets'),active=container.contains(document.activeElement)?document.activeElement.dataset.action:null;
    container.replaceChildren();
    function target(a,p,label){
      const button=document.createElement('button');
      button.dataset.action=a;button.setAttribute('aria-label',label);
      button.style.cssText='left:'+(50+p[0]/6.4)+'%;top:'+(50+p[1]/6.4)+'%;width:12%;height:12%';
      button.onclick=e=>{if(!e.detail)action(a)};
      container.append(button);
      if(active===String(a))button.focus({preventScroll:true});
    }
    for(let i=0;i<12;i++)target(i,E.pos(i),T('lamp',{n:i||12})+(i===state.lamp?' · '+T('current'):''));
    level.pads.forEach((p,i)=>target(i+12,p,[i+1,T(type(i)),level.pads[i][2].includes('i')&&!(state.taken&(1<<i))?T('badge'):'',T(i===state.at?'current':targets[i]?'available':'blocked')].filter(Boolean).join(' · ')));
  }
  function update(){
    const n=index+1,score=history.length,stars=tally(state.taken),goal=tally(E.starMask(level));
    $('map').querySelector('b').textContent=n+' / '+total;
    $('map').setAttribute('aria-label',T('map')+' · '+n+' / '+total);
    $('steps').textContent=T('steps',{n:score,p:par[index]});
    $('stars').hidden=!goal;$('stars').querySelector('b').textContent=stars+'/'+goal;
    $('stars').setAttribute('aria-label',T('badge')+' '+stars+'/'+goal);
    $('undo').disabled=!score;
    Paper.detail($('note').firstElementChild,stars<goal?'star':'exit');
    message();accessible();
  }
  function close(){
    if(!mode)return;
    mode='';dialog.close();
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    if(busy)busy.last=performance.now();
    paint();
  }
  function show(name){
    if(!mode)previousFocus=document.activeElement;
    mode=name;dialog.dataset.mode=name;cancel();clearTimeout(tick);cancelAnimationFrame(frame);
    const heading=$('heading'),body=$('content'),options=$('options');
    heading.textContent=T(name==='win'&&index===total-1?'final':name);
    $('warning').hidden=stored;
    $('dismiss').hidden=name==='win'||name==='lost';
    body.replaceChildren();options.replaceChildren();
    function add(tag,parent=body,text=''){
      const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
    }
    function illustration(parent,type){
      const el=add('canvas',parent);el.width=el.height=270;el.setAttribute('aria-hidden','true');Paper.detail(el,type);
    }
    function option(key,fn,primary=false){
      const b=add('button',options,T(key));b.onclick=fn;b.dataset.do=key;if(primary)b.className='primary';
    }
    const retry=()=>setLevel(index);
    if(name==='map'){
      const grid=add('div');grid.id='levels';
      Trails.forEach((_,i)=>{
        const b=add('button',grid,String(i+1));
        b.disabled=!window.BooplandFeed && i>best.length;
        if(best[i])b.className=best[i].length===par[i]?'gold':'done';
        if(i===index)b.setAttribute('aria-current','true');
        b.setAttribute('aria-label',[T('map'),i+1,best[i]?T('record',{n:best[i].length}):'',b.className==='gold'?T('perfect'):''].join(' ').trim());
        b.onclick=()=>i===index&&plan?.length?close():setLevel(i);
      });
      add('p',body,T('gold',{n:best.filter((p,i)=>p.length===par[i]).length,m:total}));
      option('resume',()=>E.won(state)?show('win'):!plan?show('lost'):close(),true);
    }else if(name==='help'){
      for(const [pic,k] of [[4,'rule'],[1,'ruleWalk'],[4,'dragAim'],['badge','locked'],['switch','switch'],['fragile','fragile'],['ice','ice'],[5,'goal']]){
        const row=add('div');row.className='rule';illustration(row,pic);add('span',row,T(k));
      }
      option('resume',close,true);
    }else if(name==='win'){
      illustration(body,3);
      add('p',body,T('steps',{n:history.length,p:par[index]})+' · '+T('record',{n:best[index].length}));
      if(history.length===par[index])add('strong',body,T('perfect'));
      if(index===total-1)add('p',body,T('gold',{n:best.filter((p,i)=>p.length===par[i]).length,m:total}));
      option('retry',retry);option(index===total-1?'map':'next',()=>index===total-1?show('map'):setLevel(index+1),true);
    }else if(name==='lost'){
      illustration(body,2);add('p',body,T('dead'));
      option('retry',retry);option('undo',undo,true);
    }else{
      illustration(body,2);
      if(best[index])add('p',body,T('record',{n:best[index].length}));
      option('retry',retry);option('resume',close,true);
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    (name==='help'?$('dismiss'):options.querySelector('.primary')||$('dismiss')).focus({preventScroll:true});
  }
  function dismiss(){
    if(mode==='win'||mode==='lost')return;
    if(mode==='map'&&E.won(state))return show('win');
    close();
  }
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  $('dismiss').onclick=dismiss;
  for(const key of ['help','pause','map'])$(key).onclick=()=>show(key);
  $('undo').onclick=undo;
  $('retry').onclick=()=>setLevel(index);
  function advise(){
    if(busy||pointer||mode||!plan?.length)return;
    hint=(hint+1)%3;notice='';message();paint();
  }
  $('hint').onclick=advise;
  function where(e){
    const r=dial.getBoundingClientRect();
    const x=640*(e.clientX-r.left)/r.width-320,y=640*(e.clientY-r.top)/r.height-320;
    const angle=(Math.atan2(x,-y)*6/Math.PI+12)%12;
    const near=level.pads.map(([a,b],i)=>[Math.hypot(x-a,y-b)+0,i]).sort((a,b)=>a[0]-b[0])[0];
    return {x,y,angle,r:Math.hypot(x,y),near};
  }
  // Suppress the compatibility click: on instant movement it could hit the new dialog.
  dial.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  dial.onpointerdown=e=>{
    if(!ready||busy||mode||e.button!==0||!e.isPrimary||pointer)return;
    const p=where(e);
    const overDoor=Math.abs(p.x-level.pads[1][0])<31&&p.y>level.pads[1][1]-60&&p.y<level.pads[1][1];
    const lamp=(!overDoor&&p.r>=232)||E.dist([p.x,p.y],E.pos(state.lamp))<36;
    let target=p.near[0]<51?p.near[1]:-1;
    if(!lamp&&overDoor)target=1;
    if(lamp&&E.ice(level,state))return tell('frozen');
    pointer={id:e.pointerId,lamp,from:[e.clientX,e.clientY],target,far:false};
    dial.setPointerCapture(e.pointerId);
    if(lamp){preview=p.angle;paint()}
  };
  function align(lamp){
    pointer.aim=true;preview=lamp;
    notice='';message();paint();
  }
  function land(){
    const {target}=pointer,lamp=preview;
    const trial=E.aim(level,state,target,lamp);
    cancel();
    if(!trial){
      if(state.broken&(1<<target))return tell('gone',target);
      if(target===1&&state.taken!==E.starMask(level))return tell('locked',1);
      if(E.ice(level,state)&&lamp!==state.lamp)return tell('frozen');
      return tell('gap',target);
    }
    for(const a of trial.actions)action(a);
  }
  function move(e){
    if(pointer?.id!==e.pointerId)return;
    if(E.dist(pointer.from,[e.clientX,e.clientY])>12)pointer.far=true;
    if(!pointer.lamp){
      if(pointer.far&&pointer.target>=0&&pointer.target!==state.at){
        const p=where(e);
        if(p.r>=222&&p.r<=337)align(Math.round(p.angle)%12);
        else if(pointer.aim){pointer.aim=false;preview=null;message();paint()}
      }
      return;
    }
    const p=where(e);if(p.r>56){preview=p.angle;paint()}
  }
  dial.onpointermove=move;
  dial.onpointerup=e=>{
    if(pointer?.id!==e.pointerId)return;
    move(e);
    if(pointer.aim)return land();
    const p=pointer,lamp=Math.round(preview)%12,r=where(e).r;
    cancel();
    if(p.lamp){if(r>=180&&r<=388)action(lamp)}
    else if(!p.far){if(p.target>=0)action(12+p.target);else tell('gap')}
  };
  dial.onlostpointercapture=dial.onpointercancel=e=>{if(e.pointerId===pointer?.id)cancel()};
  document.addEventListener('keydown',e=>{
    if(!ready||mode||e.ctrlKey||e.metaKey||e.altKey)return;
    if(pointer?.keyboard){
      if(!['ArrowLeft','ArrowRight','Enter',' ','Escape'].includes(e.key)){cancel();return}
      e.preventDefault();
      if(e.key==='Escape')cancel();
      else if(e.key.startsWith('Arrow'))align((preview+(e.key==='ArrowLeft'?11:1))%12);
      else if(!e.repeat)land();
      return;
    }
    if(pointer)return;
    const target=Number(e.target?.dataset?.action)-12;
    if(!busy&&e.shiftKey&&e.key==='Enter'&&target>=0&&target!==state.at){
      e.preventDefault();
      pointer={target,keyboard:true};align(state.lamp);return;
    }
    if(e.key==='Escape'){e.preventDefault();show('pause')}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();action((state.lamp+(e.key==='ArrowLeft'?11:1))%12);
    }else if(e.key.toLowerCase()==='z')undo();
    else if(e.key.toLowerCase()==='h')advise();
  });
  window.addEventListener('blur',()=>{if(pointer)cancel()});
  window.addEventListener('boopland:languagechange',()=>{if(ready){update();if(mode)show(mode)}});
  window.addEventListener('pagehide',()=>{if(ready){cancel();save()}});
  document.addEventListener('visibilitychange',()=>{
    if(!ready)return;
    if(document.hidden){if(!mode)show('pause');save()}
    else paint();
  });
  window.addEventListener('resize',()=>{cancel();size()});
  new ResizeObserver(size).observe($('stage'));
  const loaded=$('sheet').decode().then(()=>{
    restore();size();ready=true;setLevel(window.BooplandFeed?.pick(total) ?? index,true);
  });
  window.BooplandLoader?.waitFor(loaded);
})();

