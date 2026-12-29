(() => {
  'use strict';
  const $=id=>document.getElementById(id), t=(key,values)=>BooplandI18n.t(key,values);
  const {bird,star,twig,feather,plumage}=Aviary;
  const directions='→↘↓↙←↖↑↗', dx=[1,1,0,-1,-1,-1,0,1],dy=[0,1,1,1,0,-1,-1,-1];
  const storage='boopland.bird-parade.v1', sheet=$('sheet'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const grain=Aviary.noise();
  document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')');

  function flock(level){
    const rows=flocks[level][0].split('/'), list=[];
    rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
      if(ch==='.')return;
      const d=directions.indexOf(ch),id=list.length;
      let color=(x*2+y*3+level+id*3+Math.floor(level/3)*y)%Math.min(4+Math.floor(level/10),6);
      if(level===0)color=[0,3,2,0,1,0][id];
      list.push({id,x,y,d,color,angle:d*Math.PI/4})
    }));
    for(const a of list){
      a.path=[];
      for(let n=1;n<=7;n++){
        const b=list.find(b=>b.x===a.x+n*dx[a.d]&&b.y===a.y+n*dy[a.d]);
        if(b)a.path.push(b.id)
      }
    }
    return {list,w:rows[0].length,h:rows.length,goal:flocks[level][1],task:level>=30?Math.ceil(flocks[level][1]*.6):0}
  }
  const boards=flocks.map((_,i)=>flock(i));

  // Pick a bird and a clear ray, remove it, and continue. Reversing that
  // construction leaves a solvable dependency graph on the same perches.
  function reshuffle(level,seed){
    const base=boards[level],available=new Set(base.list.map(b=>b.id));
    let state=seed;
    const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
    const list=base.list.map(b=>({...b,options:[]}));
    for(const b of list){
      for(let d=0;d<8;d+=level<17?2:1){
        const path=[];
        for(let n=1;n<=7;n++){
          const c=list.find(a=>a.x===b.x+n*dx[d]&&a.y===b.y+n*dy[d]);
          if(c)path.push(c.id)
        }
        b.options.push({path,d,angle:d*Math.PI/4});
      }
    }
    const order=[];
    while(available.size){
      let choice,score=-1;
      for(const id of available)for(const ray of list[id].options){
        if(ray.path.some(k=>available.has(k)))continue;
        const rank=rand()*2+.55*ray.path.length+(ray.path.includes(order.at(-1))?.8:0);
        if(rank>score){choice={id,ray};score=rank}
      }
      Object.assign(list[choice.id],choice.ray);
      delete list[choice.id].options;
      order.push(choice.id);available.delete(choice.id);
    }
    // For each possible relay start, clear all birds that don't depend on
    // it. The longest continuation in the remaining group is attainable.
    let goal=1;
    for(const b of list){
      const forced=new Set([b.id]);
      for(const id of order)if(list[id].path.some(k=>forced.has(k)))forced.add(id);
      goal=Math.max(goal,continuation(b.id,forced,list).length);
    }
    return {...base,list,goal,seed,task:0}
  }
  if(!window.BooplandProgress||!window.BooplandBook)return;
  const progress=window.BooplandBook({pages:['moves'],merge(next,other){
    for(let i=0;i<boards.length;i++){
      const best=other.best?.[i];
      if(!Number.isInteger(best)||best<1||best>boards[i].goal)break;
      next.best[i]=Math.max(next.best[i]||0,best);
      next.open=Math.max(next.open,Math.min(i+1,boards.length-1));
    }
  }});
  let unsaved=false;
  function read(){
    let raw;
    try{raw=JSON.parse(progress.getItem(storage))}catch{unsaved=true}
    const data={level:0,open:0,best:[],moves:{},practice:null,sound:raw?.sound!==false};
    if(!raw)return data;
    for(let i=0;i<boards.length;i++){
      const best=raw.best?.[i];
      if(!Number.isInteger(best)||best<1||best>boards[i].goal)break;
      data.best.push(best);data.open=Math.min(i+1,boards.length-1)
    }
    if(Number.isInteger(raw.level)&&raw.level>=0&&raw.level<=data.open)data.level=raw.level;
    const practice=raw.practice;
    if(Number.isInteger(practice?.seed)&&practice.seed>0&&practice.seed<=4294967295&&
       Array.isArray(practice.moves)&&practice.moves.length<=boards[data.level].list.length){
      data.practice=practice
    }
    for(let i=0;i<=data.open;i++){
      const moves=raw.moves?.[i];
      if(Array.isArray(moves)&&moves.length<=boards[i].list.length)data.moves[i]=moves
    }
    return data
  }
  const data=read();
  function save(setting){
    try{progress.setItem(storage,JSON.stringify(data),setting);unsaved=false}catch{unsaved=true}
  }
  // A second tab may have unlocked more levels while this one was hidden.
  if (!window.BooplandFeed) window.addEventListener('storage',event=>{
    if(event.key!==storage||!event.newValue)return;
    const other=read();
    other.best.forEach((v,i)=>data.best[i]=Math.max(v,data.best[i]||0));
    data.open=Math.max(data.open,other.open);
    if(panel==='book')album()
  });

  let level,board,remaining,relay,combo,longest,history,hint,hover,press,flights,bumps;
  let message='',until=0,finishAt=0,page=0,panel='',lastFrame=0,ctx,cell,stepY,ox,oy,stage,dirty=true;
  const sprites=new Map();
  const accessible=()=>board.list.filter(b=>remaining.has(b.id)&&!b.path.some(i=>remaining.has(i)));
  function release(b){
    combo=relay.includes(b.id)?combo+1:1;
    longest=Math.max(longest,combo);
    remaining.delete(b.id);
    relay=accessible().filter(a=>a.path.includes(b.id)).map(a=>a.id);
    history.push(b.id)
  }
  // A relay starting at k can be prepared by flying out everyone who does
  // not depend on k. Find its longest continuation among those still blocked.
  function continuation(k,pool,list=board.list){
    let best=[k];
    const next=new Set(pool);next.delete(k);
    for(const id of next){
      const p=list[id].path;
      if(!p.includes(k)||p.some(i=>next.has(i)))continue;
      const path=continuation(id,next,list);
      if(path.length+1>best.length)best=[k,...path]
    }
    return best
  }
  function suggest(){
    const free=accessible();
    let length=0,choice;
    for(const b of free){
      const run=continuation(b.id,remaining).length+(relay.includes(b.id)?combo:0);
      if(run>length){length=run;choice=b}
    }
    if(longest>=board.goal||length>=board.goal)return choice;
    // If the best chain needs preparation, clear one of its outside blockers.
    for(const k of remaining){
      const forced=new Set([k]);
      let size=0;
      while(size!==forced.size){
        size=forced.size;
        for(const id of remaining)if(board.list[id].path.some(i=>forced.has(i)))forced.add(id)
      }
      const run=continuation(k,forced);
      if(run.length<=length)continue;
      const blockers=new Set();
      function collect(id){
        for(const i of board.list[id].path)if(remaining.has(i)&&!forced.has(i)&&!blockers.has(i)){
          blockers.add(i);collect(i)
        }
      }
      run.forEach(collect);
      const candidate=free.find(b=>blockers.has(b.id));
      if(candidate){choice=candidate;length=run.length}
    }
    return choice
  }

  let audio;
  function chirp(kind){
    if(!data.sound||document.hidden||!window.AudioContext)return;
    try{
      if(!audio)audio=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const notes=kind==='bump'?[440,335]:kind==='win'?[740,988,1175,1480]:kind==='hint'?[932,1244]:[790*2**(Math.min(combo,12)/12),1070*2**(Math.min(combo,12)/12)];
      notes.forEach((hz,i)=>{
        const start=audio.currentTime+i*(kind==='win'?.1:.065),o=audio.createOscillator(),v=audio.createGain();
        o.frequency.setValueAtTime(hz,start);o.frequency.exponentialRampToValueAtTime(hz*(kind==='bump'?.58:1.23),start+.073);
        v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(.048,start+.012);v.gain.exponentialRampToValueAtTime(.0001,start+.117);
        o.connect(v);v.connect(audio.destination);o.start(start);o.stop(start+.12)
      })
    }catch{}
  }
  function soundIcon(){
    $('audio').setAttribute('aria-pressed',data.sound);
    $('audio').querySelector('use').setAttribute('href',data.sound?'#speaker':'#mute')
  }
  function say(key='',duration=0){
    message=key;until=duration?performance.now()+duration:0;
    updateTip()
  }
  function updateTip(){
    const firstMove=!history.length;
    const intro=firstMove&&[3,6,17,20].includes(level)?'preview':'clear';
    const key=(!remaining.size?'win':message)||(hint?'route':relay.length?'link':intro);
    const offer=key==='clear'&&board.task&&longest<board.task;
    $('tip').textContent=offer?t('task',{n:board.task}):(key==='task'?'✓ ':'')+t(key,{n:board.task});
    $('tip').classList.toggle('error',key==='blocked')
  }
  function label(b){
    return t('bird',{r:b.y+1,c:b.x+1,d:t('directions').split(' ')[b.d]})
  }
  function refresh(){
    $('number').textContent=(board.seed?'↻ ':'')+t('level',{n:level+1});
    $('undo').disabled=!history.length||!remaining.size;
    $('picker').setAttribute('aria-label',t('levels')+' · '+$('number').textContent);
    $('sent').textContent=history.length+' / '+board.list.length;
    $('bar').max=board.list.length;$('bar').value=history.length;
    $('bar').setAttribute('aria-label',t('freed'));
    $('combo').parentElement.classList.toggle('earned',longest>=board.goal);
    $('combo').textContent=combo+' / '+board.goal;
    $('hint').disabled=$('reset').disabled=!remaining.size;
    updateTip()
  }
  function enter(index,retry=false,initial=false,seed=0,restored=null){
    if(!initial&&!unsaved&&!window.BooplandFeed){
      const latest=read();
      if(!unsaved){Object.assign(data,latest);soundIcon();}
    }
    if(sheet.open)sheet.close();
    panel='';level=data.level=index;
    board=seed?reshuffle(level,seed):boards[level];
    if(!seed)data.practice=null;
    else if(data.practice?.seed!==seed)data.practice={seed,best:0,moves:[]};
    if(seed&&(!Number.isInteger(data.practice.best)||data.practice.best<0||data.practice.best>board.goal))data.practice.best=0;
    relay=[];combo=longest=0;
    history=[];remaining=new Set(board.list.map(b=>b.id));
    flights=[];bumps=[];press=hover=hint=null;finishAt=0;
    if(!retry)for(const id of restored||(seed?data.practice.moves:data.moves[level])||[]){
      const b=accessible().find(b=>b.id===id);
      if(!b)break;
      release(b)
    }
    if(seed)data.practice.moves=history;
    else data.moves[level]=history;
    $('targets').replaceChildren();
    for(const id of remaining){
      const b=board.list[id],el=document.createElement('button');
      el.className='bird';el.dataset.id=id;el.setAttribute('aria-label',label(b));
      $('targets').append(el)
    }
    if(!level&&!seed&&!history.length)hint=board.list[0];
    say(hint?'start':'');
    refresh();resize();
    if(!remaining.size){recordClear();finish(false)}
    if(!initial)save()
  }
  function choose(b,keyboard=false){
    if(sheet.open||!remaining.has(b.id)||bumps.some(a=>a.b===b))return;
    const now=performance.now();
    const stop=b.path.find(i=>remaining.has(i));
    hint=hover=null;invalidate();
    if(stop!==undefined){
      const target=board.list[stop], dist=Math.hypot(target.x-b.x,target.y-b.y);
      bumps.push({b,target,dist,time:now,duration:reduced.matches?210:340+dist*55});
      say('blocked',1600);chirp('bump');return
    }
    bumps=bumps.filter(a=>a.target!==b);
    release(b);
    const el=$('targets').querySelector('[data-id="'+b.id+'"]');
    const focus=el.nextElementSibling||el.previousElementSibling;
    el.remove();
    if(keyboard)focus?.focus({preventScroll:true});
    flights.push({b,time:now});
    if(combo>1){
      const tag=$('combo').parentElement;
      tag.classList.remove('pop');void tag.offsetWidth;tag.classList.add('pop')
    }
    const milestone=combo===board.goal?(board.seed?'practiceWin':'golden'):combo===board.task?'task':'';
    say(milestone,milestone?1500:0);
    refresh();chirp('fly');
    if(!remaining.size){
      recordClear();
      finishAt=now+(reduced.matches?190:660)
    }
    save()
  }
  function pick(e){
    return e.target.classList.contains('bird')?board.list[+e.target.dataset.id]:null
  }
  const targets=$('targets');
  targets.addEventListener('pointerdown',e=>{
    const b=pick(e);
    if(e.button!==0||!b||press)return;
    press={b,pointer:e.pointerId};invalidate();
    e.target.setPointerCapture(e.pointerId)
  });
  targets.addEventListener('pointerup',e=>{
    if(press?.pointer!==e.pointerId)return;
    const b=press.b;press=null;invalidate();
    if(document.elementFromPoint(e.clientX,e.clientY)===e.target)choose(b)
  });
  targets.addEventListener('lostpointercapture',e=>{if(press?.pointer===e.pointerId){press=null;invalidate()}});
  targets.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){hover=pick(e);invalidate()}});
  targets.addEventListener('pointerout',()=>{hover=null;invalidate()});
  targets.addEventListener('click',e=>{if(e.detail===0&&pick(e))choose(pick(e),true)});
  targets.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))hover=pick(e);invalidate()});
  targets.addEventListener('focusout',()=>{hover=null;invalidate()});
  targets.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.altKey || e.metaKey) return;
    const b=pick(e),d=['ArrowRight','','ArrowDown','','ArrowLeft','','ArrowUp'].indexOf(e.key);
    if(!b||d<0)return;
    e.preventDefault();
    const score=a=>Math.hypot(a.x-b.x,a.y-b.y)+3*Math.abs((a.y-b.y)*dx[d]-(a.x-b.x)*dy[d]);
    const next=board.list.filter(a=>remaining.has(a.id)&&((a.x-b.x)*dx[d]+(a.y-b.y)*dy[d])>0).sort((a,c)=>score(a)-score(c))[0];
    if(next)targets.querySelector('[data-id="'+next.id+'"]').focus({preventScroll:true})
  });
  function resize(){
    stage=$('stage').getBoundingClientRect();
    ctx=Orchard.fit($('sky'));
    cell=Math.min(stage.width/(board.w+.1),stage.height/(board.h+.14),Math.max(115,stage.height*.36),190);
    ox=stage.x+stage.width/2-(board.w-1)*cell/2;
    stepY=level<3?Math.min(cell*1.25,(stage.height-cell*1.15)/(board.h-1)):cell;
    stepY=Math.max(cell,stepY);
    oy=stage.y+stage.height/2-(board.h-1)*stepY/2;
    Orchard.paint($('land'),level,ox-cell*.5,oy-cell*.5);
    for(const el of targets.children){
      const b=board.list[+el.dataset.id];
      Object.assign(el.style,{width:cell+'px',height:cell+'px',left:(ox+cell*b.x-stage.x)+'px',top:(oy+stepY*b.y-stage.y)+'px'})
    }
    sprites.clear();invalidate()
  }
  function perch(b,blink){
    const key=b.d+':'+b.color+':'+blink;
    if(!sprites.has(key)){
      const canvas=document.createElement('canvas');
      const n=Math.ceil(cell*1.1*Math.max(1.5,Math.min(devicePixelRatio,2.5)));
      canvas.width=canvas.height=n;
      const c=canvas.getContext('2d');c.translate(n/2,n/2);c.scale(n/110,n/110);
      bird(c,b.d,b.color,blink);sprites.set(key,canvas)
    }
    ctx.drawImage(sprites.get(key),-55,-55,110,110)
  }
  function at(b){
    ctx.save();ctx.translate(ox+cell*b.x,oy+stepY*b.y);ctx.scale(cell/100,cell/100)
  }
  function branches(){
    for(let y=0;y<board.h;y++){
      const group=board.list.filter(b=>b.y===y);
      for(let j=0;j<group.length;){
        const start=group[j];let end=start;
        while(group[++j]?.x===end.x+1)end=group[j];
        const len=end.x-start.x;
        at(start);ctx.translate(len*50,34);
        const active=board.list.some(a=>a.y===y&&a.x>=start.x&&a.x<=end.x&&remaining.has(a.id));
        ctx.globalAlpha=active?.95:.28;
        twig(ctx,len*100,y+level+start.x,board.list.length<19||len>1);
        ctx.restore()
      }
    }
  }
  function guide(b,time,highlight){
    const hit=board.list[b.path.find(i=>remaining.has(i))];
    const color=hit?'#b45d3a':'#527e52';
    at(b);
    ctx.rotate(b.angle);ctx.lineJoin=ctx.lineCap='round';
    let dist=hit?Math.hypot(hit.x-b.x,hit.y-b.y)*100-39:Math.min(155,Math.hypot(innerWidth,innerHeight)/cell*100);
    if(highlight){
      ctx.beginPath();ctx.arc(0,0,44,0,Math.PI*2);
      ctx.fillStyle='#ffdf7973';ctx.fill();ctx.strokeStyle='#c48430';ctx.lineWidth=2.3;ctx.stroke()
    }
    if(!hit&&((b.d===4&&b.x===0&&ox-stage.left<cell*.68)||(b.d===0&&b.x===board.w-1&&stage.right-ox-b.x*cell<cell*.68))){ctx.restore();return}
    ctx.strokeStyle=color;ctx.lineWidth=Math.max(2.3,1.8*100/cell);
    ctx.setLineDash([3,8]);ctx.lineDashOffset=-time*.02;
    ctx.beginPath();ctx.moveTo(52,0);ctx.lineTo(dist,0);ctx.stroke();ctx.setLineDash([]);
    if(!hit){
      const offset=highlight?Math.sin(time*.006)*3:0;
      ctx.translate(66+offset,0);ctx.lineWidth=3.5;
      ctx.beginPath();ctx.moveTo(-7,-7);ctx.lineTo(0,0);ctx.lineTo(-7,7);ctx.stroke()
    }else{
      ctx.translate(dist,0);ctx.lineWidth=3.3;
      ctx.beginPath();ctx.moveTo(-5,-6);ctx.lineTo(5,6);ctx.moveTo(-5,6);ctx.lineTo(5,-6);ctx.stroke()
    }
    ctx.restore()
  }
  function flight(a,now){
    const {b}=a,age=now-a.time,p=Math.min(1,age/(reduced.matches?180:610));
    at(b);
    if(!reduced.matches){
      for(let j=0;j<3;j++){
        ctx.save();ctx.globalAlpha=(1-p)*.85;
        feather(ctx,(j-1)*(10+p*40),8-p*55+j*9+30*p*p,j*.7+p*3,.22+j*.058,b.color);
        ctx.restore()
      }
      // Lift the wings before accelerating, even at a screen edge.
      const distance=(Math.max(0,p-.18)/.82)**1.85*(Math.hypot(innerWidth,innerHeight)*101/cell+100);
      ctx.translate(Math.cos(b.angle)*distance,Math.sin(b.angle)*distance);
      ctx.globalAlpha=Math.min(1,(1-p)*3);
      ctx.scale(1-p*.36,1-p*.36);
      bird(ctx,b.d,b.color,false,-.27+.86*Math.cos(p*26));
    }else{
      ctx.globalAlpha=1-p;perch(b,false)
    }
    ctx.restore()
  }
  function draw(now){
    const time=reduced.matches?0:now;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    branches();
    const aim=press?.b||hover||hint;
    if(aim&&remaining.has(aim.id)){
      ctx.save();ctx.beginPath();
      ctx.rect(stage.left-5,stage.top-3,stage.width+10,stage.height+6);ctx.clip();
      guide(aim,time,aim===hint);ctx.restore()
    }
    for(const b of board.list){
      if(!remaining.has(b.id))continue;
      const bump=bumps.find(a=>a.b===b);
      const hit=bumps.find(a=>a.target===b);
      at(b);
      if(relay.includes(b.id)){
        ctx.fillStyle='#ffdb6575';ctx.beginPath();ctx.arc(0,0,43,0,Math.PI*2);ctx.fill()
      }
      if(hit){
        const p=(now-hit.time)/hit.duration;
        ctx.translate(reduced.matches?0:Math.sin(Math.max(0,p-.33)*16)*3,-3);
        ctx.rotate(reduced.matches?0:.11*Math.sin(p*13));
      }
      if(press?.b===b){ctx.translate(0,2);ctx.scale(1.04,.94)}
      else if(hover===b){ctx.translate(0,-3);ctx.scale(1.04,1.04)}
      if(!bump){
        const pulse=time/410+b.id*2.15;
        const stretch=1+Math.sin(pulse)*.014;
        ctx.translate(0,-(stretch-1)*31);ctx.scale(1,stretch);
        perch(b,!!hit||(time>0&&(time+b.id*1651)%(3400+b.id*47)<116))
      }
      if(relay.includes(b.id)){
        const size=1+Math.sin(time*.006)*.17;
        const side=b.d===7?-1:1;
        star(ctx,side*31,-29,size*1.14);star(ctx,side*42,-17,size*.65)
      }
      ctx.restore()
    }
    for(const a of bumps){
      const {b,dist}=a,p=(now-a.time)/a.duration;
      at(b);ctx.rotate(b.angle);
      const travel=reduced.matches?0:(dist*100-78)*Math.sin(Math.PI*(p<.4?p/.8:.5+(p-.4)/1.2));
      ctx.translate(travel,0);ctx.rotate(-b.angle);
      if(dist>1.1&&p<.7&&!reduced.matches)bird(ctx,b.d,b.color,true,-.6*Math.sin(p*14));
      else perch(b,true);
      ctx.rotate(b.angle);
      if(p>.24&&p<.86){
        ctx.translate(42,0);ctx.lineWidth=3;ctx.strokeStyle='#c15c3d';ctx.lineCap='round';
        ctx.beginPath();
        for(const j of [-1,1]){
          ctx.moveTo(-1,j*9);ctx.lineTo(-6,j*18);ctx.moveTo(4,j*9);ctx.lineTo(9,j*18)
        }
        ctx.stroke()
      }
      ctx.restore()
    }
    for(const a of flights)flight(a,now)
  }
  let scheduled=false;
  function schedule(){
    if(scheduled||document.hidden)return;
    scheduled=true;requestAnimationFrame(loop)
  }
  function invalidate(){dirty=true;schedule()}
  function loop(now){
    scheduled=false;
    if(document.hidden)return;
    if(sheet.open){
      // Resizing clears the bird layer. Repaint it once behind the sheet.
      if(dirty){draw(now);lastFrame=now;dirty=false}
      return
    }
    if(finishAt&&now>=finishAt){finish();return}
    if(until&&now>=until)say();
    if(!reduced.matches||flights.length||bumps.length||finishAt||until)schedule();
    if(!dirty&&!flights.length&&!bumps.length&&(reduced.matches||now-lastFrame<48))return;
    flights=flights.filter(a=>now-a.time<(reduced.matches?180:610));
    bumps=bumps.filter(a=>now-a.time<a.duration);
    draw(now);lastFrame=now;dirty=false
  }
  function show(which){
    panel=which;press=hover=null;
    for(const id of ['manual','finish','book'])$(id).hidden=which!==id;
    if(which==='book')page=Math.floor(level/12);
    translatePanel();
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
    (which==='manual'?$('okay'):which==='finish'?$('next'):$('exit')).focus({preventScroll:true})
  }
  function recordClear(){
    if(board.seed){data.practice.best=Math.max(data.practice.best,longest);return}
    data.best[level]=Math.max(data.best[level]||0,longest);
    data.open=Math.min(boards.length-1,Math.max(level+1,data.open))
  }
  function finish(play=true){
    finishAt=0;flights=[];bumps=[];draw(performance.now());show('finish');
    if(play)chirp('win')
  }
  function translatePanel(){
    if(!panel)return;
    const gold=longest>=board.goal,last=!board.seed&&level===boards.length-1;
    $('heading').textContent=t(panel==='manual'?'how':panel==='book'?'levels':last?'all':gold?(board.seed?'practiceWin':'golden'):'win');
    if(panel==='manual')Orchard.vignette($('demo'),false);
    if(panel==='book')album();
    if(panel==='finish'){
      Orchard.vignette($('prize'),true,gold);
      $('result').textContent=t('best',{n:longest,goal:board.goal});
      $('record').textContent=t('personal',{n:board.seed?data.practice.best:data.best[level]})+
        (board.task?' · '+(longest>=board.task?'✓ ':'○ ')+t('task',{n:board.task}):'');
      $('next').textContent=t(board.seed?'shuffle':last?'levels':'next');
      $('remix').hidden=!!board.seed;
      $('album').style.display=last?'none':'inline-flex'
    }
  }
  function album(){
    const choices=$('choices');choices.replaceChildren();
    $('collection').textContent=data.best.filter((v,i)=>v>=boards[i].goal).length+' / '+boards.length;
    $('page').textContent=(page+1)+' / '+Math.ceil(boards.length/12);
    $('prev').disabled=page===0;$('more').disabled=(page+1)*12>=boards.length;
    for(let i=page*12;i<Math.min(page*12+12,boards.length);i++){
      const item=document.createElement('button'),a=boards[i];
      const best=data.best[i],gold=best>=a.goal;
      const task=a.task&&i<=data.open?(best>=a.task?'✓':'○'):'';
      item.textContent=(i+1)+(task?' '+task:'');
      item.setAttribute('aria-label',t('level',{n:i+1})+(best?' · '+t('personal',{n:best}):'')+(task?' · '+task+' '+t('task',{n:a.task}):''));
      item.title=item.getAttribute('aria-label');
      if(i===level)item.setAttribute('aria-current','step');
      if(i>data.open){
        item.disabled=true;item.insertAdjacentHTML('beforeend','<svg><use href="#lock"/></svg>')
      }else{
        if(best)item.className=gold?'perfect':'marked';
        if(gold)item.insertAdjacentHTML('beforeend','<svg><use href="#gold"/></svg>');
        const mini=document.createElement('canvas');mini.width=mini.height=100;
        const c=mini.getContext('2d'),s=97/Math.max(a.w,a.h);
        for(const b of a.list){
          c.fillStyle=plumage[b.color][1];c.beginPath();c.arc(50+(b.x-(a.w-1)/2)*s,50+(b.y-(a.h-1)/2)*s,.42*s,0,7);c.fill()
        }
        item.append(mini);
        item.onclick=()=>enter(i,data.moves[i]?.length===a.list.length)
      }
      choices.append(item)
    }
  }
  $('picker').onclick=$('album').onclick=()=>show('book');
  $('rules').onclick=()=>show('manual');
  $('prev').onclick=()=>{page--;album()};
  $('more').onclick=()=>{page++;album()};
  function mix(){
    let seed=1+Math.floor(Math.random()*4294967295);
    // Even a tiny flock should change its flight paths on a new deal.
    for(let attempt=0;attempt<8;attempt++){
      const next=reshuffle(level,seed);
      if(next.goal>=3&&next.list.some((b,i)=>b.d!==board.list[i].d))break;
      seed=seed%4294967295+1
    }
    enter(level,true,false,seed)
  }
  function undo(){
    if(sheet.open||!history.length||!remaining.size)return;
    enter(level,false,false,board.seed,history.slice(0,-1))
  }
  $('undo').onclick=undo;
  window.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='z'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat)undo()
  });
  $('shuffle').onclick=$('remix').onclick=mix;
  $('reset').onclick=$('again').onclick=()=>enter(level,true,false,board.seed);
  $('next').onclick=()=>board.seed?mix():level+1===boards.length?show('book'):enter(level+1,data.moves[level+1]?.length===boards[level+1].list.length);
  $('exit').onclick=$('okay').onclick=()=>sheet.close();
  sheet.onclose=()=>{
    panel='';invalidate();
    if(!remaining.size)enter(level,true,false,board.seed)
  };
  $('audio').onclick=()=>{data.sound=!data.sound;soundIcon();save('sound');chirp('hint')};
  $('hint').onclick=()=>{
    if(!remaining.size)return;
    hint=suggest();hover=null;invalidate();say();chirp('hint')
  };
  window.addEventListener('boopland:languagechange',()=>{
    refresh();translatePanel();
    for(const el of targets.children)el.setAttribute('aria-label',label(board.list[+el.dataset.id]))
  });
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe($('stage'));
  document.addEventListener('visibilitychange',()=>{
    press=hover=null;invalidate();
    if(document.hidden)audio?.suspend().catch(()=>{})
  });
  if (window.BooplandFeed) data.level = data.open = window.BooplandFeed.pick(boards.length);
  reduced.addEventListener('change',invalidate);
  soundIcon();enter(data.level,false,true,data.practice?.seed)
})();
