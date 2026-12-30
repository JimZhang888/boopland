(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const tr=(key,args)=>BooplandI18n.t('roll-print.'+key,args);
  const {levels,faces,roll,solve}=Press, art=PrintArt;
  const popup=$('popup');
  const scene=PrintScene.create($('scene')), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey='roll-print:album-v1';
  const medals=levels.map(L=>solve(L).length);
  document.documentElement.style.setProperty('--fibre','url('+art.grain().toDataURL()+')');
  art.badge($('logo'),2,0);

  let temporary=false;
  function read(){
    try{
      const raw=JSON.parse((window.BooplandFeed?.storage??window.BooplandStorage??localStorage).getItem(storageKey)||'{}');
      if(raw && typeof raw==='object')return raw;
    }catch{temporary=true}
    return {};
  }
  const saveData=read();
  const safeIndex=i=>Number.isInteger(i)&&!!levels[i];
  let index=window.BooplandFeed?.pick(levels.length)??(safeIndex(saveData.index)?saveData.index:0);
  const best=medals.map((min,i)=>{
    const n=saveData.best?.[i];return Number.isSafeInteger(n)&&n>=min?n:0;
  });
  // Store input sequences only. Replay through the normal rules to rebuild the
  // exact faces, prints and undo stack, discarding invalid save data safely.
  const validRun=s=>typeof s==='string' && s.length<=12000 && /^[0123]*$/.test(s);
  const runs=levels.map((_,i)=>validRun(saveData.runs?.[i])?saveData.runs[i]:'');
  let L,state,marks,history,muted=saveData.muted===true,hover=-1,hint=-1,ghost=false,dead=false;
  let feedback='',tone='',dialogName='',animation=null,request=0,queued=-1,winTimer=0,fxClock=0;
  let drag=null,ctx,noise,locked=false,pending=[];
  const won=()=>state.done===L.full;
  // Save each action immediately. A second tab may be playing a different
  // board, so only replace our own run and keep the better score on each.
  function sync(){
    const data=read();
    best.forEach((b,i)=>{
      const old=data.best?.[i];
      if(Number.isSafeInteger(old)&&old>=medals[i]&&(!b||old<b))best[i]=old;
      if(i!==index&&validRun(data.runs?.[i]))runs[i]=data.runs[i];
    });
  }
  function persist(){
    try{
      sync();
      (window.BooplandFeed?.storage??window.BooplandStorage??localStorage).setItem(storageKey,JSON.stringify({index,best,runs,muted}));
      temporary=false;
    }catch{temporary=true}
  }

  // A short filtered paper scrape and a soft wood impact, triggered by play.
  function startSound(){
    if(muted||document.hidden)return;
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.28),ctx.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{}
  }
  function sound(type){
    if(!ctx||muted||document.hidden||!noise)return;
    try{
      const time=ctx.currentTime;
      const brush=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      brush.buffer=noise;
      filter.type='bandpass';
      filter.frequency.value=type==='roll'?600:type==='wet'?1360:940;
      filter.Q.value=.64;
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(type==='roll'?.09:.19,time+.012);
      const duration=type==='roll'?.16:.075;
      gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
      brush.connect(filter).connect(gain).connect(ctx.destination);
      brush.start();brush.stop(time+duration);
      if(type!=='roll'){
        const o=ctx.createOscillator(),envelope=ctx.createGain();
        o.type='sine';
        o.frequency.setValueAtTime(type==='miss'?125:type==='ok'?580:254,time);
        o.frequency.exponentialRampToValueAtTime(type==='wet'?462:84,time+.095);
        envelope.gain.setValueAtTime(.12,time);
        envelope.gain.exponentialRampToValueAtTime(.0001,time+.105);
        o.connect(envelope).connect(ctx.destination);o.start();o.stop(time+.11);
      }
    }catch{}
  }
  function node(tag,cls,text){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text)el.textContent=text;
    return el;
  }
  function symbol(id,cls){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
    use.setAttribute('href','#'+id);svg.append(use);
    if(cls)svg.classList.add(cls);
    return svg;
  }
  function label(el,text){el.setAttribute('aria-label',text);el.title=text}
  function faceLabel(id,k){return tr(k?'blue':'red')+' · '+tr('f'+id)}
  function stampStrip(el){
    el.replaceChildren();
    for(const t of L.goals){
      const ok=!!(state.done&t.flag);
      const badge=node('div','seal'+(t.ink?' blue':'')+(ok?' ok':''));
      const img=node('canvas');
      art.badge(img,t.face,t.ink);badge.append(img);
      if(ok)badge.append(symbol('good'));
      badge.setAttribute('role','img');label(badge,faceLabel(t.face,t.ink)+(ok?' · '+tr('matched'):''));
      el.append(badge);
    }
  }
  function tipKey(){
    if(index===0&&!history.length)return 'first';
    if(index===0&&runs[index]==='1')return 'second';
    if(index<2)return 'tutorial';
    if(index===2||index===4)return 'turn';
    if(index>=6&&index<=8)return 'ink';
    if(index>=9&&index<=11)return 'wash';
    if(index>=12&&index<=15)return 'spin';
    if(index>=16&&index<=19)return 'bridge';
    return 'basics';
  }
  function message(){
    const key=won()?'result':dead?'dead':ghost?'draft':hint>=0?'guide':feedback||tipKey();
    $('tip').textContent=tr(key,{dir:hint<0?'':tr('d'+hint)});
    $('advice').dataset.kind=won()?'ok':dead?'warn':ghost?'':hint>=0?'hint':tone;
  }
  function refresh(){
    const f=faces[state.r];
    $('steps').textContent=history.length;
    $('level').textContent=(index+1)+' / '+levels.length;
    label($('levels'),tr('levels')+' · '+$('level').textContent);
    $('par').textContent=medals[index];
    $('count').textContent=L.goals.filter(t=>t.flag&state.done).length+' / '+L.goals.length;
    stampStrip($('targets'));
    $('undo').disabled=!history.length;
    $('undo').classList.toggle('rescue',dead);
    $('peek').setAttribute('aria-pressed',String(ghost));
    label($('sound'),tr(muted?'unmute':'mute'));
    $('sound').replaceChildren(symbol(muted?'quiet':'audio'));
    $('hint').setAttribute('aria-pressed',String(hint>=0));
    $('hint').querySelector('span').textContent=tr(won()?'scores':'hint');
    $('hint').querySelector('svg use').setAttribute('href',won()?'#good':'#lamp');
    $('under').classList.toggle('blue',!!state.ink);
    art.badge($('under').querySelector('canvas'),f[5],state.ink);
    label($('under'),tr('bottom')+' · '+faceLabel(f[5],state.ink));
    const previews=[0,1,2,3].flatMap(d=>{
      const next=roll(L,state,d);
      return next?[tr('d'+d)+' · '+faceLabel(faces[next.r][5],next.ink)]:[];
    });
    $('scene').setAttribute('aria-label',[tr('board'),...previews].join(' · '));
    message();
  }
  function paint(){
    if(drag?.drawing){
      const draft=drag.draft, last=draft.at(-1), proof=marks.slice();
      for(let i=1;i<draft.length;i++)stamp(draft[i-1],draft[i],proof);
      $('tip').textContent='+'+(draft.length-1)+' · '+faceLabel(faces[last.r][5],last.ink)+
        ' · '+tr('goals')+' '+L.goals.filter(t=>last.done&t.flag).length+' / '+L.goals.length;
      $('advice').dataset.kind=last.done!==state.done?'ok':'hint';
      scene.paint(L,last,proof,null,performance.now(),-1,-1,true,draft);
      return;
    }
    if(ghost)message();
    scene.paint(L,state,marks,animation,performance.now(),hover,hint,ghost);
  }
  function fit(){scene.fit(L);paint()}
  function clearMotion(keep=false){
    if(!keep){pending=[];drag=null;}
    cancelAnimationFrame(request);request=0;
    clearTimeout(winTimer);winTimer=0;
    animation=null;queued=-1;locked=false;
  }
  function tick(){
    if(!animation)return;
    const now=performance.now(),elapsed=now-animation.time;
    if(elapsed>=animation.land && !animation.hit){
      animation.hit=true;
      if(animation.from && state.done!==animation.from.done){
        const j=L.goals.indexOf(L.tiles[state.id]);
        $('targets').children[j]?.classList.add('fresh');
      }
      sound(animation.audio);
    }
    if(elapsed>=animation.unlock){
      locked=false;
      if(queued>=0&&!popup.open&&!won()){
        const d=queued;queued=-1;
        move(d);return;
      }
      if(pending.length&&!popup.open&&!won()){move(pending.shift(),true);return;}
    }
    if(elapsed>=animation.end)animation=null;
    paint();
    if(animation)request=requestAnimationFrame(tick);
  }
  function motion(fx){
    clearMotion(true);
    if(reduced.matches){sound(fx.audio);paint();return}
    locked=!fx.bump;
    animation={...fx,time:performance.now()};
    if(fx.from)sound('roll');
    tick();
  }
  function clearFeedback(){
    hover=hint=-1;ghost=false;feedback=tone='';
  }
  function stamp(before,next,page){
    const t=L.tiles[next.id];
    if((!t.flag && (t.type==='.'||t.type==='@')) || next.done!==before.done){
      page[t.id]={face:faces[next.r][5],ink:next.ink,angle:PrintScene.printAngle(next.r)};
    }
  }
  function commit(d,next){
    const before=state, lastMark=marks[next.id];
    history.push({before,lastMark});
    stamp(before,next,marks);
    state=next;
    runs[index]+=d;
  }
  function checkTrap(){dead=!!(L.bridges.length && (state.lost||L.tiles[state.id].bridge) && !solve(L,state))}
  function load(i,reset=false){
    clearMotion();clearFeedback();
    if(i!==index)sync();
    index=i;L=levels[i];history=[];marks=[];state=L.start;
    const play=reset?'':runs[i];
    runs[i]='';
    for(const d of play){
      const next=roll(L,state,+d);
      if(!next||won())break;
      commit(+d,next);
    }
    checkTrap();refresh();fit();persist();
    if(won())open('result');
  }
  function move(d,planned=false){
    if(popup.open||won())return;
    if(!planned)pending=[];
    drag=null;
    if(locked){queued=d;return}
    startSound();clearFeedback();
    const next=roll(L,state,d);
    if(!next){
      feedback='edge';tone='warn';refresh();
      motion({bump:true,dir:d,land:0,unlock:0,end:220,audio:'miss'});return;
    }
    const from=state,t=L.tiles[next.id],lastMark=marks[next.id];
    commit(d,next);
    if(next.done!==from.done){feedback=index===0&&runs[index]==='1'?'second':'success';tone='ok'}
    else if(t.flag && !(next.done&t.flag)){feedback=t.ink!==next.ink?'color':'wrong';tone='warn'}
    else feedback=({b:'ink',w:'wash',r:'spin',x:'bridge'})[t.type]||'';
    checkTrap();
    if(won())best[index]=Math.min(best[index]||Infinity,history.length);
    persist();refresh();
    const land=223,unlock=land+(t.type==='r'?225:35);
    const audio=tone==='warn'||dead?'miss':tone==='ok'?'ok':/[bw]/.test(t.type)?'wet':'hit';
    motion({from,lastMark,dir:d,land,unlock,end:land+426,audio});
    if(won())winTimer=setTimeout(()=>{if(won()&&!popup.open)open('result')},reduced.matches?40:675);
  }
  function undo(){
    if(!history.length)return;
    clearMotion();clearFeedback();
    const item=history.pop();
    marks[state.id]=item.lastMark;state=item.before;
    runs[index]=runs[index].slice(0,-1);
    checkTrap();persist();refresh();paint();sound('roll');
  }
  function suggest(){
    if(won()){open('result');return}
    const hide=hint!==-1;
    clearMotion();clearFeedback();
    if(!hide){
      const route=solve(L,state);
      if(!route)dead=true;
      else hint=route[0];
    }
    refresh();paint();
  }
  function action(parent,key,run,primary){
    const b=node('button',primary?'primary':'',tr(key));
    b.onclick=()=>{close();run()};
    parent.append(b);return b;
  }
  function close(){
    dialogName='';
    if(popup.open)popup.close();
  }
  function fillDialog(){
    const box=$('content');box.replaceChildren();popup.dataset.page=dialogName;
    const all=best.every(Boolean);
    $('heading').textContent=tr(dialogName==='result'&&all?'complete':dialogName);
    if(dialogName==='help'){
      for(const key of ['how','keys','draft'])box.append(node('p','',tr(key)));
      for(const [tile,key] of [['b','ink'],['w','wash'],['r','spin'],['x','bridge']]){
        const row=node('div','rule'),img=node('canvas');
        img.width=img.height=112;
        const g=img.getContext('2d');g.translate(56,56);g.scale(1.23,1.23);g.lineCap=g.lineJoin='round';
        art.special(g,tile);
        row.append(img,node('span','',tr(key)));box.append(row);
      }
      box.append(node('p','',tr('basics')),node('p','notes',tr('rules')));
    }else if(dialogName==='levels'){
      const bands=[0,6,12,16,24];
      for(let k=0;k<4;k++){
        const group=node('div','shelf');
        box.append(node('div','rowname',tr('album'+k)),group);
        for(let j=bands[k];j<bands[k+1];j++){
          const b=node('button','choose'+(j===index?' current':'')+(best[j]?' completed':''),String(j+1));
          b.dataset.index=j;
          if(best[j])b.append(best[j]===medals[j]?symbol('medal'):symbol('good','tick'));
          else if(runs[j])b.append(symbol('dots'));
          label(b,tr('levels')+' · '+(j+1)+(best[j]?' · '+tr('best')+' '+best[j]:''));
          b.onclick=()=>{close();load(j)};
          group.append(b);
        }
      }
      box.append(node('div','notes',tr('matched')+' '+best.filter(Boolean).length+' / '+levels.length+'　·　'+tr('gold')+' '+best.filter((b,j)=>b===medals[j]).length));
    }else{
      const marks=node('div','marks');stampStrip(marks);box.append(marks);
      const scores=node('div','scores');
      for(const [key,n] of [['moves',history.length],['best',best[index]],['gold',medals[index]]]){
        const cell=node('div',key==='gold'?'gold':'',tr(key));cell.append(node('strong','',String(n)));scores.append(cell);
      }
      box.append(scores);
      if(history.length===medals[index]){
        const award=node('div','award',tr('perfect'));award.prepend(symbol('medal'));box.append(award);
      }else box.append(node('p','notes',tr('basics')));
      const row=node('div','resultbuttons');
      action(row,'retry',()=>load(index,true));
      if(index===levels.length-1)action(row,'levels',()=>open('levels'),true);
      else action(row,'next',()=>load(index+1),true);
      box.append(row);
    }
    if(temporary||window.BooplandFeed)box.append(node('div','notes',window.BooplandFeed?.saveNote??tr('session')));
  }
  function open(name){
    clearMotion();drag=null;dialogName=name;paint();
    if(name==='levels')sync();
    fillDialog();popup.showModal();popup.scrollTop=0;
    if(name==='result')popup.querySelector('.primary').focus({preventScroll:true});
  }
  $('dismiss').onclick=close;
  popup.addEventListener('cancel',()=>{dialogName=''});
  popup.addEventListener('click',e=>{
    if(e.target!==popup)return;
    const b=popup.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
  });
  $('sound').onclick=()=>{
    muted=!muted;
    if(!muted){startSound();sound('hit')}
    else ctx?.suspend().catch(()=>{});
    persist();refresh();
  };
  $('help').onclick=()=>open('help');
  $('levels').onclick=()=>open('levels');
  $('undo').onclick=undo;
  $('restart').onclick=()=>load(index,true);
  $('hint').onclick=suggest;
  $('peek').onclick=()=>{clearMotion();ghost=!ghost;hint=-1;refresh();paint()};
  // Some touch browsers suppress the first synthesized click after a flick.
  // Handle a stationary tap once, preserving native scrolling in long dialogs.
  let touchButton=null;
  for(const root of [$('shell'),popup]){
    root.addEventListener('touchstart',e=>{
      const b=e.target.closest('button');
      const t=e.changedTouches[0];
      touchButton=b&&!b.disabled&&e.touches.length===1?{b,id:t.identifier,x:t.clientX,y:t.clientY}:null;
    },{passive:true});
    root.addEventListener('touchcancel',()=>{touchButton=null},{passive:true});
    root.addEventListener('touchend',e=>{
      const tap=touchButton;touchButton=null;
      if(!tap||e.touches.length||!e.cancelable)return;
      const t=e.changedTouches[0];
      if(t.identifier!==tap.id||Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>14)return;
      if(!tap.b.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
      e.preventDefault();
      tap.b.click();
    },{passive:false});
  }
  const canvas=$('scene');
  function tapAt(e){
    const b=canvas.getBoundingClientRect();
    return scene.hit(e.clientX-b.left,e.clientY-b.top,L.tiles[state.id]);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||won())return;
    startSound();
    canvas.setPointerCapture(e.pointerId);
    const box=canvas.getBoundingClientRect();
    const plan=ghost&&scene.overCube(e.clientX-box.left,e.clientY-box.top,L.tiles[state.id]);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,draft:plan?[state]:null};
    if(plan&&tapAt(e)===-1){drag.px=e.clientX-box.left;drag.py=e.clientY-box.top;}
  });
  function sketch(e){
    if(!drag?.draft||drag.id!==e.pointerId)return;
    if(!drag.drawing&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return;
    const box=canvas.getBoundingClientRect(), draft=drag.draft;
    const x=e.clientX-box.left,y=e.clientY-box.top;
    const dx=x-(drag.px??x),dy=y-(drag.py??y);
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/8));
    drag.px=x;drag.py=y;
    let changed=false;
    for(let j=1;j<=n;j++){
      const dir=scene.hit(x-dx*(1-j/n),y-dy*(1-j/n),L.tiles[draft.at(-1).id]);
      if(dir>=0 && Press.trace(L,draft,dir))changed=true;
    }
    if(changed){drag.drawing=true;paint();}
  }
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    sketch(e);
    const {draft,drawing}=drag;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
    if(drawing){
      const b=canvas.getBoundingClientRect();
      if(draft.length<=1||scene.hit(e.clientX-b.left,e.clientY-b.top,L.tiles[draft.at(-1).id])!==-1){
        paint();return;
      }
      pending=draft.slice(1).map((step,k)=>L.tiles[draft[k].id].adj.indexOf(L.tiles[step.id]));
      // A non-reduced move locks until the landing animation. The same loop
      // drains immediately when motion is reduced. Every move remains undoable.
      while(pending.length&&!locked&&!won())move(pending.shift(),true);
      return;
    }
    const d=Math.hypot(dx,dy)>=18?scene.direction(dx,dy):draft?-1:tapAt(e);
    if(d>=0)move(d);
    else if(d===-1)$('peek').click();
  });
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
    if(drag?.id===e.pointerId){drag=null;paint();}
  });
  function point(d){
    if(d===hover)return;
    hover=d;paint();
  }
  canvas.addEventListener('pointermove',e=>{
    if(drag?.draft){sketch(e);return;}
    if(e.pointerType!=='mouse'||drag||won()||locked)return;
    const d=tapAt(e);point(d>=0&&roll(L,state,d)?d:-1);
  });
  canvas.addEventListener('pointerleave',()=>point(-1));
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||popup.open)return;
    const key=e.key.toLowerCase(),d=({arrowup:0,w:0,arrowright:1,d:1,arrowdown:2,s:2,arrowleft:3,a:3})[key];
    if(typeof d==='number'){
      e.preventDefault();
      if(!e.repeat||!locked)move(d);
    }else if(!e.repeat){
      if(key==='z')undo();
      if(key==='h')suggest();
      if(key==='r')load(index,true);
    }
  });
  window.addEventListener('boopland:languagechange',()=>{
    refresh();if(popup.open)fillDialog();fit();
  });
  window.addEventListener('resize',fit);
  new ResizeObserver(fit).observe(canvas);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      fxClock=performance.now();drag=null;queued=-1;pending=[];
      ctx?.suspend().catch(()=>{});cancelAnimationFrame(request);
    }else if(animation){
      animation.time+=performance.now()-fxClock;tick();
    }
  });
  window.addEventListener('pagehide',()=>{drag=null;queued=-1;pending=[]});
  window.addEventListener('pageshow',e=>{if(e.persisted){sync();fit()}});
  load(index);
})();
