(() => {
  'use strict';
  // A failed script is handled by the shared loader and its retry button.
  if(!window.BooplandI18n||!window.ClockworkBook||!window.BookArt)return;
  const {levels,run,valid,repair,chapterSize}=ClockworkBook, {icon,paint,preview}=BookArt;
  const worldOf=i=>Math.floor(i/chapterSize);
  const worlds=Array.from({length:levels.length/chapterSize},(_,i)=>i);
  let albumWorld=0,detail=0;
  const $=id=>document.getElementById(id), I=BooplandI18n;
  const t=(k,v)=>I.t('clockwork-painter.'+k,v);
  // The count is a separate live element. Split the translation at its position.
  const countSlot='\uFFFC';
  const loopParts=i=>t(i?'loopLive':'loop',{i,n:countSlot}).split(countSlot);
  if(loopParts(0).length!==2)return;
  const storage='boopland-clockwork-book-v1';
  const puzzles=levels.map(ClockworkBook.reorder);
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      if (!Array.isArray(other.sheets)) return;
      if (before.speed === next.speed && [1,2,4].includes(other.speed)) next.speed = other.speed;
      for(const [name,book] of [['sheets',levels],['sorting',puzzles]]){
        if(!Array.isArray(other[name]))continue;
        next[name].forEach((page, i) => {
          const incoming = other[name][i], level = book[i], best = incoming?.best;
          if (good(level, best) && (!page.best || best.code.length < page.best.code.length) &&
              run(level, best.code, best.n).ok) page.best = best;
          if (good(level, incoming?.draft) &&
              JSON.stringify(page.draft) === JSON.stringify(before[name]?.[i]?.draft)) page.draft = incoming.draft;
        });
      }
    }
  });
  let store;
  try{store=JSON.parse(tabSave.getItem(storage));}catch{}
  if(!store||typeof store!=='object'||Array.isArray(store))store={};
  if(!Array.isArray(store.sheets))store.sheets=[];
  function good(l,s){
    return !!s&&valid(l,s.code,s.n);
  }
  let sorting=store.reorder===true && !window.BooplandFeed;
  function loadPages(book,pages){
    return book.map((l,i)=>{
      const save=pages?.[i]||{}, best=save.best;
      return {draft:good(l,save.draft)?save.draft:{code:l.seed,n:l.initial},
        best:good(l,best)&&run(l,best.code,best.n).ok?best:null};
    });
  }
  const ordinary=loadPages(levels,store.sheets), rearranged=loadPages(puzzles,store.sorting);
  let records=sorting?rearranged:ordinary;
  const total=()=>records.filter(r=>r.best).length;
  const chapterDone=i=>records.slice(i*chapterSize,(i+1)*chapterSize).every(r=>r.best);
  let id,level,code,n,sel,history,trial,step,done,running=false,timer,modal='',hint=0,volatile=false;
  let speed=[1,2,4].includes(store.speed)?store.speed:1,sound=store.sound!==false,audio;
  function save(setting){
    records[id].draft={code,n};
    try{
      tabSave.setItem(storage,JSON.stringify({id,sheets:ordinary,sorting:rearranged,reorder:sorting,speed,sound}),setting);
      volatile=false;
    }catch{volatile=true;}
  }
  async function unlock(){
    if(!sound||!window.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')await audio.resume();
    }catch{}
  }
  function note(midi,length=.09,after=0){
    if(!sound||!audio||audio.state!=='running'||document.hidden)return;
    const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+after;
    osc.type='sine';osc.frequency.value=440*2**((midi-69)/12);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(.046,start+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    osc.connect(gain).connect(audio.destination);osc.start(start);osc.stop(start+length+.012);
  }
  function label(id,title,kind='',caption=''){
    const el=$(id);
    el.title=title;el.setAttribute('aria-label',title);
    if(kind)el.innerHTML=icon(kind)+(caption?'<span>'+caption+'</span>':'');
  }
  function setup(){
    document.title=t('title')+' · '+t('book');
    $('number').textContent=String(id+1).padStart(2,'0');
    $('name').textContent=t('n'+id);
    label('chapter',t('levels')+' · '+t('n'+id));
    for(const k of ['undo','clear','erase','reset'])label(k,t(k),k,t(k+'Btn'));
    label('help',t('help'),'help');
    for(const k of ['less','more'])label(k,t(k));
    label('step',t('step'),'step',t('step'));
    label('hint',t('tip'),'tip',t('tip'));
    label('zoom',t('zoom'),'zoom');
    label('close',t('close'));
    $('loopIcon').innerHTML=icon('loop');
    $('erase').hidden=sorting;
    if(sorting)label('clear',t('againSort'),'reset',t('againSort'));
    const keys=$('keys');
    keys.classList.toggle('sorting',sorting);
    if(sorting){
      keys.removeAttribute('data-many');
      keys.style.setProperty('--cols',2);
      keys.innerHTML=['shiftLeft','shiftRight'].map((k,i)=>
        '<button type="button" data-shift="'+(i?1:-1)+'"><b aria-hidden="true">'+(i?'→':'←')+'</b>'+t(k)+'</button>').join('');
    }else{
      const many=level.tools.length>4;
      keys.toggleAttribute('data-many',many);
      keys.style.setProperty('--num',level.tools.length);
      keys.style.setProperty('--cols',many?3:level.tools.length);
      keys.innerHTML=[...level.tools].map(k=>'<button class="'+(k==='C'?'paint':'lr'.includes(k)?'cond':'')+'" data-key="'+k+'" title="'+t(k)+'" aria-label="'+t(k)+'">'+icon(k)+'<span>'+t(k)+'</span></button>').join('');
    }
    const cols=level.limit<=5?level.limit:Math.ceil(level.limit/2);
    $('tape').style.setProperty('--cols',cols);
    $('tape').style.setProperty('--tape',level.limit>5?'174px':'100px');
    $('tape').style.setProperty('--rows',Math.ceil(level.limit/cols));
    $('boards').dataset.n=level.boards.length;
    const multi=level.boards.length>1;
    $('boards').innerHTML=level.boards.map((b,i)=>multi?
      '<button class="sheet" aria-pressed="false" title="'+t('zoom')+'" aria-label="'+t('zoom')+' '+letter(i)+'"></button>':
      '<div class="sheet" role="img" aria-label="'+t('canvas')+'"></div>').join('');
    const stack=$('boards');
    stack.classList.remove('zoomed');
    if(multi)Array.from(stack.children).forEach((btn,i)=>{
      btn.onclick=()=>{
        const on=btn.getAttribute('aria-pressed')!=='true';
        stack.classList.toggle('zoomed',on);
        Array.from(stack.children).forEach((other,j)=>other.setAttribute('aria-pressed',on&&i===j));
      };
    });
    $('keys').querySelectorAll('button').forEach(b=>b.onclick=()=>sorting?shift(Number(b.dataset.shift)):write(b.dataset.key));
  }
  const letter=i=>'ABC'[i];
  function pause(){running=false;clearTimeout(timer);}
  function rewind(){
    pause();done=false;step=0;
    trial=run(level,code,n);
  }
  function openLevel(i){
    close();id=i;level=(sorting?puzzles:levels)[i];
    records=sorting?rearranged:ordinary;
    ({code,n}=records[i].draft);
    sel=-1;history=[];hint=0;rewind();setup();save();render();
  }
  function edit(next=code,times=n,push=true){
    if(!valid(level,next,times))return;
    if(push&&(code!==next||times!==n)){
      history.push({code,n});
      if(history.length>90)history.shift();
    }
    code=next;n=times;sel=-1;rewind();save();render();
  }
  // The first page teaches editing. The indicated slot is also the write target,
  // including when a failed attempt has filled the strip or was saved on reload.
  function firstMove(){
    if(sorting||id!==0||running||done||(step>0&&step<trial.last))return null;
    if(sel>=0&&code[sel]===level.solution[sel])return null;
    const pos=sel>=0?sel:[...level.solution].findIndex((k,i)=>code[i]!==k);
    if(pos>=0){
      const k=level.solution[pos];
      const text=code===level.seed?t('guide0'):t('firstSlot',{n:pos+1,key:t(k)});
      return {pos,button:$('keys').querySelector('[data-key="'+k+'"]'),text};
    }
    if(!trial.ok)return {button:$('more'),text:t('firstRounds',{n:level.repeats})};
    return {button:$('play'),text:t('firstRun')};
  }
  function write(k){
    if(sorting||!level.tools.includes(k))return;
    const move=firstMove();
    const at=move?.pos??(sel<0?code.length:sel);
    if(at===level.limit){
      if(move){render();return;}
      $('message').textContent=t('full');$('message').className='bad';note(48);return;
    }
    note(65+at*2);
    edit(code.slice(0,at)+k+code.slice(at+1));
  }
  function erase(){
    if(sorting||!code)return;
    const chosen=firstMove()?.pos??sel;
    const at=chosen>=0&&chosen<code.length?chosen:code.length-1;
    edit(code.slice(0,at)+code.slice(at+1));
  }
  function undo(){
    const old=history.pop();
    if(old)edit(old.code,old.n,false);
  }
  function shift(delta){
    if(!sorting)return;
    const a=sel<0?(delta>0?0:code.length-1):sel;
    const b=(a+delta+code.length)%code.length;
    edit(ClockworkBook.swapSlots(code,a,b));sel=b;render();
    $('tape').children[b]?.focus({preventScroll:true});
  }
  function choose(i){
    if(sorting&&sel>=0&&sel!==i){
      edit(ClockworkBook.swapSlots(code,sel,i));
      $('tape').children[i]?.focus({preventScroll:true});return;
    }
    if(i>=code.length)sel=-1;
    else sel=sel===i?-1:i;
    rewind();render();
    $('tape').children[i]?.focus({preventScroll:true});
  }
  const delay=()=>Math.round((code[(step-1)%code.length]==='F'?330:215)/speed);
  function play(){
    if(done){advance();return;}
    if(running){pause();controls();return;}
    if(!code)return;
    if(step>=trial.last)step=0;
    sel=-1;running=true;render();
    timer=setTimeout(tick,110/speed);
  }
  function tick(){
    if(!code)return;
    if(step>=trial.last)step=0;
    sel=-1;
    step++;
    const end=step===trial.last;
    const bad=trial.sheets.some(s=>s.frames[step]?.issue);
    if(end){
      pause();done=trial.ok;
      if(!done)trial.repair=repair(level,code,n);
      if(done){
        const prev=records[id].best;
        if(!prev||prev.code.length>code.length)records[id].best={code,n};
        save();
        [64,67,72,76].forEach((v,i)=>note(v,.32,i*.085));
      }else note(48,.18);
    }else if(bad)note(48,.14);
    else if(speed<=2||step%code.length===0)note([60,64,67,69,72,76][(step-1)%6],.075);
    render(true);
    if(running)timer=setTimeout(tick,delay());
  }
  function advance(){
    if(id+1<levels.length)openLevel(id+1);
    else show('album');
  }
  function currentError(){
    if(!step)return null;
    const hits=trial.sheets.map((s,i)=>({i,frame:s.frames.at(-1),last:s.frames.length-1,issue:s.issue}));
    const failed=hits.filter(s=>s.frame.issue&&step>=s.last).sort((a,b)=>a.last-b.last);
    return failed[0]||(step===trial.last?hits.find(s=>s.issue):null);
  }
  function loopDisplay(){
    const i=step&&step<trial.last?Math.ceil(step/code.length):0;
    const [before,after]=loopParts(i);
    // Update the live region only when a round changes.
    for(const [id,value] of [['loopBefore',before.trim()],['count',String(n)],['loopAfter',after.trim()]]){
      if($(id).textContent!==value)$(id).textContent=value;
    }
  }
  function controls(){
    const count=total()+' / '+levels.length;
    label('album',t('levels')+' '+count,'album',count);
    label('sound',t('sound'),sound?'sound':'mute');
    $('sound').setAttribute('aria-pressed',sound);
    label('speed',t('speed')+' ×'+speed);
    $('speed').textContent=t('speedBtn',{n:speed});
    loopDisplay();
    $('crank').classList.toggle('adjust',step===trial.last&&!!trial.repair?.rounds);
    $('less').disabled=n<=1;$('more').disabled=n>=9;
    $('undo').disabled=!history.length;
    for(const k of ['clear','erase','play','step'])$(k).disabled=!code;
    const action=done?(id===levels.length-1?'levels':'next'):running?'pause':'play';
    label('play',t(action),action==='levels'?'album':action,t(action));
    $('play').classList.toggle('next',done);
    if(done)label('step',t('again'),'again');
    else label('step',t('step'),'step',t('step'));
    if(sorting)$('goal').textContent='⇄ '+t('sortMode');
    else $('goal').innerHTML='<span class="gold">★ </span>'+t('par',{n:level.solution.length});
  }
  function drawTape(err,move){
    const pos=step>0?(step-1)%code.length:-1;
    const fix=step===trial.last?trial.repair:null;
    const fault=move?(err?move.pos:-1):fix?(fix.pos??-1):err?.frame.issue?err.frame.pos:-1;
    const tape=$('tape');
    const chosen=move?.pos??(step?-1:sel<0?(sorting?-1:code.length):sel);
    for(let j=0;j<level.limit;j++){
      let btn=tape.children[j];
      if(!btn){
        btn=document.createElement('button');btn.onclick=()=>choose(j);tape.append(btn);
      }
      const k=code[j];
      const name=t('slot',{n:j+1})+' · '+(k?t(k):t('append'));
      btn.title=name;btn.setAttribute('aria-label',name);
      btn.className=[!k?'empty':'',chosen===j?'selected':'',j===fault?'fault':!done&&!fix&&!move&&pos===j?'active':''].join(' ');
      btn.innerHTML='<small>'+(j+1)+'</small>'+(k?icon(k):j===code.length?'＋':'·');
    }
    while(tape.children.length>level.limit)tape.lastElementChild.remove();
  }
  function mechanisms(){
    const has=test=>level.boards.some(test), list=[];
    if(has(b=>b.partner))list.push('relay');
    if(has(b=>b.mirror))list.push('mirror');
    if(has(b=>b.ice.size))list.push('ice');
    if(has(b=>b.pools.size))list.push('pool');
    if(has(b=>[...b.turns.values()].includes(2)))list.push('flip');
    if(has(b=>[...b.turns.values()].some(turn=>Math.abs(turn)===1)))list.push('gear');
    if(has(b=>b.doors.size))list.push('gate');
    if(level.tools.includes('r'))list.push('star');
    if(level.tools.includes('C'))list.push('ink');
    if(level.boards.length>1)list.push('sync');
    return list;
  }
  function guide(){
    if(id===5&&code==='FR')return t('fix');
    const intro=['basic','guide1','gear','gate','ink','star','sync','gear','gate','mill','sync','sync'];
    if(id<intro.length)return t(intro[id]);
    const rules=mechanisms();
    const theme=['star','pool','flip','ice','mirror','sync','relay','sync'][worldOf(id)];
    return t(rules.includes(theme)?theme:rules[0]||'repeatTip');
  }
  function commandResult(i,pos){
    const board=level.boards[i],frame=trial.sheets[i].frames[step];
    const distance=frame.strokes.length/(board.mirror?2:1);
    let action=distance>1?t('glide',{n:distance}):t(code[pos]);
    if(frame.event==='gear'){
      const turn=board.turns.get(frame.x+','+frame.y);
      action+=' → '+(turn===2?'180°':t(turn===1?'R':'L')+' 90°');
    }
    if(frame.event==='pool')action+=' → '+t('C')+(frame.ink?' ▲':' ●');
    if(frame.event==='skip')action+=' → '+t('skip');
    if(frame.other)action+=' '+letter(frame.active);
    return action;
  }
  function liveMessage(focus){
    const r=Math.ceil(step/code.length),pos=(step-1)%code.length;
    const action=focus>=0?commandResult(focus,pos):t(code[pos]);
    const hits=trial.sheets.map((s,i)=>
      (trial.sheets.length>1?letter(i)+' ':'')+s.frames[step].hits+'/'+level.boards[i].target.size);
    return '↻ '+r+' / '+n+'　·　'+action+'　·　'+(focus>=0?hits[focus]:hits.join('　'));
  }
  function message(err,move){
    const box=$('message');
    let msg=sorting?t('sortRule'):guide();
    box.className='';
    if(done){
      const world=worldOf(id);
      const result=total()===levels.length?t('finish'):chapterDone(world)?t('w'+world)+' '+chapterSize+'/'+chapterSize:t('won');
      msg=(code.length<=level.solution.length?'★ ':'✓ ')+result+' · '+t('count',{n:code.length})+' · '+t('loop',{n});
      box.className='win';
    }else if(move){
      msg=move.text;
      if(err)box.className='bad';
    }else if(err){
      const fix=step===trial.last?trial.repair:null;
      if(fix)msg=fix.rounds?t('roundFix')+' '+t('loop',{n:fix.n}):t('oneFix',{n:fix.pos+1});
      else msg=(trial.sheets.length>1?letter(err.i)+' · ':'')+(err.frame.issue?'↻ '+err.frame.round+' · '+t('slot',{n:err.frame.pos+1})+' · ':'')+t(err.issue);
      box.className='bad';
    }else if(step){
      msg=liveMessage(trial.sheets.length===1?0:-1);
    }else if(!sorting&&sel>=0)msg=t('replace',{n:sel+1});
    box.textContent=msg;
  }
  function render(moving=false){
    const err=currentError(),move=firstMove();
    trial.sheets.forEach((s,i)=>{
      const slot=$('boards').children[i];
      const ended=step>0&&step>=s.frames.length-1;
      const state=ended?s.ok?'ok':'bad':'';
      slot.innerHTML=paint(level,level.boards[i],s,step,moving&&running?Math.round(delay()*.85):0,done)
          +'<span class="tag '+state+'">'+(state==='ok'?'✓':state==='bad'?'×':letter(i))+'</span>';
    });
    drawTape(err,move);message(err,move);controls();
    document.querySelector('#desk .coach')?.classList.remove('coach');
    if(move)move.button.classList.add('coach');
    else if(step===trial.last&&trial.repair?.rounds)$(trial.repair.n<n?'less':'more').classList.add('coach');
  }
  function close(){
    if($('modal').open)$('modal').close();modal='';
  }
  function album(){
    const offset=albumWorld*chapterSize;
    const pages=levels.slice(offset,offset+chapterSize);
    let completed=0,gold=0;
    const cards=pages.map((l,j)=>{
      const i=offset+j,best=records[i].best;
      const mark=best?(best.code.length<=l.solution.length?'★':'✓'):'';
      if(best)completed++;
      if(mark==='★')gold++;
      return '<button data-page="'+i+'" class="'+(i===id?'here ':'')+(best?'done':'')+(l.art&&j===chapterSize-1?' finale':'')+'"><i>'+mark+'</i>'+preview(l,best)+'<span>'+(i+1)+' · '+t('n'+i)+'</span></button>';
    }).join('');
    const tabs=worlds.map(i=>{
      const title=(i+1)+' · '+t('w'+i);
      const complete=chapterDone(i);
      return '<button data-world="'+i+'" title="'+title+'" aria-label="'+title+'" aria-pressed="'+(i===albumWorld)+'">'+(i+1)+(complete?'<small>✓</small>':'')+'</button>';
    }).join('');
    return '<div class="worlds">'+tabs+'</div><div class="world-title"><h3>'+t('w'+albumWorld)+'</h3><span>✓ '+completed+' / '+chapterSize+'　<b class="gold">★ '+gold+'</b></span></div><div class="pages">'+cards+'</div>';
  }
  function magnify(){
    const {sheets}=trial,board=level.boards[detail];
    const tabs=sheets.length>1?sheets.map((s,i)=>'<button data-detail="'+i+'" aria-pressed="'+(i===detail)+'">'+letter(i)+'</button>').join(''):'';
    const controls=code&&!done?'<button data-do="rewind" aria-label="'+t('reset')+'">'+icon('reset')+'</button>'+
      '<button data-do="tick" '+(step===trial.last?'disabled':'')+'>'+icon('step')+t('step')+'</button>':'';
    const status=step>0&&step<trial.last&&!currentError()?liveMessage(detail):$('message').textContent;
    return '<div class="enlarged">'+paint(level,board,sheets[detail],step,0,done)+'</div>'+
      '<div class="detail-status" role="status">'+status+'</div>'+
      '<div class="detail-tools">'+tabs+controls+'</div>';
  }
  function show(which,world=worldOf(id)){
    pause();controls();modal=which;
    $('modal').classList.toggle('library',which==='album');
    $('modal').classList.toggle('loupe',which==='zoom');
    const heading=$('heading'),content=$('content');
    const chip=k=>'<span class="chip" title="'+t(k)+'" aria-label="'+t(k)+'">'+icon(k)+'</span>';
    const paragraph=k=>'<p>'+t(k)+'</p>';
    let body='';
    if(which==='album'){
      heading.textContent=t('book')+' · '+total()+' / '+levels.length;
      albumWorld=world;
      body='<button type="button" id="book-mode" data-do="switch">⇄ '+t(sorting?'writeMode':'sortMode')+'</button>'+album();
    }else if(which==='zoom'){
      heading.textContent=(id+1)+' · '+t('n'+id);
      body=magnify();
    }else if(which==='help'){
      heading.textContent=t('help');
      body=paragraph('basic')+paragraph(sorting?'sortRule':'edit')+paragraph('rules')+
        '<div class="examples">'+[...level.tools].map(k=>chip(k)+' '+t(k)+' ').join('')+'</div>'+
        mechanisms().map(paragraph).join('')+'<p class="note">★ '+t('par',{n:level.solution.length})+'</p>';
    }else{
      heading.textContent=t('tip')+' · '+t('n'+id);
      body=paragraph(id===0?'firstTip':level.tools.includes('r')&&level.boards.length>1?'starTip':'repeatTip');
      body+=mechanisms().map(paragraph).join('');
      if(hint){
        body+='<h3>'+t('sample')+' · '+t('loop',{n:level.repeats})+'</h3><div class="examples">'+[...level.solution].map((k,i)=>i<hint?chip(k):'<span class="chip">?</span>').join('')+'</div>';
      }
      body+='<div class="actions"><button data-do="close">'+t('close')+'</button>'+
          (!sorting&&id===0?'<button data-do="restart">'+t('firstRestart')+'</button>':'')+
          (hint<level.solution.length?'<button class="next" data-do="reveal">'+t('reveal')+'</button>':'')+'</div>';
    }
    if(volatile)body+='<p class="note">'+t('volatile')+'</p>';
    content.innerHTML=body;
    if(!$('modal').open){$('modal').showModal();$('modal').scrollTop=0;}
  }
  $('content').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(modal==='zoom'){
      if(b.dataset.detail!=null)detail=Number(b.dataset.detail);
      if(b.dataset.do==='tick')tick();
      if(b.dataset.do==='rewind'){rewind();render();}
      show('zoom');
      const focus=b.dataset.detail!=null?'[aria-pressed=true]':'[data-do=tick]:enabled';
      ($('content').querySelector(focus)||$('content').querySelector('[data-do=rewind]')||$('close')).focus({preventScroll:true});
    }
    else if(b.dataset.do==='switch'){
      sorting=!sorting;openLevel(id);
    }
    else if(b.dataset.world!=null){
      show('album',Number(b.dataset.world));
      $('modal').scrollTop=0;
      $('content').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }
    else if(b.dataset.page!=null)openLevel(Number(b.dataset.page));
    else if(b.dataset.do==='restart'){close();edit(level.seed,level.initial);}
    else if(b.dataset.do==='reveal'){hint++;show('hint');$('content').querySelector('.next')?.focus();}
    else close();
  };
  $('close').onclick=close;
  $('modal').onclose=()=>{if(!$('modal').open)modal='';};
  $('modal').onclick=e=>{
    if(e.target!==$('modal'))return;
    const b=$('modal').getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
  };
  $('chapter').onclick=$('album').onclick=()=>show('album');
  $('help').onclick=()=>show('help');
  $('zoom').onclick=()=>{
    detail=Math.max(0,Array.from($('boards').children).findIndex(btn=>btn.getAttribute('aria-pressed')==='true'));
    show('zoom');
  };
  $('hint').onclick=()=>show('hint');
  $('sound').onclick=()=>{
    sound=!sound;save('sound');controls();
    if(sound)unlock().then(()=>note(70));
  };
  $('less').onclick=()=>edit(code,n-1);
  $('more').onclick=()=>edit(code,n+1);
  $('undo').onclick=undo;
  $('clear').onclick=()=>sorting?edit(level.seed,level.initial):edit('');
  $('erase').onclick=erase;
  $('reset').onclick=()=>{sel=-1;rewind();render();};
  $('speed').onclick=()=>{speed=speed===4?1:speed*2;save();controls();};
  $('play').onclick=play;
  $('step').onclick=()=>{
    if(done){rewind();play();return;}
    pause();tick();
  };
  document.addEventListener('pointerdown',unlock);
  document.addEventListener('keydown',e=>{
    if($('modal').open||e.altKey||e.metaKey||e.ctrlKey)return;
    const k=e.key;
    const action={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'F',c:'C',C:'C',a:'l',d:'r',s:'S',S:'S'}[k];
    if(sorting&&(k==='ArrowLeft'||k==='ArrowRight'))shift(k==='ArrowLeft'?-1:1);
    else if(action&&level.tools.includes(action)){unlock();write(action);}
    else if(k==='Backspace'||k==='Delete')erase();
    else if(k==='Escape')$('reset').click();
    else if(k==='+'||k==='=')$('more').click();
    else if(k==='-')$('less').click();
    else if(k===' '&&e.target===document.body){unlock();play();}
    else return;
    e.preventDefault();
  });
  window.addEventListener('boopland:languagechange',()=>{
    setup();render();if(modal)show(modal,albumWorld);
  });
  const suspend=()=>{pause();controls();if(audio?.state==='running')audio.suspend().catch(()=>{});};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  window.addEventListener('blur',()=>{if(running)suspend()});
  window.addEventListener('pagehide',suspend);
  new ResizeObserver(([entry])=>{
    const rect=entry.contentRect;
    $('boards').classList.toggle('wide',rect.width>rect.height*1.68);
  }).observe($('boards'));
  openLevel(window.BooplandFeed?.pick(levels.length) ?? (Number.isInteger(store.id)&&levels[store.id]?store.id:0));
})();
