(() => {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  const E=window.ManorEngine, I=window.BooplandI18n, $=id=>document.getElementById(id);
  const t=(k,v)=>I.t('manor.'+k,v), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const RUN='boopland-room-drafts-run-v1' + PaperTrial.suffix, NOTES='boopland-room-drafts-notes-v1' + PaperTrial.suffix;
  let saved=null,notebook=[],saveBlocked=false,recovered=false;
  try{saved=localStore().getItem(RUN);}catch{saveBlocked=true;}
  try{notebook=E.restoreNotes(localStore().getItem(NOTES));}catch{saveBlocked=true;}
  let state=E.restore(saved),modalType=null,lastMessage='',puzzleMessage='',lastFocus=null,selectedDraft=0,side=null;
  const resumed=!!state;
  function dailyRun(chapter,notes,attempt) {
    const run = E.newGame(PaperTrial.seed(chapter), notes, chapter, attempt);
    run.steps = 40;
    return run;
  }
  if(!state && PaperTrial.active) state=dailyRun(0,notebook,1);
  if(!state){recovered=!!saved;const seed=Number(new URL(location.href).searchParams.get('seed'))>>>0;state=E.newGame(seed||crypto.getRandomValues(new Uint32Array(1))[0],notebook);}
  else state.notes=[...new Set([...state.notes,...notebook])];
  const {roomSvg, glyph, picture, plan, gate, opening}=window.ManorArt;
  for(const el of document.querySelectorAll('[data-glyph]'))el.innerHTML=glyph(el.dataset.glyph);
  function roomName(type){return t(type==='foyer'?'foyer':type==='exit'?'gate':'room_'+type);}
  function save(){
    try{
      // The notebook spans all three wings. Keep clues found in another tab.
      const found=E.restoreNotes(localStore().getItem(NOTES));
      state.notes=[...new Set([...state.notes,...found])];
      localStore().setItem(RUN,E.serialize(state));
      localStore().setItem(NOTES,JSON.stringify({version:1,notes:state.notes}));
      saveBlocked=false;
    }catch{saveBlocked=true;}
  }
  function progress(){
    const chapter=E.CHAPTERS[state.chapter],found=chapter.clues.filter(id=>state.notes.includes(id));
    $('chapter-stat').textContent=t('chapter',{n:state.chapter+1});
    $('chapter-name').textContent=t('chapter'+state.chapter);
    $('steps').textContent=state.steps;
    $('steps').classList.toggle('low',state.steps<12);
    $('keys').textContent=state.keys;
    const surveyed=Math.min(state.drafted,E.SURVEY);
    $('survey').textContent=surveyed+'/'+E.SURVEY;
    $('ruler').style.setProperty('--fill',100*surveyed/E.SURVEY+'%');
    const stamp=(id,complete)=>`<span class="stamp ${complete?'done':''}" title="${esc(roomName(id))}">${picture(id)}${complete?glyph('check'):''}</span>`;
    $('clues').innerHTML=chapter.clues.map(id=>stamp(id,found.includes(id))).join('');
    $('clue-count').textContent=found.length+'/'+chapter.clues.length;
    $('device').innerHTML=stamp(chapter.puzzle,state.solved);
    $('device-count').textContent=state.solved?'1/1':'0/1';
    for(const id of ['steps','keys','survey']){
      const row=$(id).parentElement;
      row.setAttribute('aria-label',t(id)+': '+$(id).textContent);
      row.title=t(id);
    }
  }
  function render(){
    document.title=t('title');$('board').setAttribute('aria-label',t('title'));
    progress();
    const focused=document.activeElement?.dataset.cell;
    let board=plan();
    const available=E.frontier(state),byTo={};for(const f of available){(byTo[f.to]||=[]).push(f);}
    const order=Object.keys(state.map);
    for(let y=0;y<7;y++)for(let x=0;x<7;x++){
      const k=`${x},${y}`, r=state.map[k];
      if(!r&&k!==E.GOAL&&!byTo[k])continue;
      const name=esc(r?roomName(r.type):t(k===E.GOAL?'gate':'draftTitle'));
      const art=r?roomSvg(r.type,r.mask,{active:state.pos===k,number:order.indexOf(k)}):
        k===E.GOAL?gate(E.gateReady(state)):opening(byTo[k].some(f=>f.from===state.pos));
      board+=`<g class="${r?'room-tile':'frontier'}" role="button" tabindex="0" data-cell="${k}" ${state.pos===k?'aria-current="location"':''} aria-label="${name}" transform="translate(${x*100+5} ${y*100+5})"><title>${name}</title>${art}</g>`;
    }
    $('board').innerHTML=board;
    if(focused)$('board').querySelector(`[data-cell="${focused}"]`)?.focus({preventScroll:true});
    const r=state.map[state.pos],def=E.BY_ID[r.type];$('room-name').textContent=roomName(r.type);$('room-preview').innerHTML=roomSvg(r.type,r.mask);
    $('room-detail').textContent=def?t('reward',{s:def.steps,k:def.keys}):'';
    $('room-detail').hidden=!def;
    const isPuzzle=r.type===E.CHAPTERS[state.chapter].puzzle;
    $('inspect').innerHTML=picture(isPuzzle?r.type:'journal')+esc(t(isPuzzle?'puzzle':'notebook'));$('inspect').onclick=()=>show(isPuzzle?'puzzle':'notebook');
    $('inspect').hidden=!!state.pending;
    $('resume-draft').hidden=!state.pending;
    $('message').textContent=lastMessage||t(state.pending?'draftShort':E.gateReady(state)?'ready':'inspect');
    $('save-status').textContent=t(saveBlocked?'saveBlocked':recovered?'saveRecovered':'saveOK');
    $('save-status').classList.toggle('warning',saveBlocked||recovered);
    I.apply();
  }
  function dispatch(a){
    const out=E.action(state,a);
    if(!out.ok){lastMessage=t(out.error in window.ManorLocales.en?out.error:'genericError');if(modalType==='puzzle'){puzzleMessage=lastMessage;show('puzzle');}render();return out;}
    if (PaperTrial.active && ['restart','next'].includes(out.event)) {
      const run = out.state;
      out.state = dailyRun(run.chapter,run.notes,run.attempt);
      out.state.hints = run.hints;
    }
    if (['chapter','won'].includes(out.event)) PaperTrial.win();
    state=out.state;save();
    if(['note','solved','lost'].includes(out.event))lastMessage=t(out.event==='note'?'noteFound':out.event);
    else if(!['rotate','hint','edit'].includes(out.event))lastMessage='';
    render();
    if(out.event==='draft'||out.event==='rotate'){side=null;selectedDraft=out.event==='rotate'?a.index:0;show('draft');}
    else if(out.event==='hint'||out.event==='edit'){puzzleMessage='';show('puzzle');}
    else if(out.event==='solved'){puzzleMessage=t('solved');show('puzzle');}
    else if(['chapter','won','lost'].includes(out.event))show('ending');
    else if(['restart','next'].includes(out.event)){close();show('chapterIntro');}
    else if(a.type==='choose'){close();if(out.event==='note')show('newNote');}
    return out;
  }
  function tapCell(k){
    if(state.pending){show('draft');return;}
    if(state.status!=='playing'){show('ending');return;}
    if(state.map[k]){if(k===state.pos)show(state.map[k].type===E.CHAPTERS[state.chapter].puzzle?'puzzle':'notebook');else dispatch({type:'walk',to:k});return;}
    const choices=E.frontier(state).filter(f=>f.to===k).map(f=>({...f,route:E.path(state,state.pos,f.from)})).filter(f=>f.route!==null).sort((a,b)=>a.route.length-b.route.length);
    if(!choices.length){lastMessage=k===E.GOAL?t(E.gateReady(state)?'ready':'gateLocked'):t('inspect');render();return;}
    const f=choices[0];if(f.from!==state.pos){const moved=dispatch({type:'walk',to:f.from});if(!moved.ok||state.status!=='playing')return;}
    dispatch({type:'door',dir:f.dir});
  }
  $('board').addEventListener('click',e=>{const g=e.target.closest('[data-cell]');if(g)tapCell(g.dataset.cell);});
  $('board').addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(e.key==='Enter'||e.key===' '){const g=e.target.closest('[data-cell]');if(g){e.preventDefault();tapCell(g.dataset.cell);}}});
  $('book').onclick=()=>show('notebook');$('help').onclick=()=>show('help');$('restart').onclick=()=>show('restart');$('resume-draft').onclick=()=>show('draft');
  function noteHtml(id){const found=state.notes.includes(id);return `<div class="note ${found?'':'missing'}">${picture(id)}<b>${esc(roomName(id))}</b><p>${esc(t(found?'note_'+id:'missingNote'))}</p></div>`;}
  function close(){side=null;if($('modal').open)$('modal').close();modalType=null;lastFocus?.focus?.();}
  $('modal').addEventListener('cancel',e=>{e.preventDefault();close();});
  function symbol(n){
    const drawings=['<path d="M23 73Q9 28 82 15Q84 88 23 73Z" stroke="#586c3c" stroke-width="3" fill="#94b472"/><path d="M15 85L72 27M33 66l1-25m12 12 21-2" fill="none" stroke="#526c35" stroke-width="3"/>','<path d="M50 17q-2 12-19 34c-21 33 58 45 42 1Q54 27 50 17z" fill="#bdd5d7" stroke="#64766a" stroke-width="2"/><path d="M39 57q-7 13 7 16" fill="none" stroke="#edf2e7" stroke-width="3"/>','<circle cx="50" cy="50" r="23" fill="#e4cc91" stroke="#91855f" stroke-width="2"/><path d="M50 13v8m0 58v8M13 50h8m58 0h8M24 24l6 6m40 40 6 6M24 76l6-6m40-40 6-6" stroke="#91855f" stroke-width="2"/>','<path d="M61 14A37 37 0 1 0 86 65Q37 65 61 14Z" fill="#ddae59" stroke="#967035" stroke-width="3"/><path d="m75 21 4 10 10 3-10 4-4 11-4-11-10-4 10-3Z" fill="#967035"/>'];
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${drawings[n]}</svg>`;
  }
  function draftInfo(card,index){
    const extra=index===selectedDraft&&side!==null;
    const room=E.BY_ID[card.type],mask=E.rotate(card.mask,card.rotation)|(extra?1<<side:0),cost=room.cost+Number(extra);
    const fits=E.canPlace(state,state.pending.to,mask,card.type);
    const problem=!fits?'badDoors':state.keys<cost?'needKeys':'';
    const turns=[0,1,2,3].find(n=>E.canPlace(state,state.pending.to,E.rotate(mask,n),card.type));
    return {room,mask,fits,problem,turns,cost};
  }
  // A small section of the plan gives the rotation a fixed frame of reference.
  function placementPreview({room,mask,fits}){
    const {to}=state.pending;
    const [x,y]=to.split(',').map(Number);
    let cells='';
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const k=(x+dx)+','+(y+dy),r=state.map[k];
      const outside=x+dx<0||y+dy<0||x+dx>=E.SIZE||y+dy>=E.SIZE;
      let art='';
      if(k===to)art=roomSvg(room.id,mask)+'<rect x="2" y="2" width="96" height="96" rx="7" fill="none" stroke="'+(fits?'#427657':'#b34129')+'" stroke-width="5"/>';
      else if(r)art=roomSvg(r.type,r.mask,{active:k===state.pos});
      else if(k===E.GOAL)art=gate(E.gateReady(state));
      cells+=`<g transform="translate(${dx*100} ${dy*100})"><rect width="100" height="100" stroke="#d2c8af" fill="${outside?'url(#edge)':'#fcf7e8'}"/>${art}</g>`;
    }
    return `<svg class="placement" aria-hidden="true" viewBox="-100 -100 300 300">
      <defs><pattern id="edge" patternUnits="userSpaceOnUse" width="12" height="12"><path d="M0 12L12 0" stroke="#bdaf98" stroke-width="2"/></pattern></defs>${cells}</svg>`;
  }
  function show(type){
    const wasOpen=$('modal').open,oldScroll=modalType===type?$('modal-body').scrollTop:0;
    if(!wasOpen)lastFocus=document.activeElement;modalType=type;
    let title='',body='',actionLabel='',onAction=null,conflict='';
    if(['help','guide','intro','chapterIntro'].includes(type)){
      const help=type==='help'||type==='guide';
      title=help?t('help'):t('title');
      body=help
        ? `<img class="intro-art" src="cover-art-v2.webp" alt=""><ol class="help-list">${[1,2,3,4,5].map(n=>`<li>${esc(t('help'+n))}</li>`).join('')}<li>${esc(t('sideTip'))}</li></ol>`
        : `<img class="sketchbook" src="art/sketchbook.webp" alt="">
          <div class="chapter"><span>${esc(t('chapter',{n:state.chapter+1}))}</span><h3>${esc(t('chapter'+state.chapter))}</h3></div>
          <p>${esc(t('mission'))}</p><p class="first-step">${esc(t('firstMove'))}</p>`;
      body+=`<div class="save-line"><span>${esc(t('seedLabel',{n:state.seed}))}</span><span>${esc(t(saveBlocked?'saveBlocked':recovered?'saveRecovered':'saveOK'))}</span></div>`;
      if(type!=='help'){
        actionLabel=t(resumed&&type!=='chapterIntro'?'continue':'start');
        onAction=()=>{close();if(state.status!=='playing')show('ending');else if(state.pending)show('draft');};
      }
    }else if(type==='draft'){
      if(!state.pending)return;title=t('draftTitle');
      const cards=state.pending.cards.map(draftInfo),selected=cards[selectedDraft];
      const directions=E.sideDoors(state,selectedDraft);
      conflict=selected.problem?t(selected.problem):'';
      body=`<div class="draft-context">${placementPreview(selected)}<div>
        <div class="balance">${picture('boots')}${state.steps} ${picture('brass')}${state.keys}</div>
        <p class="draft-copy"><span class="draft-copy-full">${esc(t('draftIntro'))}</span><span class="draft-copy-short">${esc(t('draftShort'))}</span></p>
        <button id="side-door" aria-pressed="${side!==null}" title="${esc(t('sideTip'))}" ${directions.length?'':'disabled'}>${esc(t('side'))} ${side===null?'+':'↑→↓←'[side]} ${picture('brass')}1</button>
        <p id="conflict" role="status">${esc(conflict)}</p>
        </div></div><div class="drafts">${cards.map(({room:r,mask,problem,turns,cost},i)=>{
        const feedback=t(problem||'doorsFit');
        return `<article class="draft-card ${selectedDraft===i?'selected':''}" data-card="${i}"><h3><button data-select="${i}" aria-pressed="${selectedDraft===i}">${esc(roomName(r.id))}</button></h3><svg viewBox="0 0 100 100" aria-label="${esc(roomName(r.id))}">${roomSvg(r.id,mask)}</svg>
          <p class="card-label" title="${esc(t('cost',{n:cost}))}">${picture('brass')}<span class="cost-text">${esc(t('cost',{n:cost}))}</span><span class="cost-short" aria-hidden="true">${cost?'−'+cost:0}</span></p>
          <p class="card-reward" title="${esc(t('reward',{s:r.steps,k:r.keys}))}" aria-label="${esc(t('reward',{s:r.steps,k:r.keys}))}">${picture('boots')}+${r.steps} ${picture('brass')}+${r.keys}</p>
          <p class="fit ${problem?'bad':''}" title="${esc(feedback)}">${glyph(problem?'cross':'check')}<span class="fit-text">${esc(feedback)}</span></p>
          <button data-rotate="${i}">${glyph('rotate')}${esc(t('rotate'))}${turns?' ×'+turns:''}</button></article>`;
      }).join('')}</div>`;
      actionLabel=t('choose');onAction=()=>dispatch({type:'choose',index:selectedDraft,...(side===null?{}:{side})});
    }else if(type==='notebook'){
      title=t('notebook');body=`<p>${esc(t('notesEmpty'))}</p>`+E.CHAPTERS.map((c,i)=>`<section class="notebook-chapter"><h3>${esc(t('chapter',{n:i+1}))} · ${esc(t('chapter'+i))}</h3>${c.clues.map(noteHtml).join('')}</section>`).join('');
    }else if(type==='newNote'){
      title=t('noteFound');body=noteHtml(state.map[state.pos].type);actionLabel=t('notebook');onAction=()=>show('notebook');
    }else if(type==='puzzle'){
      title=roomName(E.CHAPTERS[state.chapter].puzzle);const c=state.chapter,a=state.answer;
      let controls='';
      if(c===0)controls=`<div class="dials">${a.map((n,i)=>`<button class="dial" data-edit="${i}" ${state.solved?'disabled':''} aria-label="${i+1}: ${esc(t(['leaf','drop','sun','moon'][n]))}">${symbol(n)}<span>${esc(t(['leaf','drop','sun','moon'][n]))}</span></button>`).join('')}</div>`;
      else if(c===1)controls=`<div class="dials">${a.map((n,i)=>`<button class="dial" data-edit="${i}" ${state.solved?'disabled':''}><span>${esc(t(['reed','lily','moss'][i]))}</span><b>${n}</b><i class="water-level" style="--fill:${n*25}%"></i></button>`).join('')}</div>`;
      else {
        const rows=state.notes.includes('loom'),cols=state.notes.includes('printroom');controls='<div class="nonogram"><span></span>'+[0,1,2,3].map(i=>`<span class="run">${cols?(i===0||i===3?'1 1':'2'):'?'}</span>`).join('');
        for(let r=0;r<4;r++){controls+=`<span class="run">${rows?(r===0||r===3?'1 1':'2'):'?'}</span>`;for(let col=0;col<4;col++){const j=r*4+col;controls+=`<button class="${a[j]?'lit':''}" data-edit="${j}" aria-pressed="${!!a[j]}" aria-label="${esc(t('tileLabel',{r:r+1,c:col+1}))}" ${state.solved?'disabled':''}></button>`;}}controls+='</div>';
      }
      body=`<p class="puzzle-instruction">${esc(t('instruction'+c))}</p><div class="puzzle-layout"><div class="puzzle-visual">${controls}<p class="puzzle-message">${esc(state.solved?t('solved'):puzzleMessage)}</p></div><div class="puzzle-notes"><p class="puzzle-instruction-side">${esc(t('instruction'+c))}</p>${E.CHAPTERS[c].clues.map(noteHtml).join('')}</div></div><div class="hint-box"><small>${esc(t('hintCount',{n:state.hints[c]}))}</small>${Array.from({length:state.hints[c]},(_,i)=>`<p>${esc(t('hint'+(c*3+i)))}</p>`).join('')}<button id="next-hint" ${state.hints[c]>=3?'disabled':''}>${esc(t('hint'))}</button></div>`;
      if(!state.solved){actionLabel=t('check');onAction=()=>dispatch({type:'solve',answer:state.answer});}
    }else if(type==='restart'){
      title=t('restart');body=`<p>${esc(t('restartBody'))}</p>`;actionLabel=t('retry');onAction=()=>dispatch({type:'restart'});
    }else if(type==='ending'){
      const won=state.status==='won',lost=state.status==='lost';title=t(won?'won':lost?'lost':'chapterClear');
      body=`<div class="ending-art">${lost?picture('journal'):won?'<img class="landscape" src="art/manor.webp" alt="">':picture('exit')}</div><p>${esc(t(won?'winBody':lost?'lostBody':'chapterBody'))}</p><p class="seed-line">${esc(t('seedLabel',{n:state.seed}))}</p>`;
      if (PaperTrial.active && !lost) {
        const key=RUN+'-moves-'+state.chapter;
        let best=state.moves;
        try {
          const prior=Number(localStore().getItem(key));
          if (Number.isSafeInteger(prior) && prior>0) best=Math.min(prior,best);
          localStore().setItem(key,String(best));
        } catch { /* The result remains visible without storage. */ }
        body+='<p class="seed-line">'+esc(t('steps'))+' '+state.moves+' · '+esc(PaperTrial.t('best'))+' '+best+'</p>';
      }
      actionLabel=t(won?'newTrip':lost?'retry':'next');onAction=()=>dispatch(won?{type:'restart',all:true}:lost?{type:'restart'}:{type:'next'});
    }
    const welcome=type==='intro'||type==='chapterIntro';
    $('modal-close').textContent=t(welcome?'help':'close');
    $('modal-close').onclick=welcome?()=>show('guide'):close;
    $('modal-title').textContent=title;$('modal-body').innerHTML=body;
    if(type==='help'||type==='guide') PaperTrial.mount($('modal-body'),'manor');
    $('modal-action').hidden=!actionLabel;$('modal-action').textContent=actionLabel;$('modal-action').onclick=onAction;
    $('modal').dataset.view=type;$('modal-action').disabled=!!conflict;
    $('modal-action').title=conflict||actionLabel;
    if(type==='draft'){
      $('side-door').onclick=()=>{
        const dirs=E.sideDoors(state,selectedDraft);
        side=dirs[dirs.indexOf(side)+1]??null;
        show('draft');$('side-door').focus({preventScroll:true});
      };
      for(const card of document.querySelectorAll('[data-card]'))card.onclick=e=>{
        if(e.target.closest('[data-rotate]'))return;
        if(selectedDraft!==Number(card.dataset.card))side=null;
        selectedDraft=Number(card.dataset.card);show('draft');
        document.querySelector(`[data-select="${selectedDraft}"]`).focus({preventScroll:true});
      };
    }
    for(const b of document.querySelectorAll('[data-rotate]'))b.onclick=()=>{const i=Number(b.dataset.rotate);dispatch({type:'rotate',index:i});document.querySelector(`[data-rotate="${i}"]`)?.focus();};

    for(const b of document.querySelectorAll('[data-edit]'))b.onclick=()=>{const i=Number(b.dataset.edit);dispatch({type:'edit',index:i});document.querySelector(`[data-edit="${i}"]`)?.focus({preventScroll:true});};
    if($('next-hint'))$('next-hint').onclick=()=>dispatch({type:'hint'});
    if(!wasOpen){$('modal').showModal();(actionLabel&&!$('modal-action').disabled?$('modal-action'):$('modal-close')).focus({preventScroll:true});}$('modal-body').scrollTop=oldScroll;
  }
  window.addEventListener('boopland:languagechange',()=>{lastMessage='';puzzleMessage='';render();if(modalType)show(modalType);});
  window.addEventListener('keydown',e=>{if($('modal').open||e.ctrlKey||e.altKey||e.metaKey)return;const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(d!==undefined){e.preventDefault();dispatch({type:'door',dir:d});}});
  window.ManorGame=Object.freeze({get state(){return E.restore(E.serialize(state));},dispatch,show,roomSvg});
  save();render();show('intro');
})();
