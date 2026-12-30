(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {board, move, solve, count} = InkLogic;
  const {t} = BooplandI18n;
  const key = 'boopland-ink-recoil-v1';
  const dialog = document.querySelector('dialog'), sheet = $('sheet');
  const canvas = $('board'), ctx = canvas.getContext('2d'), atlas = $('atlas');
  const marks = ['↑','→','↓','←'];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const unsavedBooks=new Set();
  function book(levels,id,tracksSelection=false) {
    // The original save has no active flag. Only the two extra books need one.
    const storage = window.BooplandFeed?.storage ?? window.BooplandProgress({
      scores: {best:'min'}, levels:['trails']
    });
    let saved;
    try { saved=JSON.parse(storage?.getItem(id) ?? 'null'); }
    catch { /* Recover a damaged book without losing the other one. */ }
    const lvl=Number.isInteger(saved?.lvl) && levels[saved.lvl] ? saved.lvl : 0;
    const best=levels.map(([ink,par],i)=>{
      const n=saved?.best?.[i];
      return Number.isInteger(n) && n>=par && n<=ink+8 ? n : 0;
    });
    const trails=levels.map((_,i)=>/^[0-3]{1,24}$/.test(String(saved?.trails?.[i])) ? String(saved.trails[i]) : '');
    return {id,levels,lvl,best,trails,storage,tracksSelection,active:tracksSelection && saved?.active===true};
  }
  const classic=book(InkLevels,key), voyages=book(InkVoyages,key+'-shell',true);
  const currents=book(InkCurrents,key+'-flow',true);
  classic.lvl=window.BooplandFeed?.pick(InkLevels.length) ?? classic.lvl;
  let active=window.BooplandFeed ? classic : currents.active ? currents : voyages.active ? voyages : classic, shelf=active, lvl=active.lvl;
  let map, states, s, path, menu = '', previousMenu = '', chapter = 0;
  let anim, frameId, press, hover, hint, warning = 0, ready = false, padUsed = false;
  const inkLeft = () => count(s.b);
  const result = () => InkLogic.result(map,s);
  const titleFor = (book,i) => t(book===currents?'current':book===voyages?'voyage':'level',{n:i+1});
  const wonCount = book => book.best.filter(Boolean).length;
  const badgeCount = book => book.best.filter((n,i)=>n===book.levels[i][1]).length;
  const routes=new WeakMap();
  function routeFor(state) {
    if(!routes.has(state))routes.set(state,solve(map,state));
    return routes.get(state);
  }
  function checkRoute() {
    warning=0;
    if(!result()) {
      for(let i=states.length-1;i>=0 && routeFor(states[i])===null;i--)warning++;
    }
  }
  function save(book) {
    const {lvl,best,trails}=book;
    const data={lvl,best,trails};
    if(book.tracksSelection)data.active=book===active;
    try { book.storage.setItem(book.id, JSON.stringify(data)); unsavedBooks.delete(book.id); }
    catch { unsavedBooks.add(book.id); }
  }
  function persist() {
    active.trails[lvl] = path;
    save(active);
  }
  function load(i,restart=false,book=active) {
    clearAim();
    const previous=active;
    active=book;
    if(previous!==active && previous!==classic)save(previous);
    lvl = active.lvl = i; map = board(active.levels[lvl]);
    s = map.initial; path = ''; states = [s];
    if (!restart) {
      for(const dir of active.trails[lvl]) {
        if (result()) break;
        s = move(map,s,+dir).next; states.push(s); path+=dir;
      }
    }
    anim = null; checkRoute();
    dismiss(); persist();
    if (result()) show(result());
  }
  function clearAim() {
    press = null; hover = null; hint = null; warning = 0;
  }
  function undo() {
    if (!path.length) return;
    anim = null;
    clearAim(); dismiss(); states.pop(); path = path.slice(0,-1); s = states.at(-1);
    checkRoute(); persist(); update();
  }
  function feedback() {
    if (menu || press || result()) return;
    anim = null;
    clearAim();
    checkRoute();
    if (!warning) hint = +routeFor(s)[0];
    update();
  }
  function shoot(d) {
    if (menu || !ready || anim || result() || d == null) return;
    clearAim();
    const step = move(map,s,d);
    anim = {...step, from:s, dir:d, start:performance.now(), duration:reduce.matches?95:385};
    s = step.next; path+=d; states.push(s);
    if (result()==='win') active.best[lvl] = Math.min(active.best[lvl]||Infinity,path.length);
    persist(); update(); draw(anim.start);wake();
  }
  function settle() {
    if (!anim) return;
    anim = null;
    checkRoute(); update();
    if (result()) show(result());
  }
  function guide() {
    if (active!==classic || lvl!==0 || result() || warning) return null;
    const route = '10130';
    return route.startsWith(path) ? +route[path.length] : null;
  }
  function aim() {
    if (anim || menu || result()) return null;
    return press ? press.d : (hint ?? hover ?? guide());
  }
  function distance(p,q) {
    return Math.abs(p%map.n - q%map.n) + Math.abs(Math.floor(p/map.n)-Math.floor(q/map.n));
  }
  const art = name => '<i aria-hidden="true" class="sprite '+name+'"></i>';
  function update() {
    $('level').textContent=titleFor(active,lvl);
    $('choose').classList.toggle('voyage',active===voyages);
    $('ink').textContent=s.ink;
    $('remaining').textContent=inkLeft();
    $('undo').disabled=!path.length;
    const d = aim();
    const forecast=d!=null && (press || hint!=null || hover!=null) ? move(map,s,d) : null;
    document.querySelector('.stats').classList.toggle('aiming',!!forecast);
    if(forecast)$('ink').textContent=s.ink+' → '+forecast.next.ink;
    $('ink').className=forecast?.eat?'gain':forecast && !forecast.next.ink && InkLogic.result(map,forecast.next)!=='win'?'low':'';
    $('undo').classList.toggle('needed',warning>0);
    let notice = $('notice'), note = '', icon = '', style = '';
    if (anim) {
      if (anim.eat) { icon='fruit'; note=t('refill'); style='good'; }
      else note=t(anim.hit>=0?'hit':'empty');
      if(anim.landing!==anim.next.p)note+=' · '+marks[map.flow[anim.landing]]+' +1';
    } else if (forecast) {
      const {next,hit,eat,crossed,landing}=forecast, steps=distance(landing,s.p);
      const outcome=InkLogic.result(map,next);
      note=marks[d]+' '+t(hit<0?'empty':'hit')+' · '+(steps?t('slide',{n:steps}):t('stay'));
      if(landing!==next.p)note+=' · '+marks[map.flow[landing]]+' +1';
      if (active===voyages && !next.b) {
        note+=' · '+t(outcome==='win'?'land':'off');
        style=outcome==='win'?'good':'bad';
      } else if (crossed>=0 && !eat) {
        note+=' · '+t('pass');
      } else if(eat){
        icon='fruit';note+=' · +2';style='good';
      }
      if (outcome==='lost' || (!steps && hit<0))style='bad';
    } else if (warning) {
      note=t('stuck',{n:warning});style='bad';
    } else if (active===currents){
      note=t('flowRule')+' · ★ '+map.par;
    } else if (active===voyages) {
      note=t('dockRule');icon='shell';
    } else if (guide()!=null) {
      note=t('teach'+path.length); icon=path.length<2?'fruit':'bubble';
    } else if (lvl===1 && !path) {
      note=t('two');icon='fruit';
    } else if (lvl===2 && !path) {
      note=t('chain');icon='fruit';
    } else if (lvl===4 && !path) {
      note=t('reef');icon='bubble';
    } else {
      note=t('goal',{n:map.par});icon='star';
    }
    notice.className=style;
    notice.innerHTML = icon ? art(icon) : '';
    notice.append(document.createTextNode(note));
    $('choose').setAttribute('aria-label',t('levels')+' · '+$('level').textContent);
    const xy = i => (1+Math.floor(i/map.n))+','+(1+i%map.n);
    canvas.setAttribute('aria-label', t('description',{n:map.n,p:xy(s.p),ink:s.ink})+' · '+
      [t('bubbles')+' '+map.bubbles.filter(i=>s.b & map.bubbleAt[i]).map(xy).join(' / '),
       t('fruit')+' '+map.fruit.filter(i=>s.f & map.fruitAt[i]).map(xy).join(' / '),
       t('rocks')+' '+map.walls.map(xy).join(' / ')].join(' · ')+
      (active===currents?' · '+t('stream')+' '+map.flow.map((d,i)=>d>=0?xy(i)+marks[d]:'').filter(Boolean).join(' / '):
         active===voyages?' · '+t('shell')+' '+xy(map.dock):''));
    draw(performance.now());
  }

  // Draw in cell units. The small inset holds the paper rim and its shadow.
  const cache = document.createElement('canvas');
  let scale=0, cacheTag='';
  function resize() {
    const rect = $('stage').getBoundingClientRect(), side = Math.floor(Math.min(rect.width,rect.height));
    canvas.style.width=canvas.style.height=Math.max(1,side)+'px';
    const px = Math.round(side*Math.min(2.5,devicePixelRatio||1));
    if (px !== canvas.width) canvas.width=canvas.height=px;
    if(map) draw(performance.now());
  }
  function rounded(g,x,y,w,h,r,fill,stroke,weight) {
    g.beginPath(); g.roundRect(x,y,w,h,r);
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.lineWidth=weight;g.strokeStyle=stroke;g.stroke()}
  }
  function paper() {
    const tag=map.n+'-'+canvas.width;
    if (cacheTag===tag) return;
    cacheTag=tag;
    const n=map.n,w=canvas.width;
    scale=w/(n+.26);
    cache.width=cache.height=w;
    const g=cache.getContext('2d',{willReadFrequently:true});
    g.setTransform(scale,0,0,scale,.13*scale,.13*scale);
    rounded(g,-.102,-.045,n+.204,n+.17,.26,'#61492c25');
    rounded(g,-.1,-.103,n+.2,n+.2,.26,'#d0e5d9','#68948a',.018);
    rounded(g,-.048,-.055,n+.096,n+.112,.216,'#a4c8be','#fffcdf',.022);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++) {
      const wash=g.createLinearGradient(x,y,x+.56,y+1);
      wash.addColorStop(0,'#f5faf0');wash.addColorStop(1,['#dcefe7','#d5ece5','#e3f1e6'][(y*2+3*x+x*y+x)%3]);
      rounded(g,x+.011,y+.01,.978,.978,[.10,.12,.105,.125],wash);
      rounded(g,x+.024,y+.023,.952,.95,.10,null,'#f5fff8aa',.018);
    }
    const data=g.getImageData(0,0,w,w),pix=data.data;
    let seed=371;
    for(let j=0;j<pix.length;j+=4){
      const noise=((seed=Math.imul(seed,16807)>>>0)/4294967296-.5)*9;
      pix[j]+=noise;pix[j+1]+=noise;pix[j+2]+=noise;
    }
    g.putImageData(data,0,0);
  }
  const X=i=>i%map.n+.5, Y=i=>Math.floor(i/map.n)+.5;
  function stamp(id,x,y,size,flip=1,tilt=0,stretch=1){
    const side=atlas.naturalWidth/4;
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(flip,stretch);
    ctx.drawImage(atlas,(id%4)*side,Math.floor(id/4)*side,side,side,-size/2,-size/2,size,size);
    ctx.restore();
  }
  function stroke(x,y,a,b,w,col,dash=[]) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.strokeStyle=col;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  function dot(x,y,r,fill,edge,width=.02) {
    if(r<=0)return;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(edge){ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.stroke()}
  }
  const DX=[0,1,0,-1], DY=[-1,0,1,0];
  function preview(d) {
    const {next,hit,end,eat,crossed,landing}=move(map,s,d);
    const x=X(s.p),y=Y(s.p),dx=DX[d],dy=DY[d],a=X(next.p),b=Y(next.p);
    const dist = distance(s.p,end)+(hit<0?.47:-.31);
    const red='#cc5945', green='#237c62';
    if(hit>=0) dot(X(hit),Y(hit),.406,null,red,.035);
    if(landing!==s.p) {
      const landingX=X(landing),landingY=Y(landing);
      if(landing!==next.p){
        const flow=map.flow[landing],vx=DX[flow],vy=DY[flow];
        stroke(landingX+vy*.24,landingY-vx*.24,a-vx*.3+vy*.24,b-vy*.3-vx*.24,.07,'#176e98',[.11,.06]);
      }
      rounded(ctx,a-.45,b-.45,.90,.90,.2,'#8de7ab26',green,.038);
      if(crossed>=0) {
        // Leave the crossed fruit intact. Only the framed landing cell counts.
        const u=X(crossed),v=Y(crossed);
        stroke(x,y,u+dx*.31,v+dy*.31,.061,green,[.09,.075]);
        stroke(u-dx*.31,v-dy*.31,landingX+dx*.32,landingY+dy*.32,.061,green,[.09,.075]);
        const signX=u+dy*.31,signY=v-dx*.31;
        dot(signX,signY,.14,'#fff6e9','#b5623a',.027);
        stroke(signX-.072,signY,signX+.072,signY,.043,'#a45235');
      } else stroke(x,y,landingX+dx*.32,landingY+dy*.32,.066,green,[.096,.105]);
      if (!eat && next.p!==map.dock) dot(a,b,.108,'#e3fae5',green,.044);
    } else {
      rounded(ctx,x-.466,y-.465,.932,.93,.2,null,hit>=0?green:'#bd623b',.041);
      stroke(x-dx*.455-dy*.18,y-dy*.455+dx*.18,x-dx*.455+dy*.18,y-dy*.455-dx*.18,.08,'#ab593a');
    }
    // Stop the orange line on the first target or the inside edge of a reef.
    const tx=x+dx*dist, ty=y+dy*dist, ax=tx-dx*.17, ay=ty-dy*.17;
    stroke(x,y,tx,ty,.095,'#fff9ed');
    stroke(x,y,tx,ty,.055,red);
    stroke(tx,ty,ax-dy*.105,ay+dx*.105,.06,red);
    stroke(tx,ty,ax+dy*.105,ay-dx*.105,.06,red);
  }
  function burst(x,y,f,green) {
    if (f<0 || f>=1) return;
    ctx.save();ctx.globalAlpha=1-f;
    dot(x,y,.28+f*.36,null,green?'#38986f':'#75b7d1',.035);
    for(let i=0;i<11;i++){
      const a=i*2.4, r=.25+f*(.47+Math.cos(i)*.14);
      dot(x+Math.sin(a)*r,y+Math.cos(a)*r+f*f*.16,.025+(i%3)*.015,
        green?['#d1a443','#489979','#7962a2'][i%3]:'#fefff9',green?null:'#65abc4',.018);
    }
    ctx.restore();
  }
  function draw(now) {
    if (!ready || !canvas.width) return;
    paper();
    const g=ctx, a=anim, f=a?Math.max(0,Math.min(1,(now-a.start)/a.duration)):1;
    g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(cache,0,0);
    g.setTransform(scale,0,0,scale,.13*scale,.13*scale);g.lineCap='round';
    const d=aim(), time=reduce.matches?0:now/1000;
    if(map.dock>=0) {
      const x=X(map.dock),y=Y(map.dock);
      rounded(g,x-.47,y-.47,.94,.94,.16,'#ffedbd','#b67a36',.028);
      g.setLineDash([.058,.055]);
      rounded(g,x-.408,y-.408,.816,.816,.11,null,'#d4974a',.025);
      g.setLineDash([]);
      g.drawImage($('shell'),x-.394,y-.392,.788,.788);
    }
    map.flow.forEach((dir,i)=>{
      if(dir<0)return;
      const x=X(i),y=Y(i);
      g.save();g.translate(x,y);g.rotate(dir*Math.PI/2);
      dot(0,0,.39,'#caece9','#589cb2',.023);
      for(const v of [-.08,.15]){
        stroke(-.21,v+.08,0,v-.09,.069,'#226c91');
        stroke(0,v-.09,.21,v+.08,.069,'#226c91');
      }
      g.restore();
    });
    for(const i of map.walls) stamp(9,X(i),Y(i),.98,i%2?1:-1);
    for(const i of map.bubbles) {
      const popping=i===a?.hit;
      if ((s.b & map.bubbleAt[i]) || (popping && f<.42))
        stamp(8,X(i),Y(i)+Math.sin(time*2+i)*.017,.81+(popping?f*.24:0));
      if(popping && !reduce.matches) burst(X(i),Y(i),(f-.38)/.62,false);
    }
    for(const i of map.fruit) {
      if(s.f & map.fruitAt[i] || (i===s.p && a?.eat && f<.63))
        stamp(7,X(i),Y(i),.85,1,Math.sin(i+time*1.8)*.036);
    }
    if (d!=null) preview(d);
    let x=X(s.p),y=Y(s.p),tilt=0,flip=1,size=.97,stretch=1;
    let face = result()==='win'?4:result()?5:time%4.8>4.68?6:0;
    if(a && !reduce.matches){
      const from=a.from.p,dx=DX[a.dir],dy=DY[a.dir],u=X(from),v=Y(from);
      const back=Math.min(1,Math.max(0,(f-.07)/.83)),slide=1-(1-back)**2;
      if(a.landing!==s.p){
        const first=Math.min(1,back/.6),last=Math.max(0,(back-.6)/.4);
        const m=X(a.landing),n=Y(a.landing);
        x=u+(m-u)*first+(x-m)*last;y=v+(n-v)*first+(y-n)*last;
      }else{
        x=u+(x-u)*slide;y=v+(y-v)*slide;
      }
      const to=distance(from,a.end)+(a.hit<0?.44:0);
      for(let i=0;i<10;i++){
        const p=(f-i*.023)/.405;
        if(p>0 && p<1)dot(u+dx*to*p,v+dy*to*p,.122-i*.010,'#594778');
      }
      if (f<.7){
        face=[2,1,3,1][a.dir];flip=dx||1;tilt=-dx*.14*Math.sin(f*4);
        stretch=1-.11*Math.sin(f*Math.PI*3);
      }
      if (a.eat) burst(X(s.p),Y(s.p),(f-.52)/.48,true);
    } else if(!a) {
      y+=Math.sin(time*2.75)*.016;
      stretch=1+Math.sin(time*2.75)*.019;
      if(d!=null) {
        tilt=DX[d]*.09;
        face=d===0?2:d===2?3:0;
      }
    }
    stamp(face,x,y,size,flip,tilt,stretch);
    if(s.p===map.dock && (!a || f>.7)) {
      dot(x-.31,y-.297,.196,'#fff9dd','#c6843b',.024);
      g.drawImage($('shell'),x-.49,y-.47,.36,.36);
    }
    if(a?.eat && f>.57){
      g.font='bold .34px Georgia';g.textAlign='center';g.lineWidth=.075;
      const top=Y(s.p)>.6?y-.54:y+.55;
      g.strokeStyle='#fffdf2';g.strokeText('+2',x,top);g.fillStyle='#305f4b';g.fillText('+2',x,top);
    }
  }
  // Dialog navigation stays usable by pointer, keyboard and a standard gamepad.
  const icon = id => '<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  const button = (id,key,cls='') => '<button id="'+id+'" class="'+cls+'">'+t(key)+'</button>';
  const pair = (a,b) => '<div class="pair">'+a+b+'</div>';
  const back = () => '<a class="lobby" href="'+$('home').href+'">'+icon('back')+t('common.back')+'</a>';
  const close = () => '<button id="close" class="round" aria-label="'+t('close')+'">'+icon('close')+'</button>';
  const heading = (v) => '<h2 id="sheet-title">'+v+'</h2>';
  const group = (v) => '<div class="actions">'+v+'</div>';
  function select(el) {
    if(!el) return;
    sheet.querySelector('.pick')?.classList.remove('pick');
    if(padUsed) el.classList.add('pick');
    el.focus({preventScroll:true}); el.scrollIntoView({block:'nearest'});
  }
  function show(kind, keepFocus=false) {
    press=null; hover=null;
    const before = keepFocus ? document.activeElement.id : null;
    if(!keepFocus && kind==='levels') {
      shelf=active;chapter=Math.floor(lvl/12);
      previousMenu=menu;
    }
    menu=kind; update();
    let html='', focus='resume';
    const again=button('again','restart');
    const total=active.levels.length;
    const swap='<button id="swap">'+(active!==classic?icon('map')+t('classic'):art('shell')+t('challenge'))+'</button>';
    const levels=button('levels','levels');
    if (kind==='pause'){
      const memo = window.BooplandFeed?.saveNote || t(unsavedBooks.size?'temporary':'saved');
      html = close()+heading(t('pause'))+
        '<p>'+titleFor(active,lvl)+' · '+t(active===voyages?'par':'goal',{n:map.par})+'</p>'+
        (active===voyages?'<p>'+t('dockRule')+'</p>':'')+
        '<p class="muted">'+memo+'</p>'+
        group(button('resume','resume','primary')+pair(button('help','help'),levels)+pair(again,swap)+back());
    } else if(kind==='help'){
      focus='return';
      const ruleArt=['bubble','jet','fruit',active===voyages?'shell':'star'];
      html = close()+heading(t('help'))+'<div class="rules">'+
        ruleArt.map((artwork,i)=>'<p>'+art(artwork)+t(artwork==='shell'?'dockRule':'rule'+i)+'</p>').join('')+
        '<p>⇈ '+t('flowRule')+'</p></div><p class="muted">'+t('keys')+'</p><p class="muted">'+t('pad')+'</p>'+
        group(button('return','resume','primary'));
    } else if(kind==='levels'){
      const start=chapter*12, number=shelf.levels.length;
      const isVoyage=shelf===voyages;
      focus='stage'+(shelf.lvl>=start && shelf.lvl<start+12?shelf.lvl:start);
      html=close()+heading(t('levels'))+
        '<div id="modes"><button id="classic" aria-pressed="'+(shelf===classic)+'">'+t('classic')+'</button>'+
        '<button id="voyages" aria-pressed="'+isVoyage+'">'+art('shell')+t('challenge')+'</button>'+
        '<button id="currents" aria-pressed="'+(shelf===currents)+'">⇈ '+t('stream')+'</button></div>'+
        '<div class="medals">'+t('solved',{n:wonCount(shelf),total:number})+' · '+art('star')+badgeCount(shelf)+' / '+number+'</div>'+
        '<div id="pages"><button id="prev" class="round" aria-label="'+t('prev')+'">'+icon('next')+
        '</button><span>'+(shelf===currents?t('stream')+' '+(chapter+1):t((isVoyage?'bay':'chapter')+chapter))+'</span><button id="nextPage" class="round" aria-label="'+t('nextPage')+'">'+icon('next')+'</button></div><div id="grid">';
      for(let i=start;i<start+12;i++){
        const perfect=shelf.best[i]===shelf.levels[i][1];
        const label=titleFor(shelf,i)+(shelf.best[i]?' · '+t('record',{n:shelf.best[i]}):'');
        html+='<button id="stage'+i+'" class="'+(i===shelf.lvl?'current ':'')+(shelf.best[i]?'done':'')+'" aria-label="'+label+'" title="'+label+'">'+(i+1)+(perfect?art('star'):'')+'</button>';
      }
      html+='</div><p class="muted">'+t(shelf===currents?'flowRule':isVoyage?'dockRule':'starNote')+'</p>';
    } else {
      const win=kind==='win', miss=kind==='miss', perfect=path.length===map.par, all=wonCount(active)===total;
      const shell=active===voyages;
      focus=win?'next':miss?'backOne':'again';
      const caption=win ? (shell ? all?'allHome':'home' : all?'complete':perfect?'perfect':'win') : miss?'miss':'lost';
      html='<div id="result">'+(win?art(shell?'shell':'star')+art('happy')+art('star'):art('sad'))+'</div>'+
        heading(t(caption))+
        '<p>'+titleFor(active,lvl)+' · '+t(win||miss?'shots':'remain',{n:win||miss?path.length:inkLeft()})+'</p>';
      if(win) {
        html+='<p class="medals">'+art('star')+t('par',{n:map.par})+' · '+t('record',{n:active.best[lvl]})+'</p>';
        if(all || shell)html+='<p>'+t('solved',{n:wonCount(active),total})+' · '+art('star')+badgeCount(active)+'/'+total+'</p>';
        html+=group(button('next',lvl===total-1?'levels':'next','primary')+
          (lvl===total-1?pair(again,swap):pair(again,levels))+back());
      } else if(miss) {
        html+='<p class="voyage-rule">'+art('shell')+t('dockRule')+'</p>'+
          group(button('backOne','undoLast','primary')+pair(again,levels)+back());
      } else {
        html+='<p class="muted">'+t('try')+'</p>'+
          group(button('again','restart','primary')+pair(button('backOne','undo'),levels)+back());
      }
    }
    dialog.dataset.page=kind;
    sheet.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    const target = before && $(before) && sheet.contains($(before)) && $(before);
    select(target || (kind==='help' && dialog.scrollHeight>dialog.clientHeight ? $('close') : $(focus)));
    if(kind==='help' && !target)dialog.scrollTop=0;
  }
  function dismiss() {
    menu='';previousMenu='';wake();
    if (dialog.open) dialog.close();
    if (map) update();
  }
  function openPause() {
    if(!ready || menu) return;
    settle(); if(!result()) show('pause');
  }
  function closeMenu() {
    if(menu==='levels' && previousMenu) show(previousMenu);
    else if(menu==='help') show('pause');
    else if(menu==='lost' || menu==='miss') undo();
    else if(menu==='win') show('levels');
    else dismiss();
  }
  function changePage(delta) {
    const pages=shelf.levels.length/12;
    chapter=(chapter+delta+pages)%pages;show('levels',true);
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeMenu()});
  sheet.addEventListener('click',e=>{
    const el=e.target.closest('button'); if(!el)return;
    const id=el.id;
    if (id.startsWith('stage')) {
      const i=Number(id.slice(5));
      if (active===shelf && i===lvl && !result()) dismiss(); else load(i,boardComplete(i,shelf),shelf);
      return;
    }
    switch(id) {
      case 'close':closeMenu();break;
      case 'classic':case 'voyages':case 'currents':
        shelf=id==='currents'?currents:id==='classic'?classic:voyages;
        chapter=Math.floor(shelf.lvl/12);show('levels',true);
        break;
      case 'swap': {
        const other=active!==classic?classic:voyages;
        load(other.lvl,boardComplete(other.lvl,other),other);
        break;
      }
      case 'resume':case 'return':dismiss();break;
      case 'help':case 'levels':show(id);break;
      case 'again':load(lvl,true);break;
      case 'backOne':undo();break;
      case 'prev':changePage(-1);break;
      case 'nextPage':changePage(1);break;
      case 'next':if(lvl===active.levels.length-1) show('levels');else load(lvl+1,boardComplete(lvl+1));break;
    }
  });
  function boardComplete(i,book=active) {
    const m=board(book.levels[i]);let state=m.initial;
    for(const d of book.trails[i]) {
      if(!state.b || !state.ink) break;
      state=move(m,state,+d).next;
    }
    return !state.b || !state.ink;
  }
  function navigate(d) {
    const buttons=[...sheet.querySelectorAll('button,a')];
    const active=document.activeElement;
    let delta=d===0||d===3?-1:1;
    if(menu==='levels' && d%2===0) {
      if(active?.closest('#modes') && d===2) {select($('stage'+chapter*12));return}
      if(active?.closest('#pages')) {
        select(d===0?$(active.id==='prev'?'classic':'voyages'):$('stage'+chapter*12));return;
      }
    }
    if(menu==='levels' && active?.id.startsWith('stage') && d%2===0) {
      const relative=Number(active.id.slice(5))%12;
      if(d===0 && relative<4 || d===2 && relative>=8){
        select($(relative%4<2?'prev':'nextPage'));return;
      }
      delta*=4;
    }
    const target=buttons[(buttons.indexOf(active)+buttons.length+delta)%buttons.length];
    select(target);
  }
  $('reset').onclick=()=>load(lvl,true);
  $('pause').onclick=openPause;
  $('choose').onclick=()=>{settle();if(!menu)show('levels')};
  $('undo').onclick=undo; $('hint').onclick=feedback;
  function begin(source,d,extra={}) {
    if (!ready || menu || press || result()) return false;
    // A shot is committed on release. Let the next deliberate input finish its visual trail.
    if (anim) settle();
    hover=null;press={source,d,...extra};update();return true;
  }
  function end(source,commit) {
    if(press?.source!==source)return;
    const d=press.d;
    press=null;hover=null;
    if(commit && d!=null)shoot(d);else update();
  }
  function aimAt(d) {
    if(press && press.d!==d){press.d=d;update()}
  }
  function direction(dx,dy) {
    return Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;
  }
  function fromCell(x,y) {
    const r=canvas.getBoundingClientRect();
    const i=Math.floor((x-r.left)*(map.n+.26)/r.width-.13);
    const j=Math.floor((y-r.top)*(map.n+.26)/r.height-.13);
    if(i<0||j<0||i>=map.n||j>=map.n)return null;
    const dx=i-s.p%map.n, dy=j-Math.floor(s.p/map.n);
    // The outer part of the octopus tile also aims outwards at a board edge.
    if(!dx&&!dy){
      const u=(x-r.left)*(map.n+.26)/r.width-.63-i;
      const v=(y-r.top)*(map.n+.26)/r.height-.63-j;
      return Math.max(Math.abs(u),Math.abs(v))>.2?direction(u,v):null;
    }
    return Boolean(dx)!==Boolean(dy)?direction(dx,dy):null;
  }
  function track(e) {
    if (press?.source!==e.pointerId)return;
    const dx=e.clientX-press.x,dy=e.clientY-press.y;
    if(Math.hypot(dx,dy)>18)press.swiped=true;
    aimAt(press.swiped?(Math.hypot(dx,dy)>14?direction(dx,dy):null):press.start);
  }
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary)return;
    e.preventDefault();
    const d=fromCell(e.clientX,e.clientY);
    if(begin(e.pointerId,d,{x:e.clientX,y:e.clientY,start:d}))canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(press) {track(e);return}
    if(e.pointerType!=='mouse'||anim||menu||!ready)return;
    const d=fromCell(e.clientX,e.clientY);
    if(d!==hover){hover=d;update()}
  });
  canvas.onpointerleave=()=>{if(!press && hover!=null){hover=null;update()}};
  canvas.onpointerup=e=>{track(e);end(e.pointerId,true)};
  canvas.onpointercancel=canvas.onlostpointercapture=e=>end(e.pointerId,false);
  window.addEventListener('pointerdown',()=>{padUsed=false;sheet.querySelector('.pick')?.classList.remove('pick')},true);
  const dirKeys=[['ArrowUp','KeyW'],['ArrowRight','KeyD'],['ArrowDown','KeyS'],['ArrowLeft','KeyA']];
  window.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || !ready)return;
    padUsed=false;
    const d=dirKeys.findIndex(keys=>keys.includes(e.code));
    if(d>=0) {
      e.preventDefault();if(e.repeat)return;
      if(menu)navigate(d);else begin(e.code,d);
      return;
    }
    if(e.repeat && ['Space','Enter','Escape','KeyR','KeyH','KeyZ','KeyP'].includes(e.code)){ e.preventDefault();return }
    if(e.code==='KeyR'){e.preventDefault();load(lvl,true);return}
    if(e.code==='Escape'||e.code==='KeyP'){
      e.preventDefault();
      if(menu)closeMenu();else if(press)end(press.source,false);else openPause();
    }
    if(menu)return;
    if(e.code==='KeyZ')undo();
    if(e.code==='KeyH')feedback();
    if(e.code==='KeyL')$('choose').click();
  });
  window.addEventListener('keyup',e=>end(e.code,true));
  let lastButtons=[],lastDir=null,blocked=false;
  function pollPad(){
    let pad;
    try { pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected!==false && p?.mapping==='standard'); }
    catch { return }
    if (!pad) {
      if(press?.source==='pad')end('pad',false);
      lastButtons=[];lastDir=null;blocked=false;return;
    }
    const buttons=pad.buttons.map(b=>b.pressed||b.value>.55);
    const tapped=i=>buttons[i]&&!lastButtons[i];
    let d=[12,15,13,14].findIndex(i=>buttons[i]);
    const [x=0,y=0]=pad.axes;
    if(d<0 && Math.max(Math.abs(x),Math.abs(y))>(lastDir==null?.64:.36)) d=direction(x,y);
    if(d<0)d=null;
    if(menu) {
      if(d!=null && lastDir==null) {padUsed=true;navigate(d)}
      if(tapped(0)){padUsed=true;document.activeElement?.click()}
      else if(tapped(1)||tapped(9))closeMenu();
      else if(tapped(2))load(lvl,true);
      else if(menu==='levels'&&(tapped(4)||tapped(5)))changePage(tapped(4)?-1:1);
    } else if(tapped(9)) {padUsed=true; openPause()}
    else if(tapped(2))load(lvl,true);
    else if(tapped(1)) {if(press)end(press.source,false);else undo()}
    else if(tapped(3))feedback();
    else if(tapped(8)){padUsed=true;$('choose').click()}
    else if(d!=null && lastDir==null && !blocked)begin('pad',d);
    else if(d==null && lastDir!=null)end('pad',true);
    if(d==null)blocked=false;
    lastButtons=buttons;lastDir=d;
    return true;
  }
  let lastPaint=0;
  function wake() {
    if(ready&&!frameId&&!document.hidden)frameId=requestAnimationFrame(frame);
  }
  function frame(now) {
    frameId=0;
    if(document.hidden)return;
    const polling=pollPad();
    if(anim && now-anim.start>=anim.duration)settle();
    if(anim || (!menu && !reduce.matches && now-lastPaint>42)){
      draw(now);lastPaint=now;
    }
    if(polling||anim||(!menu&&!reduce.matches))wake();
  }
  function suspend() {
    cancelAnimationFrame(frameId);frameId=0;
    press=null;hover=null;blocked=true;
    if(ready){settle();persist();update()}
  }
  function resume() {
    if(!ready||document.hidden)return;
    resize();wake();
  }
  window.addEventListener('gamepadconnected',wake);
  reduce.addEventListener?.('change',resume);
  window.addEventListener('blur',()=>{if(press)end(press.source,false);blocked=true});
  window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  window.addEventListener('boopland:languagechange',()=>{
    if(!ready)return;
    if(menu)show(menu,true);else update();
  });
  new ResizeObserver(resize).observe($('stage'));
  window.addEventListener('resize',resize);
  function decoded(img) {
    if(img.decode)return img.decode();
    return new Promise(resolve=>img.complete?resolve():img.onload=resolve);
  }
  const start = Promise.all([decoded(atlas),decoded($('shell'))]).then(()=>{
    resize(); ready=true;load(lvl);resume();
  });
  window.BooplandLoader?.waitFor(start);
})();