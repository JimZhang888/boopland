(()=>{
  'use strict';
  const K=window.SushiKitchen,A=window.SushiArt,I=window.BooplandI18n;
  const $=s=>document.querySelector(s), t=(key,values)=>I.t('sushi-scroll.'+key,values);
  const mat=$('#mat'),base=$('#base'),motion=$('#motion'),dialog=$('dialog'),tray=$('#tray');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    levels:['drafts'],
    merge(next,other,before){
      if(Array.isArray(other.cleared))next.cleared=[...new Set(next.cleared.concat(other.cleared.filter(n=>Number.isInteger(n)&&K.levels[n])))];
      if(!Array.isArray(other.album))return;
      const id=item=>K.slice(item.board,item.reverse);
      const owned=new Set(next.album.map(id));
      const old=Array.isArray(before.album)?before.album.filter(validSaved):[];
      const removed=new Set(old.map(id).filter(k=>!owned.has(k)));
      const known=new Set(old.map(id));
      const fresh=next.album.filter(item=>!known.has(id(item)));
      const latest=other.album.filter(validSaved).filter(item=>!removed.has(id(item))&&!fresh.some(v=>id(v)===id(item)));
      next.album=fresh.concat(latest).slice(0,48);
    }
  });
  const key='boopland:sushi-scroll:1', studio=K.studio.id;
  const recipes=[...K.levels,K.studio],orderId=studio+1;
  const onOrder=()=>current===orderId;
  function newOrder(design) {
    recipes[orderId]=K.order(Math.floor(Math.random()*4294967296),design);
    switchTo(orderId,true);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let loaded=false,volatile=false,busy=false,drag=null,anim=null,page='',selected=0;
  let info='',guide=null,errors=[],hover=null;
  let s,album=[],drafts={},cleared=new Set(),current=0;
  const free=()=>current===studio;
  const id=n=>String(n+1).padStart(2,'0');
  const fresh=level=>({level,phase:0,board:level.start,reverse:false,color:1,history:[]});
  function validSaved(v){
    return v && typeof v.board==='string' && /^[0-5]{12}$/.test(v.board) &&
      typeof v.reverse==='boolean' && v.board!==K.blank;
  }
  function outcome(state){
    const result=K.slice(state.board,state.reverse);
    if(state.level===K.studio) return {view:result,wrong:[],turn:0};
    return K.compare(result,state.level.target);
  }
  function restore(l,d) {
    const state=fresh(l);
    if(!d || !Number.isInteger(d.phase) || d.phase<0 || d.phase>4 ||
        !Array.isArray(d.history) || d.history.length>Math.min(150,l.limit)) return state;
    if(d.phase<2 && d.history.length) return state;
    if(l===K.studio && typeof d.origin==='string' && /^[0-5]{12}$/.test(d.origin) && d.phase>=2)
      state.origin=state.board=d.origin;
    for(const move of d.history) {
      if(!Array.isArray(move)||move.length!==2) return fresh(l);
      const [c,i]=move;
      if(!Number.isInteger(c)||c<1||c>l.tools.length||!Number.isInteger(i)||i<0||i>=l.rows*6) return fresh(l);
      const board=K.paint(l,state.board,c,i);
      if(board===state.board) return fresh(l);
      state.history.push(move);state.board=board;
    }
    if(l===K.studio && d.phase>2 && state.board===K.blank) return fresh(l);
    state.phase=d.phase;
    state.reverse=d.reverse===true;
    if(Number.isInteger(d.color)&&d.color>0&&d.color<=l.tools.length) state.color=d.color;
    return state;
  }
  function load(){
    try {
      const raw=(window.BooplandFeed?.storage ?? localProgress).getItem(key);
      if(!raw)return;
      let v;
      try{v=JSON.parse(raw)}catch{return}
      if(!v || typeof v!=='object') return;
      const order=v.drafts?.[orderId];
      if(Number.isInteger(order?.seed)&&order.seed>=0&&order.seed<=4294967295&&
         (order.design===undefined||validSaved({board:order.design,reverse:false})))
        recipes[orderId]=K.order(order.seed,order.design);
      if(Number.isInteger(v.current) && recipes[v.current]) current=v.current;
      if(Array.isArray(v.album)) album=v.album.filter(validSaved).slice(0,48).map(({board,reverse})=>({board,reverse}));
      if(Array.isArray(v.cleared)) cleared=new Set(v.cleared.filter(n=>Number.isInteger(n)&&K.levels[n]));
      for(const level of recipes) if(v.drafts?.[level.id]) drafts[level.id]=restore(level,v.drafts[level.id]);
    }catch{volatile=true}
  }
  function save(){
    drafts[current]=s;
    const snapshot={};
    for(const [i,{phase,history,color,reverse,origin,level}] of Object.entries(drafts))
      snapshot[i]={phase,history,color,reverse,origin,seed:level.seed,design:level.design};
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({current,cleared:[...cleared],album,drafts:snapshot}));volatile=false;}
    catch{volatile=true}
    $('#warn').hidden=!volatile;
  }
  function resetGuide(){info='';guide=null;errors=[];hover=null}
  function switchTo(n,restart=false){
    resetGuide();current=n;
    s=restart?fresh(recipes[n]):drafts[n]||fresh(recipes[n]);
    if(s.phase===4)Object.assign(s,outcome(s));
    closeDialog();update();
  }
  function changePhase(p) {
    resetGuide();s.phase=p;
    if(p===4) {
      Object.assign(s,outcome(s));
      if(!free()&&!onOrder()&&!s.wrong.length)cleared.add(current);
    }
    update();
  }
  function put(pos) {
    if(busy||s.phase!==2||pos<0||pos>=6*s.level.rows)return;
    resetGuide();
    if(s.history.length>=s.level.limit){info='limit';update();return}
    const board=K.paint(s.level,s.board,s.color,pos);
    if(board===s.board){info='same';update();return}
    if(s.history.length===150){
      const [c,i]=s.history.shift();
      s.origin=K.paint(s.level,s.origin||K.blank,c,i);
    }
    s.board=board;s.history.push([s.color,pos]);
    update();
    bounce($('#guide i'));
  }
  function undo(){
    if(busy || !s.phase)return;
    resetGuide();
    if(s.phase>2){edit();return}
    if(s.history.length) {
      s.history.pop();
      s.board=s.history.reduce((b,[c,i])=>K.paint(s.level,b,c,i),s.origin||s.level.start);
    }else if(!s.origin) s.phase--;
    update();
  }
  function edit(){
    resetGuide();
    if(s.phase===4&&!free()) {
      errors=s.wrong.map(i=>{
        const n=(i+s.turn)%6;
        return i-i%6+(s.reverse?5-n:n);
      });
      if(errors.length) {
        if(!K.compare(K.slice(s.board,!s.reverse),s.level.target).wrong.length) {
          errors=[];info='reverse';
        }else info='repair';
      }
    }
    s.phase=2;update();
  }
  function hint(){
    if(busy)return;
    if(free()){openDialog('album');return}
    if(s.phase!==2){openDialog('help');return}
    resetGuide();
    const plan=K.solve(s.level,s.board,s.reverse);
    if(!plan || plan.moves.length+s.history.length>s.level.limit)info='back';
    else if(plan.reverse!==s.reverse)info='reverse';
    else if(plan.moves.length===0)info='ready';
    else {
      const [c,pos]=plan.moves[0];
      guide={c,pos};s.color=c;info='place';
    }
    update();
  }
  function flip(){
    if(busy||s.phase!==2)return;
    resetGuide();s.reverse=!s.reverse;info='direction';update();
  }
  function isSaved(){
    return album.some(a=>K.slice(a.board,a.reverse)===s.view);
  }
  function storeRoll(){
    if(isSaved()){openDialog('album');return}
    if(album.length>=48){info='full';update();return}
    album.unshift({board:s.board,reverse:s.reverse});
    info='saved';update();
  }
  function action(){
    if(busy)return;
    if(s.phase<2) {changePhase(s.phase+1);bounce(base)}
    else if(s.phase===2) beginRoll(s.reverse,0);
    else if(s.phase===3) cut(0);
    else if(free())storeRoll();
    else if(s.wrong.length) edit();
    else if(onOrder())newOrder();
    else if(current===studio-1)openDialog('menu');
    else switchTo(current+1);
  }
  function tween(mode,from,duration,done){
    busy=true;
    anim={mode,t:from,from,duration:reduced.matches?0:duration*(1-from),done};
    redraw();raf=requestAnimationFrame(step);
  }
  let raf=0;
  function step(now){
    raf=0;
    if(!anim || dialog.open || document.hidden)return;
    const a=anim;
    a.start??=now;
    const f=a.duration?Math.min(1,(now-a.start)/a.duration):1;
    a.t=a.from+(1-a.from)*f*(2-f);
    A.animate(motion,base,a.mode,a.t,s);
    if(f>=1){busy=false;anim=null;a.done()}
    else raf=requestAnimationFrame(step);
  }
  function beginRoll(reverse,from) {
    if(s.board===K.blank){info='empty';update();return}
    resetGuide();s.reverse=reverse;save();
    tween('roll',from,480,()=>changePhase(3));
  }
  function cut(from){
    tween('cut',from,220,()=>{
      Object.assign(s,outcome(s));
      tween('reveal',0,520,()=>changePhase(4));
    });
  }
  function bounce(el){
    el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');
  }
  function node(tag,cls='',text=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
  }
  function btn(label,fn,cls='chip'){
    const b=node('button',cls,label);b.onclick=fn;return b;
  }
  function name(el,label){
    el.setAttribute('aria-label',label);el.title=label;
  }
  function sprite(el,n){
    el.style.backgroundPosition=(n%3)*50+'% '+Math.floor(n/3)*100+'%';
  }
  function num(pos){return s.reverse?6-pos%6:pos%6+1}
  function posName(pos){return t(pos<6?'inner':'outer')+' '+num(pos)}
  function preview(b) {
    return Array.from(b,(v,i)=>v==='0'?'':t(i<6?'inner':'outer')+' '+(i%6+1)+' '+t('c'+v)).filter(Boolean).join(', ');
  }
  function summary(){
    if(info==='place')return t('place',{food:t('c'+guide.c),pos:posName(guide.pos)});
    if(info==='direction')return t(s.reverse?'fromRight':'fromLeft');
    if(info==='repair' && s.history.length===s.level.limit)return t('limit');
    if(info)return t(info);
    if(s.phase===4){
      if(free())return t(isSaved()?'saved':'created');
      if(!s.wrong.length)return t(!onOrder()&&cleared.size===studio?'all':'win');
      if(K.compare(K.slice(s.board,!s.reverse),s.level.target).wrong.length===0)return t('reverse');
      return t('wrong',{n:s.wrong.length});
    }
    if(s.phase===3)return t('swipe');
    if(s.phase<2)return t(s.phase?'riceNote':'noriNote');
    if(s.history.length===s.level.limit)return t('rollNote');
    if(free())return t('create');
    if(current===0)return t(s.history.length>=3?'rollNote':'teach');
    if(current===3||current===11)return t('turn');
    if(current===6||current===7)return t('rings');
    if(current>=12)return t('over');
    if(s.level.tools[s.color-1])return t('group');
    return t('match');
  }
  function refreshTray(){
    tray.replaceChildren();
    if(s.phase===2) {
      s.level.tools.forEach((tool,i)=>{
        const b=btn('',()=>{
          if(busy)return;
          resetGuide();s.color=i+1;update();
          tray.children[i].focus({preventScroll:true});
        },'');
        const part=node('i','food');sprite(part,i);b.append(part);
        b.dataset.color=i+1;
        const group=node('div','group');
        for(let j=0;j<6;j++)group.append(node('i',K.shapes[tool].includes(j)?'on':''));
        if(!free()&&s.level.tools.some(Boolean))b.append(group);
        b.setAttribute('aria-pressed',s.color===i+1);
        name(b,t('c'+(i+1))+(tool?' · '+K.shapes[tool].map(j=>'+'+j).join(' '):''));
        tray.append(b);
      });
      return;
    }
    const line=node('div','caption');
    if(s.phase===4){
      line.append(document.createTextNode(free()?t('studio'):onOrder()?t('order'):t('done')+'  '+cleared.size+' / '+studio));
    }else if(s.phase===3){
      line.append(document.createTextNode(t('cutNote')));
    }else{
      const art=node('canvas');A.prep(art,s.phase);
      line.append(art,document.createTextNode(t(s.phase?'rice':'nori')));
    }
    tray.append(line);
  }
  function redraw(){
    if(!loaded)return;
    const guideCells=guide?K.footprint(s.level,guide.c,guide.pos):hover;
    base.hidden=false;
    A.base(base,{...s,guide:guideCells,errors});
    A.target($('#target'),free()?K.slice(s.board,s.reverse):s.level.target,s.level.rows,{numbers:true});
    const mode=anim?.mode || (s.phase===3?'cut':s.phase===4?'reveal':'');
    if(s.phase===2)sprite($('#guide i'),mode==='roll'||s.history.length===s.level.limit?3:2);
    base.hidden=!!mode;motion.hidden=!mode;
    if(mode) A.animate(motion,base,mode,anim?.t??(s.phase===3?0:1),s);
  }
  function update(){
    save();
    const p=s.phase,bad=p===4&&s.wrong.length;
    const chef=$('#guide i');sprite(chef,p===4?(bad?5:4):p===2&&s.history.length===s.level.limit?3:p);
    $('#recipe').textContent=t(free()?'live':'goal');
    name($('#target'),$('#recipe').textContent+' '+preview(free()?K.slice(s.board,s.reverse):s.level.target));
    $('#menu span').textContent=free()?t('studio'):onOrder()?t('order'):id(current)+' / 24';
    name($('#menu'),t('menu')+' · '+$('#menu span').textContent);
    $('#moves').replaceChildren(node('span','',t(free()?'album':'moves')),document.createTextNode(' '),
      node('b','',free()?album.length:s.history.length+' / '+s.level.limit));
    $('#hint span').textContent=t(free()?'album':p===2?'hint':'help');
    $('#hint use').setAttribute('href',free()?'#book':'#light');
    $('#message').textContent=summary();
    $('#message').classList.toggle('alert',!!bad || ['back','limit','same','full','empty'].includes(info));
    $('#undo').disabled=!p||p===2&&!!s.origin&&!s.history.length;
    $('#undo').hidden=p===4;
    $('#flip').hidden=p<2||p===3;
    $('#flip').classList.toggle('right',!s.reverse&&p===2);
    $('#flip span').textContent=t(p===4?(bad?'retry':'edit'):'turnBtn');
    $('#flip svg').toggleAttribute('hidden',p===4);
    name($('#flip'),p===4?$('#flip span').textContent:t(s.reverse?'fromRight':'fromLeft'));
    const act=p===0?'lay':p===1?'spread':p===2?'roll':p===3?'cut':
      free()?(isSaved()?'album':'save'):bad?'edit':current===studio-1?'menu':'next';
    $('#action').textContent=t(act);
    $('#gesture').hidden=p===2||p===4;
    name($('#gesture'),t(act));
    name(motion,p===4?preview(s.view):t('cut'));
    const cells=$('#cells');
    if(cells.childElementCount!==s.level.rows*6){
      cells.replaceChildren();
      for(let i=0;i<s.level.rows*6;i++){
        let b=btn('',e=>{if(e.detail===0)put(i)},'');
        b.dataset.pos=i;
        b.onpointerenter=e=>{
          if(e.pointerType==='mouse'&&!drag&&!busy&&!guide&&s.phase===2&&!errors.length&&s.history.length<s.level.limit&&s.level.tools[s.color-1]){
            hover=K.footprint(s.level,s.color,i);redraw();
          }
        };
        b.onpointerleave=()=>{if(hover){hover=null;redraw()}};
        cells.append(b);
      }
    }
    cells.hidden=p!==2;
    Array.from(cells.children).forEach((b,i)=>name(b,posName(i)+' · '+t('c'+(s.board[i]==='0'?6:s.board[i]))));
    refreshTray();redraw();
  }
  function cancelDrag(){
    if(!drag)return;
    drag=null;hover=null;redraw();
  }
  mat.onpointerdown=e=>{
    if(busy||drag||e.button!==0||!e.isPrimary||s.phase===4||!loaded)return;
    const rect=mat.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:rect.width,h:rect.height,p:s.phase,pos:Number(e.target.dataset.pos),mode:'',t:0};
    mat.setPointerCapture(e.pointerId);
    if(s.phase===2 && Number.isInteger(drag.pos) && !guide && s.history.length<s.level.limit){
      hover=K.footprint(s.level,s.color,drag.pos);redraw();
    }
  };
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.mode && Math.hypot(dx,dy)>10){
      if(hover){hover=null;redraw()}
      if(d.p===2&&Math.abs(dx)>Math.abs(dy)&&s.board!==K.blank)d.mode='roll';
      else if(d.p===3&&dy>Math.abs(dx))d.mode='cut';
      else d.mode='cancel';
    }
    if(d.mode==='roll'||d.mode==='cut'){
      d.reverse=dx<0;
      d.t=Math.min(.94,Math.max(0,d.mode==='roll'?Math.abs(dx)/(.66*d.w):dy/(.55*d.h)));
      motion.hidden=false;base.hidden=true;
      if(d.mode==='roll')sprite($('#guide i'),3);
      A.animate(motion,base,d.mode,d.t,{...s,reverse:d.reverse});
    }
  }
  mat.onpointermove=move;
  mat.onpointercancel=mat.onlostpointercapture=ev=>{if(drag?.id===ev.pointerId)cancelDrag()};
  mat.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    move(e);
    const d=drag;drag=null;hover=null;
    if(d.p!==s.phase||busy||dialog.open||d.mode==='cancel'||(d.mode&&d.t<.35)){redraw();return}
    if(d.mode==='roll')beginRoll(d.reverse,d.t);
    else if(d.mode==='cut')cut(d.t);
    else if(s.phase!==2)action();
    else if(Number.isInteger(d.pos))put(d.pos);
  };
  $('#gesture').onclick=e=>{if(e.detail===0)action()};
  // A touch following a drag may arrive without a compatibility click.
  // Complete simple control taps on release, cancelling the duplicate click.
  let held;
  const controls=$('main');
  controls.addEventListener('touchstart',e=>{
    const button=e.target.closest('a,button');
    if(mat.contains(e.target)){held=null;return}
    held=e.touches.length===1 && button && (!busy || button.closest('header')) ? {button,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
  },{passive:true});
  controls.addEventListener('touchcancel',()=>{held=null});
  controls.addEventListener('touchend',e=>{
    if(!e.cancelable || !held)return;
    e.preventDefault();
    const tap=held;held=null;
    const finger=e.changedTouches[0];
    if(!tap || (busy&&!tap.button.closest('header')) || e.touches.length || dialog.open || drag ||
       Math.hypot(finger.clientX-tap.x,finger.clientY-tap.y)>18)return;
    if(tap.button.contains(document.elementFromPoint(finger.clientX,finger.clientY)))tap.button.click();
  },{passive:false});
  $('#action').onclick=action;
  $('#flip').onclick=()=>{
    if(s.phase!==4)flip();
    else if(s.wrong.length)switchTo(current,true);
    else edit();
  };
  $('#undo').onclick=undo;
  $('#hint').onclick=hint;
  $('#menu').onclick=()=>openDialog('menu');
  $('#pause').onclick=()=>openDialog('pause');
  $('#help').onclick=()=>openDialog('help');
  $('#close').onclick=closeDialog;
  function closeDialog(){if(dialog.open)dialog.close()}
  dialog.addEventListener('close',()=>{
    if(anim && !raf){anim.start=null;anim.from=anim.t;raf=requestAnimationFrame(step)}
  });
  function openDialog(type){
    cancelDrag();
    if(anim&&type==='menu')type='pause';
    page=type;
    $('#heading').textContent=t(page)+(page==='menu'?'   '+cleared.size+'/24':'');
    const body=$('#page');body.replaceChildren();
    const chef=node('i','chef');sprite(chef,page==='help'?3:1);
    const resume=btn(t('resume'),closeDialog,'chip green');
    if(page==='pause'){
      body.append(chef,resume,btn(t('retry'),()=>openDialog('restart')),
        btn(t('menu'),()=>openDialog('menu')));
      if(anim)body.lastChild.remove();
    }else if(page==='help'){
      body.append(chef,...['rule1','rule2','rule3','rule4'].map(k=>node('p','',t(k))),resume);
    }else if(page==='restart'||page==='delete'){
      body.append(node('p','',t(page==='delete'?'remove':'reset')),
        btn(t(page==='delete'?'delete':'retry'),()=>{
          if(page==='delete'){album.splice(selected,1);update();openDialog('album')}
          else {anim=null;cancelAnimationFrame(raf);raf=0;busy=false;switchTo(current,true)}
        }),resume);
    }else if(page==='item'){
      const roll=album[selected],pic=node('canvas');pic.style.cssText='width:min(180px,28vh);margin:auto';
      body.append(pic,btn(t('challenge'),()=>newOrder(K.slice(roll.board,roll.reverse))),btn(t('remix'),()=>{
        drafts[studio]=Object.assign(fresh(K.studio),{origin:roll.board,board:roll.board,reverse:roll.reverse,phase:2});
        switchTo(studio);
      },'chip green'),btn(t('delete'),()=>openDialog('delete')),btn(t('album'),()=>openDialog('album')));
      requestAnimationFrame(()=>A.target(pic,K.slice(roll.board,roll.reverse),2));
    }else{
      const list=node('div');list.id='list';
      const tabs=node('div','tabs');
      tabs.append(btn(t('studio'),()=>switchTo(studio),'chip green'),
        btn(t(page==='menu'?'album':'menu'),()=>openDialog(page==='menu'?'album':'menu')));
      body.append(tabs);
      if(page==='menu'){
        const options=node('div','tabs');
        if(drafts[orderId])options.append(btn(t('resume')+' · '+t('order'),()=>switchTo(orderId)));
        options.append(btn(t('drawOrder'),()=>newOrder()));
        body.append(options);
      }
      body.append(list);
      const items=page==='menu'?K.levels:album;
      if(!items.length)body.append(node('p','',t('none')));
      items.forEach((v,i)=>{
        const lvl=page==='menu';
        const b=btn('',()=>{
          if(lvl)switchTo(i);
          else {selected=i;openDialog('item')}
        },lvl&&cleared.has(i)?'done':'');
        b.dataset.index=i;
        if(lvl)b.setAttribute('aria-current',i===current);
        name(b,(lvl?t('goal'):t('item'))+' '+id(i)+(lvl&&cleared.has(i)?' · '+t('win'):''));
        const pic=node('canvas');
        b.append(pic,node('span','',id(i)));list.append(b);
        requestAnimationFrame(()=>A.target(pic,lvl?v.target:K.slice(v.board,v.reverse),lvl?v.rows:2));
      });
    }
    if(!dialog.open)dialog.showModal();
    body.scrollTop=0;
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!dialog.open){e.preventDefault();openDialog('pause')}
    if(!dialog.open && !e.shiftKey && !e.altKey && (e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z'){e.preventDefault();undo()}
  });
  window.addEventListener('boopland:languagechange',()=>{
    if(!loaded)return;
    update();if(dialog.open)openDialog(page);
  });
  document.addEventListener('visibilitychange',()=>{
    if(!loaded)return;
    if(document.hidden){cancelDrag();save();if(!dialog.open)openDialog('pause')}
    else if(anim&&!dialog.open&&!raf)raf=requestAnimationFrame(step);
  });
  window.addEventListener('pagehide',()=>{if(loaded)save()});
  new ResizeObserver(()=>{cancelDrag();redraw()}).observe(mat);
  load();
  $('main').inert=true;
  const ready=A.ready.then(()=>{
    loaded=true;$('main').inert=false;switchTo(window.BooplandFeed?.pick(studio) ?? current);
  });
  window.BooplandLoader?.waitFor(ready);
})();
