(() => {
  'use strict';
  // A missing dependency is reported by the common loader with a retry action.
  if(!window.ShutterRiver||!window.ShutterPaint||!window.BooplandI18n)return;
  const R=ShutterRiver, A=ShutterPaint, I=BooplandI18n;
  const $=id=>document.getElementById(id), t=I.t;
  const canvas=$('scene'), ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const normalKey='boopland.shutter-bridge.1', starKey='boopland.shutter-bridge.stars.1';
  let stars=false,total=R.courses.length;
  const rounds=[null,null],records=[null,null], editions=4;
  const markIndex=(i,v)=>stars?i*editions+v:i;
  const STEP=1/12;
  let save, l, s, prints, bridge, walk, guide, menu='', selection=null, flash=0, elapsed=0;
  let last=0, hidden=document.hidden, needsPaint=true, frameId=0;
  let width,height,ratio,aligned=false;
  // The two editions have separate level numbers and independent rounds.
  const books = [normalKey, starKey].map(() => window.BooplandFeed?.storage ?? window.BooplandProgress({
    scores: {marks:'max'},
    merge(next, other, before) {
      if (other.round && JSON.stringify(next.round) === JSON.stringify(before.round)) next.round = other.round;
    }
  }));
  function read(key){
    try{return JSON.parse(books[Number(key === starKey)].getItem(key))}catch{return null}
  }
  function store(){
    rounds[Number(stars)]=s;
    try{
      const mem=books[Number(stars)];
      if(stars)mem.setItem(starKey,JSON.stringify({marks:save,round:s,active:true}));
      else mem.setItem(normalKey,JSON.stringify({marks:save,round:s}))
    }catch{}
  }
  function valid(v,challenge){
    if(!v||!Number.isInteger(v.index))return false;
    if(challenge){
      if(!R.decks[v.index]||!Number.isInteger(v.variant)||v.variant<0||v.variant>=editions)return false
    }else if(!R.variants[v.index]?.includes(v.seed))return false;
    return Number.isFinite(v.time) && v.time>=0 && v.time<1
      && Number.isInteger(v.undos)&&v.undos>=0 && Array.isArray(v.shots)
      && v.shots.length<=(challenge?R.decks:R.courses)[v.index][1] && v.shots.every(n=>Number.isFinite(n)&&n>=0&&n<1);
  }
  function edition(i){
    const first=save.slice(i*editions,(i+1)*editions).findIndex(rank=>!rank);
    return first<0?Math.floor(Math.random()*editions):first
  }
  function start(i,round=null,variant=null){
    if(round)s=round;
    else{
      const choices=R.variants[i].filter(seed=>s?.index!==i||s.seed!==seed);
      const layout=stars?{variant:variant??edition(i)}:{seed:choices[Math.floor(Math.random()*choices.length)]};
      s={index:i,...layout,time:!stars&&i===0?Math.random()*.08:Math.random(),
        shots:[],slow:false,paused:false,undos:0,helped:false,won:false}
    }
    l=stars?R.challenge(i,s.variant):R.build(i,s.seed);
    guide=null;flash=0;walk=null;elapsed=0;
    updateRoute();
    if(!bridge.win)s.won=false;
    if(!s.won&&finished())beginWalk();
    clearFocus();refresh();store();
  }
  function enterMode(challenge){
    stars=challenge;
    total=stars?R.decks.length:R.courses.length;
    const mode=Number(stars),round=rounds[mode];
    save=records[mode];
    document.body.classList.toggle('stars',stars);
    start(round?.index??0,round);
    if(!stars&&rounds[1]){
      try{books[1].setItem(starKey,JSON.stringify({
        active:false,marks:records[1],round:rounds[1]
      }))}catch{}
    }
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
      const pos=markIndex(s.index,s.variant);
      save[pos]=Math.max(save[pos],s.undos||s.helped?1:2);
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
  function strip(){
    const row=$('retakes');
    const replace=finished()&&!bridge.win&&s.shots.length>1;
    row.hidden=!replace;$('transport').hidden=replace;
    if(!replace)return;
    row.replaceChildren(row.firstElementChild);
    // Position the marks on the same axes across all exposures.
    s.shots.forEach((time,i)=>{
      const button=document.createElement('button');
      button.dataset.shot=i;
      button.setAttribute('aria-label',t('retake')+' '+(i+1));
      button.title=t('reRule');
      const marks=R.fishAt(l,time).map(f=>{
        const x=4+54*(f.x-R.L)/(R.R-R.L), y=3+24*(f.y-100)/310;
        return '<path d="M'+(x-3.5)+' '+y+'h7"/>';
      }).join('');
      button.innerHTML='<b>'+(i+1)+'</b><svg aria-hidden="true" viewBox="0 0 62 32">'+marks+'</svg>';
      button.onclick=()=>replaceShot(i);
      row.append(button)
    });
  }
  function undo(){replaceShot(s.shots.length-1)}
  function replaceShot(index){
    const next=R.retake(s,index);
    if(!next)return;
    s=next;
    clearFocus();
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
    if(s.won)return stars?'starClear':s.helped||s.undos?'clear':'clean';
    if(bridge.win)return 'walk';
    if(finished())return bridge.reason;
    if(guide)return guide.length?'guide':'stuck';
    if(stars){
      if(!s.shots.length)return 'aim';
      return l.targets.every(g=>prints.some(f=>R.hits(f,g)))?'link':'more'
    }
    if(s.shots.length)return 'partial';
    return l.film===1?'intro':l.film===3?'triple':l.kind>=4?'move':'double'
  }
  function refresh(){
    const label=stars?'★ '+(s.index+1)+' · '+String.fromCharCode(65+s.variant):t('level',{n:s.index+1});
    $('course').textContent=label;
    $('switch').querySelector('span').textContent=t(stars?'classic':'stars');
    $('switch').querySelector('use').setAttribute('href',stars?'#back':'#prize');
    $('switch').title=t('toggle');
    $('chapter').textContent=stars?t('stars')+' '+l.targets.filter(g=>prints.some(f=>R.hits(f,g))).length+'/'+l.targets.length:t('c'+Math.floor(s.index/6));
    strip();
    $('left').textContent=t('film',{n:l.film-s.shots.length,m:l.film});
    $('film').innerHTML=Array.from({length:l.film},(_,i)=>'<svg class="'+(i<l.film-s.shots.length?'':'used')+'"><use href="#photo"/></svg>').join('');
    const value=(Math.ceil(bridge.excess*10)/10).toLocaleString(I.language,{minimumFractionDigits:1});
    const msg=feedback();aligned=false;
    $('note').textContent=t(msg,{x:value,n:l.targets?.length});
    $('note').classList.toggle('bad',finished()&&!bridge.win);
    $('stop').querySelector('use').setAttribute('href',s.paused?'#resume':'#pause');
    $('stop').querySelector('span').textContent=t(s.paused?'resume':'pause');
    $('stop').classList.toggle('active',s.paused);
    const ready=s.paused&&!finished()&&R.canCross(l,prints.concat(R.fishAt(l,s.time)));
    $('mode').textContent=s.won?'':[s.paused?'Ⅱ '+t('pause'):'',s.slow?'¼×':'',ready?'✓ '+t('ready'):''].filter(Boolean).join('  ');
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
      $('outcome').textContent=t(stars?'starWin':save.every(Boolean)?'done':'win');
      const again=$('again').querySelector('span');
      again.dataset.i18n=stars?'swap':'restart';again.textContent=t(again.dataset.i18n);
      drawReward();
      $('score').textContent=t('score',{n:s.shots.length,u:s.undos});
      const loop=s.index===total-1;
      $('next').textContent=loop?'↻ '+(stars?'★ 1':t('level',{n:1})):t('next');
      $('next').setAttribute('aria-label',loop?t('replay')+' · '+t('level',{n:1}):t('next'));
      $('reward').style.filter=s.undos||s.helped?'saturate(.3)':'none'
    }
    if(menu)renderMenu();
    redraw();
  }
  function renderMenu(){
    $('heading').textContent=t(stars&&menu==='levels'?'stars':menu);
    $('rules').hidden=menu!=='help';
    document.querySelectorAll('.medal').forEach(p=>{
      p.dataset.i18n=stars?'starMedal':'medal';p.textContent=t(p.dataset.i18n)
    });
    $('album').hidden=menu!=='levels';
    $('feed').textContent=window.BooplandFeed?.saveNote??'';
    if(menu==='levels'){
      const picker=$('picker');
      picker.replaceChildren();
      $('pickInfo').hidden=!stars;
      for(let i=0;i<total;i++){
        const marks=stars?save.slice(i*editions,(i+1)*editions):[save[i]];
        const rank=Math.min(...marks);
        const b=document.createElement('button');
        b.textContent=i+1;
        if(stars){
          const row=document.createElement('span');
          for(const m of marks){
            const dot=document.createElement('i');dot.className=['','filled','perfect'][m];row.append(dot)
          }
          b.append(row)
        }
        b.className=['','done','gold'][rank]+(i===s.index?' current':'');
        b.setAttribute('aria-label',t('level',{n:i+1})+(stars?' · '+marks.filter(Boolean).length+'/'+editions:rank?' · '+t(rank===2?'clean':'clear'):''));
        b.onclick=()=>{
          closeMenu();
          if(stars&&s.index===i)swap();
          else if(i!==s.index||s.won)start(i)
        };
        picker.appendChild(b)
      }
      $('progress').textContent=t('progress',{n:save.filter(Boolean).length,m:save.length,g:save.filter(v=>v===2).length})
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
    clearFocus();redraw()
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
  function swap(){start(s.index,null,(s.variant+1)%editions)}
  $('switch').onclick=()=>{store();enterMode(!stars)};
  $('reset').onclick=()=>start(s.index,null,stars?s.variant:null);
  $('again').onclick=()=>stars?swap():start(s.index);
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
    if(event.altKey||event.metaKey||event.ctrlKey)return;
    if(event.code==='Tab'){selection?.classList.remove('selected');selection=null;return}
    const k=event.code;
    if((k==='Enter'||k==='Space')&&!selection&&document.activeElement?.matches('a,button')){
      if(event.repeat)event.preventDefault();return
    }
    if(!menu&&!$('retakes').hidden&&/^(Digit|Numpad)[123]$/.test(k)){
      event.preventDefault();
      if(!event.repeat)replaceShot(Number(k.at(-1))-1);
      return
    }
    const shortcuts={KeyC:'switch',KeyR:'reset',KeyL:'levels',KeyS:'slow',KeyP:'stop',KeyH:'hint',KeyZ:'undo',Backspace:'undo',Slash:'help',ArrowRight:'frame',Period:'frame'};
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
      else if(k===11){if(menu)closeMenu();$('reset').click()}
      else if(menu){if([4,8,9].includes(k))closeMenu()}
      else{
        const id=({2:'slow',3:'frame',4:'help',5:'hint',7:'switch',8:'levels',9:'stop'})[k];
        if(id&&$(id).offsetWidth){clearFocus();$(id).click()}
      }
    }
    previous=fresh;
    return fresh.size>0;
  }
  function drawReward(){
    const c=$('reward').getContext('2d');A.set(c);c.clearRect(0,0,112,128);
    A.group(56,74,1.8);
    if(stars)badge(0,-6,1.49);
    else A.carrot();
    A.star(19,-18,.6);A.star(-21,6,.5);A.end();A.set(ctx)
  }
  function art(){
    const paper=document.createElement('canvas');
    paper.width=paper.height=160;A.texture(paper);
    document.body.style.setProperty('--tooth','url('+paper.toDataURL()+')');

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
  function badge(x,y,scale){
    A.group(x,y,scale);
    A.p('M-4 -11 Q0 -21 4 -11 L6 -7 L15 -5 Q19 -4 14 1 L10 5 L11 13 Q12 18 6 15 L0 12 L-8 15 Q-13 17 -11 11 L-10 5 L-16 -2 Q-20 -5 -12 -6 L-6 -7 Z',
      A.shade(-16,17,'#fff3a1','#ffce43','#f59b30'),'#925123',2.15);
    A.p('M-12 -3 L-4 -5 L0 -12 M4 11 L8 13',null,'#fffbd7',1.7);
    A.dot(-4,1,1.45,2.6,'#77451f');A.dot(4,1,1.45,2.6,'#77451f');
    A.p('M-2 5 Q0 7 2 5',null,'#915228',1.3);
    A.end()
  }
  function targetArt(fish,y,scale,clock){
    for(const g of l.targets){
      const shot=bridge.path.find(f=>R.hits(f,g))||prints.find(f=>R.hits(f,g));
      const captured=shot&&bridge.path.includes(shot);
      const live=!finished()&&fish.some(f=>R.hits(f,g));
      const x=g.x,cy=y(g.y),rx=g.rx,ry=g.ry*scale;
      if(shot){
        const ink=captured?'#377156':'#bd6b23';
        A.line(shot.x-shot.w/2, y(shot.y),shot.x+shot.w/2,y(shot.y),ink,5);
        badge(shot.x,y(shot.y)-23,1);
        if(captured){
          A.dot(shot.x+14,y(shot.y)-17,9,9,'#357658','#fff7de',1.5);
          A.line(shot.x+10,y(shot.y)-17,shot.x+13,y(shot.y)-13,'#fff',2.2);
          A.line(shot.x+13,y(shot.y)-13,shot.x+19,y(shot.y)-20,'#fff',2.2)
        }
        continue
      }
      const ink=finished()?'#b64a29':live?'#267151':'#b5761f';
      ctx.beginPath();ctx.roundRect(x-rx,cy-ry,2*rx,2*ry,9);
      ctx.fillStyle=live?'#9bdf955e':'#ffca4c25';ctx.fill();
      ctx.strokeStyle='#fff8dc';ctx.lineWidth=6;ctx.stroke();
      ctx.strokeStyle=ink;ctx.lineWidth=live?4:3.1;ctx.setLineDash(live?[]:[8,6]);ctx.stroke();ctx.setLineDash([]);
      badge(x,cy-ry-16+Math.sin(clock*3)*2,live?1.23:1.06);
      if(live){A.star(x+25,cy-ry-19,.72);A.star(x-20,cy-ry-7,.46)}
    }
  }
  function render(){
    if(!height||!width)return;
    const u=Math.min(width/720,height/380),v=height/u;
    const scale=Math.min(1.65,Math.max(.72,(v-165)/310));
    const y=n=>127+(n-108)*scale+Math.max(0,v-165-310*scale)*.37;
    const water=y(R.WATER),still=reduced.matches,clock=still?1:elapsed;
    const fish=R.fishAt(l,s.time);
    if(stars&&!guide&&!finished()){
      const inBox=l.targets.some(g=>!prints.some(f=>R.hits(f,g))&&fish.some(f=>R.hits(f,g)));
      const ready=inBox&&(s.shots.length+1<l.film||R.canCross(l,prints.concat(fish)));
      if(ready!==aligned){
        aligned=ready;
        $('note').textContent=t(ready?'aligned':feedback());
      }
    }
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
      if(stars)for(const f of fish){
        const match=l.targets.some(g=>R.hits(f,g));
        A.dot(f.x,y(f.y),match?7:5,match?7:5,match?'#1b7751':'#93522c','#fff8df',2.8)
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
    if(stars)targetArt(fish,y,scale,clock);
    if(finished()&&!bridge.win&&bridge.block?.rx){
      const g=bridge.block;
      const nearest=prints.slice().sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y))[0];
      const x=nearest.x,j=y(nearest.y);
      A.line(x,j,g.x,y(g.y),'#b64a29',3,[6,6]);
      A.dot(x,j,9,9,'#fff6db','#b64a29',2);
      A.line(x-4,j-4,x+4,j+4,'#b34b28',2.5);A.line(x-4,j+4,x+4,j-4,'#b34b28',2.5)
    }else if(finished()&&!bridge.win&&bridge.block){
      const a=bridge.last,b=bridge.block,mid=(a.x+b.x)/2;
      // Keep the gauge beside Bunny when two prints from one fish overlap.
      const stack=b.x-a.x<82;
      const x1=stack?mid+45:Math.min(a.x+a.w/2,mid-12);
      const x2=stack?mid+73:Math.max(b.x-b.w/2,mid+12);
      const m=(x1+x2)/2,n=(y(a.y)+y(b.y))/2;
      const horizon=Math.sign(b.y-a.y)*l.step;
      if(bridge.reason==='far'){
        A.line(x1,y(a.y),x1+l.gap,y(a.y),'#30735f',4);
        A.line(x1+l.gap,y(a.y)-7,x1+l.gap,y(a.y)+7,'#30735f',3)
      }else{
        const limit=y(a.y+horizon);
        A.line(x1,y(a.y),x1,limit,'#30735f',4);
        A.line(x1-8,limit,x2+4,limit,'#30735f',2.8,[5,5]);
        A.line(x2,limit,x2,y(b.y),'#bd4c2b',4)
      }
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
      A.group(rx+40,ry-41,.84,.32);
      if(stars)badge(0,-2,1.28);else A.carrot();
      A.end();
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
  function wake(){
    if(!frameId&&!hidden)frameId=requestAnimationFrame(loop)
  }
  function redraw(){needsPaint=true;wake()}
  function loop(now){
    frameId=0;
    if(hidden)return;
    if(window.BooplandLoader){last=now;wake();return}
    const polling=controllers();
    const dt=last?Math.min(.09,Math.max(0,(now-last)/1000)):0;
    if(!menu){
      // The changing fish positions are gameplay, even with reduced motion.
      if(!s.paused&&!s.won)advance(dt);
      if(flash>0){flash=Math.max(0,flash-dt*3.6);needsPaint=true}
      if(needsPaint){render();needsPaint=false}
    }
    last=now;
    if(polling||(!menu&&(!s.paused&&!s.won||flash>0)))wake()
  }
  addEventListener('pagehide',store);
  function visibility(e){
    hidden=document.hidden||e.type==='blur';last=0;if(hidden)store();else redraw()
  }
  addEventListener('blur',visibility);
  addEventListener('focus',visibility);
  document.addEventListener('visibilitychange',visibility);
  addEventListener('pageshow',()=>{last=0;redraw()});
  addEventListener('gamepadconnected',wake);
  reduced.addEventListener?.('change',redraw);
  addEventListener('boopland:languagechange',()=>{clearFocus();refresh()});
  const data=read(normalKey),missions=read(starKey);
  [data,missions].forEach((d,i)=>{
    if(valid(d?.round,!!i))rounds[i]=d.round;
    const size=i?R.decks.length*editions:R.courses.length;
    records[i]=Array.isArray(d?.marks)&&d.marks.length===size?
      d.marks.map(v=>[1,2].includes(v)?v:0):Array(size).fill(0)
  });
  art();
  if(window.BooplandFeed){
    save=records[0];start(window.BooplandFeed.pick(total))
  }else enterMode(!!(missions?.active&&rounds[1]));
  new ResizeObserver(resize).observe(canvas);
  resize();wake()
})();
