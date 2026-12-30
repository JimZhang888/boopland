(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({
    scores:{progress:'max'},
    merge(next, other) {
      if (Number.isInteger(other.daily)) next.daily = Math.max(next.daily, other.daily);
    }
  });
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const {icon,glyph,tile,arrow,paw}=Art;
  const t=(key,params)=>BooplandI18n.t('gift.'+key,params);
  const names=['rabbit','fox'], label=side=>t(names[side]);
  const suit=c=>t('c'+c);
  const modes=['levels','daily','ai','pair'], strengths=['easy','club','hard'];
  const feed=window.BooplandFeed, randomLevel=feed?.pick(GiftMaps.levels.length);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=$('dialog');
  const storageKey='boopland-gift-a-move-v1';
  const count=GiftMaps.levels.length;
  const practice=GiftMaps.free.concat(GiftMaps.daily.slice(0,90));
  // These 27 otherwise drawn tables give the rabbit a forced win with sealed gifts.
  const sealed=[3,8,9,12,14,15,16,18,21,25,27,28,30,31,32,33,36,38,42,45,46,47,48,52,54,55,57].map(i=>GiftMaps.free[i]);
  const source=mode=>mode==='seal'?sealed:mode==='ai'?practice:GiftMaps[mode]||GiftMaps.free;
  const pickDay=()=>{
    const now=new Date();
    return Math.round(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
  };
  function pickFree(m){
    const size=source(m).length;
    const i=Math.floor(Math.random()*(size-(m===mode?1:0)));
    return i+(m===mode&&i>=index?1:0);
  }
  let mode,index,day,game,states,moves,end,assisted,saved=true;
  let memory={sound:true,progress:Array(count).fill(0),daily:-1,level:1};
  let screen='',menuTab='',review=-1,preview=null,hint=null,critical=null;
  let timer=0,locked=false,sfx;
  let press=null,forecast=null,ignoreTap=false;
  const state=()=>states.at(-1);
  const bot=()=>mode!=='pair' && !end && state().t===1;
  const active=()=>!forecast&&!end && review<0 && !bot() && !locked && !screen;
  const coord=i=>String.fromCharCode(65+i%game.n)+(game.n-Math.floor(i/game.n));
  const cardText=m=>suit(m.c)+' · '+coord(m.to);
  const saveLabel=()=>feed?.saveNote||t(saved?'saved':'volatile');
  function save(setting){
    if(!setting&&mode==='daily'&&day!==pickDay())return;
    const current={mode,index,day,moves:moves.map(m=>m.to),assisted};
    try {
      (feed?.storage??localProgress).setItem(storageKey,JSON.stringify({...memory,current}),setting);
      saved=true;
    } catch { saved=false; }
  }
  function enter(m,i,record) {
    cancel();
    mode=m; index=i; day=record?.day??pickDay();
    game=GiftRules.board(source(mode)[i],mode==='seal');
    states=[game.start]; moves=[]; end=null; assisted=!!record?.assisted;
    for (const to of record?.moves||[]) {
      const move=game.legal(state()).find(x=>x.to===to);
      if (!move||end) throw Error('Invalid saved move');
      push(move);
    }
    critical=null; review=-1; hint=null; preview=null;
    if (record&&moves.length) screen=end?'result':'restore';
    else screen='';
    if(!screen) dialog.close();
    paint();
    save();
    if(screen) popup();
  }
  function boot() {
    try {
      const data=JSON.parse((feed?.storage??localProgress).getItem(storageKey));
      if(data) {
        if(Array.isArray(data.progress))
          memory.progress=Array.from({length:count},(_,i)=>[1,2].includes(data.progress[i])?data.progress[i]:0);
        if(Number.isInteger(data.daily)) memory.daily=data.daily;
        if([0,1,2].includes(data.level)) memory.level=data.level;
        memory.sound=data.sound!==false;
        const c=data.current;
        if(c&&(modes.includes(c.mode)||c.mode==='seal')&&Number.isInteger(c.index)&&source(c.mode)[c.index]&&
          Array.isArray(c.moves)&&c.moves.length<=24&&Number.isInteger(c.day)) {
          enter(c.mode,c.index,c);
          return;
        }
      }
    }catch { /* Storage may be disabled or contain an obsolete save. */ }
    enter('levels',randomLevel??0);
  }
  function fx(kind) {
    if(!memory.sound || document.hidden) return;
    try {
      sfx??=new (window.AudioContext||window.webkitAudioContext)();
      if(sfx.state==='suspended') sfx.resume();
      const osc=sfx.createOscillator(),volume=sfx.createGain(),time=sfx.currentTime;
      const [start,finish,span]=({move:[350,600,.12],fox:[300,190,.13],tap:[510,410,.085],
        lose:[245,98,.35],win:[400,1120,.31]})[kind];
      osc.type='sine';
      osc.frequency.setValueAtTime(start,time);
      osc.frequency.exponentialRampToValueAtTime(finish,time+span);
      volume.gain.setValueAtTime(.0001,time);
      volume.gain.exponentialRampToValueAtTime(.085,time+.012);
      volume.gain.exponentialRampToValueAtTime(.0001,time+span);
      osc.connect(volume).connect(sfx.destination);
      osc.start(time);osc.stop(time+span);
    }catch { /* Audio is optional. */ }
  }
  function push(m){
    const out=game.apply(states,m);
    moves.push(m); states.push(out.next); end=out.end;
  }
  function cancel(){
    stopPreview();
    clearTimeout(timer);
    locked=false;
    $$('.fly').forEach(el=>el.remove());
    $$('#pieces img').forEach(el=>el.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel()));
  }
  function queue(){
    clearTimeout(timer);
    if(screen||review>=0||document.hidden)return;
    if(end) timer=setTimeout(()=>open('result'),reduced.matches?120:580);
    else if(bot()) timer=setTimeout(()=>{
      const ai=(mode==='ai'||mode==='seal')?memory.level:2;
      // In the first lesson these replies are equally strong. Teach the hop.
      const pick=mode==='levels'&&index===0?()=>.99:Math.random;
      play(game.choose(states,ai,pick));
    },reduced.matches?360:920);
    else if(locked) timer=setTimeout(()=>{locked=false;paint();},reduced.matches?65:375);
  }
  function animate(before,el,jump) {
    if(reduced.matches||!before||!el)return;
    const to=el.getBoundingClientRect();
    const x=before.left-to.left,y=before.top-to.top;
    if(!el.animate)return;
    if(jump) {
      el.animate([
        {transform:`translate(${x}px,${y}px) scale(1,.9)`},
        {transform:`translate(${x/2}px,${y/2-to.height*.3}px) scale(1.1) rotate(${x>0?-7:7}deg)`},
        {transform:'scale(1.04,.91)',offset:.84},{transform:'none'}
      ],{duration:330,easing:'ease-in-out'});
    } else {
      const copy=el.cloneNode(true);
      copy.classList.add('fly',names[state().t]);copy.setAttribute('aria-hidden','true');
      copy.disabled=true;
      Object.assign(copy.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'});
      document.body.append(copy);
      copy.animate([{transform:`translate(${x}px,${y}px) rotate(-7deg)`},
        {transform:`translate(${x/2+35}px,${y/2}px) rotate(6deg) scale(1.12)`},
        {transform:'none'}],{duration:385,easing:'ease-in-out'}).onfinish=()=>copy.remove();
      el.animate([{opacity:0},{opacity:0,offset:.88},{opacity:1}],{duration:385});
    }
  }
  function play(m){
    const side=state().t;
    const img=$$('#pieces img')[side], was=img.getBoundingClientRect();
    const from=$(`.cards [data-c="${m.c}"]`)?.getBoundingClientRect();
    locked=true; preview=null;hint=null;critical=null;
    push(m);
    if(end?.win===0) {
      if(mode==='levels')memory.progress[index]=Math.max(assisted?1:2,memory.progress[index]);
      if(mode==='daily')memory.daily=Math.max(memory.daily,day);
    }
    if(end)fx(end.win<0?'tap':end.win===0||mode==='pair'?'win':'lose');
    else fx(side?'fox':'move');
    save();paint();
    animate(was,img,true);animate(from,$(`.cards [data-c="${m.c}"]`),false);
    queue();
  }
  function rewind(at) {
    cancel();
    states.length=at+1; moves.length=at; end=null;review=-1;
    assisted=true;hint=null;preview=null;critical=null;
    screen='';dialog.close();save();paint();queue();
  }
  function undo(){
    if(!moves.length)return;
    const amt=mode==='pair'||state().t===1?1:2;
    rewind(Math.max(0,moves.length-amt));
  }
  // Find the last move that surrendered a win or a draw.
  function errorAt(i){
    const ranked=game.rank(states.slice(0,i+1));
    const actual=ranked.find(x=>x.m.to===moves[i].to);
    return ranked[0].value>actual.value?{i,best:ranked[0].m}:null;
  }
  function turningPoint(){
    if(critical!==null)return critical;
    critical=false;
    for(let i=moves.length-1;i>=0;i--){
      if(mode!=='pair'&&states[i].t)continue;
      if(end&&states[i].t===end.win)continue;
      const fault=errorAt(i);
      if(fault){critical=fault;break;}
    }
    return critical;
  }
  const mistake=({i,best})=>t('mistake',{n:i+1,c:suit(best.c),p:coord(best.to)});
  function finishText(){
    const m=moves.at(-1);
    if(end.win<0||moves.length<2)return t(end.why);
    // A card can wait for several turns before it decides the game.
    const prev=moves.slice(0,-1).map(move=>move.c).lastIndexOf(m.c);
    if(prev!==-1&&prev<moves.length-2)
      return '#'+(prev+1)+' · '+t('gift',{a:label(1-end.win),b:label(end.win),c:suit(m.c)});
    return t(m.c===moves.at(-2).c?'counter':'kept',{a:label(end.win),c:suit(m.c)});
  }
  function message(at,s,last,fault) {
    if(forecast){
      if(forecast.end)return t('trialEnd',{why:t(forecast.end.why)});
      const fatal=game.legal(s).find(m=>game.step(s,m).why);
      return fatal?t('risk',{a:label(s.t),c:suit(fatal.c)}):t('trial',{a:label(s.t)});
    }
    if(review>=0){
      if(!at)return t('review')+' · '+t('start');
      const desc=label(1-s.t)+' · '+suit(last.c)+' '+coord(last.from)+' → '+coord(last.to);
      let note=fault?mistake(fault):moves[at-2]?.c===last.c?t('counter',{a:label(1-s.t),c:suit(last.c)}):'';
      if(end&&at===moves.length)note=finishText();
      return desc+(note?'<br>'+note:'');
    }
    if(end)return t(end.why);
    if(hint)return icon('hint')+(hint.value<0?t('lost'):cardText(hint.m)+' · '+(hint.value>0?t('winIn',{n:(hint.d+1)/2}):t('hold')));
    if(preview) {
      if(game.sleeping(s)===preview.c)return t('wait');
      const targets=inspect(s,preview.side,preview.c);
      return label(preview.side)+' · '+t('how'+preview.c)+(targets.length?(s.t!==preview.side?' · '+t('threat'):''):' · '+t('no'));
    }
    if(last){
      const pass=t('gift',{a:label(1-s.t),b:label(s.t),c:suit(last.c)});
      return icon('gift')+'<span>'+pass+(bot()?'<br>'+t('thinking'):'')+'</span>';
    }
    if(mode==='seal')return t('wait');
    if(mode==='pair')return t('pairInfo');
    if(mode==='levels'){
      if(index===0)return '<span>'+t('first')+'<br><b>'+t('giftRule')+'</b></span>';
      if(index===1)return t('pass');
      if(index===2)return t('trap');
      if(index===3)return t('holdHelp');
      if(index===5)return t('inspect');
      if(index===18||index===20)return suit(index===18?4:5)+' · '+t(index===18?'how4':'how5');
    }
    return game.plank.some(Boolean)?t('bridge'):game.water.size?t('water'):t('pass');
  }
  const inspect=(s,side,c)=>game.legal({...s,t:side}).filter(m=>m.c===c);
  function hand(side,s,last,finished){
    const activeSide=!finished&&s.t===side;
    let html=`<div class="who"><img alt="" src="${names[side]}.webp"><span>${label(side)} ${side?'↓':'↑'}</span>${activeSide?'<b class="turn"><span>'+t('turn')+'</span></b>':''}</div><div class="cards">`;
    for(let c=0;c<6;c++){
      if(!(game.owns(s,side)&(1<<c)))continue;
      const resting=game.sleeping(s)===c,give=last?.c===c,chosen=!forecast&&(preview?.c===c||(hint?.value>=0&&hint.m.c===c));
      html+=`<button data-c="${c}" data-side="${side}" aria-label="${label(side)} · ${suit(c)} · ${resting?t('wait'):t('how'+c)}" aria-pressed="${chosen}" class="card${resting?' resting':''}${give?' incoming':''}${chosen?' chosen':''}" ${review>=0||finished||bot()?'disabled':''}>${glyph(c,side)}<span>${suit(c)}</span>${give?'<i>'+(resting?'Ⅱ':icon('gift'))+'</i>':''}</button>`;
    }
    const el=$('.hand.'+names[side]);
    el.classList.toggle('active',activeSide);
    el.innerHTML=html+'</div>';
  }
  function paint(){
    const at=review>=0?review:moves.length;
    const s=forecast?.next??states[at],last=forecast?.move??moves[at-1];
    const finished=forecast?.end||(end&&at===moves.length);
    $('#board').classList.toggle('forecast',!!forecast);
    $('#message').classList.toggle('forecast',!!forecast);
    const fault=review>0?errorAt(at-1):null;
    const n=game.n;
    const on=review<0&&!finished&&!bot();
    const legal=on?game.legal(s):[];
    const threats=!forecast&&preview&&s.t!==preview.side?inspect(s,preview.side,preview.c):[];
    $('#board').style.setProperty('--n',n);
    $('#board').dataset.side=s.t;
    const round=finished||review>=0 ? Math.max(1,Math.ceil(at/2)) : 1+Math.floor(at/2);
    $('#counter').textContent=t('round',{n:Math.min(12,round)});
    $('#mode span').textContent=mode==='levels'?t(mode)+' '+(index+1)+' / '+count:
      (mode==='ai'||mode==='seal')?t(mode)+' · '+t(strengths[memory.level]):t(mode);
    $('#sound').innerHTML=icon(memory.sound?'sound':'mute');
    $('#sound').setAttribute('aria-label',t(memory.sound?'mute':'sound'));
    const paths=$('#paths');
    paths.setAttribute('viewBox',`0 0 ${n*100} ${n*100}`);
    paths.innerHTML=(last?arrow(last,n,names[1-s.t]+' trace'):'')+
      (fault?arrow(fault.best,n,'best'):'');
    let html='';
    for(let i=0;i<n*n;i++){
      const kind=game.water.has(i)||(s.w&game.plank[i])?'water':game.plank[i]?'bridge':i<n?'north':i>=n*(n-1)?'south':'plain';
      const m=legal.find(m=>m.to===i);
      let classes='cell '+kind, content='', aria=coord(i);
      if(last?.from===i) content+=`<i class="origin ${names[1-s.t]}">${paw}</i>`;
      if(m){
        classes+=' legal '+names[s.t];
        aria+=' '+suit(m.c);
        if(s.pos[1-s.t]===i){classes+=' capture';aria+=' '+t('catch');}
        else content+=`<i class="target">${glyph(m.c,s.t,i%n-m.from%n)}</i>`;
        if(forecast&&m.c===last.c)classes+=' selected';
        else if(!forecast&&preview?.side===s.t) classes+=preview.c===m.c?' selected':' dim';
      }
      if(threats.some(e=>e.to===i))classes+=' danger';
      if(!forecast&&((hint?.value>=0?hint.m.to:undefined)??fault?.best.to)===i)classes+=' pick';
      if(s.pos.includes(i)){classes+=' occupied';aria+=' '+label(s.pos.indexOf(i));}
      if(!forecast&&((review>=0&&(i===last?.from||i===last?.to||i===fault?.best.to))||(hint?.value>=0&&hint.m.to===i)))
        content+='<small>'+coord(i)+'</small>';
      html+=`<button class="${classes}" data-cell="${i}" aria-label="${aria}" ${m&&!locked&&!forecast?'':'disabled'}>${tile(i,kind)}${content}</button>`;
    }
    $('#cells').innerHTML=html;
    $$('#pieces img').forEach((img,j)=>{
      img.style.left=(s.pos[j]%n)*100/n+'%';
      img.style.top=Math.floor(s.pos[j]/n)*100/n+'%';
      const dx=s.pos[1-j]%n-s.pos[j]%n;
      const right=dx?dx>0:(s.pos[j]%n===0||s.pos[j]%n<n-1&&!j);
      img.style.scale=right===!!j?'-1 1':'1 1';
      img.hidden=s.pos[0]===s.pos[1]&&j===s.t;
      img.classList.toggle('active',!finished&&s.t===j&&review<0);
      hand(j,s,last,finished);
    });
    $('#message').innerHTML=message(at,s,last,fault);
    $('#actions').hidden=review>=0;
    $('#review').hidden=review<0;
    if(review>=0){
      $('#review b').textContent=review+' / '+moves.length;
      $('[data-act=next]').disabled=review===moves.length;
      $('[data-act=prev]').disabled=!review;
    }
    $('[data-act=undo]').disabled=!moves.length;
    const action=$('#actions [data-icon=hint]');
    action.dataset.act=end?'result':'hint';
    action.innerHTML=icon(end?'flag':'hint')+'<span>'+t(end?'result':'hint')+'</span>';
    action.disabled=!end&&(!on||locked);
    $('[data-act=review]').disabled=!moves.length;
  }

  const button=(id,text,style='',attr='')=>`<button data-act="${id}" class="${style}" ${attr}>${text}</button>`;
  const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
  const goBack=()=>button('resume',t('resume'),'main');
  let nextStrength;
  function dailyLabel() {
    const date=new Date().toLocaleDateString(BooplandI18n.language);
    return date+(memory.daily===pickDay()?' · '+t('done'):'');
  }
  function refreshDaily(){
    const date=$('#dailyDate');
    if(date)date.textContent=dailyLabel();
  }
  window.BooplandDay?.onChange(refreshDaily);
  if(!feed)window.addEventListener('storage',event=>{
    if(event.key!==storageKey||!event.newValue)return;
    let other;
    try{other=JSON.parse(event.newValue)}catch{return}
    if(other?.daily===pickDay()){memory.daily=other.daily;refreshDaily()}
    if(!Array.isArray(other?.progress))return;
    memory.progress.forEach((mark,i)=>{
      const value=other.progress[i];
      if(![1,2].includes(value)||value<=mark)return;
      memory.progress[i]=value;
      const button=$('.levels [data-index="'+i+'"]');
      if(button){
        button.classList.add('done');
        button.innerHTML=(i+1)+'<i>'+icon(value===2?'star':'check')+'</i>';
      }
    });
    const score=$('#chapterProgress');
    if(score)score.textContent=chapterProgress();
  });
  const chapterProgress=()=>t('done')+' '+memory.progress.filter(Boolean).length+'/'+count+' · '+t('medal');
  function menu() {
    let html='<div class="modes">'+modes.map((m,i)=>button('tab',icon(['map','sun','crown','swap'][i])+t(m),menuTab===m?'chosen':'',`data-tab="${m}"`)).join('')+'</div>';
    if(menuTab==='levels'){
      html+=`<p id="chapterProgress">${chapterProgress()}</p><div class="levels">`;
      memory.progress.forEach((mark,i)=>{
        html+=button('level',(i+1)+(mark?'<i>'+icon(mark===2?'star':'check')+'</i>':''),
          (mark?'done ':'')+(mode==='levels'&&index===i?'chosen':''),`data-index="${i}"`);
      });
      html+='</div>';
    }else if(menuTab==='daily'){
      html+=`<p id="dailyDate">${dailyLabel()}</p><p>${t('rules1')}</p>`+row(button('start',t('start'),'main'));
    }else{
      html+='<p>'+t(menuTab+'Info')+'</p>';
      if(menuTab==='ai')html+=row(...strengths.map((x,i)=>button('strength',t(x),i===nextStrength?'chosen':'',`data-skill="${i}"`)));
      html+=row(button('start',t('start'),'main'));
      if(menuTab==='ai')html+='<p>'+t('wait')+'</p>'+row(button('seal','Ⅱ '+t('seal')));
    }
    return html;
  }
  function result(){
    const fault=turningPoint(), winner=end.win, success=winner===0;
    const art=names.map((a,i)=>winner===i||winner<0?`<img src="${a}.webp" alt="">`:'').join('');
    let html=`<div class="summary">${art}<h3>${t(end.why)}</h3></div>`;
    if(winner!==-1&&moves.length>1)html+='<p class="tip">'+finishText()+(fault?'<br>'+mistake(fault):'')+'</p>';
    else if(fault)html+='<p class="tip">'+mistake(fault)+'</p>';
    if(mode==='levels'&&success){
      if(memory.progress.every(Boolean))html+='<p>'+t('all')+'</p>';
      else html+=`<p>${assisted?t('medal'):'★ '+t('done')+' · '+memory.progress.filter(Boolean).length+' / '+count}</p>`;
    }
    html='<div class="outcome">'+html+'</div><div class="choices">';
    if(fault)html+=row(button('again',t('again'),'main'));
    html+=row(button('review',icon('review')+t('review')),button('retry',t('retry'),!success&&!fault?'main':''));
    if(mode==='levels'&&success&&index<count-1)html+=row(button('advance',t('nextLevel'),'main'));
    else if(mode==='ai'||mode==='seal'||mode==='pair')html+=row(button('new',t('new'),success||mode==='pair'?'main':''));
    else html+=row(button('menu',t('modes')));
    return html+'</div>';
  }
  function popup(){
    dialog.dataset.screen=screen==='menu'?'menu-'+menuTab:screen;
    let title='',html='';
    if(screen==='menu'){title=t('modes');html=menu();}
    else if(screen==='help'){
      html=`<p>${t('rules1')}</p><p>${t('rules2')} ${t('holdHelp')}${game.sealed?' '+t('wait'):''}</p><div class="helpgrid">`;
      for(let c=0;c<6;c++)html+=`<div>${glyph(c)}<span><b>${suit(c)}</b><br>${t('how'+c)}</span></div>`;
      html='<div class="manual" tabindex="0">'+html+'</div><p>'+t('rules3')+'</p></div>'+row(goBack());
    }else if(screen==='retry'){
      title=t('replace');
      html=row(goBack(),button('replace',t('retry')));
    }else if(screen==='result'){
      title=end.win===-1?t('draw'):t('won',{a:label(end.win)});
      html=result();
    }else{
      html=`<p>${$('#mode span').textContent} · ${$('#counter').textContent}</p><p>${saveLabel()}</p>`+
        row(goBack())+row(button('menu',t('modes')),button('retry',t('retry')));
      if(mode==='ai'||mode==='seal'||mode==='pair')html+=row(button('new',t('new')));
    }
    if(feed&&['result','menu'].includes(screen))html+='<div class="feed">'+feed.saveNote+'</div>';
    $('#heading').textContent=title||t(screen);
    $('.scroll').innerHTML=html;
    $('.scroll').scrollTop=0;
    if(!dialog.open)dialog.showModal();
    const target=$('.scroll .main')||$('.bar button');
    target.focus({preventScroll:true});
  }
  function open(id){
    cancel();screen=id;
    if(id==='menu'){menuTab=mode==='seal'?'ai':mode;nextStrength=memory.level;}
    save();popup();
  }
  function resume(){
    if(!screen&&review>=0){review=-1;preview=null;hint=null;paint();if(end){open('result');return;}}
    screen='';dialog.close();paint();
    if(!end)queue();
  }
  function activate(id,el){
    switch(id){
      case 'help':case 'menu':case 'pause':case 'result':open(id);break;
      case 'resume':resume();break;
      case 'undo':undo();break;
      case 'retry':
        if(moves.length&&!end)open('retry');
        else enter(mode,index,{day});
        break;
      case 'replace':enter(mode,index,{day});break;
      case 'again':rewind(turningPoint().i);break;
      case 'hint':
        if(!active())return;
        preview=null;
        hint=hint?null:game.rank(states)[0];assisted=true;save();paint();break;
      case 'review':
        cancel();dialog.close();screen='';preview=null;hint=null;
        review=end&&turningPoint()?critical.i+1:moves.length;
        paint();break;
      case 'prev':case 'next':
        review=Math.max(0,Math.min(moves.length,review+(id==='prev'?-1:1)));paint();break;
      case 'tab':menuTab=el.dataset.tab;popup();break;
      case 'strength':nextStrength=Number(el.dataset.skill);popup();break;
      case 'level':enter('levels',Number(el.dataset.index));break;
      case 'advance':enter('levels',index+1);break;
      case 'new':enter(mode,pickFree(mode));break;
      case 'seal':memory.level=nextStrength;enter('seal',pickFree('seal'));break;
      case 'start':
        if(menuTab==='daily')enter('daily',pickDay()%GiftMaps.daily.length);
        else{if(menuTab==='ai')memory.level=nextStrength;enter(menuTab,pickFree(menuTab));}
        break;
    }
  }
  // The preview is a projection, never a move. Holding a square must not
  // alter history, trigger the AI or cause a second tap on release.
  function stopPreview(){
    if(press)clearTimeout(press.timer);
    press=null;
    if(forecast) {
      forecast=null;
      paint();
    }
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    ignoreTap=false;
    const target=e.target.closest('.cell.legal');
    if(!target||!active())return;
    const move=game.legal(state()).find(m=>m.to===Number(target.dataset.cell));
    if(!move)return;
    const timer=setTimeout(()=>{
      if(!active()||document.hidden)return;
      ignoreTap=true;
      forecast={move,...game.apply(states,move)};
      paint();
      fx('tap');
    },300);
    press={timer,x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  document.addEventListener('pointermove',e=>{
    if(press?.id===e.pointerId&&!forecast&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12){
      ignoreTap=true;
      stopPreview();
    }
  });
  for(const type of ['pointerup','pointercancel']){
    window.addEventListener(type,e=>{if(press?.id===e.pointerId)stopPreview();},true);
  }
  window.addEventListener('blur',stopPreview);
  $('#board').addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('click',event=>{
    if(ignoreTap&&event.detail>0){ignoreTap=false;return;}
    const el=event.target.closest('button');
    if(!el||el.disabled||dialog.open&&!dialog.contains(el))return;
    if(el.id==='sound'){
      memory.sound=!memory.sound;
      if(memory.sound)fx('tap');
      save('sound');paint();
    }else if(el.dataset.cell!=null&&active()){
      const m=game.legal(state()).find(m=>m.to===Number(el.dataset.cell));
      if(m)play(m);
    }else if(el.dataset.c!=null&&active()){
      const c=Number(el.dataset.c),side=Number(el.dataset.side);
      preview=preview?.c===c?null:{side,c};hint=null;fx('tap');paint();
    }else if(el.dataset.act){fx('tap');activate(el.dataset.act,el);}
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();resume();});
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(screen||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape') {
      e.preventDefault();
      if(preview||hint){hint=preview=null;paint();}
      else if(review>=0)resume();
      else open('pause');
    }else if(review>=0&&['ArrowRight','ArrowLeft'].includes(e.key))activate(e.key==='ArrowRight'?'next':'prev');
    else if(review<0&&e.key.toLowerCase()==='z')undo();
  });
  window.addEventListener('boopland:languagechange',()=>{paint();if(screen)popup();});
  window.addEventListener('pagehide',()=>{save();cancel();});
  window.addEventListener('pageshow',e=>{if(e.persisted&&!screen&&review<0)open(end?'result':'pause');});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(!screen&&!end&&review<0)open('pause');
      else if(end&&!screen&&review<0)open('result');
      sfx?.suspend().catch(()=>{});
    }
  });
  for(const el of $$('.bank')) el.innerHTML=icon('flag')+icon('flag')+icon('flag');
  boot();
})();
