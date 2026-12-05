(function(root){
  'use strict';
  const J=root.ClockworkJourney;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const letters='ABCDEF',arrows=['↑','→','↓','←'],symbols=['symbolLeaf','symbolBell','symbolStar','symbolMoon'];
  function render(s,mode,{t,A,P,statusKey}){
    const l=J.get(s.room);if(!l)return null;
    const r=J.run(s,l),p=J.puzzle(l,r),done=s.flags[J.flag(l.id)];
    const btn=(id,key)=>`<button type="button" class="secondary" data-dialog-action="${id}">${esc(t(key))}</button>`;
    const note=()=>`<div class="journey-note"><span class="small-label">${esc(t('jTarget'))}</span>${p.type==='sequence'?`<div class="journey-symbols">${p.target.map(i=>`<span>${A.symbol(i)}<small>${esc(t(symbols[i]))}</small></span>`).join('')}</div>`:p.target?`<div class="journey-target">${p.target.map(v=>`<span>${p.type==='coupled'?arrows[v]:p.type==='lights'?'●':v}</span>`).join('')}</div>`:`<p>${esc(t('jRule_'+p.type))}</p>`}</div>`;
    const moveLabel=move=>p.type==='water'?t('transferLabel',{from:letters[p.edges[move[0]][0]],to:letters[p.edges[move[0]][1]]}):p.type==='balance'?t('jSwap',{from:letters[move[0]],to:letters[move[1]]}):p.type==='order'?t('jSwap',{from:move[0]+1,to:move[0]+2}):p.type==='sequence'?t('jPress',{index:t(symbols[move[0]])}):t('jPress',{index:p.type==='coupled'?letters[move[0]]:move[0]+1});
    if(mode==='hint'){
      const stage=J.stage(s),level=s.hints[s.room+':'+r.phase+':'+stage]||1;
      let text=done?t('jRestored'):!r.taken?t(l.high?'jHigh':'jNeedPart'):!r.installed?t('jPartReady'):t('jRule_'+p.type);
      if(level>=2&&r.installed&&!done){const path=J.route(p,r.board);if(path?.length)text=t('jHintMove',{move:moveLabel(path[0])});}
      return {title:t('hint'),html:`<p class="hint-stage">${esc(t('hintLevel',{level}))}</p><p class="dialog-copy">${esc(text)}</p><div class="dialog-actions">${btn('close','continue')}${level<2?btn('hint','moreHint'):''}</div>`};
    }
    if(mode==='journeyNeed')return {title:t(l.id),html:`<div class="hint-illustration">${A.icon(l.icon)}</div><p class="dialog-copy">${esc(t(r.taken?'jPartReady':l.high?'jHigh':'jNeedPart'))}</p><div class="dialog-actions">${r.taken?btn('journeyInstall','jInstall'):btn('close','keepLooking')}${btn('hint','hint')}</div>`};
    if(mode==='journeyClue')return {title:t('jClue'),html:`<p class="dialog-copy">${esc(t('jRule_'+p.type))}</p>${note()}<div class="dialog-actions">${btn(r.installed&&!done?'journeyOpen':'close',r.installed&&!done?'jMachine':'continue')}</div>`};
    if(mode==='journeyDone'){
      const next=J.levels[J.levels.indexOf(l)+1];
      return {title:t(l.id),html:`<div class="hint-illustration">${A.icon(l.icon)}</div><p class="dialog-copy">${esc(t('jRestored'))}</p><div class="dialog-actions">${next?btn('go-'+next.id,next.id):''}${btn('close','continue')}</div>`};
    }
    if(mode!=='journeyPuzzle')return null;
    const move=(i,body,extra='',label=moveLabel([i]))=>`<button type="button" data-puzzle="journeyMove" data-index="${i}" aria-label="${esc(label)}" ${extra}>${body}</button>`;
    let board='';
    if(p.type==='coupled')board=`<div class="journey-dials">${r.board.map((v,i)=>move(i,`<small>${letters[i]}</small><b>${arrows[v]}</b>`)).join('')}</div>`;
    if(p.type==='pipe')board=`<div class="journey-pipes"><span class="pipe-end source" aria-hidden="true">→</span>${r.board.map((v,i)=>move(i,`${P.pipe(v)}<small>${i+1}${p.locked?.includes(i)?' ●':''}</small>`,p.locked?.includes(i)?'disabled':'')).join('')}<span class="pipe-end sink" aria-hidden="true">→</span></div>`;
    if(p.type==='water')board=`<div class="journey-tanks">${r.board.map((v,i)=>`<div class="water-column"><strong>${letters[i]} <small>(${p.caps[i]})</small></strong><div class="water-meter" role="img" aria-label="${esc(t('waterLabel',{tank:letters[i],value:v,target:p.target[i]}))}"><div class="water-fill" style="height:${100*v/p.caps[i]}%"></div><span class="water-target" style="bottom:${100*p.target[i]/p.caps[i]}%"></span></div><span>${v} / ${p.target[i]}</span></div>`).join('')}</div><div class="journey-transfers">${p.edges.map(([a,z],i)=>move(i,letters[a]+' → '+letters[z],!r.board[a]||r.board[z]===p.caps[z]?'disabled':'')).join('')}</div>`;
    if(p.type==='balance'){
      board=`<p class="balance-readout" role="status">${esc(t('balanceReadout',J.torque(p,r.board)))}</p><div class="journey-scales">${[0,1].map(side=>`<section><p>${esc(t(side?'repairSideRight':'repairSideLeft'))}</p><div class="journey-weights">${r.board.map((v,i)=>Math.sign(p.arms[i])===(side?1:-1)?move(i,`<small>${letters[i]} ×${Math.abs(p.arms[i])}</small><strong>${v}</strong>`,`aria-pressed="${r.choice===i}"`,t('weightLabel',{slot:letters[i],value:v,distance:Math.abs(p.arms[i])})): '').join('')}</div></section>`).join('')}</div>`;
    }
    if(p.type==='order')board=`<div class="journey-order" aria-label="${esc(t('jCurrent'))}">${r.board.map(v=>`<span>${v}</span>`).join('')}</div><div class="journey-swaps">${r.board.slice(1).map((_,i)=>move(i,`${i+1} ↔ ${i+2}`)).join('')}</div>`;
    if(p.type==='lights')board=`<div class="journey-lights">${r.board.map((v,i)=>move(i,`<span aria-hidden="true">${v?'✦':'○'}</span><small>${i+1}</small>`,`aria-pressed="${!!v}"`)).join('')}</div>`;
    if(p.type==='sequence')board=`<div class="journey-entry">${p.target.map((_,i)=>`<span>${r.board[i]===undefined?'·':A.symbol(r.board[i])}</span>`).join('')}</div><div class="journey-keys">${symbols.map((key,i)=>move(i,`${A.symbol(i)}<small>${esc(t(key))}</small>`)).join('')}</div>`;
    const tools=`<div class="journey-actions">${btn('journeyUndo','undo').replace('<button ','<button '+(r.undo.length?'':'disabled '))}${btn('journeyReset','resetPuzzle')}${btn('journeyNote','jClue')}${btn('hint','hint')}</div>`;
    return {title:t(l.id),phase:l.phases?t('jPhase',{phase:r.phase+1}):'',html:`<div class="journey-puzzle" data-kind="${p.type}"><div class="journey-instructions"><p class="dialog-copy">${esc(t('jRule_'+p.type))}</p>${!['water','balance','pipe'].includes(p.type)&&(p.type!=='sequence'||r.clue)?note():''}${statusKey==='signalWrong'?`<p role="status">${esc(t('signalWrong'))}</p>`:''}</div><div class="journey-board">${board}</div>${tools}</div>`};
  }
  root.ClockworkJourneyUI={render};
})(window);
