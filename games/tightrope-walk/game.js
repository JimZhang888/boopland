(() => {
  'use strict';
  const $=id=>document.getElementById(id), W=RopeWalk,R=RopeRecords;
  const t=(key,values)=>BooplandI18n.t('tightrope.'+key,values);
  const view=RopeArt.mount($('world')), held=new Map(), motion=matchMedia('(prefers-reduced-motion: reduce)');
  const sheet=$('sheet'), action=$('panel-action'), panel=$('panel'), scene=$('scene');
  let openingScores=[];
  const pad=n=>String(n+1).padStart(2,'0'), arrows=['←','◇','→'];
  let s=W.start(window.BooplandFeed?.pick(30) ?? R.current()),mode='ready',helpReturn,mapReturn,selected=s.stage;
  let last=null,bank=0,frame=0,fallStart=0,impulse={},checkpoint,trail=[],rescues=0;
  let total=0,points=0,decimal,finalRun=false;
  const row=i=>R.book.rows[i];
  const mark=m=>arrows[m.side+1];
  const length=m=>Math.floor(m)+' m';
  const stars=n=>[1,2,4].map(bit=>n&bit?'★':'☆').join('');
  const place=i=>i<3?t('stage'+i):t('area'+Math.floor(i/5))+' · '+(1+i%5);
  function put(id,value){
    const el=$(id);if(el.textContent!==value)el.textContent=value;
  }
  function has(side){return Array.from(held.values()).includes(side)||s.time<impulse[side];}
  function reset(){
    held.clear();impulse={};s.plant=0;
    for(const side of ['left','right','brace','stunt'])$(side).classList.remove('pressed');
  }
  function push(id,side){
    if(mode!=='walking')return;
    if(side==='stunt') W.stunt(s);
    else {held.set(id,side);impulse[side]=s.time+.11;}
    $(side).classList.add('pressed');
  }
  function stuntReady(){
    return !s.plant && !s.stride && !s.trick && !s.cool && s.energy>=30 && s.distance>=4 && Math.abs(s.angle)<=12 &&
      s.route.length-s.distance>=s.route.speed*1.6;
  }
  function tip(wind){
    if(mode==='ready')return s.stage<3?t('ready'):t('tip'+Math.floor(s.stage/5));
    if(mode!=='walking')return t('stopped');
    if(Math.abs(s.angle)>=W.warning)return t('danger',{dir:t(s.angle>0?'dirLeft':'dirRight')});
    if(s.spent)return t('tired');
    if(s.plant)return '▮'.repeat(Math.ceil(s.plant*5))+' '+Math.floor(s.plant/1.2*100)+'%';
    if(s.stride)return t('stride')+' '+decimal.format(s.stride)+'s';
    if(s.trick)return t('landing')+' · '+decimal.format(s.trick)+' s';
    if(s.time<s.until)return t(s.notice)+(s.gain?' +'+s.gain+(s.chain>1?'  ·  ◆'+s.chain:''):'');
    const m=s.route.loads[s.passed];
    if(m&&m.at-s.distance<=4.5)return t(m.side?'aim':'centre',{arrow:mark(m)})+' · '+decimal.format(m.at-s.distance)+' m';
    if(s.distance<4&&s.kind==='tour'&&s.stage<3&&s.time>.54)return t('plantHint');
    if(s.distance<4)return s.kind==='practice'?t('practiceInfo'):s.stage<3?t('safe'):t('tip'+Math.floor(s.stage/5));
    if(Math.abs(s.angle)>12)return t('leaning');
    if(wind.phase==='forecast')return t(wind.rain?'wet':wind.twin?'tip3':'counter',{arrow:wind.direction>0?'←':'→'});
    if(s.brace>.5)return t('low');
    if(wind.phase==='gust')return t('counter',{arrow:wind.direction>0?'←':'→'});
    return t(s.tricks<s.route.goal&&stuntReady()?'try':'steady');
  }
  function read(fall=0){
    const wind=W.weather(s), phase=wind.phase==='safe'?'sheltered':wind.phase;
    view.draw(s,wind,mode,fall);
    put('wind-text',(wind.rain?'☂ ':'')+t(phase,{arrow:wind.direction>0?'→':'←'})+(wind.twin?' ×2':''));
    put('forecast',wind.in?decimal.format(wind.in)+'s':'');
    if($('weather').dataset.phase!==phase)$('weather').dataset.phase=phase;
    put('distance',s.kind==='endless'?length(total+s.distance):Math.floor(s.distance)+' / '+length(s.route.length));
    put('timer',decimal.format(s.time)+' s');
    put('angle',Math.round(s.angle)+'°');
    put('energy',Math.floor(s.energy)+'%');
    put('status',tip(wind));
    put('counts','✦ '+s.tricks+'/'+s.route.goal+(s.route.loads.length?'   ◇ '+s.hits+'/'+s.route.loads.length:''));
    put('bonus',s.kind==='endless'?'∞ '+(points+s.bonus):'+'+s.bonus);
    const danger=Math.abs(s.angle)>=W.warning;
    $('balance').style.setProperty('--tilt',Math.max(0,Math.min(100,50+50*s.angle/W.limit))+'%');
    $('balance').style.setProperty('--drift',Math.max(1,Math.min(99,50+50*(s.angle+.42*s.velocity)/W.limit))+'%');
    $('journey').style.setProperty('--progress',100*s.distance/s.route.length+'%');
    $('energy').parentElement.style.setProperty('--energy',s.energy+'%');
    $('energy').parentElement.classList.toggle('empty',s.energy<30);
    $('balance').classList.toggle('danger',danger);
    const target=s.route.loads[s.passed];
    const aim=target&&target.at-s.distance<=4.5?target.side:0;
    if($('balance').dataset.aim!==String(aim))$('balance').dataset.aim=aim;
    $('status').classList.toggle('danger',danger);
    $('status').classList.toggle('good',!danger&&s.time<s.until&&s.gain>0);
    for(const side of ['left','right','brace'])$(side).classList.toggle('pressed',mode==='walking'&&has(side));
    $('stunt').classList.toggle('pressed',!!s.trick);
    $('stunt').classList.toggle('locked',!s.trick&&!stuntReady());
    $('stunt').style.setProperty('--cool',100*(1-s.cool/1.6)+'%');
  }
  function unlocked(i){return !!window.BooplandFeed || !i||row(i-1).medals||row(i).medals;}
  function goal(r,result){
    let i=0;
    const text=t('target',{accuracy:r.accuracy,n:r.goal,m:r.loads.length});
    const aims=r.loads.length?text:text.split('+')[0].trim();
    return result?aims.replace(/★/g,()=>result.medals&(1<<i++)?'★':'☆'):aims;
  }
  function map(){
    const c=Math.floor(selected/5),r=W.routes[selected],book=row(selected);
    put('chapter',(c+1)+' / 6  ·  '+t('area'+c));
    $('prev').disabled=!c;$('more').disabled=c===5;
    $('prev').ariaLabel=t('prev');$('more').ariaLabel=t('more');
    const list=$('itinerary');list.replaceChildren();
    for(let i=c*5;i<c*5+5;i++){
      const el=document.createElement('button'),small=document.createElement('small');
      el.textContent=pad(i);small.textContent=unlocked(i)?stars(row(i).medals):'–';
      el.setAttribute('aria-label',pad(i)+' '+place(i)+' '+stars(row(i).medals));
      el.setAttribute('aria-pressed',String(i===selected));el.dataset.stage=i;
      el.append(small);
      el.onclick=()=>{selected=i;map();list.children[i%5].focus({preventScroll:true});};list.append(el);
    }
    put('preview',place(selected)+' · '+length(r.length)+' · '+GameQuality.t('best')+' '+book.best);
    const sky=Array.from(r.sky).map(c=>('<>()'.includes(c)?'☂':'')+('rR>])'.includes(c)?'→':'←')+('[]()'.includes(c)?'²':'')).join(' ');
    put('track',sky+(r.loads.length?'   |   '+r.loads.map(mark).join(' '):''));
    put('panel-copy',goal(r)+'\n'+t(unlocked(selected)?'practiceInfo':'locked'));
    if(window.BooplandFeed)$('panel-copy').append(' · '+window.BooplandFeed.saveNote);
    action.disabled=!unlocked(selected);
    put('panel-action',t('start'));
  }
  function cells(items){
    $('results').replaceChildren(...items.map(([key,value,info])=>{
      const div=document.createElement('div');
      for(const [tag,text] of [['span',t(key)],['b',value],['small',info]]){
        if(text===undefined)continue;
        const child=document.createElement(tag);child.textContent=text;div.append(child);
      }
      return div;
    }));
  }
  function dialog(focus){
    const end=s.kind==='endless',practice=s.kind==='practice',lastStage=s.stage===29;
    $('picker').hidden=mode!=='map';
    $('free').hidden=mode!=='map';
    $('results').hidden=mode!=='crossed'&&!(mode==='fell'&&end);
    $('menu').hidden=['help','map'].includes(mode);
    $('practice').hidden=$('close').hidden=mode!=='map';
    $('quality-retry').hidden=!['paused','crossed'].includes(mode)&&!(mode==='fell'&&practice);
    action.disabled=false;
    if(mode==='map'){
      put('panel-title',t('map')+' · '+R.book.rows.reduce((sum,r)=>sum+stars(r.medals).split('★').length-1,0)+' / 90 ★');
      map();
    }
    else {
      let title,copy,cta;
      if(mode==='help'){
        title=t('help');copy=t('rules')+'\n\n'+t('guide')+'\n\n'+t('medalGuide');cta='close';
      }else if(mode==='paused'){
        title=t('paused');copy=t('pauseCopy')+'\n'+(end?t('endless')+' · '+length(total+s.distance):goal(s.route));cta='resume';
      }else if(mode==='fell'){
        title=t('fell');copy=t('fallCopy',{distance:length(s.distance)})+'\n'+(s.angle>0?'46° →':'← −46°')+'  ·  '+t(s.energy<18?'tired':'leaning');
        cta=practice?'rewind':'retry';
        if(end){
          title=t('endless');copy=t('lost')+' · '+pad(s.stage);
          cells([['distance',length(total+s.distance)],['show',points+s.bonus],['record',length(R.book.metres),R.book.show+' ✦']]);
        }
      }else if(mode==='crossed'){
        const result=W.reward(s);
        title=practice?GameQuality.t('practice'):t(lastStage&&R.book.rows.every(r=>r.medals)?'finish':'crossed');
        copy=goal(s.route,result)+'\n'+(practice?t('saves',{n:rescues}):lastStage?
          t('total',{score:R.book.rows.reduce((sum,v)=>sum+v.best,0)}):t('next')+' · '+place(s.stage+1)+' · '+length(W.routes[s.stage+1].length));
        if(!practice&&s.stage===2&&openingScores.filter(Boolean).length===3)
          copy+='  ·  Ⅰ–Ⅲ  '+openingScores.reduce((a,b)=>a+b,0);
        cells([['stability',result.stability+'%',decimal.format(result.time)+' s'],['score',result.points,'+'+s.bonus],['show',result.show,practice?undefined:GameQuality.t('best')+' '+row(s.stage).best]]);
        cta=practice?(unlocked(s.stage)?'tour':'practiceAgain'):lastStage?'replay':'next';
      }
      put('panel-title',title);put('panel-copy',copy);put('panel-action',t(cta));
    }
    if(window.BooplandFeed&&mode!=='map')$('panel-copy').append(' · '+window.BooplandFeed.saveNote);
    else if(R.temporary&&mode!=='help')$('panel-copy').append(' · '+t('temporary'));
    $('panel-body').tabIndex=mode==='help'?0:-1;
    if(focus){$('panel-body').scrollTop=0;panel.scrollTop=0;panel.focus({preventScroll:true});}
  }
  function render(focus=false){
    const open=!['walking','ready'].includes(mode);
    sheet.dataset.mode=mode;
    put('place',s.kind==='tour'?place(s.stage):s.kind==='endless'?t('endless'):GameQuality.t('practice'));
    put('stage-no',s.kind==='endless'?'∞ '+pad(s.stage):pad(s.stage)+' / 30');
    put('summary',stars(row(s.stage)?.medals||0)+'   '+GameQuality.t('best')+' '+(row(s.stage)?.best||0)+'    ·    ∞ '+length(R.book.metres)+(R.temporary?' · '+t('temporary'):''));
    $('pause').disabled=!['walking','paused'].includes(mode);
    const key=mode==='paused'?'resume':'pause';
    $('pause').dataset.i18nLabel=$('pause').dataset.i18nTitle='tightrope.'+key;
    $('pause').ariaLabel=$('pause').title=t(key);
    $('pause-icon').setAttribute('href',key==='resume'?'#i-play':'#i-pause');
    $('help').disabled=mode==='help'||mode==='map';
    $('panel-layer').hidden=!open;
    $('timerBox').title=t('time');$('distanceBox').title=t('distance');
    $('counts').title=goal(s.route);
    $('journey').querySelectorAll('b').forEach(el=>el.remove());
    for(const m of s.route.loads){
      const pin=document.createElement('b');
      pin.style.left=100*m.at/s.route.length+'%';
      pin.className=m.side?'streamer':'lamp';$('journey').append(pin);
    }
    $('stunt').title=t('try');$('brace').title=t('low');
    if(open)dialog(focus);
    read(mode==='fell'?1:0);
  }
  function change(next,focus=true){
    cancelAnimationFrame(frame);frame=0;last=null;bank=0;reset();mode=next;render(focus);
    if(mode==='walking')frame=requestAnimationFrame(tick);
    if(mode==='fell'&&!motion.matches){
      fallStart=performance.now();read(0);frame=requestAnimationFrame(fallFrame);
    }
  }
  function fallFrame(now){
    if(mode!=='fell'||document.hidden)return;
    const p=Math.min(1,(now-fallStart)/320);read(p*p);
    if(p<1)frame=requestAnimationFrame(fallFrame);
  }
  const snapshot=()=>({...s,marks:s.marks.slice()});
  function logPractice(){
    if(s.kind!=='practice')return;
    if(!trail.length||s.distance-trail[trail.length-1].distance>=1)trail.push(snapshot());
    if(trail.length>5)checkpoint=trail.shift();
  }
  function settle(){
    if(s.kind==='endless'){
      if(s.status==='crossed'){
        total+=s.route.length;points+=W.reward(s).show;
        R.run(total,points);
        s=W.start(s.stage+1,'endless',Math.min(100,s.energy+20));
        reset();render();return false;
      }
      R.run(total+s.distance,points+s.bonus);finalRun=true;
    }else if(s.kind==='tour'&&s.status==='crossed'){
      const result=W.reward(s);
      if(s.stage<3)openingScores[s.stage]=result.points;
      R.record(s,result);
    }
    change(s.status);return true;
  }
  function tick(now){
    if(mode!=='walking')return;
    if(document.hidden){change('paused');return;}
    if(last!==null)bank+=Math.min(.1,Math.max(0,(now-last)/1000));
    last=now;
    const advanced=bank>=W.dt;
    while(bank>=W.dt){
      W.step(s,Number(has('right'))-Number(has('left')),has('brace'),has('plant'));
      bank-=W.dt;
      if(s.status!=='walking'){if(settle())return;}
      else logPractice();
    }
    if(advanced)read();
    frame=requestAnimationFrame(tick);
  }
  function storeRun(){
    if(s.kind==='endless'&&!finalRun)R.run(total+s.distance,points+s.bonus);
  }
  function begin(i,kind='tour'){
    if(i===0&&kind==='tour')openingScores=[];
    storeRun();total=points=rescues=0;finalRun=false;
    s=W.start(i,kind);checkpoint=snapshot();trail=[];change('walking',false);
  }
  function retry(){begin(s.kind==='endless'?0:s.stage,s.kind);}
  GameQuality.button('quality-retry','retry',retry,action);
  function pause(){
    if(mode==='walking')change('paused');
    else if(mode==='paused'&&!document.hidden)change('walking');
  }
  function openMap(){
    R.read();mapReturn=mode;selected=s.kind==='endless'?R.current():s.stage;change('map');
  }
  function close(){
    const previous=mode==='help'?helpReturn:mapReturn;
    const trigger=mode==='help'?'help':'map';
    change(previous);if(previous==='ready')$(trigger).focus({preventScroll:true});
  }
  action.onclick=()=>{
    if(mode==='help')return close();
    if(mode==='map')return begin(selected);
    if(mode==='paused')return pause();
    if(mode==='fell'){
      if(s.kind!=='practice')return retry();
      s={...checkpoint,marks:checkpoint.marks.slice()};trail=[];rescues++;return change('walking');
    }
    if(mode==='crossed'){
      if(s.kind==='practice')return begin(s.stage,unlocked(s.stage)?'tour':'practice');
      begin((s.stage+1)%30);
    }
  };
  $('start').onclick=()=>begin(s.stage);
  $('free').onclick=$('endless').onclick=()=>begin(0,'endless');
  $('map').onclick=$('menu').onclick=openMap;
  $('prev').onclick=()=>{selected-=5;map();};$('more').onclick=()=>{selected+=5;map();};
  $('practice').onclick=()=>begin(selected,'practice');
  $('close').onclick=close;
  $('pause').onclick=pause;
  $('help').onclick=()=>{helpReturn=mode==='walking'?'paused':mode;change('help');};
  for(const side of ['left','right','brace','stunt']){
    const el=$(side);
    el.onpointerdown=e=>{
      if(e.button!==0||mode!=='walking')return;
      e.preventDefault();el.setPointerCapture(e.pointerId);push('p'+e.pointerId,side);
    };
    for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>{
      if(event!=='lostpointercapture'||e.target===el)held.delete('p'+e.pointerId);
    });
    el.oncontextmenu=e=>e.preventDefault();
    el.onclick=e=>{if(e.detail===0){push('tap',side);held.delete('tap');}};
  }
  scene.addEventListener('pointerdown',e=>{
    if(mode!=='walking'||e.button!==0||!e.isPrimary)return;
    e.preventDefault();
    scene.setPointerCapture(e.pointerId);
    held.set('p'+e.pointerId,'plant');
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    scene.addEventListener(name,e=>{
      if(name!=='pointerup'&&held.get('p'+e.pointerId)==='plant')s.plant=0;
      held.delete('p'+e.pointerId);
    });
  }
  const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'brace',KeyS:'brace',ArrowUp:'stunt',KeyW:'stunt'};
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.code==='Space'&&mode==='walking'&&!e.target.closest('a')){
      e.preventDefault();
      if(!e.repeat)held.set(e.code,'plant');
    }else if(keys[e.code]&&mode==='walking'){
      e.preventDefault();if(!e.repeat)push(e.code,keys[e.code]);
    }else if(['KeyP','Escape'].includes(e.code)&&!e.repeat){
      e.preventDefault();if(['help','map'].includes(mode))close();else pause();
    }
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  function leave(){
    if(mode==='walking')change('paused',false);
    else {reset();if(mode==='fell'){cancelAnimationFrame(frame);read(1);}}
    storeRun();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});
  document.addEventListener('freeze',leave);
  window.addEventListener('blur',leave);window.addEventListener('pagehide',leave);
  function language(){
    decimal=new Intl.NumberFormat(BooplandI18n.language,{minimumFractionDigits:1,maximumFractionDigits:1});
    render();
  }
  const meters=document.querySelector('.meters');
  function resize(){
    const holder=innerHeight<=540?sheet:scene;
    if(meters.parentElement!==holder)holder.append(meters);
    view.resize(scene.clientWidth,scene.clientHeight);read(mode==='fell'?1:0);}
  window.addEventListener('boopland:languagechange',language);
  language();resize();new ResizeObserver(resize).observe(scene);
})();
