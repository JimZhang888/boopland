(() => {
  'use strict';
  const $=q=>document.querySelector(q), ui=BooplandI18n, t=(key,args)=>ui.t('pv.'+key,args);
  const stage=$('#stage'), dialog=$('dialog'), panel=$('#panel'), score=$('#score');
  const scene=PaperTown($('canvas'),$('#sheet')), G=Village;
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other){
      if(!Array.isArray(other.best))return;
      for(let i=0;i<levels;i++){
        const path=other.best[i],board=Streets[i];
        if(!Array.isArray(path))continue;
        if(next.best[i]&&next.best[i].length<=path.length)continue;
        const states=restore(board,path);
        if(!G.won(board,states.at(-1)))continue;
        next.best[i]=path.slice(0,states.length-1);
      }
    }
  });
  const saveKey='boopland:parallax-village:1', motion=matchMedia('(prefers-reduced-motion: reduce)');
  const par=Streets.map(b=>G.route(b,G.start()).length);
  const best=[], levels=Streets.length;
  let level=0, board, route=[], stack=[], s, solution, saved=true, ready=false;
  let frame=0, anim, hint, focus, drag, positions, modal='', notice='', timer, resumeFocus;
  function restore(b,path) {
    const states=[G.start()];
    if(Array.isArray(path))for(const a of path.slice(0,4096)){
      const prev=states.at(-1);
      if(!G.options(b,prev).includes(a))break;
      states.push(G.step(b,prev,a))
    }
    return states
  }
  function save(){
    try{ (window.BooplandFeed?.storage ?? localProgress).setItem(saveKey,JSON.stringify({level,best,route})); saved=true }
    catch{ saved=false }
  }
  // Keep completion in the optional district independent of the original streets.
  const unlocked=i=>i===0||i===18||!!best[i]||!!best[i-1];
  function load(){
    let data;
    try {data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(saveKey))}catch{}
    if(Array.isArray(data?.best)){
      for(let i=0;i<levels;i++){
        const path=data.best[i],b=Streets[i],r=restore(b,path);
        if(G.won(b,r.at(-1)))best[i]=path.slice(0,r.length-1)
      }
    }
    const valid=Number.isInteger(data?.level)&&data.level>=0&&data.level<levels&&unlocked(data.level);
    openLevel(window.BooplandFeed?.pick(levels) ?? (valid?data.level:Math.min(best.length,levels-1)),valid?data.route:[])
  }
  function paint(){
    if(!ready)return;
    const delta=drag?.angle||0;
    if(delta){
      const a=delta<0?'left':'right';
      positions=scene(board,G.step(board,s,a),level,{prev:s,f:Math.abs(delta),a},null,null)
    }else positions=scene(board,s,level,anim,hint,focus);
    const source=anim?.prev.view??s.view;
    const angle=source===s.view?s.view+delta:source+(anim.a==='left'?-1:1)*anim.f;
    $('#compass svg').style.transform='rotate('+angle*90+'deg)';
    if(!anim)for(const btn of $('#places').children){
      const i=+btn.value,p=positions[i]; if(!p)continue;
      Object.assign(btn.style,{left:p.x+'px',top:p.y+'px',width:1.32*p.r+'px',height:.9*p.r+'px'})
    }
  }
  function clearMessage(){clearTimeout(timer);notice='';hint=null}
  function message(key){
    clearMessage();notice=key;status();
    timer=setTimeout(()=>{notice='';status()},2300);paint()
  }
  function status(){
    const choices=G.options(board,s),k=board[s.at][3];
    let id=choices.includes(s.at)?(k==='L'?'lift':'lever'):choices.length===2?'turn':'walk';
    if(!level&&!route.length)id='start';
    if(!level&&s.at===1&&!choices.includes(2))id='turn';
    if(route.length>0&&choices.length===3&&choices.includes(stack.at(-2)?.at)&&!choices.includes(s.at))id='turn';
    if(route.length===0&&level>0){
      if(level===6)id='lift';
      else if(level===9)id='lever';
      else if(level===12||k==='!')id='fragile';
      else if(G.collect(board))id='need'
    }
    if(choices.includes(s.at)&&route.length>0){
      const used=stack.at(-2)?.at===s.at;
      if(used&&choices.length===3)id='turn';
      else if(used&&choices.length>3)id='walk'
    }
    if(level>=18&&(!route.length||k==='C'))id='cable';
    if(k==='!')id='fragile';
    if(k==='*'&&s.suns===G.collect(board))id='lit';
    if(G.won(board,s))id='win';else if(!solution)id='dead';
    if(hint!=null)id=typeof hint==='string'?hint:hint===s.at?(k==='L'?'lift':'lever'):'here';
    $('#status').textContent=t(notice||id);
    $('#status').classList.toggle('notice',!!notice||hint!=null);
    for(const side of ['left','right'])$('#'+side).classList.toggle('guide',hint===side)
  }
  function update(){
    $('#map b').textContent=String(level+1).padStart(2,'0')+' / '+levels;
    $('#map').ariaLabel=t('map')+' · '+t('level',{n:level+1});
    score.textContent=t('step',{n:route.length,p:par[level]});
    const count=mask=>mask.toString(2).split('1').length-1;
    $('#suns').hidden=!G.collect(board);
    $('#suns b').textContent=count(s.suns)+'/'+count(G.collect(board));
    $('#suns').title=t('need');
    $('#undo').disabled=!route.length;
    for(const el of document.querySelectorAll('button[data-i18n-label]'))el.title=el.ariaLabel;
    const places=$('#places');focus=null;places.replaceChildren();
    for(let i=0;i<board.length;i++){
      if(s.gone&1<<i)continue;
      const btn=document.createElement('button'),k=board[i][3];
      btn.value=i;
      const name=i===board.length-1?'goal':k==='C'?'district':k==='L'?'lift':k==='S'?'lever':k==='!'?'fragile':k==='*'&&!(s.suns&1<<i)?'sun':'roof';
      btn.ariaLabel=t(name,{n:i+1});
      if(!G.options(board,s).includes(i))btn.tabIndex=-1;
      btn.onfocus=()=>{if(btn.matches(':focus-visible')){focus=i;paint()}};
      btn.onblur=()=>{focus=null;paint()};
      btn.onclick=e=>{if(!e.detail)act(i)};
      places.append(btn)
    }
    status();paint()
  }
  function finish(){
    anim=null;frame=0;stage.removeAttribute('aria-busy');paint();
    if(G.won(board,s))show(level===levels-1?'end':'win');
    else if(!solution)show('dead')
  }
  function render(time) {
    if(!anim||modal||document.hidden)return;
    const raw=Math.max(0,Math.min(1,(time-anim.begin)/anim.duration));
    anim.f=anim.offset+(1-anim.offset)*raw*raw*(3-2*raw);
    if(raw>=1)return finish();
    paint();frame=requestAnimationFrame(render)
  }
  function sync(prev,a,offset=0){
    clearMessage();s=stack.at(-1);
    solution=G.route(board,s);
    if(G.won(board,s)&&(!best[level]||route.length<best[level].length))best[level]=route.slice();
    save();
    if(prev&&!motion.matches){
      anim={prev,a,begin:performance.now(),f:offset,offset,duration:prev.view!==s.view?Math.max(80,340*(1-offset)):s.at!==prev.at?(board[s.at][3]==='C'&&board[prev.at][3]==='C'?590:330):400};
      stage.setAttribute('aria-busy','true');
    }
    update();
    if(anim)frame=requestAnimationFrame(render);
    else finish()
  }
  function openLevel(n,path=[]){
    if(modal)closePanel(false);
    drag=null;cancelAnimationFrame(frame);anim=null;level=n;board=Streets[n];
    stack=restore(board,path);route=stack.length>1?path.slice(0,stack.length-1):[];sync()
  }
  function act(a,offset=0){
    if(!ready||modal||anim||drag)return;
    if(!G.options(board,s).includes(a)){
      message(a===board.length-1&&s.suns!==G.collect(board)?'need':'blocked');return
    }
    // Limit storage in very long sessions by removing a closed loop only at the cap.
    if(route.length>=4096){
      const seen=new Map();
      for(let i=0;i<stack.length;i++){
        const id=G.key(stack[i]);
        if(seen.has(id)){
          const j=seen.get(id);stack.splice(j+1,i-j);route.splice(j,i-j);break
        }
        seen.set(id,i)
      }
    }
    route.push(a);stack.push(G.step(board,s,a));sync(s,a,offset)
  }
  function undo(){
    if(!route.length||anim)return;
    if(modal)closePanel(false);
    drag=null;route.pop();stack.pop();sync()
  }
  function suggest(){
    if(modal||anim||drag||!solution)return;
    const a=solution[0],hide=hint===a;clearMessage();
    if(!hide)hint=a;
    status();paint()
  }
  function closePanel(resume=true){
    dialog.close();modal='';
    if(resume&&anim){
      anim.begin+=performance.now()-anim.paused;frame=requestAnimationFrame(render)
    }
    if(resume&&resumeFocus?.isConnected)resumeFocus.focus({preventScroll:true})
  }
  function show(id){
    if(drag){drag=null;paint()}
    if(!modal){
      resumeFocus=document.activeElement;
      if(anim){cancelAnimationFrame(frame);anim.paused=performance.now()}
    }
    modal=id;panel.className=id;panel.replaceChildren();
    const footer=$('footer');footer.replaceChildren();
    const over=['end','win','dead'].includes(id);
    $('#close').style.visibility=over?'hidden':'';
    $('#heading').textContent=t(id);
    function add(tag,text='',cls=''){
      const el=document.createElement(tag);el.className=cls;el.textContent=text;panel.append(el);return el
    }
    function button(name,func,primary=false){
      const b=document.createElement('button');
      b.textContent=t(name);b.onclick=func;if(primary)b.className='primary';footer.append(b)
    }
    const reset=()=>openLevel(level);
    if(over){
      if(id==='dead'){
        add('p',t('why'));button('retry',reset);button('undo',undo,true)
      }else{
        add('div','','trophy');
        add('p',score.textContent+' · '+(route.length===par[level]?t('perfect'):t('best',{n:best[level].length})));
        button('retry',reset);
        button(id==='end'?'map':'next',()=>id==='end'?show('map'):openLevel(level+1),true)
      }
    }else if(id==='map'){
      for(let i=0;i<levels;i++){
        if(i===18)add('strong',t('district')).style.gridColumn='1/-1';
        const done=best[i],b=add('button',String(i+1),'level'+(done?.length===par[i]?' perfect':'')+(i===level?' now':''));
        b.disabled=!window.BooplandFeed && !unlocked(i);
        b.ariaLabel=t('level',{n:i+1})+(done?' · '+t('best',{n:done.length}):'');
        if(done){const v=document.createElement('span');v.textContent=done.length+' / '+par[i];b.append(v)}
        b.onclick=()=>i===level&&!G.won(board,s)&&solution?closePanel():openLevel(i)
      }
      if(route.length&&solution&&!G.won(board,s))add('small',t('replace')).style.gridColumn='1/-1'
    }else if(id==='retry'){
      add('p',t('confirm'));button('resume',()=>closePanel());button('retry',reset,true)
    }else{
      if(id==='help'){
        add('p',t('how'));add('p',t('count'));
        for(const [k,text] of [['*','need'],['L','lift'],['S','lever'],['!','fragile'],['C','cable']])if(board.some(p=>p[3]===k))add('p',t(text))
      }else{
        add('p',t('level',{n:level+1})+' · '+score.textContent);
        if(best[level])add('p',t('best',{n:best[level].length}));
        button('retry',()=>show('retry'))
      }
      button('resume',()=>closePanel(),true)
    }
    if(!saved)add('small',t('save')).style.gridColumn='1/-1';
    if(!dialog.open)dialog.showModal();
    (footer.querySelector('.primary')||panel.querySelector('.now')||$('#close')).focus({preventScroll:true});
    dialog.scrollTop=0
  }
  function dismiss(){
    if(['end','win','dead'].includes(modal))return;
    if(anim)return closePanel();
    if(G.won(board,s))show(level===levels-1?'end':'win');
    else if(!solution)show('dead');else closePanel()
  }
  $('#close').onclick=dismiss;
  // A touch ending on a roof can open the result before its synthetic click.
  // Only activate a dialog control if the press also began inside the dialog.
  let pressedInDialog=false;
  document.addEventListener('pointerdown',e=>{
    if(e.isPrimary)pressedInDialog=dialog.contains(e.target);
  },true);
  dialog.addEventListener('click',e=>{
    if(e.detail&&!pressedInDialog){
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },true);
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  for(const id of ['help','map','pause','retry'])$('#'+id).onclick=()=>{
    if(ready&&!modal&&(!anim||id!=='map'))show(id)
  };
  // Some touch stacks drop the next compatibility click after a cancelled gesture.
  // Handle primary touch on release, and keep native clicks for the mouse and keyboard.
  for(const dir of ['left','right']){
    const button=$('#'+dir);
    let pointer=null,handled=null;
    button.onpointerdown=e=>{
      handled=null;
      if(e.isPrimary&&e.pointerType==='touch')pointer=e.pointerId
    };
    button.onpointercancel=e=>{if(e.pointerId===pointer)pointer=null};
    button.onpointerup=e=>{
      if(e.pointerId!==pointer)return;
      pointer=null;handled=e.pointerId;
      const r=button.getBoundingClientRect();
      if(e.clientX>=r.x&&e.clientX<=r.right&&e.clientY>=r.y&&e.clientY<=r.bottom)act(dir)
    };
    button.onclick=e=>{
      // The compatibility click can arrive late, or as a mouse click in WebKit.
      // A real press, including a pen, always starts a fresh action above.
      if(e.detail&&handled!==null&&(!e.pointerType||e.pointerType==='mouse'||e.pointerId===handled)){
        handled=null;return
      }
      act(dir)
    }
  }
  $('#undo').onclick=()=>{if(!modal)undo()};
  $('#hint').onclick=suggest;
  stage.onpointerdown=e=>{
    if(!ready||anim||modal||drag||e.button!==0||!e.isPrimary)return;
    e.preventDefault();stage.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  };
  stage.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>13)drag.moved=true;
    if(motion.matches)return;
    if(Math.abs(dx)<8&&!drag.angle)return;
    drag.angle=Math.abs(dx)<Math.abs(dy)?0:Math.max(-.95,Math.min(.95,dx/Math.min(165,stage.clientWidth*.35)));
    paint()
  };
  stage.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y,offset=drag.angle||0,moved=drag.moved;drag=null;
    if(Math.abs(dx)>=28&&Math.abs(dx)>Math.abs(dy))return act(dx>0?'right':'left',dx*offset>0?Math.abs(offset):0);
    if(offset||moved){paint();return}
    if(Math.hypot(dx,dy)>13)return;
    const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const choices=G.options(board,s);let hit=-1,d=Infinity;
    positions.forEach((p,i)=>{
      if(s.gone&1<<i)return;
      const nx=Math.abs(x-p.x),ny=y-p.y,dist=nx+Math.abs(ny)/.56;
      const cap=Math.max(p.r,27);
      if(dist<=cap&&dist<d){d=dist;hit=i}
    });
    if(hit<0){
      const home=positions.at(-1);
      if(Math.abs(x-home.x)<.48*home.r&&y<home.y&&home.y-y<1.25*home.r)hit=board.length-1;
      else if(choices.includes(s.at)&&Math.abs(x-positions[s.at].x)<.55*home.r&&Math.abs(y-positions[s.at].y)<home.r)hit=s.at
    }
    if(hit>=0)act(hit)
  };
  stage.onpointercancel=stage.onlostpointercapture=e=>{if(e.pointerId===drag?.id){drag=null;paint()}};
  document.addEventListener('keydown',e=>{
    if(!ready||modal||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    const fn={ArrowLeft:()=>act('left'),ArrowRight:()=>act('right'),Escape:()=>show('pause'),z:undo,h:suggest}[e.key];
    if(fn){e.preventDefault();fn()}
  });
  window.addEventListener('boopland:languagechange',()=>{if(ready){update();if(modal)show(modal)}});
  new ResizeObserver(()=>{drag=null;paint()}).observe(stage);
  document.addEventListener('visibilitychange',()=>{
    if(!ready)return;
    if(document.hidden&&!modal)show('pause');
    else if(!document.hidden)paint()
  });
  window.addEventListener('pagehide',()=>{drag=null});
  const boot=$('#sheet').decode().then(()=>{ready=true;load()});
  window.BooplandLoader?.waitFor(boot)
})();
