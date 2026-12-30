(function () {
  'use strict';
  const G=GemMath, O=GemOrders, P=GemPaint;
  const {add,mul,sub,unit,norm,dot,product,rotate,onScreen,transform,clamp,mean,blade}=G;
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('gem-cut.'+key,values);
  const num=i=>String(i+1).padStart(2,'0');
  const name=i=>i===O.total?t('free'):num(i)+' · '+t('name'+i);
  const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
  const label=(node,str)=>{node.title=str;node.setAttribute('aria-label',str)};
  const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  const key='boopland:gem-cut:v1';
  const canvas=$('stone'),range=$('depth'),modal=$('modal'),body=$('body');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    levels:['drafts'],
    merge(next,other,before){
      for(let i=0;i<O.total;i++){
        const work=other.works?.[i];
        if(!valid(work,i,true))continue;
        const own=next.works[i];
        if(!own||JSON.stringify(own)===JSON.stringify(before.works?.[i]))next.works[i]=work;
        else own.best=Math.max(own.best,work.best);
      }
      // New free cuts are prepended. Only this page's new prefix is ours.
      if(Array.isArray(other.free)){
        const added=Math.max(0,next.free.length-(before.free?.length||0));
        const album=other.free.filter(w=>valid(w,O.total,true));
        if(album.length>=next.free.length-added)next.free=next.free.slice(0,added).concat(album);
      }
    }
  });
  let storage,temporary=false;
  let book={index:0,drafts:{},works:{},free:[],sound:true};
  try {
    storage=window.BooplandFeed?.storage??localProgress;
    const item=JSON.parse(storage.getItem(key));
    if(item){
      if(Number.isInteger(item.index) && item.index>=0 && item.index<=O.total)book.index=item.index;
      book.sound=item.sound!==false;
      for (let i=0;i<=O.total;i++){
        if(valid(item.drafts?.[i],i))book.drafts[i]=item.drafts[i];
        if(i<O.total && valid(item.works?.[i],i,true))book.works[i]=item.works[i];
      }
      if(Array.isArray(item.free))book.free=item.free.filter(item=>valid(item,O.total,true));
    }
  } catch{temporary=true}
  const feed=window.BooplandFeed?.pick(O.total);
  if(feed!=null)book.index=feed;
  function valid(item,index,finished=false) {
    if(!item || !Array.isArray(item.cuts) || item.cuts.length>40 || !Number.isInteger(item.variant) || item.variant<0 || item.variant>5)return false;
    const mat=m=>Array.isArray(m)&&m.length===3&&m.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&Math.abs(norm(v)-1)<.0001)
      &&dot(G.cross(m[0],m[1]),m[2])>.999999;
    if(!mat(item.pose)||!Number.isFinite(item.depth)||!item.cuts.every(s=>s&&mat(s.pose)&&Number.isFinite(s.depth)))return false;
    if(finished && (![0,1,2].includes(item.setting)||!Number.isInteger(item.best)||item.best<1||item.best>3))return false;
    const {state}=restore(index,item);
    return state.count===item.cuts.length && (!finished||state.ready);
  }
  function persist(setting) {
    try{storage.setItem(key,JSON.stringify(book),setting);temporary=false}catch{temporary=true}
  }
  function restore(i,item) {
    const level=O.make(i,item?.variant);
    const stack=[G.start(level)];
    for(const {pose,depth} of item?.cuts||[]) {
      const next=G.slice(level,stack.at(-1),onScreen(pose,blade),depth);
      if(!next)break;
      stack.push(next);
    }
    return {level,stack,state:stack.at(-1)};
  }
  let level,state,stack,pose,depth,cuts,target,preview,hits,drag,spin=0;
  let copies=1,plan=[];
  let inspect=false,inspected=0,burst=null,turn=null,frame=0,changed=false,assisted=false;
  let panel='',work,setting=0,displayPose,pendingVariant;
  const snapshot=()=>({cuts,pose,depth,variant:level.variant});
  function save() {book.drafts[level.index]=snapshot();persist()}
  function load(i,reset=false,variant=0) {
    close(); cancelMotion();
    const item=!reset && book.drafts[i];
    ({level,stack,state}=restore(i,item||{variant}));
    cuts=item?.cuts?.slice()||[];
    pose=item?.pose||level.pose;depth=clamp(item?.depth??level.depth,-.44,1);
    book.index=i;
    target=0;changed=cuts.length>0 || Math.abs(depth-level.depth)>.0001 || pose.some((row,j)=>norm(sub(row,level.pose[j]))>.0001);
    spin=0;copies=1;
    save(); refresh();
  }
  function cancelMotion(){
    drag=null;turn=null;burst=null;inspect=false;inspected=0;assisted=false;
  }
  function gain(ratio){return Math.min(3,1+Math.floor((ratio.percent-level.min)/3))}
  function actionReady() {return state.ready && (!level.free || cuts.length>=level.limit)}
  function active() {return !state.failure&&!actionReady()}
  function project() {
    if(state.matches[target]!==0)target=state.matches.indexOf(0);
    plan=active()?G.radial(level,state,pose,depth,copies):[];
    preview=plan.at(-1)?.state||null;
    if(plan.length>1){
      const caps=preview.faces.filter(f=>f.id>=100+state.count);
      preview={...preview,cap:caps[0],caps};
    }
    if(!preview){inspect=false;inspected=0}
  }
  function message() {
    if(state.failure)return ['failed'+state.failure,'bad'];
    if(actionReady())return [level.free?'polish':'ready','good'];
    if(copies>1){
      if(!preview)return ['ringMiss','bad'];
      if(preview.failure)return [preview.failure,'bad'];
      return ['ringRule',preview.ready?'good':''];
    }
    if(!preview)return [depth<0?'empty':state.count&&!changed&&!level.free?(target>=0?'target':'move'):'miss',changed?'bad':''];
    if(inspect && !preview.failure)return ['section',''];
    if(level.free)return [state.ready?'freeGo':'freeTip',''];
    const aimed=level.targets[target] && dot(level.targets[target].n,onScreen(pose,blade))>.998;
    const guide=target>=0 && !aimed && !changed;
    const removed=state.cracks.length-preview.cracks.length;
    if(!changed && !cuts.length) {
      if(level.index===0)return ['start',''];
      if(level.index===2)return ['behind',''];
      if(guide)return ['target','aim'];
      if(state.cracks.length>level.limit)return ['pair',''];
    }
    if(preview.failure && preview.failure!=='limit')return [preview.failure,'bad'];
    if(preview.failure==='limit' && (removed||preview.fitted>state.fitted))return ['limit','bad'];
    if(preview.fitted>state.fitted)return ['match','good'];
    if(aimed && preview.matches[target]!==1)return ['aim','aim'];
    if(removed>0)return ['good','good',{n:removed}];
    if(assisted)return ['more',''];

    if(target>=0)return ['target','aim'];
    if(state.cracks.length>level.limit-state.count)return ['pair',''];
    return ['move',''];
  }
  function refresh() {
    project();
    const {free,index}=level;
    const blocked=!active();
    text($('name'),name(index));label($('choose'),t('orders')+' · '+name(index));
    text($('mode').lastElementChild,t(free?'orders':'free'));
    $('mode').firstElementChild.firstElementChild.setAttribute('href',free?'#i-list':'#i-gem');
    const canRepeat=!blocked&&level.limit-state.count>=2&&(free||index>=3);
    $('dragText').hidden=canRepeat;
    $('ring').hidden=!canRepeat;
    $('ring').setAttribute('aria-pressed',String(copies>1));
    text($('ring').lastElementChild,'×'+copies);
    label($('ring'),t('radial')+' ×'+copies+' · '+t('ringRule'));
    const next=preview||state;
    function metric(id,from,to,fine,danger,suffix='') {
      const b=$(id).querySelector('strong');
      const str=from===to?String(from)+suffix:from+'<em>→</em>'+to+suffix;
      if(b.innerHTML!==str)b.innerHTML=str;
      b.className=danger?'bad':fine?'good':'';
    }
    $('flaws').hidden=free;$('stars').hidden=!level.stars.length;
    metric('flaws',state.cracks.length,next.cracks.length,!next.cracks.length,false);
    metric('stars',state.stars.length,next.stars.length,next.stars.length===level.stars.length,next.stars.length<level.stars.length);
    metric('volume',state.percent,next.percent,next.percent>=level.min,next.percent<level.min,'%');
    text($('volume').querySelector('small'),free?'':'≥ '+level.min+'%');
    $('target').hidden=!level.targets.length;
    $('target').disabled=target<0||!!state.failure;
    metric('target',state.fitted,next.fitted,next.fitted===level.targets.length,next.matches.includes(-1),'/'+level.targets.length);
    text($('counter').querySelector('strong'),state.count+' / '+level.limit);
    const [id,style,params]=message();
    text($('feedback'),t(id,params));$('feedback').className=style;
    $('goal').hidden=target<0||blocked;
    if(target>=0)$('goal').style.left='calc(12px + (100% - 24px) * '+((1-level.targets[target].d)/1.44)+')';
    range.value=Math.round((1-depth)*100);
    range.disabled=blocked;
    $('minus').disabled=blocked||depth>=1;
    $('plus').disabled=blocked||depth<=-.44;
    const rated=state.ready&&!free;
    $('depthRow').style.visibility=blocked&&!rated?'hidden':'';
    $('depthRow').classList.toggle('finished',rated);
    if(rated){
      const rank=gain(state);
      $('depthRow').dataset.score='★'.repeat(rank)+'☆'.repeat(3-rank);
      $('depthRow').dataset.rank=rank<3?t('nextRank',{n:level.min+rank*3-state.percent}):'';
    }
    $('undo').disabled=!cuts.length;
    $('cut').hidden=blocked;
    $('cut').disabled=!preview;
    $('cut').classList.toggle('danger',!!preview?.failure);
    $('finish').hidden=!state.ready;
    $('undo').classList.toggle('primary',!!state.failure);
    $('undo').classList.toggle('danger',!!state.failure);
    for(const id of ['undo','restart'])$(id).setAttribute('aria-label',t(id));
    $('preview').disabled=!preview;
    $('preview').setAttribute('aria-pressed',inspect);
    text($('preview').lastElementChild,t(inspect?'return':'preview'));
    $('hint').disabled=blocked&&!free;
    $('hint').firstElementChild.firstElementChild.setAttribute('href',free?'#i-gem':'#i-hint');
    text($('hint').lastElementChild,t(free?'chooseGem':'hint'));
    $('finish').parentNode.parentNode.classList.toggle('free',free);
    label($('sound'),t(book.sound?'off':'on'));
    $('sound').querySelector('use').setAttribute('href',book.sound?'#i-sound':'#i-mute');
    draw();
  }
  function draw() {
    hits=P.render(canvas,{level,state,pose,depth,preview,inspect:inspected,burst,spin,target,polish:actionReady()});
  }

  // Motion is event driven. Idle, hidden and dialog states need no render loop.
  function animate() {if(!frame&&!document.hidden&&!modal.open)frame=requestAnimationFrame(tick)}
  function tick(now){
    frame=0;
    if(document.hidden||modal.open)return;
    let update=false;
    if(turn){
      const p=reduce.matches?1:clamp((now-turn.time)/355,0,1);
      pose=product(rotate(turn.axis,turn.angle*(1-(1-p)**3)),turn.start);
      if(p===1){turn=null;save()}
      update=true;
    }
    if(burst){
      burst.t=(now-burst.time)/475;
      if(burst.t>=1)burst=null;
    }
    const dest=inspect?1:0;
    if(inspected!==dest){
      inspected=reduce.matches?dest:clamp(inspected+(dest ? .128:-.128),0,1);
    }
    if(update)refresh();else draw();
    if(turn||burst||inspected!==(inspect?1:0))animate();
  }
  function align(n) {
    inspect=false;inspected=0;burst=null;drag=null;
    const move=G.toward(unit(transform(pose,n)),blade);
    turn={...move,start:pose,time:performance.now()};
    changed=true;assisted=true;
    if(move.angle<.001)turn.time-=400;
    animate();sfx('move');
  }
  function alignTarget() {
    if(target>=0 && active())align(level.targets[target].n);
  }
  function hint() {
    if(level.free){show('stones');return}
    if(!active())return;
    if(target>=0){alignTarget();return}
    const first=unit(state.cracks[0].center);
    const group=state.cracks.filter(cr=>dot(unit(cr.center),first)>.6);
    align(unit(mean(group.map(cr=>unit(cr.center)))));
  }
  function setDepth(d,fromSlider=false) {
    if(!active())return;
    const tar=level.targets[target];
    if(fromSlider && tar && Math.abs(tar.d-d)<.014)d=tar.d;
    depth=Math.round(clamp(d,-.44,1)*100)/100;
    burst=null;changed=true;
    refresh();
  }
  function cut() {
    if(turn){
      pose=product(rotate(turn.axis,turn.angle),turn.start);
      turn=null;refresh();
    }
    if(!preview||!active())return;
    const removed=G.trim(state.cracks,mul(onScreen(pose,blade),-1),-depth);
    const piece=G.clip(state.faces,mul(onScreen(pose,blade),-1),-depth,-1).faces;
    for(const part of plan){
      cuts.push({pose:part.pose,depth:part.depth});
      stack.push(part.state);
    }
    state=stack.at(-1);copies=1;
    const oldDepth=depth;
    cancelMotion();
    if(!reduce.matches)burst={time:performance.now(),t:0,piece,removed,depth:oldDepth};
    if(!state.failure && !actionReady())depth=level.free?Math.max(-.44,depth-.08):level.depth;
    changed=false;save();refresh();
    sfx(state.failure?'error':'cut');
    if(burst)animate();
  }
  function undo() {
    if(!cuts.length)return;
    cancelMotion();
    copies=1;({pose,depth}=cuts.pop());stack.pop();state=stack.at(-1);target=0;
    changed=true;save();refresh();sfx('move');
  }
  function spinView(axis,a) {
    turn=null;burst=null;inspect=false;inspected=0;
    pose=product(rotate(axis,a),pose);changed=true;assisted=false;
  }
  function point(e) {
    const b=canvas.getBoundingClientRect();
    return [(e.clientX-b.left-hits.cx)/hits.scale,(e.clientY-b.top-hits.cy)/hits.scale,0];
  }
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  // Suppress native fling tracking so an immediate tap after a spin reaches the controls.
  canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  canvas.addEventListener('pointerdown',e=>{
    if(!hits||!e.isPrimary||e.button!==0)return;

    const p=point(e), band=Math.max(.069,10/hits.scale);
    const guide=hits.guide, offset=dot(p,blade)-depth;
    const onLine=guide && Math.abs(offset)<band && dot(sub(p,guide[0]),[.6,.8,0])>-.13 && dot(sub(p,guide[1]),[.6,.8,0])<.56;
    drag={id:e.pointerId,p,last:p,mode:onLine?'depth':p[1]>.95?'roll':'turn',depth,moved:false,wasPreview:inspect};
    turn=null;canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const p=point(e);
    if(!drag.moved && dist(p,drag.p)*hits.scale<4)return;
    drag.moved=true;
    const [dx,dy]=sub(p,drag.last);
    drag.last=p;
    if(drag.mode==='depth')setDepth(drag.depth+dot(sub(p,drag.p),blade),true);
    else{
      if(drag.mode==='roll'){spin-=dx;spinView([0,0,1],-dx)}
      else if(dx||dy)spinView([-dy,dx,0],Math.hypot(dx,dy)*1.62);
      refresh();
    }
  });
  function release(e) {
    if(!drag||e.pointerId!==drag.id)return;
    const p=drag.p,tap=e.type==='pointerup'&&!drag.moved;
    const wasPreview=drag.wasPreview;
    drag=null;
    if(tap && wasPreview){inspect=false;refresh();animate()}
    else if(tap && active()){
      const nearest=hits.cracks.map((q,i)=>({i,d:dist(p,q)})).sort((a,b)=>a.d-b.d)[0];
      if(nearest && nearest.d<Math.max(.19,23/hits.scale))align(unit(state.cracks[nearest.i].center));
      else if(hits.marks.some(q=>dist(q,p)<.13))alignTarget();
    }
    save();
  }
  for (const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,release);
  range.oninput=()=>setDepth(1-range.value/100,range.matches(':active'));
  range.onchange=save;
  const adjust=diff=>{setDepth(depth+diff);save()};
  $('minus').onclick=()=>adjust(.01);
  $('plus').onclick=()=>adjust(-.01);
  $('hint').onclick=hint;
  $('target').onclick=alignTarget;
  $('preview').onclick=()=>{
    if(!preview)return;
    burst=null;inspect=!inspect;refresh();animate();sfx('move');
  };
  $('ring').onclick=()=>{
    const sizes=[1,2,3,4,6,8].filter(n=>state.count+n<=level.limit);
    copies=sizes[(sizes.indexOf(copies)+1)%sizes.length];
    burst=null;changed=true;refresh();sfx('move');
  };
  $('cut').onclick=cut;
  $('undo').onclick=undo;
  $('restart').onclick=()=>{
    pendingVariant=level.variant;
    if(cuts.length)show('restart');
    else load(level.index,true,level.variant);
  };
  $('choose').onclick=()=>show('orders');
  $('mode').onclick=()=>level.free?show('orders'):load(O.total);
  $('album').onclick=()=>show('album');
  $('help').onclick=()=>show('help');
  $('close').onclick=()=>close();
  $('sound').onclick=()=>{book.sound=!book.sound;persist('sound');refresh();sfx('move')};
  $('finish').onclick=()=>{
    if(!state.ready)return;
    setting=level.free?0:book.works[level.index]?.setting??0;
    displayPose=pose;work={level,state};sfx('finish');show('set');
  };
  document.addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.metaKey||e.ctrlKey)return;
    const input=e.target===range;
    if(input && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
    if(e.code==='Space' && e.target.closest('button,a') && e.target.matches(':focus-visible'))return;
    const a=(e.shiftKey ? .023:.115);
    const axes={ArrowLeft:[0,-1,0],ArrowRight:[0,1,0],ArrowUp:[1,0,0],ArrowDown:[-1,0,0],KeyA:[0,0,-1],KeyD:[0,0,1]};
    if(axes[e.code]){
      canvas.focus({preventScroll:true});spinView(axes[e.code],a);refresh();save();
    } else if(['Minus','NumpadSubtract'].includes(e.code))adjust(.01);
    else if(['Equal','NumpadAdd'].includes(e.code))adjust(-.01);
    else if(e.code==='Space'){if(!e.repeat)cut()}
    else if(e.code==='KeyZ'){if(!e.repeat)undo()}
    else return;
    e.preventDefault();
  });

  // The box keeps each order's latest setting and best rating separately.
  const note=()=>window.BooplandFeed?.saveNote||(temporary?t('temporary'):'');
  function append(parent,tag,cls,str) {
    const el=document.createElement(tag);
    el.className=cls||'';
    if(str)el.textContent=str;
    parent.append(el);return el;
  }
  function button(parent,title,cb,cls) {
    const el=append(parent,'button',cls,title);
    el.onclick=cb;return el;
  }
  function close() {
    panel='';modal.close();animate();
  }
  function show(kind) {
    panel=kind;drag=null;
    const actions=()=>append(body,'div','dialog-actions');
    const noteLine=s=>s&&append(body,'p','note',s);
    body.replaceChildren();
    if(!modal.open)modal.showModal();
    const heading={stones:'chooseGem',view:'album'}[kind]||kind;
    text($('heading'),t(heading));
    if(kind==='orders'){
      noteLine(t('done',{n:Object.keys(book.works).length,all:O.total}));
      const grid=append(body,'div','grid');
      for(let i=0;i<O.total;i++){
        const item=book.works[i];
        const btn=button(grid,num(i),()=>load(i),level.index===i?'selected':'');
        const draft=book.drafts[i];
        append(btn,'small','',item?'★'.repeat(item.best)+'☆'.repeat(3-item.best):draft?.cuts.length?'◐':'·');
        label(btn,name(i));
      }
      button(actions(),t('free'),()=>load(O.total),'primary');
      noteLine(note());
    }else if(kind==='stones'){
      const grid=append(body,'div','grid collection');
      for(let i=0;i<6;i++){
        const b=button(grid,'',()=>{
          if(cuts.length && i!==level.variant) {
            pendingVariant=i;show('restart');
          }else load(O.total,i!==level.variant,i);
        },i===level.variant?'selected':'');
        const c=append(b,'canvas');
        const l=O.make(O.total,i);
        P.render(c,{level:l,state:G.start(l),pose:l.pose,depth:0,polish:true});
        append(b,'b','',num(i));
      }
    }else if(kind==='restart'){
      noteLine(t('discard'));
      const a=actions();
      button(a,t('close'),close);
      button(a,t('restart'),()=>load(level.index,true,pendingVariant),'primary');
    }else if(kind==='help'){
      for(const [i,id] of ['spin','crack','target','star','spin'].entries()){
        const row=append(body,'div','help-row');row.innerHTML=icon(id);
        append(row,'span','',t(i===4?'ringRule':'help'+(i+1)));
      }
      if(matchMedia('(pointer:fine)').matches)noteLine(t('keys'));
      noteLine(note());
    }else if(kind==='album'){
      const entries=Object.entries(book.works).map(([i,item])=>[Number(i),item]).concat(book.free.map(item=>[O.total,item]));
      if(!entries.length)noteLine(t('none'));
      const grid=append(body,'div','grid collection');
      for(const [i,item] of entries) {
        const record=restore(i,item);
        const b=button(grid,'',()=>{
          work=record;setting=item.setting;displayPose=item.pose;
          show('view');
        });
        const c=append(b,'canvas');
        P.jewel(c,record.level,record.state,item.pose,item.setting);
        append(b,'span','',i===O.total?t('free'):num(i)+' · '+'★'.repeat(item.best));
        label(b,name(i));
      }
      noteLine(note());
    }else{
      const {level:l,state:s}=work;
      const rating=append(body,'div','rating');
      const stars=Math.min(3,1+Math.floor((s.percent-l.min)/3));
      if(!l.free)append(rating,'span','','★'.repeat(stars)+'☆'.repeat(3-stars));
      append(rating,'small','',name(l.index)+' · '+s.percent+'%');
      const c=append(body,'canvas');c.id='piece';c.tabIndex=0;
      label(c,t('drag'));
      pieceInput(c,l,s);
      if(kind==='set'){
        const chooser=append(body,'div','settings');
        ['ring','pendant','pin'].forEach((key,i)=>{
          const b=button(chooser,t(key),()=>{
            setting=i;
            for(const [k,bt] of [...chooser.children].entries())bt.setAttribute('aria-pressed',k===i);
            P.jewel(c,l,s,displayPose,setting);sfx('move');
          });
          b.setAttribute('aria-pressed',i===setting);
        });
        if(!l.free&&book.works[l.index])noteLine(t('replace'));
        button(actions(),t('save'),()=>{
          const item={...snapshot(),pose:displayPose,setting,best:l.free?3:Math.max(gain(s),book.works[l.index]?.best||1)};
          if(l.free)book.free.unshift(item);
          else book.works[l.index]=item;
          persist();sfx('finish');show('saved');
        },'primary');
        noteLine(note());
      }else if(kind==='saved'){
        if(!l.free&&stars<3)noteLine(t('nextRank',{n:l.min+stars*3-s.percent}));
        const a=actions();
        button(a,t('album'),()=>show('album'));
        button(a,t('again'),()=>load(l.index,true,l.variant));
        const last=l.index===O.total-1;
        button(a,t(l.free?'chooseGem':last?'orders':'next'),()=>{
          if(l.free){load(O.total,true,l.variant);show('stones')}
          else if(last)show('orders');
          else load(l.index+1);
        },'primary');
        noteLine(note());
      }else{
        const a=actions();
        button(a,t('album'),()=>show('album'));
        button(a,t('again'),()=>load(l.index),'primary');
      }
      P.jewel(c,l,s,displayPose,setting);
      if((kind==='set'||kind==='saved')&&!reduce.matches){
        const start=performance.now();
        function shine(now){
          if(!c.isConnected||!modal.open||document.hidden)return;
          const progress=clamp((now-start)/820,0,1);
          P.jewel(c,l,s,displayPose,setting,progress);
          if(progress<1)requestAnimationFrame(shine);
        }
        requestAnimationFrame(shine);
      }
    }
    modal.scrollTop=0;
  }
  function pieceInput(c,l,s) {
    let p=null;
    const change=(x,y)=>{
      displayPose=product(rotate([-y,x,0],Math.hypot(x,y)*.015),displayPose);
      P.jewel(c,l,s,displayPose,setting);
    };
    c.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
    c.onpointerdown=e=>{
      if(!e.isPrimary)return;
      p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId);
    };
    c.onpointermove=e=>{
      if(!p||!e.isPrimary)return;
      change(e.clientX-p[0],e.clientY-p[1]);p=[e.clientX,e.clientY];
    };
    c.onlostpointercapture=()=>p=null;
    c.onkeydown=e=>{
      const arrow={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[e.key];
      if(arrow){change(...arrow);e.preventDefault()}
    };
  }
  modal.oncancel=e=>{e.preventDefault();close()};
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const b=modal.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
  });

  // Short original contact sounds, with no background track.
  let ac;
  function sfx(kind) {
    if(document.hidden||!book.sound)return;
    try {
      ac??=new AudioContext();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const time=ac.currentTime;
      const tone=(hz,end,duration,vol,type)=>{
        const osc=ac.createOscillator(),g=ac.createGain();
        osc.type=type;osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(end,time+duration);
        g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(vol,time+.004);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
        osc.connect(g).connect(ac.destination);osc.start();osc.stop(time+duration+.01);
      };
      if(kind==='cut'){tone(1040,210,.088,.066,'triangle');tone(2240,2090,.22,.046,'sine')}
      if(kind==='finish'){tone(1320,1320,.53,.05,'sine');tone(2790,2785,.39,.021,'sine')}
      if(kind==='error')tone(205,90,.135,.066,'triangle');
      if(kind==='move')tone(645,520,.074,.041,'sine');
    }catch{}
  }
  function sleep() {
    drag=null;turn=null;burst=null;
    cancelAnimationFrame(frame);frame=0;
    save();if(ac?.state==='running')ac.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep();else{refresh();animate()}});
  window.addEventListener('pagehide',sleep);
  window.addEventListener('pageshow',()=>{refresh();animate()});
  window.addEventListener('boopland:languagechange',()=>{refresh();if(panel)show(panel)});
  new ResizeObserver(()=>{draw();if($('piece'))P.jewel($('piece'),work.level,work.state,displayPose,setting)}).observe(canvas);
  load(book.index);
})();
