'use strict';
(() => {
  const E=Orchard,{N,W,H,BASE,clamp}=E, I=BooplandI18n;
  const $=s=>document.getElementById(s), canvas=$('board'), ctx=canvas.getContext('2d'), art=brush(ctx);
  const words=(key,vars)=>I.t('orchard.'+key,vars), sheet=$('sheet'),panel=$('panel');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{stars:'max',scores:'max'},
    merge(next,other){
      if(Number.isSafeInteger(other.best))next.best=Math.max(next.best||0,other.best);
    }
  });
  const key='boomerang-orchard.v1', models=['oak','moon','reed'];
  let save={stars:{},scores:{},level:1,best:0};
  try {
    const previous=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key));
    if(previous&&previous.stars&&previous.scores&&Number.isInteger(previous.level))save=previous;
  } catch {}
  function persist(){try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(save))}catch{}}
  let level,board,fox,goal,left,points,used,combo,aim,flight,pointer,message,ttl,pop,mode,wave,seed,guided,modal,over,stars,history;
  let newAlbum=false,settle=null,kind=0,clock=0,last=0;
  function all(){return board.fruit.every(p=>p.taken)}
  function ref(){return board.guide[(board.fruit.find(p=>!p.taken)||board.fruit[0]).route]}
  function say(id,life=1.8){message=id;ttl=life;hud()}
  function hint(){
    return words(aim?'aiming':flight?'move':ttl>0?message:guided?'follow':'aim');
  }
  function hud(){
    wake();
    $('level').textContent=mode?'∞ '+wave:level+'/48';
    $('fruit').textContent=board.fruit.filter(p=>p.taken).length+'/'+board.fruit.length;
    $('throws').textContent=left;
    $('points').textContent=points;
    $('details').textContent=(mode?words('wave',{n:wave}):words('par')+' ≤ '+board.par)+'   ·   '+words('best')+' '+(mode?save.best:save.scores[level]||0);
    $('hint').textContent=hint();
    const incoming=flight&&flight.i>=N;
    $('gearname').textContent=words(flight?'recall':models[kind]);
    $('gear').classList.toggle('recall',!!flight&&!incoming);
    $('gear').querySelector('.cycle').textContent=flight?'↩':'⇄';
    $('gear').disabled=!!incoming||!!aim;
    $('guide').disabled=!!flight||!!aim;
    $('guide').setAttribute('aria-pressed',guided);
    $('map').setAttribute('aria-label',words('levels')+' '+$('level').textContent);
    const c=$('icon').getContext('2d');
    c.clearRect(0,0,80,60);brush(c).wing(40,29,-.25,1.18,kind);
    document.title=words('title');
  }
  function dismiss(){
    modal='';if(sheet.open)sheet.close();
    last=performance.now();wake();
  }
  function checkpoint(){
    save.current=over?null:{mode,level,wave,seed,left,points,used,kind,taken:board.fruit.map(p=>!!p.taken)};
    persist();
  }
  function play(n,endless=false,advance=false,resume=null) {
    dismiss();mode=endless;
    if(!advance){wave=1;points=0;seed=mode?Math.floor(Math.random()*100000):0}
    else wave++;
    level=mode?Math.min(48,4+(wave-1)*3):n;
    board=E.make(level,mode?seed+wave:0);
    left=advance?Math.min(12,left+board.par+1):board.budget+(mode?1:0);
    if(!mode&&!resume?.mode)save.level=n;
    fox=goal=240;used=combo=ttl=stars=0;
    pointer=aim=flight=null;pop=[];history=[];over='';guided=false;
    settle=null;newAlbum=false;
    if(resume&&Number.isSafeInteger(resume.seed)&&Number.isSafeInteger(resume.wave)&&resume.wave>0&&Number.isSafeInteger(resume.left)&&resume.left>0&&resume.left<=12&&Number.isSafeInteger(resume.points)&&Number.isSafeInteger(resume.used)&&models[resume.kind]){
      const check=E.make(level,resume.mode?resume.seed+resume.wave:0);
      if(Array.isArray(resume.taken)&&resume.taken.length===check.fruit.length&&resume.taken.some(v=>!v)) {
        board=check;mode=resume.mode;wave=resume.wave;seed=resume.seed;left=resume.left;points=resume.points;used=resume.used;kind=resume.kind;
        board.fruit.forEach((p,i)=>p.taken=!!resume.taken[i]);
      }
    }
    checkpoint();hud();
  }
  function ripple(p,text,color){
    pop.push({x:p.x,y:p.y,text,color,start:clock});
  }
  function collect(p) {
    const pts=10*(++combo>=3?2:1)*E.types[kind].bonus;
    points+=pts;
    ripple(p,'+'+pts,combo>=3?'#ac5229':'#47754d');
    hud();
  }
  function resolve(hit) {
    flight=null;pointer=null;settle=reduced.matches?null:{x:fox,t:clock};fox=goal=240;
    if(mode){save.best=Math.max(save.best,points);persist()}
    if(all()) {
      stars=used<=board.par?3:used===board.par+1?2:1;
      if(!mode){
        newAlbum=!save.stars[level]&&Object.keys(save.stars).length===47;
        save.stars[level]=Math.max(stars,save.stars[level]||0);
        save.scores[level]=Math.max(points,save.scores[level]||0);
        save.level=Math.min(48,level+1);persist();
      }
      over='win';
    }else if(!left)over='lose';
    if(hit)say('ouch');
    else if(!combo)say('miss');
    if(guided&&!over)kind=ref().type;
    hud();
    checkpoint();if(over)open(over);
  }
  function advance(dt){
    clock+=dt;
    if((ttl-=dt)<=0&&ttl+dt>0)hud();
    pop=pop.filter(p=>clock-p.start<.72);
    if(!flight)return;
    const f=flight,total=E.types[kind].speed;
    f.elapsed+=dt;
    const next=Math.min(2*N,Math.floor(f.elapsed*2*N/total));
    while(f.i<next){
      f.i++;
      const step=1200*total/(2*N);
      fox+=clamp(goal-fox,-step,step);
      const p=f.i<=N?f.out[f.i]:E.back(f.shot,f.tip||f.out[N],f.i-N,fox);
      if(f.i===N)hud();
      if(p.bounce)ripple(p,'↗','#9d6746');
      const hive=E.sweep(board,f.p,p,f.shot,collect);
      f.p=p;history.push(p);
      if(hive){ripple(hive,'!','#b05735');resolve(true);return}
      if(f.i===2*N){resolve(false);return}
    }
  }
  function eventPoint(e){
    const box=canvas.getBoundingClientRect();
    return {x:clamp((e.clientX-box.left)*W/box.width,22,458),y:clamp((e.clientY-box.top)*H/box.height,24,H)};
  }
  function updateAim(p) {
    if(!aim)return;
    let bend=1;
    if(aim.start.y-p.y>30) {
      const mid=aim.samples[Math.floor(aim.samples.length/2)]||aim.start;
      const offset=aim.start.x+(p.x-aim.start.x)*((aim.start.y-mid.y)/(aim.start.y-p.y))-mid.x;
      if(Math.abs(offset)>9)bend=clamp(offset/E.types[kind].arc,-1.45,1.45);
    }
    if(guided&&Math.hypot(p.x-ref().x,p.y-ref().y)<28){
      aim.shot=ref();aim.line=E.path(aim.shot,board.logs);return;
    }
    aim.shot={x:p.x,y:Math.min(423,p.y),type:kind,bend};
    aim.line=p.y<461?E.path(aim.shot,board.logs):null;
  }
  canvas.onpointerdown=e=>{
    if(modal||over||pointer!==null||e.button!==0)return;
    const p=eventPoint(e);
    canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;
    if(flight){goal=clamp(p.x,52,428);return}
    settle=null;aim={start:p,samples:[p]};
    updateAim(p);hud();
  };
  canvas.onpointermove=e=>{
    if(pointer!==e.pointerId)return;
    const p=eventPoint(e);
    if(flight)goal=clamp(p.x,52,428);
    else if(aim){aim.samples.push(p);updateAim(p);wake()}
  };
  canvas.onpointerup=e=>{
    if(pointer!==e.pointerId)return;
    pointer=null;
    if(flight){goal=clamp(eventPoint(e).x,52,428);return}
    if(!aim)return;
    updateAim(eventPoint(e));
    if(aim.line){
      const shot=aim.shot;
      history=[{x:240,y:BASE}];
      flight={shot,out:E.outbound(shot,board.logs),p:history[0],elapsed:0,i:0,target:guided?ref().catch:null};
      last=performance.now();used++;left--;ttl=combo=0;
    }
    aim=null;hud();
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(e.pointerId===pointer){pointer=null;aim=null;hud()}
  };
  function trace(line,from,to,stroke,width,dash=[]){
    ctx.beginPath();ctx.moveTo(line[from].x,line[from].y);
    for(let i=from+1;i<=to;i++)ctx.lineTo(line[i].x,line[i].y);
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  function paint(){
    ctx.clearRect(0,0,W,H);
    ctx.lineCap=ctx.lineJoin='round';
    const time=reduced.matches?0:clock;
    const show=guided||(!mode&&level===1&&!used&&!aim&&kind===0);
    const guide=show&&ref();
    const line=flight?null:aim?aim.line:guide?E.path(guide,board.logs):null;
    // Landing lane and the throw limit on the same sheet.
    art.path('M12 458 Q232 451 468 458 L468 547 Q468 555 450 555 L30 555 Q12 555 12 541Z','#879e6420',null);
    ctx.setLineDash([5,7]);art.path('M18 455 Q233 450 462 455',null,'#baaf8d',1.45);ctx.setLineDash([]);
    art.path('M161 507H50l11-9M50 507l11 9 M319 507H430l-11-9M430 507l-11 9',null,'#7c9065',2.8);
    if(!mode&&$('details').offsetHeight===0){
      ctx.fillStyle='#776740';ctx.font='bold 16px system-ui';ctx.textAlign='left';
      ctx.fillText('★★★  ≤ '+board.par,20,29);
      ctx.textAlign='right';ctx.fillText('♕ '+(save.scores[level]||0),460,29);
    }
    if(flight&&flight.i<N){
      const arc=[flight.p];
      for(let j=4;j<=N;j+=4)arc.push(E.back(flight.shot,flight.p,j,fox));
      trace(arc,0,arc.length-1,'#b16b35a8',2,[3,7]);
    }
    board.logs.forEach(art.trunk);
    if(history.length>1&&!flight&&!line)trace(history,0,history.length-1,'#a58f693d',2,[3,8]);
    if(line){
      trace(line,0,N,'#5a8661',3,[7,7]);
      trace(line,N,2*N,'#c78544',3,[3,8]);
    }
    for(let i=0;i<board.fruit.length;i++){
      const p=board.fruit[i];
      if(p.taken)continue;
      if(line&&line.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<=p.r+E.types[kind].r))
        art.oval(p.x,p.y,28,28,'#dfe9ae75','#93a163',1.35);
      art.fruit(p.x,p.y,p.kind,1,Math.sin(time*2+i)*.06+(i%3-1)*.12);
    }
    board.bees.forEach((p,i)=>art.hive(p,time*3+i));
    if(line){
      const q=aim?aim.shot:guide;
      art.oval(q.x,q.y,31+Math.sin(time*4)*2,31+Math.sin(time*4)*2,'transparent','#4a7c58',2.3);
      if(!aim&&!reduced.matches){
        const p=line[Math.floor(time*92)%(line.length)];
        art.wing(p.x,p.y,time*7,.64,q.type);
      }
    }
    const target=flight?flight.target:guide&&guided?guide.catch:null;
    if(target){
      ctx.save();ctx.translate(target,458);art.path('M-10 -12H10L0 2Z','#c26b37','#a75428',1.5);ctx.restore();
    }
    const fx=settle?fox+(settle.x-fox)*Math.max(0,1-(clock-settle.t)*3.4)**2:fox;
    art.fox(fx,506,.59,clamp((goal-fx)/440,-.2,.2),time%4.5>4.35);
    if(!flight)art.wing(fx+41,494,-.46,.87,kind);
    else {
      trace(history,Math.max(0,history.length-33),history.length-1,'#c47c3b47',7);
      trace(history,Math.max(0,history.length-23),history.length-1,'#e4ab55',2);
      art.wing(flight.p.x,flight.p.y,flight.elapsed*17,.83,kind);
      if(combo>=2){
        ctx.font='bold 23px Georgia';ctx.fillStyle='#9d592d';ctx.textAlign='center';ctx.fillText(combo+' × '+(combo>=3?2:1),240,30);
      }
    }
    for(const p of pop){
      const t=(clock-p.start)/.72;
      ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=Math.min(1,2*(1-t));
      if(!reduced.matches)for(let i=0;i<6;i++){
        ctx.rotate(Math.PI/3);art.oval(0,14+t*31,1.8,5-t*4,i%2?'#dda452':'#82a163');
      }
      ctx.textAlign='center';ctx.font='bold 24px Georgia';ctx.fillStyle=p.color;
      ctx.fillText(p.text,0,reduced.matches?0:6-t*27);ctx.restore();
    }
  }
  function resize(){
    const f=$('frame'),ratio=Math.min(f.clientWidth/W,f.clientHeight/H),dpr=Math.min(3,window.devicePixelRatio||1);
    canvas.style.width=ratio*W+'px';canvas.style.height=ratio*H+'px';
    canvas.width=Math.ceil(W*ratio*dpr);canvas.height=Math.ceil(H*ratio*dpr);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);paint();
  }
  let raf=0,timer=0;
  function wake(){
    clearTimeout(timer);
    if(!raf&&!modal&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  reduced.addEventListener('change',wake);
  function frame(now){
    const dt=Math.min(.06,Math.max(0,(now-last)/1000));last=now;
    if(!document.hidden&&!modal){advance(dt);paint()}
    raf=0;
    if(document.hidden||modal)return;
    if(flight||pop.length||settle&&clock-settle.t<.3)wake();
    else if(!reduced.matches||ttl>0)timer=setTimeout(wake,27);
  }
  function el(tag,value,cls='',parent=panel){
    const n=document.createElement(tag);n.textContent=value;n.className=cls;parent.appendChild(n);return n
  }
  function button(name,fn,cls='',parent=panel){
    const n=el('button',words(name),cls,parent);n.onclick=fn;return n
  }
  function lastSheet(){if(over)open(over);else dismiss()}
  function open(which){
    pointer=aim=null;modal=which;hud();
    panel.replaceChildren();
    panel.dataset.view=which;
    el('h2',words(which==='win'&&newAlbum?'done':which)).id='heading';
    if(which==='help'){
      const text=el('div','','rules-text');
      text.tabIndex=0;
      for(const rule of ['rule1','recallTip','rule2','rule3'])el('p',words(rule),'rules',text);
      el('p',words('par')+' · '+board.par,'',text);
      button('back',lastSheet,'primary');
    }else if(which==='levels'){
      el('p','★ '+Object.values(save.stars).reduce((a,b)=>a+b,0)+' / 144');
      button('endless',()=>play(1,true),'primary').textContent='∞ '+words('endless')+' · ♕ '+save.best;
      const grid=el('div','','grid');
      for(let i=1;i<=48;i++){
        const n=el('button',i,level===i&&!mode?'here':'',grid);
        el('small','★'.repeat(save.stars[i]||0)||'·','',n);
        n.onclick=()=>play(i);
      }
      button('back',lastSheet);
    }else if(which==='pause'){
      button('resume',dismiss,'primary');button('retry',()=>play(level,mode));button('levels',()=>open('levels'));
    }else {
      if(!mode&&which==='win')el('div','★'.repeat(stars)+'☆'.repeat(3-stars),'stars');
      if(mode)el('p',words('wave',{n:wave}));
      if(which==='lose')el('p',words(message==='ouch'?'ouch':'guide')+' · '+$('fruit').textContent);
      el('p',words('score')+' '+points+'  ·  '+words('best')+' '+(mode?save.best:save.scores[level]||0));
      el('p',words('coin')+' '+used+'  ·  '+words('par')+' '+board.par);
      if(which==='win'){
        if(mode)button('next',()=>play(level,true,true),'primary').textContent=words('wave',{n:wave+1});
        else if(level<48)button('next',()=>play(level+1),'primary');
        else button('endless',()=>play(1,true),'primary');
      }else button('retry',()=>play(level,mode),'primary');
      const pair=el('div','','pair');
      button('levels',()=>open('levels'),'',pair);
      if(which==='win')button('retry',()=>play(level,mode),'',pair);
      else if(!mode)button('guide',()=>{play(level);toggleGuide()},'',pair);
    }
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
  }
  function toggleGuide(){
    guided=!guided;
    if(guided)kind=ref().type;
    ttl=0;hud();
  }
  $('map').onclick=()=>open('levels');$('help').onclick=()=>open('help');
  $('retry').onclick=()=>play(level,mode);$('pause').onclick=()=>open('pause');
  $('guide').onclick=toggleGuide;
  function recall(){
    if(!modal&&E.recall(flight)){ripple(flight.p,'↩','#896031');hud()}
  }
  $('gear').onclick=()=>{
    if(flight)return recall();
    kind=(kind+1)%3;guided=false;hud();
  };
  sheet.oncancel=e=>{e.preventDefault();lastSheet()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!modal)open('pause');else wake()});
  addEventListener('blur',()=>{if(!modal&&(flight||aim))open('pause')});
  addEventListener('pagehide',persist);
  addEventListener('keydown',e=>{
    if(modal||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'||e.key==='p'){e.preventDefault();open('pause')}
    if(flight&&!e.repeat&&e.code==='KeyR'){e.preventDefault();recall()}
    if(flight&&['ArrowLeft','ArrowRight'].includes(e.key))goal=clamp(goal+(e.key==='ArrowLeft'?-32:32),52,428);
  });
  addEventListener('boopland:languagechange',()=>{hud();if(modal)open(modal)});
  const pending=save.current;
  if (window.BooplandFeed) save.level = window.BooplandFeed.pick(48) + 1;
  play(clamp(Number.isInteger(pending?.level)?pending.level:save.level,1,48),false,false,pending);
  new ResizeObserver(resize).observe($('frame'));resize();
})();
