'use strict';
(() => {
  const $=s=>document.querySelector(s), t=(k,v)=>BooplandI18n.t('puppy.'+k,v);
  const {canvas}=Paper, {distance,blocked,clamp}=Shelter;
  document.querySelectorAll('svg:not([xmlns])').forEach(svg=>{
    svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
  });
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other){
      Trails.forEach(({cap},i)=>{
        const ink=other.best?.[i];
        if(Number.isInteger(ink)&&ink>=12&&ink<=cap&&(!next.best[i]||ink<next.best[i])){
          next.best[i]=ink;
          next.routes[i]=Array.isArray(other.routes?.[i])?other.routes[i]:null;
        }
      });
    }
  });
  const key='boopland:puppy-shelter:1';
  let best=Array(Trails.length).fill(null),index=0,furthest=0;
  const records=Array(Trails.length).fill(null);
  try {
    const data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key));
    if(Array.isArray(data?.best)||Array.isArray(data?.routes)) {
      Trails.forEach((l,i)=>{
        let value=data.best?.[i];
        const route=data.routes?.[i];
        const points=Array.isArray(route)&&route.length>=2&&route.length<=512&&route.every(p=>
          Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>=5&&p.x<=535&&p.y>=5&&p.y<=495);
        const length=points?Shelter.length(route):0;
        if(!Number.isInteger(value)||value<12||value>l.cap) {
          // A surviving stroke can prove its own score. Replay only orphaned strokes.
          if(length<12||length>l.cap+.01||route.some(p=>Shelter.blocked(p,l)))return;
          const world=Shelter.world(l,route);
          while(!world.result)Shelter.tick(world);
          if(world.result.kind!=='safe')return;
          value=Math.min(l.cap,Math.ceil(length-1e-6));
        }
        if(points&&Math.abs(length-value)<=1.01)records[i]=route;
        best[i]=value;furthest=Math.min(i+1,Trails.length-1);
      });
      index=Number.isInteger(data.at)?clamp(data.at,0,furthest):furthest;
    }
  } catch { /* Continue in memory if browser storage is blocked or damaged. */ }
  function save(at=index) {
    try {(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({best,at,routes:records}));} catch {}
  }
  const state={level:Trails[index],pts:[],world:null,preview:null,cursor:null,block:''};
  let active=null,used=0,hint=0,speed=1,prevTime=0,carry=0,book='',message='',expires=0,newBest=false;
  const dialog=$('#book');
  const cost=()=>Math.min(state.level.cap,Math.ceil(used-1e-6));
  const result=()=>state.world?.result?.kind;
  const initial=()=>index===0&&!best[0]?2:0;
  function reset(n=index,keepHint=false) {
    if(active!==null&&active!=='key'&&canvas.hasPointerCapture(active))canvas.releasePointerCapture(active);
    active=null;index=n;
    Object.assign(state,{level:Trails[n],world:null,pts:[],cursor:null,block:''});
    hint=keepHint?hint:initial();used=carry=0;expires=0;message='';newBest=false;
    save();refresh();render();
  }
  function status() {
    const out=result(),l=state.level;
    if(message) return t(message);
    if(out==='safe') {
      const done=best.every(Boolean)&&index===Trails.length-1;
      return t(done?'complete':newBest?'record':'safe',{n:cost(),b:best[index]})+'  ·  '+
        t(cost()<=l.goal?'gold':'target',{n:l.goal});
    }
    if(out) return t(out);
    if(state.world)return t('hold');
    if(active!==null) {
      if(state.block)return t(state.block);
      const count=Shelter.attached(l,state.pts).length;
      if(count)return t(count===1?'hinge':'locked');
      return t('release');
    }
    if(index===0&&!best[0]&&hint===2)return t('draw');
    if(hint===3)return t('best',{n:best[index]});
    if(hint)return t(l.tip);
    return t(({0:'draw',5:'both',6:'roll',9:'pin2',10:'pin1',12:'rain',13:'jet',23:'both'})[index]||'draw');
  }
  function say(key) {message=key;expires=performance.now()+1850;refresh();wake()}
  function write(sel,s) {if($(sel).textContent!==String(s))$(sel).textContent=s}
  function clock() {
    const left=Shelter.duration-(state.world?.step||0)*Shelter.dt;
    write('#seconds',Math.ceil(left*10)/10+'s');
  }
  function refresh() {
    const out=result(), win=out==='safe',l=state.level,final=index===Trails.length-1;
    state.preview=state.world?null:hint===3?records[index]:hint===2?l.path:null;
    write('#num',String(index+1).padStart(2,'0'));
    $('#levels').setAttribute('aria-label',t('levels')+' · '+t('level',{n:index+1}));
    write('#cost',cost());write('#limit','/ '+l.cap);write('#par',l.goal);
    $('#ink').setAttribute('aria-label',t('ink',{n:cost(),max:l.cap,g:l.goal}));
    $('#bar i').style.width=(1-cost()/l.cap)*100+'%';
    $('#bar em').style.left=(1-l.goal/l.cap)*100+'%';
    $('#bar i').style.backgroundColor=cost()<=l.goal?'#55887e':'#bb8054';
    clock();
    $('#time').setAttribute('aria-label',t('hold'));
    write('#status',status());
    $('#note').dataset.kind=win?'good':out||state.block||message?'bad':'';
    $('#award').hidden=!(win&&cost()<=l.goal);
    $('#hint').hidden=win;$('#hint').disabled=!!state.world&&!out;
    write('#hint span',t(state.world?'hint':hint===1?'show':hint===2&&records[index]?'mine':hint>=2?'hide':'hint'));
    $('#hint').setAttribute('aria-pressed',String(hint>0&&!state.world));
    $('#reset').disabled=!state.pts.length&&!state.world&&!message;
    $('#speed').hidden=win;
    $('#speed').setAttribute('aria-pressed',String(speed===2));
    write('#speed b',speed+'×');
    $('#next').hidden=!win;write('#next span',t(final?'levels':'next'));
    if(dialog.open)fillBook();
  }
  function fillBook() {
    const map=book==='levels';
    write('#heading',t(book));$('#rules').hidden=map;$('#map').hidden=!map;
    if(!map)return;
    const stars=best.filter((v,i)=>v&&v<=Trails[i].goal).length;
    write('#total',t('count',{s:stars,n:best.filter(Boolean).length}));
    const grid=$('#cells');
    grid.replaceChildren();
    Trails.forEach((l,i)=>{
      const b=document.createElement('button'),v=best[i],gold=v&&v<=l.goal;
      b.textContent=i+1;b.disabled=i>furthest;
      b.setAttribute('aria-current',String(index===i));
      b.setAttribute('aria-label',t('level',{n:i+1})+(v?' · '+t('best',{n:v})+(gold?' · '+t('gold'):''):''));
      if(v)b.insertAdjacentHTML('beforeend','<small><svg aria-hidden="true" viewBox="0 0 32 32"><use href="#'+(gold?'medal':'paw')+'"/></svg>'+v+'</small>');
      b.onclick=()=>{dialog.close();reset(i)};
      grid.append(b);
    });
  }
  function openBook(mode) {
    if(active!==null)reset(index,true);
    book=mode;fillBook();dialog.showModal();
    if(mode==='help')dialog.querySelector('.reading').scrollTop=0;
  }
  $('#close').onclick=()=>dialog.close();
  dialog.onclose=()=>{prevTime=0;render()};
  dialog.onclick=e=>{const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()};
  $('#levels').onclick=()=>openBook('levels');
  $('#help').onclick=()=>openBook('help');
  $('#reset').onclick=()=>reset(index,true);
  $('#next').onclick=()=>index===Trails.length-1?openBook('levels'):reset(index+1);
  $('#hint').onclick=()=>{
    if(state.world||active!==null){reset();hint=1}
    else hint=(hint+1)%(records[index]?4:3);
    message='';refresh();render();
  };
  $('#speed').onclick=()=>{speed=speed===2?1:2;refresh()};
  function point(e) {
    const r=canvas.getBoundingClientRect();
    return {x:clamp((e.clientX-r.left)*Shelter.W/r.width,6,Shelter.W-6),
      y:clamp((e.clientY-r.top)*Shelter.H/r.height,6,Shelter.H-6)};
  }
  function begin(p,id) {
    if(active!==null||dialog.open||state.world&&!result())return false;
    if(result())reset(index,true);
    // Accept a start on the upper lip of a beam. The first point
    // is lifted clear, so the first drag can go up without clipping.
    for(const b of state.level.beams) {
      const q=Shelter.nearest(p,b.a,b.b);
      if(q.d2<(b.r+Shelter.R)**2 && p.y<=q.y+4) {
        const d=Math.hypot(p.x-q.x,Math.min(-3,p.y-q.y));
        p={x:q.x+(p.x-q.x)*21/d,y:q.y+Math.min(-3,p.y-q.y)*21/d};
      }
    }
    const reason=blocked(p,state.level);
    if(reason){say(reason);return false}
    state.pts=[p];active=id;message='';used=0;state.block='';
    refresh();render();return true;
  }
  function extend(p,last=false) {
    if(state.block)return;
    const {pts,level}=state,a=pts[pts.length-1],d=distance(a,p);
    if(d<(last?.1:2.4))return;
    // Check the entire segment even on sparse pointer events. Stop at the
    // first solid surface, keeping the valid part as the player's stroke.
    let portion=Math.min(1,(level.cap-used)/d),n=Math.ceil(d*portion/1.8);
    for(let i=1;i<=n;i++) {
      const k=portion*i/n;
      const stop=blocked({x:a.x+(p.x-a.x)*k,y:a.y+(p.y-a.y)*k},level);
      if(stop){portion*=(i-1)/n;state.block=stop;break}
    }
    if(portion>0) {
      used+=d*portion;
      pts.push({x:a.x+(p.x-a.x)*portion,y:a.y+(p.y-a.y)*portion});
    }
    if(used>=level.cap-.001)state.block='empty';
    refresh();wake();
  }
  function finish() {
    active=null;state.cursor=null;
    if(used<12) {
      const reason=state.block||'short';
      reset(index,true);say(reason);return;
    }
    state.world=Shelter.world(state.level,state.pts);
    carry=prevTime=0;
    state.block='';refresh();render();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    state.cursor=null;
    if(begin(point(e),e.pointerId)){canvas.setPointerCapture(e.pointerId);e.preventDefault()}
  });
  canvas.addEventListener('pointermove',e=>{
    if(active!==e.pointerId)return;
    const batch=e.getCoalescedEvents?.()||[];
    if(batch.length)for(const p of batch)extend(point(p));
    else extend(point(e));
  });
  canvas.addEventListener('pointerup',e=>{
    if(active===e.pointerId){extend(point(e),true);finish()}
  });
  for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{
    if(active===e.pointerId)reset(index,true);
  });
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onblur=()=>{if(active==='key')reset(index,true);state.cursor=null;wake()};
  window.addEventListener('keydown',e=>{
    if(dialog.open||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'||e.key.toLowerCase()==='r'){reset(index,true);return}
    if(e.target!==canvas||state.world&&!result()||active!==null&&active!=='key')return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta&&e.key!==' '&&e.key!=='Enter')return;
    e.preventDefault();
    if(result())reset(index,true);
    const p=state.cursor||{...state.level.path[0]};
    if(delta) {
      const step=e.shiftKey?3:12;
      state.cursor={x:clamp(p.x+delta[0]*step,6,534),y:clamp(p.y+delta[1]*step,6,494)};
      if(active==='key')extend(state.cursor);
    } else if(!e.repeat) {
      if(active==='key')finish();
      else if(begin(p,'key'))state.cursor=p;
    }
    render();
  });
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let away=false,raf=0,timer=0;
  function wake(){
    clearTimeout(timer);
    if(!raf&&!away&&!document.hidden&&!dialog.open)raf=requestAnimationFrame(frame);
  }
  function render() {Paper.draw(state,performance.now());wake()}
  reduced.addEventListener('change',wake);
  function frame(time) {
    raf=0;
    if(!away&&!document.hidden&&!dialog.open) {
      if(message&&time>expires){message='';refresh()}
      if(state.world&&!result()) {
        carry+=prevTime?Math.min(90,time-prevTime)*speed/1000:0;
        while(carry>=Shelter.dt&&!result()){Shelter.tick(state.world);carry-=Shelter.dt}
        if(result()) {
          if(result()==='safe') {
            newBest=!!best[index]&&cost()<best[index];
            if(newBest||!best[index]||(!records[index]&&cost()===best[index])) {
              records[index]=state.pts.map(p=>({x:+p.x.toFixed(4),y:+p.y.toFixed(4)}));
            }
            best[index]=Math.min(best[index]||Infinity,cost());
            furthest=Math.max(furthest,Math.min(index+1,Trails.length-1));
            save(Math.min(index+1,Trails.length-1));
          }
          refresh();
        } else clock();
      }
      Paper.draw(state,time);
      prevTime=time;
      if(state.world&&!result())wake();
      else if(!reduced.matches)timer=setTimeout(wake,28);
      else if(message)timer=setTimeout(wake,Math.max(0,expires-time));
    }
  }
  function suspend() {prevTime=0;if(active!==null)reset(index,true);wake()}
  document.addEventListener('visibilitychange',suspend);
  window.addEventListener('blur',()=>{away=true;suspend()});
  window.addEventListener('focus',()=>{away=false;prevTime=0;wake()});
  window.addEventListener('pagehide',suspend);
  window.addEventListener('boopland:languagechange',refresh);
  new ResizeObserver(()=>{Paper.resize();render()}).observe($('#stage'));
  const start=Paper.ready.then(()=>{
    if (window.BooplandFeed) index = furthest = window.BooplandFeed.pick(Trails.length);
    Paper.resize();reset();
  });
  window.BooplandLoader?.waitFor(start);
})();
