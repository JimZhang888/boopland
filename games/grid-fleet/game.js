(() => {
  'use strict';
  // The shared loader displays retry if any required script failed to load.
  if (typeof GridFleet==='undefined' || typeof FleetArt==='undefined' || !window.BooplandI18n) return;
  const {boards,puzzles,remaining}=GridFleet;
  const $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t('gridFleet.'+key,values);
  const put=(id,str)=>$(id).textContent=str;
  const dialog=$('dialog'), storageKey='boopland-grid-fleet-v1';
  const classic=[{bow:17,r:0},{bow:21,r:1},{bow:50,r:0}];
  const labels='ABCDEFGHI';
  let state, board, n, match, timer, preview, notice, draft, modal, showHome, covered;
  let restartConfig = null;
  let filter=null, review=null, noteMode=false, focusCell=0, animate=null, unavailable=false;
  const coord=c=>labels[c%n]+(1+Math.floor(c/n));
  const puzzle=()=>state.mode===2, pair=()=>state.mode===1;
  let challenge;
  const opening=()=>puzzle()?challenge.known:[];
  const chart=(level,seed)=>seed?GridFleet.practice(level,seed):{
    fleet:puzzles[level][1].map(([bow,r])=>({bow,r})), known:puzzles[level][2]
  };
  const newSeed=()=>1+Math.floor(Math.random()*2147483646);
  const moves=()=>state.steps.length;
  const left=()=>state.limit-moves();
  const ended=()=>!!match && (match.winner!==null || (puzzle() && !left()));
  const side=()=>pair() ? match?.turn ?? state.player : 0;
  const playing=()=>!covered && !dialog.open && !document.hidden;
  const chartName=i=>t('map'+i)+' '+boards[i].size+'×'+boards[i].size;
  const person=i=>t('person',{n:i+1});
  const shipName=i=>t(board.names[i]);
  const stats=()=>t('record',{wins:state.wins,n:state.played});
  const bounded=(v,max)=>Number.isInteger(v) && v>=0 && v<max;
  const budget=()=>challenge.fleet.flatMap(board.body).filter(c=>!opening().includes(c)).length+1;
  const base=()=>({mode:0,map:0,level:0,skill:1});
  const settings=s=>({mode:s.mode,map:s.map,level:s.level,skill:s.skill,seed:s.mode===2?s.seed||0:0});

  function save() {
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storageKey,JSON.stringify(state)); unavailable=false; }
    catch { unavailable=true; }
  }
  // Rebuild every outcome from legal placements and ordered cell choices.
  function restore() {
    const raw=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey);
    if (!raw || raw.length>16000) return false;
    const s=JSON.parse(raw);
    if (s?.v!==1) return false;
    state=GridFleet.records(s);
    if (!bounded(s.map,boards.length) || !bounded(s.level,puzzles.length) ||
        !bounded(s.skill,3) || !bounded(s.mode,3) ||
        (s.seed!==undefined && (!bounded(s.seed,2147483647) || (s.seed && s.mode!==2)))) return false;
    restartConfig=settings(s);
    if (!bounded(s.player,2) || !Array.isArray(s.fleets) || !Array.isArray(s.steps) || s.steps.length>162 ||
        typeof s.started!=='boolean' || typeof s.paused!=='boolean') return false;
    board=boards[s.map]; n=board.size;
    state=Object.assign(s,state,{notes:GridFleet.notes(s.notes,board)});
    if (!bounded(s.selected,board.names.length) || (!pair() && s.player!==0) ||
        s.fleets.length!==(s.started?2:s.player+1) || !s.fleets.every(f=>board.valid(f)&&f.every(p=>Number.isInteger(p.r))) ||
        (!s.started && s.steps.length)) return false;
    if (puzzle()) {
      if (!s.started || s.map!==puzzles[s.level][0]) return false;
      challenge=chart(s.level,s.seed);
      if (s.limit!==budget() || JSON.stringify(s.fleets[1])!==JSON.stringify(challenge.fleet)) return false;
    }
    if (s.started) {
      setupMatch();
      for (const c of s.steps) {
        if (match.winner!==null || !match.play(match.turn,c)) return false;
      }
      if (puzzle() && left()<0) return false;
    } else match=null;
    return true;
  }
  function setupMatch() {
    match=board.createMatch(...state.fleets,puzzle());
    for (const cell of opening()) match.fire(cell);
  }
  function reset(config,keep=true) {
    stopTimer();
    const saved=keep?state:null;
    state={v:1,...settings(config),played:saved?.played||0,wins:saved?.wins||0,
      stars:saved?.stars||puzzles.map(()=>0),notes:[[],[]],steps:[],started:false,paused:false,player:0,selected:0};
    if (puzzle()) state.map=puzzles[state.level][0];
    board=boards[state.map]; n=board.size;
    match=null;
    if (puzzle()) {
      challenge=chart(state.level,state.seed);
      const {fleet}=challenge;
      state.fleets=[fleet,fleet];
      state.limit=budget();
      state.started=true;
      setupMatch();
    } else {
      state.fleets=[state.map===0 && !pair()?classic.map(s=>({...s})):board.randomFleet()];
    }
    init();
  }
  function init() {
    showHome=!match;
    covered=pair()&&!ended();
    filter=review=preview=notice=animate=null;
    noteMode=false; focusCell=board.water[0];
    document.querySelector('.map').style.setProperty('--n',n);
    $('plot').setAttribute('viewBox',`0 0 ${40*n} ${40*n}`);
    $('cells').replaceChildren(...Array.from({length:n*n},(_,i)=>{
      const btn=document.createElement('button');
      btn.dataset.cell=i;
      return btn;
    }));
    $('roster').replaceChildren(...board.names.map((name,i)=>{
      const btn=document.createElement('button');
      btn.className='ship-card';
      btn.onclick=()=>{
        state.selected=i; notice=preview=null;
        update();
      };
      return btn;
    }));
    update();
    if (state.paused && !covered) openDialog('pause');
  }
  function stopTimer() { clearTimeout(timer); timer=null; }
  function schedule() {
    if (timer || !match || ended() || state.mode!==0 || match.turn!==1 || !playing() || state.paused) return;
    timer=setTimeout(()=>{
      timer=null;
      if (!playing() || state.paused) return;
      commit(match.reply(Math.random,state.skill));
    },430);
  }
  function update() { save(); render(); schedule(); }
  function start() {
    if (match || covered) return;
    if (pair() && !state.player) {
      state.fleets.push(board.randomFleet());
      state.player=1;
      state.selected=0;
    } else {
      if (!pair()) state.fleets.push(board.randomFleet());
      state.started=true;
      setupMatch();
    }
    init();
  }
  function commit(report) {
    if (!report) return;
    state.steps.push(report.cell);
    animate=report.cell; notice=filter=null;
    if (ended()) {
      if (puzzle() && !state.seed && match.winner===0) {
        state.stars[state.level]=Math.max(state.stars[state.level],1+left());
      } else if (state.mode===0) {
        state.played++;
        if (match.winner===0) state.wins++;
      }
      showHome=match.winner===1 && !pair();
      noteMode=false;
    } else if (pair()) {
      shield();
    }
    update();
  }
  function shield() {
    covered=true; noteMode=showHome=false;
    filter=preview=notice=animate=null; focusCell=board.water[0];
  }
  function pickCell(c) {
    if (!playing() || ended()) return;
    const fleet=state.fleets[side()],i=state.selected;
    focusCell=c;
    if (!match) {
      const r=fleet[i].r;
      const result=board.placement(fleet,i,c,r);
      if (result==='ok') fleet[i]={bow:c,r};
      notice=result==='ok'?'placed':result;
      preview=null;
      update(); return;
    }
    if (showHome || match.turn!==side()) return;
    if (board.rocks.includes(c)) notice='rock';
    else if (match.history(side()).some(p=>p.cell===c)) notice='repeat';
    else {
      const notes=state.notes[side()], idx=notes.indexOf(c);
      if (idx>=0) notes.splice(idx,1);
      if (!noteMode) return commit(match.play(side(),c));
      if (idx<0) notes.push(c);
      notice=null;
    }
    update();
  }
  function history(player) {
    if (!match) return [];
    const log=match.history(player);
    if (review===null) return log;
    return log.slice(0,puzzle()?review+opening().length:Math.floor((review+1-player)/2));
  }
  function drawChart() {
    const player=side(), viewer=showHome?1-player:player;
    const own=showHome || ended();
    const reports=history(viewer);
    const marks=new Map(),occupied=new Map(),fleet=state.fleets[1-viewer];
    const notes=match && !showHome && !ended() ? state.notes[player] : [];
    const last=reports.at(-1)?.cell;
    const lines=puzzle()?remaining(board,fleet,reports):null;
    let art='';
    const possible=filter===null?null:board.fits(reports,filter,lines);
    const reachable=new Set(possible?.flatMap(o=>o.cells));
    if (possible && !notice) put('hint',t('possible',{ship:shipName(filter),n:possible.length}));
    for (const c of board.water) {
      if (reports.some(p=>p.cell===c)) continue;
      const empty=lines && (!lines.rows[Math.floor(c/n)] || !lines.cols[c%n]);
      const lit=possible && reachable.has(c);
      if (!lit && !empty && !possible) continue;
      art+=`<rect x="${c%n*40+1}" y="${Math.floor(c/n)*40+1}" width="38" height="38" rx="3" fill="${lit?'#fee09a':'#618489'}" fill-opacity="${lit ? .56 : .16}"/>`;
      if (!lit) art+=`<path d="M${c%n*40+14} ${Math.floor(c/n)*40+26}l12-12" stroke="#688682" stroke-width="1.3" opacity=".6"/>`;
    }
    for (const axis of ['rows','columns']) {
      const row=axis==='rows';
      const totals=row?lines?.rows:lines?.cols;
      document.querySelector('.'+axis).innerHTML=Array.from({length:n},(_,i)=>
        `<span>${row?i+1:labels[i]}${totals?`<b class="${totals[i]?'':'zero'}">${totals[i]}</b>`:''}</span>`).join('');
    }
    for (const c of board.rocks) art+=`<use href="#rock" x="${c%n*40}" y="${Math.floor(c/n)*40}" width="40" height="40"/>`;
    for (const report of reports) for (const c of report.sunkCells||[report.cell]) marks.set(c,report.kind);
    fleet.forEach((s,i)=>{
      if (!own && !reports.some(p=>p.sunkCells && board.same(p.sunkCells,i))) return;
      board.body(s,i).forEach(c=>occupied.set(c,i));
      art+=FleetArt.ship(board,i,s.r,s.bow%n*40,Math.floor(s.bow/n)*40,!match&&i===state.selected);
    });
    if (preview!==null && !match) {
      const i=state.selected,r=fleet[i].r;
      const ok=board.placement(fleet,i,preview,r)==='ok';
      for (const [dx,dy] of board.offsets(i,r)) {
        const x=preview%n+dx,y=Math.floor(preview/n)+dy;
        art+=`<rect x="${x*40+1.5}" y="${y*40+1.5}" width="37" height="37" rx="3" fill="${ok?'#60816e':'#b66b54'}" fill-opacity=".2" stroke="${ok?'#487465':'#a0513a'}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
      }
    }
    for (const c of notes) art+=FleetArt.marker(c,n,'note');
    marks.forEach((kind,c)=>art+=FleetArt.marker(c,n,kind,c===animate && c===last));
    if (last!==undefined) art+=`<path transform="translate(${last%n*40} ${Math.floor(last/n)*40})" d="M3 13V3h10m14 34h10V27" fill="none" stroke="#8c4a25" stroke-width="2"/>`;
    $('plot').innerHTML=art;
    animate=null;
    const locked=!!match && (showHome || match.turn!==player || ended());
    $('cells').classList.toggle('readonly',locked);
    $('cells').setAttribute('aria-label',t(showHome?'home':'away'));
    Array.from($('cells').children).forEach((btn,c)=>{
      const i=occupied.get(c), parts=[coord(c)];
      const rock=board.rocks.includes(c);
      if (i!==undefined) parts.push(shipName(i));
      if (!match && i!==undefined && fleet[i].bow===c) parts.push(t('bow'));
      if (marks.has(c)) parts.push(t(marks.get(c)));
      else if (i===undefined) parts.push(t(rock?'rock':own?'water':'unknown'));
      if (notes.includes(c)) parts.push(t('mark'));
      if (possible && reachable.has(c)) parts.push(shipName(filter)+' ?');
      if (lines) parts.push(t('clues',{a:lines.rows[Math.floor(c/n)],b:lines.cols[c%n]}));
      const label=parts.join(' · '), disabled=String(locked||rock||marks.has(c));
      if(btn.getAttribute('aria-label')!==label) btn.setAttribute('aria-label',label);
      if(btn.getAttribute('aria-disabled')!==disabled) btn.setAttribute('aria-disabled',disabled);
      const tab=c===focusCell?0:-1;
      if(btn.tabIndex!==tab) btn.tabIndex=tab;
    });
  }

  const reportText=p=>p?coord(p.cell)+' · '+t(p.kind):'—';
  const complete=(log,i)=>log.some(p=>p.sunkCells && board.same(p.sunkCells,i));
  const afloat=log=>board.names.length-log.filter(p=>p.kind==='sunk').length;
  function render() {
    $('play').hidden=covered;
    $('curtain').hidden=!covered;
    $('pause').hidden=covered;
    if (covered) {
      // Remove the previous person's art, accessible labels, cards and private notes.
      $('plot').replaceChildren();
      for (const btn of $('cells').children) btn.removeAttribute('aria-label');
      for (const btn of $('roster').children) {btn.replaceChildren();btn.removeAttribute('aria-pressed');}
      for (const id of ['hint','phase','badge','outgoing','incoming','targets','afloat']) put(id,'');
      $('passArt').innerHTML=FleetArt.gull('wait');
      put('passTitle',t('pass',{who:person(side())}));
      const last=match?.history(1-side()).at(-1);
      put('passInfo',(last?person(1-side())+' · '+reportText(last)+'\n':'')+t(match?'hide':'private'));
      put('ready',t('ready',{who:person(side())}));
      return;
    }
    const player=side(),fleet=state.fleets[player],i=state.selected;
    $('home').hidden=puzzle();
    $('away').hidden=!match;
    $('home').disabled=!match;
    $('home').setAttribute('aria-pressed',showHome);
    $('away').setAttribute('aria-pressed',!showHome);
    put('home',pair()?person(player):t('home'));
    put('away',pair()?person(1-player):puzzle()?t('puzzle')+' '+(state.level+1):t('away'));
    put('chartName',chartName(state.map)+' ▾');
    $('deploy').hidden=!!match;
    $('combat').hidden=!match;
    document.querySelector('.map').classList.toggle('clued',puzzle());
    let phase,hint,mood='idle';
    const badge=pair()?t('duo')+' · '+person(player):puzzle()?(state.seed?t('fresh'):t('puzzle'))+' '+(state.level+1)+' / '+puzzles.length:t('solo')+' · '+t('skill'+state.skill);
    put('badge',badge);
    if (!match) {
      phase=t('deploy');
      const s=fleet[i];
      hint=t(notice||'place',{ship:shipName(i),from:coord(s.bow),to:coord(board.body(s,i).at(-1))});
      $('roster').style.setProperty('--count',fleet.length);
      Array.from($('roster').children).forEach((btn,j)=>{
        btn.innerHTML=FleetArt.icon(board,j,0)+'<strong></strong><span class="pips" aria-hidden="true">'+
          '<i></i>'.repeat(board.lengths[j])+'</span>';
        btn.querySelector('strong').textContent=shipName(j);
        btn.setAttribute('aria-label',t('shipSize',{ship:shipName(j),n:board.lengths[j]}));
        btn.setAttribute('aria-pressed',i===j);
      });
      document.querySelector('#start span').textContent=t(pair()?'lock':'start');
    } else {
      const mine=history(player),other=history(1-player),done=ended(),won=match.winner===0;
      const count=review??moves(), current=puzzle()?mine:count%2?history(0):history(1);
      mood=current.at(-1)?.kind||'idle';
      if (review!==null) {
        phase=t('replay')+' '+count+' / '+moves();
        hint=count?reportText(current.at(-1)):t('initial');
      } else if (done) {
        mood=won||pair()?'win':'loss';
        phase=pair()?t('wins',{who:person(match.winner)}):t(puzzle()?(won?'solved':'failed'):won?'win':'loss');
        hint=puzzle()?(won?t(state.seed?'freshGuide':left()?'perfect':'cleared'):t('failedHint')):t(pair()||won?'winHint':'lossHint');
      } else {
        phase=puzzle()?t('left',{n:left()}):t('round',{n:Math.floor(count/2)+1});
        hint=t(notice || (match.turn!==player?'wait':showHome?'inspect':noteMode?'noteHelp':puzzle()?'puzzleHint':'aim'));
      }
      const targetLog=showHome?other:mine;
      $('targets').replaceChildren(...board.names.map((name,j)=>{
        const token=document.createElement('button');
        token.disabled=done || showHome || player!==match.turn || complete(targetLog,j);
        token.setAttribute('aria-pressed',String(filter===j));
        token.onclick=()=>{
          filter=filter===j?null:j;
          noteMode=false;notice=null;render();
          $('targets').children[j].focus({preventScroll:true});
        };
        token.className=complete(targetLog,j)?'found':'';
        token.innerHTML=FleetArt.icon(board,j,0);

        token.setAttribute('aria-label',shipName(j)+' · '+(token.className?t('sunk'):board.lengths[j]));
        return token;
      }));
      put('mine',pair()?person(player):t('yourShot'));
      put('other',puzzle()?t('needed'):pair()?person(1-player):t('theirShot'));
      put('outgoing',reportText(mine.at(-1)));
      const need=puzzle()?state.limit-1-mine.slice(opening().length).filter(p=>p.kind!=='miss').length:0;
      put('incoming',puzzle()?need:reportText(other.at(-1)));
      put('afloat',puzzle()?(done?(state.seed?t('fresh'):t('best')+' '+('★'.repeat(state.stars[state.level])||'—')):t('margin',{n:left()-need})):
        done&&!pair()?stats():pair()?'P1 · '+afloat(history(1))+'   /   P2 · '+afloat(history(0)):t('balance',{home:afloat(other),away:afloat(mine)}));
      $('mark').hidden=done;
      $('mark').disabled=showHome || match.turn!==player;
      $('mark').setAttribute('aria-pressed',noteMode&&!showHome);
      $('replay').hidden=!done;
      $('advance').hidden=!(done && puzzle() && won && (state.seed || state.level+1<puzzles.length));
      put('advance',t(state.seed?'fresh':'advance'));
      $('again').classList.toggle('primary',done && $('advance').hidden);
      put('again',t(puzzle()?'retry':'again'));
      $('timeline').hidden=review===null;
      $('scrub').max=moves(); $('scrub').value=count;
      $('prev').disabled=count===0; $('next').disabled=count===moves();
      put('replay',t(review===null?'replay':'summary'));
    }
    const error=['edge','overlap','repeat','rock','blocked'].includes(notice);
    if (error) mood='error';
    $('gull').innerHTML=FleetArt.gull(mood);
    put('phase',phase);
    put('hint',hint);
    $('hint').classList.toggle('error',error);
    drawChart();
  }

  function options(keys,key) {
    const row=document.createElement('div');
    row.className='choices '+key;
    keys.forEach((label,i)=>{
      const btn=document.createElement('button');
      btn.dataset[key]=i;
      btn.setAttribute('aria-pressed',draft[key]===i);
      if (key==='map') {
        const b=boards[i];
        btn.innerHTML=`<svg viewBox="0 0 ${b.size} ${b.size}" aria-hidden="true">${Array.from({length:b.size*b.size},(_,c)=>
          `<rect x="${c%b.size}" y="${Math.floor(c/b.size)}" width=".88" height=".88" fill="${b.rocks.includes(c)?'#926236':'#94c4b9'}"/>`).join('')}</svg>`;
      }
      const text=document.createElement('span');
      text.textContent=label;
      btn.append(text);
      btn.onclick=()=>{
        draft[key]=i;
        if (key==='level') draft.map=puzzles[i][0];
        localize();
        $('options').querySelector('[data-'+key+'="'+i+'"]').focus();
      };
      row.append(btn);
    });
    $('options').append(row);
  }
  function localize() {
    const config=modal==='modes',restart=modal==='restart',pause=modal==='pause';
    put('dialog-title',t(config?'mode':restart?'restartQ':pause?'pause':'help'));
    $('options').replaceChildren();
    let copy;
    if (config) {
      options(['solo','duo','puzzle'].map(k=>t(k)),'mode');
      if (draft.mode===2) {
        options([t('puzzle'),t('fresh')],'practice');
        options(state.stars.map((stars,i)=>draft.practice?String(i+1):(i+1)+' '+('★'.repeat(stars)||'·')),'level');
        copy=chartName(puzzles[draft.level][0])+' · '+t(draft.practice?'puzzleHint':'puzzleGuide');
        if (draft.practice) copy+='\n'+t('margin',{n:1})+' · '+t('freshGuide');
      } else {
        options(boards.map((_,i)=>chartName(i)),'map');
        if (draft.mode===0) options([0,1,2].map(i=>t('skill'+i)),'skill');
        copy=t(draft.mode===1?'private':'style'+draft.skill);
      }
      if (match && !ended() || pair() && state.player) copy+='\n'+t('replace');
    } else if (restart) copy=t('restartText');
    else if (pause) copy=(window.BooplandFeed?.saveNote ?? t(unavailable?'noSave':'saved'))+'\n'+stats();
    else copy=[t('guide'),t('puzzleGuide'),t('keys')].join('\n\n');
    put('dialog-copy',copy);
    put('close',t(pause?'resume':config||restart?'cancel':'close'));
    $('confirm').hidden=!config&&!restart;
    put('confirm',t(config?'open':puzzle()?'retry':'again'));
  }
  function openDialog(kind) {
    stopTimer(); modal=kind; draft=settings(state); draft.practice=Number(!!state.seed);
    if (kind==='pause') {
      state.paused=true; save();
      if (pair()&&!ended()) { shield();render(); }
    }
    localize();
    dialog.showModal();
    dialog.scrollTop=0;
  }
  $('close').onclick=()=>dialog.close();
  $('confirm').onclick=()=>{
    const config=modal==='modes'?{...draft,seed:draft.practice?newSeed():0}:settings(state);
    dialog.close();
    reset(config);
  };
  dialog.onclose=()=>{
    modal=null;
    if (state.paused) {state.paused=false;save();}
    schedule();
  };
  $('modes').onclick=$('chartName').onclick=()=>openDialog('modes');
  $('help').onclick=()=>openDialog('help');
  $('pause').onclick=()=>openDialog('pause');
  $('again').onclick=()=>ended()?reset(settings(state)):openDialog('restart');
  $('advance').onclick=()=>reset({...settings(state),...(state.seed?{seed:newSeed()}:{level:state.level+1})});
  $('start').onclick=start;
  $('ready').onclick=()=>{
    covered=false; showHome=!match; state.paused=false; update();
    $('cells').children[focusCell].focus({preventScroll:true});
  };
  $('home').onclick=()=>switchChart(true);
  $('away').onclick=()=>switchChart(false);
  function switchChart(home) {
    showHome=home;filter=notice=preview=null;render();
  }
  function seek(count) {
    review=count;
    showHome=!puzzle() && !!count && (count%2===0?1:0)!==side();
    render();
  }
  $('prev').onclick=()=>seek(review-1);
  $('next').onclick=()=>seek(review+1);
  $('scrub').oninput=e=>seek(Number(e.target.value));
  $('replay').onclick=()=>seek(review===null?0:null);
  $('mark').onclick=()=>{noteMode=!noteMode;filter=notice=null;render();};
  $('rotate').onclick=()=>{
    const fleet=state.fleets[side()],i=state.selected;
    const s=board.rotate(fleet,i);
    if (s) fleet[i]=s;
    notice=s?'placed':'blocked'; preview=null; update();
  };
  $('random').onclick=()=>{
    state.fleets[side()]=board.randomFleet();
    notice='shuffled'; preview=null; update();
  };
  $('cells').onclick=e=>{if (e.target.dataset.cell!==undefined) pickCell(+e.target.dataset.cell);};
  $('cells').onpointerover=e=>{
    if (!match && e.pointerType==='mouse' && e.target.dataset.cell!==undefined) {
      preview=+e.target.dataset.cell;drawChart();
    }
  };
  $('cells').onpointerleave=()=>{if (preview!==null) {preview=null;drawChart();}};
  $('cells').onkeydown=e=>{
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key==='Enter'||e.key===' ') {
      e.preventDefault();
      if (!e.repeat) pickCell(+e.target.dataset.cell);
      return;
    }
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!delta) return;
    e.preventDefault();
    const cell=+e.target.dataset.cell, clamp=v=>Math.min(n-1,Math.max(0,v));
    focusCell=clamp(Math.floor(cell/n)+delta[1])*n+clamp(cell%n+delta[0]);
    preview=match?null:focusCell;
    drawChart();
    $('cells').children[focusCell].focus();
  };
  function leave() {
    stopTimer();
    if (pair() && !ended()) { shield();render(); }
  }
  document.addEventListener('visibilitychange',()=>document.hidden?leave():schedule());
  window.addEventListener('pagehide',leave);
  window.addEventListener('pageshow',schedule);
  window.addEventListener('boopland:languagechange',()=>{render();if(dialog.open)localize();});
  let loaded=false;
  try { loaded=restore(); } catch { loaded=false; }
  if (window.BooplandFeed) reset({...base(),mode:2,level:window.BooplandFeed.pick(puzzles.length)},false);
  else if (loaded) init(); else reset(restartConfig || base());
})();
