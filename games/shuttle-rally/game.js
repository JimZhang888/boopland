(() => {
  'use strict';
  const $=sel=>document.querySelector(sel), $$=sel=>[...document.querySelectorAll(sel)];
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other,before){
      const latest=other.bank;
      if(!latest)return;
      if(Number.isInteger(latest.n)&&latest.n<=9)next.bank.n=Math.max(next.bank.n,latest.n);
      if(Number.isInteger(latest.c)&&latest.c>=0&&latest.c<=1e7){
        const old=before.bank?.c;
        next.bank.c=Math.min(1e7,latest.c+Math.max(0,next.bank.c-(Number.isInteger(old)?old:0)));
      }
    }
  });
  const {t}=BooplandI18n, R=Rally, key='boopland:shuttle-rally:1';
  const heads=new Image(),court=Court($('#court'),heads),shots=$$('.shot'),dialog=$('dialog');
  const types=['clear','drop','smash'];
  let s=R.setup(),bank={n:0,c:0},checkpoint,storeOK=true,hold=null,page='',last='',active=false;
  let prev=0,acc=0,freeze=0,frame,stamp='';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  heads.src='heads.webp';
  const finished=()=>s.phase==='end';
  const won=()=>s.score[0]>s.score[1];
  const advance=()=>s.mode===2&&won()&&s.level<3;
  const label=i=>t('p'+i);
  function save(){
    if(s.phase==='play')return;
    const {mode,level,score,server,best,perfect,hits,shots,seed,streak,last}=s;
    checkpoint={mode,level,score:[...score],server,best,perfect,hits,shots:[...shots],seed,streak,last};
    if(s.done&&!s.booked){
      s.booked=true;
      if(!mode)bank.n=Math.max(bank.n,score[0]);
      if(mode===2&&level===3&&won())bank.c++;
    }
    try{localProgress.setItem(key,JSON.stringify({bank,checkpoint}));storeOK=true}catch{storeOK=false}
  }
  function load(){
    const ok=(v,m=1e7)=>Number.isInteger(v)&&v>=0&&v<=m;
    let data;
    try{data=localProgress.getItem(key)}catch{storeOK=false;return}
    try{
      let {bank:b,checkpoint:a}=JSON.parse(data);
      if(ok(b?.n,9))bank.n=b.n;
      if(ok(b?.c))bank.c=b.c;
      if(!ok(a.mode,2)||!ok(a.level,a.mode?3:4)||(!a.mode&&a.level!==4)||!ok(a.server,1)||
         (!a.mode&&!a.server)||!ok(a.seed,4294967295)||!Array.isArray(a.score)||a.score.length!==2||
         !a.score.every(v=>ok(v,a.mode?7:9))||!Array.isArray(a.shots)||a.shots.length!==3||
         ![...a.shots,a.best,a.streak,a.hits,a.perfect].every(v=>ok(v))||a.perfect>a.hits||
         a.shots.reduce((n,v)=>n+v)!==a.hits||!(a.last===null||ok(a.last,2)))return;
      const [x,y]=a.score;
      if(!a.mode&&x+y>9||a.mode&&(x===7&&y===7||Math.max(x,y)>5&&Math.min(x,y)<Math.max(x,y)-2))return;
      const done=a.mode?R.won(a.score):x+y===9;
      if(done&&a.mode&&a.server!==+(x<y))return;
      s=R.setup(a.mode,a.level,a.seed);
      for(const k of ['score','server','best','perfect','hits','shots','streak','last'])s[k]=a[k];
      R.ready(s);
      if(done){
        s.done=s.booked=true;s.phase='end';
        if(!s.mode)bank.n=Math.max(bank.n,s.score[0]);
      }
    }catch{/* Invalid JSON or an old partial save starts a fresh match. */}
  }
  function face(el,n,reverse){
    const c=el.getContext('2d');c.save();
    c.clearRect(0,0,132,132);
    if(reverse){c.translate(132,0);c.scale(-1,1)}
    c.drawImage(heads,n%3*256-(n===2||n===5?9:0),Math.floor(n/3)*256,n%3===1?244:256,256,0,0,132,132);
    c.restore();
  }
  function icons(){
    shots.forEach((btn,i)=>{
      const c=btn.querySelector('canvas').getContext('2d');
      c.lineCap=c.lineJoin='round';
      function draw(d,stroke,fill,w){
        let p=new Path2D(d);
        if(fill){c.fillStyle=fill;c.fill(p)}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
      }
      draw('M17 87 Q93 85 186 88','#8e826a',null,3);
      draw('M91 52h12v34H91Z','#796c57','#cdc5a6',3);
      draw('M89 51h16','#67533e',null,5);
      c.setLineDash([7,8]);
      draw(['M24 68 Q89 -49 177 75','M25 40 Q103 -8 132 75','M23 14L172 76'][i],['#31786d','#93632b','#b34c34'][i],null,5);
      c.setLineDash([]);
      c.save();c.translate([172,132,171][i],[69,74,74][i]);c.rotate([.97,1.19,.42][i]);
      draw('M-6 -7 L-33 -15 Q-39 0 -33 15 L-6 7Z','#735339','#fffce9',3);
      draw('M-30 -6 L-8 -3 M-30 6L-8 3 M-12 -8v16','#977044',null,2);
      draw('M-6 -8C11 -10 11 10 -6 8Z','#674434','#e99a39',3);c.restore();
    });
  }
  function set(el,str){if(el.textContent!==str)el.textContent=str}
  function scoreboard(){
    const [a,b]=s.score;
    set($('#mode span'),t('m'+s.mode)+(s.mode===2?'  '+(s.level+1)+'/4':''));
    set($('#rival b'),label(s.level));
    $('#rival').setAttribute('aria-label',label(s.level)+' · '+t('choose'));
    face($('.team canvas'),0);face($('#rival canvas'),s.level+1,true);
    set($('.board strong'),''+a);set($('.board strong:last-child'),''+(s.mode?b:9));
    const game=a>=4&&b===a&&a<6?'deuce':Math.max(a,b)>=4?'match':'goal';
    set($('small'),s.mode?t(s.done?'goal':game):Math.min(9,a+b+(s.phase==='point'?0:1))+' / 9');
    $('.board em').textContent=s.mode?':':'/';
    shots.forEach((btn,i)=>set(btn.querySelector('b'),t(types[i])));
  }
  function ui(){
    const playing=s.phase==='play',ready=s.phase==='ready',incoming=playing&&s.flight.by;
    const out=incoming&&s.flight.x>R.line, can=incoming&&R.contact(s)&&!s.cool;
    const at=R.windowAt(s);
    const message=ready?!s.mode?'feed':s.server?'receive':'serve':
      incoming?out?'leave':s.cool?s.msg:can?hold?'release':'now':'wait':s.msg||'wait';
    const flag=[s.phase,s.score,s.count,message,!!hold,!!s.flight?.swung].join('|');
    if(flag!==stamp){
      stamp=flag;
      const point=s.phase==='point';
      const reason=point?(s.mode?t('point',{name:s.winner?label(s.level):t('you')})+' · ':'')+t(s.reason):'';
      $('#call').hidden=!point;$('#call').className=s.winner?'bad':'';
      set($('#call'),reason);
      let task=!s.mode?t('target',{shot:t(types[R.drill(s)[0]])}):'';
      set($('#status'),point?(s.mode?t('rally',{n:s.count}):t('record',bank)):ready&&!s.mode?task:t(message));
      $('#status').classList.toggle('live',!!can);
      set($('#hint'),!s.mode?ready?t('feed'):task:ready&&!s.hits?t('auto'):s.last===1&&s.streak>=2?t('pushBack'):t('aim'));
      if(point||ready)scoreboard();
      shots.forEach((btn,i)=>{
        btn.disabled=point||finished()||ready&&!s.server&&i===2||!!(s.mode&&incoming&&s.flight.swung);
        btn.classList.toggle('pick',!!(!s.mode&&!point&&i===R.drill(s)[0]));
      });
    }
    const percent=incoming?R.clamp(77+at*1.08,0,100):0;
    $('#meter i').style.left=percent+'%';
    $$('.team i').forEach((el,i)=>el.style.setProperty('--v',100*(1-s.players[i].tired)+'%'));
  }
  function draw(){
    if(!active)return;
    ui();court.draw(s,reduced.matches?0:performance.now()/1000,hold);
  }
  function loop(now){
    frame=0;if(!active||page||document.hidden)return;
    const elapsed=prev?Math.min(65,now-prev):0;prev=now;
    if(freeze>0)freeze-=elapsed;
    else if(s.phase!=='ready'){
      const slow=s.phase==='play'&&s.flight.by&&R.windowAt(s)>-37;
      const rate=slow?(s.flight.type===2?.33:.52):1;
      acc+=elapsed*rate*R.Hz/1000;
      while(acc>=1){
        const phase=s.phase, count=s.count;
        R.step(s);acc--;
        if(s.phase!==phase){
          stamp='';clear();
          save();
          if(s.phase==='ready')break;
          if(finished()){draw();show('end');return}
        }
        if(s.count>count&&!s.flight.by)freeze=58;
      }
    }
    if(s.phase!=='ready'||!reduced.matches||!stamp)draw();
    if(s.phase!=='ready'||!reduced.matches)frame=requestAnimationFrame(loop);
  }
  function resume(){
    if(finished())return show('end');
    if(dialog.open)dialog.close();
    page='';prev=acc=0;stamp='';draw();
    if(!frame)frame=requestAnimationFrame(loop);
  }
  function start(mode,level){
    s=R.setup(mode,level);
    freeze=0;save();scoreboard();resume();
  }
  function clear(){
    if(hold)shots[hold.type].classList.remove('down');
    hold=null;
  }
  function down(type,id,x){
    if(page||hold||shots[type].disabled||!active)return;
    if(s.phase==='play'&&!s.flight.by&&s.mode===0)return;
    hold={type,id,x,delta:0};shots[type].classList.add('down');draw();
  }
  function release(id){
    if(!hold||id!==hold.id)return;
    const {type,delta}=hold;clear();
    if(page)return;
    const before=s.count;
    R.input(s,type,delta);
    if(s.count>before&&!s.flight.by)freeze=62;
    draw();if(!frame)frame=requestAnimationFrame(loop);
  }
  shots.forEach((btn,i)=>{
    btn.oncontextmenu=e=>e.preventDefault();
    btn.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      down(i,e.pointerId,e.clientX);
      if(hold?.id===e.pointerId)btn.setPointerCapture(e.pointerId);
    };
    function move(e){
      if(hold?.id===e.pointerId){
        let dx=e.clientX-hold.x;
        hold.delta=Math.sign(dx)*Math.max(0,Math.abs(dx)-5)/Math.min(37,innerWidth/13);
        if(s.phase==='ready')draw();
      }
    }
    btn.onpointermove=move;
    btn.onpointerup=e=>{move(e);release(e.pointerId)};
    btn.onlostpointercapture=btn.onpointercancel=e=>{if(hold?.id===e.pointerId){clear();draw()}};
    btn.onclick=e=>{if(!e.detail&&e.pointerType!=='touch'){down(i,'key',0);release('key')}};
  });
  function modalButton(id,text,kind='paper'){
    return '<button class="'+kind+'" data-do="'+id+'">'+t(text)+'</button>';
  }
  function portrait(n){return '<canvas width="132" height="132" data-face="'+n+'"></canvas>'}
  function show(which){
    clear();page=which;cancelAnimationFrame(frame);frame=0;
    let title=which,body='',retry=s.mode===2&&!won()?'again':'retry';
    if(which==='help'){
      body='<div class="guide">'+[1,2,3,4].map(i=>'<p class="rules">'+t('rules'+i)+'</p>').join('')+'</div>'+modalButton('back','close','paper main');
    }else if(which==='choose'){
      body='<div class="row">'+modalButton('drill','m0')+modalButton('cup','m2','paper main')+'</div>'+
        '<p>'+t('m1')+'</p><div class="foes">'+[0,1,2,3].map(i=>'<button data-do="'+i+'" class="foe">'+portrait(i+1)+'<b>'+label(i)+'</b><span>'+t('style'+i)+'</span></button>').join('')+'</div>'+
        '<p class="muted">'+t('record',bank)+'</p>';
      if(!finished()&&(s.hits||s.score[1]||s.count||s.mode===2&&s.level))body+='<p class="notice">'+t('replace')+'</p>';
    }else{
      const end=which==='end';
      title=end?!s.mode?'m0':won()?s.mode===2&&!advance()?'champ':'win':'lose':'pause';
      const a=s.score[0],b=s.mode?s.score[1]:9;
      body='<div class="banner">'+portrait(0)+a+(s.mode?' : ':' / ')+b+portrait(s.level+1)+'</div>'+
        '<p>'+t('stats',{n:s.best,p:s.perfect})+'</p>';
      if(s.mode===2)body+='<p>'+t('m2')+' '+(s.level+1)+'/4 · '+label(s.level)+'</p>';
      if(!s.mode||end&&s.mode===2&&won()&&!advance())body+='<p>'+t('record',bank)+'</p>';
      body+=end?modalButton(advance()?'next':'retry',advance()?'next':retry,'paper main'):
        modalButton('resume','resume','paper main')+'<div class="row">'+modalButton('restart','restart','plain');
      body+=modalButton('choose','choose','plain')+(end?'':'</div>');
    }
    $('#panel').innerHTML='<nav><a href="../../games.html" data-i18n-label="common.back"><svg viewBox="0 0 30 30"><path d="M12 6 3 15l9 9M4 15h22"/></svg></a><h2 id="head">'+t(title)+'</h2>'+
      (which==='end'?'<span style="width:44px"></span>':'<button class="close" data-do="back" data-i18n-label="close"><svg viewBox="0 0 30 30"><path d="M7 7l16 16M23 7 7 23"/></svg></button>')+
      '</nav>'+body+(storeOK?'':'<p class="notice">'+t('storage')+'</p>');
    if(title==='champ'){
      const trophy=$('#mode svg').cloneNode(true);
      trophy.classList.add('prize');
      $('#head').prepend(trophy);
    }
    BooplandI18n.apply($('#panel'));
    $$('[data-face]').forEach(el=>face(el,+el.dataset.face,+el.dataset.face>0));
    if(!dialog.open)dialog.showModal();
    (dialog.querySelector('.close')||dialog.querySelector('.main'))?.focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function back(){
    if(page==='end')return;
    if(last){const p=last;last='';show(p)}
    else resume();
  }
  dialog.oncancel=e=>{e.preventDefault();back()};
  dialog.onclick=e=>{
    const id=e.target.closest('button')?.dataset.do;
    if(!id)return;
    if(id==='back')return back();
    if(id==='choose'){last=page;return show('choose')}
    last='';
    if(id==='resume')resume();
    else if(id==='restart'||id==='retry')start(s.mode,id==='retry'&&s.mode===2&&won()?0:s.level);
    else if(id==='next')start(2,s.level+1);
    else if(id==='cup')start(2,0);
    else if(id==='drill')start(0,4);
    else if(/^[0-3]$/.test(id))start(1,+id);
  };
  $('#mode').onclick=$('#rival').onclick=()=>show('choose');
  $('#help').onclick=()=>show('help');
  $('#pause').onclick=()=>show('pause');
  addEventListener('keydown',e=>{
    if(page||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();show('pause')}
    else if(/^[123]$/.test(e.key))down(+e.key-1,e.code,0);
    else if(hold&&e.key.startsWith('Arrow')){
      e.preventDefault();hold.delta+=e.key==='ArrowLeft'?-.4:.4;draw();
    }
  });
  addEventListener('keyup',e=>release(e.code));
  function away(){
    clear();
    if(active&&!page&&s.phase!=='ready')show('pause');
    // Points are committed synchronously. Never overwrite a newer tab on pagehide.
  }
  addEventListener('blur',away);
  addEventListener('pagehide',away);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)away();else if(!page)resume();
  });
  addEventListener('boopland:languagechange',()=>{
    if(!active)return;
    stamp='';scoreboard();draw();if(page)show(page);
  });
  function resize(){clear();court.resize();draw()}
  new ResizeObserver(resize).observe($('#court'));
  const init=heads.decode().then(()=>{
    load();icons();active=true;save();scoreboard();resize();resume();
  });
  window.BooplandLoader?.waitFor(init);
})();
