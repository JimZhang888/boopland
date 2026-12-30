(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const P=PawRooms, rooms=P.rooms, $=id=>document.getElementById(id);
  const t=(key,args)=>BooplandI18n.t('catStealth.'+key,args);
  const key='boopland-cat-rooms-v2', grid=$('grid'), sheet=$('sheet');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let raw,canSave=true;
  try { raw=JSON.parse(pageStorage().getItem(key)); }
  catch { /* A truncated room book must not hide a valid classic save. */ }
  const {save,pack}=P.notebook(raw);
  if(!raw)try {
    save.classic=CatStealth.cleanSave(JSON.parse(pageStorage().getItem('boopland-cat-stealth-v1'))).unlocked>0;
  } catch { /* Classic progress is independent. */ }
  if (window.BooplandFeed) save.index = save.unlocked = window.BooplandFeed.pick(rooms.length);
  let index=save.index, level=rooms[index], path=save.path, frames=P.replay(level,path);
  let stalk=null, didDrag=false;
  let aim=false, showRoutes=true, hint='', notice='', frame=0, kind='', recording=null, timer=0;
  const active=()=>recording?recording.frames[recording.pos]:frames.at(-1);
  const closed=()=>$('rooms').hidden||sheet.open;
  const set=(id,str)=>{if($(id).textContent!==String(str))$(id).textContent=str};
  const chapter=i=>t('set'+(1+(i>>2)));
  const name=i=>chapter(i)+' · '+(i%4+1);
  const starCount=i=>P.stars(rooms[i],P.replay(rooms[i],save.best[i]).at(-1));
  const total=()=>save.best.reduce((sum,_,i)=>sum+starCount(i),0);
  const tips=['goal','boxRule','paperRule','safeRule','paperRule','boxRule','safeRule','paperRule','gateRule','gateRule','paperRule','boxRule',
    'holeRule','holeRule','gateRule','paperRule','jumpRule','jumpRule','gateRule','holeRule','jumpRule','gateRule','jumpRule','paperRule'];
  function persist(){
    save.index=index;
    save.path=frames.at(-1).status==='playing'?path:path.slice(0,-1);
    if(frames.at(-1).status==='won'){
      const stars=P.stars(level,frames.at(-1)),best=starCount(index);
      if(stars>best||stars===best&&path.length<save.best[index].length)save.best[index]=path;
      save.unlocked=Math.max(save.unlocked,Math.min(index+1,rooms.length-1));
      save.index=Math.min(index+1,rooms.length-1);save.path='';
    }
    try {pageStorage().setItem(key,JSON.stringify(pack()));canSave=true}catch{canSave=false}
  }
  function draw(t=1,from=null,action='') {
    if(!grid.width||$('rooms').hidden)return;
    const looking=stalk?.a&&stalk.start===active()&&!closed()&&!aim;
    PawSketch.paint(grid,level,looking&&stalk.window?stalk.window.before:active(),
      {index,aim,showRoutes,from,action,t,hint:looking?'':hint,replay:recording,stalk:looking?stalk:null});
  }
  function animate(from,action) {
    cancelAnimationFrame(frame);
    if(reduced.matches){draw();return}
    const start=performance.now(),length='012'.includes(action)?340:210;
    const tick=now=>{
      const t=Math.max(0,Math.min(1,(now-start)/length));
      draw(t,from,action);
      if(t<1)frame=requestAnimationFrame(tick);
    };
    tick(start);
  }
  function resize(){
    if($('rooms').hidden)return;
    const box=grid.parentElement;
    const width=Math.floor(Math.min(box.clientWidth,box.clientHeight*4/3));
    if(width<=0)return;
    grid.style.width=width+'px';grid.style.height=width*.75+'px';
    grid.width=Math.round(width*Math.min(2,devicePixelRatio));grid.height=Math.round(grid.width*.75);draw();
  }
  function button(label,click,cls=''){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;
    b.addEventListener('click',click);return b;
  }
  function roomButton(i) {
    const n=starCount(i), b=button(String(i+1).padStart(2,'0'),()=>load(i));
    b.disabled=i>save.unlocked;
    const stars=document.createElement('small');
    stars.textContent=b.disabled?'—':'★'.repeat(n)+'☆'.repeat(3-n);
    b.append(stars);b.classList.toggle('here',i===index);
    b.setAttribute('aria-label',name(i)+' · '+(b.disabled?t('locked'):stars.textContent));
    return b;
  }
  function journal(){
    set('total','★ '+total()+'/72');
    $('strip').replaceChildren(...Array.from({length:4},(_,i)=>roomButton((index>>2)*4+i)));
  }
  const arrows={U:'↑',D:'↓',L:'←',R:'→'};
  function describe(a) {
    return arrows[a]|| (a==='.'?t('wait'):t('noise')+' '+(+a+1));
  }
  function update() {
    const s=active(),fish=level.fish.filter((_,i)=>s.mask&(1<<i)).length;
    set('room-id',String(index+1).padStart(2,'0')+' / 24');
    set('room-name',name(index));
    set('fish',fish+' / '+level.fish.length);set('yarn',s.yarn?'1 / 1':'0 / 1');
    $('wool').classList.toggle('got',s.yarn);$('key').hidden=!s.key;
    $('wool').title=t('wool');$('fish').setAttribute('aria-label',t('loot')+' '+$('fish').textContent);
    $('yarn').setAttribute('aria-label',t('wool')+' '+$('yarn').textContent);
    set('turn',s.turn+' / '+level.par);set('balls',s.left);
    $('toss').disabled=!s.left||level.routes.length===1&&s.focus===0;
    $('toss').setAttribute('aria-pressed',String(aim));set('toss-label',t(aim?'cancelAim':'noise'));
    $('undo').disabled=!path.length&&!aim;
    $('track').setAttribute('aria-pressed',String(showRoutes));
    set('tip',t(index===0?'safeRule':'howStars'));
    const msg=notice|| (aim?'chooseDog':level.tiles[s.at]==='B'?'inBox':fish===level.fish.length?'return':index===0&&s.turn?'safeRule':tips[index]);
    let cue=t(msg);
    if(!notice&&!aim&&!hint&&index===0&&s.turn&&s.turn<5)cue=t('stalk');
    if(hint)cue=t('nextStep',{action:describe(hint)});
    if(recording){
      cue=t('replay')+' · '+recording.pos+'/'+recording.path.length+(recording.pos?'   '+describe(recording.path[recording.pos-1]):'');
      $('seek').value=recording.pos;$('prev').disabled=!recording.pos;$('forward').disabled=recording.pos===recording.path.length;
      set('playback',timer?'Ⅱ':'▷');
    }
    set('cue',cue);
    $('results').hidden=!!recording||s.status==='playing';
    set('results',t(s.status==='won'&&index<23?'next':'replay'));
    $('cue').parentElement.classList.toggle('warning',['blocked','oneStep','needKey','noGap','stuck','badAim'].includes(notice));
    $('rooms').classList.toggle('review',!!recording);
    $('catalog').hidden=!!recording;
    $('fork').hidden=!recording;
    $('fork').disabled=s.status!=='playing';
    document.querySelector('.record').hidden=!recording;
  }
  function resetUI(){aim=false;hint='';notice='';cancelAnimationFrame(frame)}
  function close(){sheet.close();kind='';update();draw();grid.focus({preventScroll:true})}
  function load(n){
    if(n>save.unlocked||n<0)return;
    stopRecord();recording=null;resetUI();index=n;level=rooms[n];path='';frames=[P.initial(level)];
    persist();journal();close();resize();
  }
  function undo(){
    if(aim){resetUI();update();draw();return}
    if(!path.length)return;
    resetUI();path=path.slice(0,-1);frames.pop();persist();close();
  }
  function act(a){
    if(closed()||recording)return;
    const s=active();
    if(s.status!=='playing'){open(s.status);return}
    if(path.length>=P.maxSteps){resetUI();notice='full';update();draw();return}
    const next=P.move(level,s,a);
    if(!next){
      notice='012'.includes(a)?'badAim':level.tiles[s.at+P.delta[a]]==='G'?'needKey':'blocked';
      hint='';update();draw();return;
    }
    resetUI();path+=a;frames.push(next);
    if(s.mask!==next.mask){notice='fish';ClassicCat.beep('fish')}
    if(!s.yarn&&next.yarn)notice='gotYarn';
    if(!s.key&&next.key)notice='gotKey';
    if(next.mask===(1<<level.fish.length)-1&&s.mask!==next.mask)notice='return';
    if(level.tiles[next.at]==='B'&&level.tiles[s.at]!=='B')ClassicCat.beep('hidden');
    if('012'.includes(a)){notice='busy';ClassicCat.beep('thrown')}
    if(next.status!=='playing'){
      ClassicCat.beep(next.status);notice=next.status;
    }
    persist();update();animate(s,a);
    if(next.status!=='playing'){journal();open(next.status)}
  }
  function advice(){
    resetUI();
    if(active().status!=='playing'){open(active().status);return}
    if(path.length>=P.maxSteps){notice='full';update();draw();return}
    const best=P.solve(level,active())||P.solve(level,active(),false);
    if(best)hint=best[0];else notice='stuck';
    update();draw();
  }
  function toggleAim(){
    if($('toss').disabled)return;
    aim=!aim;notice='';if(!aim||!'012'.includes(hint))hint='';
    update();draw();
  }
  function stopRecord(){clearInterval(timer);timer=0}
  function watch(route){
    stopRecord();resetUI();recording={path:route,frames:P.replay(level,route),pos:0};
    $('seek').max=route.length;close();resize();
  }
  function seek(pos,auto=false){
    if(!recording)return;
    const old=active(),prev=recording.pos;
    recording.pos=Math.max(0,Math.min(recording.path.length,pos));
    if(!auto||recording.pos===recording.path.length)stopRecord();
    update();cancelAnimationFrame(frame);
    if(recording.pos===prev+1)animate(old,recording.path[prev]);else draw();
  }
  $('fork').onclick=()=>{
    if(!recording||active().status!=='playing')return;
    stopRecord();
    path=recording.path.slice(0,recording.pos);
    frames=recording.frames.slice(0,recording.pos+1);
    recording=null;resetUI();persist();close();
  };
  function leave(){
    stopRecord();recording=null;update();draw();
    if(active().status!=='playing')open(active().status);
  }
  function open(type) {
    stopRecord();kind=type;aim=false;hint='';update();
    if(type!=='won'&&type!=='caught'){cancelAnimationFrame(frame);draw()}
    const page=$('pages'),options=$('options'),s=active();
    sheet.dataset.kind=type;page.replaceChildren();options.replaceChildren();
    set('sheet-title',type==='levels'?t('levels')+' · ★ '+total()+'/72':t(type));
    const para=(str,cls='')=>{const p=document.createElement('p');p.className=cls;p.textContent=str;page.append(p)};
    const option=(key,fn,main=false)=>{options.append(button(t(key),fn,main?'primary':''))};
    if(type==='levels'){
      const list=document.createElement('div');list.className='album';
      for(let i=0;i<rooms.length;i+=4){
        const label=document.createElement('b');label.textContent=chapter(i);list.append(label);
        for(let j=0;j<4;j++)list.append(roomButton(i+j));
      }
      page.append(list);
      option('classic',classic);option('resume',back,true);
    }else if(type==='help'){
      para(t('goal'),'lead');
      for(const key of ['safeRule','stalk','boxRule','paperRule','gateRule','holeRule','jumpRule','howStars','shortcuts'])para(t(key));
      option('close',back,true);
    }else if(type==='paused'){
      para(name(index)+' · '+t('steps')+' '+s.turn+'/'+level.par,'lead');
      para(t(tips[index]));
      if(!canSave)para(t('noSave'));
      const menu=document.createElement('div');menu.className='menu';
      if(!recording){
        menu.append(button(t('levels'),()=>open('levels')),button(t('restart'),()=>load(index)));
        if(path)menu.append(button(t('replay'),()=>watch(path)));
        if(save.best[index])menu.append(button(t('best')+' · '+save.best[index].length,()=>watch(save.best[index])));
      }
      const sound=$('sound').getAttribute('aria-pressed')==='true';
      menu.append(button(t(sound?'soundOn':'soundOff'),()=>{$('sound').click();open('paused')}));
      if(!recording)menu.append(button(t('classic'),classic));
      page.append(menu);option('resume',back,true);
    }else{
      const won=type==='won', stars=P.stars(level,s);
      const image=document.createElement('img');image.src=won?'./cat.webp':'./keeper.webp';image.alt='';page.append(image);
      if(won)para('★'.repeat(stars)+'☆'.repeat(3-stars),'medals');
      para(won?index===23&&save.best.every(Boolean)?t('allDone',{stars:total()}):t('wonNote'):t('miss'),'lead');
      if(won){
        para((s.yarn?'✓ ':'○ ')+t('wool')+'   ·   '+(s.turn<=level.par?'✓ ':'○ ')+t('steps')+' '+s.turn+'/'+level.par);
        para((window.BooplandFeed?.saveNote ?? t(canSave?'saved':'noSave')));
      }
      option(won?index===23?'levels':'next':'undo',()=>won?index===23?open('levels'):load(index+1):undo(),true);
      option('restart',()=>load(index));option('replay',()=>watch(path));
    }
    if(!sheet.open)sheet.showModal();
    options.querySelector('.primary')?.focus({preventScroll:true});page.scrollTop=0;
    if(type==='levels')page.querySelector('.here')?.scrollIntoView({block:'nearest'});
  }
  function back(){
    if(kind==='won'||kind==='caught'){close();return}
    if(!recording&&active().status!=='playing'){open(active().status);return}
    close();
  }
  function classic(){
    stopRecord();resetUI();sheet.close();save.classic=true;persist();ClassicCat.enter();
  }
  function enter(){
    $('rooms').hidden=false;save.classic=false;persist();journal();update();resize();
    if(active().status!=='playing')open(active().status);
  }
  window.addEventListener('rooms',enter);
  $('results').onclick=()=>active().status==='won'&&index<23?load(index+1):watch(path);
  $('classic').onclick=classic;$('rest').onclick=()=>open('paused');$('how').onclick=()=>open('help');
  $('fold').onclick=back;sheet.oncancel=e=>{e.preventDefault();back()};
  $('catalog').onclick=()=>open('levels');
  $('track').onclick=()=>{showRoutes=!showRoutes;update();draw()};
  $('hint').onclick=advice;$('undo').onclick=undo;$('toss').onclick=toggleAim;
  $('prev').onclick=()=>seek(recording.pos-1);$('forward').onclick=()=>seek(recording.pos+1);
  $('seek').oninput=e=>seek(+e.target.value);$('leave').onclick=leave;
  $('playback').onclick=()=>{
    if(timer)stopRecord();
    else {
      if(recording.pos===recording.path.length)seek(0);
      timer=setInterval(()=>seek(recording.pos+1,true),560);
    }
    update();
  };
  $('wait').onclick=()=>act('.');
  function sneak(a){
    const plan=P.opening(level,active(),a);
    if(!plan){hint='';notice='noGap';update();draw();return;}
    for(let i=0;i<plan.wait;i++){
      frames.push(P.move(level,active(),'.'));path+='.';
    }
    act(a);
  }
  function tile(e){
    const r=grid.getBoundingClientRect(),x=Math.floor(8*(e.clientX-r.left)/r.width),y=Math.floor(6*(e.clientY-r.top)/r.height);
    return x>=0&&x<8&&y>=0&&y<6 ? x+8*y : -1;
  }
  grid.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||closed()||recording)return;
    didDrag=false;
    if(aim||tile(e)!==active().at||active().status!=='playing')return;
    stalk={id:e.pointerId,start:active()};
    grid.setPointerCapture(e.pointerId);
  };
  grid.onpointermove=e=>{
    if(stalk?.id!==e.pointerId)return;
    const at=tile(e),s=stalk.start;
    if(at!==s.at)didDrag=true;
    if(!didDrag||stalk.at===at)return;
    stalk.at=at;
    stalk.a=P.adjacent(s.at,at)&&s===active()?Object.keys(P.delta).find(a=>P.delta[a]===at-s.at):null;
    stalk.window=P.opening(level,s,stalk.a);
    cancelAnimationFrame(frame);draw();
    set('cue',stalk.window?t('wait')+' × '+stalk.window.wait+'  →  '+arrows[stalk.a]:t(stalk.a?'noGap':'stalk'));
  };
  grid.onpointerup=e=>{
    if(stalk?.id!==e.pointerId)return;
    grid.onpointermove(e);
    const {a,start}=stalk;
    stalk=null;
    if(!didDrag)return;
    if(a&&start===active()&&!closed()&&!recording&&!aim)sneak(a);
    else {update();draw();}
  };
  grid.onlostpointercapture=grid.onpointercancel=e=>{
    if(stalk?.id===e.pointerId){stalk=null;update();draw();}
  };
  // Finish the tap before opening a modal. A touch click can otherwise land on
  // the newly opened Next button if the home tile is underneath it.
  grid.addEventListener('click',e=>{
    if(didDrag){didDrag=false;return;}
    if(closed()||recording||e.button!==0||e.detail===0)return;
    e.preventDefault();grid.focus({preventScroll:true});
    const r=grid.getBoundingClientRect(),s=active();
    const at=Math.floor(8*(e.clientX-r.left)/r.width)+8*Math.floor(6*(e.clientY-r.top)/r.height);
    if(aim){
      const target=level.routes.findIndex(route=>route[s.turn%route.length]===at);
      if(target<0){notice='badAim';hint='';update();return}
      act(String(target));
    }else if(at===s.at)act('.');
    else if(P.adjacent(s.at,at))act(Object.keys(P.delta).find(a=>P.delta[a]===at-s.at));
    else {hint='';notice='oneStep';update();draw()}
  });
  document.addEventListener('keydown',e=>{
    if(closed()||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    const k=e.key.toLowerCase();
    if(recording){if(k==='escape')leave();return}
    if((k===' '||k==='enter')&&e.target.tagName==='BUTTON')return;
    const a={w:'U',a:'L',s:'D',d:'R',arrowleft:'L',arrowright:'R',arrowup:'U',arrowdown:'D',' ':'.',e:'.'}[k];
    if(a&&e.shiftKey&&a!=='.'&&!aim&&active().status==='playing')sneak(a);
    else if(a)act(a);
    else if(k==='q'||(k==='escape'&&aim))toggleAim();
    else if(k==='p'||k==='escape')open('paused');
    else if(k==='z')undo();
    else if(k==='h')advice();
    else if(aim&&'123'.includes(k))act(String(+k-1));
    else return;
    e.preventDefault();
  });
  function blur(){if(!closed()&&active().status==='playing')open('paused');stopRecord()}
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  window.addEventListener('pagehide',stopRecord);
  window.addEventListener('boopland:languagechange',()=>{journal();update();if(sheet.open)open(kind)});
  new ResizeObserver(resize).observe(grid.parentElement);
  PawSketch.ready.then(()=>draw());
  if(save.classic)classic();else enter();
})();
