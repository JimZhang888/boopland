(() => {
  'use strict';
  if (!window.BooplandI18n || !window.KnitCloth || !window.WoolGifts) return; // The shared loader handles a failed dependency.
  const $=id=>document.getElementById(id), t=(key,args)=>BooplandI18n.t('unravel.'+key,args);
  const {puzzle,restore,record}=SweaterLoom, {tailor,loop}=KnitCloth;
  const {colors,setup,shadow,cord,ball,cat,peg,ellipse,line,local,icon}=WoolArt;
  const c=$('game').getContext('2d'), mini=$('mini').getContext('2d');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland-sweater-unravel';
  const tabSave = window.BooplandProgress({
    merge(next, other, before) {
      const latest = restore(other);
      const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
      latest.book.forEach((entry,i) => {
        if (!next.book[i] || entry.gold && !next.book[i].gold) next.book[i] = entry;
      });
      next.furthest = Math.max(next.furthest, latest.furthest);
      // On a sound toggle leave the active puzzle and its return point alone.
      if (next.level === (before.level || 0) && same(next.log, before.log || []) &&
          next.helped === !!before.helped) {
        next.level = latest.level;
        next.log = latest.log;
        next.helped = latest.helped;
        next.resume = other.resume || null;
      } else if (latest.level === next.furthest && next.level < latest.level) {
        next.resume = {level:latest.level, log:latest.log, helped:latest.helped};
      }
    }
  });
  let writable=true, data, resume;
  function read() {
    try {return JSON.parse(tabSave.getItem(key))} catch{return null}
  }
  function load(raw) {
    data=restore(raw);
    resume=null;
    if(raw?.resume && raw.resume.level===data.furthest && data.level<data.furthest) {
      const s=restore({...data,...raw.resume,book:data.book,furthest:data.furthest});
      if(s.level===data.furthest) resume={level:s.level,log:s.log,helped:s.helped};
    }
  }
  function persist() {
    try {tabSave.setItem(key,JSON.stringify({...data,resume}));writable=true;}
    catch{writable=false}
  }
  load(read());
  let board,state,cloth,art,anim,queue,focusId,hint=-1,bumper=-1,bumpUntil=0,announce='',until=0;
  let clock=0,frame=0,last=0,bookPage=0,mode='',slack=0,canvasScale=1;
  const complete=()=>state.knit.length===board.total;
  const name=(group,i)=>t(group).split('|')[i];
  const color=i=>name('colors',i);
  const giftName=()=>name('gifts',board.kind);
  const dialog=$('dialog'), buttons=new Map();
  const clamp=v=>Math.min(1,Math.max(0,v));
  const reduce=()=>media.matches;

  // Short filtered noise only, with no audio work before a user gesture.
  let audio,noise;
  function sound(length=.12,volume=.11,cut=1400) {
    if (!data.sound || document.hidden || !window.AudioContext) return;
    try {
      if(!audio) {
        audio=new AudioContext();
        noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
        const samples=noise.getChannelData(0);
        for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const source=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter();
      source.buffer=noise;filter.type='lowpass';filter.frequency.value=cut;
      source.connect(filter);filter.connect(gain);gain.connect(audio.destination);
      const now=audio.currentTime;
      gain.gain.setValueAtTime(.001,now);
      gain.gain.linearRampToValueAtTime(volume,now+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,now+length);
      source.start(now,Math.random()*.2,length);
    } catch { /* Silent play is always available. */ }
  }
  function label(b,s){b.title=s;b.setAttribute('aria-label',s)}
  function soundLabel(){
    label($('sound'),t(data.sound?'soundOff':'soundOn'));
    $('sound').setAttribute('aria-pressed',data.sound);
  }
  $('sound').onclick=()=>{
    data.sound=!data.sound;soundLabel();persist();
    if(data.sound)sound();else audio?.suspend().catch(()=>{});
  };
  function notice(msg,duration=1350) {
    announce=msg;until=clock+duration;
    message();wake();
  }
  function message() {
    let msg='',bad=false;
    if(complete()&&!anim) msg='finished';
    else if(anim?.match) msg='working';
    else if(board.plan(state)===null) {msg='blocked';bad=true}
    else if(announce && until>clock) msg=announce;
    else if(thread||Array.isArray(hint)) msg='zip';
    else if(hint>=0) msg='tip';
    else if(board.pairs(state).length&&state.balls.length!==1) msg='zip';
    else if(state.balls.length===2) msg='full';
    else if(state.balls.length===1 && board.available(state).some(e=>board.pieces[e.id].color===state.balls[0])) msg='pair';
    else msg='start';
    const raw=giftName();
    const gift=BooplandI18n.language==='en'?raw.toLowerCase():raw;
    $('message').textContent=t(msg,{gift,color:state.balls.length?color(state.balls[0]):''});
    $('message').classList.toggle('warn',bad||msg==='busy');
  }
  function refresh() {
    $('level').textContent=t('level',{n:board.level+1,name:name('shapes',board.kind)});
    $('gift').textContent=giftName();
    const action=complete()&&!anim?'next':board.plan(state)===null?'rescue':'hint';
    $('hint').lastElementChild.textContent=t(action);
    label($('hint'),t(action));
    $('hint').setAttribute('data-action',action);
    $('undo').disabled=!data.log.length||complete();
    soundLabel();message();updateEnds();progress();wake();
  }
  function progress() {
    const n=anim?.match?state.knit.length-1:state.knit.length;
    $('count').textContent=n+' / '+board.total;
    $('track').replaceChildren();
    for(let i=0;i<board.total;i++) {
      const part=document.createElement('i');
      if(i<n) {
        part.className='done';
        part.style.setProperty('--color',colors[Number(state.knit[i])]);
      }
      $('track').append(part);
    }
    WoolGifts.show(mini,art,n/board.total,480,372);
  }
  function updateEnds() {
    const list=complete()&&!anim?[]:cloth.tails(anim?.prev.mask??state.mask).filter(e=>e.id!==anim?.id);
    for(const [id,b] of buttons)if(!list.some(e=>e.id===id)){b.remove();buttons.delete(id)}
    for(const [n,e] of list.entries()) {
      let b=buttons.get(e.id);
      if(!b) {
        b=document.createElement('button');
        b.type='button';
        b.onpointerdown=event=>{
          if(event.isPrimary&&event.button===0&&!dialog.open){
            b.setPointerCapture(event.pointerId);
            thread={id:e.id,pointer:event.pointerId,x:event.clientX,y:event.clientY};
          }
        };
        b.onpointermove=trace;
        b.onpointerup=event=>{
          if(thread?.pointer!==event.pointerId)return;
          trace(event);
          const drop=thread;
          thread=null;message();wake();
          if(drop.pair)stitch(drop.pair);
          else if(!drop.tip)pull(e.id);
        };
        b.onpointercancel=b.onlostpointercapture=event=>{
          if(thread?.pointer===event.pointerId){thread=null;message();wake()}
        };
        b.onkeydown=event=>{
          if(event.key==='Enter'&&event.shiftKey){
            event.preventDefault();
            if(!event.repeat)stitch(board.pairs(state).find(p=>p.includes(e.id)));
          }
        };
        b.onclick=event=>{if(event.detail===0){focusId=e.id;pull(e.id)}};
        buttons.set(e.id,b);$('ends').append(b);
      }
      if ($('ends').children[n]!==b) $('ends').insertBefore(b,$('ends').children[n]||null);
      const size=Math.max(44,canvasScale*62);
      b.style.width=b.style.height=size+'px';
      b.style.left=e.x/4.4+'%';b.style.top=e.y*100/(460+slack)+'%';
      label(b,t('pull',{color:color(e.k),n:n+1}));
    }
  }
  function prepare(){
    board=puzzle(data.level);state=board.play(data.log);cloth=tailor(board);
    art=WoolGifts.picture(board.kind,state.knit,board.total);
    thread=null;anim=null;queue=null;hint=-1;announce='';bumper=-1;
    if(complete())record(data,state,board);
    refresh();
    if(complete())open('win');
  }
  function go(level) {
    if(dialog.open)dialog.close();
    mode='';
    if(data.level===data.furthest && level<data.furthest) resume={level:data.level,log:data.log,helped:data.helped};
    if(level===data.furthest && resume) {
      Object.assign(data,resume);resume=null;
    } else Object.assign(data,{level,log:[],helped:false});
    prepare();persist();
  }
  function resize() {
    const box=$('stage').getBoundingClientRect();
    canvasScale=Math.max(.01,Math.min(box.width/440,box.height/460,1.92));
    slack=Math.min(135,Math.max(0,box.height/canvasScale-460)*.6);
    const w=440*canvasScale,h=(460+slack)*canvasScale,dpr=Math.min(3,devicePixelRatio||1);
    $('surface').style.width=w+'px';$('surface').style.height=h+'px';
    $('game').width=Math.round(w*dpr);$('game').height=Math.round(h*dpr);
    c.setTransform($('game').width/440,0,0,$('game').height/(460+slack),0,0);setup(c);
    updateEnds();paint();
  }

  let thread=null;
  function trace(event){
    if(thread?.pointer!==event.pointerId||anim)return;
    if(!thread.tip&&Math.hypot(event.clientX-thread.x,event.clientY-thread.y)<9)return;
    const r=$('surface').getBoundingClientRect();
    const x=(event.clientX-r.left)*440/r.width,y=(event.clientY-r.top)*(460+slack)/r.height;
    thread.tip={x,y};
    thread.pair=board.pairs(state).find(pair=>{
      if(!pair.includes(thread.id))return false;
      const to=buttons.get(pair.find(id=>id!==thread.id))?.getBoundingClientRect();
      return to&&Math.hypot(event.clientX-to.left-to.width/2,event.clientY-to.top-to.height/2)<to.width*.62;
    });
    message();wake();
  }
  function stitch(pair){
    if(!pair||anim||complete()||dialog.open||!board.legal(state,pair))return;
    const ends=cloth.tails(state.mask).filter(e=>pair.includes(e.id));
    anim={...ends[0],prev:state,start:clock,duration:reduce()?90:520,slot:-1,match:true,tick:0,ends};
    data.log.push(pair);
    state=board.take(state,pair);
    record(data,state,board);persist();
    art=WoolGifts.picture(board.kind,state.knit,board.total);
    hint=-1;announce='';sound(.24,.095,2400);
    refresh();
  }
  function pull(id) {
    if(dialog.open||complete())return;
    if(anim) {
      if(id!==anim.id && queue==null) {queue=id;wake()}
      return;
    }
    const end=cloth.tails(state.mask).find(e=>e.id===id);
    if(!end)return;
    if(!board.available(state).some(e=>e.id===id)){
      bumper=id;bumpUntil=clock+370;
      sound(.13,.13,500);notice('busy');
      return;
    }
    const same=state.balls.indexOf(end.k);
    const duration=reduce()?90:Math.min(1300,470+cloth.pieces[id].n*3.5);
    anim={...end,prev:state,start:clock,duration,slot:same<0?state.balls.length:same,match:same>=0,tick:0};
    data.log.push(id);
    state=board.take(state,id);
    // Commit the accepted move and the finished gift in one write.
    record(data,state,board);persist();
    if(anim.match) art=WoolGifts.picture(board.kind,state.knit,board.total);
    hint=-1;announce='';
    sound(.24,.095,2400);
    refresh();
  }
  function settle(allowQueue=true) {
    if(!anim)return;
    const matched=anim.match;
    anim=null;
    const id=queue;queue=null;
    refresh();
    if(complete()) {
      if(!dialog.open)open('win');
      return;
    }
    if(matched) notice('match',730);
    if(focusId!==undefined) {
      const valid=board.available(state);
      buttons.get(valid[0]?.id)?.focus({preventScroll:true});
      focusId=undefined;
    }
    if(allowQueue&&id!=null) pull(id);
  }
  function back(solve) {
    if(!data.log.length||complete())return;
    thread=null;anim=null;queue=null;announce='';
    do {
      data.log.pop();state=board.play(data.log);
    } while(solve && board.plan(state)===null && data.log.length);
    hint=solve?board.plan(state):-1;
    data.helped=true;persist();
    art=WoolGifts.picture(board.kind,state.knit,board.total);
    refresh();sound(.14,.08);
  }
  $('undo').onclick=()=>back(false);
  $('hint').onclick=()=>{
    settle(false);
    if(dialog.open)return;
    if(complete()) {go(data.furthest);return}
    const id=board.plan(state);
    if(id===null) return back(true);
    hint=id;announce='';data.helped=true;persist();message();wake();
  };
  $('how').onclick=()=>open('help');
  $('project').onclick=()=>{bookPage=Math.min(5,Math.floor(data.level/5));open('album')};

  function wake(){
    if(!frame&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(step);
  }
  function step(now) {
    frame=0;
    if(document.hidden||dialog.open){last=0;return}
    const delta=last?Math.min(54,now-last):0;
    if(!anim&&!reduce() && delta>0 && delta<40){wake();return}
    clock+=delta;last=now;
    if(anim && clock-anim.start>anim.duration+(anim.match&&!reduce()?420:60))settle();
    if(announce&&clock>=until){announce='';message()}
    paint();
    if(anim||announce||!reduce()&&!complete())wake();
  }
  const shuttle=canvas(1,1);
  shuttle.style.cssText='position:fixed;pointer-events:none;display:none';
  document.body.append(shuttle);
  function transfer(x,y,k,f) {
    const from=$('surface').getBoundingClientRect(), to=$('mini').getBoundingClientRect();
    const x0=from.x+x*canvasScale, y0=from.y+y*canvasScale;
    const x1=to.x+to.width*.52, y1=to.y+to.height*.62;
    const left=Math.min(x0,x1)-20, top=Math.min(y0,y1)-90;
    const w=Math.ceil(Math.abs(x1-x0)+50), h=Math.ceil(Math.abs(y1-y0)+115);
    if(shuttle.width!==2*w || shuttle.height!==2*h){
      shuttle.width=2*w;shuttle.height=2*h;
    }
    Object.assign(shuttle.style,{display:'block',width:w+'px',height:h+'px',left:left+'px',top:top+'px'});
    const ctx=shuttle.getContext('2d');
    ctx.setTransform(2,0,0,2,-2*left,-2*top);setup(ctx);ctx.clearRect(left,top,w,h);
    const thread=new Path2D();
    for(let i=0;i<=32;i++){
      const t=clamp(1.75*f-.75+i/32*.75);
      const px=x0+(x1-x0)*t, py=y0+(y1-y0)*t-67*Math.sin(t*Math.PI);
      thread.lineTo(px,py);
    }
    cord(ctx,thread,k,3);
  }
  function paint() {
    if(!cloth)return;
    const time=reduce()?0:clock/1000;
    const a=anim,prev=a?.prev||state;
    const elapsed=a?clock-a.start:0;
    const f=a?clamp(elapsed/a.duration):0;
    const feed=clamp((f-.1)/.90);
    const wind=feed-.062*Math.sin(feed*2*Math.PI);
    const pair=a?.match?clamp((elapsed-a.duration)/(reduce()?1:390)):0;
    c.clearRect(0,0,440,460+slack);
    shuttle.style.display='none';
    if(!a && complete()){
      c.drawImage(art,39,28+slack*.15,362,281);
      return;
    }
    const origin=cloth.draw(c,a?.ends?state.mask:prev.mask,a&&!a.ends?{id:a.id,top:a.top,f:wind}:null);
    const tips=cloth.tails(a?.ends?state.mask:prev.mask);
    for(const e of tips) {
      if(e.id===a?.id)continue;
      const zip=thread?.tip&&board.pairs(state).some(p=>p.includes(thread.id)&&p.includes(e.id))||
        Array.isArray(hint)&&hint.includes(e.id);
      const dim=!zip&&state.balls.length===2&&!state.balls.includes(e.k);
      const highlight=zip||e.id===hint || e.id===queue || !dim && board.plan(state)!==null && state.balls.includes(e.k) && hint<0;
      loop(c,e,time,highlight,dim,bumper===e.id&&clock<bumpUntil&&!reduce()?Math.sin(clock*.055)*6:0);
    }
    if(thread?.tip){
      const from=tips.find(e=>e.id===thread.id),to=thread.tip;
      if(from){
        cord(c,`M${from.x} ${from.y}Q${(from.x+to.x)/2} ${to.y+22} ${to.x} ${to.y}`,from.k,6);
        ellipse(c,to.x,to.y,21,21,null,thread.pair?'#447946':'#bc955a',3);
      }
    }
    const x=a?.ends?190:a?225-107*a.slot:0,y=400+slack;
    const hp=pair>0?Math.sin(pair*Math.PI):0;
    const windUp=a&&!a.slot?wind:0;
    const reach=reduce()?0:(prev.balls.length?1:windUp)*(1-(a?.slot===0&&prev.balls.length===1?pair:0));
    cat(c,340-reach*43,389+slack-reach*9,time,origin?clamp(origin.x/350)-1:-.74,hp,1.04,reach);
    for(let i=0;i<2;i++)peg(c,118+i*107,y);
    if(a?.ends&&f<1) {
      for(const end of a.ends){
        const dx=end.x+(x-end.x)*wind,dy=end.y+(y-79-end.y)*wind;
        cord(c,`M${dx} ${dy}Q${x} ${dy} ${x} ${y-79}`,a.k,5);
        ball(c,dx,dy,17,a.k,wind*4);
      }
    }else if(a&&f<1) {
      const px=origin?.x??a.x,py=origin?.y??a.y;
      const wobble=reduce()?0:Math.sin(time*19)*15;
      const d=y-py;
      const slackEnd=1-clamp(f*5);
      const bend=12+Math.sin(wind*cloth.pieces[a.id].n*2)*4;
      const thread=`M${px} ${py}q${bend+slackEnd*16} 4 ${bend*.5} ${10+slackEnd*14}C${px+wobble-38} ${py+d*.46} ${x-50+wobble} ${y-d*.27} ${x-9} ${y-5}`;
      cord(c,thread,a.k,5);
      if(!reduce()){
        c.save();c.setLineDash([4,19]);c.lineDashOffset=-wind*620;
        line(c,thread,'#fff3bf8a',2.4);c.restore();
        ellipse(c,px,py,5,5,'#fff4c1','#dc9d4b',1);
      }
      const tick=Math.floor(feed*cloth.pieces[a.id].rows.length);
      if(tick>a.tick){sound(.07,.06,1800+tick%2*240);a.tick=tick}
    }
    for(const [i,k] of prev.balls.entries()) {
      if(i===a?.slot) continue;
      const slide=a?.match&&i===1&&a.slot===0?pair:0;
      ball(c,225-107*(i-slide),y-2,34,k,-.22+slide*2);
    }
    if(a) {
      const top=y-(a.ends?79:0);
      const r=(a.match?33+wind*10:7+Math.sqrt(wind)*27)*(1-pair*pair);
      if(pair>0){
        if(!reduce() && pair<1) transfer(x,top,a.k,pair);
        for(let i=0;i<10;i++)local(c,x,top,i*.628,()=>{
          icon(c,i%2?1:3,0,29+pair*36,8*hp,i%2?'#e7a443':colors[a.k]);
        });
        WoolGifts.show(mini,art,(state.knit.length-1+pair)/board.total,480,372,pair);
        if(a.tick!==-1){sound(.31,.19,750);a.tick=-1}
      }
      if(r>.4)ball(c,x,top-2-12*hp,r,a.k,reduce()?0:wind*6.06);
    }
  }
  function canvas(w,h) {
    const image=document.createElement('canvas');
    image.width=w;image.height=h;return image;
  }
  function action(parent,text,fn,primary=false){
    const b=document.createElement('button');b.textContent=text;b.onclick=fn;
    if(primary)b.className='primary';
    parent.append(b);return b;
  }
  function open(next) {
    if(anim) {
      settle(false);
      if(dialog.open)return;
    }
    mode=next;last=0;paint();
    populate();
    if(!dialog.open)dialog.showModal();
    $('choices').querySelector('.primary')?.focus({preventScroll:true});
  }
  function close(){dialog.close();mode='';wake()}
  $('close').onclick=close;
  dialog.addEventListener('close',()=>{if(!dialog.open){mode='';last=0;wake()}});
  function pawPrint(ctx){
    for(const [x,y,r] of [[40,51,19],[13,34,8],[30,18,9],[51,18,9],[68,34,8]])ellipse(ctx,x,y,r,r+1,'#f2b14b','#9a652a',2.5);
  }
  function populate(){
    const content=$('content'),buttons=$('choices');
    content.replaceChildren();buttons.replaceChildren();content.className=mode;
    const title=$('heading');
    const info=(text,style='')=>{
      const p=document.createElement('p');p.textContent=text;p.className=style;content.append(p);return p;
    };
    if(mode==='help'){
      title.textContent=t('how');
      const pic=canvas(720,176),ctx=pic.getContext('2d');ctx.scale(2,2);setup(ctx);
      cord(ctx,'M37 45Q91 90 128 45',0);
      ball(ctx,37,44,28,0,-.25);ball(ctx,129,44,28,0,.15);
      line(ctx,'M177 44h46m-10 -9l10 9l-10 9','#63805b',3.5);
      ctx.drawImage(WoolGifts.picture(0,'0101',4),236,0,113,88);content.append(pic);
      for(const key of ['one','two','zipRule','three'])info(t(key));
      if(!writable)info(t('storage'));
      action(buttons,t('again'),()=>go(data.level));
      action(buttons,t('ok'),close,true);
    }else if(mode==='win'){
      title.textContent=t('done');
      const img=art.cloneNode();img.getContext('2d').drawImage(art,0,0);
      content.append(img);info(giftName());
      if(!data.helped){
        const p=info(t('gold'),'gold'),paw=canvas(80,80),ctx=paw.getContext('2d');
        pawPrint(ctx);
        p.prepend(paw);
      }
      action(buttons,t('again'),()=>go(data.level));
      action(buttons,t('next'),()=>go(data.furthest),true);
    }else if(mode==='album'){
      title.textContent=t('album');
      info(t('collection',{n:data.book.filter(Boolean).length}));
      const grid=document.createElement('div');grid.className='book';content.append(grid);
      for(let j=0;j<5;j++){
        const i=bookPage*5+j,entry=data.book[i];
        const btn=action(grid,(i+1)+' · '+name('gifts',j),()=>go(i));
        const pic=canvas(240,186),ctx=pic.getContext('2d');
        const count=entry?.yarn.length||4;
        WoolGifts.show(ctx,WoolGifts.picture(j,entry?.yarn||'',count),entry?1:0,240,186);
        if(entry?.gold)local(ctx,184,0,0,()=>pawPrint(ctx),.6);
        btn.prepend(pic);btn.disabled=!entry&&i>=data.furthest;
        if(entry)label(btn,t('again')+' · '+btn.textContent+(entry.gold?' · '+t('gold'):''));
      }
      const pages=document.createElement('div');pages.className='pages';content.append(pages);
      const prev=action(pages,'←',()=>{bookPage--;populate()});prev.disabled=!bookPage;label(prev,t('prev'));
      pages.append((bookPage+1)+' / 6');
      const next=action(pages,'→',()=>{bookPage++;populate()});next.disabled=bookPage===5;label(next,t('more'));
      action(buttons,t('play'),()=>data.level===data.furthest?close():go(data.furthest),true);
    }
  }
  addEventListener('boopland:languagechange',()=>{refresh();if(mode)populate()});
  const hide=()=>{
    last=0;
    if(frame)cancelAnimationFrame(frame);frame=0;
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();else wake()});
  addEventListener('pagehide',hide);
  addEventListener('pageshow',e=>{
    if(e.persisted&&writable) {load(read());if(dialog.open)close();prepare()}
    wake();
  });
  media.addEventListener('change',()=>{last=0;paint();wake()});
  const logo=$('logo').getContext('2d');setup(logo);
  for(const [x,y] of [[63,10],[84,21]]){
    line(logo,`M${x} ${y}L31 79`,'#775438',6);
    line(logo,`M${x} ${y}L31 79`,'#ffda96',3);
    ellipse(logo,x,y,5,5,'#eab174','#896042',2);
  }
  cord(logo,'M41 69Q65 99 90 79',0,4);
  ball(logo,39,55,34,0,-.24,false);
  prepare();resize();
  new ResizeObserver(resize).observe($('stage'));
})();
