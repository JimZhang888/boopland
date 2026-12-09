/* Commissions use their own save slot; opening, retrying or leaving keeps the journey. */
window.mountClockworkRepairs = function(getFlags) {
  'use strict';
  const R=window.ClockworkRepairs,E=window.ClockworkTown,I=window.BooplandI18n;
  const t=(k,v)=>I.t('clockwork.'+k,v),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key='boopland-clockwork-town-repairs-v1',letters='ABCDEF';
  let book=R.restore(null),saved=true,mode='list',tab='pipe',hint=null,returnFocus=null;
  try{book=R.restore(localStorage.getItem(key));}catch{saved=false;}
  if(book.current)tab=R.get(book.current.id).type;
  const dialog=document.createElement('dialog');dialog.id='repairs-dialog';dialog.setAttribute('aria-labelledby','repairs-title');document.body.append(dialog);
  const kind=l=>t({pipe:'repairPipe',water:'repairWater',balance:'repairBalance'}[l.type]);
  const title=l=>t(l.mixed?'mixTitle':'repairTitle',{kind:kind(l),number:l.tier});
  const unlocked=l=>!!getFlags()[l.unlock];
  const button=(action,label,disabled=false)=>`<button type="button" data-repair-action="${action}" ${disabled?'disabled':''}>${esc(t(label))}</button>`;
  function save(){try{localStorage.setItem(key,R.serialize(book));saved=true;}catch{saved=false;}}
  function pipeArt(mask){return window.ClockworkPaper.pipe(mask);}
  function renderBoard(s,l){
    const done=R.solved(l,s.board);
    if(l.type==='pipe') {
      const flow=E.pipeTrace(s.board);
      return `<div class="repair-pipes"><span class="pipe-end source" aria-hidden="true">→</span>${s.board.map((v,i)=>`<button type="button" data-move="${i}" class="pipe ${flow.reached.includes(i)?'flow-reached':''} ${flow.leaks.includes(i)?'flow-leak':''} ${l.locked.includes(i)?'pinned':''}" ${l.locked.includes(i)||done?'disabled':''} aria-label="${esc(t('pipeLabel',{index:i+1,ports:[[1,'north'],[2,'east'],[4,'south'],[8,'west']].filter(([bit])=>v&bit).map(([,k])=>t(k)).join(' / ')}))}">${pipeArt(v)}<small aria-hidden="true">${i+1}${l.locked.includes(i)?' ●':''}</small></button>`).join('')}<span class="pipe-end sink" aria-hidden="true">→</span></div><p class="repair-legend">${esc(t('pipeFlow'))}</p>`;
    }
    if(l.type==='water')return `<div class="repair-tanks">${s.board.map((v,i)=>`<div class="water-column"><strong>${letters[i]} <small>(${l.caps[i]})</small></strong><div class="water-meter" role="img" aria-label="${esc(t('waterLabel',{tank:letters[i],value:v,target:l.target[i]}))}"><div class="water-fill" style="height:${100*v/l.caps[i]}%"></div><span class="water-target" style="bottom:${100*l.target[i]/l.caps[i]}%"></span></div><span>${v} / <b>${l.target[i]}</b></span></div>`).join('')}</div><div class="repair-transfers">${l.edges.map(([a,z],i)=>`<button type="button" data-move="${i}" ${done||!s.board[a]||s.board[z]===l.caps[z]?'disabled':''} aria-label="${esc(t('transferLabel',{from:letters[a],to:letters[z]}))}">${letters[a]} → ${letters[z]}</button>`).join('')}</div>`;
    const torque=R.torque(l,s.board),half=s.board.length/2;
    return `<p class="balance-readout" role="status">${esc(t('balanceReadout',torque))}</p><div class="repair-scales">${[0,1].map(side=>`<section><p>${esc(t(side?'repairSideRight':'repairSideLeft'))}</p><div class="repair-weights">${s.board.slice(side*half,(side+1)*half).map((v,j)=>{const i=side*half+j;return `<button type="button" data-move="${i}" aria-pressed="${s.choice===i}" ${done?'disabled':''} aria-label="${esc(t('weightLabel',{slot:letters[i],value:v,distance:Math.abs(l.arms[i])}))}"><small>${letters[i]} ×${Math.abs(l.arms[i])}</small><strong>${v}</strong></button>`;}).join('')}</div></section>`).join('')}</div>`;
  }
  function render(){
    const active=document.activeElement,focusMove=active?.dataset.move,focusAction=active?.dataset.repairAction,focusTab=active?.dataset.repairTab;
    const s=book.current,l=s&&R.get(s.id);
    dialog.dataset.view=mode;dialog.dataset.kind=l?.type||tab;
    let html='',heading=t('repairs');
    if(mode==='list') {
      const records=R.levels.map(level=>R.restoreRun(book.records[level.id])).filter(Boolean),stars=records.reduce((n,r)=>n+R.stars(r),0);
      html=`<p class="repair-intro">${esc(t('repairsIntro'))}</p><p class="repair-collection">${esc(t('repairCollection',{done:records.length,stars}))}</p><div class="repair-tabs" role="group" aria-label="${esc(t('repairs'))}">${['pipe','water','balance'].map(type=>`<button type="button" data-repair-tab="${type}" aria-pressed="${tab===type}">${esc(kind({type}))}</button>`).join('')}</div>`;
      const list=R.levels.filter(level=>level.type===tab);
      html+=`<p class="repair-lock">${unlocked(list[0])?'':esc(t('repairLocked',{chapter:t({power:'stepPower',watered:'stepWater',bridgeOpen:'stepBridge'}[list[0].unlock])}))}</p><div class="repair-list">${list.map(level=>{const best=R.restoreRun(book.records[level.id]);return `<button type="button" data-level="${level.id}" aria-label="${esc(title(level))}" ${unlocked(level)?'':'disabled'}><span>${String(level.tier).padStart(2,'0')}</span><strong aria-hidden="true">${best?'★'.repeat(R.stars(best))+'☆'.repeat(3-R.stars(best)):'○ ○ ○'}</strong><small>${esc(best?t('repairBest',{moves:best.actions.length,stars:R.stars(best)}):t('repairNew'))}</small></button>`;}).join('')}</div>`;
      html+=`<div class="mix-entry">${button('mixes','mixes')}</div>`;
    }else if(mode==='mixes'){
      heading=t('mixes');html=`<p class="dialog-copy">${esc(t('mixIntro'))}</p><div class="mix-list">${['pipe','water','balance'].map(type=>{const level=R.get(book.mixes[type]||R.mixedId(type)),run=book.runs[level.id];return `<button type="button" data-mix-type="${type}" ${unlocked(level)?'':'disabled'}><strong>${esc(title(level))}</strong><span>${esc(unlocked(level)?run?t('mixResume',{moves:run.actions.length}):t('mixStart'):t('repairLocked',{chapter:t({power:'stepPower',watered:'stepWater',bridgeOpen:'stepBridge'}[level.unlock])}))}</span></button>`;}).join('')}</div><div class="repair-actions">${button('classic','repairBack')}</div>`;
    }else if(mode==='confirm'){
      heading=t('repairRestartTitle');html=`<p class="dialog-copy">${esc(t('repairRestartCopy'))}</p><div class="repair-actions">${button('cancel','cancel')}${button('restart','repairRetry')}</div>`;
    }else if(s&&unlocked(l)){
      heading=title(l);const done=R.solved(l,s.board),best=R.restoreRun(book.records[s.id]);
      const hintText=hint?t({pipe:'repairHintPipe',water:'repairHintWater',balance:'repairHintBalance'}[l.type],l.type==='pipe'?{index:hint[0]+1}:l.type==='water'?{from:letters[l.edges[hint[0]][0]],to:letters[l.edges[hint[0]][1]]}:{from:letters[hint[0]],to:letters[hint[1]]}):'';
      html=`<div class="repair-play"><div class="repair-instructions"><p>${esc(t({pipe:'repairPipeRule',water:'repairWaterRule',balance:'repairBalanceRule'}[l.type]))}</p><p class="repair-moves" aria-live="polite">${esc(t('repairMoves',{moves:s.actions.length,par:R.par(l)}))}</p><p class="repair-feedback" role="status">${esc(done?t('repairSolved',{stars:R.stars(s)}):[hintText,s.assisted?t('repairAssisted'):''].filter(Boolean).join(' · '))}</p>${best?`<p class="repair-best">${esc(t('repairBest',{moves:best.actions.length,stars:R.stars(best)}))}</p>`:''}<details class="repair-rules"><summary>${esc(t('help'))}</summary><p>${esc(t('repairStarRule'))}</p>${l.type==='pipe'?`<p>${esc(t('pipeFlow'))}</p>`:''}</details></div><div class="repair-board">${renderBoard(s,l)}</div><div class="repair-actions">${done?`${button('retry','repairRetry')}${button('next',l.mixed?'mixNext':'repairNext',l.mixed?l.tier===999999:s.id%6===5)}`:`${button('undo','undo',!s.actions.length)}${button('hint','repairHint')}${button('retry','restart')}`}${button('list',l.mixed?'mixes':'repairBack')}</div></div>`;
    }
    dialog.innerHTML=`<div class="dialog-heading"><div><span class="eyebrow">${esc(t('name'))}</span><h2 id="repairs-title">${esc(heading)}</h2></div><button type="button" class="icon-button" data-repair-action="close" aria-label="${esc(t('close'))}">×</button></div><div class="repair-content">${html}</div><div class="dialog-footer"><a href="${esc(I.withLanguage('../../games.html'))}">${esc(I.t('common.back'))}</a><span role="status">${esc(t(saved?'repairSaved':'saveFailed'))}</span></div>`;
    if(dialog.open&&active&&dialog.contains(active)===false){
      const selector=focusMove!==undefined?`[data-move="${focusMove}"]:not(:disabled)`:focusAction?`[data-repair-action="${focusAction}"]:not(:disabled)`:focusTab?`[data-repair-tab="${focusTab}"]`:null;
      (selector&&dialog.querySelector(selector)||dialog.querySelector('.repair-content button:not(:disabled)')||dialog.querySelector('[data-repair-action="close"]')).focus({preventScroll:true});
    }
  }
  function choose(id){const l=R.get(id);if(!l||!unlocked(l))return;book.current=book.runs[id]||R.fresh(id);book.runs[id]=book.current;tab=l.type;mode='play';hint=null;save();render();}
  dialog.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.repairTab){tab=b.dataset.repairTab;render();return;}
    if(b.dataset.level!==undefined){choose(Number(b.dataset.level));return;}
    if(b.dataset.mixType){const type=b.dataset.mixType;const level=R.get(book.mixes[type]||R.mixedId(type));if(!level||!unlocked(level))return;const id=book.mixes[type]||R.nextMixed(book,type);choose(id);return;}
    const s=book.current,l=s&&R.get(s.id),action=b.dataset.repairAction;
    if(action==='close'){dialog.close();return;}
    if(action==='mixes'||action==='classic'||action==='list'){mode=action==='mixes'||action==='list'&&l?.mixed?'mixes':'list';hint=null;render();return;}
    if(!s||!unlocked(l))return;
    if(action==='cancel')mode='play';
    if(action==='retry')mode='confirm';
    if(action==='restart'){book.current=R.fresh(s.id);book.runs[s.id]=book.current;mode='play';hint=null;}
    if(action==='next'){if(!R.solved(l,s.board))return;choose(l.mixed?R.nextMixed(book,l.type):s.id+1);return;}
    if(action==='undo'){R.undo(s);hint=null;}
    if(action==='hint'&&!R.solved(l,s.board)){hint=R.route(l,s.board)?.[0]||null;if(hint)s.assisted=true;}
    if(b.dataset.move!==undefined){
      const index=Number(b.dataset.move);let move=[index];
      if(l.type==='balance'){
        if(s.choice===null){s.choice=index;render();return;}
        if(s.choice===index){s.choice=null;render();return;}
        move=[s.choice,index].sort((a,z)=>a-z);
      }
      if(R.apply(s,move)){hint=null;R.record(book,s);}
    }
    save();render();
  });
  dialog.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;});
  window.addEventListener('boopland:languagechange',()=>{if(dialog.open)render();});
  return {open(){returnFocus=document.activeElement;mode='list';render();dialog.showModal();}};
};
