(() => {
  'use strict';
  const E=window.MoonPalace,I=window.BooplandI18n,$=s=>document.querySelector(s),KEY='boopland-xiaomei-witch-palace-v1';
  const t=(key,values)=>I.t('palace.'+key,values),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const symbols=['☾','✧','❀','♧','◇','☀'];
  let book=E.fresh(),saveOK=true;
  try{book=E.restore(localStorage.getItem(KEY));}catch{saveOK=false;}
  let view='',viewArg=null,selected=null,hintText='',sound=false,audio=null,lastFocus=null,walking=null,heroX=24,face=1,raf=0,walkToken=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sprite=new Image(),canvas=$('#sprite'),ctx=canvas.getContext('2d');
  // Source rectangles measured from the final atlas alpha bounds. Feet share a pivot.
  const frames=[[37,77,275,487],[386,77,207,487],[695,76,193,489],[999,75,214,490],[38,704,275,495],[376,703,205,496],[698,703,193,495],[1009,702,213,496]];
  sprite.onload=()=>drawHero(2);sprite.src='assets/xiaomei-walk.png';
  function save(){try{localStorage.setItem(KEY,JSON.stringify(book));saveOK=true;}catch{saveOK=false;}$('#save-status').textContent=t(saveOK?'saved':'saveFailed');$('#save-status').classList.toggle('warning',!saveOK);}
  function room(){return E.levels[book.room];}function record(){return book.rooms[book.room];}
  function done(){return E.complete(room(),record());}
  function message(key,values){$('#message').textContent=t(key,values);}
  function beep(win=false){if(!sound||document.hidden)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=win?784:440;g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.17);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.18);}catch{}}
  function drawHero(frame){
    ctx.clearRect(0,0,canvas.width,canvas.height);if(!sprite.complete||!sprite.naturalWidth)return;
    const [sx,sy,w,h]=frames[frame];ctx.save();if(face<0){ctx.translate(canvas.width,0);ctx.scale(-1,1);}
    const dh=canvas.height*.94,dw=dh*w/h;
    ctx.drawImage(sprite,sx,sy,w,h,(canvas.width-dw)/2,canvas.height-dh,dw,dh);ctx.restore();
  }
  function stopWalk(){walkToken++;walking=null;cancelAnimationFrame(raf);drawHero(2);}
  function walk(to,callback){
    stopWalk();to=Math.max(9,Math.min(93,to));const from=heroX;face=to>=from?1:-1;const token=walkToken;
    const duration=reduced.matches?0:Math.max(180,Math.min(1000,Math.abs(to-from)*16));
    if(!duration){heroX=to;$('#hero').style.left=to+'%';drawHero(2);callback?.();return;}
    walking={from,to,start:performance.now(),duration};
    function frame(time){if(!walking||token!==walkToken)return;const elapsed=Math.max(0,time-walking.start),p=Math.min(1,elapsed/duration);heroX=from+(to-from)*p;$('#hero').style.left=heroX+'%';drawHero(Math.floor(elapsed/90)%8);if(p<1)raf=requestAnimationFrame(frame);else{walking=null;drawHero(2);callback?.();}}
    raf=requestAnimationFrame(frame);
  }
  function objective(){const r=record(),l=room();if(done())return 'ready';if(r.installed)return 'shrine';if(r.combined)return 'needRelic';if(r.pieces===(1<<l.pieces)-1)return 'needCombine';return 'needRelic';}
  function renderScene(){
    const l=room(),r=record(),n=book.rooms.filter((v,i)=>E.complete(E.levels[i],v)).length;
    document.title=t('title');I.apply();$('#sound').textContent=t(sound?'soundOn':'soundOff');$('#sound').setAttribute('aria-label',t(sound?'soundOn':'soundOff'));
    $('#act-label').textContent=t('act',{n:l.act+1})+' · '+t('act'+l.act);$('#act-title').textContent=t('act'+l.act);$('#room-name').textContent=t('room'+book.room);$('#progress').textContent=t('progress',{n});$('#room-counter').textContent=String(book.room+1).padStart(2,'0')+' / 24';
    $('#story-text').textContent=t(done()?'memory'+book.room:book.room?'memory'+(book.room-1):'intro');
    $('#backdrop').style.backgroundPosition=['0% 0%','0% 100%','100% 100%','100% 0%'][l.act];
    $('#scene').dataset.room=book.room;$('#scene').dataset.complete=String(done());
    const shift=[0,5,-5,3,-3,0][book.room%6];$('.clue').style.left=(18+shift)+'%';$('.moon').style.left=(36+shift)+'%';$('.shrine').style.left=(62-shift/2)+'%';
    $('.star').hidden=l.pieces<2;$('.moon').classList.toggle('found',!!(r.pieces&1));$('.star').classList.toggle('found',!!(r.pieces&2));$('.door').classList.toggle('open',done());
    $('.shrine .prop').textContent={lights:'☀',runes:'◎',water:'⚗',order:'▤',path:'◇',balance:'⚖'}[l.puzzles[Math.min(E.phase(l,r),l.puzzles.length-1)].type];
    $('.actionbar [data-object="relic"]').querySelector('span:last-child').textContent=t(l.pieces===2&&(r.pieces&1)&&!(r.pieces&2)?'relic2':'relic');
    $('#objective').textContent=r.combined&&!r.installed?t('shrine'):r.installed&&!done()?t('phase',{n:E.phase(l,r)+1,total:l.puzzles.length}):t(objective());
    $('#bag-items').innerHTML=r.installed?'<span class="item" title="'+esc(t('installed'))+'">✓</span>':r.combined?'<span class="item" title="'+esc(t('assembled'))+'">⚿</span>':Array.from({length:l.pieces},(_,i)=>'<span class="item '+((r.pieces&(1<<i))?'':'empty')+'" title="'+esc(t(i?'relic2':'relic'))+'">'+(i?'✧':'☾')+'</span>').join('')+(l.pieces===2&&r.pieces===3?'<button data-action="combine">'+esc(t('combine'))+'</button>':'');
    $('#primary').textContent=t(done()?'enter':r.combined||r.installed?'shrine':r.pieces===3?'combine':'note');$('#save-status').textContent=t(saveOK?'saved':'saveFailed');$('#save-status').classList.toggle('warning',!saveOK);
    if(!$('#message').textContent)message(done()?'ready':book.room===0?'sceneHint':'room'+book.room);
  }
  function collect(which){const l=room(),r=record(),bit=which==='relic2'?2:1;if(bit===2&&l.pieces<2)return;if(r.pieces&bit){message(r.combined?'shrine':'missing');return;}r.pieces|=bit;if(l.pieces===1)r.combined=true;save();renderScene();message('collected');beep();}
  function combine(){const r=record();if(room().pieces===2&&r.pieces===3){r.combined=true;save();renderScene();message('assembled');beep(true);}else message('missing');}
  function interact(object){
    if(object==='relic'&&(record().pieces&1)&&room().pieces===2&&!(record().pieces&2))object='relic2';
    const target=$('.hotspot[data-object="'+object+'"]'),sceneRect=$('#scene').getBoundingClientRect(),rect=target.getBoundingClientRect();
    walk((rect.x+rect.width/2-sceneRect.x)/sceneRect.width*100,()=>{
      if(object==='relic'||object==='relic2'){collect(object);return;}
      if(object==='note'){record().clue=true;save();open('clue');return;}
      if(object==='gate'){if(done())advance();else message('locked');return;}
      if(object==='shrine'){
        if(done()){open('memory',book.room);return;}const r=record();if(!r.combined){message(r.pieces===3?'needCombine':'needRelic');return;}
        if(!r.installed){r.installed=true;save();renderScene();message('installed');}
        open('puzzle');
      }
    });
  }
  function advance(){stopWalk();if(!done()){message('locked');return;}if(book.room===23){open('ending');return;}book.room++;heroX=18;$('#hero').style.left='18%';$('#message').textContent='';save();renderScene();close();}
  function close(){view='';viewArg=null;selected=null;hintText='';$('#dialog').close();lastFocus?.isConnected&&lastFocus.focus();}
  function open(type,arg=null){if(!$('#dialog').open)lastFocus=document.activeElement;view=type;viewArg=arg;selected=null;hintText='';renderDialog();if(!$('#dialog').open)$('#dialog').showModal();$('#close').focus();}
  const btn=(action,label,cls='',attrs='')=>'<button data-action="'+action+'" class="'+cls+'" '+attrs+'>'+esc(label)+'</button>';
  function puzzleContext(){if(viewArg?.trial!==undefined){const l=E.trials[viewArg.trial],r=book.trials[l.id];return {p:l.puzzle,a:r.attempt,trial:l.id};}const l=room(),r=record(),phase=Math.min(E.phase(l,r),l.puzzles.length-1);r.phases[phase]??=E.freshPuzzle();return {p:l.puzzles[phase],a:r.phases[phase],phase};}
  function ruleKey(type){return 'rule'+type[0].toUpperCase()+type.slice(1);}
  function puzzleBoard(p,s){
    let html='';
    const moveButton=(i,body,cls,attrs='')=>'<button data-move="'+i+'" class="'+cls+'" aria-label="'+esc(t('hintCell',{n:i+1}))+'" '+attrs+'>'+body+'</button>';
    if(p.type==='lights')return '<div class="grid-board">'+s.map((v,i)=>moveButton(i,(v?'☀':'☾'),'cell '+(v?'lit':''),'aria-pressed="'+!!v+'"')).join('')+'</div>';
    if(p.type==='runes')return s.map((v,i)=>moveButton(i,'<small class="cell-number">'+(i+1)+'</small>'+symbols[v],'cell rune-cell')).join('');
    if(p.type==='water')return s.map((v,i)=>moveButton(i,'<span class="liquid" style="height:'+v/p.caps[i]*100+'%"></span><span>'+String.fromCharCode(65+i)+' · '+p.caps[i]+'</span><b>'+v+'</b><span>'+t('target')+' '+p.target[i]+'</span>','bottle '+(selected===i?'selected':''),'aria-pressed="'+(selected===i)+'"')).join('');
    if(p.type==='order')return '<div class="puzzle-board order-board">'+s.map((v,i)=>'<div class="memory-card">'+symbols[v]+'</div>'+(i<s.length-1?'<button data-move="'+i+'" class="swap" aria-label="'+esc(t('hintSwap',{a:i+1,b:i+2}))+'">⇄</button>':'')).join('')+'</div>';
    if(p.type==='path'){
      const lit=E.litPath(s);return '<div class="path-wrap"><span class="inlet">☾</span><div class="grid-board" style="grid-template-columns:repeat(3,1fr)">'+s.map((v,i)=>{const d=[[1,34,0],[2,68,34],[4,34,68],[8,0,34]].filter(([b])=>v&b).map(([,x,y])=>'M34 34L'+x+' '+y).join(' ');return moveButton(i,'<svg viewBox="0 0 68 68" aria-hidden="true"><path d="'+d+'" stroke="#8b7996" stroke-width="14" fill="none"/><path d="'+d+'" stroke="'+(lit.includes(i)?'#f7d184':'#c3b2cd')+'" stroke-width="7" fill="none"/><circle cx="34" cy="34" r="6" fill="'+(lit.includes(i)?'#fff0c7':'#897195')+'"/></svg>'+(p.fixed?.includes(i)?'<span class="pin">●</span>':''),'path-cell',p.fixed?.includes(i)?'disabled':'');}).join('')+'</div><span class="outlet">✧</span></div>';
    }
    if(p.type==='balance'){const [a,b]=E.torque(p,s);html='<div class="balance-readout">'+a+' '+(a===b?'＝':a>b?'＞':'＜')+' '+b+'</div>';html+=s.map((v,i)=>moveButton(i,'<small>'+String.fromCharCode(65+i)+'</small><b>'+v+'</b><small>× '+p.arms[i]+'</small>','weight '+(selected===i?'selected':''),'aria-pressed="'+(selected===i)+'" style="'+(i===3?'margin-left:12px':'')+'"')).join('');return html+'<div class="beam" style="--tilt:'+Math.max(-6,Math.min(6,(b-a)/2))+'deg"></div>';}
    return html;
  }
  function renderPuzzle(){
    const {p,a,phase,trial}=puzzleContext(),s=E.current(p,a),finished=E.solved(p,s),isTrial=trial!==undefined;
    const target=p.type==='path'?'☾ ··· ✧':p.type==='balance'?'Σ (×) ＝ Σ (×)':p.type==='lights'?'☀ × 9':p.target.map(v=>p.type==='water'?v:symbols[v]).join('   ');
    let controls=finished?btn(isTrial?'retryTrial':'phase',t(isTrial?'retry':'next'),'primary'):btn('undo',t('undo'),'',a.history.length?'':'disabled')+btn('resetPuzzle',t('reset'))+btn('hint',t('hint'));
    if(isTrial)controls+=btn('trials',t('trials'));
    return '<div class="puzzle-layout"><div><div class="puzzle-header"><span>'+esc(isTrial?t('trial',{n:trial+1}):t('phase',{n:phase+1,total:room().puzzles.length}))+'</span><span id="move-count">'+esc(t('moves',{n:a.history.length}))+'</span></div><p class="puzzle-rule">'+esc(t(ruleKey(p.type)))+'</p><div class="target">'+esc(t('target'))+' · '+target+'</div></div><div><div class="puzzle-board" data-type="'+p.type+'">'+puzzleBoard(p,s)+'</div></div></div><p class="puzzle-status" aria-live="polite">'+esc(finished?t('solved')+(isTrial?' · '+'★'.repeat(E.stars(p,a)):''):hintText||(selected!==null?t(p.type==='water'?'source':'selectTwo'):''))+'</p><div class="puzzle-tools">'+controls+'</div>';
  }
  function renderDialog(){
    const d=$('#dialog'),content=$('#dialog-content');d.dataset.view=view;let title='',html='';
    if(view==='welcome'){title=t('title');html='<img class="art-sheet intro-art" src="assets/xiaomei-concept.png" alt="'+esc(t('character'))+'"><p class="prose">'+esc(t('intro'))+'</p><div class="modal-actions">'+btn('start',t('start'),'primary')+'</div>';}
    if(view==='portrait'){title=t('portrait');html='<img class="art-sheet" src="assets/xiaomei-concept.png" alt="'+esc(t('character'))+'"><p class="prose">'+esc(t('character'))+'</p><p class="footer-note">'+esc(t('credits'))+'</p>';}
    if(view==='help'){title=t('help');html='<p class="prose">'+esc(t('helpText'))+'</p><p class="prose">'+esc(t('trialRules'))+'</p>';}
    if(view==='clue'){const l=room(),r=record(),phase=Math.min(E.phase(l,r),l.puzzles.length-1),p=l.puzzles[phase];title=t('note');html='<div class="eyebrow">'+esc(t('room'+book.room))+'</div><p class="memory-prose">'+esc(t(ruleKey(p.type)))+'</p><div class="target">'+esc(t('target'))+' · '+(p.type==='lights'?'☀ ☀ ☀ · ☀ ☀ ☀ · ☀ ☀ ☀':p.target.length?p.target.map(v=>p.type==='water'?v:symbols[v]).join('　'):p.type==='path'?'☾ ··· ✧':'Σ (×) ＝ Σ (×)')+'</div><div class="modal-actions">'+btn('clueToShrine',t('shrine'),'primary')+'</div>';}
    if(view==='map'){title=t('map');for(let act=0;act<4;act++){html+='<h3 class="act-heading">'+esc(t('act'+act))+'</h3><div class="chapter-grid">';for(let i=act*6;i<act*6+6;i++){const completed=E.complete(E.levels[i],book.rooms[i]);html+='<button data-room="'+i+'" class="chapter-card '+(completed?'done ':'')+(i===book.room?'active':'')+'" '+(i>E.unlocked(book)?'disabled':'')+'><b>'+String(i+1).padStart(2,'0')+'</b><span>'+esc(t('room'+i))+(completed?' ✓':'')+'</span></button>';}html+='</div>';}}
    if(view==='trials'){title=t('trials');html='<p class="prose">'+esc(t('trialRules'))+'</p><div class="result-stamp" style="font-size:22px">'+esc(t('stars',{n:book.trials.reduce((n,r)=>n+r.best,0)}))+'</div><div class="chapter-grid">'+E.trials.map((l,i)=>'<button class="chapter-card '+(book.trials[i].best?'done':'')+'" data-trial="'+i+'"><b>'+['☀','✧','♧','▤','◇','⚖'][i%6]+'</b><span>'+esc(t('trial',{n:i+1}))+'<br><small>'+(book.trials[i].best?'★'.repeat(book.trials[i].best):'☆ ☆ ☆')+'</small></span></button>').join('')+'</div>';}
    if(view==='journal'){title=t('book');html='<p class="prose">'+esc(t('intro'))+'</p><div class="journal-list">'+E.levels.filter((l,i)=>E.complete(l,book.rooms[i])).map(l=>'<article><h3>'+esc(t('room'+l.id))+'</h3><p>'+esc(t('memory'+l.id))+'</p></article>').join('')+'</div><div class="modal-actions">'+btn('restart',t('restart'))+'</div>';}
    if(view==='puzzle'){title=t('shrine');html=renderPuzzle();}
    if(view==='memory'){title=t('complete');const n=viewArg??book.room;html='<div class="result-stamp">☾ ✧ ☽</div><div class="eyebrow">'+esc(t('chapter',{n:n+1}))+' · '+esc(t('room'+n))+'</div><p class="memory-prose">'+esc(t('memory'+n))+'</p><div class="modal-actions">'+btn('advance',t('next'),'primary')+btn('close',t('close'))+'</div>';}
    if(view==='ending'){title=t('ending');html='<div class="result-stamp">✧ ☾ ✧</div><p class="prose">'+esc(t(book.ending==='home'?'endingHome':book.ending==='garden'?'endingGarden':'memory23'))+'</p><div class="modal-actions">'+btn('endingHome',t('chooseHome'),'primary')+btn('endingGarden',t('chooseGarden'))+'</div>'+(book.ending?'<p class="footer-note">'+esc(t('allDone'))+'</p><div class="modal-actions">'+btn('trials',t('trials'))+btn('journal',t('book'))+'</div>':'');}
    if(view==='confirm'){title=t(viewArg.kind==='story'?'restart':'reset');html='<p class="prose">'+esc(viewArg.kind==='story'?t('restart')+'?':t('confirmReset'))+'</p><div class="modal-actions">'+btn('confirmReset',t('reset'),'primary')+btn('cancelReset',t('cancel'))+'</div>';}
    $('#dialog-title').textContent=title;content.innerHTML=html;
  }
  function doMove(index){
    if(view!=='puzzle')return;const {p,a,trial}=puzzleContext(),s=E.current(p,a);if(E.solved(p,s))return;
    let action=index;
    if(p.type==='water'||p.type==='balance'){if(selected===null){selected=index;renderDialog();return;}if(selected===index){selected=null;renderDialog();return;}action=p.type==='balance'?[Math.min(selected,index),Math.max(selected,index)]:[selected,index];selected=null;}
    const next=E.move(p,s,action);if(!next){renderDialog();return;}a.history.push(action);hintText='';beep();
    const complete=E.solved(p,next);if(complete){beep(true);if(trial!==undefined)book.trials[trial].best=Math.max(book.trials[trial].best,E.stars(p,a));}
    save();renderScene();
    if(complete&&trial===undefined){if(done())open('memory',book.room);else{message('phase',{n:E.phase(room(),record())+1,total:room().puzzles.length});renderDialog();}}
    else renderDialog();
    if(view==='puzzle'){const focus=$('[data-move="'+index+'"]');focus?.focus({preventScroll:true});}
  }
  function hint(){const {p,a}=puzzleContext(),s=E.current(p,a);if(E.solved(p,s))return;const was=a.hinted;a.hinted=true;save();if(!was){hintText=t('firstHint');renderDialog();return;}const route=E.solve(p,s);if(!route?.length)return;const step=route[0];hintText=Array.isArray(step)?p.type==='water'?t('hintPair',{a:String.fromCharCode(65+step[0]),b:String.fromCharCode(65+step[1])}):t('hintSwap',{a:step[0]+1,b:step[1]+1}):p.type==='order'?t('hintSwap',{a:step+1,b:step+2}):t('hintCell',{n:step+1});renderDialog();}
  function runAction(action){
    if(action==='close'){close();return;}
    if(action==='start'){book.started=true;save();close();renderScene();return;}
    if(action==='combine'){combine();return;}
    if(action==='advance'){advance();return;}
    if(action==='hint'){hint();return;}
    if(action==='undo'){const {a,p}=puzzleContext();if(a.history.length&&!E.solved(p,E.current(p,a))){a.history.pop();selected=null;hintText='';save();renderDialog();}return;}
    if(action==='resetPuzzle'||action==='retryTrial'){const prior=viewArg;open('confirm',{kind:'puzzle',prior});return;}
    if(action==='restart'){open('confirm',{kind:'story'});return;}
    if(action==='cancelReset'){const arg=viewArg;open(arg.kind==='story'?'journal':'puzzle',arg.prior);return;}
    if(action==='confirmReset'){
      const arg=viewArg;if(arg.kind==='story'){const trials=book.trials;book=E.fresh();book.trials=trials;book.started=true;heroX=24;$('#hero').style.left='24%';$('#message').textContent='';save();renderScene();close();return;}
      view='puzzle';viewArg=arg.prior;const {a}=puzzleContext();a.history=[];a.hinted=false;selected=null;hintText='';save();renderDialog();return;
    }
    if(action==='phase'){renderDialog();return;}
    if(action==='clueToShrine'){close();interact('shrine');return;}
    if(action==='endingHome'||action==='endingGarden'){if(!E.complete(E.levels[23],book.rooms[23]))return;book.ending=action==='endingHome'?'home':'garden';save();renderDialog();return;}
    if(['trials','journal','help','portrait','map'].includes(action))open(action);
  }
  document.addEventListener('click',ev=>{
    const object=ev.target.closest('[data-object]');if(object){interact(object.dataset.object);return;}
    const move=ev.target.closest('[data-move]');if(move){doMove(Number(move.dataset.move));return;}
    const action=ev.target.closest('[data-action]');if(action){runAction(action.dataset.action);return;}
    // The scene also has data-room for its current state. Only map buttons navigate.
    const chapter=ev.target.closest('#dialog-content button[data-room]');if(chapter&&view==='map'){const id=Number(chapter.dataset.room);if(id<=E.unlocked(book)){stopWalk();book.room=id;heroX=24;$('#hero').style.left='24%';$('#message').textContent='';save();renderScene();close();}return;}
    const trial=ev.target.closest('[data-trial]');if(trial){open('puzzle',{trial:Number(trial.dataset.trial)});return;}
  });
  $('#scene').addEventListener('click',ev=>{if(ev.target.closest('button'))return;const r=$('#scene').getBoundingClientRect();walk((ev.clientX-r.x)/r.width*100);});
  for(const [id,type]of [['map','map'],['trials','trials'],['journal','journal'],['portrait','portrait'],['help','help']])$('#'+id).onclick=()=>{stopWalk();open(type);};
  $('#primary').onclick=()=>{const r=record();if(done())advance();else if(r.combined||r.installed)interact('shrine');else if(r.pieces===3)combine();else interact('note');};
  $('#sound').onclick=()=>{sound=!sound;renderScene();beep();};$('#close').onclick=close;
  $('#dialog').addEventListener('cancel',ev=>{ev.preventDefault();close();});
  document.addEventListener('keydown',ev=>{if($('#dialog').open)return;if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();walk(heroX+(ev.key==='ArrowLeft'?-9:9));}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopWalk();audio?.suspend();}});
  window.addEventListener('boopland:languagechange',()=>{renderScene();message(done()?'ready':'sceneHint');if(view)renderDialog();});
  window.addEventListener('pagehide',save);
  renderScene();if(!book.started)open('welcome');else message(done()?'ready':'sceneHint');
})();
