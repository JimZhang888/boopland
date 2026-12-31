(function () {
  'use strict';
  // A failed deferred script doesn't stop later scripts. Leave the loader's
  // retry and return controls in charge until the entire game is available.
  if(!window.RollingBlock||!window.RollingBlockStorage||!window.RollingBlockLevels||
    !window.BooplandI18n||!window.RollingBlockMessages||!window.BooplandBook||
    !window.BooplandProgress||!window.StoneScene||!window.StoneWorkshop||!window.StoneArt)return;
  const E=RollingBlock, S=RollingBlockStorage, levels=RollingBlockLevels, i18n=BooplandI18n;
  const t=(key,values)=>i18n.t('rolling-block.'+key,values);
  const $=id=>document.getElementById(id);
  const canvas=$('board'),modal=$('modal'),art=StoneScene(canvas, draw);
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const pose=s=>t({U:'standing',X:'horizontal',Y:'vertical'}[s.o]);
  const icons={up:'↑',right:'→',down:'↓',left:'←'};
  const storage = window.BooplandBook({
    groups: [['run']],
    records: {
      best(a, b) {
        if (!Number.isInteger(b?.moves) || b.moves < 1 || b.moves > 10000 || ![1, 2, 3].includes(b.stars)) return a;
        if (!a) return b;
        // Replay the shortest route, even if the best unassisted medal came from a longer run.
        const shortest = b.moves < a.moves || b.moves === a.moves && !a.route ? b : a;
        return { ...shortest, stars: Math.max(a.stars, b.stars) };
      }
    }
  });
  function slot(list,key) {
    return {...S.loadSave(storage,list,key),list,key,redo:[]};
  }
  const main=slot(levels);
  if (window.BooplandFeed) main.run = E.createRun(levels[window.BooplandFeed.pick(levels.length)]);
  let session=main,daily=null,level,run;
  let notice=null,preview=null,pointer=null,hinted=null,animation=null,frame=0;
  let mode,opener,player=null,timer=null,bend=null,held=null;
  const current=()=>player?player.states[player.index]:run.state;
  const finished=()=>Object.keys(main.best).length;
  const best=()=>session.best[level.id];
  const recording=()=>run.path.length?run.path:best()?.route;
  const stars=()=>run.hinted?1:run.path.length===level.par?3:run.path.length<=level.par+4?2:1;
  function persist(){
    session.run=run;session.available=S.writeSave(storage,run,session.best,session.key);
  }
  function resetView(){
    bend=held=notice=preview=pointer=hinted=animation=null;
    canvas.style.cursor='';
    endPlayer();
  }
  function useSlot(target) {
    resetView();
    if(target!==session && target.available && !window.BooplandFeed){
      const latest=S.loadSave(storage,target.list,target.key);
      if(latest.available){
        // A redo belongs to one exact path. Switching modes alone must keep it.
        if(JSON.stringify(E.pack(target.run))!==JSON.stringify(E.pack(latest.run))){
          target.redo=[];
          latest.available=S.writeSave(storage,latest.run,latest.best,target.key);
        }
        Object.assign(target,latest);
      }
    }
    session=target;run=target.run;level=target.list.find(l=>l.id===run.levelId);
    if(target.recovered){notice=['recovered'];target.recovered=false;}
    else if(run.path.length)notice=['resumed'];
    render();
  }
  function changeMode(){
    if(session===main){
      const date=new Date(),day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
      if(day!==daily?.day){
        const puzzle=levels.daily[day%levels.daily.length];
        daily={...slot([puzzle],'boopland-rolling-block-daily-'+day),day,date};
      }
      useSlot(daily);
    }else useSlot(main);
  }
  function bridges(s){
    return {a:t(s.mask&1?'on':'off'),b:t(s.mask&2?'on':'off')};
  }
  function feedback(s){
    if(player)return t('replay')+' · '+pose(s);
    if(s.status==='failed')return t(s.reason);
    if(s.status==='won')return t('won');
    if(hinted)return t('hintMove',{direction:icons[hinted.dir]})+' · '+t('remaining',{n:hinted.n});
    if(notice)return t(...notice);
    if(!s.moves)return t('tip'+level.chapter);
    if(s.o==='U'&&s.x===level.goal[0]&&s.y===level.goal[1])return t('locked',{n:E.gems(level,s.mask).length});
    if(level.switches.length&&!level.rows.some(r=>r.includes('b')))return pose(s)+' · A '+bridges(s).a;
    return t(level.switches.length?'state':'simpleState',{pose:pose(s),...bridges(s)});
  }
  function previewLabel(s,d){
    const to=E.step(level,s,d);
    if(to.reason)return t(to.reason);
    const roll=E.roll(s,d);
    const dest=to.x!==roll.x||to.y!==roll.y?' ◎':'';
    const changes=['A','B'].map((c,i)=> (s.mask^to.mask)&(1<<i)?' · '+c+' '+t((to.mask&(1<<i))?'on':'off'):'').join('');
    return icons[d]+' '+pose(to)+dest+changes+(to.mask>>3!==s.mask>>3?' +◆':'');
  }
  function render(){
    const s=current(),isDaily=session!==main, won=s.status==='won'&&!player;
    const all=!isDaily&&finished()===levels.length;
    document.title=t('title');
    $('daily').textContent=t(isDaily?'book':'daily');
    $('daily').classList.toggle('current',isDaily);
    $('chapter').textContent=isDaily?t('daily')+' · '+daily.date.toLocaleDateString(document.documentElement.lang,{month:'short',day:'numeric'}):t('chapter'+level.chapter);
    $('levels').textContent=(isDaily?t('chooseLevel'):t('level',{n:level.id,total:levels.length}))+' ↗';
    $('moves').textContent=s.moves;$('par').textContent=level.par;
    $('best').textContent=best()?.moves??'—';$('completed').textContent=finished()+' / '+levels.length;
    $('perspective').title=t('view3d');
    $('overhead').title=t('viewTop');
    const parts=[];
    if(level.gems)parts.push('◆ '+(level.gems.length-E.gems(level,s.mask).length)+' / '+level.gems.length);
    if(level.tide)parts.push('≋ '+t('phase',{n:s.mask&4?2:1}));
    if(run.hinted&&!player)parts.push('★');
    $('mechanics').textContent=parts.join('  ·  ');
    $('status').textContent=feedback(s);
    $('status').dataset.tone=s.status==='failed'?'error':s.status==='won'?'success':'';
    $('undo').disabled=!run.history.length;$('redo').disabled=!session.redo.length;
    $('replay').disabled=!recording()?.length;
    $('hint').disabled=s.status!=='playing';
    $('hint').title=t('hintCost');
    $('hint-cost').textContent='★ × 1';
    for(const id of ['undo','redo','restart','replay','hint']){
      $(id).setAttribute('aria-label',t(id)+(id==='hint'?' · '+t('hintCost'):''));
    }
    if (!player && s.status==='playing') parts.push(...E.DIRECTIONS.map(d=>t(d)+' · '+previewLabel(s,d)));
    $('result').hidden=!won;
    $('result-title').textContent=t(all?'allWon':'won');
    $('result-detail').textContent=t('winDetail',{moves:run.state.moves,par:level.par,stars:'★'.repeat(stars())+'☆'.repeat(3-stars())});
    $('next').textContent=t(isDaily?'book':all||level.id===levels.length?'review':'next');
    $('tip').textContent=t(s.moves?'footer':'cornerTip');
    $('save-status').textContent=window.BooplandFeed?.saveNote ?? t(session.available?'saved':'noSave');
    $('save-status').classList.toggle('unavailable',!!window.BooplandFeed||!session.available);
    const description=t('description',{pose:pose(s),row:s.y+1,col:s.x+1,goalRow:level.goal[1]+1,goalCol:level.goal[0]+1,bridgeState:level.switches.length?(level.rows.some(r=>r.includes('b'))?t('bridgeDescription',bridges(s)):'A '+bridges(s).a):t('noBridges'),status:t({playing:'playing',failed:'failed',won:'complete'}[s.status])});
    canvas.setAttribute('aria-label',[description,...parts].join(' · '));
    $('board-description').textContent=description;
    $('player').hidden=!player;
    if(player){
      $('counter').textContent=player.index+' / '+player.path.length;
      $('scrub').max=player.path.length;$('scrub').value=player.index;
      $('play').textContent=t(timer?'pause':'play');
      $('prev').disabled=!player.index;$('forward').disabled=player.index===player.path.length;
    }
    if(modal.open)refreshModal();
    draw();
  }
  function draw(){
    if(!run)return;
    if(animation){
      animation.u=Math.min(1,(performance.now()-animation.start)/animation.duration);
      if(animation.u===1)animation=null;
      else if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});
    }
    if(animation?.bend){
      const {via,second}=animation.bend,first=animation.u<.5;
      art.draw(level,first?via:current(),null,null,{
        from:first?animation.from:via,dir:first?animation.dir:second,u:animation.u*2-(first?0:1)
      });
    } else art.draw(level,current(),preview,player?null:hinted?.dir,animation,bend);
    if(modal.open&&mode==='help')art.demo();
  }
  function animate(from,dir,undoFrom=null){
    bend=held=preview=pointer=null;canvas.style.cursor='';
    // Logical inputs commit immediately. Fast chains replace the tail of the previous motion.
    const reverse=!!undoFrom, to=undoFrom||current();
    const landing=E.roll(from,dir);
    const special=to.status!=='playing'||to.x!==landing.x||to.y!==landing.y;
    const duration=reverse?210:special?445:animation?172:282;
    animation=media.matches?null:{from,to,dir,reverse,start:performance.now(),duration};
  }
  function advance(d,redo=false){
    if(modal.open||player||run.state.status!=='playing')return;
    const from=run.state,landing=E.roll(from,d);
    run=E.move(level,run,d);
    if(!redo)session.redo=[];
    hinted=notice=null;
    const s=run.state;
    if(s.x!==landing.x||s.y!==landing.y)notice=['teleported'];
    if(s.status==='won'){
      const old=best(),record=old?.moves??Infinity;
      session.best[level.id]={moves:Math.min(record,s.moves),stars:Math.max(old?.stars||0,stars()),route:s.moves<=record&&s.moves<=10000?run.path:old?.route};
    }
    animate(from,d);
    persist();render();
  }
  function undo(){
    if(modal.open||player||!run.path.length)return;
    const dir=run.path.at(-1),previous=run.state;
    session.redo.push(dir);run=E.undo(run);
    animate(run.state,dir,previous);
    notice=['undoMessage'];hinted=null;persist();render();
  }
  function redo(){
    if(!modal.open&&!player&&session.redo.length)advance(session.redo.pop(),true);
  }
  function restart(){
    if(modal.open||player)return;
    resetView();session.redo=[];run=E.restart(level);persist();render();
  }
  function choose(id){
    closeModal();session=main;level=levels[id-1];
    resetView();session.redo=[];run=E.createRun(level);persist();render();
  }
  function hint(){
    if(modal.open||player||run.state.status!=='playing')return;
    const path=E.solve(level,run.state);
    if(!path){
      const dead=new Set();
      for(let i=run.history.length-1;i>=0;i--){
        const s=run.history[i],key=E.key(s);
        if(dead.has(key))continue;
        if(E.solve(level,s)){notice=['backSteps',{n:run.history.length-i}];break;}
        dead.add(key);
      }
    }else{
      run={...run,hinted:true};hinted={dir:path[0],n:path.length};persist();
    }
    bend=held=pointer=preview=animation=null;render();
  }

  // Replay reads a snapshot of the run. Scrubbing and pausing never write a save.
  function freeze(){clearInterval(timer);timer=null;}
  function endPlayer(){freeze();player=null;}
  function seek(n){
    if(!player)return;
    const old=player.index;
    player.index=Math.max(0,Math.min(n,player.path.length));
    if(player.index===old+1)animate(player.states[old],player.path[old]);
    else animation=null;
    if(player.index===player.path.length)freeze();
    render();
  }
  function toggle(){
    if(timer)freeze();
    else{
      if(player.index===player.path.length)seek(0);
      timer=setInterval(()=>seek(player.index+1),540);
    }
    render();
  }
  $('replay').onclick=()=>{
    const path=recording();
    if(!path?.length)return;
    const states=[E.initial(level)];
    for(const dir of path)states.push(E.step(level,states.at(-1),dir));
    player={states,path,index:0};bend=held=pointer=preview=animation=null;toggle();
  };
  $('play').onclick=toggle;
  $('scrub').oninput=e=>{freeze();seek(+e.target.value);};
  $('prev').onclick=()=>{freeze();seek(player.index-1);};
  $('forward').onclick=()=>{freeze();seek(player.index+1);};
  $('stop').onclick=()=>{endPlayer();animation=null;render();};
  function refreshModal(){
    $('modal-title').textContent=t(mode==='levels'?'chooseLevel':mode);
    for(const panel of ['levels','help','pause'])$((panel==='levels'?'level':panel)+'-content').hidden=panel!==mode;
    $('begin').textContent=t(mode==='help'?'begin':'resume');
    if(mode==='pause')$('pause-content').textContent=$('chapter').textContent+' · '+t('moves')+' '+current().moves;
    if(mode==='help')art.demo();
    if(mode!=='levels')return;
    const content=$('level-content');content.replaceChildren();
    const summary=document.createElement('p');summary.className='level-summary';
    summary.textContent=t('levelSummary',{done:finished(),total:levels.length})+' · ★ '+Object.values(main.best).reduce((n,b)=>n+b.stars,0)+' / '+levels.length*3;content.append(summary);
    for(let c=0;c<12;c++){
      const title=document.createElement('h3');title.className='level-chapter';title.textContent=t('chapter'+c);content.append(title);
      const grid=document.createElement('div');grid.className='level-grid';
      for(const l of levels.filter(item=>item.chapter===c)){
        const b=document.createElement('button');b.dataset.level=l.id;
        const count=main.best[l.id]?.stars||0;
        b.setAttribute('aria-label',t('levelButton',{n:l.id,stars:count}));
        b.setAttribute('aria-current',String(l.id===level.id));
        const n=document.createElement('b');n.textContent=String(l.id).padStart(2,'0');
        const mark=document.createElement('small');mark.textContent='★'.repeat(count)+'☆'.repeat(3-count);mark.setAttribute('aria-hidden','true');
        b.append(n,mark);b.onclick=()=>choose(l.id);grid.append(b);
      }
      content.append(grid);
    }
  }
  function openModal(name,source){
    mode=name;opener=source;bend=held=pointer=preview=animation=null;freeze();render();
    refreshModal();modal.showModal();$('close').focus();
    if(mode==='levels')document.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
    if(mode==='help')$('help-content').scrollTop=0;
  }
  function closeModal(){if(modal.open)modal.close();}
  modal.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});else canvas.focus();});
  for(const name of ['help','pause','levels'])$(name).onclick=e=>openModal(name,e.currentTarget);
  $('close').onclick=$('begin').onclick=closeModal;
  $('daily').onclick=changeMode;
  if(art.view){
    $('views').hidden=false;
    for(const name of ['perspective','overhead'])$(name).onclick=()=>{
      if($(name).getAttribute('aria-pressed')==='true')return;
      pointer=held=bend=preview=null;
      const top=name==='overhead';
      $('perspective').setAttribute('aria-pressed',String(!top));
      $('overhead').setAttribute('aria-pressed',String(top));
      art.view(top);render();
    };
  }
  $('undo').onclick=undo;$('redo').onclick=redo;$('restart').onclick=restart;$('hint').onclick=hint;
  $('next').onclick=e=>{
    if(session!==main)changeMode();
    else if(finished()===levels.length||level.id===levels.length)openModal('levels',e.currentTarget);
    else choose(level.id+1);
  };
  const keys={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if(modal.open){if(mode==='pause'&&key==='p'&&!e.repeat)closeModal();return;}
    if(key==='p'){if(!e.repeat)openModal('pause',$('pause'));return;}
    if(player){if(key==='Escape')$('stop').click();return;}
    if(key==='Escape'&&(held||pointer)){held=pointer=null;show(null);return;}
    if(e.shiftKey && keys[key] && !pointer && run.state.status==='playing'){
      e.preventDefault();
      if(!e.repeat){
        held=held||keys[key];
        show(held,keys[key]);
      }
      return;
    }
    if(keys[key]||['z','Backspace','y','r','h'].includes(key)){
      e.preventDefault();if(e.repeat)return;
      if(keys[key])advance(keys[key]);
      else if(key==='z'||key==='Backspace')undo();
      else if(key==='y')redo();
      else if(key==='r')restart();
      else hint();
    }
  });
  document.addEventListener('keyup',e=>{
    if(e.key==='Shift' && held)perform(held);
  });
  window.addEventListener('blur',()=>{held=pointer=null;show(null);});
  // A fast swipe sequence can suppress Chrome's next compatibility click.
  // Commit primary touch releases inside game buttons, retaining native keyboard clicks.
  let committed=-Infinity;
  document.addEventListener('pointerdown',()=>{committed=-Infinity;},true);
  document.addEventListener('click',e=>{
    // A terminal move can put a different button under the same fingertip.
    if(e.isTrusted&&e.detail&&performance.now()-committed<600)e.stopImmediatePropagation();
  },true);
  for(const button of document.querySelectorAll('.controls button')){
    let touch=null;
    button.addEventListener('pointerdown',e=>{
      if(e.pointerType==='touch'&&e.isPrimary&&!button.disabled)touch=e.pointerId;
    });
    button.addEventListener('pointercancel',()=>{touch=null;});
    button.addEventListener('pointerup',e=>{
      if(e.pointerId!==touch)return;
      touch=null;
      const r=button.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){show(null);return;}
      committed=performance.now();
      button.click();
    });
  }
  function boardTarget(e){
    if(modal.open||player||run.state.status!=='playing')return null;
    const r=canvas.getBoundingClientRect(),u=e.clientX-r.left,v=e.clientY-r.top;
    const badge=art.badgeAt?.(u,v);
    if(badge)return badge;
    const [x,y]=art.cell(u,v);
    const hit=([a,b])=>a===x&&b===y;
    if(E.footprint(run.state).some(hit))return 'block';
    if(art.onStone(run.state,u,v)){
      // Keep the centre of a landing behind the stone tappable in the tilted view.
      if(art.project){
        const [cx,cy]=art.project(x+.5,y+.5),[sx,sy]=art.project(x+.76,y+.5);
        if(Math.hypot(cx-u,cy-v)<Math.hypot(cx-sx,cy-sy)&&!['.',' '].includes(E.tile(level,x,y))){
          const d=E.DIRECTIONS.find(d=>E.footprint(E.roll(run.state,d)).some(hit));
          if(d)return d;
        }
      }
      return 'block';
    }
    if(['.',' '].includes(E.tile(level,x,y)))return null;
    return E.DIRECTIONS.find(d=>E.footprint(E.roll(run.state,d)).some(hit))||null;
  }
  function show(target,second){
    if(!run||modal.open||player||run.state.status!=='playing')return;
    const next=second?E.corner(level,run.state,target,second):null;
    if(target===preview && bend?.second===next?.second)return;
    preview=target;bend=next;
    canvas.style.cursor=target==='block'?'grab':target?'pointer':'';
    // Moving the mouse out of a newly occupied cell shouldn't cut a roll short.
    if(target&&(pointer||held))animation=null;
    $('status').dataset.tone=bend&&!bend.safe?'error':'';
    $('status').textContent=bend?icons[target]+' '+icons[second]+' · '+
      (bend.safe?pose(bend.to):'× '+t(bend.to.reason)):
      !hinted&&target&&target!=='block'?previewLabel(run.state,target):feedback(run.state);
    draw();
  }
  function perform(first){
    const corner=bend,from=run.state;
    held=null;
    if(!corner)return advance(first);
    if(!corner.safe){show(null);return;}
    advance(first);
    advance(corner.second);
    if(!media.matches)animation={from,dir:first,bend:corner,start:performance.now(),duration:410};
    draw();
  }
  function drag(e){
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<22){pointer.first=pointer.second=null;return null;}
    const horizontal=Math.abs(dx)>Math.abs(dy);
    const dir=horizontal?(dx>0?'right':'left'):(dy>0?'down':'up');
    if(!pointer.first&&Math.max(Math.abs(dx),Math.abs(dy))>1.7*Math.min(Math.abs(dx),Math.abs(dy))){
      pointer.first=dir;pointer.horizontal=horizontal;
      pointer.cross=horizontal?dy:dx;
    }
    pointer.second=null;
    if(pointer.first){
      // A straight stroke along a projected grid line drifts across the
      // screen. Count a corner only after the stroke changes its main axis.
      const along=pointer.horizontal?dx:dy, across=pointer.horizontal?dy:dx;
      if(pointer.lastAlong!=null && Math.abs(along-pointer.lastAlong)>Math.abs(across-pointer.lastAcross)){
        pointer.cross=across;
      }
      pointer.lastAlong=along;pointer.lastAcross=across;
      const cross=across-pointer.cross;
      const forward=(pointer.horizontal?dx:dy)*(['right','down'].includes(pointer.first)?1:-1);
      if(forward<16)pointer.first=null;
      else if(Math.abs(cross)>=30){
        pointer.second=pointer.horizontal?(cross>0?'down':'up'):(cross>0?'right':'left');
        return pointer.first;
      }
    }
    return dir;
  }
  canvas.onpointerdown=e=>{
    if(modal.open||player||!e.isPrimary||e.button!==0||run.state.status!=='playing')return;
    held=null;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,target:boardTarget(e)};
    canvas.setPointerCapture(e.pointerId);show(pointer.target);
  };
  canvas.onpointermove=e=>{
    if(pointer?.id===e.pointerId)show(drag(e)||pointer.target,pointer.second);
    else if(!pointer&&!held&&e.pointerType==='mouse')show(boardTarget(e));
  };
  canvas.onpointerleave=()=>{if(!pointer&&!held)show(null);};
  canvas.onpointerup=e=>{
    if(pointer?.id!==e.pointerId)return;
    const d=drag(e),{target,second}=pointer;pointer=null;
    if(d){show(d,second);perform(d);}
    else if(target&&target!=='block'&&target===boardTarget(e))advance(target);
    else show(target==='block'?'block':null);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointer?.id===e.pointerId){pointer=null;show(null);}};
  window.addEventListener('boopland:languagechange',render);
  function suspend(){
    freeze();bend=held=pointer=preview=animation=null;render();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  document.addEventListener('freeze',suspend);
  window.addEventListener('pagehide',persist);
  new ResizeObserver(draw).observe($('board-wrap'));
  i18n.apply();useSlot(main);
})();
