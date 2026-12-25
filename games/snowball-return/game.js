(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const engine=window.SnowMatch, view=window.SnowDraw, i18n=window.BooplandI18n;
  const t=(key,values)=>i18n.t('snowball-return.'+key,values);
  const feed=window.BooplandFeed;
  const key='boopland-snowball-return-v1';
  const panel=$('panel'), sheet=$('sheet'), targets=[$('bear'),$('fox')];
  const stars=Array(engine.total).fill(0);
  let s, memoryOnly=false;
  try {
    const data=JSON.parse((feed?.storage??localStorage).getItem(key));
    if(Array.isArray(data?.stars)) stars.forEach((_,i)=>{
      if([1,2,3].includes(data.stars[i])) stars[i]=data.stars[i];
    });
    if(engine.valid(data?.match)) s=data.match;
  } catch { /* No saved game or unavailable storage. */ }
  if(!s) s=engine.make(feed?.pick(engine.total)??0);
  let screen='', previous='', last=performance.now(), saved=-1, pending=0, now=0;
  function save() {
    try {
      (feed?.storage??localStorage).setItem(key,JSON.stringify({match:s,stars}));
      saved=s.time;
    } catch { memoryOnly=true; }
  }
  function text(el,value) {if(el.textContent!==value) el.textContent=value;}
  function message() {
    const e=s.event,b=s.balls[0];
    if(s.ready) return t('intro');
    if(s.result) return t(s.result);
    if(s.lock>s.time) return t('wait');
    if(s.score===5) return s.mode==='pair'?t('pair')+' '+t('point'):t('point');
    if(e && s.time-e.at<1.5) {
      if(e.kind==='miss') return t('lostOne');
      if(e.kind==='interrupt') return t('weak');
      if(e.kind==='scarf') return t('pairHint');
    }
    if(s.mode==='bare') return t('choice');
    if(s.mode==='pair') return t('pairHint');
    if(s.weak!==-1) return t('weakSpot');
    if(s.turn===2) return t('howWall');
    if(s.turn===3) return t('goal');
    if(s.turn%4===0) return t('centreTip');
    if(s.hit?.precise && s.streak>1) return t('chain',{n:s.streak});
    if(b && b.type!=='n') return t('shot'+b.type)+' · '+t('timing');
    return t('timing');
  }
  function hud() {
    text($('level'),t('level',{n:s.level+1}));
    const menuName=t('schedule')+' · '+$('level').textContent;
    if($('choose').getAttribute('aria-label')!==menuName) $('choose').setAttribute('aria-label',menuName);
    text($('score'),String(s.score)); text($('miss'),String(s.misses));
    text($('hint'),message());
    const live=engine.can(s);
    $('app').classList.toggle('live',live);
    for(let i=0;i<2;i++) {
      const kind=engine.action(s,i), label=t(i?'fox':'bear')+' · '+t(kind,{n:s.wall[i]});
      if(targets[i].getAttribute('aria-label')!==label) targets[i].setAttribute('aria-label',label);
    }
  }
  function render() {view.paint(s,now);hud();}
  function el(type,label='',cls='') {
    const node=document.createElement(type);
    if(label)node.textContent=label;
    if(cls)node.className=cls;
    return node;
  }
  function add(type,label,cls) {const node=el(type,label,cls);sheet.append(node);return node;}
  function button(label,handler,parent=sheet,cls='') {
    const node=el('button',label,cls);
    node.addEventListener('click',handler);parent.append(node);return node;
  }
  function close() {
    screen=''; previous='';
    if(panel.open) panel.close();
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
    last=performance.now();
  }
  function start(level) {
    s=engine.make(level);
    pending=0;close();render();save();
  }
  function back() {
    if(screen==='result') return;
    if(previous) {const parent=previous;previous='';menu(parent);}
    else close();
  }
  function menu(kind,parent='') {
    if(!kind) return;
    const focusKey=screen===kind&&sheet.contains(document.activeElement)?document.activeElement.dataset.idx:null;
    screen=kind;previous=parent;save();
    panel.dataset.kind=kind;
    sheet.replaceChildren();
    let first;
    function headline(title) {add('h2',title).id='panelTitle';}
    const note=feed?.saveNote || (memoryOnly?t('memory'):'');
    if(kind==='result') {
      const won=s.result==='won';
      const picture=add('canvas');picture.width=572;picture.height=258;picture.setAttribute('aria-hidden','true');
      view.seal(picture,engine.rating(s));
      headline(t(won && s.level+1===engine.total?'champ':s.result));
      add('p',t('level',{n:s.level+1})+' · '+t('score')+' '+s.score+'/6 · '+t('miss')+' '+s.misses+'/3');
      const rating=engine.rating(s);
      if(won) {
        add('div','★'.repeat(rating)+'☆'.repeat(3-rating),'large').setAttribute('aria-label',t('medals',{n:rating}));
      }
      add('p',t('counts',{n:s.centre,m:s.caught,b:s.best}));
      add('small',t('stats',{a:s.scarves,b:s.interrupts}));
      add('small',t(won?'three':s.scarves?'failTip':'rule1'));
      if(won) {
        const next=(s.level+1)%engine.total;
        first=button(t(next?'next':'again'),()=>start(next),sheet,'primary');
      } else first=button(t('retry'),()=>start(s.level),sheet,'primary');
      const row=add('div','','actions');
      if(won) button(t('retry'),()=>start(s.level),row);
      button(t('schedule'),()=>menu('schedule',kind),row);
      if(!won) button(t('help'),()=>menu('help',kind),row);
      const summary=el('div'), options=el('div');
      const split=sheet.querySelector('small');
      while(sheet.firstChild!==split) summary.append(sheet.firstChild);
      options.append(...sheet.childNodes);
      sheet.append(summary,options);
    } else if(kind==='schedule') {
      headline(t('schedule'));
      for(let i=0;i<3;i++) {
        add('h3',t(['easy','normal','hard'][i]));
        const row=add('div','','levels');
        for(let j=0;j<4;j++) {
          const index=i*4+j;
          const chosen=index===s.level;
          const node=button(String(index+1),()=>start(index),row,chosen?'active':'');
          node.append(el('span','★'.repeat(stars[index])+'☆'.repeat(3-stars[index]),'mini'));
          node.setAttribute('aria-label',t('level',{n:index+1})+' · '+t('medals',{n:stars[index]}));
          node.dataset.level=index;
          if(chosen) first=node;
        }
      }
      add('small',t('scheduleNote'));
      button(t('back'),back,sheet,'primary');
    } else if(kind==='help') {
      headline(t('help'));
      const rules=add('div','','rules');
      ['goal','rule1','rule2','rule3','rule4','point','three','keys'].forEach(k=>rules.append(el('p',t(k),'rule')));
      first=button(t('back'),back,sheet,'primary');
    } else {
      headline(t('paused'));
      add('p',t('level',{n:s.level+1})+' · '+t(['easy','normal','hard'][Math.floor(s.level/4)]));
      add('p',s.score+' / 6','large');
      add('p',t('counts',{n:s.centre,m:s.caught,b:s.best}));
      first=button(t('resume'),close,sheet,'primary');
      const row=add('div','','actions');
      button(t('retry'),()=>start(s.level),row);
      button(t('schedule'),()=>menu('schedule',kind),row);
      button(t('help'),()=>menu('help',kind),row);
    }
    if(note) add('small',note);
    const buttons=Array.from(sheet.querySelectorAll('button'));
    buttons.forEach((node,i)=>node.dataset.idx=i);
    if(!panel.open) panel.showModal();
    panel.scrollTop=sheet.scrollTop=0;
    (buttons[focusKey]||first).focus();
  }
  function step(stamp) {
    const dt=Math.max(0,(stamp-last)/1000);
    last=stamp;
    if(screen || s.ready || s.result || document.hidden) return;
    if(dt>.48) { menu('pause');return;}
    const before=s.event;
    engine.tick(s,dt);
    if(s.result) {
      stars[s.level]=Math.max(stars[s.level],engine.rating(s));
      pending=stamp+440;
    }
    if(before!==s.event || s.time-saved>.48) save();
  }
  function press(i) {
    if(screen || s.result || document.hidden) return;
    step(performance.now());
    if(screen || s.result) return;
    const ok=engine.strike(s,i);
    targets[i].classList.add('pressed');
    setTimeout(()=>targets[i].classList.remove('pressed'),110);
    if(ok) save();
    render();
  }
  function point(event) {
    if(!event.isPrimary || event.button!==0) return;
    event.preventDefault();
    const bounds=event.currentTarget.getBoundingClientRect();
    press(event.currentTarget===$('court')?Number(event.clientX>=bounds.left+bounds.width*.5):targets.indexOf(event.currentTarget));
  }
  $('court').addEventListener('pointerdown',point);
  targets.forEach((node,i)=>{
    node.addEventListener('pointerdown',point);
    node.addEventListener('click',ev=>{if(ev.detail===0) press(i);});
    view.portrait(node.querySelector('canvas'),i);
  });
  function open(kind) {
    if(s.result) {menu('result');return;}
    step(performance.now());menu(s.result?'result':kind);
  }
  $('choose').onclick=()=>open('schedule');
  $('help').onclick=()=>open('help');
  $('pause').onclick=()=>open('pause');
  panel.addEventListener('cancel',event=>{event.preventDefault();back();});
  function navigate(dir) {
    if(screen==='help' && (dir==='up'||dir==='down')) {
      const rules=sheet.querySelector('.rules');
      if(rules.scrollHeight>rules.clientHeight) {
        rules.scrollTop+=(dir==='up'?-1:1)*rules.clientHeight*.68;
        return;
      }
    }
    const choices=[...panel.querySelectorAll('button,a')];
    const current=document.activeElement;
    let offset=dir==='up'||dir==='left'?-1:1;
    const index=choices.indexOf(current);
    if(current?.dataset.level!==undefined && (dir==='up'||dir==='down')) {
      const next=index+offset*4;
      if(next>=0&&next<engine.total) offset*=4;
      else if(dir==='down') offset=engine.total-index;
      else offset=-index-1;
    }
    choices[(index+offset+choices.length)%choices.length].focus();
  }
  function command(cmd) {
    if(screen) {
      if(cmd==='accept') document.activeElement?.click();
      else if(cmd==='back'||cmd==='pause') back();
      else if(['up','down','left','right'].includes(cmd)) navigate(cmd);
      return;
    }
    if(s.result) return;
    if(cmd==='left'||cmd==='right') press(cmd==='right'?1:0);
    else if(cmd==='pause'||cmd==='back'||cmd==='accept') open('pause');
    else if(cmd==='help'||cmd==='schedule') open(cmd);
  }
  window.addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.altKey||ev.metaKey) return;
    const cmd=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',
      Escape:'back',p:'pause',' ':'pause','?':'help'})[ev.key];
    if(!cmd) return;
    if(ev.key===' '&&document.activeElement?.matches('button,a')) {if(ev.repeat)ev.preventDefault();return;}
    if(!screen && (cmd==='up'||cmd==='down')) return;
    ev.preventDefault();
    if(!ev.repeat) command(cmd);
  });
  const held=new Map();
  function pads() {
    let list;
    try {list=navigator.getGamepads?.();} catch {return;}
    if(!list) return;
    for(let i=0;i<list.length;i++) {
      const pad=list[i];
      if(!pad){held.delete(i);continue;}
      const down=id=>!!pad.buttons[id]?.pressed;
      const lastDown=held.get(i)||{};
      const axis=(id,sign,key)=>pad.axes[id]*sign>(lastDown[key]?.36:.62);
      const state={
        pause:down(9),back:down(1),help:down(3),schedule:down(8),
        left:down(14)||down(4)||axis(0,-1,'left'),
        right:down(15)||down(5)||axis(0,1,'right'),
        up:down(12)||axis(1,-1,'up'),down:down(13)||axis(1,1,'down'),accept:down(0)
      };
      const edge=Object.keys(state).find(key=>state[key]&&!lastDown[key]);
      held.set(i,state);
      if(edge) command(edge);
    }
  }
  function suspend() {
    if(!screen&&!s.ready&&!s.result) menu('pause');
    save();
  }
  window.addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();last=performance.now();});
  window.addEventListener('blur',()=>{if(!s.ready&&!screen&&!s.result)suspend();});
  window.addEventListener('boopland:languagechange',()=>{
    document.title=t('title');
    if(screen) menu(screen,previous);
    render();
  });
  new ResizeObserver(()=>{view.resize();render();}).observe($('court'));
  let lastPaint=-Infinity;
  function frame(stamp) {
    if(!document.hidden) {
      if(!screen && (!s.ready || stamp-lastPaint>=33)) {
        lastPaint=stamp;
        now=stamp/1000;
        step(performance.now());
        if(s.result && pending && stamp>=pending) {pending=0;menu('result');}
        render();
      }
      pads();
    }
    requestAnimationFrame(frame);
  }
  document.title=t('title');
  view.resize();render();save();
  if(s.result)menu('result');
  else if(!s.ready)menu('pause');
  requestAnimationFrame(frame);
})();
