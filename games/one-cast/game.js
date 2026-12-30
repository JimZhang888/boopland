(() => {
  'use strict';
  const $=id=>document.getElementById(id), t=(key,values)=>BooplandI18n.t('fishing.'+key,values);
  const {Expedition,places,skies,habits,patterns,shoals,species,habitat,tasks,tours,cleanBook,report}=Waters;
  const number=n=>n.toLocaleString(BooplandI18n.language,{maximumFractionDigits:2});
  const KEY='boopland-one-cast-v1', scene=new FishingArt.Scene($('lake-art'));
  let book, canSave=true, sound=false,audio=null,raf=0,lastTime=0,lastPaint=-Infinity;
  let dialogKind='',beforeDialog=false,device='',tip='',selected=0,stamps=[],next=false;
  try {book=cleanBook(JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(KEY)));}
  catch {book=cleanBook(null);}
  const free=new Expedition();
  free.choose(book.area,book.weather,book.spot);free.rig=book.rig;
  let game=book.run?Waters.enter(book.run):free;
  const traditional=new OneCast.Game();
  function persist(){
    try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(KEY,JSON.stringify(book));canSave=true;}catch{canSave=false;}
  }
  const classic=()=>!(game instanceof Expedition);
  const ready=()=>['idle','result'].includes(game.state);
  const icons=['☀','☂','≋'];
  const spotName=s=>t(['near','middle','deep'][s]);
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const done=(steps,i)=>book.orders[i]===(1<<steps.length)-1;
  const where=([a,w,s])=>[t(places[a]),t(skies[w]),spotName(s)].join(' · ');
  const goalText=key=>t(key||'caught');
  const details=i=>[t(species[i].id),t(habits[patterns[i]])].join(' · ');
  const thumb=Specimens.thumb;
  const hot=$('action');
  const spots=[...document.querySelectorAll('.spot')];
  function label(id,value){$(id).querySelector('span').textContent=value;}
  function play(kind) {
    if(!sound || document.hidden || game.paused) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if(audio.state==='suspended') audio.resume().catch(()=>{});
      const notes=kind==='bite'?[660,880]:kind==='catch'?[523,659,784]:kind==='miss'?[260,210]:[390];
      notes.forEach((freq,i)=>{const osc=audio.createOscillator(),gain=audio.createGain(),when=audio.currentTime+i*.09;osc.type='sine';osc.frequency.setValueAtTime(freq,when);gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(.045,when+.015);gain.gain.exponentialRampToValueAtTime(.001,when+.2);osc.connect(gain);gain.connect(audio.destination);osc.start(when);osc.stop(when+.22);});
    } catch { sound=false; syncSound(); }
  }
  function syncSound(){ $('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',t(sound?'soundOff':'soundOn'));$('sound-wave').setAttribute('d',sound?'M16 8q6 4 0 8m3-11q9 7 0 14':'m16 9 5 6m0-6-5 6'); }


  function collection(){
    $('discovered').textContent=Object.keys(book.fish).length+'/16';
    $('fulfilled').textContent=tasks.filter(done).length+'/12';
    $('trophies').textContent=book.run?(Math.min(book.run.log.length+1,tours[book.run.id].route.length)+'/'+tours[book.run.id].route.length):'★ '+book.medals.reduce((n,m)=>n+m.stars,0);
    $('fish-grid').innerHTML=species.map((f,i)=>'<button data-fish="'+i+'" class="'+(book.fish[f.id]?'found':'')+'" aria-label="'+t(f.id)+'">'+thumb(i)+'</button>').join('');
  }
  function showStatus(title,note,action){
    for(const [id,str] of [['status-title',title],['status-note',note],['action-label',action]]){
      if($(id).textContent!==str)$(id).textContent=str;
    }
  }
  function meter(){
    const fight=game.state==='fight',bite=game.state==='bite';
    const pct=Math.round(fight?game.progress:bite?game.remaining*100:0);
    $('timing-fill').style.width=pct+'%';
    $('timing-track').setAttribute('aria-valuenow',pct);
    $('percent').textContent=pct+'%';
    if(!fight)return;
    const v=game.tension,center=game.center, radius=game.radius;
    $('unbent').style.left=(v-game.flex)+'%';
    $('unbent').hidden=Math.abs(game.flex)<1;
    $('zone').style.left=center-radius+'%';$('zone').style.width=2*radius+'%';
    $('needle').style.left=v+'%';$('line').setAttribute('aria-valuenow',Math.round(v));
    const danger=game.strain>0 && (v<10||v>90);
    const hint=danger?(v<10?'low':'high'):v<center-radius?'hold':v>center+radius?'letGo':
      game.pulse===2?'surf':game.pulse===1?'soon':'steadyLine';
    $('line').classList.toggle('danger',danger);
    const status=hint+Boolean(game.lean);
    if(status!==tip){
      tip=status;
      showStatus(t(hint),game.lean?t('flexTip'):t('guide')+' ↔',t(['letGo','high','surf'].includes(hint)?'letGo':'hold'));
    }
    hot.classList.toggle('alert',['letGo','high','surf'].includes(hint));
    hot.classList.toggle('pull',game.held);
  }
  function update(){
    const g=game,s=g.state,r=g.result,run=book.run, old=classic(),fight=s==='fight',bite=s==='bite';
    const summary=run&&report(run), tour=run&&tours[run.id];
    document.body.dataset.phase=s;tip='';
    $('map').disabled=!ready()||!!run;
    $('weather').disabled=old?!['waiting','casting'].includes(s):!ready()||!!run;
    $('rig').disabled=!ready()||old||!!summary?.done;
    label('map',t(old?'classic':places[g.area]));
    label('weather',old?t('lure'):icons[g.weather]+' '+t(skies[g.weather]));
    label('rig',old?t('classicReel'):t(g.rig?'fast':'soft'));
    $('spots').hidden=old||!ready()||g.paused;
    if(!old)spots.forEach((button,i)=>{
      const f=shoals[g.area][g.weather][i];
      button.setAttribute('aria-pressed',String(i===g.spot));
      button.dataset.number=i+1;
      button.classList.toggle('flag',!!run&&i===Waters.flag(run));button.title=spotName(i)+' · '+details(f);
      button.setAttribute('aria-label',button.title);
    });
    $('score').textContent=number(g.score);$('caught').textContent=number(g.caught);
    $('streak').textContent=number(g.streak);$('best').textContent=number(run?book.medals[run.id].score:book.best);
    $('pause-overlay').hidden=!g.paused;$('pause').setAttribute('aria-pressed',String(g.paused));
    $('pause').setAttribute('aria-label',t(g.paused?'resume':'pause'));
    $('pause-shape').setAttribute('d',g.paused?'m8 4 12 8-12 8Z':'M8 5v14M16 5v14');
    $('meter').hidden=!fight&&!bite;$('line').hidden=!fight;
    $('timing-track').setAttribute('aria-label',t(fight?'progress':'biteTime'));
    hot.disabled=g.paused||s==='casting';
    hot.classList.toggle('alert',bite);hot.classList.toggle('pull',fight&&g.held);
    let banner='';
    if(run)banner=(summary.done?stars(summary.stars):Math.min(run.log.length+(next?0:1),tour.route.length)+'/'+tour.route.length)+' · '+t('caught')+' '+summary.hits+'/'+tour.quota+' · '+goalText(tour.goal)+' '+summary.n+'/'+tour.count;
    if(run&&!summary.done&&!next&&s==='idle')banner+=' · ⚑ '+(Waters.flag(run)+1)+' +250';
    if(s==='idle'&&summary?.done){
      showStatus(t(tour.name),stars(summary.stars)+' · '+number(summary.score),t('summary'));
    }else if(s==='idle'){
      showStatus(old?t('idleTitle'):spotName(g.spot)+' · '+t(species[g.target].id),
        old?t('idleNote'):t(habits[g.habit])+' · '+t('pick'),t('cast'));
    }else if(s==='casting')showStatus(t('castingTitle'),t('castingNote'),t('casting'));
    else if(s==='waiting')showStatus(t('waitingTitle'),t('waitingNote'),t('waiting'));
    else if(bite)showStatus(t('biteTitle'),t(old?'biteNote':'guide'),t(old?'reel':'hook'));
    else if(s==='result'){
      const action=t(next?(summary.done?'summary':'next'):'again');
      if(r.type==='catch'){
        showStatus((r.perfect?'★ ':'')+t(r.fish)+(r.fresh?' · '+t('newFish'):''),
          number(r.weight)+' kg · +'+number(r.points)+' · ×'+number(r.multiplier)+(old?'':' · ◎ '+r.quality+'%'+(r.ride?' ≋✓':'')+(r.bonus?' ⚑':'')),action);
        if(!run)banner=stamps.length?'✓ '+t('orders')+' '+stamps.map(i=>'#'+(i+1)).join(' '):(r.perfect?t('perfect')+' ×1.5':t('catchTitle',{fish:t(r.fish)}));
      }else showStatus(t(r.reason+'Title'),t(r.reason+'Note'),action);
    }
    $('spots').hidden||=next;
    game.finishedStop=next;
    $('flash').hidden=!banner||g.paused;$('flash').textContent=banner;
    $('save-state').textContent=t(canSave?'saved':'memoryOnly');
    $('new-trip').lastElementChild.textContent=t(run?'retry':'newTrip');
    syncSound();meter();scene.draw(g);startLoop();
  }
  let landedAt=-Infinity,dialogPress=null;
  function handle(result){
    if(!result)return;
    if(result==='catch'||result==='miss'){
      landedAt=performance.now();release();stamps=Waters.record(book,game);next=!!book.run;
      persist();collection();
    }
    if(['cast','bite','catch','miss'].includes(result))play(result==='cast'&&!classic()?'bite':result);
    update();
    if(next&&report(book.run).done)openDialog('summary');
  }
  function act(){
    if(dialogKind||game.paused)return;
    if(game.state==='result'&&performance.now()-landedAt<190)return;
    if(next){
      if(report(book.run).done)return openDialog('summary');
      const rig=game.rig;
      game=Waters.enter(book.run);game.rig=rig;next=false;collection();update();return;
    }
    handle(game.press());
    if(game.state==='fight')meter();
  }
  function release(){
    device='';game.release?.();hot.classList.remove('pull');
  }
  function setPaused(value){
    game.paused=value;lastTime=0;
    if(value){
      release();
      if(raf)cancelAnimationFrame(raf);raf=0;
      if(audio?.state==='running')audio.suspend().catch(()=>{});
    }else{
      if(sound&&audio?.state==='suspended')audio.resume().catch(()=>{});
      startLoop();
    }
    update();
  }
  function choose(a,w,s){
    if(!ready()||next||book.run)return;
    if(classic())switchStyle();
    game.choose(a,w,s);
    Object.assign(book,{area:a,weather:w,spot:s});persist();update();
  }
  function switchStyle(){
    const other=classic()?free:traditional;
    other.state='idle';other.result=null;
    Object.assign(other,{score:game.score,caught:game.caught,streak:game.streak,paused:game.paused,clock:game.clock});
    game=other;
  }
  function changeRig(){
    if(!ready()||classic())return;
    game.rig=1-game.rig;
    if(!book.run){book.rig=game.rig;persist();}
    update();
  }
  function startTour(id){
    if(classic())switchStyle();
    book.run={id,log:[]};game=Waters.enter(book.run);game.paused=true;
    next=false;persist();collection();beforeDialog=false;closeDialog();
  }
  function finishTour(){
    book.run=null;game=free;game.paused=true;game.choose(game.area,game.weather,game.spot);stamps=[];next=false;persist();collection();beforeDialog=false;closeDialog();
  }
  function button(cmd,body,style=''){return '<button class="'+style+'" data-cmd="'+cmd+'">'+body+'</button>';}
  function destination(route,key=''){
    return button('go-'+route.join('-'),thumb(shoals[route[0]][route[1]][route[2]])+
      '<span>'+t(species[shoals[route[0]][route[1]][route[2]]].id)+(key?' · '+t(key):'')+'<small>'+where(route)+'</small></span>'+(ready()&&!book.run?' ↗':''),'destination');
  }
  function renderDialog(){
    let title=dialogKind,html='';
    const run=book.run, canJump=ready()&&!run;
    if(dialogKind==='help'){
      title='help';
      html='<div class="sample">'+thumb(4)+'<span>! → ▏ ▰ ▕ → ✓</span></div><ol>'+['how1','how2','flexRule','how3','how4','rule4','how5','rule5','how6'].map(key=>'<li>'+t(key)+'</li>').join('')+'</ol>';
    }else if(dialogKind==='map'){
      html=places.map((key,a)=>'<section class="area"><h3>'+t(key)+'</h3>'+skies.map((sky,w)=>button('place-'+a+'-'+w,icons[w]+' '+t(sky)+'<span>'+shoals[a][w].map(thumb).join('')+'</span>',!classic()&&a===game.area&&w===game.weather?'active':'')).join('')+'</section>').join('');
      html+='<p>'+t('weatherTip')+'</p>'+button('classic',t('classic')+' · '+t('classicReel'));
    }else if(dialogKind==='album'){
      title='collection';
      html='<p>'+t('best')+' '+number(book.best)+' · '+t(canSave?'saved':'memoryOnly')+'</p>'+
        (Object.keys(book.fish).length===16?'<p>★ '+t('complete')+'</p>':'')+
        '<div class="album">'+species.map((f,i)=>button('fish-'+i,thumb(i)+t(f.id)+'<small>'+t(f.rarity)+' · '+(book.fish[f.id]?number(book.fish[f.id].weight)+' kg':'?')+'</small>',book.fish[f.id]?'active':'')).join('')+'</div>'+
        button('reset',t(run?'retry':'newTrip'),'wide');
    }else if(dialogKind==='fish'){
      const f=species[selected],item=book.fish[f.id];title=f.id;
      html='<div class="portrait">'+thumb(selected)+'</div><h3>'+t(f.rarity)+' · '+t(habits[patterns[selected]])+' · +'+f.points+'</h3><p>'+f.min+' – '+f.max+' kg · '+(item?t('fishRecord',{count:number(item.count),weight:number(item.weight)}):t('unknown'))+'</p>'+
        habitat(selected).map(route=>destination(route)).join('')+button('album','← '+t('album'),'wide');
    }else if(dialogKind==='orders'){
      html='<p>'+t('auto')+'</p>'+tasks.map((steps,i)=>'<section class="order"><h3>'+ (done(steps,i)?'✓ ':'')+t('orders')+' '+(i+1)+' · '+t(places[steps[0][0]])+'</h3>'+
        steps.map(([a,w,s,key],j)=>'<div class="ticket"><b>'+((book.orders[i]&(1<<j))?'✓':'○')+'</b>'+destination([a,w,s],key)+'</div>').join('')+'</section>').join('');
    }else if(dialogKind==='tours'){
      html='<p>'+t('medalRule')+' '+t('flags')+'</p>'+tours.map((tour,i)=>button('race-'+i,'<strong>'+(i+1)+' · '+t(tour.name)+'</strong><span>'+stars(book.medals[i].stars)+'</span><small>'+t('caught')+' '+tour.quota+'/'+tour.route.length+' · '+goalText(tour.goal)+' '+tour.count+' · '+tour.score+' '+t('score')+'</small>','race')).join('');
    }else if(['race','running','summary'].includes(dialogKind)){
      const id=run?run.id:selected,tour=tours[id],info=run&&report(run);title=tour.name;
      const medal=book.medals[id];
      if(info)html='<h2 class="grade">'+(info.done?(info.stars?stars(info.stars):t('failed')):t('tours'))+' · '+number(info.score)+'</h2>';
      const criteria=[[info?.hits,tour.quota,t('caught')],[info?.n,tour.count,goalText(tour.goal)],[info?.score,tour.score,t('score')]];
      if(info?.done){
        html+='<div class="haul">'+run.log.map(x=>x.fish?thumb(Waters.index(x.fish)):'<span>×</span>').join('')+'</div>';
      }
      if(!info?.done)html+='<p>'+t('medalRule')+' '+t('flags')+'</p>';
      html+=criteria.map(([n,k,name])=>'<div class="goal"><b>'+(n>=k?'✓':'☆')+' '+name+'</b> '+(info?n+' / ':'')+k+'</div>').join('')+
        '<p>'+t('best')+' '+number(medal.score)+' · '+stars(medal.stars)+'</p>';
      if(!run)html+=button('start',t('start'),'primary wide');
      else if(info.done)html+=button('retry',t('retry'),'primary')+' '+button('leave',t('free'));
      else html+=button('resume',t('resume'),'primary')+' '+button('quit',t('quit'))+' '+button('reset',t('retry'));
      html+='<ol>'+tour.route.map(([a,w],i)=>{
        const x=run?.log[i];
        return '<li>'+t(places[a])+' · '+icons[w]+' '+t(skies[w])+(x?(x.fish&&x.spot===+Waters.flags[id][i]-1?' ⚑✓':''):' ⚑ '+Waters.flags[id][i]+' +250')+(x?(x.fish?' · '+t(x.fish)+' +'+x.points:' ×'):'')+'</li>';
      }).join('')+'</ol>';
    }else{
      title=run?(dialogKind==='quit'?'quit':'retry'):'newTitle';
      html='<p>'+t(run?'lost':'newNote')+'</p>'+button('resume',t('keepTrip'))+' '+button(run?(dialogKind==='quit'?'leave':'retry'):'fresh',t(run?title:'confirmNew'),'primary');
    }
    $('dialog-title').textContent=t(title);
    $('dialog-body').innerHTML=html;
    if(!canJump)$('dialog-body').querySelectorAll('.destination,.race').forEach(b=>b.disabled=true);
  }
  function page(kind){
    dialogPress=null;dialogKind=kind;renderDialog();$('dialog-body').scrollTop=0;
    if($('dialog').open)$('close-dialog').focus();
  }
  function openDialog(kind){
    if(dialogKind)return;
    beforeDialog=game.paused;setPaused(true);
    page(kind);$('dialog').showModal();$('dialog-body').scrollTop=0;
  }
  function closeDialog(){$('dialog').close();resumeDialog();}
  // Native close events arrive on a later task. Accept a key as soon as the panel is gone.
  function resumeDialog(){
    if(!dialogKind||$('dialog').open)return;
    dialogKind='';setPaused(beforeDialog||document.hidden);
    if(!game.paused)hot.focus({preventScroll:true});
  }
  $('dialog').addEventListener('close',resumeDialog);
  // The final reel can end under the results panel. Require a new press on
  // the intended control, even if the browser delivers the old click late.
  const dialogTarget=e=>e.target.closest('button')||e.target;
  $('dialog').addEventListener('pointerdown',e=>{dialogPress=dialogTarget(e);});
  $('dialog').addEventListener('pointercancel',()=>{dialogPress=null;});
  $('dialog').addEventListener('click',e=>{
    const origin=dialogPress,target=dialogTarget(e);
    dialogPress=null;
    if(dialogKind==='summary'&&e.detail&&origin!==target)return;
    if(target===$('close-dialog'))return closeDialog();
    if(origin===$('dialog')&&e.target===$('dialog')){
      const r=$('dialog').getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();
    }
    const cmd=e.target.closest('[data-cmd]')?.dataset.cmd;
    if(!cmd)return;
    const [key,...args]=cmd.split('-'), [i,w,s]=args.map(Number);
    switch(key){
      case 'resume':closeDialog();break;
      case 'fish':case 'race':selected=i;page(key);break;
      case 'go':case 'place':choose(i,w,s||0);closeDialog();break;
      case 'classic':if(!classic())switchStyle();closeDialog();break;
      case 'start':startTour(selected);break;
      case 'retry':startTour(book.run.id);break;
      case 'leave':finishTour();break;
      case 'fresh':
        game.reset();traditional.reset();
        if(!classic()){game.choose(book.area,book.weather,book.spot);game.rig=book.rig;}
        stamps=[];beforeDialog=false;closeDialog();break;
      default:page(key);
    }
  });
  $('help').onclick=()=>openDialog('help');
  $('journal').onclick=()=>openDialog('album');
  $('fish-grid').onclick=e=>{
    const b=e.target.closest('button');
    if(b){selected=+b.dataset.fish;openDialog('fish');}
  };
  $('orders').onclick=()=>openDialog('orders');
  $('tours').onclick=()=>openDialog(book.run?'running':'tours');
  $('new-trip').onclick=()=>openDialog('reset');
  $('pause').onclick=()=>setPaused(!game.paused);
  $('resume').onclick=()=>{setPaused(false);hot.focus();};
  $('sound').onclick=()=>{sound=!sound;if(sound)play('cast');else if(audio)audio.suspend().catch(()=>{});syncSound();};
  $('map').onclick=()=>openDialog('map');
  $('weather').onclick=()=>{
    if(classic()){
      if(game.paused)return;
      game.state='bite';game.elapsed=0;handle('bite');
    }else choose(game.area,(game.weather+1)%3,game.spot);
  };
  $('rig').onclick=changeRig;
  function select(i){
    if(!ready()||classic()||next||game.paused)return;
    if(book.run){game.choose(game.area,game.weather,i);update();}
    else choose(game.area,game.weather,i);
    hot.focus({preventScroll:true});
  }
  spots.forEach((b,i)=>b.onclick=()=>select(i));
  let originX=0;
  hot.onpointerdown=e=>{
    if(device||e.button!==0||!e.isPrimary)return;
    device=e.pointerId;originX=e.clientX;hot.setPointerCapture(e.pointerId);act();
  };
  hot.onpointermove=e=>{
    if(device!==e.pointerId)return;
    const dx=e.clientX-originX;
    game.tilt?.(Math.sign(dx)*Math.max(0,Math.abs(dx)-7)/50);
  };
  const end=e=>{if(device===e.pointerId)release();};
  hot.onpointerup=end;hot.onpointercancel=end;hot.onlostpointercapture=end;
  hot.oncontextmenu=e=>e.preventDefault();
  hot.onclick=e=>{if(!e.detail&&!e.pointerType){act();release();}};
  document.addEventListener('keydown',e=>{
    if(dialogKind||e.ctrlKey||e.metaKey||e.altKey)return;
    if((e.code==='ArrowLeft'||e.code==='ArrowRight')&&game.held){
      e.preventDefault();game.tilt(e.code==='ArrowLeft'?-1:1);
    }else if(e.code==='Space'||e.code==='Enter'&&e.target===hot){
      if(e.target.closest('button,a')&&e.target!==hot)return;
      e.preventDefault();if(e.repeat||device)return;
      if(game.paused)setPaused(false);
      else{device=e.code;act();}
    }else if(!e.repeat&&['KeyP','Escape'].includes(e.code)){
      e.preventDefault();setPaused(!game.paused);
      if(!game.paused)hot.focus();
    }else if(/^Digit[123]$/.test(e.code))select(+e.code.slice(-1)-1);
  });
  document.addEventListener('keyup',e=>{
    if(e.code===device)release();
    if((e.code==='ArrowLeft'&&game.lean<0)||(e.code==='ArrowRight'&&game.lean>0))game.tilt(0);
  });
  window.addEventListener('boopland:languagechange',()=>{collection();update();if(dialogKind)renderDialog();});
  function stop(){if(dialogKind)beforeDialog=true;setPaused(true);}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('blur',stop);window.addEventListener('pagehide',stop);
  function frame(now){
    raf=0;
    const dt=lastTime?now-lastTime:0;lastTime=now;
    handle(game.tick(dt));
    if(!game.paused&&!document.hidden){
      const active=!ready();
      if(now-lastPaint>=(active?15:32)){
        scene.draw(game);if(active)meter();lastPaint=now;
      }
      startLoop();
    }
  }
  function startLoop(){
    if(raf||game.paused||document.hidden||!scene.loaded)return;
    if(ready()&&scene.motion.matches){lastTime=0;return;}
    raf=requestAnimationFrame(frame);
  }
  scene.motion.addEventListener?.('change',()=>{scene.draw(game);startLoop();});
  new ResizeObserver(()=>{scene.resize();scene.draw(game);}).observe($('scene'));
  persist();collection();update();
  FishingArt.ready.then(()=>{
    scene.loaded=true;scene.draw(game);
    if(book.run&&report(book.run).done){next=true;openDialog('summary');}
    else startLoop();
  }).catch(()=>{ /* The shared loader displays retry and back. */ });
})();
