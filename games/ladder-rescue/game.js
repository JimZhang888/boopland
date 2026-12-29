(function () {
  'use strict';
  const E = window.LadderRescue, levels = window.LadderLevels, I = window.BooplandI18n, Store = window.LadderStorage;
  const $ = id => document.getElementById(id), t = (k, v) => I.t('ladder.' + k, v);
  const canvas = $('board'); let ctx = canvas.getContext('2d');
  if (!window.BooplandProgress || !window.BooplandBook) return;
  const storage = window.BooplandBook({
    sets: ['completed', 'crystals'], records: { best: 'min' }
  });
  const progress = Store.read(storage, levels);
  let state = progress.run || E.createState(levels[window.BooplandFeed?.pick(levels.length) ?? Math.min(progress.completed.length,levels.length-1)]);
  let modal = 'welcome', returnModal = 'pause', frameId = null, lastTime = 0, accumulator = 0, pixels = 20, dpr = 1;
  let canSave = true, hasJourney = !!progress.run, pendingAction = null, hintTrail = null, notice = { key: 'statusStart', until: 70 };
  const inputs = new Map(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let practice=false, savedJourney=null, film=null, bookPractice=false, bookDetour=false, bookParent='welcome';
  let tape={start:state,trace:''}, history=[], prior=state, facing=1, spark=null, movement=1;
  const codes={L:'left',R:'right',U:'up',D:'down',Z:'digLeft',X:'digRight','.':'wait'};
  const encode=Object.fromEntries(Object.entries(codes).map(([k,v])=>[v,k]));
  const scenery = {}, ground=document.createElement('canvas');
  let cached='';
  for (const key of ['keeper','bricks','granite','ranger','jewel']) {
    const image = scenery[key] = new Image();
    image.onload = ()=>{cached='';draw();};
    image.src = './' + key + '.webp';
    if (image.decode) window.BooplandLoader?.waitFor(image.decode());
  }
  const formatTime = ticks => { const seconds = Math.floor(ticks / 10); return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0'); };
  function save() {
    const main=savedJourney?.state || film?.back.state || state;
    canSave = Store.write(storage, progress, hasJourney ? main : null);
  }
  function setText(id,text){if($(id).textContent!==text)$(id).textContent=text;}
  let walk=null;
  function planWalk(target){
    const actions=E.route(state,state.player,target);
    if(!actions?.length)return null;
    let p=state.player;
    const points=[[p.x+.5,p.y+.5]];
    for(const a of actions){
      p=E.destination(state,p,a);
      points.push([p.x+.5,p.y+.5]);
    }
    return {target,points,action:actions[0]};
  }
  canvas.addEventListener('click',e=>{
    if(modal||film||state.status!=='running'||inputs.size)return;
    const r=canvas.getBoundingClientRect();
    const target={x:Math.floor((e.clientX-r.left)*23/r.width),y:Math.floor((e.clientY-r.top)*17/r.height)};
    pendingAction=null;
    walk=planWalk(target);
    draw();
  });
  function clearInputs(){walk=null;inputs.clear();pendingAction=null;document.querySelectorAll('[data-action]').forEach(b=>b.classList.remove('pressed'));}
  function stopLoop(){
    if(frameId!==null)cancelAnimationFrame(frameId);
    frameId=null;lastTime=0;accumulator=0;movement=1;clearInputs();
  }
  function startLoop(){
    if(frameId!==null||modal||state.status!=='running'||document.hidden)return;
    lastTime=0;accumulator=0;frameId=requestAnimationFrame(frame);
  }
  function press(id,action){
    if(modal||film)return;
    walk=null;
    inputs.set(id,action);
    // A fresh tap survives cooldown and a short fall. The latest turn supersedes stale taps.
    pendingAction={action,until:state.tick+5,fresh:true,id};
    document.querySelector('[data-action="'+action+'"]').classList.add('pressed');
  }
  function release(id,cancel=false){
    const a=inputs.get(id);inputs.delete(id);
    if(cancel&&pendingAction?.id===id)pendingAction=null;
    if(a&&![...inputs.values()].includes(a))document.querySelector('[data-action="'+a+'"]').classList.remove('pressed');
  }
  function currentAction(){
    if(pendingAction?.until<state.tick)pendingAction=null;
    const p=state.player;
    if(p.cooldown>1||E.mode(state,p)==='fall')return 'wait';
    if(walk){
      const to=E.destination(state,p,walk.action);
      if(!state.guards.some(g=>!g.trapped&&!g.respawn&&g.x===to.x&&g.y===to.y))return walk.action;
      walk=null;
      return 'wait';
    }
    const a=pendingAction?.action||[...inputs.values()].at(-1)||'wait';
    if(pendingAction?.fresh&&(a==='up'||a==='down')&&E.destination(state,p,a).y===p.y){
      // One ordinary horizontal step, followed by one climb. Never bypass a guard or gap.
      const options=[-1,1].filter(dx=>{
        const x=p.x+dx,y=p.y, q={x,y};
        const to=E.destination(state,q,a);
        return E.tile(state,x,y)==='H' && to.y===y+(a==='up'?-1:1) && E.mode(state,to)!=='fall'
          && !state.guards.some(g=>g.x===x&&g.y===y&&!g.trapped&&!g.respawn);
      });
      if(options.length===1){pendingAction.fresh=false;return options[0]===1?'right':'left';}
    }
    const held=!pendingAction;
    pendingAction=null;
    if(held&&a==='up'&&E.mode(state,p)==='ladder'){
      const q=E.destination(state,p,a);
      if(E.mode(state,q)==='fall')return 'wait';
    }
    return a;
  }
  const messages={gold:'statusCollect',exitOpen:'statusExit',trapped:'statusTrapped',dig:'statusDig',rescued:'statusRescued',blocked:'blocked',switch:'clock',blue:'gemGot',needPlate:'plate',timeout:'timeout'};
  function tick(){
    const action=film?codes[film.trace[film.cursor++]]:currentAction();
    if(!film){
      if(practice){history.push(state);if(history.length>50)history.shift();}
      if(tape.trace.length>=12000)tape={start:state,trace:''};
      tape.trace+=encode[action];
    }
    prior=state; state=E.step(state,action); movement=0;
    // Falling, collapsing holes and trapped guards can change the legal route between ticks.
    if(walk)walk=planWalk(walk.target);
    if(state.player.x!==prior.player.x)facing=Math.sign(state.player.x-prior.player.x);
    if(state.gold.length<prior.gold.length||state.blue!==prior.blue||state.digs!==prior.digs)
      spark={...((state.digs!==prior.digs)?state.holes.at(-1):state.player),tick:state.tick,color:state.event==='blue'?'#25888f':state.event==='dig'?'#ad6139':'#de8d16'};
    if(messages[state.event])notice={key:messages[state.event],until:state.tick+22};
    if(film){
      if(film.cursor>=film.trace.length||state.status!=='running')showModal('endFilm');
      return;
    }
    if(state.status==='won'){
      if(!practice){
        const id=state.level.id;
        if(window.BooplandFeed ? !progress.completed.includes(id) : id===progress.completed.length+1)progress.completed.push(id);
        if(state.blue&&!progress.crystals.includes(id))progress.crystals.push(id);
        progress.best[id]=Math.min(progress.best[id]||Infinity,state.tick);
      }
      showModal(state.level.id===levels.length&&!practice?'complete':'won');
    }else if(state.status==='lost')showModal('lost');
    else if(!practice&&(state.gold.length!==prior.gold.length||state.blue!==prior.blue||state.tick%20===0))save();
  }
  function frame(now){
    frameId=null;
    if(modal||document.hidden||state.status!=='running')return;
    if(lastTime)accumulator+=Math.min(250,now-lastTime)*(film?film.speed:practice ? 0.5 : 1);
    lastTime=now;
    let changed=false;
    while(accumulator>=E.TICK_MS&&!modal){
      accumulator-=E.TICK_MS;tick();changed=true;
    }
    if(changed)updateHUD();
    movement=modal||reduced.matches?1:Math.min(1,accumulator/82);
    if(changed||!reduced.matches)draw();
    if(!modal&&state.status==='running')frameId=requestAnimationFrame(frame);
  }
  const currentBook=()=>state.level.detour?levels.detours:levels;
  function updateHUD(){
    const l=state.level;
    setText('chapter',t('chapter'+l.chapter));
    setText('level-label',film?t('screening')+' '+l.id:practice?t(l.detour?'detour':'practice')+' '+l.id:t('level',{n:l.id,total:levels.length}));
    setText('gold-label',t('treasure',{got:l.gold.length-state.gold.length,total:l.gold.length}));
    setText('time-label',l.plate?formatTime(state.tick):t('time',{time:formatTime(state.tick)}));
    $('dial').hidden=!l.plate;
    if(l.plate)setText('dial',(state.blue?'◆':'◇')+' ◷ '+(state.gate/10).toFixed(1));
    $('dial').classList.toggle('urgent',!!state.gate&&state.gate<=15);
    const close=state.guards.some(g=>!g.trapped&&!g.respawn&&Math.abs(state.player.x-g.x)+Math.abs(state.player.y-g.y)<4);
    let key=E.mode(state,state.player)==='hole'?'tipEscape':close&&!state.player.shield?'near':state.tick<notice.until?notice.key:state.gold.length?'statusCollect':E.unlocked(state)?'statusExit':'plate';
    if(l.plate&&key==='statusStart')key='plate';
    if(l.plate&&key==='statusCollect'&&state.tick>=notice.until&&state.gold.length&&!close&&!state.blue&&state.tick%140<45)key='blue';
    if(key==='tipEscape')key='escapeNow';
    const line=film?t('screening')+' · '+formatTime(film.cursor)+' / '+formatTime(film.trace.length):t(key);
    setText('status',line);$('status').title=line;
    $('status').classList.toggle('alert',!film&&(key==='near'||key==='escapeNow'));
    canvas.setAttribute('aria-label',t('boardState',{n:l.id,got:l.gold.length-state.gold.length,total:l.gold.length,guards:state.guards.length})+(l.plate?' '+t('plate')+' '+$('dial').textContent:''));
    $('playback').hidden=!film;
    document.body.classList.toggle('film',!!film);
    $('tools').setAttribute('aria-label',t('controls'));
    $('book').disabled=$('hint').disabled=!!film||!!modal;
    $('pause').disabled=!!modal&&modal!=='pause';
    $('pause').firstElementChild.textContent=modal==='pause'?'▷':'Ⅱ';
    $('pause').title=t(modal==='pause'?'resume':'pause');
    $('pause').setAttribute('aria-label',$('pause').title);
    if(film)setText('speed',film.speed+'×');
  }
  function fit() {
    const rect = $('canvas-box').getBoundingClientRect();
    pixels = Math.max(1, Math.min(rect.width / 23, rect.height / 17, 43));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = (pixels * 23) + 'px'; canvas.style.height = (pixels * 17) + 'px';
    canvas.width = Math.round(pixels * 23 * dpr); canvas.height = Math.round(pixels * 17 * dpr);
    draw();
  }
  function line(points, color, width = .055, close = false, fill = null) {
    ctx.beginPath(); points.forEach((p,i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); if(close) ctx.closePath();
    if(fill) {ctx.fillStyle=fill;ctx.fill();} ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function circle(x,y,r,fill,stroke,width=.05) {ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
  function drawTile(ch,x,y) {
    ctx.save(); ctx.translate(x,y);
    if(ch==='F'||ch==='M')terrain(ch);
    else if (ch === '#' || ch === 'B') {
      const rock=ch==='#', j=((x*11+y*7)%5)*.008;
      const tile = rock ? scenery.granite : scenery.bricks;
      if (tile?.naturalWidth) {
        ctx.drawImage(tile,0,0,1,1);
        ctx.restore();
        return;
      }
      line([[.03,.04+j],[.96,.03],[.98,.94],[.04,.97]],rock?'#6d604e':'#995939',.04,true,rock?'#a9b399':'#e9a36d');
      line([[.09,.17],[.88,.13]],rock?'#c4d2ad':'#ffe5ab',.022);
      if(!rock){line([[.03,.52],[.97,.49]],'#a7613e',.03);line([[.55,.05],[.54,.5]],'#a7613e',.03);line([[.31,.53],[.29,.94]],'#a7613e',.03);}
      else {line([[.18,.7],[.38,.51],[.59,.58]],'#7b8465',.025);line([[.64,.83],[.82,.69]],'#7b8465',.025);}
      line([[.08,.85],[.13,.89],[.34,.88]],'#827a595b',.029);
      line([[.58,.75],[.66,.67],[.70,.56]],'#fff5d6a4',.03);
    } else if(ch==='H') {
      for(const a of [.24,.76]){
        const offset=((x+y)%3-1)*.018;
        line([[a,0],[a+offset,.48],[a,1]],'#915830',.144);
        line([[a-.01,0],[a+offset-.01,.45],[a-.01,1]],'#ebae5d',.078);
      }
      for(const y of [.16,.46,.76]) {
        line([[.26,y+.015],[.74,y]],'#ae6a33',.104);
        line([[.34,y-.03],[.62,y-.035]],'#eddbb380',.025);
      }
    } else if(ch==='-') {
      line([[0,.21],[.48,.26],[1,.21]],'#77634a',.065);line([[0,.29],[1,.29]],'#b9b39c',.025);
      for(const x of [.2,.65])line([[x,.16],[x+.06,.33]],'#946a44',.04);
    }
    ctx.restore();
  }
  function terrain(ch) {
    const fast=ch==='F',edge=fast?'#477a67':'#956446',top=fast?'#b5d6ba':'#d49b6b';
    line([[.02,.07],[.98,.04],[.97,.92],[.1,.97],[.02,.86]],edge,.045,true,top);
    line([[.03,.14],[.5,.13],[.95,.11]],'#fff2cf',.07);
    line([[.12,.85],[.94,.81]],edge,.035);
    if(fast)for(const x of [.21,.5]){
      line([[x,.31],[x+.2,.48],[x,.68]],edge,.13);
      line([[x,.27],[x+.2,.44]],'#fffbe2',.035);
    }else for(const y of [.35,.61]){
      line([[.1,y],[.25,y-.07],[.59,y+.06],[.87,y-.03]],edge,.065);
      line([[.12,y+.07],[.25,y],[.57,y+.14]],'#f7d298',.028);
    }
  }
  function dial(x,y,r,ratio){
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);
    circle(.06,.09,1.05,'#86563246');
    circle(0,0,1,'#edcd80','#875b34',.11);
    circle(0,0,.8,ratio?'#bee1bc':'#fff6d6','#746344',.06);
    for(let i=0;i<8;i++){line([[0,-.72],[0,-.60]],'#906245',.08);ctx.rotate(Math.PI/4);}
    line([[0,-.48],[0,0],[.34,.18]],'#62482d',.13);
    circle(0,0,.11,'#9a4d24');
    if(ratio){
      ctx.beginPath();ctx.arc(0,0,1.16,-Math.PI/2,-Math.PI/2+ratio*Math.PI*2);
      ctx.strokeStyle=ratio<.25?'#c35430':'#347566';ctx.lineWidth=.19;ctx.stroke();
    }
    ctx.restore();
  }
  function mechanism(){
    const l=state.level,active=E.unlocked(state),ex=l.exit;
    ctx.save();ctx.translate(ex.x,ex.y);
    const edge=active?'#416d49':'#80644a';
    line([[-.03,1],[-.01,.26],[.13,.05],[.45,-.05],[.79,.02],[1,.24],[1.02,1]],edge,.06,true,active?'#f6da82':'#dcc097');
    line([[.12,.94],[.16,.33],[.33,.17],[.65,.16],[.84,.32],[.88,.95]],edge,.055,true,active?'#649064':'#a37e5d');
    if(active){
      line([[.29,.55],[.5,.34],[.71,.55]],'#fff6d8',.095);line([[.5,.4],[.5,.8]],'#fff6d8',.095);
      for(const i of [-1,1])line([[.5+i*.64,.27],[.5+i*.84,.08]],'#c3862a',.09);
    }else if(l.plate&&!state.gold.length)dial(.5,.6,.36,0);
    else{
      circle(.5,.47,.15,null,'#f8df94',.08);
      line([[.29,.48],[.7,.48],[.71,.8],[.3,.82]],'#69462d',.043,true,'#f7d17c');
      circle(.5,.63,.064,'#77462b');
    }
    ctx.restore();
    if(!l.plate)return;
    const p=l.plate;
    line([[p.x+.06,p.y+.94],[p.x+.94,p.y+.94]],'#93633c',.14);
    dial(p.x+.5,p.y+.44,.44,state.gate/E.gateDuration(state));
    if(!state.blue){
      ctx.save();ctx.translate(l.blue.x+.5,l.blue.y+.5);
      circle(0,0,.56,'#fff9d8cf');
      line([[0,-.49],[.36,-.12],[.28,.21],[0,.48],[-.29,.2],[-.37,-.13]],'#225a68',.053,true,'#5bb1bf');
      line([[0,-.45],[-.09,-.11],[0,.43],[.16,-.07]],'#34748c',.033,true,'#a4eced');
      line([[-.32,-.11],[-.08,-.11],[0,-.44]],'#f2ffff',.045,true,'#edfafa');
      line([[.16,-.07],[.27,.16],[0,.43]],'#337292',.03,true,'#397fa2');
      ctx.restore();
    }
  }
  function drawActor(p,guard,index=0){
    const from=guard?prior.guards[index]:prior.player;
    const dx=p.x-from.x,dy=p.y-from.y, blend=Math.abs(dx)+Math.abs(dy)>1?1:movement;
    const x=from.x+dx*blend,y=from.y+dy*blend, stride=Math.sin(blend*Math.PI);
    const trapped=guard&&p.trapped,bar=E.tile(state,p.x,p.y)==='-',ladder=E.tile(state,p.x,p.y)==='H';
    const ink=guard?'#92452e':'#475d37',coat=guard?'#b85d40':'#719054',shift=trapped ? .16 : 0;
    const dir=guard?(dx?Math.sign(dx):p.x>state.player.x?-1:1):facing;
    ctx.save();ctx.translate(x,y);
    if(p.respawn)ctx.globalAlpha=.32;
    if(E.mode(state,p)==='ground'){
      ctx.beginPath();ctx.ellipse(.49,1,.46,.09,0,0,2*Math.PI);ctx.fillStyle='#56351f46';ctx.fill();
    }
    if(!guard){
      circle(.5,.32,.73,'#fffae286');
      line([[.3,-.79],[.5,-.61],[.72,-.8]],'#fff8d6',.19);
      line([[.3,-.79],[.5,-.61],[.72,-.8]],'#326757',.105);
      if(p.shield){ctx.setLineDash([.17,.09]);circle(.5,.35,.78,'#7bcab330','#367f71',.071);ctx.setLineDash([]);}
    }else if(!trapped&&!p.respawn&&E.hunting(state,p,index)&&Math.abs(p.x-state.player.x)+Math.abs(p.y-state.player.y)<=7){
      line([[.51,-.78],[.51,-.56]],'#a94327',.105);circle(.51,-.39,.056,'#a94327');
    }
    const sprite=guard?scenery.keeper:scenery.ranger;
    if(sprite.naturalWidth){
      ctx.save();ctx.translate(.5,1+shift);ctx.scale(dir,1);
      ctx.rotate(dx?stride*.075:dy?Math.sin((p.y+blend)*Math.PI)*.075:0);
      const tall=(guard?1.28:1.55)+stride*.09,wide=guard?1.01:1.02;
      if(!guard&&(bar||(ladder&&dy))){
        line([[.12,-.67],[.39,-.86],[.43,-1.03]],'#765537',.15);
        circle(.43,-1.04,.095,'#f5cf9a','#785230',.03);
      }
      ctx.drawImage(sprite,-wide/2,-tall,wide,tall);
      ctx.restore();
      if(trapped){
        ctx.strokeStyle='#98432d';ctx.lineWidth=.085;ctx.beginPath();
        ctx.arc(.5,.1,.37,-Math.PI/2,-Math.PI/2+Math.PI*2*p.trapped/E.TRAP_TICKS);ctx.stroke();
      }
      ctx.restore();return;
    }
    line([[.32,.75+shift],[.24,.94],[.12,.94]],ink,.08);line([[.64,.75+shift],[.75,.94],[.87,.94]],ink,.08);
    line([[.3,.42+shift],[.7,.41+shift],[.75,.77+shift],[.25,.78+shift]],ink,.045,true,coat);
    if(!guard){line([[.21,.46+shift],[.12,.53+shift],[.16,.74+shift],[.31,.73+shift]],ink,.04,true,'#c8ad79');}
    const hand=bar?.23:ladder?.38:.66;
    line([[.29,.49+shift],[.16,hand]],ink,.065);line([[.72,.49+shift],[.85,hand]],ink,.065);
    circle(.5,.29+shift,.19,'#ece1c8',ink,.045);
    if(guard){line([[.29,.24+shift],[.32,.08+shift],[.65,.09+shift],[.73,.25+shift]],ink,.045,true,'#aa929b');line([[.26,.25+shift],[.74,.26+shift]],ink,.05);}
    else {line([[.25,.22],[.35,.07],[.64,.08],[.78,.24]],ink,.05,true,'#7b9472');line([[.2,.24],[.82,.25]],ink,.055);}
    circle(.46,.3+shift,.025,ink);circle(.59,.3+shift,.025,ink);
    line([[.46,.36+shift],[.51,.37+shift],[.54,.35+shift]],'#7f654f',.024);
    line([[.35,.48+shift],[.40,.60+shift],[.41,.73+shift]],'#fff0cf90',.033);
    if(!guard) line([[.34,.44],[.29,.53],[.22,.56]],'#a66d57',.055);
    if(trapped) {ctx.strokeStyle='#8e767e';ctx.lineWidth=.055;ctx.beginPath();ctx.arc(.5,.1,.3,-Math.PI/2,-Math.PI/2+Math.PI*2*p.trapped/E.TRAP_TICKS);ctx.stroke();}
    ctx.restore();
  }
  function draw() {
    if(!ctx)return;
    ctx.setTransform(dpr*pixels,0,0,dpr*pixels,0,0);ctx.clearRect(0,0,23,17);ctx.lineCap='round';ctx.lineJoin='round';
    const tileKey = [state.level.id,state.level.detour,canvas.width,canvas.height,...state.holes.map(h=>h.x+','+h.y)].join(':');
    if(tileKey!==cached){
      const screen=ctx;
      ground.width=canvas.width;ground.height=canvas.height;
      ctx=ground.getContext('2d');ctx.setTransform(dpr*pixels,0,0,dpr*pixels,0,0);
      ctx.lineCap='round';ctx.lineJoin='round';
      for(let y=0;y<17;y++)for(let x=0;x<23;x++) drawTile(E.tile(state,x,y),x,y);
      ctx=screen;cached=tileKey;
    }
    ctx.save();ctx.resetTransform();ctx.drawImage(ground,0,0);ctx.restore();
    mechanism();
    for(const h of state.holes) {
      ctx.fillStyle='#c5b296';ctx.globalAlpha=.18;ctx.fillRect(h.x+.03,h.y+.03,.94,.94);ctx.globalAlpha=1;
      line([[h.x+.06,h.y+.04],[h.x+.06,h.y+.95],[h.x+.94,h.y+.94],[h.x+.94,h.y+.04]],'#a28d72',.04);
      for(let k=0;k<4;k++){ctx.fillStyle=k<h.left/E.HOLE_TICKS*4?'#ad9b7a':'#e7dfcd';ctx.fillRect(h.x+.18+k*.17,h.y+.88,.12,.045);}
    }
    if(walk){
      ctx.setLineDash([.15,.18]);line(walk.points,'#306f62',.099);ctx.setLineDash([]);
      circle(walk.target.x+.5,walk.target.y+.5,.54,null,'#306f62',.09);
    }else if(hintTrail&&state.tick<hintTrail.until) {
      if(hintTrail.full){ctx.setLineDash([.15,.18]);line(hintTrail.points,'#306f62',.099);ctx.setLineDash([]);}
      const p=hintTrail.target;circle(p.x+.5,p.y+.5,.59,null,'#306f62',.088);
    }
    for(const pos of state.gold) {
      const [x,y]=pos.split(',').map(Number);
      if (scenery.jewel?.naturalWidth) {
        circle(x+.5,y+.5,.43,'#fff9daaa');
        ctx.drawImage(scenery.jewel, x + .056, y + .085, .89, .81);
        continue;
      }
      line([[x+.5,y+.25],[x+.76,y+.48],[x+.5,y+.78],[x+.24,y+.48]],'#a48348',.05,true,'#ddbf77');
      line([[x+.5,y+.29],[x+.48,y+.69]],'#f6e7b9',.035);line([[x+.25,y+.48],[x+.73,y+.48]],'#b99856',.025);
    }
    state.guards.forEach((g,i)=>drawActor(g,true,i));drawActor(state.player,false);
    if(spark&&!reduced.matches&&state.tick-spark.tick<5){
      const age=(state.tick-spark.tick+movement)/5;
      ctx.save();ctx.globalAlpha=1-age;ctx.translate(spark.x+.5,spark.y+.5);
      for(let i=0;i<7;i++){ctx.rotate(.898);line([[.45+age,0],[.72+age,0]],spark.color,.084);}
      ctx.restore();
    }
  }
  function resetVisuals(){
    hintTrail=null;prior=state;movement=1;spark=null;facing=1;
    notice={key:state.level.chapter>5?'terrain':'statusStart',until:state.tick+55};
  }
  function checkpoint(){return {state,tape,history,modal,notice,hintTrail};}
  function unpack(back){
    state=back.state;tape=back.tape;history=back.history;
    resetVisuals();notice=back.notice;hintTrail=back.hintTrail;
  }
  function begin(level,training=practice){
    stopLoop();
    if(training&&!practice)savedJourney=checkpoint();
    if(!training)savedJourney=null;
    practice=training;state=E.createState(level);tape={start:state,trace:''};history=[];
    resetVisuals();
    if(!practice){hasJourney=true;save();}
    resume();
  }
  function leavePractice(){
    const back=savedJourney;practice=false;savedJourney=null;unpack(back);
    if(!hasJourney)showModal('welcome');else showModal(state.status==='running'?'pause':state.status==='lost'?'lost':state.level.id===levels.length?'complete':'won');
  }
  function rewind(){
    const count=history.length;
    state=history[0];history=[];tape.trace=tape.trace.slice(0,-count);
    if(state.tick<tape.start.tick)tape={start:state,trace:''};
    resetVisuals();resume();
  }
  function watch(demo){
    const start=demo?E.createState(state.level):tape.start;
    const routes=state.level.detour?window.LadderDetourRoutes:window.LadderRoutes;
    film={trace:demo?routes[state.level.id-1]:tape.trace,cursor:0,speed:1,back:checkpoint()};
    state=start;resetVisuals();resume();
  }
  function endFilm(take=false){
    const back=film.back, here=state;
    film=null;stopLoop();unpack(back);
    if(take&&here.status==='running'){
      if(!practice)savedJourney=back;
      practice=true;state=here;tape={start:state,trace:''};history=[];resetVisuals();resume();
    }else showModal(back.modal||'pause');
  }
  function resume(){
    if(!practice&&!film)hasJourney=true;
    if(state.status==='lost'){showModal('lost');return;}
    if(state.status==='won'){showModal(state.level.id===levels.length&&!practice?'complete':'won');return;}
    modal=null;$('overlay').hidden=true;clearInputs();updateHUD();draw();canvas.focus({preventScroll:true});startLoop();
  }
  function paragraph(key,values,cls){
    const p=document.createElement('p');p.textContent=t(key,values);if(cls)p.className=cls;$('dialog-body').append(p);return p;
  }
  function button(key,handler,primary=false,inside=false){
    const b=document.createElement('button');b.textContent=t(key);b.dataset.command=key;
    if(primary)b.className='primary';
    b.addEventListener('click',handler);$(inside?'dialog-body':'dialog-actions').append(b);return b;
  }
  const inner=(k,h)=>button(k,h,false,true);
  function openHelp(){returnModal=modal||'pause';showModal('help');}
  function book(training=practice){bookPractice=training;bookDetour=training&&!!state.level.detour;bookParent=modal||'pause';showModal('levels');}
  function makeHint(side=false){
    const h=side?{target:state.level.blue,path:E.route(state,state.player,state.level.blue)}:E.hint(state);
    hintTrail=null;
    if(h?.path){
      let p={...state.player};const points=[[p.x+.5,p.y+.5]];
      for(const a of h.path){p=E.destination(state,p,a);points.push([p.x+.5,p.y+.5]);}
      hintTrail={points,target:h.target,until:state.tick+160,steps:h.path.length,side,full:false};
    }
    showModal('hint');
  }
  function showModal(kind){
    stopLoop();modal=kind;save();renderModal();updateHUD();draw();$('dialog').focus({preventScroll:true});
  }
  function showBook(){
    paragraph(bookPractice?'practiceNote':'chooseText',null,'subtle');
    const pages=bookDetour?levels.detours:levels;
    if(bookDetour)paragraph('blue',null,'counter');
    else paragraph('crystals',{n:progress.crystals.length},'counter');
    for(let chapter=1;chapter<=pages.length/5;chapter++){
      const title=document.createElement('h3');title.className='level-chapter';title.textContent=t('chapter'+chapter);$('dialog-body').append(title);
      const grid=document.createElement('div');grid.className='level-grid';
      for(let i=(chapter-1)*5;i<chapter*5;i++){
        const l=pages[i],b=document.createElement('button'),done=!bookDetour&&progress.completed.includes(l.id);
        b.textContent=l.id;b.dataset.level=l.id;b.disabled=!window.BooplandFeed&&!bookPractice&&l.id>progress.completed.length+1;
        b.setAttribute('aria-label',t(b.disabled?'locked':'levelChoice',{n:l.id})+(done?' · '+t('cleared'):'')+(!bookDetour&&progress.crystals.includes(l.id)?' · '+t('gemGot'):''));
        if(done)b.classList.add('done');if(l===state.level)b.classList.add('current');
        if(!bookDetour&&progress.crystals.includes(l.id))b.classList.add('crystal');
        if(!bookDetour&&progress.best[l.id]){
          const v=document.createElement('small');v.textContent=formatTime(progress.best[l.id]);b.append(v);
          b.title=t('best',{time:v.textContent});
        }
        b.addEventListener('click',()=>begin(l,bookPractice));grid.append(b);
      }
      $('dialog-body').append(grid);
    }
    button('close',()=>showModal(bookParent),true);
    if(bookPractice)button(bookDetour?'original':'detour',()=>{
      bookDetour=!bookDetour;renderModal();
      $('dialog-actions').querySelector('[data-command="'+(bookDetour?'original':'detour')+'"]').focus({preventScroll:true});
    });
    if(!practice)button(bookPractice?'campaign':'practice',()=>{bookDetour=false;bookPractice=!bookPractice;renderModal();});
    else button('returnRun',leavePractice);
    if(state.level.id>10)$('dialog-body').querySelector('.current')?.scrollIntoView({block:'center'});
  }
  function renderModal(){
    $('overlay').hidden=false;$('dialog-body').replaceChildren();$('dialog-actions').replaceChildren();
    $('dialog').dataset.kind=modal;$('dialog-body').scrollTop=0;
    setText('dialog-eyebrow',t(state.level.detour?'detour':'chapter'+state.level.chapter)+' · '+t('level',{n:state.level.id,total:currentBook().length}));
    const heading={welcome:'title',pause:'paused',help:'howTitle',levels:bookDetour?'detour':bookPractice?'practice':'levels',lost:'loseTitle',won:'wonTitle',complete:'finishTitle',hint:'tipTitle',endFilm:'finishReplay'};
    setText('dialog-title',t(heading[modal]));
    if(modal==='welcome'){
      paragraph('goal',null,'goal');paragraph('quick');paragraph('rule4');
      if(state.level.plate){paragraph('plate');paragraph('blue');}
      if(progress.completed.length)paragraph('progress',{n:progress.completed.length},'subtle');
      button(hasJourney?'continueJourney':'start',()=>{hasJourney=true;resume();},true);
      button('help',openHelp);button('levels',()=>book(false));button('practice',()=>book(true));
    }else if(modal==='pause'&&film){
      paragraph('screening',null,'goal').textContent+=' · '+formatTime(film.cursor)+' / '+formatTime(film.trace.length);
      button('resume',resume,true);button('take',()=>endFilm(true));button('leaveReplay',()=>endFilm());
    }else if(modal==='endFilm'){
      paragraph('wonText',{time:formatTime(state.tick),digs:state.digs,rescues:state.rescues},'goal');
      if(state.status==='lost')paragraph(state.reason);
      button('leaveReplay',()=>endFilm(),true);
    }else if(modal==='pause'){
      paragraph(practice?'practiceNote':'pausedText');paragraph('goal',null,'goal');
      if(practice&&history.length)inner('rewind',rewind);
      if(tape.trace)inner('replay',()=>watch(false));
      inner('demo',()=>watch(true));
      if(practice)inner('returnRun',leavePractice);
      if(state.level.plate){paragraph('plate');paragraph('blue');paragraph('terrain');paragraph('patrol');}
      button('resume',resume,true);button('retry',()=>begin(state.level));button('help',openHelp);button('levels',()=>book());
    }else if(modal==='help'){
      const list=document.createElement('ol');list.className='rules';
      for(let i=1;i<=6;i++){const li=document.createElement('li');li.textContent=t('rule'+i);list.append(li);}
      $('dialog-body').append(list);paragraph('keys',null,'subtle');
      paragraph('newRules',null,'goal');
      for(const k of ['plate','blue','terrain','patrol','practiceNote'])paragraph(k);
      button('close',()=>showModal(returnModal),true);
    }else if(modal==='levels')showBook();
    else if(modal==='lost'){
      paragraph(state.reason==='buried'?'buried':'caught');paragraph('rescueText',null,'subtle');
      if(tape.trace)inner('replay',()=>watch(false));
      inner('demo',()=>watch(true));
      if(practice)inner('returnRun',leavePractice);
      if(practice&&history.length)button('rewind',rewind,true);
      button('retry',()=>begin(state.level),!practice);
      button('rescue',()=>{state=E.rescue(state);tape={start:state,trace:''};history=[];resetVisuals();notice={key:'statusRescued',until:state.tick+35};save();resume();});
      button('help',openHelp);
    }else if(modal==='won'||modal==='complete'){
      paragraph('wonText',{time:formatTime(state.tick),digs:state.digs,rescues:state.rescues},'goal');
      if(state.level.blue)paragraph(state.blue?'gemGot':'blue',null,'counter');
      if(!practice){
        paragraph('progress',{n:progress.completed.length});
        paragraph('best',{time:formatTime(progress.best[state.level.id]||state.tick)},'subtle');
      }else paragraph('practiceNote');
      if(tape.trace)inner('replay',()=>watch(false));
      if(modal==='complete')paragraph('finishText');
      if(practice)button('returnRun',leavePractice,true);
      if(state.level.id<currentBook().length)button('next',()=>begin(currentBook()[state.level.id]),!practice);
      else button('levels',()=>book(),true);
      button('retry',()=>begin(state.level));
    }else if(modal==='hint'){
      if(E.mode(state,state.player)==='hole')paragraph('tipEscape');
      else if(!hintTrail)paragraph('tipNoPath');
      else paragraph(hintTrail.side?'blue':hintTrail.target===state.level.plate?'platePath':state.gold.length?'tipText':'tipExit',{steps:hintTrail.steps});
      paragraph('tipWarning',null,'subtle');
      if(state.level.plate){paragraph('plate');paragraph('patrol');}
      if(hintTrail){
        inner('target',resume);
        inner('trail',()=>{hintTrail.full=true;resume();});
      }
      if(state.level.blue&&!state.blue&&!hintTrail?.side)inner('side',()=>makeHint(true));
      inner('demo',()=>watch(true));
      button('resume',()=>{if(hintTrail)hintTrail.full=true;resume();},true);button('help',openHelp);
    }
    if(!canSave)paragraph('saveUnavailable',null,'subtle');
    I.apply($('dialog'));
  }
  $('pause').addEventListener('click',()=>modal?resume():showModal('pause'));
  $('hint').addEventListener('click',()=>makeHint());
  $('book').addEventListener('click',()=>book());
  $('stop-film').addEventListener('click',()=>endFilm());
  $('take').addEventListener('click',()=>endFilm(true));
  $('speed').addEventListener('click',()=>{film.speed=film.speed===2 ? .5 : film.speed*2;updateHUD();});
  const keyActions={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',arrowdown:'down',s:'down',z:'digLeft',q:'digLeft',x:'digRight',e:'digRight'};
  window.addEventListener('keydown',event=>{
    const k=event.key.toLowerCase();
    if(k==='tab'&&modal){
      const focusable=[...$('dialog').querySelectorAll('button:not(:disabled),a[href]')],first=focusable[0],last=focusable.at(-1);
      if(event.shiftKey&&(document.activeElement===first||document.activeElement===$('dialog'))){event.preventDefault();last?.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}return;
    }
    if(event.ctrlKey||event.altKey||event.metaKey)return;
    if((k===' '||k==='escape')&&!event.repeat){
      if(k===' '&&event.target.closest?.('button,a,select,input,textarea'))return;
      event.preventDefault();
      if(!modal)showModal('pause');
      else if(modal==='pause'||modal==='hint')resume();
      else if(modal==='help')showModal(returnModal);
      else if(modal==='levels')showModal(bookParent);
      else if(modal==='endFilm')endFilm();
      return;
    }
    if(modal||film)return;
    const a=keyActions[k];if(a){event.preventDefault();if(!event.repeat)press('k:'+k,a);}
  });
  window.addEventListener('keyup',event=>{
    const k=event.key.toLowerCase();if(keyActions[k])release('k:'+k);
  });
  const buttons=[...document.querySelectorAll('[data-action]')];
  buttons.forEach(b=>{
    b.addEventListener('pointerdown',e=>{
      if(modal||film||e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);press('p:'+e.pointerId,b.dataset.action);
    });
    b.addEventListener('pointermove',e=>{
      const id='p:'+e.pointerId;
      if(!inputs.has(id)||e.pointerType!=='touch'||b.closest('.dig-pad'))return;
      const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.dpad button');
      if(hit&&hit.dataset.action!==inputs.get(id)){release(id,true);press(id,hit.dataset.action);}
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{
      const id='p:'+e.pointerId;if(inputs.has(id))release(id,type!=='pointerup');
    });
    b.addEventListener('click',e=>{if(!modal&&!film&&e.detail===0){press('access',b.dataset.action);release('access');}});
  });
  window.addEventListener('blur',()=>{clearInputs();if(!modal&&state.status==='running')showModal('pause');});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(!modal&&state.status==='running')showModal('pause');else stopLoop();}});
  window.addEventListener('pagehide',()=>{save();stopLoop();});
  window.addEventListener('pageshow',event=>{if(event.persisted){if(!modal)showModal('pause');fit();}});
  window.addEventListener('boopland:languagechange',()=>{updateHUD();if(modal)renderModal();draw();});
  if(window.ResizeObserver)new ResizeObserver(fit).observe($('canvas-box'));else window.addEventListener('resize',fit);
  // Read-only inspection helps automated browser tests check the actual running game.
  window.LadderGame=Object.freeze({inspect:()=>({state:E.snapshot(state),modal,loopActive:frameId!==null,completed:[...progress.completed],crystals:[...progress.crystals],practice,playback:film?.cursor??null,canSave})});
  I.apply();updateHUD();fit();showModal('welcome');
})();
