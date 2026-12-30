'use strict';
(() => {
  if(!window.BooplandI18n||typeof Dive==='undefined'||typeof sketch==='undefined')return;
  const $=id=>document.getElementById(id), ui=window.BooplandI18n;
  const tr=(k,v)=>ui.t('paper-diver.'+k,v);
  const numberFormats=new Map();
  const fmt=(x,n=1)=>{
    const key=ui.language+n;
    if(!numberFormats.has(key))numberFormats.set(key,new Intl.NumberFormat(ui.language,{maximumFractionDigits:n}));
    return numberFormats.get(key).format(x);
  };
  const {clamp,course,plan,judge,predict,aim,start}=Dive;
  const art=sketch($('pool')),dialog=document.querySelector('dialog');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    scores:{stars:'max'},
    merge(next,other){
      next.scores.forEach((score,i)=>next.scores[i]=Math.max(score,valid(other.scores?.[i],100)));
      for(const h of heights)next.practice[h]=Math.max(next.practice[h],valid(other.practice?.[h],250));
      next.cup=Math.max(next.cup,valid(other.cup,750));
    }
  });
  const storeKey='boopland-paper-diver-v1';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const heights=Object.keys(Dive.pool).map(Number).sort((a,b)=>a-b);
  const valid=(x,cap)=>typeof x==='number'&&x>=0&&x<=cap?x:0;
  function load(){
    let data;
    try{data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(storeKey))}catch{}
    const a=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
    const scores=course.map((_,i)=>Array.isArray(a.scores)?valid(a.scores[i],100):0);
    return {
      scores,stars:scores.map((v,i)=>v&&Number.isInteger(a.stars?.[i])?valid(a.stars[i],3):0),
      practice:Object.fromEntries(heights.map(h=>[h,valid(a.practice?.[h],250)])),
      cup:valid(a.cup,750),height:heights.includes(a.height)?a.height:5,
      mode:['practice','cup'].includes(a.mode)?a.mode:'course',
      index:Number.isInteger(a.index)?valid(a.index,course.length-1):0,
      slow:a.slow===true,reverse:a.reverse===true
    };
  }
  const book=load();
  function save(){
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(storeKey,JSON.stringify(book))}catch{}
  }
  let p,s,phase,record,frames,elapsed,clock=0,paused=false;
  let result=null,age=0,rounds=[],source=null,previous=performance.now();
  let tapeTime=0,playing=false,panel='',tab,choice,lastCue='';
  const view=()=>phase==='film'&&tapeTime<s.t?frames[Math.min(frames.length-1,Math.floor(tapeTime*120))]:s;
  const cupTotal=()=>Math.round(rounds.reduce((v,o)=>v+o.score,0)*10)/10;
  const best=()=>p.mode==='course'?book.scores[p.index]:p.mode==='cup'?book.cup:book.practice[p.h];
  const turns=a=>fmt(a/360,2);
  const targetText=(n)=>tr(n%360?'head':'feet',{n:turns(n)});
  function text(id,value){const node=$(id);if(node.textContent!==value)node.textContent=value}
  function say(msg){text('reader',msg)}
  function init(keepCup=false) {
    const focusGame=!!phase;
    if(!keepCup)rounds=[];
    p=plan(book.mode,book.mode==='cup'?rounds.length:book.index,book.height,book.mode==='practice'&&book.reverse);
    phase='ready';paused=false;result=null;record=false;age=0;elapsed=0;source=null;
    s=start();frames=[s];lastCue='';
    refresh();
    if(focusGame){paint();$('jump').focus({preventScroll:true})}
    save();
  }
  function dashboard(){
    const challenge=p.mode==='course', cup=p.mode==='cup';
    $('select').querySelector('span').textContent=challenge?tr('stage',{n:String(p.index+1).padStart(2,'0')}):
      cup?tr('round',{n:p.index+1}):tr('practice');
    $('select').setAttribute('aria-label',tr('choose')+' · '+$('select').textContent);
    $('select').disabled=phase==='air'||phase==='splash'||phase==='film';
    const objective=challenge?targetText(p.goal):cup?rounds.length?tr('sum',{n:fmt(cupTotal())}):tr('different'):
      fmt(p.h)+' m'+(book.slow?' · '+fmt(.65,2)+'×':'');
    text('goal',(p.dir<0?'↶ ':'')+objective);
    $('best').querySelector('span').textContent=best()?fmt(best()):'—';
    $('best').setAttribute('aria-label',tr('best',{n:fmt(best())}));
    $('best').title=tr('best',{n:fmt(best())});
  }
  function grading(){
    if(!result)return;
    const r=result;
    const verdict=record?'record':r.pass?(r.medal===3?'perfect':'clear'):r.splash>.74?'flop':'miss';
    text('verdict',tr(verdict));
    text('medals','★'.repeat(r.medal));
    $('prize').classList.toggle('pass',r.pass);
    text('score',fmt(r.score));
    const stats=[tr('turns',{n:turns(s.a)}),tr('tilt',{n:fmt(r.angle)})+'°',tr('water',{n:fmt(100*r.splash,0)})+'%'];
    if(s.checks.length)stats.push(s.checks.map(ok=>ok?'✓':'×').join(' '));
    text('stats',stats.join('  ·  '));
    text('reason',tr(r.why,{n:fmt(Math.abs(r.diff),0)}));
    const detail=r.pass?'40 + '+fmt(r.line)+' + '+fmt(r.water):'';
    const total=p.mode==='cup'?tr('sum',{n:fmt(cupTotal())}):r.pass&&!p.goal?'('+detail+') × '+fmt(r.factor,2):detail;
    text('total',total);
    $('again').hidden=p.mode==='cup';
    const readyForNext=p.mode==='cup'||p.mode==='course'&&r.pass;
    $('next').hidden=!readyForNext;
    $('again').classList.toggle('primary',!readyForNext);
    text('next',tr(p.mode==='cup'&&p.index===2?'newCup':p.mode==='course'&&p.index===course.length-1?'choose':'next'));
  }
  function refresh(){
    dashboard();grading();wake();
    const ready=phase==='ready', ended=phase==='result',film=phase==='film';
    $('pauseBtn').hidden=phase!=='air';
    $('lesson').hidden=!ready||p.marks.length>0;
    $('result').hidden=!ended;
    $('actions').hidden=!ended;
    $('aim').hidden=ended||film;
    $('jump').hidden=ended||film;
    $('film').hidden=!film;
    $('live').hidden=ready||ended;
    $('field').style.cursor=ready||phase==='air'?'pointer':'default';
    $('ticks').replaceChildren();
    for(let a=0;a<=p.range;a+=180){
      const tick=document.createElement('span');
      tick.textContent=turns(a);tick.style.left=a/p.range*100+'%';
      tick.classList.toggle('hot',p.goal===a);
      if(p.mode==='cup'&&rounds.some(r=>r.pass&&r.target===a))tick.classList.add('used');$('ticks').append(tick);
    }
    if(film) filmButtons();
    if(panel)fillPanel();
    lastCue='';indicators();
    if(ready)say($('goal').textContent+' · '+$('cue').textContent+' · '+tr('jump'));
    if(ended)say($('result').innerText);
    if(!ended&&!ready)say($('goal').textContent+' · '+(film?tr('replay'):$('cue').textContent));
  }
  function indicators(){
    if(phase==='result')return;
    const q=view(), film=phase==='film',ready=phase==='ready';
    const predicted=predict(p,q), target=aim(p,predicted);
    const safe=Math.abs(predicted-target)<=p.limit;
    const used=p.mode==='cup'&&rounds.some(r=>r.pass&&r.target===target);
    const upcoming=p.marks[q.checks.length];
    const gateDue=upcoming&&upcoming[0]*p.T-q.t<.32;
    const action=ready?'jump':result&&!film?'impact':q.held?'open':'hold';
    const cue=ready?(p.marks.length?'gates':'guide'):
      result&&!film?'impact':gateDue?(upcoming[1]?'hold':'open'):used?'repeat':safe?(q.held?'now':'steady'):
      predicted<target?(q.held&&q.pressure===1?'trim':'rotate'):p.goal?'tooFar':'rotate';
    if(lastCue!==action+cue){
      lastCue=action+cue;
      $('jump').querySelector('span').textContent=tr(action);
      $('jump').classList.toggle('down',!ready&&q.held);
      text('cue',tr(cue));$('cue').classList.toggle('good',safe&&!used);$('zone').classList.toggle('used',used);
    }
    const pos=v=>clamp(v/p.range)*100+'%';
    $('progress').style.width=pos(q.a);$('dot').style.left=pos(q.a);
    $('needle').style.left=pos(predicted);
    $('zone').style.left=pos(target-p.limit);
    $('zone').style.width=pos(Math.min(p.range,target+p.limit)-(target-p.limit));
    if(!ready){
      const contact=film?tapeTime>=s.t:!!result;
      text('live',(film?'⅓×  ':'')+(contact?tr('tilt',{n:fmt(result.angle)})+'°':
        (q.held?tr('hold')+(q.pressure<1?' '+Math.round(q.pressure*100)+'%':''):tr('open'))+' · '+turns(q.a)+(p.dir<0?' ↶':' ↻')));
    }
  }
  function settle(){
    result=judge(p,s,rounds.filter(a=>a.pass).map(a=>a.target));
    if(p.mode==='cup') {
      rounds.push(result);
      if(rounds.length===3&&cupTotal()>book.cup){record=true;book.cup=cupTotal()}
    } else {
      if(result.score>best()) {
        if(p.mode==='practice')book.practice[p.h]=result.score;
        else book.scores[p.index]=result.score;
        record=true;
      }
      if(p.mode==='course')book.stars[p.index]=Math.max(result.medal,book.stars[p.index]);
    }
    save();phase='splash';age=0;refresh();
  }
  function advance(dt){
    if(paused||document.hidden)return;
    clock+=dt;
    if(phase==='air'){
      const expected=predict(p,s),lead=expected-aim(p,expected);
      const assist=p.mode==='course'?(p.index<3?.44:p.index<6?.66:.85):1;
      const speed=p.mode==='practice'&&book.slow?.65:1;
      const mark=p.marks[s.checks.length];
      const gateRate=mark? .58+.42*clamp((mark[0]*p.T-s.t-.13)/.28):1;
      // Slow down near the release window; the simulated angle stays unchanged.
      const slow=source!==null?assist+(1-assist)*clamp((Math.abs(lead)-36)/54):1;
      elapsed+=dt*Math.min(slow,gateRate)*speed;
      while(elapsed>=1/120&&!s.hit){
        elapsed-=1/120;
        s=Dive.step(p,s,1/120,source!==null?pressure:0);
        frames.push(s);
      }
      if(s.hit)settle();
    } else if(phase==='splash'){
      age+=dt;
      if(age>.83){phase='result';refresh()}
    } else if(phase==='result')age+=dt;
    else if(phase==='film'&&playing){
      tapeTime=Math.min(s.t+1,tapeTime+dt/3);
      if(tapeTime>=s.t+1){playing=false;filmButtons()}
      $('seek').value=Math.round(tapeTime*1000);
    }
  }
  function paint(){
    const film=phase==='film';
    art.drawScene({p,s:view(),time:reduced.matches?2:film?tapeTime:clock,ready:phase==='ready',
      age:film?Math.max(0,tapeTime-s.t):age,result:film&&tapeTime<s.t?null:result,replay:film,still:reduced.matches});
    indicators();
  }
  function sync(){
    const now=performance.now(),dt=clamp((now-previous)/1000,0,.08);
    previous=now;advance(dt);
  }
  let raf=0,timer=0;
  function wake(){
    clearTimeout(timer);
    if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(loop);
  }
  function loop(){
    if(paused||document.hidden){raf=0;return}
    sync();paint();
    raf=0;
    if(phase==='film'){if(playing)wake();return}
    if(phase==='air'||phase==='splash'||(phase==='result'&&age<2))wake();
    else if(!reduced.matches)timer=setTimeout(wake,28);
  }
  reduced.addEventListener('change',wake);
  let anchor=0,pressure=1;
  function press(id,y=0,tuck=1){
    if(source!==null||paused)return;
    sync();
    if(phase==='result'&&id==='key'){
      if(p.mode==='cup')next();else init();
    }
    if(phase==='ready'){phase='air';refresh()}
    if(phase==='air'){anchor=y;pressure=tuck;source=id;paint()}
  }
  function release(id){
    if(id===source){sync();source=null}
  }
  for(const el of [$('field'),$('console')]){
    el.addEventListener('pointermove',e=>{
      if(e.pointerId!==source||paused||phase!=='air')return;
      sync();pressure=clamp(1-Math.max(0,anchor-e.clientY-14)/140,.3,1);
    });
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||paused||!['ready','air'].includes(phase))return;
      e.preventDefault();el.setPointerCapture(e.pointerId);press(e.pointerId,e.clientY);
    });
    // Suppress the compatibility click at the finger's old location. A pause
    // dialog or score card may have appeared since the touch began.
    el.addEventListener('touchstart',e=>{
      if(!paused&&['ready','air'].includes(phase)&&e.cancelable)e.preventDefault();
    },{passive:false});
    el.addEventListener('contextmenu',e=>e.preventDefault());
    el.addEventListener('lostpointercapture',e=>release(e.pointerId));
  }
  for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>release(e.pointerId));
  $('jump').onclick=e=>{if(!e.detail&&source===null){press('assist');release('assist')}};
  window.addEventListener('keydown',e=>{
    if(paused||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'||e.key.toLowerCase()==='p'){
      if(phase==='air'||phase==='film')e.preventDefault();
      if(phase==='film')endFilm();
      else if(phase==='air')openPanel('pause');
    }
    if(e.key==='Shift'&&source==='key'){sync();pressure=.5}
    if(e.code==='Space'){
      if(e.target.closest('input,a,button:not(#jump)')&&e.target.matches(':focus-visible'))return;
      e.preventDefault();
      if(!e.repeat){if(phase==='film')toggleFilm();else press('key',0,e.shiftKey?.5:1)}
    }
  });
  window.addEventListener('keyup',e=>{if(e.code==='Space')release('key');if(e.key==='Shift'&&source==='key'){sync();pressure=1}});
  function next(){
    if(p.mode==='cup')return init(p.index<2);
    if(p.index===course.length-1)return openPanel('choose');
    book.index++;init();
  }
  $('again').onclick=()=>init();$('next').onclick=next;
  function filmButtons(){
    $('run').setAttribute('aria-label',tr(playing?'pause':'resume'));
    $('run').querySelector('use').setAttribute('href',playing?'#pause':'#play');
  }
  function toggleFilm(){
    if(tapeTime>=s.t+1)tapeTime=0;
    playing=!playing;previous=performance.now();filmButtons();wake();
  }
  function seek(time){
    tapeTime=time;playing=false;$('seek').value=Math.round(time*1000);filmButtons();paint();
  }
  function endFilm(){phase='result';refresh();$('replay').focus({preventScroll:true})}
  $('replay').onclick=()=>{
    phase='film';tapeTime=0;playing=true;previous=performance.now();
    $('seek').max=Math.ceil((s.t+1)*1000);$('seek').value=0;
    refresh();$('run').focus({preventScroll:true});
  };
  $('run').onclick=toggleFilm;
  $('seek').oninput=()=>seek(Number($('seek').value)/1000);
  $('impact').onclick=()=>seek(s.t);
  $('exit').onclick=endFilm;
  function openPanel(name){
    if(paused)return;
    sync();paint();paused=true;panel=name;source=null;
    tab=book.mode;choice={height:book.height,slow:book.slow,reverse:book.reverse};
    fillPanel();dialog.showModal();
    if(name==='help')dialog.scrollTop=0;
  }
  function closePanel(){
    panel='';dialog.close();previous=performance.now();paused=false;wake();
    if(phase==='air'||phase==='ready')$('jump').focus({preventScroll:true});
  }
  $('dismiss').onclick=closePanel;
  dialog.oncancel=e=>{e.preventDefault();closePanel()};
  $('select').onclick=()=>openPanel('choose');
  $('helpBtn').onclick=()=>openPanel('help');
  $('pauseBtn').onclick=()=>openPanel('pause');
  function fillPanel(){
    text('sheetTitle',tr(panel));
    const box=$('sheet');box.replaceChildren();
    function add(parent,tag,content,cls){
      const el=document.createElement(tag);
      if(content)el.textContent=content;
      if(cls)el.className=cls;
      parent.append(el);return el;
    }
    function btn(row,label,fn,on=false,cls=''){
      const el=add(row,'button',label,cls);el.onclick=fn;
      if(on){el.classList.add('selected');el.setAttribute('aria-pressed','true')}
      return el;
    }
    function redraw(){
      const key=document.activeElement.textContent;
      fillPanel();
      [...box.querySelectorAll('button')].find(b=>b.textContent===key)?.focus({preventScroll:true});
    }
    if(panel==='choose'){
      const tabs=add(box,'div','','row');
      for(const mode of ['course','practice','cup']){
        btn(tabs,tr(mode),()=>{tab=mode;redraw()},tab===mode);
      }
      function enter(){
        Object.assign(book,choice,{mode:tab});closePanel();init();
      }
      if(tab==='course'){
        const list=add(box,'div','','levels');
        course.forEach(([h,n,limit,marks,dir],i)=>{
          const label=(i+1)+' · '+fmt(h)+' m';
          const el=btn(list,label,()=>{book.index=i;enter()},p.mode===tab&&i===p.index);
          add(el,'small',(dir<0?'↶ ':'↷ ')+fmt(n)+(marks?' ◇'.repeat(marks.length):''));
          add(el,'small','★'.repeat(book.stars[i])||'···');
          el.setAttribute('aria-label',label+' · '+targetText(n*360)+' · '+tr('best',{n:fmt(book.scores[i])}));
        });
        add(box,'p','★ '+book.stars.reduce((a,b)=>a+b,0)+' / 36 · '+tr('starRule'));
      } else if(tab==='practice'){
        const sizes=add(box,'div','','row');
        for(const h of heights)btn(sizes,fmt(h)+' m',()=>{choice.height=h;redraw()},choice.height===h);
        const options=add(box,'div','','row');
        for(const key of ['reverse','slow']){
          const el=btn(options,tr(key),()=>{choice[key]=!choice[key];redraw()},choice[key]);
          el.setAttribute('aria-pressed',String(choice[key]));
        }
        add(box,'p',tr('practiceRule'));
        add(box,'p',tr('best',{n:fmt(book.practice[choice.height])}));
        btn(box,tr('start'),enter,false,'wide primary');
      } else {
        add(box,'p',tr('cupRule'));
        add(box,'p',tr('best',{n:fmt(book.cup)}));
        btn(box,tr('newCup'),enter,false,'wide primary');
      }
    } else {
      if(panel==='help'){
        for(const key of ['controls','adjust','inertia','gateRule','scoring','starRule'])add(box,'p',tr(key));
      }
      btn(box,tr(phase==='air'||phase==='film'?'resume':'close'),closePanel,false,'primary wide');
      if(phase==='air'&&p.mode!=='cup')btn(box,tr('again'),()=>{closePanel();init()},false,'wide');
    }
  }
  function away(){
    if(phase==='air'&&!paused)openPanel('pause');
    if(phase==='film'){playing=false;filmButtons()}
    source=null;
  }
  window.addEventListener('blur',away);
  window.addEventListener('pagehide',away);
  document.addEventListener('freeze',away);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)away();previous=performance.now();wake()});
  window.addEventListener('boopland:languagechange',refresh);
  new ResizeObserver(()=>{art.resize();paint()}).observe($('field'));
  function drawExamples(){
    const logo=$('logo'),l=sketch(logo);
    logo.width=logo.height=112; l.ring(56,56,2.13);
    const demo=$('demo'),d=sketch(demo);
    demo.width=480;demo.height=220;
    const ctx=demo.getContext('2d');
    ctx.lineCap=ctx.lineJoin='round';
    d.diver(100,100,2.4,64,1,1);
    d.diver(377,94,1.31,180,0,1);
    ctx.lineWidth=4;ctx.strokeStyle='#b87242';
    ctx.stroke(new Path2D('M24 107 C10 28 112 -11 165 53 L163 34 M165 53 L146 49 M206 96 Q234 92 262 95 L246 83 M262 95 L247 105'));
    ctx.strokeStyle='#589896';
    ctx.stroke(new Path2D('M316 197 Q333 189 353 197 T393 197 T436 197 M339 207 Q359 200 380 207 T420 207'));
  }
  if (window.BooplandFeed) book.index = window.BooplandFeed.pick(course.length);
  init();drawExamples();paint();
})();
