(() => {
  'use strict';
  const $=id=>document.getElementById(id), A=IceArt, {clamp}=Hockey;
  const t=(name,v)=>BooplandI18n.t('ice-paws.'+name,v);
  const table=$('ice'),stage=$('stage'),ctx=table.getContext('2d');
  const panel=$('panel'),dialog=document.querySelector('dialog');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const grades=['easy','mid','hard','final'];
  const storeKey='boopland.ice-paws.1';
  const book={round:0,cups:0,wins:0,best:0,sound:1};
  for(let i=0;i<4;i++)book['shots'+i]=0;
  let unsaved=false,cupNumber=0;
  function readBook(){
    if(unsaved)return;
    try{
    const raw=JSON.parse((window.BooplandStorage ?? localStorage).getItem(storeKey));
    for(const k in book)if(Number.isSafeInteger(raw?.[k])&&raw[k]>=0)book[k]=raw[k];
    book.round%=4;
  }catch{unsaved=true}
  }
  readBook();
  function save(){
    try{(window.BooplandStorage ?? localStorage).setItem(storeKey,JSON.stringify(book));unsaved=false}catch{unsaved=true}
  }
  let audio;
  function unlock(){
    if(!book.sound||!window.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function note(hz,duration=.08,volume=.04,delay=0){
    if(!book.sound||!audio||audio.state!=='running')return;
    const s=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay;
    s.type='sine';s.frequency.setValueAtTime(hz,now);s.frequency.exponentialRampToValueAtTime(hz*.83,now+duration);
    g.gain.setValueAtTime(volume,now);g.gain.exponentialRampToValueAtTime(.0001,now+duration);
    s.connect(g);g.connect(audio.destination);s.start(now);s.stop(now+duration);
  }
  function audioLabel(){
    const label=t(book.sound?'mute':'sound');
    $('audio').title=label;$('audio').setAttribute('aria-label',label);
    $('audio').querySelector('use').setAttribute('href',book.sound?'#sound':'#mute');
  }
  $('audio').onclick=()=>{const next=+!book.sound;readBook();book.sound=next;audioLabel();save();unlock();note(725)};
  let game,mode='quick',level=0,field=0,screen='',draft,finished=false,won=false;
  let freeze=0,celebration='',flash=0,after=0,acc=0,land=false,bg,scale,screenW,screenH;
  let trail=[],sparks=[],pointer=null,keys=new Set(),last=0,frame=0,stamp=0;
  const faces=[...document.querySelectorAll('figure canvas')];
  function portrait(c,draw){
    if(c.parentElement?.tagName==='FIGURE'){
      c.width=c.height=Math.max(90,Math.round(c.getBoundingClientRect().width*(devicePixelRatio||1)*1.8));
    }
    const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
    g.save();g.lineCap=g.lineJoin='round';g.translate(c.width/2,c.height/2);g.scale(c.width/106,c.height/106);
    draw(g);g.restore();A.grain(g,16);
  }
  function facesNow(side=-1){
    faces.forEach((c,i)=>portrait(c,g=>{
      if(i&&game.practice)A.at(g,0,0,0,2.25,()=>A.puck(g));else A.cat(g,i?level+1:0,side<0?0:i===side?1:-1);
    }));
  }
  function score(){
    $('home').textContent=game.goals[0];$('away').textContent=game.practice?game.shots:game.goals[1];
    $('tip').textContent=game.last===-1?t('drag'):game.slices&&!game.scored?t('slice')+' ×'+game.slices+' · '+t('rally')+' '+game.best:game.practice?t('solo'):field?t('rule'+field):t('rally')+' · '+game.best;
  }
  function refresh(){
    faces[0].nextElementSibling.textContent=t('you');
    faces[1].nextElementSibling.textContent=t(game.practice?'shots':'cat'+level);
    $('target').textContent=t(game.practice?'practiceGoal':'target');
    $('mode').querySelector('span').textContent=mode==='cup'?t('cup')+' '+(level+1)+'/4':t(mode)+' · '+t(mode==='quick'?grades[level]:'field'+field);
    $('mode').title=t('menu');audioLabel();score();
    if(celebration)$('call').textContent=t(celebration);
    if(screen)renderPanel();
  }
  function setUp(next,rank,rink){
    readBook();cupNumber=book.cups;audioLabel();
    mode=next;level=mode==='cup'?book.round:mode==='practice'?0:rank;field=mode==='cup'?level:rink;
    game=new Hockey.Match(level,field,mode==='practice',event);
    finished=won=false;resetPoint();backdrop();refresh();dismiss();
  }
  function resetPoint(){
    game.serve();clearInput();freeze=acc=flash=after=0;
    trail=[];sparks=[];celebration='';$('call').hidden=true;
    facesNow();score();
  }
  function recordResult(){
    readBook();audioLabel();
    finished=true;won=game.goals[0]===(game.practice?5:3);
    if(game.practice){
      const key='shots'+field;book[key]=Math.min(book[key]||Infinity,game.shots);
    }else{
      if(won)book.wins++;
      book.best=Math.max(book.best,game.best);
      if(won&&mode==='cup'&&book.cups===cupNumber&&book.round===level){
        book.round=(level+1)%4;if(!book.round)book.cups++;
      }
    }
    save();
  }
  function burst(x,y,col,n,goal){
    if(reduced.matches)n=Math.min(n,4);
    for(let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2,v=45+Math.random()*(goal?360:110);
      const life=goal ? .56+Math.random()*.51 : .14+Math.random()*.2;
      sparks.push({x,y,vx:Math.cos(a)*v,vy:goal?(y<340?1:-1)*(Math.random()*420+30):Math.sin(a)*v,
        time:life,life,col:[col,'#eebc61','#fffef2','#69aca3'][i%4],r:goal?4+Math.random()*4:2+Math.random()*2,spin:a,goal});
    }
  }
  function shout(key,other=false){
    celebration=key;
    $('call').classList.toggle('save',key==='save');
    $('call').classList.toggle('rival',other);$('call').textContent=t(key);$('call').hidden=false;
  }
  function event(kind,x,y,side,speed){
    if(kind==='goal'||kind==='bank'){
      freeze=1.08;clearInput();
      shout(side?(game.practice?'miss':'rival'):kind,side===1);
      burst(x,y,side?A.red:A.blue,48,true);
      facesNow(side);score();
      if(game.goals[0]>=(game.practice?5:3)||(!game.practice&&game.goals[1]>=3))recordResult();
      (side?[415,311]:[523,659,784,1046]).forEach((hz,i)=>note(hz,.28,.06,.088*i));
    }else{
      const hit=kind==='bat'||kind==='save';
      if(hit){
        score();flash=.11;after=side;
        note(340+Math.min(390,speed*.25),.11,.066);
        if(kind==='save'){shout('save');stamp=.39}
      }else if(kind==='pin'||kind==='jet'||kind==='post'){note(918,.19);note(1350,.15,.025,.035)}
      else note(220,.053,.028);
      burst(x,y,hit?(side?A.red:A.blue):'#f3bf63',hit?10:5,false);
    }
  }
  const sprite=(size,paint)=>A.canvas(size,size,3,c=>{
    A.at(c,size/2,size/2,0,1,()=>paint(c));A.grain(c,17);
  });
  const paws=[0,1,2,3,4].map(i=>sprite(78,c=>A.paw(c,i)));
  const disc=sprite(38,A.puck),bell=sprite(50,A.bumper);
  function backdrop(){
    if(!game||!scale)return;
    bg=A.canvas(420,680,scale,c=>{Rinks.draw(c,field);A.grain(c,12)});
  }
  function resize(){
    const box=stage.getBoundingClientRect();
    land=matchMedia('(min-aspect-ratio:23/20)').matches;
    screenW=land?680:420;screenH=land?420:680;
    const fit=Math.max(.1,Math.min(box.width/screenW,box.height/screenH));
    scale=Math.min(3,Math.max(1.25,fit*(devicePixelRatio||1)));
    table.width=Math.round(screenW*scale);table.height=Math.round(screenH*scale);
    table.style.width=screenW*fit+'px';table.style.height=screenH*fit+'px';
    backdrop();if(game){
      facesNow(freeze>0?(game.p.y<340?0:1):-1);
      draw(performance.now()/1000);
    }
  }
  function piece(img,b,w,a,depth){
    A.oval(ctx,b.x+1,b.y+depth,w*.45,w*.4,'#41555424',null);
    A.at(ctx,b.x,b.y,a,1,()=>ctx.drawImage(img,-w/2,-w/2,w,w));
  }
  function draw(time){
    const c=ctx,m=game,p=m.p,wait=m.last===-1,still=reduced.matches;
    c.setTransform(table.width/screenW,0,0,table.height/screenH,0,0);
    c.clearRect(0,0,screenW,screenH);
    if(land){c.translate(680,0);c.rotate(Math.PI/2)}
    c.drawImage(bg,0,0,420,680);
    for(let x of m.layout.pins)piece(bell,{x,y:340},50,.05,4);
    if(wait){
      const q=still?0:Math.sin(time*4);
      A.oval(c,m.me.x,m.me.y,41+q*3,41+q*3,null,'#518d7e88',2);
      const dx=p.x-m.me.x,dy=p.y-m.me.y;
      const angle=Math.atan2(dy,dx)+Math.PI/2;
      if(Math.hypot(dx,dy)>87)A.at(c,m.me.x+Math.sin(angle)*(59+q*4),m.me.y-Math.cos(angle)*(59+q*4),angle,1,()=>{
        A.line(c,'M-10 0 L0 -10 L10 0 M0 -10 V15','#fffdf0',8);
        A.line(c,'M-10 0 L0 -10 L10 0 M0 -10 V15',A.blue,3.5);
      });
      for(let x of [185,210,235])A.line(c,'M'+(x-6)+' 69 l6 -7 l6 7',A.red,2.5);
    }
    if(!still&&trail.length>1){
      for(let i=0;i<trail.length;i++){
        const v=trail[i],s=(i+1)/trail.length;
        A.oval(c,v.x,v.y,1+10*s,1+10*s,'rgba(76,117,131,'+s*.24+')',null);
      }
    }
    for(let i=0;i<(game.practice?1:2);i++){
      const b=i?m.bot:m.me;
      const angle=(i?Math.PI:0)+clamp(b.vx/4200,-.21,.21);
      piece(paws[i?level+1:0],b,78,angle,6);
      if(flash>0&&after===i&&!still)A.oval(c,b.x,b.y,44-flash*90,44-flash*90,null,i?'#dd765588':'#49968988',2);
    }
    piece(disc,p,38,wait||still?0:m.time*2.6,4);
    if(Math.abs(m.spin)>.12&&!m.scored){
      // The hook always points along the upcoming turn, including after a bank.
      c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx)+Math.PI/2);
      c.scale(Math.sign(m.spin),1);
      const arrow='M-15 -16 Q-3 -30 18 -21 M11 -29 L18 -21 L8 -18';
      A.line(c,arrow,'#fff8da',6);A.line(c,arrow,'#99602e',3);
      c.restore();
    }
    for(let item of sparks){
      c.globalAlpha=Math.min(1,item.time*5);
      A.at(c,item.x,item.y,item.spin,item.r/9,()=>A.sparkle(c,0,0,1,item.col,'#83634080'));
    }
    c.globalAlpha=1;
  }
  function tick(dt){
    flash-=dt;
    if(!freeze&&celebration&&(stamp-=dt)<=0){$('call').hidden=true;celebration=''}
    if(freeze>0){
      freeze-=dt;
      if(freeze<=0){
        if(finished)show('result');
        else resetPoint();
      }
    }else if(game.started){
      acc+=dt;
      while(acc>=Hockey.STEP&&!game.scored){
        if(keys.size){
          const v=k=>Number(keys.has(k)),x=v('right')-v('left'),y=v('down')-v('up');
          const step=Hockey.STEP*585/.22/(Math.hypot(x,y)||1);
          game.aim={x:game.me.x+(land?y:x)*step,y:game.me.y+(land?-x:y)*step};
        }
        game.step();acc-=Hockey.STEP;
        if((Math.round(game.time*240)%3)===0){
          trail.push({x:game.p.x,y:game.p.y});if(trail.length>8)trail.shift();
        }
      }
    }
    for(const a of sparks){
      a.x+=a.vx*dt;a.y+=a.vy*dt;a.time-=dt;a.spin+=dt*4;
      a.vx*=Math.exp(-2.5*dt);a.vy*=Math.exp(-1.3*dt);
    }
    if(sparks.length)sparks=sparks.filter(a=>a.time>0);
  }
  function loop(now){
    frame=0;if(screen||document.hidden)return;
    const dt=clamp((now-last)/1000,0,.06);
    if(game.started||now-last>33||reduced.matches){
      last=now;tick(dt);draw(now/1000);
    }
    if(!screen&&(!reduced.matches||game.started))frame=requestAnimationFrame(loop);
  }
  function run(){if(!frame&&!document.hidden){last=performance.now();frame=requestAnimationFrame(loop)}}
  function clearInput(){
    keys.clear();pointer=null;
    if(game)game.aim={x:game.me.x,y:game.me.y};
  }
  function start(){
    unlock();
    if(!game.started){game.started=true;last=performance.now();run();score()}
  }
  function target(e){
    const r=table.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
    return {x:clamp((land?v:u)*420,53,367),y:clamp((land?1-u:v)*680,373,609)};
  }
  table.onpointerdown=e=>{
    if(pointer!==null||screen||freeze||e.button!==0)return;
    e.preventDefault();table.setPointerCapture(e.pointerId);
    pointer=e.pointerId;keys.clear();start();game.aim=target(e);
  };
  table.onpointermove=e=>{if(e.pointerId===pointer)game.aim=target(e)};
  table.onpointerup=e=>{if(e.pointerId===pointer){game.aim=target(e);pointer=null}};
  table.onpointercancel=table.onlostpointercapture=e=>{if(e.pointerId===pointer)clearInput()};
  const controls={ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'left',KeyA:'left',KeyW:'up',KeyS:'down',KeyD:'right'};
  window.addEventListener('keydown',e=>{
    if(screen||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.code==='Escape'||(e.code==='Space'&&!e.target.closest('button,a'))){
      e.preventDefault();if(!e.repeat)show('pause');return;
    }
    const key=controls[e.code];
    if(key&&!freeze&&pointer===null){
      e.preventDefault();if(!e.repeat){table.focus({preventScroll:true});start();keys.add(key)}
    }
  });
  window.addEventListener('keyup',e=>{if(keys.delete(controls[e.code])&&!keys.size)clearInput()});
  function show(which){
    if(which==='menu'||which==='pause'){readBook();audioLabel();}
    if(finished&&freeze>0){freeze=0;which='result'}
    clearInput();screen=which;cancelAnimationFrame(frame);frame=0;
    if(which==='menu')draft={mode,level:Math.min(level,2),field};
    if(which==='result'){$('call').hidden=true;celebration=''}
    renderPanel();if(!dialog.open)dialog.showModal();
    if(screen==='result')panel.querySelector('.go').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function dismiss(){
    screen='';dialog.close();draw(performance.now()/1000);run();
  }
  function closePanel(){
    if(finished)show('result');else dismiss();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
  $('dismiss').onclick=e=>{e.preventDefault();closePanel()};
  $('help').onclick=()=>show('help');
  $('pause').onclick=()=>show('pause');
  $('mode').onclick=()=>show('menu');
  function blur(){if(game.started&&!screen)show('pause');else clearInput()}
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();else if(!screen)run()});
  window.addEventListener('pagehide',blur);
  window.addEventListener('pageshow',()=>{if(!screen)run()});
  window.addEventListener('boopland:languagechange',refresh);
  function node(tag,parent,cls='',txt=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=txt;parent.append(el);return el;
  }
  function art(parent,draw){
    const c=node('canvas',parent);c.width=c.height=230;c.setAttribute('aria-hidden','true');portrait(c,draw);
  }
  function btn(name,action,cls='minor',parent=panel){
    const b=node('button',parent,cls,t(name));
    b.onclick=()=>{unlock();action()};return b;
  }
  const details=(txt,cls='rule')=>node('p',panel,cls,txt);
  function label(i){return t('cat'+i)+' · '+t(grades[i])+' · '+t('field'+i)}
  function renderPanel(){
    panel.replaceChildren();$('dismiss').hidden=screen==='result';
    const heading=node('h2',panel);heading.id='heading';
    const warn=game.started&&!finished;
    if(screen==='menu'){
      heading.textContent=t('menu');
      const select=(parent,key,name,value)=>{
        const b=btn(name,()=>{
          draft[key]=value;renderPanel();
          panel.querySelector('[data-option="'+key+value+'"]')?.focus({preventScroll:true});
        },'choice',parent);
        b.dataset.option=key+value;b.setAttribute('aria-pressed',String(draft[key]===value));return b;
      };
      const row=node('div',panel,'row');
      for(let m of ['quick','practice','cup'])select(row,'mode',m,m);
      if(draft.mode==='cup'){
        const steps=node('div',panel,'steps');
        for(let i=0;i<4;i++){
          const mark=node('span',steps,i===book.round?'now':i<book.round?'past':'later');
          art(mark,g=>A.cat(g,i+1,i<book.round?1:0));
        }
        details((book.round+1)+'/4 · '+label(book.round),'');
        details(t('rule'+book.round));
        details(t('climb')+' · '+t('cups')+' '+book.cups);
      }else{
        if(draft.mode==='quick'){
          const difficulty=node('div',panel,'row');
          grades.slice(0,3).forEach((name,i)=>select(difficulty,'level',name,i));
        }else details(t('solo'));
        const grid=node('div',panel,'grid');
        for(let i=0;i<4;i++){
          const b=select(grid,'field','field'+i,i);
          art(b,g=>fieldIcon(g,i));b.prepend(b.lastChild);
        }
        details(t('rule'+draft.field));
        if(draft.mode==='practice')details(t('best')+' · '+t('shots')+' '+(book['shots'+draft.field]||'—'));
      }
      if(warn)details(t('replace'));
      btn('go',()=>setUp(draft.mode,draft.level,draft.field),'go');
    }else if(screen==='help'){
      heading.textContent=t('help');const how=node('div',panel,'how');
      ['drag','force','defense'].forEach((k,i)=>{
        const d=node('div',how);
        art(d,g=>i===0?A.paw(g,0):i===1?A.at(g,0,0,0,2,()=>A.puck(g)):A.cat(g,0));
        node('span',d,'',t(k));
      });
      details(t('sliceTip'));details(t('keys'));btn('resume',dismiss,'go');
    }else if(screen==='pause'){
      heading.textContent=t('pause');
      art(panel,g=>mode==='cup'?A.cup(g):A.cat(g,0,1));
      details(t(mode)+' · '+t('field'+field),'');
      details(t('rule'+field));details(t('wins')+' '+book.wins+' · '+t('cups')+' '+book.cups+' · '+t('rally')+' '+book.best);
      btn('resume',dismiss,'go');
      const row=node('div',panel,'row');
      btn('restart',()=>setUp(mode,level,field),'minor',row);btn('menu',()=>show('menu'),'minor',row);
    }else{
      const champion=won&&mode==='cup'&&level===3;
      heading.textContent=t(champion?'champ':game.practice?'done':won?'win':'lose',{cat:t('cat'+level)});
      art(panel,g=>champion?A.cup(g):A.cat(g,won?0:level+1,1));
      details(game.practice?t('shots')+' '+game.shots:game.goals.join('  –  '),'numbers');
      details(game.practice?t('best')+' · '+t('shots')+' '+book['shots'+field]:
        t('rally')+' '+game.best+' · '+t('banks')+' '+game.banks+(game.saves?' · '+t('saves')+' '+game.saves:''));
      if(mode==='cup'){
        details(champion?t('cups')+' '+book.cups:(book.round+1)+'/4 · '+label(book.round));
        if(!champion)details(t('rule'+book.round));
      }else if(!game.practice)details(won?t('wins')+' '+book.wins:t('force'));
      btn(mode==='cup'&&!champion?(won?'next':'retry'):'again',()=>setUp(mode,level,field),'go');
      const row=node('div',panel,'row');
      btn('menu',()=>show('menu'),'minor',row);
      if(mode==='quick'&&won&&level<2){
        const step=btn(grades[level+1],()=>setUp('quick',level+1,field),'minor',row);
        step.textContent=t('cat'+(level+1))+' · '+t(grades[level+1])+' →';
      }
    }
  }
  function fieldIcon(g,i){
    if(i===0)return Rinks.flake(g,0,0,3.6,'#538886');
    if(i!==2)A.at(g,i===3?-18:0,0,0,i===3?1.2:1.85,()=>A.bumper(g));
    if(i>=2)A.at(g,i===3?23:0,0,0,i===3?.68:1,()=>A.line(g,'M-25 -2 L0 -26 L25 -2 M-25 25 L0 1 L25 25','#478588',11));
  }
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize',resize);
  resize();setUp('quick',0,0);
})();