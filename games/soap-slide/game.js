(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { draw, board, paper } = SoapArt;
  const { rink, directions } = SoapRules;
  const levels = SoapLevels, N = levels.length;
  const canvas = $('board'), ctx = canvas.getContext('2d');
  const popup = $('popup'), content = $('content');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const t = (key, values) => BooplandI18n.t('soap.'+key, values);
  const chapter = ['first','rims','water','flowers','pair','master','relay'];
  const arrows = ['up','right','down','left'];
  const key = 'boopland:soap-slide:v1';
  let storage, profile;
  try {
    storage = window.BooplandFeed?.storage ?? window.BooplandProgress();
    profile = JSON.parse(storage.getItem(key));
  } catch { /* A damaged save is treated as an empty one. */ }
  const minimums=[];
  const traceOf=(data,i)=>{
    const seq=data?.traces?.[i];
    return typeof seq==='string' && /^[0123]{1,8192}$/.test(seq) ? seq : '';
  };
  const scoreOf=(data,i)=>{
    const n=data?.best?.[i];
    return Number.isSafeInteger(n) && n>0 && n<=8192 && n>=minimum(i) ? n : 0;
  };
  const traces=Array.from({length:N},(_,i)=>traceOf(profile,i));
  const best=Array.from({length:N},(_,i)=>scoreOf(profile,i));
  let index=window.BooplandFeed?.pick(N) ?? (Number.isInteger(profile?.index)&&profile.index>=0&&profile.index<N?profile.index:0);
  let sound=profile?.sound!==false;
  let b, distance, state, par, history, path, page=0, modal='', hint=-1, hover=-1;
  let pointer=null, slide=null, splash=null, impact=null, settleAt=0;
  let cell, padPx, base, width, height, frame=0;
  let context, noSave=!storage;
  const now=()=>performance.now();

  function minimum(i) {
    // The short optimum list is derived from the bundled boards lazily.
    if(minimums[i])return minimums[i];
    const r=rink(levels[i]);
    return minimums[i]=r.solve().get(r.initial);
  }
  function stars(moves,target){
    return !moves?0:moves<=target?3:moves<=target+2?2:1;
  }
  let lastSnapshot;
  function sync(){
    if(!storage)return;
    try {
      const raw=storage.getItem(key);
      if(!raw||raw===lastSnapshot)return;
      const other=JSON.parse(raw);
      // A second tab may have solved a different level. Keep the faster
      // solution on each board and leave this tab's active attempt alone.
      for(let i=0;i<N;i++){
        const n=scoreOf(other,i);
        if(n && (!best[i]||best[i]>n))best[i]=n;
        if(i!==index)traces[i]=traceOf(other,i);
      }
      lastSnapshot=raw;
    } catch { /* Do not adopt corrupt progress. */ }
  }
  function save(setting){
    if (!storage) return;
    sync();
    try {
      const raw=JSON.stringify({index,best,traces,sound,finish:won()?path:''});
      storage.setItem(key,raw,setting);
      lastSnapshot=raw;
      noSave=false;
    } catch { noSave=true; }
  }
  function unlockAudio(){
    if (!sound || document.hidden) return;
    try {
      context ??= new (window.AudioContext||window.webkitAudioContext)();
      if(context.state==='suspended') context.resume().catch(()=>{});
    } catch { /* Effects are optional. */ }
  }
  // Brief glissandi mimic bubbles breaking and a soft rubber bump.
  function pop(hz,end,volume,duration,delay=0) {
    if (!context || !sound || document.hidden || context.state!=='running') return;
    const start=context.currentTime+delay, finish=start+duration;
    const osc=context.createOscillator(),g=context.createGain();
    osc.frequency.setValueAtTime(hz,start);
    osc.frequency.exponentialRampToValueAtTime(end,finish);
    g.gain.setValueAtTime(.0001,start);
    g.gain.exponentialRampToValueAtTime(volume,start+.008);
    g.gain.exponentialRampToValueAtTime(.0001,finish);
    osc.connect(g);g.connect(context.destination);
    osc.start(start);osc.stop(finish+.005);
  }
  function load(i,restart=false,finish=''){
    index=i;
    b=rink(levels[index]); distance=b.solve(); par=distance.get(b.initial);
    minimums[index]=par;
    state=b.initial;history=[];path='';
    if(typeof finish!=='string'||!best[i]||!/^[0123]{1,8192}$/.test(finish))finish='';
    if(!restart){
      const route=finish||traces[i];
      for(const digit of route){
        const next=b.slide(state,Number(digit));
        if(next===state||!distance.has(state)||
           (next===b.home && (!finish||path.length!==route.length-1))){
          history=[];state=b.initial;path='';break;
        }
        history.push(state);path+=digit;state=next;
      }
    }
    if(finish&&(!won()||path.length<best[i])){history=[];state=b.initial;path='';}
    traces[i]=won()?'':path;
    resetEffects();
    update();save();resize();
    if(won())show('result');
  }
  function resetEffects(){
    pointer=slide=splash=impact=null;
    hint=hover=-1;
    settleAt=0;
  }
  function undo(){
    if(!history.length || modal || won()) return;
    state=history.pop();path=path.slice(0,-1);
    traces[index]=path;
    resetEffects();update();save();redraw();
    pop(310,170,.06,.15);
  }
  function won(){return state===b.home;}
  function dead(){return !distance.has(state);}
  function suggest(){
    if(dead()||won()||slide) return;
    if(hint!==-1)hint=-1;
    else hint=directions.findIndex((_,d)=>distance.get(b.slide(state,d))===distance.get(state)-1);
    hover=-1; update();redraw(); pop(520,840,.045,.11);
  }
  function attempt(d){
    if(modal||document.hidden||won()||dead())return;
    // The destination is already committed. Finish its animation before a new swipe
    // so rapid turns, Undo and Help all see the same path as the player.
    if(slide)land(now());
    const to=b.slide(state,d);
    if(to===state){
      impact={t:now(),d};pop(126,79,.055,.09);redraw();return;
    }
    const from=state, at=now();
    const p=state&63, q=to&63;
    const cells=Math.abs(q-p)/(d%2?1:b.width);
    const duration=reduced.matches?0:115+cells*45;
    history.push(state);path+=d;state=to;
    slide={from,to,d,at,duration,cells,clean:b.remaining(from)>b.remaining(to)};
    hint=hover=-1;impact=splash=null;
    traces[index]=won()?'':path;
    if(won()){
      best[index]=Math.min(best[index]||Infinity,path.length);
      settleAt=at+duration+(reduced.matches?0:520);
    }
    save(); update();redraw();
    pop(205,440,.022,.115);
    if(!duration)land(at);
  }
  function land(time){
    const last=slide;
    slide=null;
    if(!last)return;
    if(!reduced.matches)splash={...last,t:time};
    if(last.clean){
      pop(435,915,.072,.135);pop(710,1120,.04,.1,.055);
    } else if((last.from>>6)!==(last.to>>6))pop(283,570,.07,.14);
    else pop(210,113,.047,.094);
    if(won()){
      pop(420,1200,.06,.22,.065);pop(770,1540,.045,.19,.155);
    }
    update();redraw();
  }
  function symbol(name,className=''){
    const el=document.createElement('canvas');el.width=el.height=128;
    el.className=className;el.setAttribute('aria-hidden','true');
    draw(el.getContext('2d'),name,64,64,124);
    return el;
  }
  function rating(count,large=false){
    const el=document.createElement('span');el.className='rating'+(large?' result':'');
    for(let i=0;i<3;i++)el.append(symbol('star',i<count?'':'dim'));
    el.setAttribute('aria-label',count+'/3');return el;
  }
  function note(){
    if(won())return t(path.length===par?'perfect':'win');
    if(dead())return t('dead');
    if(hint>=0)return t('hintMove',{dir:t(arrows[hint]).toLowerCase(),n:distance.get(state)});
    if(index>=72&&(!history.length||b.raised(b.grid[state&63],history.at(-1)>>>6)))return t('raised');
    if(!b.remaining(state))return t('clear');
    if((state&63)===b.home)return t('early');
    if(history.length) {
      const before=history.at(-1)>>>6;
      if(b.water.some(v=>v&before&~(state>>>6)))return t('splashed');
    }
    if(!index && (!path || path==='1'))return t(!path?'start':'gone');
    if(index===2&&!path)return t('puzzle');
    if(index===12&&!path)return t('wall');
    if(b.water.some(v=>v&(state>>>6)))return t('puddle');
    if(index>=36&&index<48&&!path)return t('mat');
    return t('basic');
  }
  function update(){
    const n=index+1, m=b.remaining(state);
    const text=t('level',{n});
    $('levels').querySelector('b').textContent=text;
    $('levels').setAttribute('aria-label',text+' · '+t('levels'));
    $('moves').textContent=t('moves',{n:path.length});
    $('goal').querySelector('b').textContent=par;
    $('goal').title=t('target',{n:par});$('goal').setAttribute('aria-label',$('goal').title);
    $('left').querySelector('b').textContent=m;
    $('left').title=t('mud',{n:m});$('left').setAttribute('aria-label',$('left').title);
    const p=state&63;
    canvas.setAttribute('aria-label',t('read',{n,x:p%b.width+1,y:Math.floor(p/b.width)+1,m}));
    $('sound').title=t(sound?'mute':'unmute');
    $('sound').setAttribute('aria-label',$('sound').title);
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').querySelector('use').setAttribute('href',sound?'#soundOn':'#soundOff');
    $('undo').disabled=!path || won();
    $('undo').classList.toggle('lit',dead());
    $('hint').disabled=won()||dead()||!!slide;
    $('hint').setAttribute('aria-pressed',String(hint>=0));
    $('message').textContent=note();
    $('message').className=dead()?'danger':hint>=0?'tip':'';
  }
  function node(tag,text,cls=''){
    const el=document.createElement(tag);el.className=cls;
    if(text)el.textContent=text;
    return el;
  }
  function action(label,handler,primary=false){
    const el=node('button',t(label),'action'+(primary?' primary':''));
    el.onclick=handler;
    return el;
  }
  function dismiss(){
    if(modal==='result')return;
    modal='';popup.close();redraw();
  }
  function show(type){
    if(won() && !modal && type!=='result')return;
    if(!modal){
      sync();
      hover=-1; pointer=null;
      if(slide)land(now());
      impact=splash=null;
      update();paint(now());
      page=Math.floor(index/12);
    }
    modal=type;
    $('close').hidden=type==='result';
    content.replaceChildren();
    if(type==='help'){
      $('heading').textContent=t('help');
      for(const [mark,key] of [['soap','playRule'],['stain','stainRule'],['dish','dishRule'],['puddle','poolRule'],['mat','matRule']]){
        const row=node('div','','rule');
        row.append(symbol(mark),node('span',t(key)));
        content.append(row);
      }
      content.append(node('p',t('raised'),'small'));
      content.append(node('p',t('starRule'),'small'),action('resume',dismiss,true));
    } else if(type==='levels'){
      $('heading').textContent=t('levels');
      const bar=node('div','','leaf');
      function turn(delta){
        const btn=node('button');
        btn.setAttribute('aria-label',t(delta>0?'later':'earlier'));
        btn.innerHTML='<svg aria-hidden="true"><use href="#back"/></svg>';
        btn.onclick=()=>{
          page=(page+chapter.length+delta)%chapter.length;
          show('levels');
          content.querySelectorAll('.leaf button')[delta>0?1:0].focus({preventScroll:true});
        };
        return btn;
      }
      bar.append(turn(-1),node('b',t(chapter[page])),turn(1));
      const grid=node('div','','choices');
      for(let i=page*12;i<page*12+12;i++){
        const el=node('button',i+1,traces[i]?'saved':'');
        const number=stars(best[i],best[i]?minimum(i):0);
        el.append(rating(number));el.dataset.index=i;
        if(i===index)el.setAttribute('aria-current','true');
        el.setAttribute('aria-label',t('level',{n:i+1})+' · '+number+'/3');
        if(best[i])el.title=t('summary',{n:best[i],par:minimum(i)});
        el.onclick=()=>{dismiss();load(i);};
        grid.append(el);
      }
      const totals=node('div','','summary');
      const score=best.reduce((total,n,i)=>total+(n?stars(n,minimum(i)):0),0);
      totals.append(t('total',{n:best.filter(Boolean).length,total:N}),' · ',symbol('star'),score+'/'+N*3);
      content.append(bar,grid,totals);
      if(noSave||window.BooplandFeed)content.append(node('p',window.BooplandFeed?.saveNote??t('saved'),'small'));
    }else{
      $('heading').textContent=t(best.every(Boolean)?'finish':path.length===par?'perfect':'win');
      const group=node('div','','group');
      const go=i=>{modal='';popup.close();load(i,true);};
      const next=best.findIndex((v,i)=>i>index&&!v);
      group.append(action('restart',()=>go(index)),action('levels',()=>show('levels')));
      if(index<N-1||best.includes(0)){
        group.append(action('next',()=>{
          const target=index+1<N?index+1:next>=0?next:best.indexOf(0);
          modal='';popup.close();load(target);
        },true));
      }
      content.append(rating(stars(path.length,par),true),node('p',t('summary',{n:path.length,par})),group);
    }
    if(!popup.open)popup.showModal();
    popup.scrollTop=0;
    const focus=type==='help'?$('close'):content.querySelector('.primary,[aria-current]')||$('close');
    focus.focus({preventScroll:true});
  }
  function close(){
    if(won()){
      if(modal==='result'){show('levels');return;}
      show('result');
    }else dismiss();
  }

  function resize(){
    const area=$('stage').getBoundingClientRect();
    if(!area.width||!area.height)return;
    cell=Math.min((area.width-1)/(b.width+.52),(area.height-1)/(b.height+.52),144);
    padPx=.26*cell;
    width=(b.width+.52)*cell;height=(b.height+.52)*cell;
    const ratio=Math.min(3,Math.max(1.5,devicePixelRatio||1));
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    $('play').style.setProperty('--span',Math.max(560,Math.min(width,690))+'px');
    $('play').style.setProperty('--gap',Math.max(0,(area.height-height)/2-28)+'px');
    base=board(b,cell,padPx,ratio);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    ctx.lineCap=ctx.lineJoin='round';
    paint(now());
  }
  function center(pos){
    return [(pos%b.width+.5)*cell+padPx,(Math.floor(pos/b.width)+.5)*cell+padPx];
  }
  function between(a,z,f){return a+(z-a)*f;}
  function at(pos){return center(pos&63);}
  function sparkle(x,y,scale,t){
    const r=scale*(.85+Math.sin(t*.016)*.15);
    draw(ctx,'shine',x,y,r);
  }
  function trail(effect,f,age){
    const [x,y]=at(effect.from), [ex,ey]=at(effect.to);
    const vx=(ex-x)*f, vy=(ey-y)*f;
    ctx.save();ctx.translate(x,y);
    ctx.rotate(Math.atan2(vy,vx));ctx.scale(cell,cell);
    const length=Math.hypot(vx,vy)/cell;
    const fade=1-age;
    ctx.globalAlpha=fade*.92;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);
    ctx.strokeStyle='#bce5df';ctx.lineWidth=.53;ctx.stroke();
    for(let j=0;j<5;j++){
      const offset=(j-2)*.116;
      ctx.beginPath();ctx.moveTo(-.05+(j%3)*.1,offset);
      ctx.quadraticCurveTo(length*.5,offset+.03,length,offset-.02);
      ctx.lineWidth=[.025,.067,.14,.03,.046][j];ctx.strokeStyle='#ffffffda';ctx.stroke();
    }
    for(let j=0;j<effect.cells*5;j++){
      const x0=(j+.3)/5;
      if(x0>length-.2)break;
      const side=j%2?1:-1;
      const y0=side*(.14+Math.sin(j*12.8)*.11+age*.28);
      draw(ctx,'bubble',x0-age*.09,y0,(.09+.095*(j%3)/2)*fade**.5);
    }
    ctx.restore();
  }
  function spray(x,y,age,clean){
    ctx.save();
    ctx.globalAlpha=Math.min(1,(1-age)*2);
    const count=clean?9:4;
    for(let i=0;i<count;i++){
      const theta=(i/count)*Math.PI*2-.5;
      const r=(.26+(.35+.15*(i%2))*Math.sqrt(age))*cell;
      const dx=Math.cos(theta)*r,dy=Math.sin(theta)*r*.86-age*.14*cell;
      const size=(i%3===1?.21:.13)*cell;
      if(clean&&i%3===0)sparkle(x+dx,y+dy,size*1.45,age*100);
      else draw(ctx,'bubble',x+dx,y+dy,size*(1-age*.45));
    }
    ctx.restore();
  }
  function ripple(x,y,progress){
    if(progress<0||progress>=1)return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(cell,cell);
    ctx.globalAlpha=(1-progress)**.8;
    ctx.beginPath();
    ctx.ellipse(0,0,.34+.22*progress,.26+.19*progress,0,0,Math.PI*2);
    ctx.strokeStyle='#5aaebc';ctx.lineWidth=.024;ctx.stroke();
    for(let i=0;i<7;i++){
      const theta=i*2*Math.PI/7, r=.23+Math.sqrt(progress)*.39;
      const dx=Math.cos(theta)*r,dy=Math.sin(theta)*r*.79-.13*Math.sin(Math.PI*progress);
      draw(ctx,'bubble',dx,dy,(i%2?.17:.12)*(1-.55*progress));
    }
    ctx.restore();
  }
  function preview(dir,hot) {
    if(dir<0)return;
    const dest=b.slide(state,dir);
    if(dest===state)return;
    const [x,y]=at(state), [tx,ty]=at(dest);
    ctx.save();
    ctx.strokeStyle=hot?'#c58327':'#548675';ctx.lineWidth=Math.max(1.9,cell*.033);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);
    ctx.setLineDash([cell*.055,cell*.09]);ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle=hot?'#f3c54d37':'#87caa130';
    ctx.beginPath();ctx.roundRect(tx-cell*.45,ty-cell*.45,cell*.9,cell*.9,cell*.14);
    ctx.fill();ctx.stroke();ctx.restore();
  }
  function chevron(d,x,y,highlight,time){
    const r=.553+(highlight&&!reduced.matches?.028*Math.sin(time*.009):0);
    ctx.save();
    ctx.translate(x,y);ctx.scale(cell,cell);ctx.rotate(Math.PI*d/2);
    ctx.translate(0,-r);
    const s=Math.max(.086,4.3/cell)*(highlight?1.3:1);
    ctx.beginPath();ctx.moveTo(-s,s*.43);ctx.lineTo(0,-s*.35);ctx.lineTo(s,s*.43);
    ctx.lineWidth=s*.98;ctx.strokeStyle='#ffffec';ctx.stroke();
    ctx.lineWidth=s*.57;ctx.strokeStyle=highlight?'#c7771f':'#528371';ctx.stroke();
    ctx.restore();
  }
  function pad(x,y,raised){
    ctx.save();ctx.translate(x,y);ctx.scale(cell,cell);
    ctx.lineJoin=ctx.lineCap='round';
    ctx.strokeStyle=raised?'#8c4225':'#417492';
    ctx.lineWidth=.031;
    ctx.fillStyle=raised?'#f2a84c':'#bbdbe8';
    const path=()=>{
      ctx.beginPath();ctx.roundRect(-.405,-.375,.81,.75,.18);
      ctx.fill();ctx.stroke();
    };
    if(raised){ctx.translate(0,.045);path();ctx.translate(0,-.105)}
    else ctx.setLineDash([.075,.051]);
    path();ctx.setLineDash([]);
    ctx.strokeStyle=raised?'#803819':'#356986';
    ctx.lineWidth=.083;
    for(const a of [-.12,.12]){
      ctx.beginPath();
      if(raised){ctx.moveTo(a,-.154);ctx.lineTo(a,.154)}
      else{ctx.moveTo(a-.07,-.14);ctx.lineTo(a+.055,0);ctx.lineTo(a-.07,.14)}
      ctx.stroke();
    }
    ctx.restore();
  }
  function paint(time){
    if(!base)return;
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(base,0,0,width,height);
    const mix=slide?Math.max(0,Math.min(1,(time-slide.at)/slide.duration)):1;
    const f=1-Math.pow(1-mix,1.43);
    const d=slide?.d??splash?.d;
    let [x,y]=at(state),sx=1,sy=1,tilt=-.055;
    let mood=dead()?'sad':won()?'joy':'';
    if(slide){
      const [ox,oy]=at(slide.from);
      x=between(ox,x,f);y=between(oy,y,f);
      const a=Math.sin(Math.PI*mix);
      sx=1+(d%2?.06:-.06)*a;sy=2-sx;
      tilt=(d===3?-1:1)*.11*a;
      mood='glide';
      trail(slide,f,0);
    }
    const age=splash?(time-splash.t)/530:1;
    if(splash&&age<1){
      trail(splash,1,age);
      const squish=Math.sin(Math.PI*Math.min(1,age*3.6));
      sx+=(d%2?-.12:.12)*squish;sy=2-sx;
      if(splash.clean&&age<.58)mood='joy';
    }
    if(impact&&!reduced.matches){
      const bump=Math.sin(Math.min(1,(time-impact.t)/160)*Math.PI)*cell*.055;
      x+=directions[impact.d][0]*bump;y+=directions[impact.d][1]*bump;
    }
    const dirty=state>>>6, before=slide?slide.from>>>6:dirty;
    for(let i=0;i<b.grid.length;i++){
      const [u,v]=center(i);
      const current=b.grid[i];
      if(i===b.home){
        draw(ctx,'dish',u,v,cell*.98);
        if(!b.remaining(state)&&!slide){
          sparkle(u+cell*.34,v-cell*.32,cell*.33,150);
          sparkle(u-cell*.34,v+cell*.28,cell*.24,35);
        }
      }else if(current==='#')draw(ctx,'wall',u,v,cell);
      else if(current==='a'||current==='b')pad(u,v,b.raised(current,before));
      else if(current==='+')draw(ctx,'mat',u,v,cell*.98);
      else if(b.dirt[i]&before){
        let mask=dirty;
        // A crossing leaves mud behind the moving soap, not in front of it.
        if(slide && (b.water[i]&before) && !(b.water[i]&dirty)){
          const [dx,dy]=directions[d];
          if((u-x)*dx+(v-y)*dy>0)mask=before;
        }
        if(b.water[i]&mask)draw(ctx,'puddle',u,v,cell);
        else if(b.dirt[i]&mask || slide&&f<.92)draw(ctx,'stain',u,v,cell*.93,Math.sin(i*7.8)*.35,'',i%2===1);
      }
    }
    const moving=slide||splash;
    if(moving){
      const [ox,oy]=at(moving.from);
      for(let i=0;i<b.water.length;i++){
        if(!(b.water[i]&(moving.from>>>6))||(b.water[i]&dirty))continue;
        const [u,v]=center(i);
        const reach=Math.hypot(u-ox,v-oy)/(cell*moving.cells);
        const passed=moving.at+moving.duration*(1-(1-reach)**(1/1.43));
        ripple(u,v,(time-passed)/450);
      }
    }
    const idle=!slide&&!won()&&!dead();
    if(idle)preview(hint>=0?hint:hover,hint>=0);
    const inDish=!slide&&(state&63)===b.home;
    if(inDish)y-=.06*cell;
    ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);
    draw(ctx,'soap',0,0,cell*(inDish?.73:.98),tilt,mood,d===3&&!!slide);
    ctx.restore();
    if(idle){
      for(let j=0;j<4;j++)if(b.slide(state,j)!==state)chevron(j,x,y,hint===j||hover===j,time);
    }
    if(splash&&age<1)spray(x,y,age,splash.clean||won());
  }
  function redraw(){
    if(!frame&&!modal&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(time){
    frame=0;
    if(document.hidden||modal)return;
    if(slide&&time>=slide.at+slide.duration)land(time);
    if(splash&&time-splash.t>=530)splash=null;
    if(impact&&time-impact.t>=160)impact=null;
    paint(time);
    if(settleAt&&time>=settleAt){
      settleAt=0;show('result');return;
    }
    if(slide||splash||impact||settleAt)redraw();
  }

  function axis(dx,dy){return Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;}
  function point(clientX,clientY){
    const rect=canvas.getBoundingClientRect();
    const [x,y]=at(state);
    const dx=(clientX-rect.left)/rect.width*width-x;
    const dy=(clientY-rect.top)/rect.height*height-y;
    const major=Math.max(Math.abs(dx),Math.abs(dy));
    if(major<cell*.31 || Math.min(Math.abs(dx),Math.abs(dy))>cell*.53)return -1;
    return axis(dx,dy);
  }
  function gesture(e){
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
    if(Math.hypot(dx,dy)>=Math.min(22,cell*.26))return axis(dx,dy);
    return point(pointer.x,pointer.y);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||modal||won()||dead())return;
    pointer={x:e.clientX,y:e.clientY,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
    hover=gesture(e);redraw();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    const dir=pointer?gesture(e):point(e.clientX,e.clientY);
    if(dir!==hover){hover=dir;redraw();}
  });
  canvas.addEventListener('pointerup',e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    const dir=gesture(e);
    pointer=null;hover=-1;
    if(dir>=0)attempt(dir);
    redraw();
  });
  function clearGesture(){hover=-1;pointer=null;redraw();}
  canvas.addEventListener('pointercancel',clearGesture);
  canvas.addEventListener('lostpointercapture',clearGesture);
  canvas.addEventListener('pointerleave',()=>{if(!pointer)clearGesture();});
  window.addEventListener('blur',clearGesture);
  window.addEventListener('pointerdown',unlockAudio,{capture:true});
  $('sound').onclick=()=>{
    sound=!sound;
    if(sound){unlockAudio();pop(540,825,.07,.11);}
    else context?.suspend().catch(()=>{});
    update();save('sound');
  };
  $('help').onclick=()=>show('help');
  $('levels').onclick=()=>show('levels');
  $('restart').onclick=()=>load(index,true);
  $('hint').onclick=suggest;
  $('undo').onclick=undo;
  $('close').onclick=close;
  popup.addEventListener('cancel',e=>{e.preventDefault();close();});
  popup.addEventListener('click',e=>{if(e.target===popup)close();});
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||document.hidden)return;
    unlockAudio();
    const k=e.key.toLowerCase();
    if(modal){
      if(modal==='levels'&&(k==='arrowleft'||k==='arrowright')){
        e.preventDefault();content.querySelectorAll('.leaf button')[k==='arrowleft'?0:1].click();
      }
      return;
    }
    const d=['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a'].indexOf(k);
    if(d>=0){e.preventDefault(); if(!e.repeat)attempt(d%4);}
    else if(k==='z'||k==='backspace'){e.preventDefault();if(!e.repeat)undo();}
    else if(k==='h'&&!e.repeat)suggest();
    else if(k==='r'&&!e.repeat)load(index,true);
    else if(k==='?')show('help');
  });
  function hide(){
    cancelAnimationFrame(frame);frame=0;
    resetEffects();if(won())settleAt=1;
    // Actions are saved before animation starts. An inactive tab should
    // never overwrite a newer session on its way out.
    update();if(noSave)save();
    context?.suspend().catch(()=>{});
  }
  function reveal(){sync();resize();redraw();}
  window.addEventListener('storage',e=>{if(e.key===key)sync();});
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',reveal);
  document.addEventListener('visibilitychange',()=>document.hidden?hide():reveal());
  window.addEventListener('boopland:languagechange',()=>{
    update();if(modal)show(modal);redraw();
  });
  document.body.style.backgroundImage='url('+paper()+')';
  for(let i=0;i<3;i++)$('stars').append(symbol('star'));
  draw($('left').querySelector('canvas').getContext('2d'),'stain',41,41,87);
  load(index,false,profile?.finish);
  new ResizeObserver(resize).observe($('stage'));
  window.addEventListener('resize',resize);
})();
