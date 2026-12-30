(() => {
  'use strict';
  const E=window.BridgeDuel, M=window.DuelMatch, A=window.DuelArt;
  if(!E||!M||!A||!window.BooplandI18n) return; // The shared loader offers retry.
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('bridgeDuel.'+key,values);
  const icon=(name,css='ico')=>'<svg class="'+css+'" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  function node(tag,css,value) {
    const el=document.createElement(tag);
    if(css) el.className=css;
    if(value!==undefined) el.textContent=value;
    return el;
  }
  function button(css,value,fn) {
    const b=node('button',css,value);
    b.onclick=fn;
    return b;
  }
  const dialog=$('sheet'), body=$('sheet-body');
  const storage='boopland:three-move-duel:v1';
  let stats=M.stats(), state, phase, queue, shown, beats=[], which=0, replace=-1, paused=false;
  let page=0, drafts=E.twins.map(() => "");
  let timer, saving=true, sheet, study, pending;
  const goal=l=>t('target',{n:l.target})+(l.special==='dash'?' · '+t('bonus'):'');
  const record=()=>t('streak')+' '+stats.streak+'  ·  '+t('best')+' '+stats.best;
  const playing=()=>phase==='play'||phase==='preview';

  function save() {
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storage,JSON.stringify({stats,match:state.match,page,drafts})); saving=true; }
    catch { saving=false; }
  }
  function load() {
    try {
      const raw=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storage));
      if(raw) {
        if (Number.isInteger(raw.page)&&E.twins[raw.page]) page=raw.page;
        drafts=drafts.map((_,i)=>{
          const s=raw.drafts?.[i];
          return typeof s==='string'&&/^[1-4]{0,3}$/.test(s)?s:'';
        });
        stats=M.stats(raw.stats);
        return M.restore(raw.match);
      }
    } catch { /* Corrupt data or blocked storage. */ }
    return M.restore(M.start());
  }
  function install(next) {
    clearTimeout(timer);
    state=next;
    phase=next.phase;
    shown=next.board;
    beats=phase==='plan'?[]:next.history.at(-1).log;
    queue=phase==='plan'?E.decode(next.match.draft):next.history.at(-1).queue.slice();
    which=beats.length;
    replace=-1;
    paused=false;
    const key=next.style+E.size(shown);
    if($('world').dataset.scene!==key) {
      $('world').dataset.scene=key;
      $('world').innerHTML=A.scene(E.size(shown),next.style);
    }
    save();
    render();
    sizeScene();
  }
  function choose(mode,index=0) {
    pending={mode,index};
    if(state.match.mode!=='practice'&&!state.outcome&&state.history.length) {
      sheet='warning'; fillSheet();
      body.scrollTop=0; $('close').focus({preventScroll:true});
    } else launch();
  }
  function nextSeries() {
    stats.series=stats.series%1000000+1;
    return stats.series;
  }
  function launch() {
    if(sheet==='warning') stats=M.award(stats,state.match,'loss');
    const {mode,index}=pending;
    dialog.close();
    install(M.restore(M.start(mode,index,mode==='cup'?nextSeries():0)));
  }
  function again() {
    const {mode,index,seed,clean}=state.match;
    if(mode==='cup') {
      if(state.outcome==='win') {
        if(index===3) return install(M.restore(M.start(mode,0,nextSeries())));
        return install(M.restore(M.start(mode,index+1,seed,clean)));
      }
      return install(M.restore(M.start(mode,index,seed,false)));
    }
    const advance=mode==='practice' && state.outcome==='solved' && index<M.lessons.length-1;
    install(M.restore(M.start(mode,index+Number(advance))));
  }
  function edit(move) {
    if(phase!=='plan'||dialog.open) return;
    if(!move) queue.pop();
    else if(replace>=0) queue[replace]=move;
    else if(queue.length<3) queue.push(move);
    replace=-1;
    state.match.draft=E.encode(queue);
    save(); render();
    if(move&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const actor=$('hero-actor').querySelector('.pose');
      actor.animate([{transform:'none'},{transform:'translateY(-5px) rotate(2deg)'},{transform:'none'}],{duration:230});
    }
  }
  function primary() {
    if(dialog.open) return;
    if(playing()) { paused=!paused; render(); return schedule(); }
    if(phase==='end') return again();
    if(phase==='review') return install(M.restore({...state.match,review:false}));
    if(queue.length!==3) return;
    // Persist a whole committed turn atomically. Reloading while it plays opens its review.
    const {match,history,board,locked,lesson}=state;
    beats=E.play(board,queue,locked);
    const final=beats.at(-1).board;
    const outcome=lesson?(M.passed(lesson,beats)?'solved':'retry'):E.verdict(final,beats.length);
    const next={...match,rounds:[...match.rounds,E.encode(queue)],review:true,draft:''};
    state={...state,match:next,outcome,board:final,phase:outcome?'end':'review',
      history:[...history,{board,queue:queue.slice(),locked,log:beats}]};
    if(outcome) stats=M.award(stats,next,outcome);
    save();
    which=0; phase='play'; paused=false; replace=-1; tick();
  }
  function preview() {
    if(dialog.open) return;
    if(phase==='preview') return install(state);
    if(phase!=='plan'||!queue.length) return;
    let b=state.board;
    beats=queue.map(move=>{
      const beat=E.resolveBeat(b,move,'guard');
      b={...beat.board,rivalHP:b.rivalHP,initiative:null};
      return {...beat,board:b};
    });
    which=0; phase='preview'; paused=false; tick();
  }
  function schedule() {
    clearTimeout(timer);
    if(playing()&&!document.hidden&&!dialog.open&&!paused)
      timer=setTimeout(tick,phase==='preview'?750:950);
  }
  function tick() {
    if(dialog.open||document.hidden||paused) return;
    if(which===beats.length) return install(state);
    const beat=beats[which++], prev=shown;
    shown=beat.board;
    render();
    for(const side of ['player','rival']) {
      if(side==='rival'&&phase==='preview') break;
      const actor=$(side==='player'?'hero-actor':'rival-actor');
      const pose=actor.querySelector('.pose'), impact=actor.querySelector('.impact');
      pose.setAttribute('class','pose');
      impact.classList.remove('lit');
      pose.getBoundingClientRect();
      pose.classList.add('act-'+beat[side+'Move']);
      if(shown[side+'HP']<prev[side+'HP']) impact.classList.add('lit');
    }
    schedule();
  }
  function sizeScene() {
    const {width,height}=$('picture').getBoundingClientRect();
    if(!width||!height) return;
    const ratio=width/Math.max(1,height-28);
    const w=Math.max(E.size(shown)*144+55,ratio*298), h=w/ratio;
    $('world').setAttribute('viewBox',[(1000-w)/2,168-h*.47,w,h].join(' '));
  }
  function buffs(board,side) {
    return [board.initiative===side?'initiative':'',board[side+'Star']?'reach':'',
      board[side+'Dash']?'leap':''].filter(Boolean).map(k=>t(k)).join(' · ');
  }
  function actorScale(cell,n) {
    if(shown.rival-shown.player<2 || cell===0 || cell===n-1) return 1;
    const ratio=$('picture').clientWidth/Math.max(1,$('world').clientHeight);
    return Math.max(1,Math.min(1.42,n*144/ratio/300));
  }
  function drawCue() {
    const row=$('cue');
    row.replaceChildren();
    for(const own of [true,false]) {
      const strip=node('div',own?'own-result':'foe-result');
      const moves=own?queue:state.locked;
      for(let i=0;i<3;i++) {
        const show=own||state.lesson||i===0||(phase!=='preview'&&i<which);
        const tile=node('span',i===which-1?'now':'');
        if(show&&moves[i]) tile.innerHTML=icon(moves[i]);
        else tile.textContent=own?'·':'?';
        strip.append(tile);
      }
      row.append(strip);
    }
  }
  function drawBoard() {
    drawCue();
    const {style,match:m,lesson}=state, n=E.size(shown);
    for(const side of ['player','rival']) {
      const cell=shown[side], hp=shown[side+'HP'];
      const actor=$(side==='player'?'hero-actor':'rival-actor');
      actor.style.transform='translate('+A.x(cell,n)+'px,'+(A.y(cell,n)-14)+'px) scale('+actorScale(cell,n)+')';
      actor.classList.toggle('is-down',hp===0);
      actor.classList.toggle('winner',phase==='end' && (side==='player'?['win','solved'].includes(state.outcome):state.outcome==='loss'));
      const bar=$(side+'-hp');
      bar.setAttribute('aria-label',t('hp',{name:t(side==='player'?'hero':style),hp}));
      Array.from(bar.children).forEach((el,i)=>el.classList.toggle('empty',i>=hp));
      const buff=$(side+'-initiative');
      buff.textContent=buffs(shown,side);
      buff.hidden=phase==='end'||!buff.textContent;
    }
    $('world').querySelectorAll('.cell-mark').forEach((mark,i)=>{
      mark.classList.toggle('player',i===shown.player);
      mark.classList.toggle('rival',i===shown.rival);
      mark.classList.toggle('gold',E.stars(shown).includes(i));
    });
    $('world').setAttribute('aria-label',t('boardLabel',{name:t('hero'),p:shown.player+1,foe:t(style),e:shown.rival+1,n}));
    $('rival-name').textContent=t(style);
    $('title').textContent=m.mode==='classic'?t('arena'):t(m.mode)+' '+(m.index+1)+'/'+(lesson?M.lessons.length:4);
    $('round').textContent=lesson?goal(lesson):t('round',{n:shown.round,max:6});
    $('ribbon').textContent=phase==='end'?t(isChamp()?'champion':state.outcome):
      n===7?t('charge'):phase==='plan'&&shown.round===1?t('how'):record();
    $('ribbon').classList.toggle('result',phase==='end');
  }
  const isChamp=()=>state.match.mode==='cup'&&state.match.index===3&&state.outcome==='win';
  const movesText=moves=>moves.map(m=>t(m)).join(' · ');
  function drawTell() {
    let title,copy,symbol;
    const {locked,lesson,outcome,match}=state;
    if(phase==='plan') {
      symbol=locked[0];
      title=lesson?t('rival')+' · '+movesText(locked):t('opener')+' · '+t(symbol);
      if(replace!==-1) copy=t('swap',{n:replace+1});
      else if(queue.length) {
        const first=E.resolveBeat(shown,queue[0],locked[0]);
        copy='① '+t(first.playerResult)+' / '+t(first.rivalResult);
      } else copy=lesson?t('goal'):t(state.style+'Bio');
    } else if(phase==='preview') {
      symbol='eye'; title=t('rehearsing'); copy=t('rehearsalHint',{n:which});
    } else if(phase==='play') {
      const b=beats[which-1];
      symbol=b.playerMove; title=t('beat',{n:which});
      copy=t('you')+' · '+t(b.playerResult)+' / '+t('rival')+' · '+t(b.rivalResult);
    } else if(phase==='end') {
      symbol='seal';
      title=lesson?goal(lesson):t(!shown.playerHP||!shown.rivalHP?'ko':'limit')+' '+shown.playerHP+' : '+shown.rivalHP;
      copy=lesson?movesText(locked):record();
      if(isChamp()) copy=t('cups')+' '+stats.cups+' · '+t('perfect')+' '+stats.perfect;
    } else {
      title=t('review'); copy=t(shown.initiative==='player'?'winTip':'reviewHint'); symbol='book';
    }
    $('tell-icon').setAttribute('href','#i-'+symbol);
    $('tell-label').textContent=title;
    $('tell-text').textContent=copy;
  }
  function drawSlots() {
    $('slots').replaceChildren(...[0,1,2].map(i=>{
      const m=queue[i];
      const active=playing()?i===which-1:replace===i;
      const el=button('slot'+(m?' filled':'')+(active?' active':''),undefined,event=>{
        replace=replace===i?-1:i; render();
        // Rendering replaces the three slot buttons. Keep keyboard users
        // on the corresponding move rather than dropping focus on the body.
        if(!event.detail) {
          const target=replace===i?$('moves').children[E.MOVES.indexOf(m)]:$('slots').children[i];
          target?.focus({preventScroll:true});
        }
      });
      el.disabled=phase!=='plan'||!m;
      el.setAttribute('aria-label',t(m?'slotQueued':'slotEmpty',{n:i+1,move:m?t(m):''}));
      el.setAttribute('aria-pressed',String(replace===i));
      el.append(node('small',null,['I','II','III'][i]));
      if(m) {
        el.insertAdjacentHTML('beforeend',icon(m,'slot-icon'));
        el.append(node('span','slot-label',t(m)));
      } else el.append(node('span','empty-mark','·'));
      return el;
    }));
  }
  function drawRecord() {
    $('records').replaceChildren(...[0,1,2].map(i=>{
      const beat=beats[i], row=node('div','record'+(i===which-1?' active':''));
      row.append(node('b',null,i+1));
      for(const side of ['player','rival']) {
        const value=i<which?t(beat[side+'Move'])+' · '+t(beat[side+'Result']):t(phase==='play'?'pending':'skipped');
        row.append(node('span',side==='player'?'own-result':'foe-result',value));
      }
      return row;
    }));
  }
  function endLabel() {
    if(state.lesson) return state.outcome==='retry'?'retry':state.match.index===M.lessons.length-1?'rematch':'nextTask';
    if(state.match.mode==='cup'&&!isChamp()) return state.outcome==='win'?'nextStage':'retry';
    return 'rematch';
  }
  function render() {
    const plan=phase==='plan', edit=plan||phase==='preview';
    document.body.dataset.phase=phase;
    document.body.classList.toggle('paused',paused||dialog.open);
    drawBoard(); drawTell(); drawSlots();
    $('moves').hidden=!edit; $('records').hidden=edit;
    $('actions-title').textContent=t(edit?'techniques':'beatLog');
    $('action-hint').textContent=t(edit?queue.length?'replace':'addHint':'outcomeColumns');
    $('moves').querySelectorAll('button').forEach(btn=>{
      btn.disabled=!plan||queue.length===3&&replace===-1;
      btn.querySelector('.move-label').textContent=t(btn.dataset.move);
    });
    if(!edit) drawRecord();
    $('preview').hidden=!edit;
    $('preview').disabled=!queue.length;
    $('preview-label').textContent=t(phase==='preview'?'stopPreview':'preview');
    $('undo').hidden=!plan;
    $('undo').disabled=!queue.length;
    $('study').disabled=phase==='preview';
    $('study-label').textContent=t(plan?state.lesson?'hint':'study':phase==='play'?'fast':'replay');
    $('primary').disabled=plan&&queue.length!==3;
    $('primary-label').textContent=t(phase==='review'?'next':phase==='end'?endLabel():
      playing()?paused?'resume':'pause':'confirm')+(plan&&queue.length<3?' · '+queue.length+'/3':'');
    $('rivals').disabled=playing();
  }

  function showStudy(round) {
    const replay=round<state.history.length;
    const base=replay?state.history[round]:state;
    const draft=replay?base.queue.slice():queue.slice();
    const rival=replay?base.locked.slice():[base.locked[0],'guard','guard'];
    study={round,replay,base,draft,rival};
  }
  function miniBoard(b) {
    const row=node('div','mini-board');
    for(let i=0;i<E.size(b);i++) {
      const who=i===b.player?'own':i===b.rival?'foe':'';
      const tile=node('b',who,who?String(i+1):E.stars(b).includes(i)?'★':'·');
      row.append(tile);
    }
    const score=node('strong',null,b.playerHP+' : '+b.rivalHP);
    row.append(score);
    return row;
  }
  function studySheet() {
    const {round,replay,base,draft,rival}=study;
    $('sheet-title').textContent=t(replay?'replay':'study');
    if(state.history.length) {
      const strip=node('div','tabs');
      const count=state.history.length+Number(phase==='plan');
      for(let i=0;i<count;i++) {
        const b=button(i===round?'chosen':'',i===state.history.length?t('study'):i+1,()=>{
          showStudy(i); fillSheet();
          body.querySelector('.tabs .chosen').focus({preventScroll:true});
        });
        strip.append(b);
      }
      body.append(strip);
    }
    if(!replay&&!draft.length) {
      body.append(node('p',null,t('empty')),node('p',null,t('start')));
      return;
    }
    body.append(node('p',null,t(replay?'edit':'guess')));
    if(!replay&&draft.length===3) {
      const all=E.variants(base.board,draft,rival[0]);
      const bar=node('div','range');
      bar.append(node('span',null,t('variants')));
      for(const [key,item] of [['low',all[0]],['high',all.at(-1)]]) {
        const label=t(key)+' '+(item.margin>0?'+':'')+item.margin;
        const b=button('extreme',label,()=>{
          study.rival=item.moves.slice();
          fillSheet();
          body.querySelector('[data-variant="'+key+'"]').focus({preventScroll:true});
        });
        b.dataset.variant=key;bar.append(b);
      }
      body.append(bar);
    }
    const head=node('div','study-head');
    head.append(node('b','own-result',t('you')),node('b','foe-result',t('rival')));
    body.append(head,miniBoard(base.board));
    const log=E.play(base.board,draft,rival);
    for(let i=0;i<draft.length;i++) {
      const beat=log[i], row=node('div','study-row');
      for(const side of ['player','rival']) {
        const hero=side==='player', moves=hero?draft:rival, change=hero?replay:!replay&&i!==0;
        const box=node('div',hero?'own-result':'foe-result');
        const label=t('slotQueued',{n:i+1,move:t(moves[i])});
        if(change) {
          const select=node('select','choice');
          select.setAttribute('aria-label',label);
          E.MOVES.forEach(move=>select.add(new Option(t(move),move,false,move===moves[i])));
          select.onchange=()=>{
            const pos=[...body.querySelectorAll('select')].indexOf(select);
            moves[i]=select.value;
            fillSheet();
            body.querySelectorAll('select')[pos].focus({preventScroll:true});
          };
          box.append(select);
        } else box.append(node('b',null,t(moves[i])));
        box.append(node('span',null,t(beat?beat[side+'Result']:'skipped')));
        row.append(box);
      }
      if(beat) {
        row.append(miniBoard(beat.board));
        for (const side of ['player','rival']) {
          const text=buffs(beat.board,side);
          if(text) row.append(node('small',side==='player'?'own-result':'foe-result',t(side==='player'?'you':'rival')+' · '+text));
        }
      }
      body.append(row);
    }
    if(replay) {
      const end=log.at(-1).board;
      const label=node('p','compare',t('actual')+' · '+movesText(base.queue)+'  ('+
        base.log.at(-1).board.playerHP+' : '+base.log.at(-1).board.rivalHP+')');
      if(state.lesson) label.textContent+=' · '+t(M.passed(state.lesson,log)?'solved':'retry');
      else if(E.verdict(end,log.length)) label.textContent+=' · '+t(E.verdict(end,log.length));
      body.append(label);
    }
    body.append(button('reset',t('reset'),()=>{
      showStudy(round);fillSheet();
      body.querySelector('.reset').focus({preventScroll:true});
    }));
  }
  function twinInput(k) {
    const code=drafts[page];
    if (k==='Backspace') drafts[page]=code.slice(0,-1);
    else if (k==='ArrowLeft'||k==='ArrowRight') page=(page+(k==='ArrowLeft'?-1:1)+drafts.length)%drafts.length;
    else if (code.length<3) drafts[page]+=k;
    save(); fillSheet();
    body.querySelector('[data-beat="'+k+'"]:not(:disabled)')?.focus({preventScroll:true});
  }
  function twinSheet() {
    const draft=E.decode(drafts[page]);
    const trial=E.challenge(page,draft);
    $('sheet-title').textContent=t('twins')+' · '+(page+1)+' / '+drafts.length;
    body.append(node('p',null,t('both')));
    for(const [i,b] of trial.branches.entries()){
      const head=node('div','duet');
      head.append(node('b','foe-result',(i?'B':'A')+' · '+movesText(b.moves)));
      if(b.beat) head.append(node('span','own-result',t(b.beat.playerResult)+(draft.length===3?b.pass?' ✓':' ×':'')));
      body.append(head,miniBoard(b.board));
    }
    const plan=node('p','own-result',t('you')+' · '+(movesText(draft)||'· · ·'));
    plan.setAttribute('role','status');
    if(draft.length===3) plan.append(' · '+t(trial.solved?'solved':'wrong'));
    body.append(plan);
    const add=(row,k,copy,off=false)=>{
      const b=button('',copy,()=>twinInput(k));
      b.disabled=off; b.dataset.beat=k; row.append(b); return b;
    };
    const moves=node('div','tabs'),actions=node('div','tabs');
    E.MOVES.forEach((move,i)=>{
      const b=add(moves,String(i+1),t(move),draft.length===3);
      b.insertAdjacentHTML('afterbegin',icon(move));
    });
    add(actions,'ArrowLeft','‹');
    add(actions,'Backspace',t('undo'),!draft.length);
    add(actions,'ArrowRight',t('next')+' ›').classList.toggle('chosen',trial.solved);
    body.append(moves,actions);
  }
  function fillSheet() {
    body.replaceChildren();
    $('sheet-title').textContent=t(sheet==='warning'?'choose':sheet);
    const p=text=>body.append(node('p',null,text));
    const h=text=>body.append(node('h3',null,text));
    if(sheet==='twins') return twinSheet();
    if(sheet==='rules') {
      for(const [title,text] of [['sequence','start'],['beatLog','combat'],['cup','combo'],['win','format'],['opener','ai'],['1 · 2 · 3 · 4','keys']]) {
        h(title.includes('·')?title:t(title));p(t(text));
      }
    } else if(sheet==='warning') {
      p(t('warning'));
      body.append(button('commit',t('chooseHint'),launch));
    } else if(sheet==='choose') {
      p([record(),t('wins')+' '+stats.wins,t('lossCount')+' '+stats.losses,t('draws')+' '+stats.draws].join(' · '));
      const cup=button('sheet-choice cup',undefined,()=>choose('cup'));
      cup.innerHTML=A.avatar('fox');
      const details=node('span');
      details.append(node('strong',null,t('cup')+' × 4  ·  '+t('cups')+' '+stats.cups+'  ·  '+t('perfect')+' '+stats.perfect),
        node('span',null,t('charge')));
      cup.append(details); body.append(cup);
      const count=drafts.filter((s,i)=>s.length===3&&E.challenge(i,E.decode(s)).solved).length;
      body.append(button('sheet-choice twin',t('twins')+' · '+count+' / '+drafts.length,()=>{
        sheet='twins';fillSheet();body.scrollTop=0;
      }));
      h(t('practice')+'  '+stats.solved.toString(2).replaceAll('0','').length+'/'+M.lessons.length);
      const grid=node('div','lessons');
      M.lessons.forEach((lesson,i)=>{
        const solved=stats.solved&(1<<i);
        const b=button(solved?'done':'',(i+1)+(solved?' ✓':''),()=>choose('practice',i));
        b.dataset.lesson=i;
        b.setAttribute('aria-label',t('practice')+' '+(i+1)+' · '+goal(lesson)+(solved?' · '+t('solved'):''));
        grid.append(b);
      });
      body.append(grid);
      h(t('classic')+' · '+t('chooseHint'));
      E.RIVALS.forEach((name,i)=>{
        const b=button('sheet-choice',undefined,()=>choose('classic',i));
        b.dataset.rival=name; b.innerHTML=A.avatar(name);
        const el=node('span');
        el.append(node('strong',null,t(name)),node('span',null,t(name+'Bio')));
        b.append(el);body.append(b);
      });
      p(t(saving?'saved':'storage'));
    } else if(sheet==='hint') {
      p(goal(state.lesson));
      p(t('rival')+' · '+movesText(state.locked));
      const solution=M.solutions(state.match.index).find(s=>E.encode(s).startsWith(E.encode(queue)));
      h(!solution?t('wrong'):queue.length===3?t('solved'):t('hintText',{n:queue.length+1,move:t(solution[queue.length])}));
      p(t('combat'));
      if(E.size(shown)===7) p(t('combo'));
    } else studySheet();
  }
  function openSheet(kind) {
    clearTimeout(timer);
    sheet=kind;
    fillSheet(); dialog.showModal(); body.scrollTop=0; $('close').focus();
    document.body.classList.add('paused');
  }
  for(const id of ['player-hp','rival-hp']) for(let i=0;i<3;i++) $(id).append(node('i'));
  E.MOVES.forEach((move,i)=>{
    const btn=button('move-card',undefined,event=>{
      edit(move);
      if(!event.detail&&queue.length===3)$('primary').focus({preventScroll:true});
    });
    btn.dataset.move=move;
    btn.innerHTML='<kbd aria-hidden="true">'+(i+1)+'</kbd>'+icon(move,'move-icon');
    btn.append(node('span','move-label'));
    $('moves').append(btn);
  });
  $('primary').onclick=primary;
  $('preview').onclick=preview;
  $('undo').onclick=()=>edit();
  $('help').onclick=()=>openSheet('rules');
  $('rivals').onclick=()=>openSheet('choose');
  $('study').onclick=()=>{
    if(phase==='play') {
      // A skipped beat must not leave a guard or a point on the final pose.
      for(const pose of document.querySelectorAll('#world .pose')) pose.setAttribute('class','pose');
      for(const impact of document.querySelectorAll('#world .impact')) impact.classList.remove('lit');
      return install(state);
    }
    if(phase==='plan'&&state.lesson) return openSheet('hint');
    showStudy(state.history.length-Number(phase!=='plan'));
    openSheet('study');
  };
  $('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    sheet=null; document.body.classList.toggle('paused',paused); schedule();
  });
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom) dialog.close();
  });
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey) return;
    if (dialog.open) {
      if(sheet==='twins'&&/^(?:[1-4]|ArrowLeft|ArrowRight|Backspace)$/.test(event.key)){
        event.preventDefault(); if(!event.repeat)twinInput(event.key);
      }
      return;
    }
    if(event.repeat) {
      if((event.key==='Enter'||event.key===' ')&&event.target.closest?.('button'))event.preventDefault();
      return;
    }
    if(/^[1-4]$/.test(event.key)) {
      event.preventDefault(); edit(E.MOVES[Number(event.key)-1]);
      if(phase==='plan'&&queue.length===3) $('primary').focus({preventScroll:true});
    } else if(event.key==='Backspace') {
      event.preventDefault();edit();
    } else if(event.key.toLowerCase()==='p') {
      event.preventDefault();preview();
    } else if(event.key===' '&&playing()&&(!event.target.closest('button,a')||event.target===$('primary'))) {
      event.preventDefault();primary();
    } else if(event.key==='Enter'&&!event.target.closest('a,button')) {
      event.preventDefault();primary();
    }
  });
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',schedule);
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  window.addEventListener('boopland:languagechange',()=>{render();if(dialog.open)fillSheet();});
  $('picture').insertBefore(node('div','cue'),$('world')).id='cue';
  new ResizeObserver(()=>{ sizeScene(); drawBoard(); }).observe($('picture'));
  install(load());
})();
