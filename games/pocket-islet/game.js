(() => {
  'use strict';
  const G=Islet, Art=IsletArt, free=G.free, levels=G.levels;
  const $=id=>document.getElementById(id);
  const t=(key,vars)=>BooplandI18n.t('pocket-islet.'+key,vars);
  const icons={
    spade:'M17 2l5 5-3 3-3-1-6 6m7-13-3 3 1 3M7 10l7 7-4 4-8 1 1-8z',
    back:'M20 12H4m7-7-7 7 7 7',
    flag:'M5 21V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0',
    down:'m5 9 7 7 7-7',
    album:'M5 5h14q2 0 2 2v12H3V7q0-2 2-2ZM4 17l5-6 4 5 3-3 4 5M16 8a1.2 1.2 0 1 0 .1 0M7 2h10',
    book:'M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15M5.5 9l3 1m-3 3 3 1m7-4 3-1m-3 5 3-1',
    sound:'M3 9h4l6-5v16l-6-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
    silent:'M3 9h4l6-5v16l-6-5H3ZM17 10l5 5m0-5-5 5',
    left:'M7 4 2 9l5 4M3 9q18-4 19 5-1 6-14 5',
    right:'M17 4l5 5-5 4m4-4Q3 5 2 14q1 6 14 5',
    layers:'M12 2 2 8l10 5 10-5ZM3 13l9 5 9-5M3 17l9 5 9-5',
    expand:'M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5',
    retry:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
    undo:'M8 4 2 10l6 6m-5-6h11q7 0 7 6v3',
    close:'M5 5l14 14M19 5 5 19',
    download:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
    check:'M4 12l5 5L20 5'
  };
  const svg=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>';
  document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));
  function label(el,k) {el.setAttribute('aria-label',t(k)); el.title=t(k)}
  const scene=$('scene'), ctx=scene.getContext('2d');
  const key='boopland:pocket-islet:v1';
  let memory, storage, temporary=false;
  const blank=()=>({last:0,sound:true,best:{},runs:{},album:[]});
  function validRun(n,run) {
    if (!Number.isInteger(n)||n<0||n>free||!Number.isInteger(run?.seed)||
      run.seed<1||run.seed>999999||!Array.isArray(run.moves)||run.moves.length>20000)return false;
    try {return !!G.replay(n,run.moves,run.seed)} catch {return false}
  }
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    levels:['runs'],
    merge(next, other, before) {
      for (let i=0; i<=free; i++) {
        const b = other.best?.[i];
        if (Number.isInteger(b?.score) && [1,2,3].includes(b.stars) &&
            b.score > (next.best[i]?.score ?? -1)) next.best[i] = b;
      }
      // Reapply only local additions and removals, preserving edits from other tabs.
      const key = v => JSON.stringify(v);
      const saved = Array.isArray(other.album) ? other.album.filter(a => validRun(a?.n,a) && Number.isFinite(a.angle)) : [];
      const original = new Set((Array.isArray(before.album) ? before.album : []).map(key));
      const current = new Set(next.album.map(key));
      const added = next.album.filter(v => !original.has(key(v)));
      const kept = saved.filter(v => original.has(key(v)) ? current.has(key(v)) : !current.has(key(v)));
      next.album = added.concat(kept).slice(0, 12);
    }
  });
  function load(){
    memory=blank();
    let data;
    try {storage=tabSave;data=JSON.parse(storage.getItem(key))}catch {temporary=true}
    if(!data||typeof data!=='object')return;
    for(let i=0;i<=free;i++){
      if(validRun(i,data.runs?.[i]))memory.runs[i]=data.runs[i];
      const b=data.best?.[i];
      if(b&&Number.isInteger(b.score)&&Number.isInteger(b.stars)&&b.stars>=1&&b.stars<=3)memory.best[i]=b;
    }
    if(Array.isArray(data.album))memory.album=data.album.slice(0,12).filter(a=>validRun(a?.n,a)&&Number.isFinite(a.angle));
    if(memory.runs[data.last]&&Number.isInteger(data.last))memory.last=data.last;
    memory.sound=data.sound!==false;
  }
  let toastTimer;
  function hideToast(){
    clearTimeout(toastTimer);$('toast').hidden=true;
  }
  function toast(txt){
    $('toast').textContent=txt;$('toast').hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2150);
  }
  function save(setting){
    try {storage.setItem(key,JSON.stringify(memory),setting);temporary=false;}
    catch {if(!temporary)toast(t('temp'));temporary=true}
  }
  load();
  let n=window.BooplandFeed?.pick(free)??memory.last;
  let board,res,hand,choice,pick,preview,done=false,flat=false,inspect=null;
  let dialog=null,beforeDialog=null,postTimer;
  let yaw=.32,spin=null,drag=null,frame=null;
  let w=0,h=0,ratio=1,clock=0,grow=null,floatUntil=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const run=()=>memory.runs[n];
  const turn=()=>run().moves.length;
  const number=i=>String(i+1).padStart(2,'0');
  const name=i=>i===free?t('free'):number(i)+' · '+t('l'+i);
  const goalOf=i=>levels[i]?.[2]||{};
  const recipe=k=>G.recipes.find(x=>x[0]===k);
  const formula=k=>{
    const [,a,b]=recipe(k);
    return t(G.types[a])+(k==='falls'?' ↕ ':' + ')+t(G.types[b]);
  };
  const signed=x=>(x>0?'+':'')+x;
  const stars=k=>'★'.repeat(k)+'☆'.repeat(3-k);
  const snapshot=()=>({n,seed:run().seed,moves:run().moves.map(m=>[...m]),angle:yaw});
  const same=(a,b)=>a.n===b.n&&a.seed===b.seed&&JSON.stringify(a.moves)===JSON.stringify(b.moves);
  const visited=()=>inspect?.stored || memory.album.some(x=>same(x,snapshot()));
  const thumbSources=G.types.map((_,i)=>{
    const a=document.createElement('canvas');a.width=230;a.height=254;
    Art.single(a,i);return a;
  });
  const mini=thumbSources.map(c=>c.toDataURL());
  const iconFor=i=>'<img alt="'+t(G.types[i])+'" src="'+mini[i]+'">';
  // Short filtered noise taps only. No audio context before a gesture.
  let audio;
  function tap(kind=0) {
    if(!memory.sound || document.hidden)return;
    try {
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const len=kind?.21:.07,now=audio.currentTime,b=audio.createBuffer(1,Math.floor(audio.sampleRate*len),audio.sampleRate);
      const samples=b.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*(1-i/samples.length)**4;
      const f=audio.createBiquadFilter(),s=audio.createBufferSource(),gain=audio.createGain();
      f.type='bandpass';f.frequency.value=[1900,540,1060][kind];f.Q.value=3;
      gain.gain.value=kind?.38:.19;s.buffer=b;s.connect(f).connect(gain).connect(audio.destination);s.start(now);
    }catch {}
  }
  function choose(i) {
    if(done)return;
    choice=i;
    if(pick)select(pick,preview?.to);
    else refresh();
    tap();
  }
  function cancelPreview(){
    pick=preview=null;refresh();
  }
  function updateBoard() {
    board=G.replay(n,run().moves,run().seed);
    res=G.assess(board);
    done=n!==free&&turn()>=levels[n][0];
    hand=done?[]:G.hand(n,turn(),run().seed);
    if(n!==free || choice==null)choice=0;
    pick=preview=null;
    const won=G.stars(n,res);
    if(done && won && res.score>(memory.best[n]?.score??-1))memory.best[n]={stars:won,score:res.score};
    save();refresh();
  }
  function enter(i,seed) {
    clearTimeout(postTimer);close();hideToast();
    n=memory.last=i;
    if(seed || !run())memory.runs[i]={seed:seed??G.seedOf(i),moves:[]};
    inspect=null;flat=false;spin=drag=grow=null;choice=0;yaw=.32;floatUntil=0;
    updateBoard();
    if(done)show('finish');
  }
  function select(id,to=null){
    if(inspect || done || dialog)return;
    const moves=choice===-1?[]:G.slides(board,id);
    if(moves.length&&board.map.get(id).h<board.limit)moves.unshift(null);
    if(!moves.includes(to))to=moves[0]??null;
    const next=G.place(board,id,choice===-1?-1:hand[choice],to);
    if(!next && choice===-1){
      cancelPreview();toast(board.map.has(id)?t('solid'):t('dig'));return;
    }
    if(!next){cancelPreview();toast(t('limit',{n:board.limit}));return}
    const after=G.assess(next);
    pick=id;preview={next,after,to,moves,...G.diff(res,after)};
    grow=null;floatUntil=0;
    refresh();
  }
  function build(){
    if(done)return show('finish');
    if(!pick || !preview || dialog || inspect)return;
    const id=pick,delta=preview.delta,combo=preview.added.length;
    const move=[pick,choice===-1?-1:hand[choice]];
    if(preview.to)move.push(preview.to);
    run().moves.push(move);
    grow=choice===-1?null:{id,start:clock}; floatUntil=clock+.82;
    updateBoard();tap(combo?2:1);
    showScore(id,delta);
    if(done)postTimer=setTimeout(()=>{if(done&&!inspect&&!dialog)show('finish')},reduced.matches?30:770);
  }
  function undo(){
    if(!turn()||inspect)return;
    close();clearTimeout(postTimer);
    run().moves.pop();grow=null;floatUntil=0;
    updateBoard();tap();
  }
  function goalMarkup(k,target,state) {
    const v=state.counts[k]||0;
    return '<span class="'+(v>=target?'met':'')+'"><span>'+t(k)+'</span><small>'+formula(k)+'</small><b>'+(v>=target?'✓ ':'')+v+' / '+target+'</b></span>';
  }
  function summary(list,sign) {
    const names={};
    list.forEach(e=>names[e.name]=(names[e.name]||0)+1);
    return Object.keys(names).map(k=>sign+t(k)+(names[k]>1?' ×'+names[k]:'')).join(' · ');
  }
  function feedback(){
    const buildBtn=$('build'),box=$('feedback');
    buildBtn.disabled=!preview&&!done;
    buildBtn.textContent=t(done?'finish':choice===-1?'spade':preview?.to?'shift':board.map.has(pick)?'stack':'build');
    const slide=$('slide');
    slide.hidden=!(preview?.moves.length>1);
    slide.textContent=preview?.to?'↻ '+(preview.moves.indexOf(preview.to)+1)+'/'+preview.moves.length:'↻ '+t('shift');
    slide.setAttribute('aria-pressed',String(!!preview?.to));
    slide.title=t('shiftHelp');
    slide.setAttribute('aria-label',t('shiftHelp'));
    if(done){
      box.innerHTML='<b>'+t(n===free||G.stars(n,res)?'win':'fail')+'</b>';
    }else if(preview){
      const {added,lost,delta,next}=preview;
      const ch=next.map.get(pick)?.h||0;
      box.innerHTML='<b class="'+(delta<0?'loss':'')+'">'+(choice===-1?t('spade'):t('height',{n:ch}))+' · '+signed(delta)+'</b>'+
        '<small>'+(added.length?summary(added,'+'):'')+
        (lost.length?'<span class="loss">'+(added.length?' · ':'')+summary(lost,'−')+'</span>':'')+
        (!lost.length&&!added.length?t('twice'):'')+'</small>';
    }else if(choice===-1)box.textContent=t('dig');
    else if(n===0&&!turn()&&!choice)box.textContent=t('first');
    else if(G.stars(n,res))box.textContent=t('ready');
    else {
      const missing=Object.keys(goalOf(n)).find(k=>(res.counts[k]||0)<goalOf(n)[k]);
      const info=missing==='falls'?t('diff')+' · '+formula(missing):missing?t(missing)+'  =  '+formula(missing):'';
      box.innerHTML=(info?'<b>'+info+'</b>':'')+'<span>'+t('place')+'</span>';
    }
  }

  function refresh(){
    const shell=$('shell');
    shell.classList.toggle('free',n===free);
    shell.classList.toggle('many',Object.keys(goalOf(n)).length>1);
    shell.classList.toggle('inspect',!!inspect);
    $('frame').hidden=!inspect;
    $('savePhoto').textContent=t(inspect?.stored?'remove':visited()?'saved':'save');
    $('savePhoto').disabled=!!inspect&&!inspect.stored&&visited();
    $('album').disabled=!!inspect;
    $('view').querySelector('span').textContent=flat?'3D':t('flat');
    $('view').setAttribute('aria-pressed',String(flat));
    $('level').querySelector('span').textContent=name(n);
    const left=n===free?'∞':levels[n][0]-turn();
    if(n===free){
      $('moves').innerHTML='<button id="spade" aria-pressed="'+(choice===-1)+'">'+svg('spade')+t('spade')+'</button>';
      $('spade').onclick=()=>{cancelPreview();choose(choice===-1?0:-1)};
    }else $('moves').innerHTML=t('steps')+' <b>'+left+'</b>';
    const target=levels[n]?.[1];
    $('score').innerHTML='<span>'+t('score')+'</span><span class="points"><strong class="'+(res.score>=target?'met':'')+'">'+res.score+'</strong>'+
      (target?' / <b>'+target+'</b>':'')+'</span>'+
      (target?'<div class="meter"><em style="width:'+Math.min(100,res.score/target*100)+'%"></em></div>':'');
    const goalHTML=Object.entries(goalOf(n)).map(([k,v])=>goalMarkup(k,v,res)).join('');
    $('goals').innerHTML=goalHTML;
    $('goals').hidden=!goalHTML;
    $('choose').textContent=done?t('finish'):t(n===free?'pick':'choose');
    const cards=$('cards');
    if(cards.dataset.list!==hand.join('-')){
      cards.dataset.list=hand.join('-');
      cards.replaceChildren(...hand.map((v,i)=>{
        const b=document.createElement('button'),a=document.createElement('canvas');
        b.className='card';b.dataset.tile=v;b.type='button';
        a.width=230;a.height=254;b.append(a,document.createElement('span'));
        a.getContext('2d').drawImage(thumbSources[v],0,0);b.onclick=()=>choose(i);
        return b;
      }));
    }
    [...cards.children].forEach((b,i)=>{
      b.lastChild.textContent=t(G.types[hand[i]]);
      b.setAttribute('aria-pressed',String(choice===i));
    });
    $('undo').disabled=!turn();
    $('sound').innerHTML=svg(memory.sound?'sound':'silent');
    document.querySelectorAll('[data-label]').forEach(el=>label(el,el.dataset.label));
    label($('sound'),memory.sound?'mute':'unmute');
    if(flat) { $('view').title='3D';$('view').setAttribute('aria-label','3D') }
    $('tip').hidden=!!(turn() || inspect || preview || flat || n!==0);
    feedback();resize();
  }
  const hints=()=>{
    if(n!==0 || turn() || choice || preview || inspect)return [];
    return G.dirs.map((_,d)=>G.around(board.map.get('0,1'),d)).filter(id=>!board.map.has(id));
  };
  function showScore(id,delta) {
    const c=frame?.hits.find(x=>x.id===id);
    if(!c)return;
    const x=$('float');
    x.textContent=signed(delta);
    let best,penalty=Infinity;
    const distance=Math.max(38,frame.cam.s*113);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      const px=c.center[0]+distance*Math.sin(a), py=c.center[1]+distance*Math.cos(a);
      if(px<25||px>w-25||py<18||py>h-18)continue;
      let cost=j*.002;
      for(const other of frame.hits){
        const d=Math.hypot(px-other.center[0],py-other.center[1]+(other.h?frame.cam.s*29:0));
        cost+=(other.h?2:.45)*Math.max(0,1-d/(distance*1.13));
      }
      if(cost<penalty){penalty=cost;best=[px,py]}
    }
    x.style.left=(best?.[0]??c.center[0])+'px';
    x.style.top=(best?.[1]??c.center[1])+'px';x.hidden=false;
  }
  function resize(){
    const b=scene.getBoundingClientRect();
    w=b.width; h=b.height;
    ratio=Math.min(2.3,Math.max(1,devicePixelRatio||1));
    if(scene.width!==Math.round(w*ratio)||scene.height!==Math.round(h*ratio)){
      scene.width=Math.round(w*ratio);scene.height=Math.round(h*ratio);
    }
    renderNow();
  }
  function renderNow(){
    if(!board || !w || !h)return;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    const selected=inspect?.board??preview?.next??board;
    const progressing=grow && !reduced.matches && clock<grow.start+.44;
    const linked=preview?.added.flatMap(e=>[e.a,e.b])||[];
    if(preview?.to)linked.push(preview.to);
    frame=Art.draw(ctx,w,h,selected,{flat,time:reduced.matches?.5:clock,
      angle:yaw,tilt:h>w*.86?.66:.57,clean:inspect||done,frame:preview?board:null,
      pick,linked,hint:hints(),grow:progressing?grow.id:null,
      progress:progressing?(clock-grow.start)/.44:1});
    if(preview?.to){
      const center=id=>frame.hits.find(x=>x.id===id)?.center;
      const a=center(pick),b=center(preview.to);
      if(a&&b){
        const len=Math.hypot(a[0]-b[0],a[1]-b[1]);
        ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
        ctx.beginPath();ctx.moveTo(len*.18,0);ctx.lineTo(len*.76,0);ctx.lineTo(len*.61,-len*.12);
        ctx.moveTo(len*.76,0);ctx.lineTo(len*.61,len*.12);
        ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#fffae5';ctx.lineWidth=7;ctx.stroke();
        ctx.strokeStyle='#a34b25';ctx.lineWidth=3;ctx.stroke();ctx.restore();
      }
    }
    if(preview)showScore(pick,preview.delta);
    else if(floatUntil<=clock || inspect)$('float').hidden=true;
  }
  let raf,last=0;
  function loop(ms){
    raf=null;
    if(document.hidden||dialog)return;
    const anim=!!spin||!!drag||clock<floatUntil;
    if(!last || ms-last>=(anim?15:41)){
      const dt=last?Math.min(.08,(ms-last)/1000):.02;
      last=ms;clock+=dt;
      if(spin){
        const f=Math.min(1,(clock-spin.start)/.35);
        yaw=spin.from+(spin.to-spin.from)*(1-(1-f)**3);
        if(f===1)spin=null;
      }
      if(anim || !reduced.matches || !$('float').hidden)renderNow();
    }
    if(!reduced.matches||anim)raf=requestAnimationFrame(loop);
  }
  function wake(){
    if(!raf&&!document.hidden&&!dialog){last=0;raf=requestAnimationFrame(loop)}
  }
  function rotate(s){
    lastTap=null;
    const to=(spin?.to??yaw)+s*Math.PI/3;
    if(reduced.matches){yaw=to;renderNow()}
    else spin={from:yaw,to,start:clock};
    wake();tap();
  }
  function toggleFlat(){
    lastTap=null;flat=!flat;spin=null;refresh();tap();
  }
  function hit(x,y){
    if(!frame || done || inspect)return;
    // A second tap at the original location still confirms a raised tile.
    const {hits,cam}=frame,near=hits.find(c=>c.id===pick);
    if(near && (Art.inside(x,y,near.pts) || (drag?.original===pick && Math.hypot(x-drag.oldX,y-drag.oldY)<Math.max(13,cam.s*30))))return build();
    let found=[...hits].reverse().find(c=>Art.inside(x,y,c.pts)||c.cap?.length&&Art.inside(x,y,c.cap));
    if(!found) {
      const distance=c=>Math.hypot(c.center[0]-x,(c.center[1]-y)*1.3);
      const nearest=[...hits].sort((a,b)=>distance(a)-distance(b))[0];
      if(nearest && distance(nearest)<cam.s*98)found=nearest;
    }
    if(found){
      if(found.id===pick)return build();
      select(found.id);
      if(pick===found.id){lastTap={x,y,id:pick};tap()}
    }else cancelPreview();
  }
  let lastTap=null;
  scene.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||drag||dialog)return;
    scene.setPointerCapture(e.pointerId);spin=null;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:yaw,moved:false,original:lastTap?.id,oldX:lastTap?.x,oldY:lastTap?.y};
  };
  scene.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>7)drag.moved=true;
    if(drag.moved){
      yaw=drag.start-dx*5/Math.max(w,300);
      lastTap=null;renderNow();
    }
  };
  scene.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const r=scene.getBoundingClientRect();
    if(!drag.moved)hit(e.clientX-r.left,e.clientY-r.top);
    drag=null;wake();
  };
  scene.onlostpointercapture=scene.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
  function imageOf(canvas,b,angle,background=false){
    const g=canvas.getContext('2d');
    if(background){g.fillStyle='#fcf2df';g.fillRect(0,0,canvas.width,canvas.height)}
    Art.draw(g,canvas.width,canvas.height,b,{angle,time:clock,clean:true});
  }
  function close(){
    if(!dialog)return;
    $('overlay').hidden=true;$('shell').inert=false;
    $('pages').replaceChildren();dialog=null;
    beforeDialog?.focus({preventScroll:true});beforeDialog=null;
    wake();
  }
  function openPhoto(record=null){
    clearTimeout(postTimer);close();
    const old={yaw,flat};
    inspect={stored:record,old,board:record?G.replay(record.n,record.moves,record.seed):board};
    if(record)yaw=record.angle;
    spin=pick=preview=null;flat=false;
    refresh();
  }
  function exitPhoto(){
    const {old,stored}=inspect;
    flat=old.flat;
    if(stored)yaw=old.yaw;
    inspect=null;refresh();
    if(stored)show('album');
  }
  function collect(){
    if(visited())return;
    if(memory.album.length>=12)return toast(t('full'));
    memory.album.unshift(snapshot());save();tap(2);
    toast(temporary?t('temp'):t('saved'));
    refresh();
    if(dialog)show(dialog.kind);
  }
  function download(){
    const a=document.createElement('a'),c=document.createElement('canvas');
    c.width=1800;c.height=1350;
    imageOf(c,inspect.board,yaw,true);
    a.download='pocket-islet-'+(inspect.stored?.seed||run().seed)+'.png';
    a.href=c.toDataURL();a.click();
  }

  const btn=(id,k,primary=false)=>'<button class="btn '+(primary?'primary':'')+'" id="'+id+'">'+t(k)+'</button>';
  function show(kind){
    if(dialog&&dialog.kind!==kind)hideToast();
    clearTimeout(postTimer);
    drag=null;
    const pages=$('pages');
    if(!dialog)beforeDialog=document.activeElement;
    dialog={kind};$('overlay').hidden=false;$('shell').inert=true;
    $('heading').textContent=t(kind);
    const note=window.BooplandFeed?.saveNote || (temporary?t('temp'):'');
    const visible=inspect?.board??board;
    const stats=inspect?G.assess(visible):res;
    const rank=G.stars(n,res);
    const win=rank>0||n===free;
    const seed=t('seed')+'  '+run().seed;
    if(kind==='levels'){
      $('heading').textContent=t('levels');
      const best=Object.values(memory.best);
      const list=levels.map((_,i)=>{
        const b=memory.best[i],r=memory.runs[i],st=b?.stars??0;
        return '<button data-stage="'+i+'" aria-current="'+(i===n)+'"><b>'+name(i)+'</b>'+
          (b?'<small class="stars">'+stars(st)+' · '+b.score+'</small>':'<small>'+(r&&r.moves.length?r.moves.length+' / '+levels[i][0]:'☆ ☆ ☆')+'</small>')+'</button>';
      }).join('');
      pages.innerHTML='<div class="row"><b>★ '+best.reduce((s,b)=>s+b.stars,0)+' / 36</b><small>'+seed+'</small></div>'+
        '<div class="row">'+btn('free','free',true)+(n!==free?btn('shuffle','shuffle'):'')+'</div>'+
        '<div class="levelList">'+list+'</div><small>'+t('help3')+'</small>';
      $('free').onclick=()=>enter(free);
      if($('shuffle'))$('shuffle').onclick=()=>show('shuffle');
      pages.querySelectorAll('[data-stage]').forEach(el=>el.onclick=()=>enter(+el.dataset.stage));
    }else if(kind==='guide'){
      const goals=goalOf(visible.n);
      const want=Object.keys(goals);
      const all=[...G.recipes].sort((a,b)=>Number(want.includes(b[0]))-Number(want.includes(a[0])));
      const items=all.map(([k,x,y,value])=>{
        const q=goals[k];
        return '<div class="recipe '+(q?'target':'')+'"><div><b>'+t(k)+'</b><br><small>'+formula(k)+(k==='falls'?'<br>'+t('diff'):'')+'</small></div><span>'+iconFor(x)+(k==='falls'?'↕':'+')+iconFor(y)+'</span>'+
          '<b>+'+value+'<br><small>× '+(stats.counts[k]||0)+(q?' / '+q:'')+'</small></b></div>';
      }).join('');
      const threshold=levels[visible.n];
      pages.innerHTML='<p>'+t('help1')+'</p><p class="note">'+t('help2',{n:visible.limit})+'</p><p>'+t('shiftHelp')+'</p><p>'+t('help3')+'</p>'+
        (threshold?'<b class="stars">'+[0,1,2].map(i=>'★'.repeat(i+1)+' '+G.ratings(visible.n)[i]).join('　')+'</b>':'')+
        '<div>'+items+'</div>';
    }else if(kind==='album'){
      const records=memory.album;
      pages.innerHTML='<div class="row">'+btn('add',visited()?'saved':'save',true)+btn('look','photo')+'</div>'+
        '<div class="row"><small>'+t('inspect')+'</small><b>'+records.length+' / 12</b></div>'+
        '<div class="albumList">'+records.map((r,i)=>'<button data-record="'+i+'"><canvas width="360" height="215"></canvas><b>'+name(r.n)+'</b><small></small></button>').join('')+'</div>';
      $('add').disabled=visited();$('add').onclick=collect;$('look').onclick=()=>openPhoto();
      pages.querySelectorAll('[data-record]').forEach(el=>{
        const r=records[+el.dataset.record];
        const b=G.replay(r.n,r.moves,r.seed);
        imageOf(el.querySelector('canvas'),b,r.angle);
        el.querySelector('small').textContent=t('score')+' '+G.assess(b).score;
        el.onclick=()=>openPhoto(r);
      });
    }else if(kind==='finish'){
      $('heading').textContent=t(win?'win':'fail');
      const result=Object.entries(goalOf(n)).map(([k,target])=>{
        const v=res.counts[k]||0;
        return '<span class="'+(v>=target?'met':'loss')+'">'+t(k)+' '+v+' / '+target+'</span>';
      }).join('');
      pages.innerHTML='<canvas class="result" width="780" height="350"></canvas>'+
        (n!==free?'<div class="rating">'+stars(rank)+'</div>':'')+
        '<div class="row"><b>'+name(n)+'</b><b class="'+(res.score>=levels[n]?.[1]||n===free?'met':'loss')+'">'+t('score')+' '+res.score+(n!==free?' / '+levels[n][1]:'')+'</b></div>'+
        (result?'<div class="row">'+result+'</div>':'')+
        (win?'':'<p class="note">'+t('fix')+'</p>')+
        '<div class="row">'+btn('keep',visited()?'saved':'save')+
        (win?btn('next',n<free-1?'next':'levels',true):btn('again','undo',true))+'</div>'+
        '<div class="row">'+btn('restart','retry')+btn('review',win?'photo':'guide')+'</div>'+
        '<small>'+seed+(memory.best[n]?'　·　'+t('best')+' '+memory.best[n].score:'')+'</small>';
      imageOf(pages.querySelector('.result'),board,yaw);
      $('keep').disabled=visited();$('keep').onclick=collect;
      if(win)$('next').onclick=()=>n<free-1?enter(n+1):show('levels');
      else $('again').onclick=undo;
      $('restart').onclick=()=>enter(n,run().seed);
      $('review').onclick=()=>win?openPhoto():show('guide');
    }else {
      pages.innerHTML='<p>'+t(kind==='remove'?'remove':'confirm')+'</p><div class="row">'+btn('no','cancel')+btn('yes','yes',true)+'</div>';
      $('no').onclick=close;
      $('yes').onclick=()=>{
        if(kind==='remove'){
          memory.album.splice(memory.album.indexOf(inspect.stored),1);
          save();close();exitPhoto();
        } else enter(n,kind==='shuffle'?1+(run().seed+1+Math.floor(Math.random()*999996))%999999:run().seed);
      };
    }
    if(note) {
      const p=document.createElement('small');p.textContent=note;pages.append(p);
    }
    pages.scrollTop=0;$('close').focus({preventScroll:true});
  }
  $('overlay').onclick=e=>{if(e.target===$('overlay'))close()};
  $('close').onclick=close;
  $('level').onclick=()=>show('levels');
  $('guide').onclick=$('goals').onclick=()=>show('guide');
  $('album').onclick=()=>show('album');
  $('sound').onclick=()=>{memory.sound=!memory.sound;save('sound');refresh();tap()};
  $('photo').onclick=()=>openPhoto();
  $('exitPhoto').onclick=exitPhoto;
  $('export').onclick=download;
  $('savePhoto').onclick=()=>inspect.stored?show('remove'):collect();
  $('view').onclick=toggleFlat;
  $('left').onclick=()=>rotate(-1);
  $('right').onclick=()=>rotate(1);
  $('undo').onclick=undo;
  $('retry').onclick=()=>show('retry');
  $('slide').onclick=()=>{
    const list=preview?.moves;
    if(!list?.length)return;
    select(pick,list[(list.indexOf(preview.to)+1)%list.length]);tap();
  };
  $('build').onclick=()=>{build();wake()};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(dialog){
      if(e.key==='Escape')close();
      if(e.key==='Tab'){
        const list=$('sheet').querySelectorAll('button:enabled'),first=list[0],last=list[list.length-1];
        if((document.activeElement===first&&e.shiftKey)||(document.activeElement===last&&!e.shiftKey)){
          e.preventDefault();(e.shiftKey?last:first).focus();
        }
      }
      return;
    }
    if(e.key==='Escape')return inspect?exitPhoto():cancelPreview();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')return rotate(e.key==='ArrowLeft'?-1:1);
    if(e.key.toLowerCase()==='t')return toggleFlat();
    if(inspect)return;
    if(e.key.toLowerCase()==='z')return undo();
    if(e.key==='Enter'&&document.activeElement===scene&&pick){build();wake()}
    if(/^[1-6]$/.test(e.key)&&Number(e.key)<=hand.length)choose(+e.key-1);
  });
  window.addEventListener('boopland:languagechange',()=>{
    $('toast').hidden=true;refresh();if(dialog)show(dialog.kind);
  });
  function sleep(){
    if(raf)cancelAnimationFrame(raf);
    raf=null;drag=null;
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake());
  // All changes are persisted as actions occur. Never overwrite a newer tab
  // with an old copy of the board on pagehide.
  window.addEventListener('pagehide',sleep);
  window.addEventListener('pageshow',()=>{resize();wake()});
  reduced.addEventListener('change',()=>{renderNow();wake()});
  new ResizeObserver(resize).observe($('canvasBox'));
  enter(n);
  wake();
  if(temporary||window.BooplandFeed)toast(window.BooplandFeed?.saveNote||t('temp'));
})();
