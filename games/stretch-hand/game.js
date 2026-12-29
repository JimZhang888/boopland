(() => {
  'use strict';
  const P=Pastry,$=q=>document.querySelector(q),field=$('#field'),dialog=$('dialog');
  const text=(key,n)=>BooplandI18n.t('stretch.'+key,{n});
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other){
      next.best.forEach((own,i)=>{
        const a=other.best?.[i],level=P.levels[i];
        if(!Array.isArray(a)||![1,2,3].includes(a[0])||!Number.isInteger(a[1])||
          a[1]<Math.floor(P.gap(level.goal,P.home)-24)||a[1]>level.limit)return;
        own[0]=Math.max(own[0],a[0]);
        own[1]=Math.min(own[1]||a[1],a[1]);
      });
    }
  });
  const key='boopland:stretch-hand:1',count=P.levels.length;
  let saveData={},s,show=false,pointer=null,grip=false,grace=0,ready=false,page='',hold=false;
  let last=0,lastPaint=0,lastHint=-1,clear=false,turns=[],dirty=false,previous='';
  try{saveData=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key))||{}}catch{}
  const best=P.levels.map((l,i)=>{
    const a=saveData.best?.[i];
    return Array.isArray(a)&&Number.isInteger(a[0])&&a[0]>=1&&a[0]<=3&&Number.isInteger(a[1])&&
      a[1]>=Math.floor(P.gap(l.goal,P.home)-24)&&a[1]<=l.limit?a.slice(0,2):[0,0]
  });
  const sum=()=>best.reduce((a,b)=>a+b[0],0);
  function save(){
    if(!s)return;
    const path=s.mode==='draw'&&s.path.length<2000?s.path.slice(1):[];
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({best,index:s.index,path}));$('#storage').hidden=true;}
    catch{$('#storage').hidden=false}
  }
  function start(index,keepHint=false,restore=null){
    pointer=null;grip=hold=false;turns=[];clear=false;lastHint=-1;grace=0;
    if(!keepHint)show=false;
    s=P.fresh(index);
    if(Array.isArray(restore)&&restore.length&&restore.length<2000){
      for(const q of restore){
        if(!Array.isArray(q)||q.length!==2||!q.every((v,i)=>Number.isFinite(v)&&v>=12&&v<=(i?468:388))){
          s=P.fresh(index);break
        }
        P.extend(s,q);
        if(s.mode!=='draw'){s=P.fresh(index);break}
      }
    }
    save();update();
  }
  function message(){
    if(s.mode==='lost')return s.reason;
    if(s.mode==='won')return 'win';
    if(s.mode==='carry'){
      if(grip)return 'ready';
      if(!s.level.wheels.length)return 'carry';
      if(hold)return show&&clear?'clear':'wait';
      return 'brake'
    }
    if(s.warning)return 'risk';
    if(show)return 'follow';
    if(s.level.button&&!s.open)return 'switch';
    if(s.level.wheels.length)return 'rolling';
    return s.index===0||!s.used&&s.index===1?'start':'room'
  }
  function update(){
    dirty=true;wake();
    const l=s.level,fail=s.mode==='lost',retry=s.reason==='roll',carrying=s.mode==='carry';
    const n=s.reason==='long'?l.limit:Math.ceil(s.used),msg=message();
    const signature=[s.index,n,msg,show,s.star,s.mode,BooplandI18n.language].join();
    if(previous===signature)return;
    previous=signature;
    $('#level').textContent=text('level',s.index+1);
    $('#choose').ariaLabel=text('levels')+' · '+text('level',s.index+1)+' · '+text('stars',best[s.index][0]);
    $('#target b').textContent='≤ '+l.par;
    $('#target').title=text('short',l.par);
    $('#target').ariaLabel=text('short',l.par);
    $('#target svg').classList.toggle('empty',n>l.par);
    $('#count').textContent=(s.star?'★  ':'')+n+' / '+l.limit;
    $('#length').ariaLabel=text('length',n)+' / '+l.limit;
    $('#fill').style.width=(100*n/l.limit)+'%';
    $('#fill').style.background=n>l.par?'#bf753e':'';
    $('.track i').style.left=(100*l.par/l.limit)+'%';
    $('#message').classList.toggle('alert',fail||msg==='risk');
    if($('#message').textContent!==text(msg))$('#message').textContent=text(msg);
    $('#hint').setAttribute('aria-pressed',show);
    $('#actions').classList.toggle('carry',carrying&&!l.wheels.length);
    $('#undo').disabled=carrying||(!s.used&&!fail);
    $('#undo span').textContent=text(retry?'replay':'undo');
    $('#undo').classList.toggle('primary',retry);
    $('#reset span').textContent=text(fail&&!retry?'retry':'reset');
    $('#reset').classList.toggle('primary',fail&&!retry);
    field.style.cursor=carrying?'pointer':'crosshair';
  }
  function stopInput(){
    pointer=null;grip=hold=false;keys.clear();update()
  }
  function extend(p){
    const before=s.mode;
    P.extend(s,p);
    if(s.mode==='carry'&&before==='draw'){grip=pointer!==null;grace=.55;lastHint=-1}
    update()
  }
  function undo(){
    if(s.reason==='roll'){
      s.mode='carry';s.time=0;s.head=s.path.at(-1);s.segment=s.path.length-1;
      s.remain=s.used;s.reason='';grace=.75;lastHint=-1;stopInput();return
    }
    const keep=turns.pop()??1,path=s.path;
    s=P.fresh(s.index);
    for(let i=1;i<keep;i++)P.extend(s,path[i]);
    stopInput();save()
  }
  function showStars(n,el){
    el.ariaLabel=text('stars',n);
    el.innerHTML=[1,2,3].map(j=>'<svg class="gold '+(n<j?'empty':'')+'"><use href="#badge"/></svg>').join('')
  }
  const para=(t,image)=>{
    const p=document.createElement('p');
    if(image!==undefined){p.append(Bakery.icon(image));p.className='tip'}
    p.append(t);$('#content').append(p);
  };
  function panel(which){
    stopInput();save();page=which;
    const win=which==='win',menu=which==='levels',area=$('#content'),b=$('#second');
    $('#heading').textContent=text(win&&best.every(a=>a[0])?'all':which);
    b.hidden=menu||which==='help';b.textContent=text('reset');
    $('#go').textContent=text(win?s.index===count-1?'levels':'next':menu?'close':'resume');
    $('#close').hidden=win;
    area.replaceChildren();
    if(menu){
      const grid=document.createElement('div');grid.className='menu';
      best.forEach(([n,min],i)=>{
        const item=document.createElement('button');
        item.ariaLabel=text('level',i+1)+' · '+text('stars',n)+(min?' · '+text('best',min):'');
        if(i===s.index)item.setAttribute('aria-current','true');
        const label=document.createElement('span');showStars(n,label);
        item.append(i+1,label);grid.append(item);
        item.onclick=()=>{close();start(i)}
      });
      area.append(grid);para('★ '+sum()+' / 72')
    }else if(which==='help'){
      para(text('guide'),0);para(text('reward'),'star');para(text('switch'),'flower');para(text('timing'),'candy')
    }else if(win){
      const hero=Bakery.icon(Bakery.favorite(s.index));
      area.append(hero);
      const result=document.createElement('div');result.className='result';showStars(P.stars(s),result);area.append(result);
      para(text('length',Math.ceil(s.used))+' · '+text('best',best[s.index][1]));
      para((s.star?'✓ ':'○ ')+'★　·　'+(Math.ceil(s.used)<=s.level.par?'✓ ':'○ ')+text('short',s.level.par))
    }else{
      area.append(Bakery.icon(0));
      para(text('level',s.index+1)+' · '+text('stars',best[s.index][0]));
      para(text(message()))
    }
    if(!dialog.open)dialog.showModal();
    $('#go').focus({preventScroll:true});dialog.scrollTop=0;
  }
  function close(){
    page='';dialog.close();last=performance.now();update();wake();
    if(s.mode==='won')start(s.index)
  }
  $('#go').onclick=()=>{
    if(page==='win'){
      const i=s.index;
      if(i===count-1){start(i);panel('levels')}
      else {close();start(i+1)}
    }else close()
  };
  $('#close').onclick=close;
  $('#second').onclick=()=>{close();start(s.index)};
  dialog.oncancel=e=>{e.preventDefault();if(page!=='win')close()};
  $('#help').onclick=()=>panel('help');
  $('#pause').onclick=()=>panel('pause');
  $('#choose').onclick=()=>panel('levels');
  $('#hint').onclick=()=>{show=!show;lastHint=-1;update()};
  $('#undo').onclick=undo;
  $('#reset').onclick=()=>start(s.index,true);
  // A tap immediately following a fast fling can lose its compatibility click.
  // Resolve a completed single touch on its original control, once, on release.
  for(const button of document.querySelectorAll('main button')){
    let tap=null;
    button.addEventListener('touchstart',e=>{
      tap=e.touches.length===1?e.touches[0]:null
    },{passive:true});
    button.addEventListener('touchcancel',()=>{tap=null});
    button.addEventListener('touchend',e=>{
      const a=tap,b=e.changedTouches[0];tap=null;
      if(!a||e.touches.length||!b||a.identifier!==b.identifier||!e.cancelable)return;
      const node=document.elementFromPoint(b.clientX,b.clientY);
      if(button.contains(node)&&Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)<15){
        e.preventDefault();button.click()
      }
    },{passive:false});
  }
  field.onpointerdown=e=>{
    if(!ready||page||!e.isPrimary||e.button!==0||pointer!==null||s.mode==='lost')return;
    pointer=e.pointerId;
    field.setPointerCapture(pointer);
    if(s.mode==='carry'){hold=!!s.level.wheels.length;clear=false;lastHint=-1;grace=0;update();return}
    turns.push(s.path.length);
    const p=Bakery.point(field,e);
    if(P.gap(p,s.head)>27)extend(p)
  };
  field.onpointermove=e=>{
    if(pointer!==e.pointerId||s.mode!=='draw')return;
    const samples=e.getCoalescedEvents?.()||[];
    for(const event of samples.length?samples:[e]){
      const p=Bakery.point(field,event);
      if(P.gap(p,s.head)>2.4)extend(p);
      if(s.mode!=='draw')break
    }
  };
  field.onpointerup=field.onlostpointercapture=field.onpointercancel=e=>{
    if(pointer!==e.pointerId)return;
    if(s.mode==='draw'&&turns.at(-1)===s.path.length)turns.pop();
    stopInput();save()
  };
  const keys=new Set();
  window.addEventListener('keydown',e=>{
    if(!ready||page||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();if(!e.repeat)panel('pause');return}
    if(document.activeElement!==field)return;
    if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown',' '].includes(e.key)){
      e.preventDefault();
      if(!keys.size&&s.mode==='draw')turns.push(s.path.length);
      if(!keys.size&&s.mode==='draw')last=performance.now();
      keys.add(e.key);wake();
      if(s.mode==='carry'&&e.key===' '&&s.level.wheels.length){hold=true;grace=0;update()}
    }
  });
  window.addEventListener('keyup',e=>{
    keys.delete(e.key);
    if(e.key===' '&&hold){hold=false;update()}
  });
  function walk(dt){
    const dx=keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=keys.has('ArrowDown')-keys.has('ArrowUp');
    if(dx||dy){
      const b=field.getBoundingClientRect(),wide=b.width>b.height;
      const step=dt*140/Math.hypot(dx,dy);
      extend(s.head.map((v,i)=>Math.max(12,Math.min(i?468:388,v+step*(wide?i?-dx:-dy:i?dy:dx)))))
    }
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,idle=0;
  function wake(){
    clearTimeout(idle);
    if(ready&&!raf&&!page&&!document.hidden)raf=requestAnimationFrame(tick)
  }
  reduced.addEventListener('change',()=>{dirty=true;wake()});
  function paint(now){
    Bakery.render(field,s,show,now/1000,hold);lastPaint=now;dirty=false
  }
  function tick(now){
    raf=0;
    let dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
    if(!page&&!document.hidden){
      if(keys.size&&s.mode==='draw')walk(dt);
      if(s.mode==='carry'&&!grip){
        const skip=Math.min(grace,dt);
        grace-=skip;dt-=skip;
        P.advance(s,dt,hold);
        if(s.mode==='won'){
          const b=best[s.index],n=Math.ceil(s.used);
          b[0]=Math.max(b[0],P.stars(s));b[1]=Math.min(n,b[1]||n);
          panel('win')
        }else if(s.mode==='lost')stopInput();
        else if(show&&hold&&s.time-lastHint>.06){
          // Allow time to react to the cue. A brief opening can be too short to release.
          clear=[0,.12,.24].every(delay=>{
            const test={...s};P.advance(test,delay,true);P.advance(test,15);
            return test.mode==='won'
          });
          lastHint=s.time;
          update()
        }
        dirty=true;
      }
    }
    if(dirty||(!page&&now-lastPaint>42&&s.mode==='draw'&&!reduced.matches)){
      paint(now)
    }
    if(page||document.hidden)return;
    if((keys.size&&s.mode==='draw')||(s.mode==='carry'&&!grip))wake();
    else if(s.mode==='draw'&&!reduced.matches)idle=setTimeout(wake,42);
  }
  function leave(){
    if(!ready)return;
    if(!page&&(s.used||pointer!==null))panel('pause');
    save()
  }
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange',()=>document.hidden?leave():wake());
  window.addEventListener('pageshow',wake);
  window.addEventListener('blur',()=>{
    if(!ready)return;
    stopInput();
    if(!page&&s.mode==='carry')panel('pause');
  });
  window.addEventListener('boopland:languagechange',()=>{
    if(!ready)return;
    if(page)panel(page);else update()
  });
  const init=Bakery.ready.then(()=>{
    const i=window.BooplandFeed?.pick(count) ?? saveData.index;
    start(Number.isInteger(i)&&i>=0&&i<count?i:0,false,saveData.path);
    let orientation;
    const layout=()=>{
      const wide=matchMedia('(min-aspect-ratio:6/5) and (min-width:530px)').matches;
      if(wide!==orientation)stopInput();
      const stage=$('#stage');if(!stage.clientWidth||!stage.clientHeight)return;
      orientation=wide;Bakery.resize(field,stage);paint(performance.now())
    };
    layout();new ResizeObserver(layout).observe($('#stage'));
    ready=true;tick(performance.now())
  });
  window.BooplandLoader?.waitFor(init)
})();