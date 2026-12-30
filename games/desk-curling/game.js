(() => {
  'use strict';
  // An entry script may have failed. The common loader owns the retry UI.
  if (!window.DeskCurling || !window.BooplandI18n) return;
  const {rink, clamp, launchPoint, measure, distance, surfaces, travel, hz,
    guide, shoot, books:original, relay, relayProgress, judge, choose, settle} = window.DeskCurling;
  const books={...original,relay};
  const $ = id => document.getElementById(id);
  const t = (key, args) => BooplandI18n.t('deskCurling.' + key, args);
  const name = team => t(team ? 'moon' : 'sun');
  const bird = (i,happy=false) => {
    const node = $('bird').content.firstElementChild.cloneNode(true);
    node.classList.add('lv'+i);
    node.classList.toggle('happy',happy);
    return node;
  };
  const svg = (tag, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const k in attrs) el.setAttribute(k,attrs[k]);
    return el;
  };
  function el(tag,text,cls='') {
    const node = document.createElement(tag);
    node.className=cls;
    node.textContent=text;
    return node;
  }
  const court=$('rink'), world=$('world'), angle=$('angle'), power=$('power');
  const dialog=$('dialog'), layer=$('stones'), flick=$('flick'), sheet=$('body');
  const key='boopland:desk-curling:v1';
  const slots=['solo0','solo1','solo2','duo','cup','train','puzzle','relay'];
  const fresh = () => ({round:0, first:0, points:[0,0], id:0, shots:[]});
  const blank = () => ({slot:'solo0', games:{}, train:{}, puzzle:{}, relay:{}, cups:0});
  const integer = (x,max) => Number.isInteger(x) && x>=0 && x<=max;
  const validShot = a => Array.isArray(a) && a.length===2 && Number.isFinite(a[0]) && integer(a[0]*2+70,140)
    && integer(a[1],100) && a[1]>=20;
  let storageOK=true;
  function read() {
    const clean=blank();
    try {
      const data=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key));
      if (!data) return clean;
      if (slots.includes(data.slot)) clean.slot=data.slot;
      if (integer(data.cups,1e7)) clean.cups=data.cups;
      for (const mode of Object.keys(books)) {
        books[mode].forEach((l,i)=>{
          const a=data[mode]?.[i];
          if (validShot(a) && judge(l,shoot(l.initial,0,...a,surfaces[l.surface],true)).success) clean[mode][i]=a;
        });
      }
      for (const id of slots) {
        const g=data.games?.[id];
        if (!g || !integer(g.round,1e7) || !integer(g.id,books[id] ? books[id].length-1 : id==='cup'?2:0)) continue;
        if (!Array.isArray(g.points) || g.points.length!==2 || !g.points.every(p=>integer(p,id==='cup'?1:g.round))
            || g.points[0]+g.points[1]>g.round || (books[id] && g.round)) continue;
        if (!Array.isArray(g.shots) || g.shots.length>(books[id]?1:6) || !g.shots.every(validShot)) continue;
        clean.games[id]={round:g.round, first:id==='cup' && g.first===1 ? 1 : 0, points:g.points, id:g.id, shots:g.shots};
        if (validShot(g.pending) && g.shots.length<(books[id]?1:6)) clean.games[id].pending=g.pending;
      }
    } catch (e) { if (!(e instanceof SyntaxError)) storageOK=false; }
    return clean;
  }
  const data=read();
  function save() {
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(data)); storageOK=true; }
    catch { storageOK=false; }
  }

  let game,mode,level,ai,surface,friction,history,stones,result,verdict;
  let motion=null, timer=0, raf=0, panel='', gesture=null;
  const end = () => history.length===(level?1:6);
  const turn = () => level ? 0 : (game.first+game.round+history.length)%2;
  const automatic = () => !end() && ai!==null && turn()===1;
  const ready = () => !motion && !end() && !automatic() && !dialog.open;

  const last = () => history.at(-1);
  const tips = {
    relay:[0,-12,-13,0,3,-5,-14,5,1,-4,-14,7,-2,10,2],
    train:[0,-11,9,19,0,0,-1,0,-7],
    puzzle:[0,3,0,5.5,-4.5,-.5,-.5,-3,-5.5,2,-1,-1]
  };
  function resetAim(a=0,p=74){angle.value=a;power.value=p;}
  function load(slot=data.slot) {
    stop();
    motion=null;
    data.slot=slot;
    game=data.games[slot]??=fresh();
    mode=slot.startsWith('solo')?'solo':slot;
    level=books[mode]?.[game.id];
    ai=mode==='solo'?Number(slot.at(-1)):mode==='cup'?game.id:null;
    surface=level?.surface ?? (mode==='cup'?game.id:0);
    friction=surfaces[surface];
    history=[];
    stones=level?.initial||[];
    for (const [a,p] of game.shots) {
      const shot=shoot(stones,turn(),a,p,friction,true);
      history.push(shot);
      stones=shot.stones;
    }
    resetAim();
    evaluate(false);
    if(game.pending){
      const shot=shoot(stones,turn(),...game.pending,friction,true);
      motion={shot,replay:false,index:0,time:0,ticks:0};
    }
    save();
    render();
    resume();
  }
  function evaluate(credit) {
    verdict=end() && level ? judge(level,last()) : null;
    result=settle(mode,game.points,end()?measure(stones).winner:null,game.id);
    if (!credit) return;
    if (result.champion) data.cups++;
    if (verdict?.success) {
      const old=data[mode][game.id];
      if (!old || quality(last())>quality(shoot(level.initial,0,...old,friction,true))) {
        data[mode][game.id]=game.shots[0];
      }
    }
  }
  function quality(shot) {
    const r=judge(level,shot);
    return level.count?r.counted.length*1000-r.counted.reduce((sum,s)=>sum+distance(s),0):-r.miss;
  }
  function proceed(retry=false) {
    const previous=game.shots[0];
    if (level) {
      game.shots=[];
      if (!retry && verdict.success) {
        if (++game.id===books[mode].length) {
          game.id=0;
          load();
          show(mode);
          return;
        }
      }
    } else if (result.series) {
      data.games[data.slot]=fresh();
      if(result.lost) data.games[data.slot].first=1-game.first;
      data.games[data.slot].id=result.advance?game.id+1:result.lost?game.id:0;
    } else {
      game.round++;
      game.points=result.tally;
      game.shots=[];
    }
    load();
    if (level && retry) {resetAim(...previous);drawGuide();}
  }

  const spot = (x,y,r,stroke,fill='none',dash='') =>
    svg('circle',{cx:x,cy:y,r,stroke,fill,'stroke-width':2,'stroke-dasharray':dash});
  function cap(id,x,y,spin=0) {
    const node=svg('g',{transform:'translate('+x+' '+y+')'});
    node.append(svg('ellipse',{cx:1,cy:3,rx:19,ry:18,fill:'#67462652'}),
      svg('image',{href:id?'moon.webp':'sun.webp',x:-19,y:-19,width:38,height:38,transform:'rotate('+spin+')'}));
    return node;
  }
  function numberRelay(node,i,progress) {
    if(level?.rule!=='relay' || i>=level.length)return node;
    const badge=svg('g',{'class':'relay-order'});
    const number=svg('text',{x:0,y:8,'text-anchor':'middle','font-size':24,'font-weight':800,fill:'white'});
    number.textContent=i+1;
    badge.append(spot(0,0,15,'#fff2ca',i<progress?'#357050':'#8a451e'),number);
    node.append(badge);
    return node;
  }
  function drawBoard() {
    const targets=$('goal'), marks=$('measurement');
    targets.replaceChildren();marks.replaceChildren();layer.replaceChildren();
    $('effects').replaceChildren();$('tracks').replaceChildren();
    const from=launchPoint(motion ? motion.shot.stones.slice(0,-1) : stones);
    $('launch-mark').setAttribute('transform','translate('+from.x+' '+from.y+')');
    $('launch-mark').style.opacity=motion||end()?0:1;
    if (level) {
      const {x=657,y=202,radius=103}=level;
      targets.append(spot(x,y,radius,'#365f3f','#a2ca673d','6 4'));
      if (radius<103) targets.append(spot(x,y,4,'#3f653b','#fffade'));
    }
    if (motion) {
      motion.nodes=motion.shot.stones.map((s,i)=>numberRelay(cap(s.team,0,0),i,0));
      layer.append(...motion.nodes);
      drawFrame();
      return;
    }
    const leaders=level && verdict ? (level.count ? verdict.counted : [stones[level.rule==='relay'?level.length-1:['raise','chain'].includes(level.rule)?stones.length-2:stones.length-1]]) : measure(stones).leaders;
    for (const s of stones) {
      if (s.removed) continue;
      if (leaders.includes(s) && (!level || end())) {
        const x=level?.x??657,y=level?.y??202;
        marks.append(svg('path',{d:'M'+x+' '+y+'L'+s.x+' '+s.y}),spot(s.x,s.y,24,'#3a6142','#ffffce40','5 4'));
      }
      layer.append(numberRelay(cap(s.team,s.x,s.y,s.spin),stones.indexOf(s),level?.rule==='relay' && last()?relayProgress(level,last()):0));
    }
    if (!end()) layer.append(cap(turn(),from.x,from.y));
    if (last()) drawTracks(last(),last().frames.length-1,true);
  }
  function drawGuide() {
    const degrees=+angle.value, p=+power.value;
    $('angle-value').textContent=(degrees>0?'+':'')+degrees+'°';
    $('power-value').textContent=p+'%';
    const group=$('guide');
    group.style.display=motion||end()||automatic()?'none':'';
    if (group.style.display==='none') return;
    const info=guide(stones,degrees,p,friction);
    const from=launchPoint(stones);
    group.setAttribute('transform','translate('+from.x+' '+from.y+') rotate('+degrees+')');
    const l=info.length, color=info.type==='out'?'#ab4932':info.hit?'#a25b2c':'#426652';
    const tip=Math.min(150,Math.max(28,l-22));
    group.replaceChildren(svg('path',{d:'M22 0H'+Math.max(22,l-18),stroke:color,'stroke-width':2.5,'stroke-dasharray':'4 8'}),
      svg('path',{d:'M'+(tip-9)+' -6L'+tip+' 0l-9 6',stroke:color,'stroke-width':3.6}),
      spot(l,0,18,color,'#fdf7d459','5 3'));
    if (info.hit) {
      const dir=Math.atan2(info.hit.y-info.y,info.hit.x-info.x)*180/Math.PI;
      group.append(svg('path',{transform:'translate('+l+' 0) rotate('+(dir-degrees)+')',d:'M56 0h25m-7-6 7 6-7 6',stroke:color,'stroke-width':3}));
    } else if(info.type==='out') {
      group.append(svg('path',{d:'M'+(l-8)+' -8l16 16m0-16-16 16',stroke:color,'stroke-width':3}));
    }
    $('readout').textContent=t(info.type)+' · '+Math.round(l);
  }

  function drawTracks(shot,index,still=false) {
    const paths=[];
    for (let id=0;id<shot.stones.length;id++) {
      if (!shot.trace.travel[id]) continue;
      let d='';
      for(let j=still?0:Math.max(0,index-38);j<=index;j+=still?6:3){
        const point=shot.frames[j][id];
        if(point) d+=(d?'L':'M')+point[0].toFixed(1)+' '+point[1].toFixed(1);
      }
      paths.push(svg('path',{d,stroke:shot.stones[id].team?'#326786':'#be5c38',fill:'none',opacity:still?.44:.68,
        'stroke-width':still?2:4,'stroke-dasharray':still?'3 6':'','stroke-linecap':'round'}));
    }
    for (const hit of shot.trace.hits) if (hit.tick<=index+1) paths.push(spot(hit.x,hit.y,4,'#9e6441','#ffdb95'));
    for (const [id,edge] of shot.trace.edges) if (edge.tick<=index+1) {
      const gone=still?shot.stones[id].removed:!shot.frames[index][id];
      const x=gone?clamp(shot.stones[id].x,rink.left,rink.right):edge.x;
      const y=gone?clamp(shot.stones[id].y,rink.top,rink.bottom):edge.y;
      paths.push(spot(x,y,10,gone?'#b3492c':'#546741','#fff6d9ac'));
      if(gone)paths.push(svg('path',{d:'M'+(x-6)+' '+(y-6)+'l12 12m0-12-12 12',stroke:'#b3492c','stroke-width':2.8}));
    }
    $('tracks').replaceChildren(...paths);
  }
  function drawFrame() {
    const {shot,index}=motion, frame=shot.frames[index];
    frame.forEach((s,id)=>{
      const node=motion.nodes[id];
      node.style.display=s?'':'none';
      if (!s) return;
      node.setAttribute('transform','translate('+s[0]+' '+s[1]+')');
      node.querySelector('image').setAttribute('transform','rotate('+s[2]+')');
      if(level?.rule==='relay' && id<level.length && id<relayProgress(level,shot,index))
        node.querySelector('.relay-order circle').setAttribute('fill','#357050');
    });
    drawTracks(shot,index);
    $('effects').replaceChildren();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const hit of shot.trace.hits) {
        const f=(index-hit.tick)/60;
        if (f<0 || f>1) continue;
        const burst=svg('g',{opacity:1-f,transform:'translate('+hit.x+' '+hit.y+') scale('+(f+.5)+')'});
        for(let j=0;j<7;j++) burst.append(svg('path',{d:'M0 -16v-12',transform:'rotate('+(51*j)+')',stroke:'#ae6d29','stroke-width':3,'stroke-linecap':'round'}));
        $('effects').append(burst);
      }
    }
    $('readout').textContent=shot.angle+'° · '+shot.power+'%   ↝ '+Math.round(frame.at(-1)?.[3]||0);
  }

  const modeTitle = () => t(mode)+(level?' '+(game.id+1):mode==='cup'?' '+(game.id+1)+'/3':'');
  const objective = l => (l.count?t('count',{n:l.count}):t('land',{n:l.radius}))+
    (['count','land'].includes(l.rule)?'':' · '+t(l.rule));
  const num = (d,digits=3) => Number.isFinite(d)?Number(d.toFixed(digits)).toString():'—';
  function feedback(shot) {
    const lost=shot.stones.filter((s,id)=>s.removed && shot.frames[0][id]).length;
    const edges=shot.trace.edges.size-lost;
    return [shot.trace.hits.length?t('hit')+' ×'+shot.trace.hits.length:'',
      edges?t('edge')+' ×'+edges:'',lost?t('out')+' ×'+lost:'',
      !lost && !edges && !shot.trace.hits.length?t('gap')+' '+num(distance(shot.stones.at(-1))):''].filter(Boolean).join(' · ');
  }

  function render() {
    const done=end()&&!motion;
    const current=motion?motion.shot.team:turn();
    const auto=!motion && automatic();
    const winner=measure(stones).winner;
    const prev=last();
    $('mode-name').textContent=modeTitle();
    $('surface').textContent=t('surface'+surface)+' · '+friction;
    $('ledger').textContent=t('ledger')+(history.length?' '+history.length:'');
    for (const [i,box] of [$('sun-team'),$('moon-team')].entries()) {
      const used=history.filter(s=>s.team===i).length+Number(motion && !motion.replay && current===i);
      box.querySelector('.points').textContent=level?(i===0?Object.keys(data[mode]).length:books[mode].length):result.tally[i];
      box.querySelector('.pips').textContent=level?'':'●'.repeat(3-used)+'○'.repeat(used);
      box.classList.toggle('challenge',!!level);
      box.classList.toggle('active',done?(level?i===0&&verdict.success:winner===i):current===i);
      box.querySelector('.bird')?.remove();
      const label=box.querySelector('div span');
      label.removeAttribute('data-i18n');
      label.textContent=level?t(i?'total':'passed'):i && ai!==null?t('ai'+ai):name(i);
      if (i===1 && ai!==null) box.prepend(bird(ai,done && winner===1));
      if (i===0 && done && (result.champion || verdict?.success)) box.prepend(bird(2,true));
    }
    let title,note,action=t('flick');
    const args={team:name(current),n:Math.floor(history.length/2)+1};
    $('retry').hidden=!(done && verdict?.success);
    $('retry').textContent=t('retry');
    $('sliders').hidden=done;
    $('summary').hidden=!done;
    $('summary').textContent='';
    if (motion) {
      title=motion.replay?t('replay')+' ×½':t('moving',args);
      note=t('speed')+' ↝';
      action=motion.replay?t('skip'):t('moving',args);
    } else if (done) {
      title=level?t(verdict.success?'success':'failed'):winner===null?t('draw'):t('won',{team:name(winner)});
      note=level?objective(level):feedback(prev);
      if (level) {
        $('summary').textContent=(level.count?t('score')+' '+verdict.counted.length+'/'+level.count:
          t('gap')+' '+num(verdict.miss)+' / '+level.radius)+
          (level.rule==='relay'?' · '+t('relay')+' '+relayProgress(level,prev)+'/'+level.length:
          ['land','count'].includes(level.rule)?'':' · '+t(level.rule)+(verdict.extra?' ✓':' ×'));
        action=t(verdict.success?game.id+1===books[mode].length?'levels':'next':'retry');
      } else {
        if(result.champion) title=t('champion');
        if(result.advance) title=t('advance');
        if(result.lost) title=t('lost');
        $('summary').textContent=t('tally',{a:result.tally[0],b:result.tally[1]});
        action=t(result.advance?'next':result.champion?'newCup':result.lost?'retry':'again');
      }
      $('readout').textContent=(level?feedback(prev):t('gap')+' '+num(Math.min(...stones.map(s=>distance(s)))));
    } else {
      title=level?objective(level):auto?t('thinking'):t(history.length===5?'lastTurn':'turn',args);
      note=level?.rule==='relay'?t('relayEnd',{n:level.length}):level?t('single'):prev?feedback(prev):mode==='cup'?t('cupGoal'):t('intro');
      if (game.round>0 && !level) title=(game.round+1)+' · '+title;
      if (auto) action=t('thinking');
    }
    $('status').textContent=title;
    $('note').textContent=note;
    flick.disabled=auto || !!motion && !motion.replay;
    flick.textContent=action;
    for (const control of document.querySelectorAll('.adjust input,.adjust button')) {
      control.disabled=auto || !!motion;
      if(control.dataset.step) control.setAttribute('aria-label',t(control.parentNode.querySelector('input').id)+(control.dataset.step==='1'?' +':' −'));
    }
    drawBoard();drawGuide();
    if (dialog.open) fill();
  }

  function stop() {
    clearGesture();
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    timer=raf=0;
    if (motion) motion.time=0;
  }
  function finish() {
    const {shot,replay}=motion;
    stop();
    motion=null;
    if (!replay) {
      delete game.pending;
      game.shots.push([shot.angle,shot.power]);
      history.push(shot);
      stones=shot.stones;
      evaluate(true);
      save();
      resetAim();
    }
    render();resume();
  }
  function animate(now) {
    raf=0;
    if(!motion || dialog.open || document.hidden) return;
    if (motion.time) motion.ticks+=Math.min(now-motion.time,75)*hz*(motion.replay?.0005:.001);
    motion.time=now;
    motion.index=Math.floor(motion.ticks);
    if(motion.index>=motion.shot.frames.length) return finish();
    drawFrame();
    raf=requestAnimationFrame(animate);
  }
  function play(shot,replay=false) {
    stop();
    motion={shot,replay,index:0,time:0,ticks:0};
    if(!replay){game.pending=[shot.angle,shot.power];save();}
    render();
    resume();
  }
  function resume() {
    if(document.hidden || dialog.open || raf || timer) return;
    if(motion) raf=requestAnimationFrame(animate);
    else if(automatic()) timer=setTimeout(()=>{
      timer=0;
      if(document.hidden || dialog.open || !automatic()) return;
      const choice=choose(stones,1,ai,friction);
      play(shoot(stones,1,choice.angle,choice.power,friction,true));
    },850);
  }
  function launch() {
    if (dialog.open || (!motion && automatic()) || (motion && !motion.replay)) return;
    if (motion) return finish();
    if (end()) return proceed(level && !verdict.success);
    play(shoot(stones,turn(),+angle.value,+power.value,friction,true));
  }

  function boardPoint(event) {
    const matrix = world.getScreenCTM();
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  }

  function clearGesture() {
    if (!gesture) return;
    const id = gesture.id;
    gesture = null;
    court.classList.remove('swiping');
    if (court.hasPointerCapture(id)) court.releasePointerCapture(id);
  }

  function updateAim(event) {
    const point = boardPoint(event);
    const dx = point.x - gesture.from.x, dy = point.y - gesture.from.y;
    gesture.armed = false;
    if (dx <= 0) return;
    if (gesture.flick) {
      const travel = Math.hypot(dx, dy) * gesture.scale;
      if (dx * gesture.scale < 10) return;
      const fullStroke = clamp(180 * gesture.scale, 68, 160);
      power.value = String(clamp(Math.round(100 * travel / fullStroke), 20, 100));
      gesture.armed = true;
    }
    angle.value = String(clamp(Math.round(Math.atan2(dy, dx) * 360 / Math.PI)/2, -35, 35));
    drawGuide();
  }
  court.addEventListener('pointerdown', event => {
    if (!ready() || !event.isPrimary || event.button !== 0 || gesture) return;
    const start = boardPoint(event), origin=launchPoint(stones);
    const matrix = world.getScreenCTM();
    const scale = Math.hypot(matrix.a, matrix.b);
    const direct = Math.hypot(start.x - origin.x, start.y - origin.y) <= Math.max(27, 24 / scale);
    if (!direct && (start.x < rink.left || start.x > rink.right || start.y < rink.top || start.y > rink.bottom)) return;
    gesture = {id:event.pointerId, from:direct ? start : origin, flick:direct, scale, armed:false};
    court.setPointerCapture(event.pointerId);
    court.classList.toggle('swiping', direct);
    if (!direct) updateAim(event);
  });
  court.addEventListener('pointermove', event => {
    if (gesture?.id === event.pointerId) updateAim(event);
  });
  court.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    updateAim(event);
    const shoot = gesture.flick && gesture.armed;
    clearGesture();
    if (shoot) launch();
  });
  for (const name of ['pointercancel', 'lostpointercapture']) court.addEventListener(name, event => {
    if (gesture?.id === event.pointerId) clearGesture();
  });
  angle.addEventListener('input', drawGuide);
  power.addEventListener('input', drawGuide);
  // Some touch browsers deliver a complete tap after rotation but suppress its
  // compatibility click. Consume a primary in-bounds release once, even then.
  let tap=null, consumed=-Infinity;
  flick.addEventListener('pointerdown',e=>{
    if(e.isPrimary && e.pointerType==='mouse') consumed=-Infinity;
    if(e.pointerType==='touch' && e.isPrimary && !flick.disabled)
      tap={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  flick.addEventListener('pointercancel',e=>{if(e.pointerId===tap?.id)tap=null;});
  flick.addEventListener('pointerup',e=>{
    if(tap?.id!==e.pointerId) return;
    const start=tap;
    tap=null;
    if(flick.disabled || Math.hypot(start.x-e.clientX,start.y-e.clientY)>16 ||
       document.elementFromPoint(e.clientX,e.clientY)!==flick) return;
    consumed=performance.now();
    launch();
  });
  // A retry can move a slider under the finger. Suppress the synthetic mouse tap.
  flick.addEventListener('touchend',e=>{
    if (e.cancelable && performance.now()-consumed<550) e.preventDefault();
  },{passive:false});
  flick.addEventListener('click',e=>{
    if(e.detail && performance.now()-consumed<550) return;
    launch();
  });



  document.querySelectorAll('[data-step]').forEach(button=>{
    button.onclick=()=>{
      if(!ready())return;
      button.parentElement.querySelector('input').stepUp(+button.dataset.step);
      drawGuide();
    };
  });
  $('retry').onclick=()=>proceed(true);

  function option(id,title,sub,action,icon) {
    const b=el('button','','option');
    b.id=id;
    if(icon)b.append(icon);
    const box=el('div','');
    box.append(el('strong',title),el('small',sub));
    b.append(box,el('span','›'));
    b.onclick=action;
    sheet.append(b);
    return b;
  }
  function enter(id,n) {
    if (n!==undefined && data.games[id]?.id!==n) data.games[id]={...fresh(),id:n};
    dialog.close();
    load(id);
  }
  function list() {
    const entry=(id,sub,icon)=>{
      const g=data.games[id];
      const label=id.startsWith('solo')?'ai'+id.at(-1):id;
      const progress=g && (g.shots.length || g.round)?' · '+g.points.join('–')+' · '+g.shots.length+'/6':'';
      const b=option('go-'+id,t(label)+(id===data.slot?' ✓':''),sub+progress,()=>enter(id),icon);
      if(id===data.slot)b.classList.add('selected');
    };
    sheet.append(el('p',t('soloInfo')));
    for(let i=0;i<3;i++)entry('solo'+i,t('style'+i),bird(i));
    entry('duo',t('pair'),el('i','','pair'));
    entry('cup',t('series')+' · '+(data.games.cup?.id+1||1)+'/3 · ★ '+data.cups,bird(2,true));
    for(const id of Object.keys(books)) option('go-'+id,t(id),Object.keys(data[id]).length+' / '+books[id].length+' · '+t(id+'Info'),()=>show(id),el('i','',id));
    sheet.append(el('small',(window.BooplandFeed?.saveNote ?? t(storageOK?'saved':'volatile'))));
  }
  function levels(id) {
    sheet.append(el('p',t(id+'Info')));
    const grid=el('div','','levels');
    books[id].forEach((l,i)=>{
      const item=el('button','',data[id][i]?'cleared':'');
      item.id='level-'+i;
      item.append(el('b',(i+1)+(data[id][i]?' ✓':'')),el('small',l.rule==='relay'?t('relayEnd',{n:l.length}):objective(l)),el('small',t('surface'+l.surface)));
      item.onclick=()=>enter(id,i);
      grid.append(item);
    });
    sheet.append(grid);
  }
  function help() {
    sheet.append(el('p',t('instructions')),el('h3',t('surface'+surface)+' · '+friction),
      el('p',t('physics')),el('p',t('tie')));
    for (const id of [...Object.keys(books),'cup'])sheet.append(el('h3',t(id)),el('p',t(id==='cup'?'series':id+'Info')));
  }
  function ledger() {
    const scores=measure(stones);
    const order=stones.map((s,i)=>({s,i})).sort((a,b)=>distance(a.s)-distance(b.s));
    const who=i=>name(stones[i].team)+' #'+(i+1);
    if(level) {
      sheet.append(el('p',t(mode+'Info')),el('strong',objective(level)));
      if(verdict && !verdict.success) sheet.append(el('p',t('tip')+' '+tips[mode][game.id]+'°'));
      const best=data[mode][game.id];
      if(best) sheet.append(el('p',t('best')+' '+best[0]+'° · '+best[1]+'%'));
    } else {
      sheet.append(el('strong',t('round')+' '+(game.round+1)+' · '+t('tally',{a:game.points[0],b:game.points[1]})+
        (end()?' → '+result.tally.join('–'):'')));
      if(mode==='cup')sheet.append(el('p',t('series')+' · '+t('ai'+ai)+' · '+(game.id+1)+'/3'));
    }
    if(order.length) sheet.append(el('h3',t('gap')+' · '+t('tie')));
    for (const {s,i} of order) {
      const leads=level?level.count?verdict?.counted.includes(s):false:scores.leaders.includes(s);
      const item=el('div','',s.team?'ranking moon':'ranking sun');
      const icon=new Image();
      icon.src=s.team?'moon.webp':'sun.webp';icon.alt='';
      item.append(icon,el('span',who(i)),el('b',(leads?'◎ ':'')+(s.removed?t('out'):num(distance(s),5))));
      sheet.append(item);
    }
    sheet.append(el('h3',t('surface'+surface)+' · '+friction),el('p',t('physics')));
    for(let i=history.length-1;i>=0;i--){
      const shot=history[i];
      const lines=[t('range')+' '+num(travel(shot.power,friction))+' · '+t('actual')+' '+num(shot.trace.travel.at(-1))];
      for(const hit of shot.trace.hits) lines.push((hit.tick/hz).toFixed(2)+' s  ·  #'+(hit.i+1)+' ↔ #'+(hit.j+1)+'  ·  '+t('impulse')+' '+num(hit.impulse));
      for(const [id,edge] of shot.trace.edges) lines.push((edge.tick/hz).toFixed(2)+' s  ·  #'+(id+1)+' '+t('edge')+' ('+num(edge.x)+', '+num(edge.y)+')'+(shot.stones[id].removed?' → '+t('out'):' ✓'));
      const button=option('play-'+i,who(shot.stones.length-1)+'   '+shot.angle+'° · '+shot.power+'%    ▷ '+t('replay'),lines.join('\n'),()=>{
        dialog.close();
        play(shot,true);
      });
      button.disabled=!!motion;
    }
  }
  function fill() {
    sheet.replaceChildren();
    $('dialog-title').textContent=t(panel==='reset'?'restart':panel);
    $('cancel').hidden=panel!=='reset' && !books[panel];
    $('cancel').textContent=t(panel==='reset'?'cancel':'modes');
    $('confirm').textContent=t(panel==='reset'?'restart':panel==='rules'?'ok':'cancel');
    if(panel==='modes') list();
    else if(books[panel]) levels(panel);
    else if(panel==='rules') help();
    else if(panel==='ledger') ledger();
    else if(panel==='reset') sheet.append(el('p',t(level?'retry':mode==='cup'?'resetCup':'resetQuestion')));
    else sheet.append(bird(ai??0,true),el('p',modeTitle()+' · '+$('status').textContent),el('small',(window.BooplandFeed?.saveNote ?? t(storageOK?'saved':'volatile'))));
    sheet.scrollTop=0;
  }
  function show(id) {
    stop(); panel=id;
    fill();
    if(!dialog.open){dialog.showModal();sheet.scrollTop=0;}
    $('dismiss').focus();
  }
  $('confirm').onclick=()=>{
    dialog.close();
    if(panel==='reset') {
      const id=level?game.id:0;
      data.games[data.slot]={...fresh(),id};
      load();
    }
  };
  $('dismiss').onclick=()=>dialog.close();
  $('cancel').onclick=()=>panel==='reset'?dialog.close():show('modes');
  dialog.onclose=resume;
  $('mode').onclick=()=>show('modes');
  $('reset').onclick=()=>show('reset');
  $('pause').onclick=()=>show('pause');
  $('help').onclick=$('surface').onclick=()=>show('rules');
  $('ledger').onclick=()=>show('ledger');
  window.addEventListener('keydown',e=>{
    if(dialog.open || e.repeat || e.altKey || e.ctrlKey || e.metaKey)return;
    if(e.key==='Escape') {e.preventDefault();show('pause');}
    if(e.key==='Enter' && e.target.tagName==='INPUT')launch();
  });
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():resume());
  window.addEventListener('boopland:languagechange',render);
  new ResizeObserver(entries=>{
    clearGesture();
    const {width,height}=entries[0].contentRect, portrait=height>width;
    court.setAttribute('viewBox',portrait?'0 0 404 860':'0 0 860 404');
    world.setAttribute('transform',portrait?'translate(0 860) rotate(-90)':'');
  }).observe($('tabletop'));
  if (window.BooplandFeed) enter('puzzle',window.BooplandFeed.pick(books.puzzle.length));
  else load();
})();
