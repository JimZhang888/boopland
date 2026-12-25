(() => {
  'use strict';
  // A missing dependency is reported by the common loader with a retry action.
  if(!window.ShutterRiver||!window.ShutterPaint||!window.BooplandI18n)return;
  const R=ShutterRiver, A=ShutterPaint, I=BooplandI18n;
  const $=id=>document.getElementById(id), t=I.t;
  const canvas=$('scene'), ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.shutter-bridge.1', total=R.courses.length;
  const STEP=1/12;
  let save, l, s, prints, bridge, walk, guide, menu='', selection=null, flash=0, elapsed=0;
  let last=0, hidden=document.hidden, needsPaint=true;
  let width,height,ratio;
  const blank=()=>Array(total).fill(0);
  function read(){
    try{return JSON.parse((window.BooplandFeed?.storage??localStorage).getItem(key))}catch{return null}
  }
  function store(){
    try{(window.BooplandFeed?.storage??localStorage).setItem(key,JSON.stringify({marks:save,round:s}))}catch{}
  }
  function valid(v){
    return v && Number.isInteger(v.index) && R.variants[v.index]?.includes(v.seed)
      && Number.isFinite(v.time) && v.time>=0 && v.time<1
      && Number.isInteger(v.undos)&&v.undos>=0 && Array.isArray(v.shots)
      && v.shots.length<=R.courses[v.index][1] && v.shots.every(n=>Number.isFinite(n)&&n>=0&&n<1);
  }
  function start(i,round=null){
    let choices=R.variants[i].filter(seed=>s?.index!==i||s.seed!==seed);
    s=round||{index:i,seed:choices[Math.floor(Math.random()*choices.length)],
      time:i===0?Math.random()*.08:Math.random(),shots:[],slow:false,paused:false,undos:0,helped:false,won:false};
    l=R.build(i,s.seed);
    guide=null;flash=0;walk=null;elapsed=0;
    updateRoute();
    if(!bridge.win)s.won=false;
    if(!s.won&&finished())beginWalk();
    clearFocus();refresh();store();
  }
  function updateRoute(){
    prints=s.shots.flatMap((v,k)=>R.snap(l,v,k));
    bridge=R.route(l,prints)
  }
  function finished(){return bridge.win||s.shots.length===l.film}
  function beginWalk(){
    const nodes=bridge.path.map(f=>({x:f===l.from?66:f===l.to?R.R+44:f.x,y:f.y}));
    // Traverse each reachable surface, including the final landing on the bank.
    if(nodes.length===1)return;
    walk={nodes,time:0,step:reduced.matches ? .22 : .405};
  }
  function finishWalk(){
    walk=null;
    if(bridge.win){
      s.won=true;
      save[s.index]=Math.max(save[s.index],s.undos||s.helped?1:2);
      clearFocus();refresh();store()
    }
  }
  function shoot(){
    if(menu||finished())return;
    s.shots.push(s.time);flash=1;guide=null;
    updateRoute();
    if(finished()){s.paused=false;beginWalk()}
    refresh();store();
  }
  function undo(){
    if(!s.shots.length||s.won)return;
    s.time=s.shots.pop();s.undos++;s.paused=true;
    walk=null;guide=null;flash=0;
    updateRoute();refresh();store()
  }
  function hint(){
    if(finished())return;
    if(guide){guide=null}
    else{
      s.helped=true;
      const times=R.suggestion(l,prints,l.film-s.shots.length);
      if(times){
        const target=times.map(a=>R.frac(a-s.time)).sort((a,b)=>a-b)[0];
        guide=R.fishAt(l,s.time+target);
      }else guide=[];
    }
    refresh();store()
  }
  function step(){
    s.paused=true;advance(STEP,true);refresh();store()
  }
  function feedback(){
    if(s.won)return s.helped||s.undos?'clear':'clean';
    if(bridge.win)return 'walk';
    if(finished())return bridge.reason;
    if(guide)return guide.length?'guide':'stuck';
    if(s.shots.length)return 'partial';
    return l.film===1?'intro':l.film===3?'triple':l.kind>=4?'move':'double'
  }
  function refresh(){
    $('course').textContent=t('level',{n:s.index+1});
    $('chapter').textContent=t('c'+Math.floor(s.index/6));
    $('left').textContent=t('film',{n:l.film-s.shots.length,m:l.film});
    $('film').innerHTML=Array.from({length:l.film},(_,i)=>'<svg class="'+(i<l.film-s.shots.length?'':'used')+'"><use href="#photo"/></svg>').join('');
    $('note').textContent=t(feedback());$('note').classList.toggle('bad',finished()&&!bridge.win);
    $('stop').querySelector('use').setAttribute('href',s.paused?'#resume':'#pause');
    $('stop').querySelector('span').textContent=t(s.paused?'resume':'pause');
    $('stop').classList.toggle('active',s.paused);
    $('mode').textContent=s.won?'':[s.paused?'Ⅱ '+t('pause'):'',s.slow?'¼×':''].filter(Boolean).join('  ');
    $('slow').classList.toggle('active',s.slow);
    $('slow').setAttribute('aria-pressed',String(s.slow));
    $('hint').classList.toggle('active',!!guide);
    $('hint').setAttribute('aria-pressed',String(!!guide));
    $('undo').disabled=!s.shots.length||s.won;
    $('undo').classList.toggle('needed',finished()&&!bridge.win||guide?.length===0);
    $('shutter').disabled=$('hint').disabled=finished();
    $('scene').style.cursor=finished()?'default':'crosshair';
    $('play').hidden=!!s.won;
    $('result').hidden=!s.won;
    if(s.won){
      $('outcome').textContent=t(save.every(Boolean)?'done':'win');
      $('score').textContent=t('score',{n:s.shots.length,u:s.undos});
      $('next').textContent=t(s.index===total-1?'replay':'next');
      $('reward').style.filter=s.undos||s.helped?'saturate(.3)':'none'
    }
    if(menu)renderMenu();
    needsPaint=true;
  }
  function renderMenu(){
    $('heading').textContent=t(menu);
    $('rules').hidden=menu!=='help';
    $('album').hidden=menu!=='levels';
    $('feed').textContent=window.BooplandFeed?.saveNote??'';
    if(menu==='levels'){
      const picker=$('picker');
      picker.replaceChildren();
      save.forEach((rank,i)=>{
        const b=document.createElement('button');
        b.textContent=i+1;
        b.className=['','done','gold'][rank]+(i===s.index?' current':'');
        b.setAttribute('aria-label',t('level',{n:i+1})+(rank?' · '+t(rank===2?'clean':'clear'):''));
        b.onclick=()=>{closeMenu();if(i!==s.index||s.won)start(i)};
        picker.appendChild(b)
      });
      $('progress').textContent=t('progress',{n:save.filter(Boolean).length,m:total,g:save.filter(v=>v===2).length})
    }
  }
  function openMenu(name){
    if(menu){closeMenu();return}
    menu=name;clearFocus();$('veil').hidden=false;document.querySelector('main').inert=true;
    renderMenu();$('sheet').scrollTop=0;
    $('dismiss').focus({preventScroll:true});store()
  }
  function closeMenu(){
    menu='';$('veil').hidden=true;document.querySelector('main').inert=false;last=0;
    clearFocus();needsPaint=true
  }
  function clearFocus(){
    selection?.classList.remove('selected');selection=null;
    if(document.activeElement?.matches('button,a'))document.activeElement.blur()
  }
  function focusOn(button){
    if(!button)return;
    clearFocus();selection=button;button.classList.add('selected');
    button.focus({preventScroll:true});
    if(menu)button.scrollIntoView({block:'nearest'})
  }
  function nav(dx,dy){
    if(menu==='levels'){
      const items=[...$('picker').children],i=items.indexOf(selection);
      return focusOn(i<0?items[s.index]:items[i+dx+6*dy]||$('dismiss'))
    }
    if(menu==='help'){
      if(dy&&$('sheet').scrollHeight>$('sheet').clientHeight){
        $('sheet').scrollBy(0,dy*120);
      }
      return focusOn(dy>0||dx>0?$('ok'):$('dismiss'))
    }
    if(!selection||!selection.offsetWidth||selection.disabled){
      return focusOn(s.won?$('next'):finished()?$('undo'):$('shutter'))
    }
    const center=node=>{
      const r=node.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]
    };
    const [x,y]=center(selection);
    let best=null,cost=Infinity;
    for(const el of document.querySelectorAll('main a,main button:enabled')){
      if(!el.offsetWidth)continue;
      const [a,b]=center(el),front=(a-x)*dx+(b-y)*dy,aside=Math.abs((a-x)*dy-(b-y)*dx);
      if(front>10&&front+aside*2<cost){best=el;cost=front+aside*2}
    }
    focusOn(best)
  }
  function activate(){
    if(selection?.offsetWidth&&!selection.disabled){const e=selection;clearFocus();e.click();return}
    if(menu==='levels')return $('picker').children[s.index].click();
    if(menu)return closeMenu();
    if(s.won)return $('next').click();
    if(finished()&&!bridge.win)return undo();
    shoot()
  }
  $('reset').onclick=$('again').onclick=()=>start(s.index);
  $('next').onclick=()=>start((s.index+1)%total);
  $('help').onclick=()=>openMenu('help');$('levels').onclick=()=>openMenu('levels');
  $('dismiss').onclick=$('ok').onclick=closeMenu;
  $('veil').onclick=e=>{if(e.target===$('veil'))closeMenu()};
  $('undo').onclick=undo;$('hint').onclick=hint;
  $('slow').onclick=()=>{s.slow=!s.slow;refresh();store()};
  $('stop').onclick=()=>{s.paused=!s.paused;last=0;refresh();store()};
  $('frame').onclick=step;
  $('shutter').onclick=shoot;canvas.onclick=shoot;
  document.addEventListener('pointerdown',()=>{if(selection)clearFocus()});
  addEventListener('keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||event.code==='Tab')return;
    const k=event.code;
    if(k==='Enter'&&!selection&&document.activeElement?.matches('a,button')){
      if(event.repeat)event.preventDefault();return
    }
    const shortcuts={KeyR:'reset',KeyL:'levels',KeyS:'slow',KeyP:'stop',KeyH:'hint',KeyZ:'undo',Backspace:'undo',Slash:'help',ArrowRight:'frame',Period:'frame'};
    const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]};
    if(!shortcuts[k]&&!arrows[k]&&!['Enter','Space','Escape'].includes(k))return;
    event.preventDefault();if(event.repeat)return;
    if(k==='Escape')return menu?closeMenu():s.won?openMenu('levels'):$('stop').click();
    if(k==='Space'||k==='Enter')return activate();
    if(arrows[k]&&(menu||s.won||selection||k!=='ArrowRight'))return nav(...arrows[k]);
    if(menu){if(k==='Backspace'||k==='KeyL'||k==='Slash')closeMenu();return}
    if(shortcuts[k]&&$(shortcuts[k]).offsetWidth)$(shortcuts[k]).click();
  });
  let previous=new Map();
  function controllers(){
    let pads;
    try{pads=navigator.getGamepads?.()}catch{return}
    if(!pads)return;
    const fresh=new Map();
    for(const pad of pads){
      if(!pad||!pad.connected||pad.mapping!=='standard')continue;
      const now=Array.from(pad.buttons,b=>b.pressed||b.value>.6);
      now[12]||=pad.axes[1]<-.65;now[13]||=pad.axes[1]>.65;
      now[14]||=pad.axes[0]<-.65;now[15]||=pad.axes[0]>.65;
      fresh.set(pad.index,now);
      const prev=previous.get(pad.index)||[];
      const k=now.findIndex((v,i)=>v&&!prev[i]);
      if(k<0)continue;
      if(k>=12&&k<=15)nav(...[[0,-1],[0,1],[-1,0],[1,0]][k-12]);
      else if(k===0)activate();
      else if(k===1){if(menu)closeMenu();else if(selection)clearFocus();else if(!s.won)undo()}
      else if(k===11){if(menu)closeMenu();start(s.index)}
      else if(menu){if([4,8,9].includes(k))closeMenu()}
      else{
        const id=({2:'slow',3:'frame',4:'help',5:'hint',8:'levels',9:'stop'})[k];
        if(id&&$(id).offsetWidth){clearFocus();$(id).click()}
      }
    }
    previous=fresh
  }
  function art(){
    const paper=document.createElement('canvas');
    paper.width=paper.height=160;A.texture(paper);
    document.body.style.setProperty('--tooth','url('+paper.toDataURL()+')');
    A.set($('reward').getContext('2d'));A.group(56,74,1.8);A.carrot();A.star(19,-18,.6);A.star(-21,6,.5);A.end();
    A.set($('lesson').getContext('2d'));
    A.fish(84,23,1.11,1,1,0,0,true);
    A.line(24,19,143,19,'#b48a49',3,[8,6]);
    A.line(169,57,218,57,'#6b8857',4);
    A.line(207,46,218,57,'#6b8857',4);A.line(207,68,218,57,'#6b8857',4);
    A.print({x:303,y:76,w:120},true);A.print({x:445,y:60,w:118},true);
    A.line(364,76,386,60,'#497761',4,[4,6]);A.rabbit(304,76,.49,1,0,0,false,true);
    A.set(ctx)
  }
  function resize(){
    const r=canvas.getBoundingClientRect();
    width=r.width;height=r.height;
    ratio=Math.min(2.5,devicePixelRatio||1);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    A.set(ctx);render();needsPaint=false
  }
  function render(){
    if(!height||!width)return;
    const u=Math.min(width/720,height/380),v=height/u;
    const scale=Math.min(1.65,Math.max(.72,(v-165)/310));
    const y=n=>127+(n-108)*scale+Math.max(0,v-165-310*scale)*.37;
    const water=y(R.WATER),still=reduced.matches,clock=still?1:elapsed;
    const fish=R.fishAt(l,s.time);
    const size=Math.min(1.19,l.width/119);
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    A.group((width-720*u)/2,0,u);
    ctx.beginPath();ctx.rect(0,0,720,v);ctx.clip();
    // The dashed scale, prints and actors use a shared projection. Only the
    // vertical distance varies between a short landscape and a tall phone.
    for(const bank of [l.from,l.to]){
      const sign=bank===l.from?1:-1;
      A.group(bank.x,y(bank.y),1,0,Math.max(1,(water+60-y(bank.y))/218));
      A.land(0,0,sign);A.end();
      if(!s.won&&!bridge.win){
        const x=bank.x+6*sign,r=y(bank.y),d=l.step*scale;
        A.line(x,r-d,x,r+d,'#a58a63',2.3);
        for(let k=-1;k<=1;k++){
          A.line(x-7,r+k*d,x+8,r+k*d,'#977b51',k===0?4:2);
          A.line(x+12*sign,r+k*d,x+sign*l.stride*.88,r+k*d,k===0?'#b28c58aa':'#bb9b655e',2,[6,7])
        }
      }
    }
    if(!s.won)A.flag(634,y(l.right));
    for(const f of fish){
      const ripple=1-Math.min(1,(water-y(f.y))/205);
      A.dot(f.x,water+13,18+31*ripple,4+ripple*5,'#33818819','#5ca0ad73',1.8);
      if(ripple>.38&&!still)A.spray(f.x,water+4,size*Math.min(1,(ripple-.38)*2),f.vy);
      A.fish(f.x+8*size*f.dir,y(f.y),size,f.id,f.dir,f.vy,clock,still)
    }
    A.group(0,water-380);A.water(clock);A.end();
    if(guide?.length){
      for(const f of guide){
        const xx=f.x-f.w/2,yy=y(f.y);
        A.line(xx,yy,xx+f.w,yy,'#fffcdf',9);
        A.line(xx,yy,xx+f.w,yy,'#d48715',5,[10,7]);A.star(f.x,yy-15,.88)
      }
    }
    for(const f of prints){
      A.print({...f,y:y(f.y)},bridge.seen.has(f),finished()&&!bridge.win&&bridge.block===f)
    }
    if(!finished()){
      const all=[l.from,...prints,...fish,l.to].sort((a,b)=>a.x-b.x);
      for(const f of fish){
        const yy=y(f.y);
        A.line(f.x-f.w/2,yy,f.x+f.w/2,yy,'#fff9dd',5);
        A.line(f.x-f.w/2,yy,f.x+f.w/2,yy,'#92673c',2.6,[9,6])
      }
      for(let j=1;j<all.length;j++){
        const b=all[j];
        for(let i=j-1;i>=0;i--){
          const a=all[i];
          if((fish.includes(a)||fish.includes(b))&&R.reaches(l,a,b)){
            const d=Math.max(6,(b.x-a.x)*.23);
            const xa=Math.min(a.x+a.w/2,b.x-d),xb=Math.max(b.x-b.w/2,xa+d);
            A.line(xa,y(a.y),xb,y(b.y),'#fffde0',7);
            A.line(xa,y(a.y),xb,y(b.y),'#38775a',4,[5,5]);
            break
          }
        }
      }
    }
    for(let j=1;j<bridge.path.length;j++){
      const a=bridge.path[j-1],b=bridge.path[j];
      const x1=Math.min(a.x+a.w/2,(a.x+b.x)/2),x2=Math.max(b.x-b.w/2,(a.x+b.x)/2);
      A.line(x1,y(a.y),x2,y(b.y),'#fffbd6',7);
      A.line(x1,y(a.y),x2,y(b.y),'#367961',4,[6,5])
    }
    if(finished()&&!bridge.win){
      const a=bridge.last,b=bridge.block,mid=(a.x+b.x)/2;
      const x1=Math.min(a.x+a.w/2,mid-12),x2=Math.max(b.x-b.w/2,mid+12);
      const m=(x1+x2)/2,n=(y(a.y)+y(b.y))/2;
      A.line(x1,y(a.y),x2,y(b.y),'#b45332',3,[5,6]);
      A.dot(m,n,13,13,'#fff6db','#be572e',2);
      A.line(m-5,n-5,m+5,n+5,'#b34b28',3);A.line(m-5,n+5,m+5,n-5,'#b34b28',3)
    }
    let rx=66,ry=y(l.left),run=0;
    if(walk){
      const f=walk.time/walk.step,j=Math.min(Math.floor(f),walk.nodes.length-2);
      run=Math.min(1,f-j);
      const a=walk.nodes[j],b=walk.nodes[j+1];
      const prog=run*run*(3-2*run);
      rx=a.x+(b.x-a.x)*prog;
      ry=y(a.y+(b.y-a.y)*prog)-(still?8:30)*Math.sin(run*Math.PI);
    }else if(s.won){rx=R.R+44;ry=y(l.right)}
    else if(finished()&&!bridge.last.bank){rx=bridge.last.x;ry=y(bridge.last.y)}
    if(!run)A.dot(rx-1,ry+2,32,5,'#6d4b3433');
    A.rabbit(rx,ry,Math.min(.965,(ry-1)/148),clock,run,flash,s.won,still);
    if(s.won){
      A.group(rx+40,ry-41,.84,.32);A.carrot();A.end();
      A.star(rx-45,ry-86,.92);A.star(rx+48,ry-132,.71);A.star(rx+38,ry-112,.4);
      for(let j=1;j<bridge.path.length-1;j++){
        const a=bridge.path[j];A.star(a.x,y(a.y)-24+Math.sin(clock*2+j)*4,.55)
      }
    }
    if(flash>0&&!still){
      ctx.fillStyle='rgba(255,249,208,'+flash*.33+')';ctx.fillRect(0,0,720,v);
      A.star(rx+38,ry-48,flash*1.9,'#f9b942')
    }
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle=A.shade(water+38,Math.max(water+46,Math.min(v,water+130)),'#00000000','#000000ff');
    ctx.fillRect(0,water+38,720,v);
    if(720*u<width-1){
      for(const side of [0,720]){
        const g=ctx.createLinearGradient(side,0,side===0?42:678,0);
        g.addColorStop(0,'#000');g.addColorStop(1,'#0000');ctx.fillStyle=g;
        ctx.fillRect(side===0?-2:678,0,44,v)
      }
    }
    A.end();
    if(720*u<width-1){
      const inset=(width-720*u)/2;
      ctx.clearRect(0,0,inset+1,height);
      ctx.clearRect(width-inset-1,0,inset+1,height)
    }
  }
  function advance(dt,manual=false){
    const dtGame=manual?dt:dt*(s.slow ? .25 : 1);
    s.time=R.frac(s.time+dtGame/l.period);elapsed+=dtGame;
    if(walk){
      walk.time+=dt;
      if(walk.time>=walk.step*(walk.nodes.length-1))finishWalk()
    }
    needsPaint=true
  }
  function loop(now){
    if(!hidden&&!window.BooplandLoader){
      controllers();
      const dt=last?Math.min(.09,Math.max(0,(now-last)/1000)):0;
      if(!menu){
        if(!s.paused)advance(dt);
        if(flash>0){flash=Math.max(0,flash-dt*3.6);needsPaint=true}
        if(needsPaint){render();needsPaint=false}
      }
    }
    last=now;
    requestAnimationFrame(loop)
  }
  addEventListener('pagehide',store);
  document.addEventListener('visibilitychange',()=>{
    hidden=document.hidden;last=0;if(hidden)store()
  });
  addEventListener('pageshow',()=>{last=0;needsPaint=true});
  addEventListener('boopland:languagechange',()=>{clearFocus();refresh()});
  const data=read(),round=valid(data?.round)?data.round:null;
  save=Array.isArray(data?.marks)&&data.marks.length===total?
    data.marks.map(v=>[1,2].includes(v)?v:0):blank();
  art();start(window.BooplandFeed?.pick(total)??round?.index??0,round);
  new ResizeObserver(resize).observe(canvas);
  resize();requestAnimationFrame(loop)
})();
