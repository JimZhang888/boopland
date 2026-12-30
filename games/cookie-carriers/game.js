(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({scores:{best:'min'}, levels:['trails']});
  const E=CookieEngine,A=CookieArt,B=CookieBoard,{maps,build,surprise}=CookieBook;
  const $=id=>document.getElementById(id), $$=q=>Array.from(document.querySelectorAll(q));
  const t=(key,args)=>BooplandI18n.t(key,args), ant=j=>t(j?'green':'red');
  const board=$('board'), stage=$('stage'), sheet=$('sheet'), content=$('content'), foot=$('footer');
  const turns=$$('[data-turn]'),pivots=$$('[data-ant]'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const iconPaths={
    back:'M21 12H3M10 4L2 12L10 20', next:'M8 4L16 12L8 20', close:'M5 5L19 19M19 5L5 19',
    grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
    help:'M21.5 12A9.5 9.5 0 1 1 2.5 12A9.5 9.5 0 1 1 21.5 12 M9 9C9 4 18 6 14 11L12 13V14M12 17v.5',
    sound:'M3 9V15H7L13 20V4L7 9ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
    mute:'M3 9V15H7L13 20V4L7 9ZM16 9L22 15M22 9L16 15',
    pause:'M8 5V19M16 5V19',undo:'M9 5L3 11L9 17M4 11H14Q21 11 20 19',
    redo:'M4 10A8.2 8.2 0 1 1 5 17M3 4L3.5 11L10 10',
    bulb:'M9 17C9 14 5 13 5 9A7 7 0 1 1 19 9C19 13 15 14 15 17ZM10 20H14M11 22H13M10 9L12 11L14 9M12 11V16',
    left:'M5 12C6 2 20 2 20 12Q20 19 12 20M4 5L4.5 13L12 10',
    right:'M19 12C18 2 4 2 4 12Q4 19 12 20M20 5L19.5 13L12 10',
  };
  function icon(k){
    const i=document.createElement('i'),ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');
    path.setAttribute('stroke-width',k==='pause'?3.6:k==='left'||k==='right'?2.25:1.85);
    path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
    path.setAttribute('d',iconPaths[k]);svg.append(path);i.append(svg);return i
  }
  $$('i[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)));
  function sprite(canvas,key,size){
    const ctx=canvas.getContext('2d');
    A.draw(ctx,key,canvas.width/2,canvas.height/2,canvas.width/size);
  }
  sprite(document.querySelector('.sweet'),'bear',37);
  pivots.forEach((el,j)=>sprite(el.firstElementChild,'ant'+j,94));
  sprite($('harvest').firstElementChild,'berry',72);
  document.documentElement.style.setProperty('--paper','url('+A.paper()+')');
  const saveKey='boopland:cookie-carriers:1',feed=window.BooplandFeed;
  let storage, data={};
  try{
    storage=feed?.storage??localProgress;
    const raw=JSON.parse(storage.getItem(saveKey));
    if(raw&&typeof raw==='object')data=raw;
  }catch{}
  const validId=k=>Number.isInteger(k)&&k>=0&&k<maps.length;
  const best=maps.map((_,i)=>Number.isSafeInteger(data.best?.[i])&&data.best[i]>0?data.best[i]:0);
  const trails=maps.map((_,i)=>typeof data.trails?.[i]==='string'?data.trails[i]:'');
  const pars=maps.map(()=>0);
  const minimum=i=>pars[i]||(pars[i]=E.solve(build(maps[i])).length);
  function validExtra(m){
    if(!Array.isArray(m)||m.length<4||m.length>6||![0,1].includes(m[0]))return false;
    if(m.slice(1).some(row=>typeof row!=='string'||row.length!==m[1].length||!/^[RG.#*oU~^>v<]{4,6}$/.test(row)))return false;
    const l=build(m),[a,b]=l.start.ends;
    if(a<0||b<0||l.home.length!==2||l.fruit.length>4||l.frost.length>3||
       Math.abs(a%l.w-b%l.w)+Math.abs(Math.floor(a/l.w)-Math.floor(b/l.w))!==1)return false;
    return !!E.solve(l)?.length
  }
  let bonus=validExtra(data.bonus)?data.bonus:null;
  let bonusPath=bonus&&typeof data.bonusPath==='string'?data.bonusPath:'';
  let id=feed?.pick(maps.length)??(validId(data.id)||data.id===-1&&bonus?data.id:0);
  let sound=data.sound!==false, audio=null;
  let level,state,stack,path,par,anim=null,raf=0,modal='',page=0,selected=-1,look=null,advice=null,warning='',press=null;
  let toSafety=0;
  function plan(){
    path=E.solve(level,state);
    toSafety=0;
    if(path)return;
    // Once a position is unsolvable, none of its successors can be solvable.
    // Find the last safe one even after many loops in the dead end.
    let safe=0,stuck=stack.length;
    while(stuck-safe>1){
      const mid=Math.floor((safe+stuck)/2);
      if(E.solve(level,stack[mid].from))safe=mid;
      else stuck=mid;
    }
    toSafety=stack.length-safe;
  }
  const won=()=>E.won(level,state);
  let lastWrite='',temporary=false;
  function save(setting){
    const sequence=stack.map(v=>v.k).join('');
    if(id===-1)bonusPath=sequence;else trails[id]=sequence;
    if(!storage)return;
    try {
      const serialized=JSON.stringify({id,best,trails,bonus,bonusPath,sound});
      if(lastWrite!==serialized)storage.setItem(saveKey,serialized,setting);
      lastWrite=serialized;
      temporary=false;
    }
    catch{temporary=true}
  }
  // A brief wood tap, driven by the action. No background loop.
  function tick(kind){
    if(!sound||document.hidden)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const o=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
      const hz=({hit:128,pick:960,win:650,click:365,turn:298,undo:220})[kind];
      o.type=kind==='hit'?'triangle':'sine';
      o.frequency.setValueAtTime(hz,now);
      o.frequency.exponentialRampToValueAtTime(hz*(kind==='pick'||kind==='win'?1.75:.55),now+.087);
      gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.065,now+.006);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.135);
      o.connect(gain);gain.connect(audio.destination);o.start();o.stop(now+.14);
    }catch{}
  }
  function resetFocus(){
    selected=-1;look=null;advice=null;warning='';press=null;
  }
  function load(next,retry=false){
    closeModal();cancelAnimationFrame(raf);anim=null;resetFocus();
    id=next;level=build(id<0?bonus:maps[id]);
    par=id<0?E.solve(level).length:minimum(id);
    state=level.start;stack=[];
    const saved=retry?'':id<0?bonusPath:trails[id];
    // Replaying verified turns also restores icing, gate direction and undo.
    for(const char of saved){
      if(!/^[0-3]$/.test(char)||won())break;
      const k=+char,m=E.turn(level,state,k);
      if(!m.state)break;
      stack.push({from:state,k});state=m.state;
    }
    plan();save();update();resize();
    if(won())openModal('won')
  }
  function draw(){
    if(!level)return;
    const intro=id===0&&!stack.length&&!warning&&selected<0&&!anim&&!advice;
    let preview=look;
    if(!preview&&!anim&&(intro||advice?.k!=null))preview=E.turn(level,state,advice?.k??path[0]);
    B.render(board,level,state,{preview,anim,selected,won:won()})
  }
  function resize(){
    const scale=Math.min(stage.clientWidth/(level.w*100+30),stage.clientHeight/(level.h*100+30));
    board.style.width=(level.w*100+30)*scale+'px';
    board.style.height=(level.h*100+30)*scale+'px';
    draw()
  }
  function message(){
    const fruits=state.picked!==level.all, error=look?.error||warning;
    const chips=[fruits?'getAll':'goal'];
    if(level.alternate)chips.push('relay');
    if(level.tiles.includes('!'))chips.push('chapter7');
    if(level.frost.length)chips.push('ice');
    if(level.slides.length)chips.push('butter');
    if(level.tiles.includes('U'))chips.push('gate');
    $('chips').replaceChildren(...chips.map(k=>{const el=document.createElement('span');el.textContent=t(k);return el}));
    const text=$('tip');
    text.className=error||!path?'bad':'';
    if(error)text.textContent=t(error);
    else if(won())text.textContent=t('won');
    else if(!path)text.textContent=t('trapped',{n:toSafety});
    else if(advice)text.textContent=t('left',{n:path.length})+' · '+t(advice.key,advice);
    else if(selected>=0){
      text.textContent=t([0,1].some(a=>E.turn(level,state,a+selected*2).state)?'choose':'none')
    }
    else if(state.back!==-1)text.textContent=t('reverse');
    else if(E.delivered(level,state))text.textContent=t('missing');
    else if(level.fruit.some(i=>level.tiles[i]==='!'&&E.fruitAt(level,state,i)))text.textContent=t('hedge');
    else if(state.last>=0)text.textContent=t('pivot',{ant:ant(1-state.last)});
    else if(id===0&&!stack.length)text.textContent=t('first');
    else if(id===1&&!stack.length)text.textContent=t('lesson');
    else if(level.alternate&&!stack.length)text.textContent=t('altRule');
    else if(level.tiles.includes('U')&&level.fruit.some(i=>level.tiles[i]==='U'&&E.fruitAt(level,state,i)))text.textContent=t('gateRule');
    else if(level.slides.length&&!stack.length)text.textContent=t('slideRule');
    else if(level.frost.length&&!state.holes)text.textContent=t('icingRule');
    else if(fruits)text.textContent=t('fruit');
    else text.textContent=t('basic');
  }
  function label(el,str){el.title=str;el.setAttribute('aria-label',str)}
  function update(){
    $('number').textContent=id<0?'✧':String(id+1).padStart(2,'0');
    $('chapter').textContent=t(id<0?'extra':'chapter'+(id>>3));
    $('book').setAttribute('aria-label',t('book')+' · '+(id<0?t('extra'):t('stage',{n:id+1})));
    $('steps').textContent=stack.length;$('par').textContent=par;
    $('harvest').hidden=!level.fruit.length;
    $('berries').textContent=level.fruit.filter(i=>!E.fruitAt(level,state,i)).length+'/'+level.fruit.length;
    $('sound').replaceChildren(icon(sound?'sound':'mute'));label($('sound'),t(sound?'mute':'unmute'));
    $('undo').disabled=!stack.length;
    const action=won()?(id<0?'more':id<maps.length-1?'next':'book'):'hint';
    $('hint').querySelector('span').textContent=t(action);label($('hint'),t(action));
    $('hint').firstElementChild.replaceWith(icon(won()?'next':'bulb'));
    $('undo').classList.toggle('rescue',!path);
    turns.forEach((el,k)=>{
      label(el,ant(k>>1)+' · '+t(k%2?'cw':'ccw')+' ('+'QWOP'[k]+')');
      el.classList.toggle('active',(look?.k??advice?.k)===k||(!look&&id===0&&!stack.length&&!warning&&!advice&&selected===-1&&path[0]===k));
      el.disabled=won()||state.last===(k>>1)||state.back!==-1&&k!==state.back;
    });
    pivots.forEach((el,j)=>{
      label(el,ant(j));el.setAttribute('aria-pressed',selected===j);
      el.parentNode.classList.toggle('selected',selected===j);
      el.disabled=won()||state.last===j||state.back!==-1&&(state.back>>1)!==j;
      el.parentNode.classList.toggle('off',el.disabled);
    });
    message();draw()
  }
  function settle(){
    if(!anim)return;
    cancelAnimationFrame(raf);anim=null;draw();
    if(won()&&!modal)openModal('won');
  }
  function animate(move,from,reverse=false){
    const travel=move.error?235:move.slide?455:260;
    const duration=travel+(won()?245:0);
    anim={from,move,p:0,reverse,celebrate:0};
    let start=performance.now();
    function frame(now){
      if(!anim)return;
      const elapsed=Math.max(0,now-start);
      anim.p=Math.min(1,elapsed/travel);
      anim.celebrate=Math.max(0,(elapsed-travel)/245);
      if(elapsed>=duration)settle();
      else {draw();raf=requestAnimationFrame(frame)}
    }
    if(reduce.matches||document.hidden)settle();else raf=requestAnimationFrame(frame)
  }
  function play(k){
    if(modal||won())return;
    settle();resetFocus();
    const move=E.turn(level,state,k),from=state;
    if(!move.state){
      tick('hit');look=move;warning=move.error;
    }else{
      stack.push({from,k});state=move.state;plan();
      if(won()&&id>=0)best[id]=Math.min(best[id]||Infinity,stack.length);
      save();tick(won()?'win':state.picked!==from.picked?'pick':'turn');
    }
    animate(move,from);update()
  }
  function undo(){
    if(!stack.length||modal)return;
    settle();if(modal)return;
    const {from,k}=stack.pop();resetFocus();state=from;plan();
    save();tick('undo');animate(E.turn(level,from,k),from,true);update()
  }
  function hint(){
    settle();if(modal)return;
    if(won()){
      if(id<0)shuffle();
      else if(id===maps.length-1)openModal('book');
      else load(id+1,finished(id+1));
      return
    }
    resetFocus();advice=E.hint(level,state,path);tick('click');update()
  }
  function select(j){
    if(won()||modal)return;
    settle();const prev=selected;resetFocus();
    if(state.last===j||state.back!==-1&&(state.back>>1)!==j)warning=state.last===j?'switchAnt':'reverse';
    else selected=prev===j?-1:j;
    tick('click');update()
  }
  function preview(k){
    if(anim||won()||modal)return;
    warning='';look=k===-1?null:E.turn(level,state,k);update()
  }
  turns.forEach((el,k)=>{
    el.onpointerenter=e=>{if(e.pointerType==='mouse'&&!el.disabled&&!press)preview(k)};
    el.onpointerleave=()=>{if(!press&&look?.k===k&&!warning)preview(-1)};
    el.onpointerdown=e=>{
      if(el.disabled||e.button!==0||!e.isPrimary)return;
      settle();press={el,pointer:e.pointerId};el.setPointerCapture(e.pointerId);preview(k)
    };
    el.onpointerup=e=>{
      if(press?.pointer!==e.pointerId||press.el!==el)return;
      press=null;
      if(el.contains(document.elementFromPoint(e.clientX,e.clientY)))play(k);
      else preview(-1)
    };
    el.onpointercancel=()=>{press=null;preview(-1)};
    el.onclick=e=>{if(e.detail===0)play(k)};
  });
  pivots.forEach((el,j)=>el.onclick=()=>select(j));
  function actionAt(cell){
    if(cell<0)return -1;
    return [0,1,2,3].find(k=>(selected<0||k>>1===selected)&&E.turn(level,state,k).landing===cell)??-1
  }
  board.onpointermove=e=>{
    if(e.pointerType!=='mouse'||press||anim||advice||warning)return;
    const k=actionAt(B.cell(board,level,e));
    if(k!==(look?.k??-1))preview(k)
  };
  board.onpointerleave=()=>{if(!warning&&look)preview(-1)};
  board.onclick=e=>{
    if(won()){settle();openModal('won');return}
    if(modal)return;
    const cell=B.cell(board,level,e),j=state.ends.indexOf(cell),k=actionAt(cell);
    if(j>=0)select(j);
    else if(k>=0)play(k);
    else {resetFocus();update()}
  };
  function again(){tick('click');load(id,true)}
  function shuffle(){
    bonus=surprise(level.tiles);bonusPath='';load(-1,true)
  }
  $('undo').onclick=undo;$('restart').onclick=again;$('hint').onclick=hint;
  $('sound').onclick=()=>{sound=!sound;tick('click');save('sound');update()};
  $('book').onclick=()=>openModal('book');
  $('help').onclick=()=>openModal('help');
  $('pause').onclick=()=>openModal('pause');

  function node(parent,tag,value,cls=''){
    const el=document.createElement(tag);el.className=cls;
    if(value!==undefined)el.textContent=value;
    parent.append(el);return el
  }
  function button(parent,key,fn,cls=''){
    const el=node(parent,'button',t(key),cls);
    el.onclick=()=>{tick('click');fn()};return el
  }
  function note(text,cls){node(content,'p',text,cls)}
  const saveNote=()=>feed?.saveNote??t(storage&&!temporary?'save':'memory');
  const record=()=>t('record',{n:best.filter(Boolean).length,p:best.filter((n,i)=>n&&minimum(i)===n).length});
  function illustration(happy){
    const canvas=node(content,'canvas',undefined,'picture');
    canvas.width=520;canvas.height=238;
    const ctx=canvas.getContext('2d');ctx.scale(2.35,2.35);
    A.pair(ctx,[61,53],[161,53],happy?1:0);
  }
  function guide(){
    illustration(false);
    const items=[['mat','rule'],['bear','preview'],['rock','clear'],['ant0','altRule'],['berry','fruit'],
      ['frost','icingRule'],['butter1','slideRule'],['gate','gateRule']];
    for(const [key,rule] of items){
      const line=node(content,'div',undefined,'instruction'),canvas=node(line,'canvas');
      canvas.width=canvas.height=126;
      sprite(canvas,key,key==='berry'?76:key==='bear'?42:100);
      node(line,'span',t(rule))
    }
    note(t('hedge'),'fine');
    note(t('keys'),'fine');button(foot,'resume',closeModal,'primary')
  }
  function browse(){
    const pager=node(content,'div',undefined,'pager');
    function arrow(offset){
      const el=button(pager,offset<0?'prevPage':'nextPage',()=>{page=(page+offset+maps.length/8)%(maps.length/8);fillModal()});
      label(el,el.textContent);el.replaceChildren(icon(offset<0?'back':'next'))
    }
    arrow(-1);node(pager,'h3',t('page',{n:page+1})+' · '+t('chapter'+page));arrow(1);
    const grid=node(content,'div',undefined,'levels');
    for(let i=page*8;i<(page+1)*8;i++){
      const el=node(grid,'button',undefined,i===id?'current':'');
      const shortest=minimum(i);
      node(el,'b',String(i+1).padStart(2,'0'));
      node(el,'small',t('par')+' '+shortest);
      label(el,t('stage',{n:i+1})+' · '+t('par')+' '+shortest+(best[i]?' · '+t('best')+' '+best[i]:''));
      if(best[i]===shortest){
        const stamp=node(el,'canvas',undefined,'stamp');stamp.width=stamp.height=84;sprite(stamp,'bear',38)
      }else if(best[i])node(el,'span','✓','stamp');
      el.onclick=()=>{tick('click');load(i,!!best[i]&&trails[i].length>0&&finished(i))}
    }
    note(record(),'fine');note(saveNote(),'fine');
    if(bonus&&id!==-1&&!finished(-1))button(foot,'resumeExtra',()=>load(-1));
    button(foot,'extra',shuffle,'primary');
  }
  function finished(i){
    const l=build(i<0?bonus:maps[i]);
    let s=l.start;
    for(const k of i<0?bonusPath:trails[i]){
      if(!/^[0-3]$/.test(k))return false;
      s=E.turn(l,s,+k).state;if(!s)return false;
    }
    return E.won(l,s)
  }
  function results(){
    illustration(true);
    note(stack.length===par?t('perfect'):t('improve',{n:stack.length-par}),'record');
    note([t('moves')+' '+stack.length,t('par')+' '+par,id<0?'':t('best')+' '+best[id]].filter(Boolean).join('  ·  '));
    if(id>=0)note(record(),'fine');
    button(foot,'retry',again);
    button(foot,'book',()=>openModal('book'));
    if(id<0)button(foot,'more',shuffle,'primary');
    else if(id<maps.length-1)button(foot,'next',()=>load(id+1,finished(id+1)),'primary');
    else button(foot,'extra',shuffle,'primary')
  }
  function fillModal(){
    content.replaceChildren();foot.replaceChildren();content.scrollTop=0;$('heading').textContent=t(modal);
    if(modal==='help')guide();
    if(modal==='book')browse();
    if(modal==='won')results();
    if(modal==='pause'){
      illustration(false);node(content,'h3',id<0?t('extra'):t('stage',{n:id+1}));
      note(t('moves')+' '+stack.length+' · '+t('par')+' '+par);
      note(saveNote(),'fine');button(foot,'retry',again);button(foot,'book',()=>openModal('book'));button(foot,'resume',closeModal,'primary')
    }
  }
  function openModal(which){
    if(anim){cancelAnimationFrame(raf);anim=null}
    if(which==='book')page=id<0?0:id>>3;
    modal=which;press=null;look=null;draw();fillModal();
    if(!sheet.open)sheet.showModal();
    if(which!=='book')content.scrollTop=0;
    const focus=which==='book'?(content.querySelector('.current')||$('close')):foot.querySelector('.primary');
    focus?.focus({preventScroll:true});
    if(which==='book')focus?.scrollIntoView({block:'nearest'});
  }
  function closeModal(){modal='';if(sheet.open)sheet.close();if(level)update()}
  $('close').onclick=closeModal;
  sheet.oncancel=e=>{e.preventDefault();closeModal()};
  sheet.onclick=e=>{if(e.target===sheet)closeModal()};
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(modal||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=['KeyQ','KeyW','KeyO','KeyP'].indexOf(e.code);
    if(k>=0)play(k);
    if(e.code==='KeyZ')undo();
    if(e.code==='KeyH')hint();
    if(e.code==='KeyR')again();
    if(e.code==='Escape'){e.preventDefault();openModal(won()?'won':'pause')}
  });
  window.addEventListener('boopland:languagechange',()=>{update();if(modal)fillModal();resize()});
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      settle();save();press=null;look=null;
      if(audio?.state==='running')audio.suspend().catch(()=>{});
      if(!modal&&stack.length&&!won())openModal('pause');
    }else resize()
  });
  load(id);
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize',resize);
})();
