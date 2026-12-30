(function() {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({
    merge(next, other) {
      all.forEach((level, i) => {
        const old = other.progress?.[i];
        if (!Array.isArray(old?.found) || !Number.isInteger(old.best) || old.best < level.par || old.best > level.limit) return;
        const mine = next.progress[i];
        const found = old.found.filter(k => Number.isInteger(k) && level.routes[k]);
        if (found.length) next.progress[i] = {best:Math.min(mine?.best ?? Infinity, old.best),
          found:[...new Set([...(mine?.found || []), ...found])]};
      });
    }
  });
  const $=id=>document.getElementById(id), all=SignLevels, R=SignRoutes;
  const t=(key,values)=>BooplandI18n.t('signpost.'+key,values);
  const view=SignPaint.create($('board')), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey='boopland.signpost-shuffle.1';
  const icons={
    back:'M11 4 3 12l8 8M4 12q9-.7 17 0',
    help:'M10 21C-1 20 0 3 11 2.5c14-1 14 19.8-1 18.5ZM9 9a3.1 3.1 0 1 1 5 2.4q-2.2 1-2.2 2.8M11.9 17v.25',
    pause:'M7 4Q6 12 7 20M16 4q1 8 0 16',
    undo:'M9 4 2 10l7 6M3 10q13-2 16 3 2 3 .4 7',
    reset:'M5.4 6Q12-1 19 6t-1 13Q9 25 4 16M4 2l.4 6.7L11 8',
    hint:'M9 17c0-3-4-4-4-8C5 .1 19 .2 19 9c0 4-4 5-4 8ZM9.6 20l4.8-.1m-3.2 2.4h1.7M1 4l1.3 1M21 5l1.3-1',
    go:'M5 22q.8-9 0-19C11 1 13 7 21 4l-2 5 2 5c-7 2-8-4-15-1',
    prev:'M5 4v16M19 5 9 12l10 7Z',
    forward:'M19 4v16M5 5l10 7-10 7Z',
    resume:'M6 4 20 12 6 20Z',
    stop:'M5 5q7-.6 14 0v14l-14 .1Z',
    book:'M3 5Q7 3 12 6q5-3 9-1v15q-5-1.9-9 .4-3-2-9-.4ZM12 6v14M6 9l3 .2M6 13l3 .3m6-4 3-.5m-3 4.3 3-.5',
    close:'M5 5q7 8 14 14M19 5 5 19',
    arrow:'M1 12h3m4 0h3m4 0h7l-6-6m6 6-6 6',
    star:'M12 2q2.7 5 3 6l7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
    fork:'M12 21v-4C12 10 5 13 5 6V3M2 6l3-3 3 3M12 17C12 10 19 13 19 6V3m-3 3 3-3 3 3',
    dice:'M2.5 7q0-3 3-3L17 2.5q3-.3 3.3 3L22 17q.3 3-3 3.3L7 22q-3 .2-3.3-3ZM7 8v.5m9-2V7m-8 10v.5m9-2v.5m-5-4v.5',
    path:'M2 19h14q8 0 4-5-1-2-7-2H9C2 12 3 5 9 5h10m-4-3 4 3-4 4'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='pause'?3:1.95)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
  const sprite=i=>'<i aria-hidden="true" class="sprite s'+i+'"></i>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  const html=(el,value)=>{if(el.lastMarkup!==value){el.innerHTML=value;el.lastMarkup=value}};
  const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  let progress={},index=0,l,board,run,history=[],targets=[],selected=null,keyboard=null,focus=null;
  let groups=[],back=0,stamps=[],stamp=null;
  let drag=null,hint=null,drop=null,hover=null,preview=null,notice='',mode='',completed=false;
  let playTime=null,held=false,clock=0,frame=0,lastTime=0,ready=false,highlight=null,stored;
  const modal=$('paper');
  const load=(l,seq)=>{
    let b=R.setup(l);
    if(!Array.isArray(seq)||seq.length>l.limit)return null;
    for(const pair of seq){
      if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isInteger))return null;
      b=R.moved(b,...pair);
      if(!b)return null;
    }
    return b;
  };
  function read(){
    try{
      stored=window.BooplandFeed?.storage??localProgress;
      const obj=JSON.parse(stored.getItem(storageKey));
      if(!obj)return {};
      all.forEach((level,k)=>{
        const item=obj.progress?.[k];
        if(!item||!Number.isInteger(item.best)||item.best<level.par||item.best>level.limit||!Array.isArray(item.found))return;
        const found=[...new Set(item.found.filter(i=>Number.isInteger(i)&&!!level.routes[i]))];
        if(found.length)progress[k]={best:item.best,found};
      });
      if(Number.isInteger(obj.index)&&all[obj.index]&&load(all[obj.index],obj.moves))return obj;
    }catch{/* File permissions and private mode can disable storage. */}
    return {};
  }
  function save(){
    try{stored?.setItem(storageKey,JSON.stringify({index,moves:history,progress,completed,stamp:stamps.indexOf(stamp)}))}catch{}
  }
  function cancelDrag(){
    const before=drag;drag=null;preview=null;hover=null;
    if(before&&$('board').hasPointerCapture(before.id))$('board').releasePointerCapture(before.id);
  }
  function clearTools(){
    cancelDrag();selected=null;hint=null;focus=null;drop=null;notice='';highlight=null;
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;playTime=null;held=false;lastTime=0;clock=0;
  }
  function refresh(){
    board=load(l,history);run=R.trace(l,board,stamp);completed=false;
  }
  function enter(i,moves=[],won=false,mark=-1){
    stop();clearTools();keyboard=null;
    index=i;l=all[i];history=moves;
    document.querySelector("main").style.setProperty("--ratio",(l.h*100+26)/(l.w*100+26));
    groups=R.layouts(l);
    stamps=R.stamps(l,groups);
    stamp=Number.isInteger(mark)?stamps[mark]||null:null;
    targets=groups.map(([b])=>({key:R.signature(R.trace(l,b))}));
    refresh();completed=!!(run.won&&won&&progress[index]);
    render();view.resize(l);draw();save();
    if(completed)show('won');
  }
  function current(){return preview||{board,run}}
  function draw(){
    const a=current();
    view.paint({l,...a,drag:drag||hover,selected,focus,hint,time:playTime,keyboard,drop});
  }
  function update(){
    render();draw();
  }
  const active=()=>playTime!==null;
  const editable=()=>ready&&!active()&&!mode;
  const remaining=()=>l.limit-history.length;
  function report(p,i){
    const key=p.result;
    return t(key,{n:p.steps,i:i+1});
  }
  function routeRow(i){
    const btn=document.createElement('button');
    btn.className='ticket';btn.style.setProperty('--route',SignPaint.colors[i]);
    btn.innerHTML='<span class="route">'+(l.order?'<b>'+(i+1)+'</b>':'')+sprite(i)+icon('arrow')+sprite(i+3)+'</span><span class="result"></span>';
    btn.addEventListener('click',()=>isolate(i));return btn;
  }
  function isolate(i) {
    if(!editable())return;
    const keep=focus!==i;clearTools();focus=keep?i:null;update();
  }
  function canExplore(){
    if(!run.won)return true;
    if(stamp)return false;
    const found=progress[index]?.found;
    return found&&found.length<targets.length&&found.includes(targets.findIndex(z=>z.key===R.signature(run)));
  }
  function message(a) {
    if(active())return [held?'still':'walking',{n:Math.min(Math.floor(playTime),run.tick),max:run.tick}];
    if(notice==='rewind')return [notice,{n:back}];
    if(notice)return notice==='gateTap'?['barrier',{n:l.gate[1]}]:[notice];
    if(hint)return ['guide'];
    if(selected!=null)return [preview?'release':'place'];
    if(stamp&&!a.hit)return ['want',{a:t('who'+stamp.who),n:stamp.tick}];
    if(focus!=null)return [a.paths[focus].result+'Tip',{n:a.paths[focus].steps}];
    if(a.won){
      const route=targets.findIndex(z=>z.key===R.signature(a));
      if(progress[index]?.found.includes(route)&&l.routes.length>progress[index].found.length)return ['known'];
      return ['ready'];
    }
    if(!remaining())return ['spent'];
    if(index===0)return ['first'];
    if(index===1)return ['cross'];
    if(index===2)return ['dual'];
    if(index===10)return ['third'];
    if(l.order&&l.gate)return ['orderedGate',{n:l.gate[1]}];
    if(l.order)return ['ordered'];
    if(l.gate)return ['barrier',{n:l.gate[1]}];
    if(a.paths.some(p=>p.result==='loop')&&index<20)return ['loopTip'];
    if(l.signs.some(pair=>pair[1]>4))return ['flip'];
    if(progress[index]&&l.routes.length>1)return ['found',{a:progress[index].found.length,b:l.routes.length}];
    return [index%2?'watch':'cross'];
  }
  function render(){
    const a=current().run;
    text($('number'),String(index+1).padStart(2,'0')+' / '+all.length);
    text($('chapter'),t('ch'+Math.floor(index/10)));
    $('book').setAttribute('aria-label',t('maps')+' '+$('number').textContent);
    html($('remaining'),remaining()+'<small>/ '+l.limit+'</small>');
    const mark=$('stamp');
    mark.hidden=!stamps.length;
    mark.disabled=active();
    mark.setAttribute('aria-pressed',String(!!stamp));
    mark.title=t('stampRule');
    mark.setAttribute('aria-label',t('stamps')+(stamp?' · '+t('want',{a:t('who'+stamp.who),n:stamp.tick}):''));
    text(mark,stamp?(a.hit?'✓ ':'◈ ')+stamp.tick:'◈ '+t('stamps'));
    const list=$('tickets');
    if(list.childElementCount!==l.starts.length||list.dataset.level!==String(index)){
      list.replaceChildren(...l.starts.map((_,i)=>routeRow(i)));list.dataset.level=index;
    }
    a.paths.forEach((p,i)=>{
      const btn=list.children[i],lab=btn.lastElementChild;
      btn.setAttribute('aria-pressed',String(i===focus));
      const step=active()?Math.floor(playTime):0;
      const check=stamp?.who===i&&(!active()||step>=stamp.tick||step>=p.steps);
      const label=(check?(a.hit?'◆ ':'◇ '):'')+(active()&&step<p.steps?t('step',{n:step}):report(p,i));
      btn.setAttribute('aria-label',t('who'+i)+' · '+label);
      btn.title=t('who'+i)+' · '+t('watch');
      text(lab,label);lab.classList.toggle('good',p.result==='home'&&(!check||a.hit));
    });
    const [key,args]=message(a);
    text($('notice'),t(key,args));
    $('notice').className=key==='ready'?'ready':(['spent','invalid','rewind'].includes(key)?'warning':'');
    $('undo').disabled=!history.length||active();
    $('undo').classList.toggle('active',key==='spent'||key==='rewind');
    $('reset').disabled=active()||(!history.length&&selected==null&&!hint);
    $('hint').disabled=active()||!canExplore();
    const controls=$('go').parentElement;
    if(active()&&!controls.classList.contains('walking')){
      controls.style.setProperty('--base',controls.offsetHeight+'px');
    }
    controls.classList.toggle('walking',active());
    if(active()){
      $('prevStep').disabled=playTime<.001;
      const label=t(held?'resume':'pause');
      $('hold').title=label;
      $('hold').setAttribute('aria-label',label);
      html($('hold'),icon(held?'resume':'pause'));
    }
    $('go').classList.toggle('lit',run.won&&!active());
    html($('go'),icon(active()?'stop':'go')+'<span>'+t(active()?'stop':run.won?'go':'test')+'</span>');
  }
  function move(p,q,animate){
    const b=R.moved(board,p,q);
    if(!b||!remaining())return;
    history.push([p,q]);clearTools();refresh();
    if(animate&&!reduced.matches){
      drop={from:p,to:q,progress:0,start:performance.now()};request();
    }
    update();save();
  }
  function tap(q) {
    if(!editable())return;
    const wasFocused=focus;
    cancelDrag();focus=null;notice='';drop=null;
    if(q<0){clearTools();update();return}
    if(board[q]===0&&selected!=null){move(selected,q,true);return}
    if(board[q]>0){
      if(!remaining()){notice=run.won?'ready':'spent'}
      else selected=selected===q?null:q;
      if(selected!==hint?.[0])hint=null;
    }else if(selected!=null)notice='invalid';
    else if(board[q]===-2||board[q]===-3){
      const i=l.starts.findIndex(([p],i)=>q===p||q===l.goals[i]);
      focus=wasFocused;isolate(i);return;
    }else notice=board[q]===-4?'gateTap':'first';
    update();
  }
  function undo() {
    if(!editable()||!history.length)return;
    history.pop();clearTools();refresh();save();update();
  }
  function recommend(){
    if(!editable()||!canExplore())return;
    const prior=hint;clearTools();
    if(prior){update();return}
    const choices=stamp?groups.map((g,i)=>stamp.allowed.includes(i)?g:[]):groups;
    const guide=R.suggest(choices,board,history,l.limit,progress[index]?.found,run.won);
    if(guide?.move){hint=guide.move;selected=hint[0]}
    else if(guide?.back){notice='rewind';back=guide.back}
    update();
  }
  function start(){
    if(mode||!ready)return;
    if(active()){stop();update();return}
    clearTools();keyboard=null;playTime=0;clock=0;lastTime=0;update();request();
  }
  function finish(){
    stop();
    if(run.won){
      const num=targets.findIndex(a=>a.key===R.signature(run));
      const old=progress[index]||{best:Infinity,found:[]};
      highlight=!old.found.includes(num);
      if(num>=0&&highlight)old.found.push(num);
      old.best=Math.min(history.length,old.best);
      progress[index]=old;completed=true;
      save();update();show('won');
    }else{
      focus=stamp&&!run.hit?stamp.who:run.paths.findIndex(p=>p.result!=='home');
      update();
    }
  }
  const duration=()=>reduced.matches?95:Math.min(305,3000/run.tick);
  function seek(direction) {
    if(!active()||mode)return;
    if(direction===0&&held){held=false;lastTime=0;update();request();return}
    if(direction===1&&playTime>=run.tick){finish();return}
    const integer=Math.min(playTime,run.tick);
    const target=direction<0?Math.ceil(integer)-1:direction>0?Math.floor(integer)+1:Math.round(integer);
    playTime=Math.max(0,Math.min(target,run.tick));
    clock=duration()*playTime;lastTime=0;held=true;
    cancelAnimationFrame(frame);frame=0;update();
  }
  $('prevStep').onclick=()=>seek(-1);
  $('hold').onclick=()=>seek(0);
  $('nextStep').onclick=()=>seek(1);
  function request(){
    if(!held&&!frame&&!mode&&!document.hidden)frame=requestAnimationFrame(step);
  }
  function step(ms){
    frame=0;
    if(mode||document.hidden)return;
    if(drop){
      drop.progress=Math.min(1,(ms-drop.start)/170);
      if(drop.progress>=1)drop=null;
    }
    if(active()){
      const before=Math.floor(playTime);
      clock+=lastTime?Math.min(ms-lastTime,90):0;lastTime=ms;
      const beat=duration();
      playTime=reduced.matches?Math.floor(clock/beat):clock/beat;
      if(clock>=beat*run.tick+(reduced.matches?240:560)){finish();return}
      if(before!==Math.floor(playTime))render();
    }
    draw();if(active()||drop)request();
  }
  const canvas=$('board');
  function tryCell(q) {
    const source=drag?.source??selected;
    const target=source!=null&&board[q]===0?q:null;
    if(drag)drag.over=target;
    else hover=target==null?null:{source,over:target};
    if(target==null)preview=null;
    else if(preview?.q!==target){
      const b=R.moved(board,source,target);
      preview={board:b,run:R.trace(l,b,stamp),q:target};
    }
    update();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!editable()||drag||e.button!==0||!e.isPrimary)return;
    keyboard=null;const p=view.tile(e.clientX,e.clientY);
    const source=remaining()&&board[p]>0?p:selected;
    drag={id:e.pointerId,p,source,sx:e.clientX,sy:e.clientY,active:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!editable()||!e.isPrimary)return;
    const q=view.tile(e.clientX,e.clientY);
    if(drag&&drag.id===e.pointerId){
      if(!drag.active&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6){
        if(drag.source==null)return;
        drag.active=true;selected=drag.source;focus=null;notice='';drop=null;hint=null;
      }
      if(drag.active){
        Object.assign(drag,view.local(e.clientX,e.clientY));tryCell(q);
      }
    }else if(!drag&&e.pointerType==='mouse'&&selected!=null&&(board[q]===0?q:null)!==(hover?.over??null))tryCell(q);
    canvas.style.cursor=board[q]>0&&remaining()?'grab':selected!=null&&board[q]===0?'pointer':'default';
  });
  canvas.addEventListener('pointerleave',()=>{if(!drag&&hover){cancelDrag();update()}});
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const q=view.tile(e.clientX,e.clientY), d=drag;
    cancelDrag();
    if(d.active){
      if(q>=0&&board[q]===0)move(d.source,q,false);
      else{notice='invalid';update()}
    }else if(q===d.p)tap(q);
    else update();
  });
  function interrupt(){if(drag||hover){cancelDrag();update()}}
  canvas.addEventListener('lostpointercapture',interrupt);
  canvas.addEventListener('pointercancel',interrupt);
  canvas.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(!editable())return;
    const d=['','ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
    if(d>0){
      e.preventDefault();
      const next=keyboard==null?l.signs[0][0]:R.adjacent(l,keyboard,d);
      if(next>=0)keyboard=next;draw();
    }
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault();
      if(e.repeat)return;
      keyboard??=l.signs[0][0];tap(keyboard);
    }
  });
  canvas.addEventListener('blur',()=>{if(keyboard!=null){keyboard=null;draw()}});
  document.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(mode||!ready||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'){
      e.preventDefault();
      if(active()||selected==null&&focus==null)show('pause');
      else{clearTools();update()}
    }
    if(e.key==='z'||e.key==='Z')undo();
  });

  function link(name,fn,primary=false,symbol) {
    const b=document.createElement('button');
    b.className=primary?'primary':'';
    if(symbol)b.innerHTML=icon(symbol);
    b.append(document.createTextNode(t(name)));b.addEventListener('click',fn);
    $('bottom').append(b);
  }
  function leave(next) {
    mode='';modal.close();lastTime=0;
    if(next)next();
    else{update();if(active())request()}
  }
  function play(i){leave(()=>enter(i,[],false,i===index?stamps.indexOf(stamp):-1))}
  function totals(){
    const solved=Object.values(progress).length;
    const gold=all.filter((l,i)=>progress[i]?.best===l.par).length;
    const found=Object.values(progress).reduce((s,p)=>s+p.found.length,0);
    const total=all.reduce((s,l)=>s+l.routes.length,0);
    return '<div class="tally">'+icon('go')+solved+' / '+all.length+'　'+icon('star')+gold+'　'+icon('fork')+found+' / '+total+'</div>';
  }
  function show(which) {
    if(!ready)return;
    const change=mode!==which,scroll=$('inside').scrollTop;
    const focus=which==='maps'&&!change?[...$('inside').querySelectorAll('.maps button')].indexOf(document.activeElement):-1;
    mode=which;cancelDrag();drop=null;lastTime=0;
    cancelAnimationFrame(frame);frame=0;update();
    const content=$('inside');content.replaceChildren();$('bottom').replaceChildren();
    text($('heading'),t(which));
    const add=str=>content.insertAdjacentHTML('beforeend',str);
    const here=()=>leave(),maps=()=>show('maps');
    const art=()=>add('<div class="stamp">'+l.starts.map((_,i)=>sprite(i)).join('')+'</div>');
    if(which==='maps'){
      add(totals());
      add('<p class="status">'+[t('mapNote'),(window.BooplandFeed??window.BooplandStorage)?.saveNote].filter(Boolean).join(' · ')+'</p>');
      for(let chapter=0;chapter<all.length/10;chapter++){
        add('<h3>'+t('ch'+chapter)+'</h3>');
        const grid=document.createElement('div');grid.className='maps';
        for(let i=chapter*10;i<chapter*10+10;i++){
          const b=document.createElement('button'),p=progress[i],total=all[i].routes.length,found=p?.found.length||0;
          b.className=p?p.best===all[i].par?'gold':'solved':'';
          if(total>1)b.classList.add('post');
          b.setAttribute('aria-current',String(i===index));
          b.innerHTML=(i+1)+'<small>'+(total>4?found+'/'+total:Array.from({length:total},(_,j)=>'<i class="dot '+(j<found?'found':'')+'"></i>').join(''))+'</small>';
          b.title=(i+1)+' · '+t('found',{a:found,b:total})+(total>1?' · '+t('stamps'):'');
          b.setAttribute('aria-label',b.title);
          b.onclick=()=>i===index?here():play(i);
          grid.appendChild(b);
        }
        content.appendChild(grid);
      }
      link('random',()=>{
        const pool=all.map((l,i)=>i).filter(i=>i!==index);
        const options=pool.filter(i=>(progress[i]?.found.length||0)<all[i].routes.length);
        const choices=options.length?options:pool;
        play(choices[Math.floor(Math.random()*choices.length)]);
      },false,'dice');
      link('resume',here,true);
    }else if(which==='stamps'){
      add('<p>'+t('stampRule')+'</p>');
      const choose=next=>leave(()=>{clearTools();stamp=next;refresh();save();update()});
      const grid=document.createElement('div');
      grid.className='stamps';
      stamps.forEach((s,i)=>{
        const b=document.createElement('button');
        b.dataset.mark=i;
        b.setAttribute('aria-pressed',String(s===stamp));
        b.title=t('want',{a:t('who'+s.who),n:s.tick});
        const coord=String.fromCharCode(65+s.cell%l.w)+(1+Math.floor(s.cell/l.w));
        const seen=s.allowed.some(r=>progress[index]?.found.includes(r));
        b.innerHTML=sprite(s.who)+'<span>'+t('step',{n:s.tick})+' · '+coord+(seen?' ✓':'')+'</span>';
        b.setAttribute('aria-label',b.title+' · '+coord);
        b.onclick=()=>choose(s);grid.append(b);
      });
      content.append(grid);link('noStamp',()=>choose(null));
    }else if(which==='help'){
      add('<p>'+t('stampRule')+'</p>');
      for(const [img,k] of [[8,'rule1'],[0,'rule2'],['flip','flipInfo'],[7,'barrierInfo'],['path','orderInfo'],['star','collect']]){
        const row=document.createElement('div');row.className='tip';
        if(img==='flip')row.appendChild(SignPaint.previewSign());
        else row.innerHTML=typeof img==='string'?icon(img):sprite(img);
        row.append(document.createTextNode(t(k)));content.append(row);
      }
      link('resume',here,true);
    }else if(which==='won'){
      const best=progress[index],num=best.found.length;
      art();
      add('<div class="tally">'+icon(history.length===l.par?'star':'go')+t(history.length===l.par?'perfect':'record',{n:history.length,p:l.par})+'</div>');
      if(l.routes.length>1)add('<p>'+t(highlight?'fresh':'found',{a:num,b:l.routes.length})+'</p>');
      if(index===all.length-1||Object.keys(progress).length===all.length)add(totals());
      if(index<all.length-1||Object.keys(progress).length<all.length)link('maps',maps);
      link('again',()=>play(index));
      if(index<all.length-1)link('next',()=>play(index+1),true);
      else{
        const first=all.findIndex((l,i)=>!progress[i]);
        link(first<0?'maps':'more',first<0?maps:()=>play(first),true);
      }
    }else{
      art();add(totals());
      add('<p>'+t('par',{n:l.par})+'</p>');
      const notice=(window.BooplandFeed??window.BooplandStorage)?.saveNote;
      if(notice)add('<p class="status">'+notice+'</p>');
      link('maps',maps);
      link('reset',()=>play(index));
      link('resume',here,true);
    }
    if(!modal.open)modal.showModal();
    if(change&&which==='maps'){
      const target=content.querySelector('[aria-current=true]');
      content.scrollTop=Math.max(0,target.offsetTop-content.offsetTop-content.clientHeight*.45);
    }else if(focus>=0){
      const target=content.querySelectorAll('.maps button')[focus];
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:'nearest'});
    }else content.scrollTop=change?0:scroll;
  }
  modal.addEventListener('cancel',e=>{e.preventDefault();leave()});
  $('close').onclick=()=>leave();
  $('help').onclick=()=>show('help');
  $('book').onclick=()=>show('maps');
  $('go').onclick=start;
  $('undo').onclick=undo;
  $('reset').onclick=()=>{if(editable())enter(index,[],false,stamps.indexOf(stamp))};
  $('stamp').onclick=()=>{if(editable())show('stamps')};
  $('hint').onclick=recommend;
  $('pause').onclick=()=>show('pause');
  function suspend(){
    if(!ready)return;
    interrupt();save();
    if(!mode&&active())show('pause');
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  window.addEventListener('pagehide',suspend);
  window.addEventListener('blur',suspend);
  window.addEventListener('boopland:languagechange',()=>{
    if(!ready)return;
    if(mode)show(mode);else update();
  });
  function fit(){
    if(!ready)return;
    cancelDrag();view.resize(l);update();
    if(mode==='maps'){
      const target=$('inside').querySelector('.maps button:focus')||$('inside').querySelector('[aria-current=true]');
      target?.scrollIntoView({block:'nearest'});
    }
  }
  new ResizeObserver(fit).observe(canvas.parentElement);
  window.addEventListener('resize',fit);
  const init=SignPaint.ready.then(()=>{
    ready=true;
    const old=read(),chosen=window.BooplandFeed?.pick(all.length)??old.index??0;
    enter(chosen,old.moves,old.completed,old.stamp);
  });
  window.BooplandLoader?.waitFor(init);
})();
