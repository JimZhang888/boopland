'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const word=(key,data)=>{
    const one=data?.n===1&&(key==='backtrack'||key==='perfect');
    return BooplandI18n.t('timber.'+key+(one?'One':''),data);
  };
  const T=Timber,base=Crossings.length,book=[...Crossings,...Crossings.pairs].map(T.level),count=book.length;
  let pairsPage=false;
  const storageKey='boopland.timber-crossing.2';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const board=$('game'),ctx=board.getContext('2d'),dialog=$('sheet');
  const valid=i=>Number.isInteger(i)&&i>=0&&i<count;
  const storage=window.BooplandFeed?.storage??window.BooplandProgress({ scores:{best:'min'}, levels:['pages'] });
  let saved=null;
  try {saved=JSON.parse(storage.getItem(storageKey));} catch {}
  let index=window.BooplandFeed?.pick(base)??(valid(saved?.index)?saved.index:0);
  const pars=book.map((l,i)=>saved?.best?.[i]?T.guide(l)(l.start).length:null);
  const best=book.map((l,i)=>{
    const n=saved?.best?.[i];
    return Number.isSafeInteger(n)&&n>=pars[i]&&n>0&&n<=160?n:null;
  });
  // Save moves, never serialized physics or coordinates. Rebuild by legal moves
  // and stop at the first mismatched, malformed or terminal action.
  function states(l,ids){
    const stack=[l.start];
    if(Array.isArray(ids))for(const id of ids.slice(0,160)){
      const next=T.move(l,stack[stack.length-1],id);
      if(!next)break;
      stack.push(next);
    }
    return stack;
  }
  const pages=book.map((l,i)=>{
    const list=saved?.pages?.[i];
    if(!Array.isArray(list))return [];
    return list.slice(0,states(l,list).length-1);
  });
  let enabled=saved?.sound!==false,audio;
  let lv,solve,state,info,history,motion,geo,stack,focus=null,hint=null,notice=null;
  let raf,then,clock=0,lastDraw=-100,dirty=true,dialogType='',scaleX=1,scaleY=1;
  let pendingSave=false;
  const save=(changed=false,setting)=>{
    pendingSave=pendingSave||changed;
    // A stale tab must not overwrite a newer run just because it was hidden.
    if(!pendingSave)return;
    try{
      storage.setItem(storageKey,JSON.stringify({index,best,pages,sound:enabled}),setting);
      pendingSave=false;
    }catch{}
  };
  window.addEventListener('storage',event=>{
    if(window.BooplandFeed || event.key!==storageKey || !event.newValue)return;
    let update;
    try{update=JSON.parse(event.newValue);}catch{return;}
    book.forEach((l,i)=>{
      const n=update?.best?.[i];
      if(Number.isInteger(n)&&n>0&&n<=160&&(!best[i]||n<best[i])){
        pars[i]??=T.guide(l)(l.start).length;
        if(n>=pars[i])best[i]=n;
      }
      const moves=update?.pages?.[i];
      if(i!==index&&Array.isArray(moves))pages[i]=moves.slice(0,states(l,moves).length-1);
    });
    if(dialog.open&&dialogType==='select')fillSheet();
  });
  function enableAudio(){
    if(!enabled)return;
    try {
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  // Short noise bursts resonating in wood. No music or external audio files.
  function knock(freq=490,gain=.19,duration=.09){
    if(!audio||audio.state!=='running'||!enabled||document.hidden||dialog.open)return;
    const n=Math.floor(audio.sampleRate*duration);
    const buffer=audio.createBuffer(1,n,audio.sampleRate);
    const d=buffer.getChannelData(0);
    for(let i=0;i<n;i++){
      const s=i/audio.sampleRate;
      d[i]=gain*Math.exp(-6*i/n)*(Math.sin(6.283*s*freq)+.48*Math.sin(11.27*s*freq)+(.8*Math.random()-.4)*Math.exp(-18*i/n));
    }
    const sound=audio.createBufferSource();sound.buffer=buffer;sound.connect(audio.destination);sound.start();
  }
  function grain(){
    const paper=document.createElement('canvas');paper.width=paper.height=202;
    const ink=paper.getContext('2d'),noise=ink.createImageData(202,202);
    for(let i=0;i<noise.data.length;i+=4){
      const v=12+Math.random()*243;
      noise.data[i]=noise.data[i+1]=noise.data[i+2]=v;noise.data[i+3]=170;
    }
    ink.putImageData(noise,0,0);
    document.documentElement.style.setProperty('--grain','url('+paper.toDataURL()+')');
  }
  function sketch(name,canvas){
    const pic=canvas||document.createElement('canvas');
    const compact=name==='carrot';
    pic.width=compact?96:152;pic.height=compact?96:112;
    const c=pic.getContext('2d'),i=Ink(c);
    c.scale(2,2);c.lineCap='round';c.lineJoin='round';
    if(compact)i.carrot(23,25,.98);
    if(name==='how'||name==='lengths')i.post(11,11,48,42,name==='how'?1:3,5);
    if(name==='center')i.group(6,3,()=>{
      i.post(0,19,23,31,1,-1);i.post(43,19,23,31,1,-1);
      i.box(-3,0,72,19,3,'#deab63','#835f41');
      i.group(0,5,()=>i.gauge(0,30,0,100,50),0,.22,.6);
    });
    if(name==='piers'){
      i.post(26,23,21,31,1,-1);
      i.timber(5,17,29,11,1,true);i.timber(35,17,29,11,2,true);
    }
    if(name==='cargo')i.group(38,52,()=>i.cart(0,0),0,.64);
    if(name==='supports')i.post(14,10,46,44,2,4,true);
    if(name==='bells')i.bell(38,30,-.25,1.58);
    if(name==='award')i.carrot(37,29,1.2);
    pic.setAttribute('aria-hidden','true');
    return pic;
  }
  function sync(){
    state=stack[stack.length-1];info=T.measure(lv,state);
    if(info.won)best[index]=Math.min(best[index]||Infinity,history.length);
    hint=notice=focus=null;
    dirty=true;save(true);
  }
  function enter(i,restart=false){
    index=i;lv=book[i];solve=T.guide(lv);
    pars[i]??=solve(lv.start).length;
    if(restart)pages[i]=[];
    history=pages[i];stack=states(lv,history);
    motion=null;sync();resize();refresh();
  }
  function measureStage(){
    const {width:w,height:h}=board.getBoundingClientRect();
    const dpr=clamp(devicePixelRatio||1,1.5,2.5);
    board.width=Math.max(1,Math.round(w*dpr));board.height=Math.max(1,Math.round(h*dpr));
    scaleX=board.width/(w||1);scaleY=board.height/(h||1);
    geo=layout(lv,w,h);dirty=true;
  }
  function resize(){
    measureStage();targets();paint();
  }
  function paint(){
    if(!geo||!geo.scale)return;
    ctx.setTransform(scaleX,0,0,scaleY,0,0);
    ctx.clearRect(0,0,board.width/scaleX,board.height/scaleY);
    drawBoard(ctx,geo,{lv,state,history,motion,clock:reduced.matches?0:clock/1000,focus,hint,reduced:reduced.matches});
    dirty=false;lastDraw=clock;
  }
  function idle(){return !motion&&!dialog.open&&!info.won&&!info.failure&&!info.stuck;}
  function redraw(){
    dirty=true;
    if(!raf&&!document.hidden&&!dialog.open)raf=requestAnimationFrame(loop);
  }
  const setFocus=id=>{focus=id;redraw();};
  function options(){
    const opts=geo.slots.filter(b=>T.has(state,b));
    if(state.cart)opts.unshift({x:3*T.dock(lv,state.cart)-40,y:-86,w:80,h:86,id:-1});
    return opts;
  }
  function targets(){
    const parent=$('hits'),children=[];
    if(!motion&&!info.won&&!info.failure&&!info.stuck){
      const {ox,oy,scale:k}=geo;
      for(const {x,y,w,h,id} of options()){
        const el=document.createElement('button'),b=lv.planks[id];
        const name=id<0?word('move'):word('wood',{r:b.row+1,p:b.i+1,n:b.length});
        el.setAttribute('aria-label',name);el.dataset.id=id;
        // Divide the blank space between neighbouring timbers on small screens.
        // One continuous hit area covers both the cart and its direction arrow.
        let left=x,right=x+w;
        if(id<0){left=3*T.dock(lv,1)-36;right=3*T.dock(lv,2)+36;}
        else if(k<.8){
          const row=lv.rows[b.row],n=row.length,span=Math.min(44/k,332/n);
          function border(j){
            if(j===0)return -16;
            if(j===n)return 316;
            const edge=1.5*(row[j-1].h+row[j].l);
            return clamp(edge,j*span-16,316-(n-j)*span);
          }
          left=border(b.i);right=border(b.i+1);
        }
        const height=Math.max(h*k,Math.min(44,(h+geo.girder-1)*k));
        Object.assign(el.style,{left:(ox+left*k)+'px',top:(oy+(y+h/2)*k-height/2)+'px',width:(right-left)*k+'px',height:height+'px'});
        el.onpointerdown=()=>setFocus(id);
        el.onpointercancel=()=>setFocus(null);
        el.onpointerenter=e=>{if(e.pointerType==='mouse')setFocus(id);};
        el.onpointerleave=()=>{if(focus===id)setFocus(null);};
        el.onfocus=()=>setFocus(id);
        el.onblur=()=>{if(focus===id)setFocus(null);};
        el.onclick=()=>act(id);
        children.push(el);
      }
    }
    parent.replaceChildren(...children);
  }
  function parScore(pairs=lv.paired){
    const start=pairs?base:0,subset=best.slice(start,pairs?count:base);
    const a=subset.filter(Boolean).length,b=subset.filter((n,i)=>n&&n===pars[i+start]).length;
    return {a,b,n:subset.length};
  }
  function nextLevel(){
    const start=lv.paired?base:0,end=lv.paired?count:base;
    if(index<end-1)return index+1;
    const subset=best.slice(start,end);
    const first=subset.findIndex(v=>!v);
    if(first>=0)return start+first;
    const extra=subset.findIndex((v,i)=>v>pars[i+start]);
    return start+Math.max(0,extra);
  }
  function call(){
    const ready=!motion;
    const tag=$('call');
    tag.className='';
    let msg;
    if(ready && info.won){
      tag.className='success';
      const summary=parScore();
      msg=summary.a===summary.n?word('finish',{a:summary.b,b:summary.n}):history.length===pars[index]?word('perfect',{n:history.length}):word('saved',{a:history.length,b:pars[index]});
    }else if((ready||motion?.replay) && (info.failure||info.stuck)){
      tag.className='error';
      msg=info.stuck?word('stuck',{n:info.room}):word(info.failure.why,{r:info.failure.row+1,a:info.load?.count,b:info.load?.limit});
    }else if(notice){
      msg=word(notice.key,{n:notice.n});
      if(notice.key==='long')tag.className='error';
    }else {
      let key='balance';
      if(index===0)key='start';
      if(index>=6)key='weight';
      if(state.cart && !history.length)key='cart';
      if(lv.gaps.length>1)key='span';
      if(lv.rated)key='load';
      if(lv.bell)key='bell';
      msg=lv.paired?word(info.closing?'lastPlank':'pairs',{n:info.room}):word(key,{n:info.load?.per});
    }
    tag.textContent=(motion?.replay?word('watch')+' · ':'')+msg;
  }
  function audioLabel(){
    const label=word(enabled?'mute':'sound');
    $('sound').setAttribute('aria-label',label);$('sound').title=label;
    $('sound').querySelector('use').setAttribute('href',enabled?'#speaker':'#off');
  }
  function refresh(){
    const win=!motion&&info.won,fail=!motion&&(info.failure||info.stuck);
    const serial=lv.paired?'Ⅱ·'+(index-base+1):index+1;
    $('levels').querySelector('span').textContent=matchMedia('(max-height:520px) and (min-aspect-ratio:11/10)').matches?serial:word('level',{n:serial});
    $('levels').setAttribute('aria-label',word(lv.paired?'pair':'select')+' · '+word('level',{n:serial}));
    $('moves').querySelector('b').textContent=history.length+' / '+pars[index];
    $('moves').title=word('steps',{a:history.length,b:pars[index]});
    $('moves').setAttribute('aria-label',$('moves').title);
    $('undo').hidden=win;
    $('undo').disabled=!history.length;
    $('undo').classList.toggle('demand',notice?.key==='backtrack');
    $('undo').classList.toggle('strong',!!fail);
    $('tip').hidden=win||!!fail;$('tip').disabled=!!motion;
    $('watch').hidden=!fail;
    $('onward').hidden=!win;
    const target=index===(lv.paired?count:base)-1?nextLevel()+1-(lv.paired?base:0):0;
    const title=target?'↻ '+word('level',{n:target}):word('next');
    if(target)$('onward').dataset.loop=String(target);
    else delete $('onward').dataset.loop;
    $('onward').querySelector('span').textContent=title;
    $('onward').setAttribute('aria-label',title);
    $('onward').title=title;
    audioLabel();call();targets();redraw();
    if(dialog.open)fillSheet();
  }
  function animate(id,replay=false){
    const from=stack[stack.length-2];
    const auto=id!==-1&&from.cart!==state.cart;
    const ms=info.failure?(auto?1990:id===-1?1270:1530):auto?1120:id===-1?403:733;
    motion={kind:'move',ms:0,duration:ms,id,from,replay};
    knock(id===-1?325:540,.14);
    refresh();
  }
  function act(id){
    if(!idle())return;
    const to=T.move(lv,state,id,info);
    enableAudio();
    if(!to){
      motion={kind:'wrong',ms:0,duration:286,id};
      notice={key:lv.paired?(info.closing?'lastPlank':'pairs'):'long',n:info.room};knock(135,.13,.14);
      refresh();return;
    }
    // Even a long play session with repeated cart shuttles has a bounded save.
    if(history.length>=158){
      const pair=history.findIndex((a,i)=>a===-1&&history[i+1]===-1);
      if(pair>=0){history.splice(pair,2);stack=states(lv,history);}
    }
    history.push(id);stack.push(to);
    sync();animate(id);
  }
  function undo(){
    if(dialog.open||!history.length||(!motion&&info.won))return;
    motion=null;
    stack.pop();history.pop();sync();knock(360);refresh();
  }
  function suggest(){
    if(!idle())return;
    let i=stack.length-1,plan=solve(state);
    while(i>0&&!plan)plan=solve(stack[--i]);
    if(i<stack.length-1){
      hint=null;notice={key:'backtrack',n:stack.length-1-i};
    }else{
      hint=plan?.[0]??null;notice={key:'mark'};
    }
    setFocus(null);refresh();
  }
  function tick(dt){
    if(!motion)return;
    const m=motion,old=m.ms;
    m.ms+=dt*(reduced.matches?5:m.replay ? .55 : 1);
    const passed=u=>old<u&&m.ms>=u;
    if(m.kind==='move'){
      if(m.id!==-1&&passed(610))knock(270,.23,.15);
      if(m.id!==-1&&m.from.cart!==state.cart&&passed(700))knock(1150,.12,.31);
      if(info.failure&&passed(m.duration-493))knock(97,.23,.29);
    }else if(m.kind==='cross'){
      if(passed(740)||passed(1207)||passed(1680))knock(470,.12,.074);
    }
    if(m.ms>=m.duration){
      if(m.kind==='move'&&info.won)motion={kind:'cross',ms:0,duration:1850};
      else motion=null;
      refresh();
    }
    dirty=true;
  }
  function loop(now){
    raf=0;
    if(document.hidden||dialog.open)return;
    const dt=then==null?0:clamp(now-then,0,64);then=now;clock+=dt;
    tick(dt);
    if(dirty||(!reduced.matches&&clock-lastDraw>=66))paint();
    if(!raf&&(motion||!reduced.matches))raf=requestAnimationFrame(loop);
    if(!raf)then=null;
  }
  function lifecycle(e){
    cancelAnimationFrame(raf);raf=0;then=null;
    if(document.hidden||e?.type==='blur'||dialog.open){
      if(audio?.state==='running')audio.suspend().catch(()=>{});
      save();
    }else{
      if(audio&&enabled)audio.resume().catch(()=>{});
      redraw();
    }
  }
  function fillSheet(){
    const map=dialogType==='select';
    $('heading').textContent=word(dialogType);
    $('guide').hidden=map;$('library').hidden=!map;
    if(map){
      $('paired').textContent=pairsPage?'‹ '+word('select')+' · '+base:'Ⅱ '+word('pair')+' · '+(count-base)+' ›';
      if(pairsPage)$('heading').textContent=word('pair');
      const start=pairsPage?base:0;
      $('map').replaceChildren(...book.slice(start,pairsPage?count:base).map((_,j)=>{
        const i=start+j;
        const b=document.createElement('button');
        b.textContent=j+1;
        let status=word('level',{n:j+1});
        if(i===index)b.setAttribute('aria-current','true');
        if(best[i]){
          b.dataset.solved='';
          if(best[i]===pars[i])b.append(sketch('carrot'));
          status+=' · '+word(best[i]===pars[i]?'pending':'cleared');
        }
        b.setAttribute('aria-label',status);
        b.onclick=()=>{
          dialog.close();
          if(index!==i||info.won)enter(i,T.measure(book[i],states(book[i],pages[i]).at(-1)).won);
        };
        return b;
      }));
      $('total').textContent=word('total',parScore(pairsPage))+(window.BooplandFeed?' · '+BooplandFeed.saveNote:'');
    }else{
      const list=['how','center','lengths'];
      if(lv.paired)list.push('pairs');
      if(state.cart)list.push('cargo');
      if(lv.gaps.length>1)list.push('piers');
      if(lv.rated)list.push('supports');
      if(lv.bell)list.push('bells');
      list.push('award');
      $('instructions').replaceChildren(...list.map(k=>{
        const row=document.createElement('li');
        row.append(sketch(k),document.createTextNode(word(k,{n:info.load?.per})));
        return row;
      }));
    }
  }
  $('paired').onclick=()=>{pairsPage=!pairsPage;fillSheet();$('library').scrollTop=0;};
  function show(type){
    pairsPage=lv.paired;
    dialogType=type;fillSheet();dialog.showModal();dialog.querySelectorAll('section').forEach(page=>page.scrollTop=0);lifecycle();
  }
  function arrow(key){
    if(!idle())return;
    const buttons=options(),current=buttons.find(b=>b.id===focus);
    const center=b=>[b.x+b.w/2,b.y+b.h/2];
    let next=buttons[0];
    if(current){
      const [x,y]=center(current);
      const [vx,vy]=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[key];
      let best=Infinity;
      for(const b of buttons){
        const [u,v]=center(b),dx=u-x,dy=v-y;
        const proj=dx*vx+dy*vy;
        if(proj<=0)continue;
        const score=proj+Math.abs(dx*vy-dy*vx)*2.6;
        if(score<best){best=score;next=b;}
      }
      if(best===Infinity)next=current;
    }
    $('hits').querySelector('[data-id="'+next.id+'"]')?.focus({preventScroll:true});
    setFocus(next.id);
  }
  dialog.onclose=()=>{lifecycle();dirty=true;};
  $('close').onclick=$('resume').onclick=()=>dialog.close();
  $('levels').onclick=()=>show('select');$('help').onclick=()=>show('help');
  $('retry').onclick=()=>enter(index,true);
  $('undo').onclick=undo;$('tip').onclick=suggest;
  $('watch').onclick=()=>animate(history.at(-1),true);
  $('onward').onclick=()=>{
    const i=nextLevel();
    enter(i,T.measure(book[i],states(book[i],pages[i]).at(-1)).won);
  };
  $('sound').onclick=()=>{
    enabled=!enabled;
    if(enabled){enableAudio();knock();}
    else if(audio)audio.suspend().catch(()=>{});
    audioLabel();save(true,'sound');
  };
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(dialog.open){if(k==='p')dialog.close();return;}
    if(e.repeat&&!e.key.startsWith('Arrow'))return;
    if(e.key.startsWith('Arrow')){e.preventDefault();arrow(e.key);return;}
    if(k==='p'||k==='?'||k==='escape'){e.preventDefault();show('help')}
    else if(k==='z')undo();
    else if(k==='r')enter(index,true);
    else if(k==='h')suggest();
    else if(k==='l')show('select');
    else if((k===' '||k==='enter')&&document.activeElement===document.body){
      e.preventDefault();
      if(!motion&&info.won)$('onward').click();
      else if(!motion&&(info.failure||info.stuck))undo();
      else if(focus!==null)act(focus);
      else arrow('ArrowDown');
    }
  });
  window.addEventListener('boopland:languagechange',refresh);
  window.addEventListener('pagehide',()=>{
    save();cancelAnimationFrame(raf);
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  });
  window.addEventListener('blur',lifecycle);
  window.addEventListener('focus',lifecycle);
  document.addEventListener('visibilitychange',lifecycle);
  reduced.addEventListener?.('change',redraw);
  window.addEventListener('pageshow',lifecycle);
  window.addEventListener('resize',()=>{resize();refresh();});
  new ResizeObserver(resize).observe($('stage'));
  grain();sketch('carrot',$('medal'));enter(index);lifecycle();
})();
