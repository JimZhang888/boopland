(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const {svg, path, group, badge, colors} = Ink;
  const {t}=BooplandI18n;
  const names='flower moon leaf star heart drop'.split(' ');
  const page=$('page'), tray=$('tray'), stage=$('stage'), sheet=$('sheet'), bug=$('bug'), cat=$('cat');
  // Each line pairs a hanging order (top row first) with the route through
  // those positions. Spaces are rests, also marked by gaps between the dots.
  const songs = [
    ['012','02'], ['021','120'], ['102','010'], ['201','2110'], ['120','0201'], ['210','012 10'],
    ['0312','0231'], ['2103','3012'], ['1230','011 23'], ['3120','021 30'], ['2031','332 11'], ['1320','013 310'],
    ['42013','0314'], ['12340','414 20'], ['03241','022 41'], ['34120','012 430'], ['20431','321 123'], ['41302','0314 210'],
    ['154302','03521'], ['032514','014 523'], ['512340','252 404'], ['345120','034 4210'], ['420531','510 2305'], ['205413','0314 1425'],
    ['52041','404 1323'], ['342501','0031 4425'], ['105234','123 450 12'], ['231405','514 220 415'], ['415032','035 142 530'], ['012345','0314 252 410']
  ];
  const presets=[
    [[.16,.4],[.5,.64],[.84,.4]],
    [[.16,.64],[.5,.36],[.84,.64]],
    [[.16,.3],[.5,.5],[.84,.7]],
    [[.16,.7],[.5,.5],[.84,.3]]
  ];
  const icons={
    back:'M10 5L3 12L10 19M4 12Q13 11 21 12',
    sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q24 12 19 18',
    mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
    help:'M7 8C7 1 19 2 17 9Q16 11 13 12T12 15M12 19v1',
    close:'M5 5L19 19M19 5L5 19',
    slow:'M3 15C3 4 17 4 17 15H3ZM16 11C21 3 25 14 20 14L17 15M5 16L4 19M14 16L15 19M2 15H1M7 14L9 10L13 12',
    replay:'M5 10a8 8 0 1 1 1 7M4 4V11H11',
    infinite:'M12 12C6 2 1 6 1 12S7 20 12 12S23 4 23 12S17 20 12 12Z',
    grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
    watch:'M1 12Q12 -3 23 12Q12 27 1 12ZM9 12a3 3 0 1 1 6 0a3 3 0 1 1 -6 0',
    turn:'M8 18L4 12Q4 9 7 11L9 13V4C9 1 13 1 13 4V9Q21 8 20 14L18 21H10ZM3 5L5 6M17 4L19 2',
    next:'M4 12H20M13 5L20 12L13 19',
    check:'M3 12L10 19L21 5'
  };
  const icon = name=>svg('0 0 24 24',path(icons[name],'none','currentColor',2));
  const flower = svg('-24 -24 48 48',path('M-7 -9C-10 -25 11 -25 8 -9C23 -15 27 4 12 5C25 18 5 26 0 12C-4 26 -24 18 -12 5C-28 4 -23 -15 -7 -9Z','#ffcb53','#97592c',2.2)+path('M-3 0a3 3 0 1 1 6 0a3 3 0 1 1 -6 0','#a9602c'),'seal');
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  bug.innerHTML=Ink.bug;
  cat.innerHTML=Ink.kitten();
  const grain=document.createElement('canvas');
  grain.width=grain.height=180;
  const ctx=grain.getContext('2d'), pixels=ctx.createImageData(180,180);
  let seed=319;
  for(let i=0;i<pixels.data.length;i+=4){
    seed=seed*16807%2147483647;
    pixels.data.set([91,61,29,Math.pow(seed/2147483647,3)*32],i);
  }
  ctx.putImageData(pixels,0,0);
  document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')');

  const key='boopland.lantern-echo.v1';
  if(!window.BooplandProgress)return;
  function merge(next,other){
    if(Number.isSafeInteger(other.best))next.best=Math.max(next.best,other.best);
    if(Number.isSafeInteger(other.mirrorBest))next.mirrorBest=Math.max(next.mirrorBest,other.mirrorBest);
    next.earned=next.earned.map((v,i)=>[1,2].includes(other.earned?.[i])?Math.max(v,other.earned[i]):v);
  }
  const book=window.BooplandFeed?.storage ?? window.BooplandProgress({merge,settings:{slow:[false,true]}});
  let saved;
  try {saved=JSON.parse(book.getItem(key))} catch {}
  const data={
    earned:songs.map((_,i)=>[1,2].includes(saved?.earned?.[i])?saved.earned[i]:0),
    mirrorBest:Number.isSafeInteger(saved?.mirrorBest)&&saved.mirrorBest>0?saved.mirrorBest:0,
    best:Number.isSafeInteger(saved?.best)&&saved.best>0?saved.best:0,
    slow:saved?.slow===true,sound:saved?.sound!==false
  };
  const save=setting=>{try{book.setItem(key,JSON.stringify(data),setting)}catch{}};
  const resume=()=>data.earned.includes(0)?data.earned.indexOf(0):songs.length-1;
  let level=window.BooplandFeed?.pick(songs.length) ?? resume(), endless=false, round=0, record=false, guided=false, used=false;
  let order=[], route=[], rests=[], lamps=[], points=[], home, size, chapter, pos=0, state, current=-1, panel;
  let mirror = false, rule = '', answer = [];
  const bestKey = () => mirror ? 'mirrorBest' : 'best';
  // A row is mirrored in place. Reversing time is a separate operation.
  function reflection(i) { return i + 2 - 2 * (i % 3); }
  function response(notes, mode) {
    const copy = notes.slice();
    if (mode === 'backward' || mode === 'both') copy.reverse();
    return mode === 'reflection' || mode === 'both' ? copy.map(reflection) : copy;
  }
  function weave(round, random = Math.random) {
    // Pick endpoints so all four answers (including a straight echo) start
    // differently. A lucky palindrome cannot bypass a change of rule.
    const notes = [], length = Math.min(12, 4 + Math.floor(round / 3));
    for (let i = 0; i < length; i++) {
      const options = [0,1,2,3,4,5].filter(k =>
        (i !== 0 || k % 3 !== 1) &&
        (i !== length-1 || (k % 3 !== 1 && Math.floor(k/3) !== Math.floor(notes[0]/3))) &&
        (k !== notes.at(-1) || k !== notes.at(-2)));
      notes.push(options[Math.floor(random()*options.length)] ?? options[0]);
    }
    return notes;
  }
  function mirrorRound() {
    rule = ['backward','reflection','both'][round % 3];
    route = weave(round);
    rests = [3,6,9].filter(i => i < route.length);
    setup();
  }
  let audio;
  function wake(){
    if(!data.sound||sheet.open||document.hidden) return;
    try {
      audio ||= new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  function chime(id,delay=0,scale=1){
    if(!data.sound||!audio||audio.state!=='running'||document.hidden) return;
    const at=audio.currentTime+delay;
    for(const ratio of [1,2.01,3.98]){
      const osc=audio.createOscillator(), gain=audio.createGain();
      osc.frequency.value=[392,440,523.25,587.33,659.25,784][id]*ratio*scale;
      gain.gain.setValueAtTime(.0001,at);
      gain.gain.exponentialRampToValueAtTime(.09/(ratio*ratio),at+.014);
      gain.gain.exponentialRampToValueAtTime(.0001,at+1.1/ratio);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);osc.stop(at+1.2);
    }
  }
  document.addEventListener('pointerdown',wake);
  document.addEventListener('keydown',wake);

  // A single demonstration timer. Pausing a tab or a sheet preserves both
  // the lit note and the remaining gap, even during a repeated note.
  let timer, task, deadline, remaining;
  function stop(){clearTimeout(timer);timer=task=null}
  function pause(){
    if(timer){ clearTimeout(timer);timer=null;remaining=Math.max(0,deadline-performance.now()) }
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  }
  function unpause(){
    if(document.hidden||sheet.open)return;
    if(audio&&data.sound) wake();
    if(task&&!timer){
      deadline=performance.now()+remaining;
      timer=setTimeout(()=>{const fn=task;timer=task=null;fn()},remaining);
    }
  }
  function later(fn,ms){stop();task=fn;remaining=ms;unpause()}
  document.addEventListener('visibilitychange',()=>document.hidden?pause():unpause());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',unpause);

  function formation(n,variant){
    if(n===3)return presets[variant%4];
    const flip=variant%2?1:-1;
    const row=(arr,y)=>arr.map((x,i)=>[x,y+flip*(i%2?1:-1)*(.025+.01*(variant%3))]);
    if(n===4) return [...row([.245,.755],.245),...row([.245+flip*.065,.755+flip*.065],.755)];
    if(n===5) return variant%2?[...row([.32,.68],.24),...row([.16,.5,.84],.76)]:
      [...row([.16,.5,.84],.24),...row([.32,.68],.76)];
    return [...row([.16,.5,.84],.24),...row([.16,.5,.84],.76)];
  }
  function layout(){
    const w=stage.clientWidth,h=stage.clientHeight;
    const tiny=h<285 && w>480;
    const multi=order.length>3;
    const catWidth=Math.min(w*(tiny ? .21 : .58),h*(tiny ? .61 : multi ? .41 : .49),362);
    cat.style.width=catWidth+'px';
    const floor=h-catWidth*(tiny ? .1 : .60);
    const fieldW=Math.min(w*(tiny ? .74 : .96),floor*(multi?1.77:2.05),990);
    const cx=w*(tiny ? .435 : .5);
    cat.style.left=(tiny?w*.865:w/2)+'px';
    const coords=formation(order.length,endless?3:level);
    
    const ropeY=x=>12+Math.min(38,h*.074)*(1-4*(x/w-.5)**2);
    const anchor=ropeY(cx);
    const fieldH=Math.max(0,floor-anchor);
    size=Math.min(fieldW*(order.length===4 ? .367 : .32),fieldH*(multi ? .436 : .68),255);
    const minY=anchor+size*.43;
    const maxY=floor-size*.67;
    points=coords.map(([x,y],i)=>{
      const px=cx+(x-.5)*fieldW;
      const py=Math.max(minY,Math.min(maxY,anchor+fieldH*y));
      const a=lamps[i];
      Object.assign(a.style,{left:px-size/2+'px',top:py-size*.44+'px',width:size+'px',height:size*.88+'px'});
      return [px,py];
    });
    const cords=points.map(([x,y],i)=>{
      const x0=x,y0=ropeY(x);
      const base=y-size*(Ink.heights[order[i]]+15)/156;
      return path(`M${x0} ${y0}Q${x-1.8} ${(y0+base)/2} ${x} ${base}`,'none','#72533b',1.6)+
        path(`M${x-3} ${y0-3}l-1 6m4 -6l-1 7m4 -7l-1 6`,'none','#895738',2);
    }).join('');
    const branchSize=Math.min(1.55,w/1120,h/378);
    const branch=group('translate(0 12) scale('+branchSize+')',Ink.spray(5,(x)=>(ropeY(x*branchSize)-12)/branchSize));
    $('rope').innerHTML=svg(`0 0 ${w} ${h}`,
      path('M-1 12Q'+w/2+' '+(2*ropeY(w/2)-12)+' '+w+' 12','none','#816347',2.8)+
      path('M-1 11Q'+w/2+' '+(2*ropeY(w/2)-13)+' '+w+' 11','none','#c6a06d',1)+cords+
      group('translate(0 0)',branch)+group('translate('+w+' 0) scale(-1 1)',branch));
    const frame=page.getBoundingClientRect();
    $('pond').innerHTML=Ink.pond(page.clientWidth,page.clientHeight,Math.round(stage.getBoundingClientRect().bottom-frame.top-catWidth*.21),chapter);
    bug.style.width=Math.max(size*.43,36)+'px';
    home=[tiny?w*.79:w/2+catWidth*.38,h-catWidth*.46];
    fly(current,false);
  }
  function fly(at,animate=true){
    if(!home)return;
    const [x,y]= at<0?home:points[at];
    const side=x>stage.clientWidth/2?-1:1;
    const nx=at<0?x:x+side*size*.32, ny=at<0?y:y-size*.3;
    const bx=parseFloat(bug.style.left),by=parseFloat(bug.style.top);
    bug.classList.toggle('flip',at<0||side===1);
    if(animate&&Number.isFinite(bx)&&Math.hypot(nx-bx,ny-by)>20){
      const dx=(nx+bx)/2,dy=Math.max(6,Math.min(by,ny)-size*.6);
      const trail=$('trail');
      trail.innerHTML=svg('0 0 '+stage.clientWidth+' '+stage.clientHeight,
        path(`M${bx} ${by} Q${dx} ${dy} ${nx} ${ny}`,'none','#d99032',2.6,'stroke-dasharray="2 9"'));
      pulse(trail,'flash',770);
    }
    bug.style.transition=animate?'left .2s ease-out,top .2s ease-out':'none';
    bug.style.left=nx+'px';bug.style.top=ny+'px';
    cat.style.setProperty('--look',(at<0?0:(x/stage.clientWidth-.5)*25)+'deg');
    current=at;
  }
  const pulses=new WeakMap();
  function pulse(el,cls,ms){
    clearTimeout(pulses.get(el)); el.classList.remove(cls);void el.offsetWidth;
    el.classList.add(cls);
    pulses.set(el,setTimeout(()=>el.classList.remove(cls),ms));
  }
  function shine(at){
    lamps.forEach((a,i)=>a.classList.toggle('lit',i===at));
    fly(at);
    if(at>=0){pulse(cat,'nod',265);chime(order[at])}
  }
  function dots(){
    const num=state==='watch'?pos+Number(current>=0&&lamps[current].classList.contains('lit')):pos;
    const watching = state === 'watch';
    const gaps = watching || rule !== 'backward' && rule !== 'both' ? rests : rests.map(i => route.length - i);
    $('score').innerHTML=(watching ? route : answer).map((index,i)=>{
      const stamped=state!=='watch'&&i<num;
      const bad=state==='lost'&&i===pos;
      const cls=stamped?'done':bad?'done miss':i<num?'mark':state==='turn'&&i===pos?'current':'';
      return `<span class="dot ${cls} ${gaps.includes(i)?'break':''}">${stamped?svg('-24 -24 48 48',badge(order[index],true)):bad?icon('close'):''}</span>`;
    }).join('');
    $('score').setAttribute('aria-label',Math.min(num,route.length)+' / '+route.length);
  }
  function sync(){
    page.dataset.state=state;
    page.dataset.rule=rule;
    const won=state==='won', lost=state==='lost', done=won||lost;
    const text=won?(endless?(record?'record':'cleared'):level===29?'finish':!used&&!guided?'perfect':'clear'):
      lost?(endless?'over':'wrong'):state;
    $('instruction').textContent=mirror&&!done
      ? (state==='watch'?t('watch')+' · ':'')+t(rule)
      : t(text,{n:round});
    $('stateIcon').innerHTML=won?(!used&&!guided&&!endless?flower:icon('check')):icon(lost?'close':state);
    const label=endless?t('round',{n:round+Number(!won)}):t('level',{n:level+1});
    $('levels').querySelector('span').textContent=endless?'∞ '+(round+Number(!won)):(level+1)+' / 30';
    $('levels').setAttribute('aria-label',t('levels')+' · '+label);
    $('audio').innerHTML=icon(data.sound?'sound':'mute');
    $('audio').setAttribute('aria-pressed',data.sound);
    $('slow').setAttribute('aria-pressed',data.slow);
    $('slow').hidden=done;
    $('infinite').setAttribute('aria-pressed',endless);
    $('infinite').querySelector('span').textContent=endless&&lost?t('best',{n:data[bestKey()]}):t(mirror?'mirror':'infinite');
    $('infinite').setAttribute('aria-label',t(mirror?'mirror':'infinite')+(endless?' · '+t('best',{n:data[bestKey()]}):''));
    $('replay').hidden=done&&endless;
    $('replay').classList.toggle('primary',lost&&!endless);
    $('action').classList.toggle('guide',lost&&!endless);
    $('replay').disabled=!done&&(state==='watch'||(endless&&used));
    $('replay').querySelector('span').textContent=done?t(won?'again':'retry'):t('replay')+(endless?' ×'+Number(!used):'');
    const action=won?(endless?'continue':level===29?'levels':'next'):endless?'again':'guide';
    $('levels').hidden=action==='levels';
    $('action').hidden=!done;
    $('action').innerHTML='<i>'+icon(action==='again'?'replay':action==='guide'?'turn':action==='levels'?'grid':'next')+'</i><span></span>';
    $('action').querySelector('span').textContent=t(action);
    lamps.forEach((a,i)=>{
      a.setAttribute('aria-disabled',state!=='turn');
      a.tabIndex=state==='turn'?0:-1;
      a.setAttribute('aria-label',t(names[order[i]])+' · '+(i+1));
      a.classList.toggle('hint',(lost||state==='turn'&&!endless&&(guided||level===0&&!data.earned[0]))&&i===answer[pos]);
    });
    dots();
  }

  function demonstrate(){
    pos=0;
    state='watch';
    stop();
    lamps.forEach(a=>a.classList.remove('lit','hint','wrong','right'));
    fly(-1,false);sync();
    const beat=()=>{
      const slow=data.slow;
      const speed=slow?1.55:!endless&&level<3?1.23:1;
      shine(route[pos]);dots();
      $('score').setAttribute('aria-label',t('step',{n:pos+1})+' · '+t(names[order[route[pos]]]));
      later(()=>{
        lamps[route[pos]].classList.remove('lit');
        pos++;
        if(pos===route.length){
          fly(-1);pos=0;state='turn';sync();return;
        }
        later(beat,(rests.includes(pos)?380:route[pos]===route[pos-1]?246:158)*speed);
      },510*speed);
    };
    later(beat,!endless&&level===0&&!data.earned[0]?740:420);
  }
  function setup(){
    answer=response(route,rule);
    stage.querySelectorAll('.petal').forEach(bit=>bit.remove());
    chapter=endless?Math.min(4,Math.floor(round/3)):Math.floor(level/6);
    page.style.setProperty('--sky',['#fcf2df','#faf0d0','#eff0dc','#ffe4cd','#eee7dc'][chapter]);
    tray.replaceChildren();
    lamps=order.map((id,i)=>{
      const button=document.createElement('button');
      button.className='lamp';
      button.innerHTML=Ink.lamp(id)+'<div class="pointer">'+Ink.hand+'</div>';
      button.onclick=()=>tap(i);
      tray.append(button);
      return button;
    });
    current=-1;
    layout();
    demonstrate();
  }
  function start(i,help=false){
    level=i; endless=mirror=false; rule=''; used=false; guided=help;
    const [line,notes]=songs[i];
    order=Array.from(line,Number);
    route=[];rests=[];
    for(const note of notes){
      if(note===' ')rests.push(route.length);
      else route.push(+note);
    }
    setup();
  }
  function randomNote(){
    const last=route.at(-1);
    const options=order.map((_,i)=>i).filter(k=>k!==last||last!==route.at(-2));
    route.push(options[Math.floor(Math.random()*options.length)]);
    if(route.length>12)route.shift();
    rests=route.length>5?[3,6,9]:[];
  }
  function challenge(variant=false){
    mirror=variant;rule='';
    endless=true;round=0;used=guided=record=false;
    order=[0,1,2,3,4,5];
    for(let i=5;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    if(mirror){mirrorRound();return;}
    route=[];
    for(let i=0;i<3;i++)randomNote();
    setup();
  }
  function celebrate(){
    if(!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const [cx,cy]=[cat.offsetLeft,cat.offsetTop+cat.clientHeight*.55];
    for(let i=0;i<17;i++){
      const bit=document.createElement('div'), n=i%6;
      bit.className='petal';
      bit.style.left=cx+'px';
      bit.style.top=cy+'px';
      bit.innerHTML=svg('-12 -12 24 24',path(i%3?Ink.star:'M0 11 Q-16 -2 -5 -10L0 -6 L5 -10 Q16 -3 0 11',colors[n][0],colors[n][2],1.2));
      stage.append(bit);
      const dx=Math.cos(i*2.42)*Math.min(stage.clientWidth*.42,270);
      const dy=-size*(.6+Math.sin(i*1.95)*.47);
      const animation=bit.animate([
        {transform:'scale(.4)',opacity:0},
        {transform:'translate('+dx*.77+'px,'+dy+'px) rotate('+(i*33)+'deg)',opacity:1,offset:.45},
        {transform:'translate('+dx+'px,'+(dy*.2)+'px) rotate('+(i*66)+'deg)',opacity:0}
      ],{duration:1020+i*33,easing:'ease-out'});
      animation.onfinish=()=>bit.remove();
    }
  }
  function tap(i){
    if(sheet.open||document.hidden||!lamps[i])return;
    if(state==='watch'){
      pulse($('stateIcon'),'notice',380);
      return;
    }
    if(state!=='turn')return;
    stop();
    if(i!==answer[pos]){
      
      state='lost';
      lamps[i].classList.add('wrong');
      shine(answer[pos]);chime(0,0,.5);
    } else {
      shine(i);
      pulse(lamps[i],'right',330);
      pos++;
      if(pos===route.length){
        state='won';
        if(endless){
          const key=bestKey();
          record=++round>data[key];
          data[key]=Math.max(round,data[key]);
        }else data.earned[level]=Math.max(data.earned[level],used||guided?1:2);
        save();
        lamps.forEach(a=>a.classList.add('lit'));
        celebrate();
        chime(2,.09);chime(4,.21);chime(5,.33);
      }else later(()=>shine(-1),315);
    }
    sync();
  }
  function launch(name){
    panel=name;pause();drawPanel();sheet.showModal();
    sheet.querySelector('#content').scrollTop=0;
  }
  function drawPanel(){
    $('heading').textContent=t(panel);
    const content=$('content');
    const line=id=>'<p data-i18n="'+id+'"></p>';
    const primary=(id,ic)=>'<button class="primary">'+icon(ic)+'<span data-i18n="'+id+'"></span></button>';
    if(panel==='levels'){
      try{merge(data,JSON.parse(book.getItem(key))||{})}catch{}
      content.innerHTML='<span></span><div class="grid"></div>'+primary('infinite','infinite');
      content.firstElementChild.textContent=t('count',{n:data.earned.filter(Boolean).length})+' · '+t('gold',{n:data.earned.filter(v=>v===2).length});
      const grid=content.querySelector('.grid');
      songs.forEach((_,i)=>{
        const b=document.createElement('button');
        b.disabled=!window.BooplandFeed && i>resume();
        b.setAttribute('aria-current',i===level&&!endless);
        b.setAttribute('aria-label',t('level',{n:i+1})+(data.earned[i]?' · '+t(data.earned[i]===2?'clean':'passed'):''));
        b.innerHTML=(i+1)+(data.earned[i]===2?flower:'');
        if(data.earned[i])b.className='earned';
        b.onclick=()=>{sheet.close();start(i)};
        grid.append(b);
      });
      content.querySelector('.primary').onclick=()=>{panel='infinite';drawPanel()};
    }else if(panel==='infinite'){
      content.innerHTML=line('rule')+'<strong></strong><br>'+primary('start','infinite')+
        '<section class="variant">'+line('mirrorRule')+'<strong id="mirrorBest"></strong><br>'+
        '<button class="primary" id="mirror"><span>↔</span><span data-i18n="mirror"></span></button></section>'+
        (endless?'<p><button id="return" data-i18n="back"></button></p>':'');
      $('mirrorBest').textContent=t('best',{n:data.mirrorBest});
      $('mirror').onclick=()=>{sheet.close();challenge(true)};
      content.querySelector('strong').textContent=t('best',{n:data.best});
      content.querySelector('.primary').onclick=()=>{sheet.close();challenge()};
      if(endless)$('return').onclick=()=>{sheet.close();start(level)};
    }else{
      content.innerHTML='<div class="demo">'+svg('0 0 305 86',
        [0,2,1].map((j,i)=>group('translate('+(40+110*i)+' 42)',badge(j,true))+(i<2?group('translate('+(81+110*i)+' 32)',path(icons.next,'none','#71664f',2)):'')).join('')+
        group('translate(250 41) scale(.61)',Ink.hand.replace('<svg ','<svg x="-27" y="-28" width="66" height="75" ')))+'</div>'+
        (mirror?line('mirrorRule'):line('how')+line(endless?'rule':'earn'))+primary('ok','check');
      content.querySelector('.primary').onclick=()=>sheet.close();
    }
    BooplandI18n.apply(content);
  }
  $('audio').onclick=()=>{
    data.sound=!data.sound;save('sound');
    if(data.sound){wake();chime(3)} else audio?.suspend().catch(()=>{});
    sync();
  };
  $('help').onclick=()=>launch('help');
  $('levels').onclick=()=>launch('levels');
  $('infinite').onclick=()=>launch('infinite');
  $('close').onclick=()=>sheet.close();
  sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()});
  sheet.addEventListener('close',unpause);
  $('slow').onclick=()=>{data.slow=!data.slow;save('slow');sync()};
  $('replay').onclick=()=>{
    if(state==='turn'){used=true;demonstrate()}
    else if(!endless&&state!=='watch')start(level);
  };
  $('action').onclick=()=>{
    if(endless){
      if(state==='lost') challenge(mirror);
      else if(mirror)mirrorRound();
      else{randomNote();setup()}
    }else if(state==='lost')start(level,true);
    else if(level===29)launch('levels');
    else start(level+1);
  };
  window.addEventListener('keydown',e=>{
    if(e.repeat||sheet.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(/^[1-6]$/.test(e.key))tap(+e.key-1);
  });
  window.addEventListener('boopland:languagechange',()=>{sync();if(sheet.open)drawPanel()});
  start(level);
  new ResizeObserver(layout).observe(stage);
})();
