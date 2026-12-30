(() => {
  'use strict';
  const E = InkCode, $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('color-code.' + key, values);
  const names = ['empty','circle','triangle','leaf','wave','star','bars'];
  const key = 'boopland:color-code:1', dialog = $('dialog'), panel = $('content');
  const classic = 'f41', daily = () => 'd' + E.day();
  const ids = ['f30','f31','f40','f41','f50','f51', daily(), ...Array.from({length:E.count}, (_,i)=>'p'+i)];
  const digits = '123456';
  let data = {current:classic, games:{}, best:{}, first:{}, numbers:false};
  let game, spec, panelName, status, step, advice, reduction, highlighted = [], noSave = false;
  let probe;
  let length = 4, repeats = true, showClues=false, stack = [];
  function rules(id) {
    if (id[0]==='p') return {...E.puzzle(+id.slice(1)), limit:2};
    if (id[0]==='d') return {...E.daily(id.slice(1)), rows:[], limit:8};
    return {n:+id[1], repeat:id[2]==='1', rows:[], limit:8};
  }
  const blank = n => '0'.repeat(n);
  const valid = (s,n,r,empty=false) => typeof s==='string' && s.length===n &&
    (empty ? /^[0-6]+$/ : /^[1-6]+$/).test(s) &&
    (r || new Set(s.replaceAll('0','')).size === s.replaceAll('0','').length);
  const storage = window.BooplandFeed?.storage ?? window.BooplandProgress({
    settings:{numbers:[false,true]},
    merge(next,other,before) {
      const today=daily();
      if(other.current===today && next.current[0]==='d' && next.current!==today)next.current=today;
      for (const id of new Set([...ids,today])) {
        const first=other.first?.[id];
        if(id[0]==='d'&&Number.isInteger(first)&&first>=0&&first<=8)next.first[id]=first;
        const score=other.best?.[id];
        if (Number.isInteger(score)&&score>=1&&score<=rules(id).limit) next.best[id]=Math.min(next.best[id]||Infinity,score);
        if (JSON.stringify(next.games[id])===JSON.stringify(before.games?.[id])) next.games[id]=restore(id,other.games?.[id]);
      }
    }
  });
  function restore(id,g) {
    const {n,repeat,answer,limit}=rules(id);
    if (!g || !valid(g.answer,n,repeat) || (answer && g.answer!==answer) ||
      !Array.isArray(g.guesses) || g.guesses.length>limit ||
      !g.guesses.every((s,i)=>valid(s,n,repeat)&&(s!==g.answer||i===g.guesses.length-1))) return;
    return {answer:g.answer, guesses:g.guesses,
      draft:valid(g.draft,n,repeat,true)?g.draft:blank(n),
      slot:Number.isInteger(g.slot)&&g.slot>=0&&g.slot<n?g.slot:0,
      marks:Array.from({length:n},(_,i)=>Number.isInteger(g.marks?.[i])?g.marks[i]&63:0)};
  }
  try {
    const old = JSON.parse(storage.getItem(key));
    if (ids.includes(old?.current)) data.current=old.current;
    data.numbers=old?.numbers===true;
    for(const id of ids) {
      const g=restore(id,old?.games?.[id]);
      if(g) data.games[id]=g;
      const first=old?.first?.[id];
      if(id[0]==='d'&&Number.isInteger(first)&&first>=0&&first<=8)data.first[id]=first;
      const best=old?.best?.[id];
      if(Number.isInteger(best)&&best>=1&&best<=rules(id).limit) data.best[id]=best;
    }
  } catch { /* A malformed save has no effect on the shared history. */ }
  function store(setting) {
    try {storage.setItem(key,JSON.stringify(data),setting);noSave=false;} catch {noSave=true;}
  }
  const won = () => game.guesses.at(-1)===game.answer;
  const over = () => won() || game.guesses.length>=spec.limit;
  const puzzle = () => data.current[0]==='p';
  const rows = () => spec.rows.concat(game.guesses.map(g=>E.clue(game.answer,g)));
  const pool = () => E.codes(spec.n,spec.repeat);
  function start(id, restart=false) {
    spec=rules(id);
    if(!data.games[id] && !restart && id===daily()){
      try {
        const other=JSON.parse(storage.getItem(key));
        data.games[id]=restore(id,other?.games?.[id]);
        const first=other?.first?.[id], best=other?.best?.[id];
        if(Number.isInteger(first)&&first>=0&&first<=8)data.first[id]=first;
        if(Number.isInteger(best)&&best>=1&&best<=8)data.best[id]=best;
      } catch {}
    }
    if (!data.games[id] || restart) {
      const bank=pool();
      data.games[id]={answer:spec.answer ?? bank[Math.floor(Math.random()*bank.length)],
        guesses:[],marks:Array(spec.n).fill(0),slot:0,draft:blank(spec.n)};
    }
    game=data.games[id];
    data.current=id;
    length=spec.n; repeats=spec.repeat; stack=[]; status=null; highlighted=[];
    close(); countReduction(); update();
  }
  function countReduction() {
    reduction='';
    if(puzzle()||!game.guesses.length||over())return;
    const list=rows(), before=E.narrow(pool(),list.slice(0,-1));
    reduction=before.length+' → '+E.narrow(before,list.slice(-1)).length;
  }
  const el = (tag,cls='',text='') => {
    const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
  };
  function button(label,fn,cls='') {
    const b=el('button',cls,label);
    b.onclick=fn;
    return b;
  }
  function token(d) {
    const s=el('span',d==='0'?'hole':'token');
    if (d==='0') return s;
    const img=el('img'); img.alt=t(names[d]);img.src='stamp-'+(d-1)+'.webp';
    s.append(img,el('small','',d));return s;
  }
  function strip(code) {
    const s=el('div','strip'); s.append(...Array.from(code,token));return s;
  }
  function feedback(row) {
    const b=el('span','feedback');
    if(!row) return b;
    if(row.total!=null) {
      b.textContent='Σ '+row.total;b.title=t('sum',{n:row.total});
    } else {
      b.append(el('b','','● '+row.exact),el('b','', '◇ '+(row.near??'?')));
      b.title=t('exact')+' '+row.exact+' · '+t('near')+' '+(row.near??'?');
    }
    b.setAttribute('role','img');b.setAttribute('aria-label',b.title);
    return b;
  }
  for(const d of digits) {
    const b=button('',()=>stamp(d),'stamp');b.append(token(d));
    b.dataset.d=d; $('palette').append(b);
  }
  function remember() {
    stack.push({slot:game.slot,draft:game.draft});
    if(stack.length>40) stack.shift();
  }
  function stamp(d) {
    if(over()) return;
    if(!spec.repeat && game.draft.includes('0') && game.draft.includes(d) && game.draft[game.slot]!==d) {
      status='duplicate';update();return;
    }
    remember();
    const a=[...game.draft];
    if(!spec.repeat && a.includes(d)) a[a.indexOf(d)]=a[game.slot];
    a[game.slot]=d;game.draft=a.join('');
    for(let i=1;i<spec.n;i++) {
      const j=(game.slot+i)%spec.n;
      if(a[j]==='0'){game.slot=j;break;}
    }
    status=null; highlighted=[]; update();
    animate($('draft').children[stack.at(-1).slot],'press');
  }
  function animate(node,name) {
    node.classList.remove(name);
    void node.offsetWidth; node.classList.add(name);
  }
  function copy(code) {
    if(over())return;
    remember();game.draft=code;game.slot=0;status='copied';highlighted=[];update();
  }
  function undo() {
    if(over())return;
    if(stack.length) Object.assign(game,stack.pop());
    else {
      if(game.draft[game.slot]==='0') game.slot=Math.max(0,game.draft.search(/[1-6](?!.*[1-6])/));
      const a=[...game.draft];a[game.slot]='0';game.draft=a.join('');
    }
    status=null;highlighted=[];update();
  }
  function submit() {
    if(over()) {
      if(puzzle() && won() && +data.current.slice(1)<E.count-1) start('p'+(+data.current.slice(1)+1));
      else start(data.current,true);
      return;
    }
    if(game.draft.includes('0')) {
      status='incomplete';game.slot=game.draft.indexOf('0');update();return;
    }
    game.guesses.push(game.draft);
    if(over()&&data.current[0]==='d') data.first[data.current]??=won()?game.guesses.length:0;
    countReduction();
    if(won()) data.best[data.current]=Math.min(data.best[data.current]||Infinity,game.guesses.length);
    stack=[];game.slot=0;game.draft=blank(spec.n);status=null;highlighted=[];update();
    animate($('rows').children[rows().length-1],'arrive');
    animate($('bird'),'hop');
  }
  function title() {
    if(puzzle())return t(+data.current.slice(1)<5?'lesson':'case')+' '+(+data.current.slice(1)+1);
    if(data.current[0]==='d')return t('daily')+' '+data.current.slice(6);
    return t(data.current===classic?'classic':'free')+' · '+spec.n;
  }
  function message(list) {
    const last=list.at(-1);
    if(over())return t(won()?'win':'lost',{n:game.guesses.length});
    if(status)return t(status,{n:spec.n});
    if(!game.draft.includes('0')) return t('ready');
    if(game.guesses.length) {
      if(last.exact+last.near===0)return t('zero');
      if(last.near===spec.n)return t('rotate');
      return t('last',{a:last.exact,b:last.near})+' · '+t('copy');
    }
    if(puzzle()) {
      const i=+data.current.slice(1);
      return t(i<5?'teach'+i:i>=15?'partial':'solve');
    }
    return t('begin',{n:spec.n});
  }
  function update(setting) {
    store(setting);
    const list=rows(), done=over();
    document.body.classList.toggle('numbers',data.numbers);
    document.body.classList.toggle('done',done);
    document.body.classList.toggle('win',won());
    $('mode').textContent=title();
    $('rule').textContent=t(spec.repeat?'repeat':'unique');
    $('round').textContent=Math.min(game.guesses.length+Number(!done),spec.limit)+' / '+spec.limit;
    const count=puzzle()?spec.rows.length+2:spec.limit;
    $('rows').style.setProperty('--count',count);
    $('rows').replaceChildren();
    for(let i=0;i<count;i++) {
      const r=list[i],active=!done&&list.length===i;
      const b=r&&!done?button('',()=>copy(r.guess),'row previous'):el('div','row');
      if(r&&!done)b.title=t('copy');
      if(active)b.classList.add('current');
      if(highlighted.includes(i))b.classList.add('conflict');
      if(spec.rows.length && i===spec.rows.length)b.classList.add('boundary');
      b.append(el('span','num',i<spec.rows.length?String.fromCharCode(65+i):String(i-spec.rows.length+1).padStart(2,'0')),
        strip(r?r.guess:active?game.draft:blank(spec.n)),feedback(r));
      if(active) {
        const slots=b.querySelector('.strip').children;
        slots[game.slot].classList.add('aim');
        b.onclick=e=>{
          const closest=Array.from(slots).map((s,index)=>{
            const rect=s.getBoundingClientRect();
            return {index,dist:Math.abs(e.clientX-rect.x-rect.width/2)};
          }).sort((a,b)=>a.dist-b.dist)[0];
          game.slot=closest.index;update();
        };
      }
      $('rows').append(b);
    }
    const focused=document.activeElement?.dataset.slot;
    $('draft').replaceChildren();
    const draft=done?game.answer:game.draft;
    for(let i=0;i<spec.n;i++) {
      const b=done?el('div','slot'):button('',()=>{game.slot=i;update();},'slot');
      b.dataset.slot=i;
      b.setAttribute('aria-label',t('place',{n:i+1})+' · '+t(names[draft[i]]));
      b.append(token(draft[i]));
      if(!done) {
        b.classList.toggle('selected',game.slot===i);
        b.setAttribute('aria-pressed',game.slot===i);
        if(game.marks[i]) b.append(el('i','pencil','✎'));
      }
      $('draft').append(b);
    }
    if(focused!=null&&!done) $('draft').children[focused].focus({preventScroll:true});
    for(const b of $('palette').children) {
      const d=b.dataset.d;
      b.title=t(names[d])+' ('+d+')';
      b.setAttribute('aria-label',b.title);
      b.querySelector('img').alt=t(names[d]);
      b.classList.toggle('cross',!!(game.marks[game.slot] & (1<<(d-1))));
      b.classList.toggle('used',!spec.repeat&&game.draft.includes(d));
    }
    $('status').textContent=message(list);
    if(reduction) $('status').append(el('span','progress',t('remain')+'  '+reduction));
    $('undo').disabled=!stack.length && game.draft===blank(spec.n);
    $('notes').textContent=t(done?'review':'notes');
    $('summary').textContent=t('secret')+'  ·  '+(data.current[0]==='d'
      ? t('first')+' '+(data.first[data.current]||'×')+' / 8'
      : data.best[data.current]?t('best',{n:data.best[data.current]}):title());
    $('submit').textContent=t(!done?'submit':puzzle()&&won()&&+data.current.slice(1)<E.count-1?'next':spec.answer?'retry':'again');
  }
  function close() { panelName=null; if(dialog.open)dialog.close(); }
  function open(name) {
    if(name==='review')step=0;
    if(name==='notes'){advice=null;showClues=false;}
    panelName=name;draw();dialog.showModal();panel.scrollTop=0;
  }
  function draw() {
    const focus=Array.from(panel.querySelectorAll('button')).indexOf(document.activeElement);
    const top=panel.scrollTop;
    panel.replaceChildren();$('heading').textContent=t(panelName);
    ({modes,notes,rules:help,review,pause,confirm,compare})[panelName]();
    if(focus>=0) {
      const target=panel.querySelectorAll('button')[focus];
      (panelName==='review'&&target?.disabled ? panel.querySelector('button:enabled') : target)?.focus({preventScroll:true});
    }
    panel.scrollTop=top;
  }
  function choice(label,selected,fn) {
    const b=button(label,fn,selected?'chosen':'');b.setAttribute('aria-pressed',selected);return b;
  }
  function line(...items) {
    const row=el('div','line');row.append(...items);panel.append(row);return row;
  }
  function caption(text) {panel.append(el('h3','',text));}
  function explain(text) {panel.append(el('p','',text));}
  function modes() {
    const best=id=>data.best[id]?'  ✓ '+data.best[id]:'';
    const id='f'+length+Number(repeats);
    caption(t('free')+' · '+t('classic')+' 4 / 8');
    line(...[3,4,5].map(n=>choice(String(n),length===n,()=>{length=n;draw();})));
    line(...[true,false].map(r=>choice(t(r?'repeat':'unique'),r===repeats,()=>{repeats=r;draw();})));
    const saved=data.games[id];
    if(saved || best(id))explain([saved?t('history')+' '+saved.guesses.length+'/8':'',best(id)?t('best',{n:data.best[id]}):''].filter(Boolean).join(' · '));
    line(...(saved?[button(t('resume'),()=>start(id))]:[]),button(t('again'),()=>{
      if(saved && (saved.guesses.length||saved.draft!==blank(length)||saved.marks.some(Boolean)) && !saved.guesses.includes(saved.answer)&&saved.guesses.length<8) open('confirm');
      else start(id,true);
    },'primary'));
    const d=daily();
    const result=data.first[d];
    line(button(t('daily')+'  ·  '+d.slice(1)+(result==null?'':'  ·  '+t('first')+' '+(result||'×')+'/8'),()=>start(daily()),'date'));
    caption(t('case')+'  '+Object.keys(data.best).filter(k=>k[0]==='p').length+' / '+E.count);
    ['lesson','unique','repeat','partialTitle'].forEach((key,i)=>{
      panel.append(el('span','chapter',t(key)));
      line(...[0,1,2,3,4].map(j=>{
        const num=i*5+j, pid='p'+num;
        const b=button(String(num+1)+(data.best[pid]?' ✓':''),()=>start(pid),data.current===pid?'chosen':data.best[pid]?'solved':'');
        b.dataset.level=num+1;return b;
      }));
    });
    if(noSave)explain(t('storage'));
  }
  function confirm() {
    explain(t('replace'));
    line(button(t('resume'),close),button(t('again'),()=>start('f'+length+Number(repeats),true),'primary'));
  }
  function pause() {
    explain(title()+' · '+$('round').textContent);
    if(noSave)explain(t('storage'));
    line(button(t('resume'),close,'primary'));
  }
  function help() {
    line(button(t('lesson')+' 1 →',()=>start('p0'),'primary'),choice(t('numbers'),data.numbers,()=>{data.numbers=!data.numbers;update('numbers');draw();}));
    explain(t('how'));
    const example=el('div','example');
    example.append(strip('112'),el('span','','←'),strip('121'),feedback({exact:1,near:2}));panel.append(example);
    explain(t('example'));
    explain(t('partial'));
    explain(t('noteHelp'));explain(t('keys'));
    if(noSave)explain(t('storage'));
  }
  function label(i) {return i<spec.rows.length?String.fromCharCode(65+i):String(i-spec.rows.length+1);}
  function notes() {
    const list=rows();
    explain(t('noteHelp'));
    if(list.length) {
      const toggle=choice(t('history')+(showClues?'  −':'  +'),showClues,()=>{showClues=!showClues;draw();});
      toggle.classList.add('toggle');
      toggle.setAttribute('aria-expanded',showClues);
      panel.append(toggle);
      if(showClues || advice) {
        const record=el('div','record');
        list.forEach((r,index)=>{
          if(!showClues&&!advice.ids.includes(index))return;
          const row=el('div',advice?.ids.includes(index)?'source':'');
          row.append(el('b','',label(index)),strip(r.guess),feedback(r));
          record.append(row);
        });
        panel.append(record);
      }
    }
    const grid=el('div','matrix');
    for(let i=0;i<spec.n;i++) {
      grid.append(el('strong','',i+1));
      for(const d of digits) {
        const bit=1<<(d-1);
        const b=button('',()=>{
          game.marks[i]^=bit;
          advice=null; update();draw();
        },game.marks[i]&bit?'cross':'');
        b.setAttribute('aria-label',t('place',{n:i+1})+' · '+t(names[d]));
        b.setAttribute('aria-pressed',!!(game.marks[i]&bit));
        b.append(token(d));
        grid.append(b);
      }
    }
    panel.append(grid);
    const bank=pool().filter(c=>[...c].every((d,i)=>!(game.marks[i]&(1<<(d-1)))));
    const viable=E.narrow(pool(),list);
    const compatible=viable.some(c=>[...c].every((d,i)=>!(game.marks[i]&(1<<(d-1)))));
    explain(compatible?t('count',{n:bank.length}):t('impossible'));
    if(advice) {
      const {i,d,ids}=advice;
      panel.append(el('p','tip',t('proof',{n:i+1,d,rows:ids.map(label).join(', ')})));
    }
    line(button(t('clear'),()=>{game.marks.fill(0);advice=null;update();draw();}),
      button(t('fill'),()=>{
        if(!compatible)return;
        const fixed=[...bank[0]].map((d,i)=>bank.every(s=>s[i]===d)?d:'0');
        const filled=[...game.draft].map((d,i)=>{
          if(fixed[i]!=='0')return fixed[i];
          return spec.repeat||!fixed.includes(d)?d:'0';
        }).join('');
        remember();game.draft=filled;game.slot=Math.max(0,filled.indexOf('0'));
        status=null;highlighted=[];close();update();
      },'primary')).lastChild.disabled=!compatible||!bank.some(Boolean)||![...bank[0]].some((d,i)=>bank.every(s=>s[i]===d));
    const hint=button(t('hint'),()=>{
      const candidates=[];
      for(let j=0;j<spec.n;j++) {
        const i=(game.slot+j)%spec.n;
        for(const d of digits) {
          if(game.marks[i]&(1<<(d-1)) || viable.some(s=>s[i]===d)) continue;
          const ids=E.proof(pool(),list,i,d);
          if(ids)candidates.push({i,d,ids});
        }
        if(candidates.length)break;
      }
      advice=candidates.sort((a,b)=>a.ids.length-b.ids.length)[0];
      if(advice) {
        const {i,d}=advice;game.marks[i]|=1<<(d-1);update();draw();
      } else {hint.textContent=t('noMore');hint.disabled=true;}
    });
    hint.disabled=!list.length||!compatible;
    const check=button(t('check'),()=>{
      highlighted=list.map((r,i)=>E.fits(game.draft,r)?-1:i).filter(i=>i>=0);
      status=highlighted.length?'conflict':'fits';close();update();
    });
    check.disabled=!list.length||game.draft.includes('0');
    line(hint,check);
    if(!puzzle() && viable.length>1){
      const tryBoth=button(t('compare')+' · A/B',()=>{probe=game.draft;open('compare');});
      tryBoth.id='compare-probes';
      tryBoth.disabled=game.draft.includes('0');
      if(tryBoth.disabled)tryBoth.textContent+=' · '+t('incomplete',{n:spec.n});
      line(tryBoth);
    }
  }
  function compare() {
    const bank=E.narrow(pool(),rows());
    const a=E.branches(bank,game.draft), b=E.branches(bank,probe);
    explain(t('probeTip'));
    const summary=values=>t('risk',{max:values.worst,mean:values.mean.toFixed(1)});
    line(el('strong','','A'),strip(game.draft)).classList.add('compare');
    panel.append(el('p','risk',summary(a)));
    const options=el('div','strip alternate');
    [...probe].forEach((d,i)=>{
      const slot=button('',()=>{
        let j=+d;
        do {j=j%6+1;}while(!spec.repeat&&probe.includes(String(j)));
        probe=probe.slice(0,i)+j+probe.slice(i+1);
        draw();
      });
      slot.setAttribute('aria-label',t('place',{n:i+1})+' · '+t(names[d]));
      slot.append(token(d)); options.append(slot);
    });
    line(el('strong','','B'),options);
    panel.append(el('p','risk',summary(b)));
    const use=button(t('useB'),()=>{copy(probe);close();},'primary');
    use.disabled=probe===game.draft;
    line(button(t('notes'),()=>open('notes')),use);
    caption(t('remain')+' · '+bank.length);
    const table=el('table','branches');
    const head=table.insertRow();
    for(const title of ['●  ◇','A','B'])head.append(el('th','',title));
    const keys=new Set([...a.outcomes.keys(),...b.outcomes.keys()]);
    for(const key of [...keys].sort((x,y)=>y-x)){
      const row=table.insertRow();
      row.insertCell().append(feedback({exact:Math.floor(key/10),near:key%10}));
      for(const values of [a,b]){
        const n=values.outcomes.get(key);
        const v=row.insertCell();v.textContent=n||'—';
        if(n)v.style.setProperty('--width',(100*n/bank.length)+'%');
      }
    }
    panel.append(table);
  }
  function review() {
    const list=rows(),r=list[step];
    const before=E.narrow(pool(),list.slice(0,step));
    const after=E.narrow(before,[r]);
    const example=before.find(c=>!E.fits(c,r));
    caption(t('history')+' · '+label(step));
    const line1=line(strip(r.guess),feedback(r));line1.classList.add('compare');
    caption(t('remain')+'  '+before.length+' → '+after.length);
    const bar=el('div','meter');bar.append(el('span'));bar.firstChild.style.width=100*after.length/before.length+'%';panel.append(bar);
    if(example) {
      explain(t('discard'));
      const other=E.clue(example,r.guess,r.total!=null?'total':r.near==null?'spot':'both');
      line(strip(example),feedback(other)).classList.add('compare');
    } else explain(t('noGain'));
    caption(t('secret'));panel.append(strip(game.answer));
    const prev=button('←',()=>{step--;draw();}),next=button('→',()=>{step++;draw();},'primary');
    prev.disabled=step===0;next.disabled=step===list.length-1;
    prev.setAttribute('aria-label',t('history')+' · ← '+(prev.disabled?'':label(step-1)));
    next.setAttribute('aria-label',t('history')+' · → '+(next.disabled?'':label(step+1)));
    line(prev,el('strong','',step+1+' / '+list.length),next);
  }
  $('pause').onclick=()=>open('pause');
  $('help').onclick=()=>open('rules');
  $('modes').onclick=()=>{length=spec.n;repeats=spec.repeat;open('modes');};
  $('submit').onclick=submit;
  $('undo').onclick=undo;
  $('notes').onclick=()=>open(over()?'review':'notes');
  $('close').onclick=close;
  dialog.oncancel=()=>{panelName=null;};
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && !dialog.open && !over())open('pause');
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||dialog.open)return;
    if(over()) {
      if(e.repeat&&e.key==='Enter'&&e.target===$('submit'))e.preventDefault();
      return;
    }
    const k=e.key;
    if(/^[1-6]$/.test(k)) {if(!e.repeat)stamp(k);}
    else if(k==='ArrowLeft'||k==='ArrowRight') {
      game.slot=(game.slot+(k==='ArrowLeft'?-1:1)+spec.n)%spec.n;update();
    } else if(k==='Backspace') {
      remember();
      if(game.draft[game.slot]==='0'&&game.slot>0)game.slot--;
      const a=[...game.draft];a[game.slot]='0';game.draft=a.join('');
      status=null;highlighted=[];update();
    } else if(k==='Enter'&&!e.target.closest('a,button:not(.slot,.stamp)')) {
      if(!e.repeat)submit();
    } else if(k==='Escape') {e.preventDefault();if(!e.repeat)open('pause');return;}
    else return;
    e.preventDefault();
    if(!over())$('draft').children[game.slot].focus({preventScroll:true});
  });
  window.BooplandDay?.onChange(()=>{if(dialog.open&&panelName==='modes')draw();});
  window.addEventListener('boopland:languagechange',()=>{update();if(dialog.open)draw();});
  start(window.BooplandFeed ? 'p' + window.BooplandFeed.pick(E.count) : data.current);
})();
