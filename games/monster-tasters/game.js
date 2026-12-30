(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other, before) {
      for (let i=0;i<2*count;i++) {
        const old=other.rounds?.[i], current=next.rounds[i];
        if (!valid(old,i)) continue;
        if (!current || JSON.stringify(current)===JSON.stringify(before.rounds?.[i])) next.rounds[i]=old;
        else current.wins=Math.max(current.wins,old.wins);
      }
    }
  });
  const $ = id => document.getElementById(id);
  const t = (key, args) => BooplandI18n.t('monster-tasters.' + key, args);
  const {count, types} = TasterRecipes;
  const variants = i => TasterRecipes.variants(i%count);
  const table = (i,variant) => TasterRecipes.table(i%count,variant,i>=count);
  const svg = id => '<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(node => node.innerHTML = svg(node.dataset.icon));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const popup = $('popup');
  const KEY = 'boopland:monster-tasters:v1';
  const integer = (v,n) => Number.isInteger(v) && v >= 0 && v < n;
  const pick = n => Math.floor(Math.random()*n);
  const shuffle = items => {
    const copy = items.slice();
    for (let i=copy.length-1; i>0; i--) {
      const j = pick(i+1);
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  };
  let shelf = {at:0, rounds:{}}, storageIssue = false;
  let puzzle, round, panel = null, busy = false, timer, suggested;
  const flights = new Set();
  const crossed = new Set();
  function valid(r,i) {
    if (!integer(r?.variant,variants(i).length)) return false;
    const p = table(i,r.variant);
    const subset = (list,full) => Array.isArray(list) && list.length <= full.length &&
      new Set(list).size === list.length && list.every(v => full.includes(v));
    return integer(r.secret,p.ids.length) && subset(r.tests,p.tray) && r.tests.length <= p.limit &&
      subset(r.order,p.ids) && r.order.length === p.ids.length &&
      subset(r.samples,p.tray) && r.samples.length === p.tray.length &&
      typeof r.done === 'boolean' && integer(r.wins,1000000) &&
      (!r.done || (r.wins > 0 && (!p.batch || (r.tests.length===p.limit && !p.batch.collision(r.tests))) && p.remaining(r.secret,r.tests).length === 1));
  }
  try {
    const data = JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(KEY));
    if (data) {
      if (integer(data.at,2*count)) shelf.at = data.at;
      for (let i=0;i<2*count;i++) if (valid(data.rounds?.[i],i)) shelf.rounds[i] = data.rounds[i];
    }
  } catch { /* A fresh table also works without storage. */ }
  function save() {
    if (round) round.excluded = [...crossed];
    try {
      (window.BooplandFeed?.storage ?? localProgress).setItem(KEY,JSON.stringify(shelf));
      storageIssue = false;
    } catch { storageIssue = true; }
  }
  const group = () => shelf.at>=count ? count : 0;
  const solved = (start=group()) => Array.from({length:count},(_,i)=>shelf.rounds[i+start]).filter(r=>r?.wins>0).length;
  function fresh(i,old) {
    const first = !old && i === 0;
    const variant = first ? 0 : pick(variants(i).length);
    const p = table(i,variant);
    const key = rule => (['both','either','odd'].includes(p.type) ? rule.slice().sort() : rule).join();
    const last = old && key(table(i,old.variant).rules[old.secret]);
    const choices = p.ids.filter(k => key(p.rules[k]) !== last);
    return {
      variant, secret:first ? 2 : choices[pick(choices.length)], tests:[],
      samples:first ? p.tray : shuffle(p.tray), order:first ? p.ids : shuffle(p.ids),
      wins:old?.wins ?? 0, done:false
    };
  }
  function enter(i,newGame=false) {
    if (!integer(i,2*count)) return;
    cancelBite();
    close();
    crossed.clear();
    shelf.at = i;
    if (newGame || !shelf.rounds[i]) shelf.rounds[i] = fresh(i,shelf.rounds[i]);
    round = shelf.rounds[i];
    puzzle = table(i,round.variant);
    const active = viable();
    if (Array.isArray(round.excluded)) {
      for (const k of puzzle.ids) if (round.excluded.includes(k) && !active.includes(k)) crossed.add(k);
    }
    suggested = null;
    save();
    draw();
    if (round.done) show('won');
  }
  function reset() {
    cancelBite();
    close();
    suggested = null;
    crossed.clear();
    round.tests = [];
    round.done = false;
    save();
    draw();
  }

  const result = food => puzzle.read(round.secret,food);
  const packing = () => puzzle.batch && (round.tests.length<puzzle.limit || puzzle.batch.collision(round.tests));
  const viable = () => packing() ? puzzle.ids : puzzle.remaining(round.secret,round.tests);
  const log = () => [...puzzle.starters,...round.tests];
  const traits = [1,2,4,8];
  const desc = v => [v&1 ? t('f1') : t('yellow'),v&2 ? t('f2') : t('square'),
    v&4 ? t('f4') : '', v&8 ? t('f8') : ''].filter(Boolean).join(' · ');
  const ruleName = k => puzzle.rules[k].map(bit => t('f'+bit)).join(' · ');
  const yesNo = yes => t(yes?'yes':'no');
  const reactionText = v => puzzle.twin ? 'A '+yesNo(v&1)+' / B '+yesNo(v&2) : yesNo(v);
  const badge = (yes,name='') => '<span class="mark '+(yes?'yes':'no')+'">'+name+svg(yes?'check':'cross')+'</span>';
  const marks = v => '<span class="marks" aria-label="'+reactionText(v)+'">'+(puzzle.twin ?
    badge(v&1,'A')+badge(v&2,'B') : badge(v))+'</span>';
  const drizzle = `<svg class="choco" viewBox="0 0 80 80" aria-hidden="true">
    <g fill="none" stroke-linecap="round"><path d="M12 37Q22 26 35 16M16 56Q39 32 53 21M34 64Q44 51 62 38" stroke="#863f27" stroke-width="8"/>
    <path d="M12 35Q22 24 34 15M15 54Q39 30 52 20M34 62Q44 49 61 37" stroke="#c0865d" stroke-width="2.4"/></g></svg>`;
  const sprite = (x,y,name='') => '<i class="sprite '+name+'" style="background-position:'+x*50+'% '+y*100+'%"></i>';
  const foodArt = (v,plate=false) => '<span class="food" role="img" aria-label="'+desc(v)+'">'+
    (plate?sprite(2,1,'plate'):'')+'<span class="piece" style="--cx:'+(v&2?3:-4)+'%;--cy:'+(v&1?-6:3)+'%">'+sprite((v>>1)&1,1-(v&1),'cake')+
    (v&8 ? drizzle : '')+(v&4 ? sprite(2,0,'mint') : '')+'</span></span>';
  const trait = b => '<span class="trait t'+b+'" role="img" aria-label="'+t('f'+b)+'">'+
    (b===1?`<svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 4C30 10 11 26 11 40C12 68 54 65 53 39C53 27 35 8 32 4Z" fill="#e56449" stroke="#af4d35" stroke-width="1.6"/>
      <path d="M14 43C21 56 46 57 52 37Q54 56 33 59Q18 59 14 43" fill="#c4462c" opacity=".55"/>
      <path d="M18 35Q20 27 27 21" fill="none" stroke="#f9ac88" stroke-width="3" stroke-linecap="round"/>
      <g fill="#fff0c7" transform="rotate(27 32 37)"><ellipse cx="25" cy="40" rx="2.6" ry="4.5"/><ellipse cx="34" cy="34" rx="2.7" ry="4.4"/><ellipse cx="38" cy="44" rx="2.5" ry="4.6"/></g>
    </svg>`:b===2?sprite(1,1):b===4?sprite(2,0):drizzle)+'</span>';
  function ruleArt(k, names=false) {
    const [a,b] = puzzle.rules[k];
    const feature = bit => '<span class="feature">'+trait(bit)+(names?'<span>'+t('f'+bit)+'</span>':'')+'</span>';
    const sep = {both:'+',either:'/',odd:'①',except:'−',twins:'',split:'+'}[puzzle.type];
    const one = !b;
    const content = one ? feature(a) : puzzle.type === 'twins' ?
      '<span class="tag a">A</span>'+feature(a)+'<span class="tag b">B</span>'+feature(b) :
      feature(a)+'<b class="op">'+(puzzle.type==='split'?'<span class="polarity">+<br>−</span>':sep)+'</b>'+feature(b);
    return '<span class="recipe '+puzzle.type+(names?' named':'')+'">'+content+'</span>';
  }
  function scene(mood,win=false) {
    const cast = puzzle.twin ? [0,1] : [shelf.at%2];
    return cast.map((guest,j) => {
      const yes = win || (mood & (1<<j));
      const state = win?'joy':mood==null?'wait':yes?'joy':'shy';
      return '<div class="actor '+state+'">'+
        '<div class="speech">'+(puzzle.twin?'<b class="tag '+(guest?'b':'a')+'">'+(guest?'B':'A')+'</b>':'')+
        (win?svg('heart'):mood==null?t('hungry'):badge(yes)+yesNo(yes))+'</div>'+
        '<div class="monster" style="background-position:'+(state==='wait'?0:yes?50:100)+'% '+guest*100+'%"></div>'+
        '<span class="spark s1">'+svg(state==='joy'?'heart':'star')+'</span><span class="spark s2">'+svg('star')+'</span></div>';
    }).join('');
  }
  function draw() {
    const {tests,order,samples,done} = round;
    const {twin,limit,type} = puzzle;
    const used = tests.length, active = viable(), ready = active.length === 1;
    const stuck = used === limit && !ready;
    const enabled = !ready && !stuck, hidden = packing();
    document.body.classList.toggle('batch',!!puzzle.batch);
    const currentFocus = document.activeElement?.dataset?.key;
    document.body.classList.toggle('dual',twin);
    document.body.classList.toggle('ready',ready);
    document.body.classList.toggle('stuck',stuck);
    $('pageNum').textContent = (shelf.at%count+1)+' / '+count;
    $('book').title = t('book');
    $('book').setAttribute('aria-label',t(puzzle.batch?'batch':'book')+' '+$('pageNum').textContent);
    $('scene').innerHTML = scene(used && !hidden ? result(tests.at(-1)) : null,done);
    $('records').style.setProperty('--n',limit+2);
    $('records').innerHTML = log().map((v,i) => hidden && i>=2 ?
      '<span class="record waiting">'+foodArt(v)+'<b>?</b></span>' : '<button class="record '+(i<2?'given':'tried')+
      '" data-do="inspect" data-value="'+v+'" data-key="r'+i+'" aria-label="'+desc(v)+' · '+
      reactionText(result(v))+'" title="'+t('look')+'">'+foodArt(v)+marks(result(v))+'</button>').join('')+
      '<span class="vacant" aria-hidden="true">?</span>'.repeat(limit-used);
    $('count').textContent = used+' / '+limit;
    $('undo').disabled = !used || done;
    const previous = used ? puzzle.remaining(round.secret,tests.slice(0,-1)) : active;
    const prompt = done?'won':ready?'ready':stuck?'stuck':hidden?'pack':used && previous.length===active.length ? 'same' :used?'more':twin?'pairFeed':'feed';
    $('proceed').hidden = !done;
    $('proceed').textContent = t(shelf.at%count===count-1?'book':'next');
    $('call').textContent = t(prompt);
    $('question').textContent = t(type);
    $('tray').style.setProperty('--cols',samples.length===8?4:3);
    $('tray').style.setProperty('--rows',samples.length===3?1:2);
    $('tray').className = samples.length===3?'short':'';
    $('tray').innerHTML = samples.map((v,i) => {
      const fed = tests.includes(v);
      return '<button data-do="feed" data-value="'+v+'" data-key="f'+v+'" aria-label="'+desc(v)+
        ((fed&&!hidden)||done?' · '+reactionText(result(v)):'')+'" title="'+desc(v)+'" class="sample'+
        (fed?(hidden?' packed':' fed'):'')+(suggested===v?' suggested':'')+'"'+(fed&&hidden?' aria-pressed="true"':!enabled||fed?' disabled':'')+'>'+
        '<kbd>'+(i+1)+'</kbd>'+foodArt(v,true)+((fed&&!hidden)||done ? marks(result(v)) : '')+'</button>';
    }).join('');
    $('options').style.setProperty('--cols', order.length===4 && type!=='one' ? 2 : order.length===4 ? 4 : 3);
    $('options').style.setProperty('--rows',order.length>3 && type!=='one'?2:1);
    $('options').className = type;
    $('options').innerHTML = order.map((k,i) =>
      '<button '+(hidden?'disabled ':'')+'data-do="answer" data-key="a'+k+'" data-value="'+k+'" aria-label="'+ruleName(k)+'" title="'+ruleName(k)+'"'+
        (done && k===round.secret?' class="right"':crossed.has(k)?' class="crossed"':'')+'><kbd>'+String.fromCharCode(65+i)+'</kbd>'+
        ruleArt(k,true)+'</button>').join('');
    if (currentFocus) document.querySelector('[data-key="'+currentFocus+'"]')?.focus({preventScroll:true});
    $('status').textContent = (used&&!hidden?desc(tests.at(-1))+' '+reactionText(result(tests.at(-1)))+'. ':'')+
      t(prompt)+' '+used+' / '+limit+'. '+t(type);
  }
  function cancelBite() {
    clearTimeout(timer);
    for (const node of flights) node.remove();
    flights.clear();
    busy = false;
  }
  function animateBite(button,v) {
    if (reduced.matches || !button.animate) return;
    const src = button.querySelector('.piece').getBoundingClientRect();
    const targets = document.querySelectorAll('.monster');
    targets.forEach((el,j) => {
      const dst = el.getBoundingClientRect();
      const dx = dst.x + dst.width*.5 - src.x - src.width*.5;
      const dy = dst.y + dst.height*.47 - src.y - src.height*.5;
      const flight = document.createElement('div');
      flight.className = 'flight';
      flight.style.cssText = 'left:'+src.left+'px;top:'+src.top+'px;width:'+src.width+'px;height:'+src.height+'px';
      flight.innerHTML = foodArt(v);
      document.body.appendChild(flight);
      flights.add(flight);
      const end = result(v)&(1<<j) ? 0.06 : .42;
      const move = (x,y,z,r=0) => 'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+z+')';
      const anim = flight.animate([
        {transform:move(0,0,1)},
        {transform:move(dx*.5,dy*.5-36,.88,-14),offset:.49},
        {transform:move(dx,dy,end),offset:.88},
        {transform:move(dx,dy+(end>.1?26:0),end),opacity:0}
      ],{duration:350,easing:'ease-in-out',fill:'forwards'});
      anim.onfinish = () => { flight.remove(); flights.delete(flight); };
    });
  }
  function scatter(monster,v) {
    if (!monster.animate) return;
    const r = monster.getBoundingClientRect();
    for (let j=0;j<7;j++) {
      const crumb = document.createElement('i');
      const x = (j-3)*r.width*.09;
      const y = (j%3)*.06*r.height;
      const width = Math.max(3,Math.min(7,r.width*.03));
      crumb.className = 'flight';
      crumb.style.cssText = 'left:'+(r.x+r.width*.49)+'px;top:'+(r.y+r.height*.46)+
        'px;width:'+width+'px;height:'+width*.85+'px;border-radius:50% 30% 50%;background:'+
        (j%2 ? '#d49b4f' : v&1 ? '#e67154' : '#f5cd58');
      flights.add(crumb);
      document.body.appendChild(crumb);
      const anim = crumb.animate([
        {transform:'scale(.5)',opacity:.25},
        {transform:'translate('+x*.72+'px,'+(-width*4-y)+'px) rotate(56deg)',opacity:1,offset:.38},
        {transform:'translate('+x+'px,'+(width*3+y)+'px) rotate(130deg)',opacity:0}
      ],{duration:410+j*14,easing:'ease-out',fill:'forwards'});
      anim.onfinish = () => { flights.delete(crumb); crumb.remove(); };
    }
  }
  function feed(v,button) {
    if (!busy && !round.done && packing() && round.tests.includes(v)) {
      round.tests.splice(round.tests.indexOf(v),1);
      suggested=null;save();draw();return;
    }
    if (busy || round.done || !puzzle.tray.includes(v) || round.tests.includes(v) ||
        round.tests.length>=puzzle.limit || viable().length===1) return;
    suggested = null;
    if(puzzle.batch){
      round.tests.push(v);
      save();
      draw();
      if(round.tests.length===puzzle.limit && packing()) show('conflict');
      return;
    }
    busy = true;
    animateBite(button,v);
    $('scene').innerHTML = scene(null);
    button.classList.add('leaving');
    round.tests.push(v);
    $('undo').disabled = false;
    save();
    timer = setTimeout(() => {
      busy = false;
      draw();
      if (!reduced.matches) {
        $('scene').querySelectorAll('.actor').forEach(el => {
          el.classList.add('react');
          if (el.classList.contains('joy')) scatter(el.querySelector('.monster'),v);
        });
        $('records').querySelectorAll('.tried')[round.tests.length-1]?.classList.add('stamp');
      }
      if (button.matches(':focus-visible') || document.activeElement===document.body) {
        const next = document.querySelector('.sample:enabled') ?? (viable().length===1 ?
          $('options').querySelector('button') : $('undo'));
        if (next && document.body.classList.contains('keys')) next.focus({preventScroll:true});
      }
    },reduced.matches ? 0 : 300);
  }
  function answer(k) {
    if (!puzzle.ids.includes(k) || busy || packing()) return;
    if (round.done) return show('won');
    const bad = log().find(v => result(v) !== puzzle.read(k,v));
    if (bad != null) {
      crossed.add(k);
      save();
      draw();
      return show('contradiction',{k,v:bad});
    }
    if (viable().length !== 1) return show('uncertain',{k});
    round.done = true;
    round.wins = Math.min(999999,round.wins+1);
    save();
    draw();
    show('won');
  }

  const action = (cmd,label,primary=false,n='') => '<button data-do="'+cmd+'" data-value="'+n+
    '" class="'+(primary?'primary':'')+'">'+t(label)+'</button>';
  const footer = (...buttons) => '<footer>'+buttons.join('')+'</footer>';
  const note = key => '<p>'+t(key)+'</p>';
  const moodLine = (label,value) => '<div class="line"><span>'+t(label)+'</span>'+marks(value)+'</div>';
  const sampleLine = v => '<div class="example">'+foodArt(v,true)+'<b>'+desc(v)+'</b></div>';
  const preview = (k,v) => '<div class="line">'+ruleArt(k)+marks(puzzle.read(k,v))+'</div>';
  const total = (start=group()) => '<div class="score">'+svg('book')+t('collected',{n:solved(start),total:count})+'</div>';
  const saveNote = () => '<small>'+(window.BooplandFeed?.saveNote ?? t(storageIssue?'temporary':'autosave'))+'</small>';
  function bodyOf({kind,k,v,start=group()}) {
    const live = viable();
    const remain = puzzle.limit-round.tests.length;
    const short = puzzle.plan(live).depth > remain;
    const again = footer(action('close','retry',true));
    if (kind==='book') {
      return '<div class="modes">'+action('bookSet','single',!start,0)+action('bookSet','batch',!!start,count)+'</div>'+
        (start?note('batchRule'):'')+total(start)+'<div class="pages">'+types.map((name,j) =>
        '<div><span>'+t(name)+'</span>'+Array.from({length:4},(_,x) => {
          const n = start+j*4+x, earned = shelf.rounds[n]?.wins > 0;
          return '<button data-do="jump" data-value="'+n+'" class="'+(earned?'earned':'')+
            (n===shelf.at?' current':'')+'" aria-label="'+t('table',{n:n%count+1})+(earned?' · '+t('won'):'')+'">'+
            (n%count+1)+(earned?svg('check'):shelf.rounds[n]?.tests.length?'•':'')+'</button>';
        }).join('')+'</div>').join('')+'</div>'+saveNote();
    }
    if (kind==='help') {
      return (puzzle.batch?note('batchRule'):'')+'<div class="legend">'+traits.map(b => '<span>'+trait(b)+t('f'+b)+'</span>').join('')+
        '</div><div class="instructions"><p>'+t('how1')+'</p><p>'+t('how2')+'</p><p>'+t('how3')+'</p></div>'+
        '<div class="tip">'+t(puzzle.type)+' '+t('ex_'+puzzle.type)+'</div>'+
        '<small class="keyhelp">'+t('keys')+'</small>'+saveNote()+footer(action('close','go',true));
    }
    if (kind==='restart') return note('resetText')+footer(action('close','cancel'),action('reset','restart',true));
    if (kind==='inspect') {
      return sampleLine(v)+moodLine('observed',result(v))+
        '<p>'+t('compare')+'</p><div class="compare">'+round.order.map(i => preview(i,v)).join('')+'</div>'+
        footer(action('close','go'), action('strike','strike',true,v));
    }
    if (kind==='contradiction') {
      return '<div class="picked">'+ruleArt(k,true)+'</div>'+sampleLine(v)+
        moodLine('predicted',puzzle.read(k,v))+moodLine('observed',result(v))+note('keep')+again;
    }
    if (kind==='uncertain') {
      const rival = live.find(i => i!==k);
      return '<div class="pair">'+ruleArt(k)+'<b>&</b>'+ruleArt(rival)+'</div>'+
        note('twoFit')+(short ? note('backUp')+footer(action('close','go'),action('undo','undo',true)) :
        footer(action('hint','hint'),action('close','more',true)));
    }
    if (kind==='conflict') {
      const [a,b]=puzzle.batch.collision(round.tests);
      return '<div class="pair">'+ruleArt(a)+'<b>&</b>'+ruleArt(b)+'</div>'+note('samePair')+
        footer(action('close','go'),action('undo','undo',true));
    }
    if (kind==='hint' && packing()) {
      const v=puzzle.batch.next(round.tests);
      if(v==null)return note('backUp')+footer(action('close','go'),action('undo','undo',true));
      return note('batchRule')+sampleLine(v)+'<div class="compare">'+round.order.map(i=>preview(i,v)).join('')+'</div>'+
        footer(action('close','go'),action('spot','mark',true,v));
    }
    if (kind==='hint') {
      if (live.length===1) return note('deduce')+note('ex_'+puzzle.type)+footer(action('close','go',true));
      if (short) return note('backUp')+footer(action('close','go'), action('undo','undo',true));
      const info = puzzle.hint(live,round.tests);
      const test = info.food;
      return sampleLine(test)+note('divide')+'<div class="compare">'+
        round.order.filter(i => live.includes(i)).map(i => preview(i,test)).join('')+'</div>'+
        footer(action('close','go'),action('spot','mark',true,test));
    }
    if (kind==='won') {
      // Show a controlled experiment. Both cakes differ by just one trait.
      const [a,b] = puzzle.rules[round.secret];
      const start = ['both','split','odd','except','twins'].includes(puzzle.type) ? a : 0;
      const change = start ? b : a;
      const example = food => '<div>'+foodArt(food,true)+marks(result(food))+'</div>';
      return '<div class="celebrate">'+scene(null,true)+'</div>'+
        '<div class="picked">'+ruleArt(round.secret,true)+'</div>'+
        '<p>'+t('ex_'+puzzle.type)+'</p><div class="proof">'+example(start)+
        '<span>'+svg('back')+'<span>+ '+t('f'+change)+'</span></span>'+example(start|change)+'</div>'+
        total()+footer(action('fresh','fresh'),action('next',shelf.at%count===count-1?'book':'next',true));
    }
    return '';
  }
  function show(kind,args={}) {
    if (round.done && kind==='hint') kind='won';
    panel = {kind,...args};
    const title = kind==='won' && solved()===count ? 'complete' : kind==='conflict'?'batch':kind;
    popup.className = 'modal '+kind;
    popup.innerHTML = '<header><h2 id="heading">'+t(title)+'</h2>'+
      '<button data-do="close" aria-label="'+t('close')+'">'+svg('cross')+'</button></header>'+
      '<div class="scroll">'+bodyOf(panel)+'</div>';
    if (!popup.open) popup.showModal();
    const target = popup.querySelector('.modes .primary') ?? popup.querySelector('.current') ?? popup.querySelector('button');
    target.focus({preventScroll:true});
    if (kind==='book') popup.querySelector('.scroll').scrollTop=0;
  }
  function close() {
    panel = null;
    if (popup.open) popup.close();
  }
  function undo() {
    if (!round.tests.length || round.done) return;
    cancelBite();
    close();
    round.tests.pop();
    for (const i of viable()) crossed.delete(i);
    suggested = null;
    save();
    draw();
  }
  function activate(button) {
    if (!button || button.disabled || (popup.open && !popup.contains(button))) return;
    const cmd = button.dataset.do, v = Number(button.dataset.value);
    if (busy && ['book','help','hint','feed','answer','inspect'].includes(cmd)) {
      // The bite is already recorded. Finish its animation before the next action.
      if (cmd==='feed' && round.tests.includes(v)) return;
      const key = button.dataset.key;
      cancelBite();
      draw();
      if (key) {
        button = document.querySelector('[data-key="'+key+'"]');
        if (!button || button.disabled) return;
      }
    }
    if (busy && !['undo','restart'].includes(cmd)) return;
    switch(cmd) {
      case 'book': case 'help': case 'hint': return show(cmd);
      case 'restart':
        if (round.done || !round.tests.length) return reset();
        cancelBite();
        draw();
        return show('restart');
      case 'reset': return reset();
      case 'close': return close();
      case 'feed': return feed(v,button);
      case 'answer': return answer(v);
      case 'undo': return undo();
      case 'strike':
        for (const i of puzzle.ids) if (puzzle.read(i,v)!==result(v)) crossed.add(i);
        save();
        close();
        return draw();
      case 'spot':
        suggested = v;
        close();
        draw();
        return $('tray').querySelector('.suggested')?.focus({preventScroll:true});
      case 'inspect': return show('inspect',{v});
      case 'bookSet': return show('book',{start:v});
      case 'jump': return enter(v);
      case 'fresh': return enter(shelf.at,true);
      case 'next':
        if (!round.done) return;
        if (shelf.at%count===count-1) return show('book');
        return enter(shelf.at+1);
    }
  }
  popup.addEventListener('cancel',event => { event.preventDefault(); close(); });
  document.addEventListener('click',event => {
    if (event.target===popup) {
      const rect = popup.getBoundingClientRect();
      if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) close();
      return;
    }
    activate(event.target.closest('button[data-do]'));
  });
  document.addEventListener('pointerdown',() => document.body.classList.remove('keys'));
  document.addEventListener('keydown',event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.isComposing || popup.open) return;
    document.body.classList.add('keys');
    if (event.repeat && ['Enter',' ','Backspace'].includes(event.key)) event.preventDefault();
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key==='backspace') { event.preventDefault(); undo(); }
    if (/^[1-8]$/.test(key)) activate($('tray').children[Number(key)-1]);
    if (/^[a-f]$/.test(key)) activate($('options').children[key.charCodeAt(0)-97]);
    if (key==='?' && !busy) show('help');
  });
  window.addEventListener('boopland:languagechange',() => {
    cancelBite();
    draw();
    if (panel) show(panel.kind,panel);
  });
  window.addEventListener('pagehide',() => {
    // Each decision was saved immediately. Avoid overwriting a newer tab on exit.
    if (busy) { cancelBite(); draw(); }
  });
  enter(window.BooplandFeed?.pick(count) ?? shelf.at);
})();
