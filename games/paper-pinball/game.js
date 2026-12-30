'use strict';

(() => {
  // A missing startup file is handled by the shared loader's retry screen.
  if (typeof PinballBook==='undefined' || typeof PaperPinball==='undefined' || !window.BooplandI18n) return;
  const book=new PinballBook(), f=PinballField;
  let run=PinballTape.resume(book.current) || new PinballTape(book.mode);
  let table=run.game, selected=table.mode, original=null, speed=1;
  let breaking=false;
  const $=id=>document.getElementById(id);
  const tr=(key,values)=>BooplandI18n.t('paper-pinball.'+key,values);
  const svg=$('mechanics'), hw=$('hardware');
  const svgNS='http://www.w3.org/2000/svg';
  const coords=p=>p.map(pair=>pair.join(',')).join(' ');
  const lamps=f.lamps.map(({x,y,letter},i)=>`
    <g transform="translate(${x} ${y})" class="lamp" id="lamp-${i}">
      <path d="M-15 4q0-19 15-20 15 0 15 18v9q-15 7-30 0Z" fill="#6f9495" stroke="#50685b" stroke-width="1.4"/>
      <path class="lens" d="M-12 4q0-17 12-17T12 3v6q-12 4-24 0Z" fill="#c2dfd9" stroke="#747f6e" stroke-width=".9"/>
      <path d="m-8-5 2-3m11 16 3-.8" stroke="#faf7df" stroke-width="1.4"/>
      <text x="0" y="5.5" text-anchor="middle" fill="#46584d" font-family="Georgia,serif" font-size="17.5" font-weight="bold" font-style="italic">${letter}</text>
      <path class="lamp-rays" d="m-9-18-1-3m10 3v-5m9 5 1-3" fill="none" stroke="#a47b3e" stroke-width="1.7" opacity="0"/>
    </g>`).join('');
  const bells=f.bells.map(({x,y,r,color},i)=>`
    <g transform="translate(${x} ${y})" id="bell-${i}">
      <circle class="stamp" r="${r+6}" stroke="#b97b31" stroke-dasharray="2.5 3.4" stroke-width="2" opacity="0"/>
      <g class="ring"><path d="m-31 -7-4-2m6-3-3-3m61 1 4-3m-3 9 4-1" fill="none" stroke="#9b895f" stroke-width="1.3"/></g>
      <circle cy="2" r="${r+2}" fill="#a38b64" stroke="#53615b" stroke-width="1.6"/>
      <circle r="${r}" fill="${['#80acbd', '#dd9064', '#ebbd56'][i] || color}" stroke="#574d3b" stroke-width="1.8"/>
      <image href="./${["jade", "coral", "amber"][i]}.webp" x="${-r-1}" y="${-r-1}" width="${2*r+2}" height="${2*r+2}"/>
      <text x="0" y="13" paint-order="stroke" stroke="#fff2bf" stroke-width="2.4" text-anchor="middle" fill="#49594f" font-size="7.5" font-family="Georgia,serif" font-weight="bold">100</text>
    </g>`).join('');
  const rails=f.tracks.slice(0,2).map(p=>`
    <polyline points="${coords(p)}" stroke="#485858" stroke-width="6"/>
    <polyline points="${coords(p)}" stroke="#8db4a7" stroke-width="3.15"/>
    <polyline points="${coords(p)}" stroke="#f5eed7" stroke-width=".75" transform="translate(-.5 -.65)"/>`).join('');
  const sling=f.tracks.slice(2).map((p,i)=>`
    <polygon points="${coords(p)}" stroke="#4b5956" stroke-width="5" fill="#82968b"/>
    <polygon points="${coords(p)}" stroke="#d0d9bb" stroke-width="2.2" fill="url(#bell-shade)"/>
    <g transform="${i?'translate(401 0) scale(-1 1)':''}"><path d="M71 347l47 54-34-18Z" fill="#c9d2b7" stroke="#687a6b" stroke-width="1"/>
      <path d="m78 359 26 31m-18-13 8 6" stroke="#f4ebcc" stroke-width="1.35"/>
      <circle cx="66" cy="336" r="2.2" fill="#e5d3a6" stroke="#526557"/>
    </g>`).join('');
  const bats=[0,1].map(i=>`
    <g transform="translate(${f.pivots[i]} ${f.pivotY})"><g id="bat-${i}">
      <path d="M0-7.4 60-6.7q8 .1 8.1 6.7 0 6.2-7.6 6.8L0 7.4q-8 0-8-7.4T0-7.4Z" fill="${i?'#ed8d68':'#53aaa2'}" stroke="#414f4e" stroke-width="2.2"/>
      <path d="M11-3.4 58-3q4 0 5 2.3M13 3.2l38-.2" fill="none" stroke="#f5e9c9" stroke-width="1.3"/>
      <path d="M16-1.5q11 2 28 .5m-29 3q15-1 23-.3m8-2q5 .3 10-.9m-18-1.1 10-.1" fill="none" stroke="#4b5d56" stroke-width=".55" opacity=".68"/>
      <circle r="4.7" fill="#ead8ae" stroke="#4e5b54" stroke-width="1"/><path d="m-1.6 1.1 3-2.2" stroke="#656954" stroke-width="1"/>
    </g></g>`).join('');
  hw.innerHTML=`<defs>
    <pattern id="bell-shade" width="4.5" height="5" patternUnits="userSpaceOnUse"><path d="m-1 4 5-5m-1 7 4-4" stroke="#485950" opacity=".44" stroke-width=".95"/></pattern>
  </defs>${rails}${sling}
    <path id="gate" d="m377 141 39-11" stroke="#7f8b79" stroke-width="2.2" stroke-dasharray="4 3"/>
    ${f.rails.slice(-5).map(([x,y,,end])=>`<path d="M${x} ${y}V${end}" stroke="#526352" stroke-width="5"/><path d="M${x-.5} ${y}v7" stroke="#e5dab7" stroke-width="1.5"/>`).join('')}
    <g id="tide-dial" transform="translate(200 325)" stroke="#667c72" stroke-width="1.1">
      <circle r="63" fill="#fff1d8" stroke-dasharray="3 5"/>
      <circle r="54" fill="#efe6ca" stroke-width="1.6"/>
      <circle r="50" fill="#d1e3d9" stroke="#8e9277"/>
      <path d="M-42-4q11-29 34-36m18 2q23 6 30 28M-38-19l4 2m6-15 2 4m56 0 3-4m3 15 4-2" stroke="#fffbdf" stroke-width="2"/>
      <path d="M-48 6Q-29-5-9 7T24 9Q37 3 48 9Q40 45 0 49-38 45-48 6Z" fill="#8bbab2"/>
      <path d="M-44 12q6-6 15-4m36 15q13-10 29-8m-50 16q10 6 22 4m-44-10 15 2m22 17 9-3" stroke="#5a887d"/>
      <g id="skiff">
        <path d="M-36-1 33-4 19 14-20 14Z" fill="#de986d" stroke-width="1.7"/>
        <path d="M-28 3 25 1M-17 10h15" stroke="#ffe4a0" stroke-width="2"/>
        <path d="M-7-4-6-35 15-6Z" fill="#fff7da" stroke-width="1.6"/>
        <path d="M-10-30-30-4-11-5Z" fill="#f6cd70"/>
        <path d="M-6-35 6-39 4-31-6-30Z" fill="#cc7661"/>
        <path d="M-7-6-6-39M5-12 2-17M-22-9l7-12" stroke="#8e7b59"/>
        <path d="M-32 15q7 4 16 0t17 0q9 4 17 0t15 0" stroke="#fffbdd" stroke-width="3"/>
      </g>
      <path d="M-4-54 0-61 5-54 0-48Z M-4 54 0 49 5 54 0 61Z" fill="#e8b76f"/>
    </g>
    <g id="meteor-dial" transform="translate(200 325)" stroke="#816c5f">
      <circle r="64" fill="#fff2d9" stroke="#b89575" stroke-dasharray="2 5"/>
      <circle r="56" fill="#e7d5be" stroke-width="1.6"/>
      <circle r="52" fill="#f5e6d5"/>
      <path d="M-41 9q2-36 45-52m19 78q-21 13-39 5m53-57q6 10 5 20" stroke="#ad8d76" stroke-width="1.2" stroke-dasharray="2 5"/>
      ${['#82b3bc','#eb9576','#9db690'].map((color,i)=>`
        <g id="meteor-${i}" transform="rotate(${i*120-18})">
          <path d="M-28-22q28-27 59 7Q20-39-9-38l9 4Q-21-34-28-22Z" fill="${color}" stroke-width="1.3"/>
          <path d="M-16-29q21-7 33 2" stroke="#ffefd5" stroke-width="1.4"/>
          <path d="M-17-24-20-10-31-16-45-12-39-25-46-34-32-34-25-43-21-32-9-32Z" fill="${color}" stroke-width="1.65"/>
          <path d="m-37-31 7 1 4-6m-10 14 6 1 6 4" stroke="#fff4d6" stroke-width="1.7"/>
        </g>`).join('')}
      <circle r="9" fill="#f0bf66"/>
      <path d="M-6-2-2-4M-1 5l6-4" stroke="#fff2ce" stroke-width="2"/>
    </g>
    <g id="passages">${[60,341].map((x,i)=>`
      <g transform="translate(${x} 275) rotate(${i?25:-25})">
        <circle r="20" fill="#fff5dc" stroke="#517372" stroke-width="2"/>
        <path d="M-17 2q0-21 21-19 18 2 13 20T-6 16q-15-7-5-19t20 0Q13 7 3 9q-9 2-8-5 3 5 7 1 3-7-4-6-11 3-5 10t16 1" fill="#82babd" stroke="#446965" stroke-width="1.4"/>
        <path d="M-16-3q4-12 15-12m12 26 4-6" fill="none" stroke="#fffbe6" stroke-width="2"/>
        <path class="shut" d="M-18-1h36v6h-36z" fill="#e7a473" stroke="#955d40" stroke-width="1.5"/>
      </g>`).join('')}</g>
    <g id="guide" stroke="#b37331" stroke-width="1.5" fill="#f9d27455">
      <path d="M110 449q32-44 76-5l-6 21q-35-24-62 0Z" stroke-dasharray="4 3"/>
      <path d="m145 425 8 7 7-7m-14-6 7 6 6-6" fill="none" stroke-width="2"/>
    </g>
    <g id="aim-target" stroke="#ae6b30"><rect x="149" y="78" width="38" height="47" rx="12" fill="#f2ce73" stroke-width="2" stroke-dasharray="4 3"/></g>
    <g id="charge-bar"><path d="M395 416V213" stroke="#bfa57c" stroke-width="6" opacity=".37"/>
      <path id="charge-target" d="M395 325V294" stroke="#f0b04f" stroke-width="15"/>
      <path id="meter" d="M395 416V213" stroke-width="5" stroke="#458784" stroke-dasharray="203" stroke-dashoffset="203"/>
    </g>
    ${lamps}${bells}${bats}
    <g stroke="#59665d"><rect x="383" y="495" width="28" height="12" rx="3" fill="#83978c" stroke-width="1.7"/><path d="m386 503 21-.5" stroke="#dce2c4"/>
      <path id="coil" stroke-width="2" fill="none"/><g id="spring-top"><rect x="384" y="453" width="26" height="7" rx="2.5" fill="#d6b383" stroke-width="1.7"/><path d="M387 455h19" stroke="#f5e7c4"/></g></g>
    <g id="marble"><ellipse cx="1.2" cy="2.1" rx="6.6" ry="6.3" fill="#4e574d" opacity=".25"/>
      <circle r="6.6" fill="#437e9a" stroke="#35474a" stroke-width="1.55"/>
      <path d="M-4.4-.2q.4-3.7 4.3-4.1" fill="none" stroke="#fffae3" stroke-width="1.6"/><path d="M.8 4.4q2.5-.6 3.1-2.8" fill="none" stroke="#bccdbe" stroke-width="1.1"/></g>`;
  const marbles=[$('marble')];
  for (const i of [1,2]) {
    const el=$('marble').cloneNode(true);
    el.id='extra-'+i;
    el.querySelector('circle').setAttribute('fill',i===1?'#c16045':'#52764c');
    hw.appendChild(el);
    marbles.push(el);
  }
  const tails=marbles.map((m,i)=>{
    const tail=document.createElementNS(svgNS,'path');
    tail.setAttribute('stroke',['#528c9a','#cf704d','#6b9355'][i]);
    tail.setAttribute('opacity','.42');
    tail.setAttribute('stroke-width','5');
    hw.insertBefore(tail,marbles[0]);
    return tail;
  });
  const batEls=[$('bat-0'),$('bat-1')], bellsEls=f.bells.map((_,i)=>$('bell-'+i));
  const lampEls=f.lamps.map((_,i)=>$('lamp-'+i)), letters=[...$('letters').children];
  $('balls').innerHTML=Array.from({length:3},()=>'<svg aria-hidden="true"><use href="#sball"/></svg>').join('');
  const ballIcons=[...$('balls').children], controls=[$('left'),$('right'),$('spring')];
  const held=controls.map(()=>new Set());
  let dialog='',last=0,bank=0,animation=0,visibleLights=-1,seenScore=-1,seenStatus='',shownPhase='';
  let audioContext=null,muted=false,lastTone=-1;
  const mute=$('sound');

  function wakeSound() {
    if (muted) return;
    try {
      const Context=window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      audioContext ||= new Context();
      if (audioContext.state==='suspended') audioContext.resume().catch(()=>{});
    } catch { /* Sound is optional on devices without Web Audio. */ }
  }

  function chime(index) {
    if (muted || audioContext?.state!=='running') return;
    const tone=audioContext.createOscillator(), gain=audioContext.createGain(), t=audioContext.currentTime;
    tone.type='sine';
    tone.frequency.value=[587.33,739.99,880][index];
    gain.gain.setValueAtTime(0.0001,t);
    gain.gain.exponentialRampToValueAtTime(.105,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.31);
    tone.connect(gain); gain.connect(audioContext.destination);
    tone.start(t); tone.stop(t+.32);
    tone.onended=()=>{tone.disconnect();gain.disconnect()};
  }

  function setText(el,value) { if (el.textContent!==value) el.textContent=value; }
  function attr(el,key,value) { if (el.getAttribute(key)!==String(value)) el.setAttribute(key,value); }

  function release(action,token,cancel=false) {
    const group=held[action];
    if (!group.delete(token) || group.size) return;
    controls[action].classList.remove('active');
    if (action<2) {
      run.input(action+3);
      attr(controls[action],'aria-pressed',false);
    } else if (run.source) { if (!cancel) changeSpeed(); }
    else run.input(cancel?6:5);
  }

  function press(action,token) {
    if (dialog || table.phase==='over' || (run.source && action!==2)) return;
    if (!run.source && action===2 && table.phase!=='ready') {
      if (table.canNudge) { run.input(7); render(); requestFrame(); }
      return;
    }
    const group=held[action];
    if (group.has(token)) return;
    group.add(token);
    if (group.size>1) return;
    wakeSound();
    controls[action].classList.add('active');
    if (action<2) {
      run.input(action);
      attr(controls[action],'aria-pressed',true);
    } else if (!run.source) run.input(2);
    requestFrame();
  }

  function releaseAll() {
    held.forEach((group,i)=>{for(const token of [...group]) release(i,token,true)});
  }

  function pointerControls(el,actionAt) {
    const owners=new Map();
    el.addEventListener('pointerdown',e=>{
      if (e.button!==0 || dialog || table.phase==='over') return;
      const i=actionAt(e);
      if (i<0 || (!run.source && i===2 && table.phase!=='ready' && !table.canNudge)) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      owners.set(e.pointerId,i);
      press(i,'p'+e.pointerId);
    });
    function end(e,cancel) {
      const i=owners.get(e.pointerId);
      if (i===undefined) return;
      owners.delete(e.pointerId);
      release(i,'p'+e.pointerId,cancel);
    }
    el.addEventListener('pointerup',e=>end(e,false));
    el.addEventListener('pointercancel',e=>end(e,true));
    el.addEventListener('lostpointercapture',e=>{ if (e.target===el) end(e,true); });
    el.addEventListener('contextmenu',e=>e.preventDefault());
  }
  controls.forEach((el,i)=>pointerControls(el,()=>i));
  pointerControls(svg,e=>{
    const rect=svg.getBoundingClientRect(), x=(e.clientX-rect.left)*440/rect.width, y=(e.clientY-rect.top)*540/rect.height;
    if (run.source) return -1;
    if (x>372 && y>300 && table.phase==='ready') return 2;
    return y>220 ? (x<200 ? 0 : 1) : -1;
  });

  const keys={ArrowLeft:0,ArrowRight:1,Space:2};
  function keyAction(e) {
    if (e.code==='Space' || e.code==='Enter') {
      const focused=controls.indexOf(e.target);
      if (e.code==='Enter') return focused;
      if (e.target.closest?.('a,button') && focused<0) return -1;
    }
    return keys[e.code] ?? -1;
  }
  document.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if ((e.key==='Escape' || e.code==='KeyP') && !e.repeat) {
      e.preventDefault();
      if (dialog) closeSheet();
      else showDialog('pause');
      return;
    }
    if (dialog) return;
    const i=keyAction(e);
    if (i<0) return;
    e.preventDefault();
    if (!e.repeat) press(i,'k'+e.code);
  });
  document.addEventListener('keyup',e=>{
    const token='k'+e.code;
    for(let i=0;i<held.length;i++) if (held[i].has(token)) {e.preventDefault();release(i,token)}
  });

  const stamps=(m,mask)=>m.goals.map((_,i)=>(mask&(1<<i))?'★':'☆').join('');
  const earned=()=>table.progress.reduce((v,n,i)=>n>=table.layout.limits[i]?v|(1<<i):v,0);
  const tip=m=>tr((m.side===undefined?m.id:'catch')+'Tip');
  const row=(tag,cls,parent,text)=>{
    const el=document.createElement(tag);
    el.className=cls;
    if (text!==undefined) el.textContent=text;
    parent.append(el);
    return el;
  };
  function goals(list,m,progress) {
    m.goals.forEach((key,i)=>{
      const item=row('div','task-row',list,tr(key));
      const value=progress?.[i] || 0;
      row('b','',item,value===m.limits[i]?'★':value+' / '+m.limits[i]);
    });
  }
  function refreshDialog() {
    if (!dialog) return;
    const list=$('rows'), text=$('note-text'), final=$('final-score');
    const more=$('secondary'), main=$('note-action'), menu=dialog==='menu';
    const over=dialog==='over', m=menu?PinballModes[selected]:table.layout;
    const card=book.cards[menu?selected:table.mode];
    const title=over ? run.source?(breaking?'invalid':'end'):table.complete?'success':table.training?'miss':'over':dialog;
    setText($('note-title'),tr(title));
    $('close').hidden=over;
    $('tables').hidden=!over || !!run.source;
    final.hidden=!over;
    setText(final,String(table.score));
    list.replaceChildren();
    text.textContent='';
    main.textContent=tr('resume');
    more.hidden=true;
    const second=(key,cb)=>{
      more.hidden=false;
      more.textContent=tr(key);
      more.onclick=cb;
    };
    main.onclick=closeSheet;
    if (dialog==='help') {
      text.textContent=tr('nudgeHelp')+'\n\n'+tr('rules')+'\n\n'+tr('detail')+'\n\n'+tip(m);
    } else if (menu) {
      PinballModes.forEach((mode,i)=>{
        if (i===3) row('h3','',list,tr('train'));
        const item=row('button','record-row'+(selected===i?' chosen':''),list,tr(mode.id));
        item.dataset.mode=i;
        item.setAttribute('aria-pressed',selected===i);
        row('b','',item,stamps(mode,book.cards[i].stamps));
        item.onclick=()=>{
          const scroll=$('sheet').scrollTop;
          selected=i;
          refreshDialog();
          $('sheet').scrollTop=scroll;
          list.querySelector('.chosen').focus({preventScroll:true});
        };
      });
      row('h3','',list,tr(m.id)+' · '+tr('best')+' '+card.best);
      row('p','',list,tip(m));
      goals(list,m,m.goals.map((_,i)=>card.stamps&(1<<i)?m.limits[i]:0));
      main.textContent=tr(table.phase!=='over' && (table.number>1 || table.phase==='playing')?'replace':'new');
      main.onclick=()=>start(selected);
      if (card.tape) second('replay',()=>watch(card.tape));
    } else {
      if (over) {
        text.textContent=table.training && !table.complete ? tip(m) :
          tr('best')+' '+card.best+'  ·  '+tr('combo')+' '+table.bestCombo+'  ·  '+tr('saves')+' '+table.saves;
        main.textContent=tr(run.source?'exit':'again');
        main.onclick=run.source?exitReplay:()=>start(table.mode);
        if (!run.source && table.training && table.complete && table.mode<5) second('nextDrill',()=>start(table.mode+1));
        else if (card.tape && !breaking) second('replay',()=>watch(card.tape));
      } else {
        text.textContent=tip(m);
        if (run.source) second('exit',exitReplay);
        else if (dialog==='pause') second('restart',()=>showDialog('menu'));
        else second('menu',()=>showDialog('menu'));
      }
      goals(list,m,table.progress);
      if (!run.source) row('h3','',list,tr('saved')+'  '+stamps(m,card.stamps));
      if (run.full) row('p','',list,tr('long'));
    }
    if (!book.local) row('p','',list,tr('volatile'));
  }

  let returnFocus=null;
  function showDialog(name) {
    if (name && !dialog) returnFocus=document.activeElement;
    releaseAll();
    dialog=name;
    if (name==='menu') selected=table.mode;
    bank=last=0;
    $('overlay').hidden=!dialog;
    document.querySelector('.dashboard').inert=!!dialog;
    attr($('help'),'aria-expanded',name==='help');
    refreshDialog();
    if (dialog) {
      $('sheet').scrollTop=0;
      (dialog==='over'?$('note-action'):document.querySelector('.note')).focus({preventScroll:true});
    } else if (returnFocus?.isConnected && returnFocus!==document.body && !returnFocus.disabled) {
      returnFocus.focus({preventScroll:true});
    } else document.activeElement?.blur();
    render(true);
    requestFrame();
  }
  function closeSheet() {
    if (dialog==='over') return;
    showDialog(table.phase==='over'?'over':'');
  }
  function useRun(current) {
    run=current;
    table=run.game;
    lastTone=-1;
    breaking=false;
    speed=1;
    seenScore=visibleLights=-1;
    shownPhase=table.phase;
    showDialog(table.phase==='over'?'over':'');
  }
  function start(mode) {
    original=null;
    book.current=null;
    book.mode=mode;
    book.save();
    useRun(new PinballTape(mode));
  }
  function watch(record) {
    if (!original) original=run;
    useRun(new PinballTape(record.mode,record));
  }
  function exitReplay() {
    const saved=original;
    original=null;
    useRun(saved);
    if (table.phase==='playing') showDialog('pause');
  }
  function changeSpeed() { speed=speed===1?2:speed===2 ? .5 : 1; }
  $('menu').onclick=$('tables').onclick=()=>showDialog('menu');
  $('mission').onclick=()=>showDialog('goals');
  $('help').onclick=()=>dialog==='help'?closeSheet():showDialog('help');
  $('pause').onclick=()=>dialog?closeSheet():showDialog('pause');
  $('close').onclick=closeSheet;
  controls.forEach((el,i)=>el.addEventListener('click',e=>{
    if (e.detail===0) { press(i,'assist'); release(i,'assist'); }
  }));

  function updateSoundButton() {
    attr(mute,'aria-label',tr(muted?'soundOn':'soundOff'));
    attr(mute,'title',tr(muted?'soundOn':'soundOff'));
    attr(mute,'aria-pressed',!muted);
    mute.classList.toggle('muted',muted);
  }
  mute.addEventListener('click',event=>{
    if (event.detail) mute.blur();
    muted=!muted;
    if (muted) audioContext?.suspend().catch(()=>{});
    else wakeSound();
    updateSoundButton();
  });

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const effects=new Map();
  function renderEffects() {
    for (const [event,el] of effects) if (!table.effects.includes(event)) {el.remove();effects.delete(event)}
    for (const event of table.effects) {
      if (!run.source && event.kind==='bell' && event.time>lastTone) {chime(event.index);lastTone=event.time}
      if (reduced.matches) continue;
      let label=effects.get(event);
      if (!label) {
        label=document.createElementNS(svgNS,'text');
        label.setAttribute('x',event.x);label.setAttribute('text-anchor','middle');
        label.setAttribute('class','gain '+event.kind);
        label.textContent=event.kind==='nudge'?['↖','↑','↗'][1+event.side]:event.kind==='rescue'?'↺':(event.kind==='bank'?'★ ':'')+'+'+event.gain;
        $('effects').appendChild(label);effects.set(event,label);
      }
      const age=(table.time-event.time)/.64;
      attr(label,'y',(event.y-17-age*18).toFixed(1));
      attr(label,'opacity',Math.min(1,(1-age)*3).toFixed(2));
    }
  }
  function render(force=false) {
    const b=table.ball, ready=table.phase==='ready', over=table.phase==='over';
    const m=table.layout, replay=!!run.source, drill=m.side!==undefined;
    const aiming=table.mode===5, charge=table.charge;
    const level=charge>=.45 && charge<=.6;
    const cue=drill && !ready && b.vy>0 && b.y>419 && b.y<474 && b.x>104 && b.x<297;
    if (force) {
      setText($('mode-name'),tr(m.id));
      setText($('best'),tr('best')+' '+book.cards[table.mode].best);
      attr($('guide'),'display',drill?'inline':'none');
      attr($('guide'),'transform',m.side?'translate(401 0) scale(-1 1)':'');
      attr($('tide-dial'),'display',m.gates?'inline':'none');
      attr($('meteor-dial'),'display',table.mode===2?'inline':'none');
      attr($('passages'),'display',m.gates?'inline':'none');
      attr($('aim-target'),'display',aiming?'inline':'none');
      attr($('charge-target'),'display',aiming?'inline':'none');
      $('spring').classList.toggle('guided',aiming && !replay);
      $('spring').classList.toggle('replaying',replay);
      document.querySelector('.cabinet').dataset.table=m.id;
      document.querySelector('.spring kbd').hidden=replay;
      attr($('mechanics'),'aria-label',tr('board')+' · '+tr(m.id));
    }
    if (m.gates && !reduced.matches) attr($('skiff'),'transform','rotate('+(table.gatesOpen?Math.sin(table.time*3)*5:-12).toFixed(1)+')');
    if (m.gates) for (const el of $('passages').querySelectorAll('.shut')) attr(el,'opacity',table.gatesOpen?0:1);
    attr($('charge-bar'),'display',ready && (table.charging || aiming) && !drill?'inline':'none');
    attr($('meter'),'stroke-dashoffset',(203-203*charge).toFixed(1));
    const visible=new Set();
    for (const ball of table.balls) {
      const {x,y,vx,vy,id}=ball;
      visible.add(id);
      attr(marbles[id],'transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
      if (!reduced.matches && !ready) {
        const dx=vx*.024,dy=vy*.024;
        attr(tails[id],'d','M'+x.toFixed(1)+' '+y.toFixed(1)+'l'+(-dx).toFixed(1)+' '+(-dy).toFixed(1));
      }
    }
    marbles.forEach((el,i)=>{
      if (table.mode===2) attr($('meteor-'+i),'opacity',ready || visible.has(i) || i>2-table.pending.length?1:.24);
      attr(el,'visibility',visible.has(i)?'visible':'hidden');
      attr(tails[i],'visibility',visible.has(i) && !ready && !reduced.matches?'visible':'hidden');
    });
    if (!reduced.matches) {
      const blink=table.time%4.1<.105 && table.time>1;
      attr($('eyes'),'transform','translate('+((b.x-200)/120).toFixed(1)+' '+((b.y-248)/170).toFixed(1)+') scale(1 '+(blink ? .1 : 1)+')');
    }
    for(let i=0;i<2;i++) attr(batEls[i],'transform','rotate('+(table.angles[i]*180/Math.PI).toFixed(2)+')');
    const compression=ready ? 22*table.charge : 0;
    attr($('spring-top'),'transform','translate(0 '+compression.toFixed(1)+')');
    const top=459+compression, turns=11, spacing=(495-top)/turns;
    let coil='M397 '+top.toFixed(1);
    for(let j=0;j<turns;j++) coil+=' L'+(j%2?389:405)+' '+(top+(j+.5)*spacing).toFixed(1);
    attr($('coil'),'d',coil+' L397 495');
    attr($('gate'),'opacity',table.inChute?'.38':'1');
    if (visibleLights!==table.lights || force) {
      lampEls.forEach((el,i)=>{
        const on=!!(table.lights&(1<<i));
        attr(el.querySelector('.lens'),'fill',on?'#eac174':'#c5d8c3');
        attr(el.querySelector('.lamp-rays'),'opacity',on?'1':'0');
        letters[i].classList.toggle('on',on);
      });
      visibleLights=table.lights;
    }
    bellsEls.forEach((el,i)=>{
      const age=table.time-table.lastBell[i],pulse=age<.18 && !reduced.matches?Math.sin(Math.PI*age/.18):0,bell=table.bells[i];
      attr(el,'transform',`translate(${bell.x} ${bell.y}) scale(${(1+.09*pulse).toFixed(3)})`);
      attr(el.querySelector('.stamp'),'opacity',table.mode===0 && (table.bellMask&(1<<i)) ? .85:0);
      attr(el.querySelector('.ring'),'opacity',age<.25?1:.32);
    });
    renderEffects();
    if (seenScore!==table.score || force) {setText($('score'),String(table.score).padStart(6,'0'));seenScore=table.score}

    setText($('ball-count'),table.number+' / '+table.rounds);
    ballIcons.forEach((el,i)=>{
      el.classList.toggle('spent',over || i<table.number-1);
      el.style.display=i<table.rounds?'':'none';
    });
    const double=table.doubleTime>0;
    document.querySelector('.ticket').classList.toggle('double',double);
    let state=over?'over':double?'double':!ready?'playing':table.charging?'charging':table.number>1?'next':'ready';
    if (drill && !over) state=ready?'feed':cue?'now':'wait';
    const values={n:table.number,power:Math.round(charge*100),s:Math.ceil(table.doubleTime),lit:countBits(table.lights)};
    let status=tr(state,values);
    if (aiming && ready) {
      const percent=level ? Math.round(charge*100) : charge<.45 ? Math.floor(charge*100) : Math.ceil(charge*100);
      status='U · 45–60%  /  '+percent+'%';
    }
    if (replay) status=tr('watch')+' · '+Math.floor(run.tick/240)+' / '+Math.ceil(run.source.tick/240)+' s';
    if (status!==seenStatus || force) {setText($('status'),status);seenStatus=status}
    const combo=!over && table.combo;
    setText($('chain'),combo?'✦'+combo+' · '+Math.ceil(table.chainUntil-table.time)+'s':'');
    const goal=table.progress.findIndex((v,i)=>v<m.limits[i]);
    const mission=goal<0?tr('success'):tr(m.goals[goal])+(m.limits[goal]>1?' '+table.progress[goal]+'/'+m.limits[goal]:'');
    setText($('mission-name'),mission);
    setText($('stamps'),stamps(m,earned()));
    attr($('mission'),'aria-label',tr('goals')+' · '+mission);
    const label=replay?tr('speed')+' ×'+speed:ready || over?(drill?tr('feed'):tr('launch')):
      table.canNudge?tr('nudge')+' '+(table.held[0]===table.held[1]?'↑':table.held[0]?'↖':'↗'):
      drill?(cue?tr('now'):tr('wait')):combo>=3?tr('cash')+' +'+50*combo*(double?2:1):m.gates && !table.gatesOpen?tr('closed'):tr('shift');
    setText($('spring-label'),label);
    attr($('spring'),'aria-label',label);
    attr($('spring'),'title',!replay && table.canNudge?tr('nudgeHelp'):label);
    $('spring').classList.toggle('ready-shot',!!(aiming && level || combo>=3 || cue));
    controls.forEach((el,i)=>{
      const disabled=!!dialog || over || (replay?i!==2:i===2&&!ready&&!table.canNudge);
      if (el.disabled!==disabled) el.disabled=disabled;
      if (replay && i<2) el.classList.toggle('active',table.held[i] || table.stroke[i]>0);
      else if (force && !held[i].size) el.classList.remove('active');
    });
    document.querySelector('.fill').style.transform='scaleX('+charge.toFixed(3)+')';
  }

  function saveCurrent() {
    const active=original || run;
    const g=active.game;
    if (g.phase!=='playing' && !(g.phase==='ready' && g.number>1)) return;
    book.current=active.record();
    book.save();
  }
  function idle() {
    return !run.source && table.phase==='ready' && !table.charging && !table.held.some(Boolean)
      && !table.stroke.some(Boolean) && table.angles[0]===.43 && table.angles[1]===Math.PI-.43;
  }
  function requestFrame() {
    if (!animation && !dialog && !document.hidden && !idle()) {
      if (!last) last=performance.now();
      animation=requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    if (!dialog && !document.hidden) {
      const drill=table.layout.side!==undefined;
      const rate=run.source ? speed : drill ? .5 : table.mode===5 ? .7 : 1;
      if (last) bank+=Math.min((now-last)/1000,.09)*rate;
      const before=table.number;
      const active=!idle();
      while (bank>=f.fixedStep && active) {
        const ok=run.step();
        bank-=f.fixedStep;
        if (!ok || table.phase==='over') {
          if (run.source) breaking=!ok || run.tick!==run.source.tick || table.score!==run.source.score;
          else book.finish(run);
          showDialog('over');
          break;
        }
      }
      if (!active) bank=0;
      if (table.number!==before && !run.source) saveCurrent();
      if (!dialog && (active || shownPhase!==table.phase)) render();
      shownPhase=table.phase;
    }
    animation=0;
    if (dialog || document.hidden || idle()) { last=bank=0; return; }
    last=now;
    requestFrame();
  }
  function suspend() {
    releaseAll();
    if (!dialog && (table.phase==='playing' || run.source)) showDialog('pause');
    saveCurrent();
    last=bank=0;
  }
  window.addEventListener('pagehide',suspend);
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{
    last=bank=0;
    cancelAnimationFrame(animation);
    animation=0;
    if (document.hidden) {
      suspend();
      audioContext?.suspend().catch(()=>{});
    } else requestFrame();
  });
  window.addEventListener('boopland:languagechange',()=>{refreshDialog();updateSoundButton();render(true)});
  updateSoundButton();
  if (table.phase==='playing') showDialog('pause');
  else render(true);
  requestFrame();
})();
