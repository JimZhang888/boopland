/* Commissions use their own save slot; opening, retrying or leaving keeps the journey. */
window.mountClockworkRepairs = function(getFlags) {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const extraText = {
    scales: [
      "水砝码",
      "Water weights",
      "水のおもり",
      "물 추",
      "Poids à eau",
      "Wasserwaage",
      "Pesas de agua",
      "Pesos de água",
      "Cân nước",
      "Su terazisi",
      "Timbangan air",
      "水砝碼",
      "Весы с водой",
      "Pesi ad acqua",
    ],
    scaleRules: [
      "互换砝码来改变箭头。沿箭头将 1 格水从重砝码送向轻砝码，每罐最多 4 格。让每罐都有水，且两边的（砝码＋水）× 力臂之和相等。",
      "Swap weights to change the arrows. Move one water unit from a heavier weight to a lighter one (max 4 per tank). Keep water in every tank and balance the sums of (weight + water) × arm.",
      "重りを交換して矢印を変え、重い方から軽い方へ水を1ずつ移そう（上限4）。全ての槽に水を入れ、左右の（重り＋水）×腕の長さの合計をそろえよう。",
      "추를 교환해 화살표를 바꾸고 무거운 추에서 가벼운 추로 물을 한 칸씩 옮기세요(최대 4칸). 모든 통에 물을 담고 양쪽의 (추 + 물) × 거리의 합을 맞추세요.",
      "Permutez les poids pour changer les flèches. Transférez une unité d’eau du poids lourd au léger (max. 4). Mettez de l’eau dans chaque bac et égalisez les sommes de (poids + eau) × bras.",
      "Tausche Gewichte, um die Pfeile zu ändern. Leite je 1 Wasser vom schweren zum leichten Gewicht (max. 4). Fülle jeden Tank und gleiche die Summen aus (Gewicht + Wasser) × Hebelarm an.",
      "Intercambia pesas para cambiar las flechas. Pasa una unidad de agua de la pesa mayor a la menor (máx. 4). Deja agua en cada tanque e iguala las sumas de (pesa + agua) × brazo.",
      "Troque pesos para mudar as setas. Mova 1 unidade de água do peso maior para o menor (máx. 4). Deixe água em cada tanque e iguale as somas de (peso + água) × braço.",
      "Đổi chỗ quả cân để đổi mũi tên. Chuyển 1 đơn vị nước từ cân nặng sang cân nhẹ (tối đa 4). Mỗi bể phải có nước và tổng (cân + nước) × cánh tay đòn hai bên bằng nhau.",
      "Okları değiştirmek için ağırlıkları takas et. Ağırdan hafife 1 birim su aktar (en fazla 4). Her kapta su olsun ve (ağırlık + su) × kol toplamları eşitlensin.",
      "Tukar beban untuk mengubah panah. Pindahkan 1 air dari beban berat ke ringan (maks. 4). Sisakan air di tiap tangki dan samakan jumlah (beban + air) × lengan di kedua sisi.",
      "互換砝碼來改變箭頭。沿箭頭將 1 格水從重砝碼送向輕砝碼，每罐最多 4 格。讓每罐都有水，且兩邊的（砝碼＋水）× 力臂之和相等。",
      "Меняй гири местами, чтобы менять стрелки. Перелей 1 меру воды от тяжёлой гири к лёгкой (макс. 4). Вода нужна в каждом баке. Уравняй суммы (гиря + вода) × плечо.",
      "Scambia i pesi per cambiare le frecce. Sposta 1 unità d’acqua dal peso maggiore al minore (max 4). Lascia acqua in ogni vasca e pareggia le somme di (peso + acqua) × braccio.",
    ],
    clock: ["水力钟 · 连环委托","Water clock","水時計の連作","물시계 수리","Horloge à eau","Wasseruhr","Reloj de agua","Relógio de água", "Đồng hồ nước", "Su saatleri", "Jam air", "水力鍾 · 連環委託", "Водные часы", "Orologio ad acqua"],
    outlet: ["A 罐的 {n} 格水挂在哪侧？选择后交换砝码，可以撤销重选。","Which side gets tank A’s {n} units? Swap weights or undo to reroute.","A の水 {n} をどちら側へ？重りを交換。戻して変更可能。","A의 물 {n}칸을 어느 쪽에 걸까요? 추를 바꾸거나 취소하세요.","Quel côté reçoit les {n} unités du bac A ? Échangez les poids ou annulez.","Auf welche Seite kommen {n} Einheiten aus A? Gewichte tauschen oder zurück.","¿Qué lado recibe las {n} unidades de A? Intercambia pesos o deshaz.","Qual lado recebe {n} unidades de A? Troque os pesos ou desfaça.", "Đội nào sẽ có {n} xe tăng của xe A? Thay đổi trọng lượng hoặc hủy để chuyển hướng.", "Hangi taraf A tankı'nın {n}'sini alacak? Ağırlıkları değiştir veya geri al.", "Bagian mana yang mendapatkan tank A {n} unit? Tukar berat atau batalkan untuk mengganti rute.", "A 罐的 {n} 格水掛在哪側？選擇後交換砝碼，可以復原重選。", "Какая сторона получит {n} единицы танка А? Обмен весов или отменить, чтобы перенаправить.", "Quale lato ottiene le {n} unità del carro A? Scambia pesi o annulla per reindirizzare."],
    load: ["{side}额外加 {n}。交换两枚砝码让两侧相等。","{side} +{n}. Swap weights to balance.","{side}に +{n}。重りを入れ替えて水平に。","{side} +{n}. 추를 바꿔 균형을 맞추세요.","{side} +{n}. Équilibrez les poids.","{side} +{n}. Gewichte zum Ausgleich tauschen.","{side} +{n}. Intercambia pesos para equilibrar.","{side} +{n}. Troque pesos para equilibrar.", "{side} +{n}. Thay đổi trọng lượng để cân bằng.", "{side} +{n}. Ağırlıkları değiştirerek dengeyi sağla.", "{side} +{n}. Tukar berat untuk keseimbangan.", "{side}額外加 {n}。交換兩枚砝碼讓兩側相等。", "{side} +{n}. Поменяйте веса, чтобы сбалансировать.", "{side} +{n}. Scambia i pesi per bilanciare."]
  };
  BooplandI18n.register('clockwork-townPlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('clockwork-townPlus.' + key, args);

  const R=window.ClockworkRepairs,E=window.ClockworkTown,I=window.BooplandI18n;
  const t=(k,v)=>I.t('clockwork.'+k,v),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key='boopland-clockwork-town-repairs-v1',letters='ABCDEF';
  let book=R.restore(null),saved=true,mode='list',tab='pipe',hint=null,returnFocus=null;
  try{book=R.restore(pageStorage().getItem(key));}catch{saved=false;}
  if(book.current)tab=R.get(book.current.id).type;
  const dialog=document.createElement('dialog');dialog.id='repairs-dialog';dialog.setAttribute('aria-labelledby','repairs-title');document.body.append(dialog);
  const kind=l=>t({pipe:'repairPipe',water:'repairWater',balance:'repairBalance'}[l.type]);
  const title=l=>t(l.mixed?'mixTitle':'repairTitle',{kind:kind(l),number:l.tier});
  const unlocked=l=>!!getFlags()[l.unlock];
  const button=(action,label,disabled=false)=>`<button type="button" data-repair-action="${action}" ${disabled?'disabled':''}>${esc(t(label))}</button>`;
  function save(){try{pageStorage().setItem(key,R.serialize(book));saved=true;}catch{saved=false;}}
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
  const clockKey=key+'-water-clock';
  let clocks=[R.cascade(0),R.cascade(1)],routeIndex=0,choice=null,clockHint='',medals=[0,0];
  try{
    const data=JSON.parse(pageStorage().getItem(clockKey));
    clocks=clocks.map((c,i)=>R.cascade(i,data?.trails?.[i])||c);
    medals=medals.map((_,i)=>Number.isInteger(data?.best?.[i])&&data.best[i]>0?data.best[i]:0);
  }catch{}
  function storeClocks(){
    try { pageStorage().setItem(clockKey,JSON.stringify({trails:clocks.map(c=>c.trail),best:medals})); }
    catch { saved=false; }
  }
  function waterClock(){
    const c=clocks[routeIndex],{stage,board,l}=c;
    const tab=(i)=>'<button data-clock="'+i+'" aria-pressed="'+(routeIndex===i)+'">'+letters[i]+' · '+(medals[i]?'✓ '+medals[i]:'○')+'</button>';
    let body='<div class="repair-actions">'+tab(0)+tab(1)+'<button data-repair-action="pressure">'+esc(plus('scales'))+'</button></div><p class="repair-collection">'+
      [t('repairPipe'),t('repairWater'),t('repairBalance')].map((v,i)=>(stage>[0,1,3][i]?'✓ ':'')+esc(v)).join(' → ')+'</p>';
    if(stage===2){
      body+='<p class="dialog-copy">'+esc(plus('outlet',{n:board[0]}))+'</p><div class="repair-actions">'+
        button('feed-left','repairSideLeft')+button('feed-right','repairSideRight')+'</div>';
    } else if(stage===4){
      body+='<p class="repair-collection">✓ '+esc(t('repairMoves',{moves:c.steps,par:c.par}))+'</p>';
    } else {
      const note=stage===3?plus('load',{n:l.waterLeft||l.waterRight,side:t(c.side?'repairSideRight':'repairSideLeft')}):t(stage?'repairWaterRule':'repairPipeRule');
      body+='<p class="dialog-copy">'+esc(note)+'</p><div class="repair-board">'+renderBoard({board,choice},l)+'</div>';
    }
    const feedback=clockHint?esc(t(['repairHintPipe','repairHintWater',null,'repairHintBalance'][stage],clockHint)):'';
    return body+'<p class="repair-feedback" role="status">'+(feedback?c.steps+' · '+feedback:'')+'</p><div class="repair-actions">'+
      button('undo','undo',!c.trail.length)+button('hint','repairHint',stage===2||stage===4)+
      button('fresh-clock','repairRetry',!c.trail.length)+button('classic','repairBack')+'</div>';
  }
  function tickClock(b,action){
    const c=clocks[routeIndex],{stage,board,l}=c;
    let trail=c.trail.slice();
    clockHint='';
    if(b.dataset.clock!==undefined)routeIndex=Number(b.dataset.clock);
    else if(action==='undo')trail.pop();
    else if(action==='fresh-clock')trail=[];
    else if(action==='hint'){
      const m=R.route(l,board)?.[0];
      if(m)clockHint=stage===0?{index:m[0]+1}:stage===1?{from:letters[l.edges[m[0]][0]],to:letters[l.edges[m[0]][1]]}:{from:letters[m[0]],to:letters[m[1]]};
    }else if(stage===2)trail.push(action==='feed-left'?0:1);
    else if(b.dataset.move!==undefined){
      const i=Number(b.dataset.move);
      if(stage===3&&choice===null){choice=i;render();return;}
      trail.push(stage===3?[choice,i].sort((a,b)=>a-b):[i]);
    }
    choice=null;
    const next=R.cascade(c.path,trail);
    if(next){
      clocks[c.path]=next;
      if(next.stage===4)medals[c.path]=Math.min(medals[c.path]||Infinity,next.steps);
    }
    storeClocks();render();
  }
  const scaleKey=key+'-pressure-v1';
  let scale=0,selected=null,advice=null;
  const drafts=Array.from({length:R.scaleCount},()=>[]);
  try{
    const data=JSON.parse(pageStorage().getItem(scaleKey));
    if(R.pressure(data?.scale))scale=data.scale;
    drafts.forEach((_,i)=>{
      const trail=data?.drafts?.[i];
      if(Array.isArray(trail)&&R.pressure(i,trail))drafts[i]=trail;
    });
  }catch{}
  function scaleBoard(){
    const trail=drafts[scale], s=R.pressure(scale,trail);
    const tabs=drafts.map((a,i)=>`<button data-scale="${i}" aria-pressed="${scale===i}">${i+1}${R.pressure(i,a).done?' ✓':''}</button>`).join('');
    const weights=s.weights.map((v,i)=>`<button data-weight="${i}" aria-pressed="${selected===i}" ${s.done?'disabled':''}>
      <small>${letters[i]} ×${Math.abs(s.arms[i])}</small><b>${v}</b>
      <span style="--fill:${s.water[i]*25}%">+ ${s.water[i]}</span></button>`).join('');
    const valves=s.valves.map(({a,b,open},i)=>`<button data-valve="${i}" ${!open||s.done?'disabled':''}>${letters[a]} → ${letters[b]}</button>`).join('');
    const pair=Array.isArray(advice), valve=s.valves[advice];
    const tip=advice===null?'':t(pair?'repairHintBalance':'repairHintWater',
      {from:letters[pair?advice[0]:valve.a],to:letters[pair?advice[1]:valve.b]});
    return `<div class="repair-tabs">${tabs}</div><p class="dialog-copy">${esc(plus('scaleRules'))}</p>
      <p class="balance-readout" role="status">${s.done?'✓ ':''}${esc(t('balanceReadout',s.load))}</p>
      <div class="water-weights">${weights}</div><div class="repair-transfers">${valves}</div>
      <p class="repair-feedback" role="status">${esc(t('repairMoves',{moves:trail.length,par:scale+3}))} ${esc(tip)}</p>
      <div class="repair-actions">${button('undo','undo',!trail.length)}${button('hint','repairHint',s.done)}
        ${button('retry','repairRetry',!trail.length)}${button('classic','repairBack')}</div>`;
  }
  function tickScale(b,action){
    const trail=drafts[scale],s=R.pressure(scale,trail);
    let move=null;
    advice=null;
    if(b.dataset.scale!==undefined)scale=Number(b.dataset.scale);
    else if(action==='undo')trail.pop();
    else if(action==='retry')trail.length=0;
    else if(action==='hint')advice=R.pressureHint(s);
    else if(b.dataset.valve!==undefined)move=Number(b.dataset.valve);
    else if(b.dataset.weight!==undefined){
      const i=Number(b.dataset.weight);
      if(selected===null){selected=i;render();return;}
      move=[selected,i].sort((a,b)=>a-b);
    }
    selected=null;
    if(move!==null&&trail.length<1024&&R.adjust(s,move))trail.push(move);
    try{pageStorage().setItem(scaleKey,JSON.stringify({scale,drafts}));saved=true;}catch{saved=false;}
    render();
  }
  function render(){
    const active=document.activeElement,focusMove=active?.dataset.move,focusAction=active?.dataset.repairAction,focusTab=active?.dataset.repairTab;
    const s=book.current,l=s&&R.get(s.id);
    const keepScaleScroll=mode==='pressure' && dialog.dataset.view==='pressure'
      ? dialog.querySelector('.repair-content')?.scrollTop : 0;
    dialog.dataset.view=mode;dialog.dataset.kind=l?.type||tab;
    let html='',heading=t('repairs');
    if(mode==='list') {
      const records=R.levels.map(level=>R.restoreRun(book.records[level.id])).filter(Boolean),stars=records.reduce((n,r)=>n+R.stars(r),0);
      html=`<p class="repair-intro">${esc(t('repairsIntro'))}</p><p class="repair-collection">${esc(t('repairCollection',{done:records.length,stars}))}</p><div class="repair-tabs" role="group" aria-label="${esc(t('repairs'))}">${['pipe','water','balance'].map(type=>`<button type="button" data-repair-tab="${type}" aria-pressed="${tab===type}">${esc(kind({type}))}</button>`).join('')}</div>`;
      const list=R.levels.filter(level=>level.type===tab);
      html+=`<p class="repair-lock">${unlocked(list[0])?'':esc(t('repairLocked',{chapter:t({power:'stepPower',watered:'stepWater',bridgeOpen:'stepBridge'}[list[0].unlock])}))}</p><div class="repair-list">${list.map(level=>{const best=R.restoreRun(book.records[level.id]), summary=best?t('repairBest',{moves:best.actions.length,stars:R.stars(best)}):t('repairNew');return `<button type="button" data-level="${level.id}" aria-label="${esc(title(level)+' · '+summary)}" ${unlocked(level)?'':'disabled'}><span>${String(level.tier).padStart(2,'0')}</span><strong aria-hidden="true">${best?'★'.repeat(R.stars(best))+'☆'.repeat(3-R.stars(best)):'○ ○ ○'}</strong><small>${esc(best?t('repairBestMoves',{moves:best.actions.length}):summary)}</small></button>`;}).join('')}</div>`;
      html+=`<div class="mix-entry"><button id="water-clock" data-repair-action="cascade">⚙ ${esc(plus('clock'))} · ${medals.filter(Boolean).length}/2</button>${button('mixes','mixes')}</div>`;
    }else if(mode==='pressure'){
      heading=plus('scales');html=scaleBoard();
    }else if(mode==='cascade'){
      heading=plus('clock');html=waterClock();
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
    if(keepScaleScroll)dialog.querySelector('.repair-content').scrollTop=keepScaleScroll;
    if(dialog.open&&active&&dialog.contains(active)===false){
      const field=['weight','valve','scale'].find(k=>active.dataset[k]!==undefined);
      const selector=field?`[data-${field}="${active.dataset[field]}"]:not(:disabled)`:focusMove!==undefined?`[data-move="${focusMove}"]:not(:disabled)`:focusAction?`[data-repair-action="${focusAction}"]:not(:disabled)`:focusTab?`[data-repair-tab="${focusTab}"]`:null;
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
    if(action==='cascade'){choice=null;clockHint='';mode='cascade';render();return;}
    if(action==='pressure'){selected=advice=null;mode='pressure';render();return;}
    if(mode==='pressure'){tickScale(b,action);return;}
    if(mode==='cascade'){tickClock(b,action);return;}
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
