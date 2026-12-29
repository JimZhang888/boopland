(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {t}=BooplandI18n, course=BayCourse, art=BayPaint;
  const {pace}=course, canvas=$('sea'), ctx=canvas.getContext('2d',{alpha:false});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland-dolphin-bay-v1';
  const num=n=>Number.isSafeInteger(n)&&n>0?n:0;
  if(!window.BooplandProgress)return;
  function merge(next,other){
    next.best=Math.max(next.best,num(other.best));
    next.records.forEach((r,i)=>{
      r.stars=Math.max(r.stars,Math.min(3,num(other.records?.[i]?.stars)));
      r.best=Math.max(r.best,num(other.records?.[i]?.best));
    });
  }
  const book=window.BooplandFeed?.storage ?? window.BooplandProgress({merge});
  let saved;
  try{saved=JSON.parse(book.getItem(key))}catch{}
  const records=Array.from({length:18},(_,i)=>({
    stars:Math.min(3,num(saved?.records?.[i]?.stars)), best:num(saved?.records?.[i]?.best)
  }));
  const unlock=()=>{
    const next=records.findIndex(r=>!r.stars);
    return next<0?records.length-1:next;
  };
  let best=num(saved?.best), muted=!!saved?.muted;
  function save(setting){
    try{book.setItem(key,JSON.stringify({records,best,muted}),setting)}catch{}
  }
  let audio;
  function enableAudio(){
    if(muted)return;
    try{
      audio ||= new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function chime(hz,len=.14,wait=0,to=hz,vol=.045){
    if(!audio||muted||audio.state!=='running')return;
    const a=audio.currentTime+wait, voice=audio.createOscillator(),gain=audio.createGain();
    voice.frequency.setValueAtTime(hz,a);
    voice.frequency.exponentialRampToValueAtTime(to,a+len);
    gain.gain.setValueAtTime(.0001,a);
    gain.gain.linearRampToValueAtTime(vol,a+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,a+len);
    voice.connect(gain).connect(audio.destination);
    voice.start(a);voice.stop(a+len+.02);
  }
  let s,theme,state,panel,source,prevFocus,record,fade,clock=0,dtLast=0,tilt=0;
  let scale,w,h,sea,anchor,dpr,decor,fx=[],trail=[];
  const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  function label(button,str){button.setAttribute('aria-label',str);button.title=str}
  function updateHUD(){
    $('caught').textContent=s.taken;
    $('goal').textContent=s.endless?'♥'.repeat(s.lives):s.taken>=s.goal?'✓':'/ '+s.goal;
    $('goal').className=s.endless?'hearts':'';
    $('score').textContent=s.score;
    $('progress').hidden=s.endless;
    if(!s.endless){
      if($('progress').childElementCount!==s.count)$('progress').innerHTML='<i></i>'.repeat(s.count);
      for(const [i,r] of s.rings.entries()){
        const dot=$('progress').children[i];
        dot.className=r.status>0?'hit':r.status<0?'miss':'';
        dot.textContent=r.status<0?'×':'';
      }
    }
  }
  function refresh(){
    const name=s.endless?t('endless'):t('bay'+theme)+' · '+String(s.index+1).padStart(2,'0');
    $('level').textContent=name;
    label($('select'),t('chart')+' · '+name);
    label($('audio'),t(muted?'sound':'mute'));
    $('audio').innerHTML=icon(muted?'mute':'sound');
    $('stage').classList.toggle('playing',state!=='ready');
    $('infinite').hidden=state!=='ready'||s.endless||!!panel;
    $('pause').disabled=state==='result'||state==='ending';
    const paused=!!panel;
    $('pause').innerHTML=icon(paused?'play':'stop');
    label($('pause'),t(paused?'resume':'pause'));
    updateHUD();
    $('shade').hidden=!panel;
    $('stage').inert=!!panel;
    if(panel) fillPanel();
    cue();
  }
  function button(id,fn,symbol,container=$('footer')){
    const b=document.createElement('button');
    if(symbol)b.innerHTML=icon(symbol);
    if(id)b.append(document.createTextNode(t(id)));
    b.onclick=fn;
    container.append(b);
    return b;
  }
  function stars(n,size){
    return Array.from({length:size},(_,i)=>'<svg aria-hidden="true" class="'+(i<n?'':'empty')+'"><use href="#badge"/></svg>').join('');
  }
  function chart(){
    $('chart').replaceChildren();
    for(let k=0;k<3;k++){
      const title=document.createElement('h3'),row=document.createElement('div');
      title.textContent=t('bay'+k);
      row.className='row';
      $('chart').append(title,row);
      for(let i=k*6;i<6*k+6;i++){
        const b=button('',()=>start(i),null,row);
        b.disabled=!window.BooplandFeed && i>unlock();
        if(s.index===i)b.className='current';
        const n=records[i].stars;
        b.innerHTML=b.disabled?icon('lock'):(i+1)+'<div class="medal">'+stars(n,3)+'</div>';
        label(b,t('voyage',{n:i+1})+' · '+n+' ★ · '+t('best')+' '+records[i].best);
      }
    }
  }
  function report(){
    const won=course.stars(s);
    $('heading').textContent=t(s.endless?(record?'record':'finish'):won===3?'all':won?'win':'lost');
    $('medals').innerHTML=s.endless?'∞':stars(won,3);
    $('summary').textContent=s.endless?'★ × '+s.taken:won?t('total',{n:s.taken,max:s.count}):t('short',{n:s.goal-s.taken});
    const list={points:s.score, best:s.endless?best:records[s.index].best, chain:s.longest, center:s.close};
    $('stats').replaceChildren();
    for(const [k,v] of Object.entries(list)){
      const el=document.createElement('span'),b=document.createElement('b');
      el.textContent=t(k); b.textContent=v;el.append(b);$('stats').append(el);
    }
  }
  function fillPanel(){
    $('footer').replaceChildren();
    $('close').hidden=panel==='report';
    $('heading').textContent=t(panel);
    $('chart').hidden=panel!=='chart';
    $('instructions').hidden=panel!=='help';
    $('report').hidden=panel!=='report';
    const again=()=>start(s.index), map=()=>open('chart');
    if(panel==='chart'){
      chart();button('endless',()=>start(-1)).prepend('∞ ');
      const b=document.createElement('small'); b.textContent=t('best')+' '+best;
      $('footer').append(b);
    }else if(panel==='help'){
      button('ok',close);
    }else if(panel==='pause'){
      label(button('',map,'map'),t('chart'));
      button('retry',again,'again');
      button('resume',close,'play');
    }else {
      report();
      label(button('',map,'map'),t('chart'));
      button('retry',again,'again');
      if(course.stars(s))button(s.index<17?'next':'endless',()=>start(s.index<17?s.index+1:-1),'play');
    }
  }
  function open(which){
    try{const next={records,best};merge(next,JSON.parse(book.getItem(key))||{});best=next.best}catch{}
    if(state==='ending')return;
    if(!panel)prevFocus=document.activeElement;
    panel=which;
    source=null;
    refresh();
    document.querySelector('article').scrollTop=0;
    $('footer').querySelector('button:last-of-type').focus({preventScroll:true});
  }
  function close(){
    enableAudio();
    if(state==='result'){if(panel!=='report')open('report');return}
    panel=null;
    if(s.held)course.release(s);
    refresh();dtLast=0;schedule();
    if(state==='playing')canvas.focus({preventScroll:true});
    else prevFocus?.focus({preventScroll:true});
  }
  function start(i){
    source=null;
    panel=null;
    s=course.create(i); state='ready'; record=false;schedule();
    fx=[];trail=[];tilt=0;fade=0;dtLast=0;
    const next=i<0?Math.floor(Math.random()*3):Math.floor(i/6);
    if(theme!==next){theme=next;resize()}
    refresh();
    if(document.activeElement!==document.body)document.activeElement.blur();
  }
  function finish(){
    state='ending';source=null;
    if(s.endless){
      record=s.score>best;best=Math.max(s.score,best);
    }else{
      const entry=records[s.index];
      entry.stars=Math.max(entry.stars,course.stars(s));
      entry.best=Math.max(entry.best,s.score);
    }
    save();refresh();
  }

  function cue(){
    const ready=state==='ready', prompt=$('prompt');
    const split=!ready&&state==='playing'&&s.steps.some(b=>b.split&&!b.split.side&&b.start<s.t+1.32);
    const beat=course.guidance(s).find(b=>b.release>=s.t-.21);
    const active=beat&&beat.start<s.t+.14;
    const now=active&&s.held&&s.t>beat.release-.09;
    const teach=s.index===0||s.index===1||(!s.chain&&s.misses);
    prompt.toggleAttribute('hidden', !!panel||(!ready&&!split&&(!teach||state!=='playing'||s.flight||!active||innerHeight<420)));
    if(!prompt.hidden){
      const value=t(split?'split':ready?'ready':now?'up':'hold');
      if($('cue').textContent!==value)$('cue').textContent=value;
      prompt.classList.toggle('now',!split&&!!now);
    }
  }
  function down(id){
    if(source!==null||panel||s.finished)return;
    if(state==='ready'){state='playing';dtLast=0;refresh();schedule()}
    enableAudio();
    source=id;
    course.press(s);
    if(!s.flight)chime(240,.15,0,100,.024);
  }
  function up(id){
    if(id!==source)return;
    source=null;course.release(s);
  }
  canvas.onpointerdown=e=>{
    if(e.button||!e.isPrimary)return;
    e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);down(e.pointerId);
  };
  canvas.onpointerup=canvas.onlostpointercapture=e=>up(e.pointerId);
  canvas.onpointercancel=e=>{if(e.pointerId===source)open('pause')};
  canvas.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      if(!e.repeat)panel?close():open('pause');
      e.preventDefault();
    }
    if(e.code==='KeyR'&&!e.repeat&&!panel&&state==='playing')start(s.index);
    if((e.code==='Space'||e.code==='ArrowDown')&&!panel&&!e.target.closest('button,a')){
      e.preventDefault(); if(!e.repeat)down(e.code);
    }
  });
  window.addEventListener('keyup',e=>up(e.code));
  function suspend(){
    if(state==='playing'&&!panel)open('pause');
    if(audio&&audio.state==='running')audio.suspend().catch(()=>{});
    dtLast=0;
  }
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else schedule()});
  $('select').onclick=()=>panel==='chart'?close():open('chart');
  $('info').onclick=()=>panel==='help'?close():open('help');
  $('pause').onclick=()=>panel?close():open('pause');
  $('infinite').onclick=()=>start(-1);
  $('audio').onclick=()=>{
    muted=!muted;save('muted');
    if(!muted){enableAudio();chime(660)}
    else if(audio)audio.suspend().catch(()=>{});
    refresh();$('audio').blur();
  };
  $('close').onclick=close;
  $('shade').onclick=e=>{if(e.target===$('shade'))close()};
  window.addEventListener('boopland:languagechange',()=>{refresh();resize()});

  function event(kind,r){
    const seed=(s.t*1e6)|0;
    if(!r){
      fx.push({kind,at:s.t,seed,age:0});
      chime(kind==='up'?300:440,.22,0,kind==='up'?840:117,.026);
      chime(640,.11,.08,kind==='up'?1100:300,.016);
    }else{
      fx.push({kind,at:r.at,seed,age:0,r});
      if(kind==='hit'){
        const note=[523,587,659,784,880,1046,1175,1319][(s.chain-1)%8];
        chime(note,.36);chime(note*1.5,.25,.058,note*1.5,.025);
      }else{
        chime(280,.24,0,165,.025);
        const d=s.t-r.beat.release;
        r.reason=r.y<0?'dive':s.y>r.y?'high':!s.flight?'dive':
          d-s.flight.elapsed>.1?'late':d-s.flight.elapsed<-.1?'early':'deep';
      }
      updateHUD();
    }
  }
  function resize(){
    const box=canvas.getBoundingClientRect();
    dpr=Math.min(window.devicePixelRatio||1,2,2400/box.width);
    canvas.width=Math.round(box.width*dpr);canvas.height=Math.round(box.height*dpr);
    const headerBottom=document.querySelector('header').getBoundingClientRect().bottom;
    const top=headerBottom+(box.height>500?56:6);
    const bottom=box.height<501?46:box.width<651?98:118;
    scale=Math.min(box.width/461,(box.height-top-bottom)/433);
    w=box.width/scale;h=box.height/scale;
    sea=top/scale+(h-(top+bottom)/scale)*.567;
    if(h-(top+bottom)/scale>535)sea+=bottom*.24/scale;
    anchor=Math.min(w*.226,273);
    decor=document.createElement('canvas');
    decor.width=canvas.width;decor.height=canvas.height;
    const bg=decor.getContext('2d');
    bg.scale(scale*dpr,scale*dpr);art.use(bg);
    art.scenery(w,h,sea,theme);
    const paper=document.createElement('canvas');paper.width=paper.height=240;
    art.grain(paper.getContext('2d'),240,240,1);
    $('texture').style.backgroundImage='url('+paper.toDataURL()+')';
    draw();
  }
  function demo(){
    const pen=$('demo').getContext('2d');
    pen.scale(2,2);art.use(pen);
    pen.fillStyle='#bce2db';pen.fillRect(0,41,300,34);
    for(let i=0;i<28;i++)art.oval(35+i*8,40+22*Math.sin(i*Math.PI/14),2,2,'#628885');
    art.dolphin(38,39,.52,.42,1);
    art.dolphin(159,34,.56,-.5,2);
    for(const front of [false,true])art.ring(208,22,16,front);
    art.line('M88 55l8 -7 8 7 M88 63l8 -7 8 7','#427470',2.5);
  }
  function X(t){return anchor+(t-s.t)*pace}
  function text(msg,x,y,size,col){
    ctx.font='bold '+Math.max(size,13/scale)+'px "Segoe UI","Microsoft YaHei",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#fff9ea';ctx.lineWidth=4;
    ctx.strokeText(msg,x,y);ctx.fillStyle=col;ctx.fillText(msg,x,y);
  }
  function guide(time){
    const ready=state==='ready';
    for(const beat of course.guidance(s)){
      const x=X(beat.release),y=sea+beat.j.d;
      if(x>w+30)break;
      if(beat.tuck&&s.t>beat.tuck-.28&&s.t<beat.tuck+.23&&!s.held){
        text('↓ '+t('dive'),anchor+25,sea-37,17,'#b65c34');
      }
      if(x<anchor-25||s.flight&&s.t-s.flight.elapsed>=beat.start-.08&&s.t-s.flight.elapsed<beat.end)continue;
      const start=X(beat.start);
      if(!ready&&!s.held&&start>anchor-24&&start<anchor+140){
        const hot=start-anchor<25;
        art.place(start,sea+44,hot?1.1:.92);
        art.oval(0,0,13,13,hot?'#ffde91':'#f7ffef','#356d72',1.5);
        art.line('M-5 -1L0 5L5 -1 M0 -7V4','#356d72',2.3);
        art.end();
      }
      const active=x<=anchor+20;
      const color=active?'#a85932':'#36706b';
      const preview=ready&&beat===s.steps[0];
      const count=Math.round(beat.hold*14);
      for(let i=0;i<count;i++){
        const t=beat.start+beat.hold*i/count;
        if(t<s.t+.13)continue;
        art.oval(X(t),sea+course.depth(t-beat.start),2.6,2.6,'#fff9de',color,.8);
      }
      if(preview){
        for(let t=.07;t<beat.j.breach+beat.j.peak+.035;t+=.052){
          art.oval(x+t*pace,sea-course.altitude(beat.j,t),2.6,2.6,'#fff9de',color,1);
        }
      }
      const markerY=y+33;
      art.place(x,markerY,active?1.16:1);
      art.oval(0,0,15,15,active?'#ffdb85':'#fffbedcf',color,1.5);
      const offset=reduce.matches?0:Math.sin(time*5)*1.5;
      art.place(0,offset);art.line('M-6 4L0 -2L6 4 M-6 -2L0 -8L6 -2',color,2.4);art.end();art.end();
      if(x>anchor+30||x<anchor-26)art.line('M'+x+' '+(y+16)+' v-12',color,1.2);
    }
    if(s.dive&&!s.flight){
      const j=course.jump(course.depth(s.dive));
      for(let f=.09;f<j.duration;f+=.045){
        const y=course.altitude(j,f);
        art.oval(anchor+f*pace,sea-y,2.7,2.7,'#fffbdf','#42766f',1);
      }
    }
  }
  function rings(front,time){
    for(const r of s.rings){
      const x=X(r.at);
      if(x>w+52)break;
      if(r.status||x<0)continue;
      const split=r.beat.split;
      if(split&&!split.side){
        if(!front){
          ctx.save();ctx.setLineDash([4,6]);
          art.line('M'+x+' '+(sea-Math.max(r.y,r.altY)+r.r)+'V'+(sea-Math.min(r.y,r.altY)-r.r),'#fff7d8',3);
          ctx.restore();
        }
        art.ring(x,sea-r.altY,r.r,front,x-anchor<25,false);
      }
      const height=split?.side==='quick'?r.altY:r.y,y=sea-height;
      if(!front){
        const pulse=.5+.5*Math.sin(time*4+r.order);
        art.oval(x,y,r.r*.82,r.r*1.22,'#fff3ad36');
        art.glint(x+30,y-22,.8+pulse*.54,'#eca747');
        art.glint(x-34,y+11,.45+pulse*.4,'#fff7d6');
      }
      art.ring(x,y,r.r,front,x-anchor<25,height<0);
    }
  }
  function effects(){
    for(const e of fx){
      const x=X(e.at),p=e.age,r=e.r,rnd=art.random(e.seed);
      ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,(.73-p)*4));
      if(r){
        const y=sea-r.y;
        if(e.kind==='hit'){
          if(p<.32){
            ctx.save();ctx.globalAlpha*=1-p/.32;
            art.oval(x,y,(.6+p)*r.r,(1+p)*r.r,null,'#fff9d9',4);
            ctx.restore();
          }
          for(let i=0;i<(reduce.matches?4:12);i++){
            const a=i*2.4,rad=(1-Math.exp(-p*6))*(30+rnd()*57);
            const u=x+rad*Math.cos(a),v=y+rad*Math.sin(a)+p*p*65;
            if(i%3===0)art.star(u,v,6.5,p*4);else art.glint(u,v,1.3,i%2?'#e8a840':'#fffdf1');
          }
          text(r.heart?'+ ♥':(r.perfect?'★ ':'')+'+'+r.points,Math.max(40,x+14),y-30-45*p,19,'#ae5b28');
        }else{
          text('×',x,y,27,'#bb5e48');
          if(!s.endless||!s.lives)text(t(r.reason),Math.max(79/scale,x),y-32-p*27,15,'#9c543d');
        }
      }else{
        if(p<.37){
          ctx.save();ctx.globalAlpha*=Math.min(1,(.37-p)*8);
          art.spray(x,sea+2,.28+Math.sin(p*8)*.6,e.kind==='up'?1:-1);ctx.restore();
        }
        for(let i=0;i<15;i++){
          const u=x+(rnd()-.5)*240*p,v=sea-p*(50+rnd()*250)+520*p*p;
          if(v<=sea)art.oval(u,v,1.6+rnd()*2.3,2.7+rnd()*3,shellColor,'#6ea9a9',.7,p*2);
        }
      }
      ctx.restore();
    }
  }
  const shellColor='#fffbee';
  function draw(){
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(decor,0,0);
    ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);art.use(ctx);
    const time=reduce.matches?0:clock;
    art.seaLife(w,h,sea,theme,time,s.t*pace);
    if(state!=='result')guide(time);
    rings(false,time);
    const idle=state==='ready';
    const y=sea-s.y+(idle?4*Math.sin(time*2)-10:0);
    if(s.y>0)art.oval(anchor,sea+7,38-s.y*.1,5,'#36707435');
    for(const p of trail){
      const f=(s.t-p.t)/.46;
      art.oval(X(p.t)-33,sea-p.y-f*11,3.8-f*2,3.8-f*2,'#fffdf04a','#fffdf0bd',.8);
    }
    art.dolphin(anchor,y,idle?1.16:.95,idle?-.12+.06*Math.sin(time*2):tilt,time,time%4.4>4.29);
    rings(true,time);
    effects();
    if(s.chain>=2)text('×'+s.chain,anchor-68,sea+69,19,'#a85726');
  }
  let scheduled=false;
  function schedule(){
    if(scheduled||panel||document.hidden)return;
    scheduled=true;requestAnimationFrame(frame);
  }
  function frame(ms){
    scheduled=false;
    const dt=dtLast?Math.min(.065,(ms-dtLast)/1000):0;
    dtLast=ms;
    if(!panel&&!document.hidden){
      clock+=dt;
      if(state==='playing'){
        const ease=s.index===0&&s.held&&!s.flight&&s.t>.31&&s.t<.54;
        let delta=dt*s.tempo*(ease ? .24 : 1);
        const before=s.y;
        while(delta>0&&!s.finished){
          const step=Math.min(delta,1/120);
          course.advance(s,step,event);
          delta-=step;
        }
        const target=-Math.atan2(s.y-before,Math.max(.001,pace*dt*s.tempo))*.86;
        tilt+=(target-tilt)*(1-Math.exp(-dt*17));
        if(!reduce.matches&&(!trail.length||s.t-trail.at(-1).t>.046))trail.push({t:s.t,y:s.y});
        while(trail.length&&s.t-trail[0].t>.46)trail.shift();
        cue();
        if(s.finished)finish();
      }else if(state==='ending'){
        fade+=dt;
        if(fade>.62){
          state='result';
          if(course.stars(s)||record)[523,659,784,1046].forEach((v,i)=>chime(v,.32,.07*i));
          open('report');
        }
      }
      for(const e of fx)e.age+=dt;
      fx=fx.filter(e=>e.age<.73);
      draw();
    }
    if(state!=='ready'||!reduce.matches)schedule();
  }
  demo();
  start(window.BooplandFeed?.pick(records.length) ?? unlock());
  new ResizeObserver(resize).observe(canvas);
  reduce.addEventListener('change',schedule);
})();
