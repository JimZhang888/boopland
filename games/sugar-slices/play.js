(() => {
  'use strict';
  const localProgress = window.BooplandProgress({collection:{field:'book', limit:72, id:n=>n, valid:n=>valid(n)}});
  const $=selector=>document.querySelector(selector);
  const game=$('main'), board=$('#board'), ctx=board.getContext('2d'), dialog=$('dialog');
  // A quick tap after swiping a row of sweets can arrive without a click.
  // Use the same link as mouse and keyboard, once per intentional tap.
  const back=$('header a');
  let backTouch=null;
  back.addEventListener('touchstart',e=>{
    backTouch=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  back.addEventListener('touchcancel',()=>{backTouch=null});
  back.addEventListener('touchend',e=>{
    const start=backTouch,end=e.changedTouches[0];
    backTouch=null;
    if(!start||!end||start.identifier!==end.identifier||e.touches.length||!e.cancelable)return;
    if(Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>12)return;
    if(document.elementFromPoint(end.clientX,end.clientY)!==back)return;
    e.preventDefault();
    back.click();
  },{passive:false});
  const {set,at,oval,line,dot,spark,shade,wood,rod,blade,sheet,slice,icon,platter,coats,random,clamp,mix}=CandyArt;
  const {t}=BooplandI18n, reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const CORES=12, TOTAL=CORES*coats.length, N=12, FULL=(1<<N)-1, KEY='boopland.sugar-slices.v1';
  const valid=id=>Number.isInteger(id)&&id>=0&&id<TOTAL;
  const batch=(id,known=false,chosen=false)=>({id,known,chosen,wrap:0,roll:0,turn:0,cuts:0,flips:0,widths:[]});
  // Reserve enough dough to finish all twelve pieces, even after several thick cuts.
  const used=(widths,n=widths.length)=>widths.slice(0,n).reduce((sum,d)=>sum+46+16*d,0);
  function choices(widths){
    const left=46*N-used(widths),after=N-widths.length-1;
    return [-1,0,1].filter(d=>Math.abs(left-46-16*d-46*after)<=16*after);
  }
  function order(id,widths){
    const ok=choices(widths);
    return ok[(id+Math.floor(random(id*17+widths.length+7)*53))%ok.length];
  }
  function readWidths(widths,n){
    const result=[];
    for(let i=0;i<n;i++){
      const ok=choices(result),v=widths?.[i];
      result.push(ok.includes(v)?v:ok.includes(0)?0:ok[0]);
    }
    return result;
  }
  const index=window.BooplandFeed?.pick(TOTAL) ?? 0;
  const collected=new Set();
  let state=batch(index),sound=true,canStore=true;
  function save(setting) {
    try {
      const storage=window.BooplandFeed?.storage ?? localProgress;
      storage.setItem(KEY,JSON.stringify({state,sound,book:[...collected]}),setting);canStore=true;
    } catch {canStore=false}
  }
  try {
    const storage=window.BooplandFeed?.storage ?? localProgress;
    const data=JSON.parse(storage.getItem(KEY));
    if(Array.isArray(data?.book))data.book.filter(valid).forEach(id=>collected.add(id));
    const s=data?.state;
    if(valid(s?.id)&&[s.wrap,s.roll].every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&
      Number.isFinite(s.turn)&&Number.isInteger(s.cuts)&&s.cuts>=0&&s.cuts<=N) {
      state=batch(s.id,Boolean(s.known),Boolean(s.chosen));
      state.wrap=s.wrap;state.turn=s.turn%5;
      if(s.wrap===1)state.roll=s.roll;
      if(state.roll===1)state.cuts=s.cuts;
      state.widths=readWidths(s.widths,state.cuts);
      if(state.cuts===N)state.flips=s.flips&FULL;
    }
    sound=data?.sound!==false;
  } catch {}
  const core=()=>state.id%CORES, coat=()=>Math.floor(state.id/CORES);
  const step=()=>state.wrap<1?0:state.roll<1?1:state.cuts<N?2:3;
  const visibleCore=()=>state.known||state.cuts>0;
  const progress=()=>[state.wrap,state.roll,state.cuts/N,(state.flips.toString(2).split('1').length-1)/N][step()];
  const activeCoat=()=>coats[coat()];
  const figures=()=>Array.from({length:CORES},(_,n)=>n);
  const palette=()=>coats.map((_,n)=>n);
  const discovered=n=>palette().some(k=>collected.has(k*CORES+n));
  const mixup=a=>a[Math.floor(Math.random()*a.length)];
  function surprise() {
    let list=figures().filter(n=>n!==core()&&!discovered(n));
    if(!list.length)list=figures().filter(n=>n!==core()&&!collected.has(n+coat()*CORES));
    return mixup(list.length?list:figures().filter(n=>n!==core()));
  }
  let audio,noise;
  function enableAudio() {
    if(!sound||document.hidden||!window.AudioContext)return;
    try {
      if(!audio) {
        audio=new AudioContext();
        noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.18),audio.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    } catch {audio=null}
  }
  // Short filtered sugar crackles and a soft contact with the board.
  function tick(freq=1200,volume=.16,duration=.08,delay=0,solid=false) {
    if(!audio||!sound||document.hidden)return;
    const when=audio.currentTime+delay, amp=audio.createGain();
    const src=solid?audio.createOscillator():audio.createBufferSource();
    const filter=audio.createBiquadFilter();
    if(solid)src.connect(amp);
    else {src.buffer=noise;filter.type='bandpass';filter.Q.value=1.2;src.connect(filter).connect(amp)}
    const f=solid?src.frequency:filter.frequency;
    f.setValueAtTime(freq,when);f.exponentialRampToValueAtTime(.52*freq,when+duration);
    amp.gain.setValueAtTime(.0001,when);amp.gain.linearRampToValueAtTime(volume,when+.004);
    amp.gain.exponentialRampToValueAtTime(.0001,when+duration);
    amp.connect(audio.destination);src.start(when);src.stop(when+duration+.005);
  }
  function pop() {tick(1700,.09,.074);tick(710,.047,.072,.006,true)}
  function snip() {tick(3390+Math.random()*350,.27,.044);tick(1540,.16,.085,.018);tick(365,.09,.064,.014,true)}
  function button(label='') {
    const b=document.createElement('button');b.type='button';b.title=label;
    const icon=document.createElement('canvas');icon.width=icon.height=160;
    icon.setAttribute('aria-hidden','true');b.append(icon);return b;
  }
  const swatches=palette().map(k=>{
    const b=button();icon(b.firstChild,k);$('#colors').append(b);
    b.onclick=()=>{
      if(step())return;
      enableAudio();pop();state.id=core()+k*CORES;
      pulse=time;render();save();
    };return b;
  });
  function openBook() {
    if(!dialog.open) {release();dialog.showModal()}
    const pickable=step()===0||step()===3;
    $('#patterns').replaceChildren();
    for(const n of figures()) {
      const colors=palette().filter(k=>collected.has(k*CORES+n));
      const known=colors.length>0;
      const name=t(known?'core'+n:'locked',{n:n+1});
      const b=button(name),dots=document.createElement('div');dots.className='dots';
      icon(b.firstChild,known?colors.at(-1):n%6,known?n:-1);
      for(const k of palette()){
        const d=document.createElement('i');
        if(colors.includes(k))d.style.cssText='background:'+coats[k][0]+';border-color:'+coats[k].at(-1);
        dots.append(d);
      }
      const span=document.createElement('span');span.textContent=name;
      b.append(span,dots);b.setAttribute('aria-label',name+' · '+colors.length+'/6');
      if((visibleCore()||state.chosen)&&core()===n)b.setAttribute('aria-current','true');
      b.disabled=!pickable;
      if(pickable)b.onclick=()=>{dialog.close();start(n+coat()*CORES,known,true)};
      $('#patterns').append(b);
    }
    $('#note').textContent=t(pickable?'pick':'view');
    $('#total').textContent=collected.size+' / '+TOTAL;
    $('#save').textContent=window.BooplandFeed?.saveNote??t(canStore?'local':'volatile');
    $('#surprise').hidden=!pickable;
  }
  function updateMeter(){
    $('#progress div').style.transform='scaleX('+progress()+')';
  }
  const knives=['thin','regular','thick'].map((key,i)=>{
    const b=document.createElement('button');
    const depth=3+i*5;
    b.innerHTML='<svg aria-hidden="true" width="37" height="36" viewBox="0 0 40 38">'+
      '<path d="M4 12v'+depth+'a16 8 0 0 0 32 0V12Z" fill="var(--accent)" stroke="#935836"/>'+
      '<ellipse cx="20" cy="12" rx="16" ry="8" fill="#fff8d9" stroke="#935836"/>'+
      '<ellipse cx="20" cy="12" rx="11" ry="5" fill="none" stroke="var(--accent)" stroke-width="2"/></svg>';
    b.onclick=()=>{if(!press&&step()===2){enableAudio();cut(i-1)}};
    $('#knives').append(b);
    return {b,key,width:i-1};
  });
  function render() {
    const s=step(),name=visibleCore()?t('core'+core()):state.chosen?t('locked',{n:core()+1}):t('mystery');
    game.dataset.step=s;
    game.style.setProperty('--accent',activeCoat()[1]);
    $('#sound').setAttribute('aria-pressed',String(sound));
    $('#album span').textContent=collected.size+'/'+TOTAL;
    $('#album').setAttribute('aria-label',t('book')+' '+collected.size+'/'+TOTAL);
    [...$('#steps').children].forEach((li,k)=>{
      li.className=k<s?'done':k===s?'active':'';
      li.querySelector('b').textContent=k<s?'✓':k+1;
      if(k===s)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
    });
    $('#rack').hidden=s>0;$('#play').hidden=s===0||s===3;$('#finish').hidden=s!==3;
    $('#hint').textContent=t(state.flips===FULL?'flipped':'how'+s,{name});
    $('#count').textContent=s===2?state.cuts+' / '+N:'';
    board.setAttribute('aria-label',$('#hint').textContent);
    $('#undo').setAttribute('aria-label',t('reset'));
    $('#knives').hidden=s!==2;$('#recipe').hidden=s===2;
    if(s===2){
      const target=order(state.id,state.widths);
      for(const {b,key,width} of knives){
        b.disabled=!choices(state.widths).includes(width);
        b.classList.toggle('order',target===width);
        b.title=(target===width?'★ ':'')+t(key);
        b.setAttribute('aria-label',b.title);
      }
    }
    $('#recipe').textContent=name+' · '+t('coat'+coat());
    $('#choose span').textContent=name;
    $('#choose').setAttribute('aria-label',t('choose')+' · '+name);
    if(s===0) {
      icon($('#choose canvas'),coat(),visibleCore()?core():-1);
      swatches.forEach((b,k)=>{
        b.title=t('coat'+k);b.setAttribute('aria-label',b.title);
        b.setAttribute('aria-pressed',String(coat()===k));
      });
    }
    updateMeter();wake();
  }
  $('#sound').onclick=()=>{
    sound=!sound;
    if(sound){enableAudio();pop()}else audio?.suspend().catch(()=>{});
    render();save('sound');
  };
  $('#choose').onclick=$('#album').onclick=openBook;
  $('#close').onclick=()=>dialog.close();
  $('#surprise').onclick=()=>{dialog.close();start(surprise()+coat()*CORES)};
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  });
  $('#undo').onclick=()=>start(state.id,state.known||state.cuts>0,state.chosen);
  $('#again').onclick=()=>start(state.id,true);
  $('#next').onclick=()=>start(surprise()+((coat()+1)%6)*CORES);
  window.addEventListener('boopland:languagechange',()=>{render();if(dialog.open)openBook()});

  let time=0,last=0,raf=0,press=null,pulse=-999,stroke=0,knock=-999,motion=0;
  let lastRoll=-Infinity,rollDone=-Infinity,holdUntil=0,finished=-Infinity,firstCut=-Infinity;
  let cuts=[],flips=[],dust=[],landing=[],scale=1,H=500,x0=0,y0=0;
  function start(id,known=false,chosen=false){
    release();enableAudio();pop();state=batch(id,known,chosen);cuts=[];flips=[];dust=[];landing=[];
    finished=firstCut=knock=rollDone=-Infinity;motion=stroke=0;pulse=time;
    render();save();board.focus({preventScroll:true});
  }
  function resize(){
    const bounds=board.getBoundingClientRect(), dpr=Math.min(2.5,window.devicePixelRatio||1);
    const w=bounds.width,h=bounds.height;
    board.width=Math.max(1,Math.round(w*dpr));board.height=Math.max(1,Math.round(h*dpr));
    scale=Math.max(.01,Math.min(w/800,h/438));
    H=Math.max(438,Math.min(855,h/scale));
    x0=(w-800*scale)/2;y0=(h-H*scale)/2;
    set(board);ctx.setTransform(scale*dpr,0,0,scale*dpr,x0*dpr,y0*dpr);wake();
  }
  function point(e) {
    const b=board.getBoundingClientRect();
    return {x:(e.clientX-b.left-x0)/scale,y:(e.clientY-b.top-y0)/scale};
  }
  function release(e) {
    if(!press||e?.pointerId!==undefined&&e.pointerId!==press.id)return;
    press=null;save();wake();
  }
  function begin(id,x,y){
    if(press||dialog.open)return;
    enableAudio();
    press={id,x,y,step:step(),seen:new Set()};pulse=time;
    if(step()===0){tick();wrap(.044)}
    else if(step()===1){tick(600,.13,.08);roll(17)}
    else if(step()===2)cut();
    else tap(x,y);
    wake();
  }
  board.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||press)return;
    e.preventDefault();board.setPointerCapture(e.pointerId);
    const {x,y}=point(e);begin(e.pointerId,x,y);
  });
  board.addEventListener('pointermove',e=>{
    if(!press||press.id!==e.pointerId)return;
    const {x,y}=point(e);
    if(step()===1 && press.step<=1)roll(x-press.x);
    if(step()===3 && press.step===3)tap(x,y);
    press.x=x;press.y=y;wake();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>board.addEventListener(name,release));
  board.addEventListener('contextmenu',e=>e.preventDefault());
  board.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(![' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)||dialog.open)return;
    e.preventDefault();
    if(step()===1 && e.key.startsWith('Arrow')){enableAudio();roll(e.key==='ArrowLeft'?-86:86);wake();return}
    if(e.repeat)return;
    if(step()===2&&e.key.startsWith('Arrow')){
      if(!press){enableAudio();cut(e.key==='ArrowLeft'?-1:1)}
      return;
    }
    if(step()===3){
      let n=figures().find(n=>!(state.flips&(1<<n)))??0;enableAudio();flip(n);return;
    }
    begin('key',400,H*.5);
  });
  board.addEventListener('keyup',()=>{if(press?.id==='key')release()});
  window.addEventListener('blur',()=>release());
  function wrap(amount) {
    const before=state.wrap;
    state.wrap=clamp(before+amount);
    if(Math.floor(state.wrap*9)>Math.floor(before*9))tick(800+800*state.wrap,.08,.13);
    if(state.wrap===1){pop();pulse=time;burst(486,H*.48,10);render();save()}
    else updateMeter();
  }
  function roll(dx) {
    if(!dx||step()!==1)return;
    state.roll=clamp(state.roll+Math.abs(dx)/1610);
    state.turn=(state.turn+dx/235)%5;
    stroke+=Math.abs(dx);motion=clamp(.5+dx/60)*2-1;
    if(time-lastRoll>54&&stroke>23){
      tick(480+Math.min(650,stroke*4),.11,.14);lastRoll=time;stroke=0;
      if(press)burst(press.x,H*.5+52,1);
    }
    if(state.roll===1){rollDone=time;pop();burst(375,H*.48,12);render();save()}
    else updateMeter();
  }
  function cut(width) {
    if(step()!==2)return;
    const ok=choices(state.widths);
    if(width===undefined)width=ok.includes(0)?0:ok[0];
    if(!ok.includes(width))return;
    const n=state.cuts++,matched=width===order(state.id,state.widths);
    state.widths.push(width);
    knock=time;holdUntil=time+(n===0?680:238);
    if(!n)firstCut=time;
    cuts[n]=time;
    snip();burst(657-used(state.widths,n),H*.32, n===0||matched?24:9);
    if(state.cuts===N){finished=time;collected.add(state.id)}
    render();save();
  }
  function flip(n) {
    state.flips^=1<<n;
    flips[n]=time;
    pop();const p=layout(n,1);
    burst(p.x,p.y,6);
    if(state.flips===FULL)burst(400,H*.5,42);
    render();save();
  }
  function tap(x,y) {
    if(!press)return;
    let nearest=-1,d=Infinity;
    for(let n=0;n<N;n++){
      const p=layout(n,settle()),dist=Math.hypot(p.x-x,p.y-y);
      if(dist<d&&dist<p.r*1.44){nearest=n;d=dist}
    }
    if(nearest>=0&&!press.seen.has(nearest)){press.seen.add(nearest);flip(nearest)}
  }
  function burst(x,y,count){
    if(reduce.matches)return;
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,v=(count>30?290:127)*(.35+Math.random());
      dust.push({x,y,at:time,vx:Math.cos(a)*v,vy:Math.sin(a)*v-137,r:Math.random()*4+2,star:i%6===0,c:Math.random()<.45?'#ffe388':activeCoat()[0]});
    }
  }
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const settle=()=>step()<3?0:reduce.matches?1:smooth((time-finished-315)/405);
  function plateSize(f){
    return {
      x:400,y:mix(H*.732,H*.49,f),w:mix(670,744,f),h:mix(H*.397,H-66,f),
      cols:H<583?6:4
    };
  }
  function layout(n,f){
    const p=plateSize(f),cols=p.cols,rows=N/cols;
    const dx=(p.w-72)/cols,dy=(p.h-49)/rows;
    return {x:p.x+(n%cols-(cols-1)/2)*dx+(random(n)-.5)*dx*.05,
      y:p.y+(Math.floor(n/cols)-(rows-1)/2)*dy+(random(20+n)-.5)*dy*.045-3,
      r:Math.min(dx*.46,dy*.448),a:(random(n+8)-.5)*.51};
  }
  function worktop(){
    const h=Math.floor(H-64);
    at(0,23,0,()=>wood(h));
    for(let i=0;i<46;i++){
      const dx=random(i+31)*595-294,dy=(random(i+77)-.5)*(h-94);
      const r=random(i+132)*3+.65;
      if(Math.abs(dx)<210&&Math.abs(dy)<h*.26)continue;
      at(400+dx,H*.49+dy,random(i)*2,()=>{
        oval(0,1,r*1.25,r,'#ae6d3552');
        oval(.1,0,r,r*.77,i%8?'#fffbe1':activeCoat()[0]);
      });
    }
  }
  function movingLog(){
    const p=state.roll,q=state.wrap,closed=smooth(q);
    const squeeze=reduce.matches?0:Math.max(0,1-(time-pulse)/330);
    const ready=step()<2?0:reduce.matches?1:smooth((time-rollDone)/296);
    const cutY=Math.min(209,H*.322);
    const length=mix(318,552,p),r=mix(Math.min(168,H*.256),Math.min(75,H*.14),p);
    const wobble=reduce.matches?0:motion;
    const x=400+mix(-15,0,p)+wobble*15, y=mix(H*(.432+closed*.063)+wobble*12,cutY,ready);
    const angle=mix(.124+.07*(1-q),-.023,p)*(1-ready)+wobble*.024;
    if(step()<2||ready<1){
      at(x,y,angle,()=>{
        shade(-6,r*.92,length*.64+r*.46,r*.45,.3);
        if(q<.9) {
          gAlpha(clamp((.9-q)*3.4),()=>sheet(length,r,coat(),q));
        }
        rod(length,r,coat(),state.turn,mix(.325,1,q),-1,state.turn*1.25*(1-ready));
        if(step()===1&&!press) {
          const hh=r+Math.min(53,(H/2-r)*.44);
          const offset=reduce.matches?0:8*Math.sin(time/295);
          at(offset,hh,0,()=>{
            line('M-89 0Q-7 6 89 0M-74 -12L-90 0 -73 12M73 -12L90 0 75 12','#91613d',4);
            dot(0,2,10,'#fff6d5','#91613d',2);
          });
        }
      },1+squeeze*.018,1-squeeze*.052);
      if(!p&&!q&&(!press||reduce.matches)){
        spark(124,H*.31,1.14,-.1);spark(106,H*.37,.55,-.1);spark(680,H*.41,.89,.12);
      }
    }
    if(step()>=2&&ready===1) {
      const n=state.cuts;
      const bounce=reduce.matches?0:Math.sin(clamp((time-knock)/195)*Math.PI);
      const right=676-used(state.widths), left=124;
      if(n<N){
        shade((right+left)/2,cutY+r*.85,(right-left)/2+60,r*.39,.31);
        at((right+left)/2,cutY,0,()=>rod(right-left,r,coat(),state.turn,1,n?core():-1,0),1,1-bounce*.05);
      }
      if(n<N||time-knock<165){
        const slide=reduce.matches?1:smooth((time-knock-72)/110);
        const bx=right-41+(1-slide)*(46+16*(state.widths[n-1]||0));
        const size=Math.min(1.04,H/600);
        const by=Math.max(cutY-r-11,size*130+6)+bounce*r*1.23;
        blade(bx,by,-.32,size);
        if(time-firstCut<730&&n===1){
          spark(right+58,cutY-17,.94);spark(right+78,cutY-35,.6);
        }
      }
    }
  }
  function gAlpha(alpha,draw) {
    if(alpha<=0)return;
    ctx.save();ctx.globalAlpha*=alpha;draw();ctx.restore();
  }
  function showSlices(f) {
    for(let n=0;n<state.cuts;n++){
      const p=layout(n,f);
      const fly=reduce.matches?1:clamp((time-(cuts[n]??-3000))/(n===0?620:365));
      const hop=reduce.matches?1:clamp((time-(flips[n]??-3000))/405);
      const spin=Math.sin(hop*Math.PI);
      if(fly===1&&cuts[n]!==undefined&&!landing[n]){
        landing[n]=true;tick(1020,.058,.06);
      }
      const flight=smooth(fly), arc=Math.sin(fly*Math.PI),roll=Math.abs(Math.cos(fly*Math.PI*1.23-.72));
      const x=mix(665-used(state.widths,n),p.x,flight), y=mix(Math.min(209,H*.322),p.y,flight)-arc*64-p.r*spin*.7;
      const radius=mix(58,p.r,flight)+arc*(n?14:52)+spin*p.r*.19;
      const reveal=Boolean(state.flips&(1<<n))!==(hop<.5);
      const a=p.a+(1-flight)*(n?-3.1:-.93)+.17*spin;
      const sy=Math.max(.1,.94*(fly===1?Math.abs(Math.cos(hop*Math.PI)):.26+.74*roll));
      shade(x-1,mix(y,p.y,arc)+p.r*.3,radius*1.2,radius*.94,(1-spin*.8)*.29);
      slice(x,y,radius,a,core(),coat(),reveal,sy,state.widths[n]);
      if(fly===1&&state.widths[n]===order(state.id,state.widths.slice(0,n))){
        spark(x+radius*.66,y-radius*.68,radius*.021);
      }
      if(fly<1&&!n){
        spark(x+radius*.83,y-radius*.92,1.22*arc);
        spark(x-radius*1.1,y+radius*.2,arc*.8);
      }
    }
  }
  function draw(){
    ctx.clearRect(-x0/scale-2,-y0/scale-2,board.width/scale+4,board.height/scale+4);
    const f=settle();
    if(f<1)gAlpha(1-f,worktop);
    if(step()>=2){
      const p=plateSize(f);
      const show=reduce.matches?1:smooth((time-rollDone)/306);
      gAlpha(show,()=>at(p.x,p.y+(1-show)*48,0,()=>platter(p.w,p.h)));
    }
    if(f<1)movingLog();
    if(step()>=2)showSlices(f);
    if(press&&step()===1&&!reduce.matches){
      const x=press.x;
      for(let k of [-1,1])for(let j=0;j<2;j++){
        const y=H*.49+k*(27+j*21);
        line('M'+(x-47+j*6)+' '+y+'q31 5 76 -1','#fffceaab',4-j);
      }
    }
    if(!reduce.matches){
      dust=dust.filter(d=>time-d.at<528);
      for(const d of dust){
        const t=(time-d.at)/1000,x=d.x+d.vx*t,y=d.y+d.vy*t+t*t*570;
        gAlpha(1-t/.53,()=>{
          if(d.star)spark(x,y,d.r*.18,t*5);
          else oval(x,y,d.r,d.r*.8,d.c,'#bb795755',1,t*15);
        });
      }
    }else dust=[];
  }
  function wake(){
    if(!raf&&!document.hidden)raf=requestAnimationFrame(update);
  }
  function update(now) {
    raf=0;
    const dt=last?Math.min(50,now-last):16;time+=dt;last=now;
    if(press&&!dialog.open){
      if(press.step===0&&step()===0)wrap(dt/1380);
      if(press.id==='key'&&step()===1)roll(dt*.71);
      if(press.step===2&&step()===2&&time>=holdUntil)cut();
    }
    motion*=Math.pow(.86,dt/16);
    draw();
    const ongoing=press||dust.length||time-pulse<380||time-rollDone<360||time-knock<785||
      flips.some(t=>time-t<444)||(!reduce.matches&&step()===1&&time-pulse<2800);
    if(ongoing)wake();else last=0;
  }
  function pause(){release();save();cancelAnimationFrame(raf);raf=0;last=0;audio?.suspend().catch(()=>{})}
  document.addEventListener('visibilitychange',()=>document.hidden?pause():wake());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',wake);
  new ResizeObserver(resize).observe(board);
  window.addEventListener('resize',resize);
  render();resize();save();
})();
