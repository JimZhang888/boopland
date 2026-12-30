(() => {
  'use strict';
  const E=window.TidalEngine,A=window.TidalArt,I=window.BooplandI18n,KEY='boopland-tidal-table-v1';
  const $=id=>document.getElementById(id),t=(key,values)=>I.t('tidal.'+key,values),esc=A.escape;
  let state,storageOkay=true,badSave=false;
  if(!window.BooplandProgress)return;
  const book=window.BooplandProgress();
  function readGame(){try {const raw=book.getItem(KEY);if(raw){state=E.validate(raw);badSave=!state;}else state=null;}catch{storageOkay=false;}}
  readGame();
  state=state||E.initial();
  let tool=null,selected=null,moveFrom=null,undo=[],modal=null,modalData=null,lastFocus=null;
  let progress=0,lastTime=0,paused=false,speed=1,lastGuest=0,frameId=0,toastTimer,sound=false,audio;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function save(passive=false){try{if(passive&&!book.canCheckpoint(KEY))return;book.setItem(KEY,JSON.stringify(state));storageOkay=true;}catch{storageOkay=false;}updateSave();}
  function updateSave(){$('save-state').textContent=t(storageOkay?'saved':'unsaved');$('save-state').title=t(storageOkay?'saved':'unsaved');}
  function soundNote(kind='build'){if(!sound||document.hidden)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const at=audio.currentTime;const notes=kind==='cash'?[659,880]:kind==='open'?[392,494,587]:kind==='end'?[523,659,784]:[440];notes.forEach((freq,i)=>{const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(0,at+i*.07);gain.gain.linearRampToValueAtTime(.045,at+i*.07+.012);gain.gain.exponentialRampToValueAtTime(.001,at+i*.07+.3);osc.connect(gain);gain.connect(audio.destination);osc.start(at+i*.07);osc.stop(at+i*.07+.32);});}catch{sound=false;updateSound();}}
  function updateSound(){$('sound').innerHTML=sound?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM16 8q5 4 0 8m3-11q8 7 0 14"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/></svg>';$('sound').setAttribute('aria-label',t(sound?'soundOn':'soundOff'));$('sound').setAttribute('aria-pressed',String(sound));}
  function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3400);}
  function transact(action,onSuccess){const previous=E.clone(state);const error=action();if(error){toast(t(error));return false;}undo.push(previous);if(undo.length>40)undo.shift();onSuccess?.();save();render();soundNote();return true;}
  function fitScene(){const el=$('scene'),svg=el.querySelector('svg');if(svg)svg.setAttribute('viewBox',el.clientWidth<600?(el.clientHeight/el.clientWidth>.9?'185 80 600 650':'185 170 600 400'):'60 68 870 590');}
  function scene(){const focusIndex=document.activeElement?.dataset?.cell;$('scene').innerHTML=A.scene(state,t,selected,tool,moveFrom);fitScene();if(focusIndex!==undefined)$('scene').querySelector(`[data-cell="${focusIndex}"]`)?.focus({preventScroll:true});if(state.phase==='service')drawService();}
  function render(){
    document.title=t('title')+' · Boopland';I.apply();updateSound();updateSave();
    $('day').textContent=t(state.endless?'endlessDay':'day',{n:state.day});for(const key of ['cash','fish','veg','rep'])$(key).textContent=state[key].toLocaleString(I.language);
    $('fish-icon').innerHTML=A.icon('fish');$('veg-icon').innerHTML=A.icon('veg');
    const w=E.weather(state),f=E.forecast(state),isPrep=state.phase==='prep';
    $('weather').innerHTML=`<b aria-hidden="true">${{sun:'☀',breeze:'≋',rain:'☂',golden:'☼',festival:'✳'}[w.id]}</b><div>${esc(t(w.id))}<small>${esc(t(w.id+'Desc'))}</small></div>`;
    $('goal').innerHTML=`<span aria-hidden="true">${E.medals(state).map(v=>v?'★':'☆').join('')}</span><span>${esc(t('goal'))}</span>`;
    $('recipes').innerHTML=E.RECIPES.map((r,i)=>`<button class="recipe ${state.recipe===i?'selected':state.side===i?'paired':''} ${w.favorite===i?'favorite':''}" data-recipe="${i}" aria-pressed="${state.recipe===i}" ${!isPrep||state.day<r.unlock?'disabled':''}>${A.icon(['rice','fishmeal','soup'][i],'food-icon')}<div><strong>${esc(t(['rice','fishmeal','soup'][i]))}</strong><small>${esc(state.day<r.unlock?t('unlock',{n:r.unlock}):t(['needVeg','needFish','needBoth'][i]))}</small></div><span class="recipe-price">${Math.round(r.price*[.85,1,1.25][state.price])}</span></button>`).join('');
    $('prices').innerHTML=['low','fair','high'].map((p,i)=>`<button data-price="${i}" class="${state.price===i?'selected':''}" aria-pressed="${state.price===i}" ${!isPrep?'disabled':''}>${esc(t(p))}</button>`).join('')+
      `<button id="duet" aria-label="${esc(t('duet'))}" title="${esc(t('duet'))}" aria-pressed="${state.side!=null}" ${isPrep?'':'disabled'}>${state.side!=null?'⇄':'＋'}</button>`;
    for(const key of ['fish','veg']){const b=$('buy-'+key);b.innerHTML=A.icon(key)+`<span>+6 · ${E.PRICES[key]} ◎</span>`;b.setAttribute('aria-label',t(key==='fish'?'fishStock':'vegStock')+' +6 · '+E.PRICES[key]+' '+t('cash'));b.disabled=!isPrep||state.cash<E.PRICES[key]||state[key]>54;}
    $('forecast-guests').textContent=f.served+' / '+f.demand;$('forecast-profit').textContent=(f.profit>=0?'+':'')+f.profit;$('forecast-profit').classList.toggle('money-negative',f.profit<0);$('forecast-quality').textContent=f.satisfaction+'%';$('forecast-mood').textContent=f.satisfaction>=85?'✧ ✧ ✧':f.satisfaction>=70?'✧ ✧':'✧';$('bottleneck').textContent=t('limit'+f.limit[0].toUpperCase()+f.limit.slice(1));
    $('open').disabled=state.phase==='service';$('open').innerHTML=`<span>${esc(t(state.phase==='report'?'report':state.phase==='ending'?'finalDay':'open'))}</span><span aria-hidden="true">☀</span>`;
    $('undo').disabled=!undo.length||!isPrep;$('undo').hidden=state.phase==='service';
    $('tip').textContent=moveFrom!==null?t('moving',{name:t(state.board[moveFrom].type)}):tool?t('placing',{name:t(tool)}):state.day===1&&!state.history.length?t('firstTip'):t('limit'+f.limit[0].toUpperCase()+f.limit.slice(1));
    $('tip').hidden=state.phase==='service';$('cancel-tool').hidden=!tool&&moveFrom===null;
    $('build-tools').innerHTML=Object.entries(E.BUILDINGS).map(([type,b])=>`<button class="tool ${tool===type?'selected':''}" data-tool="${type}" aria-pressed="${tool===type}" ${!isPrep||state.day<(b.unlock||1)?'disabled':''}>${A.icon(type)}<span><strong>${esc(t(type))}</strong><small>${state.day<(b.unlock||1)?esc(t('unlock',{n:b.unlock})):b.cost+' ◎'}</small></span></button>`).join('');
    $('service-overlay').hidden=state.phase!=='service';scene();if(modal)renderDialog();
  }
  function resetTools(){tool=null;selected=null;moveFrom=null;}
  function chooseCell(index){if(state.phase!=='prep')return;if(moveFrom!==null){transact(()=>E.move(state,moveFrom,index),resetTools);return;}if(tool){transact(()=>E.build(state,tool,index),()=>{selected=index;tool=null;});return;}selected=index;scene();if(state.board[index])showDialog('building',index);else toast(t('buildHint'));}
  function showDialog(kind,data){lastFocus=document.activeElement;modal=kind;modalData=data;renderDialog();if(!$('dialog').open)$('dialog').showModal();syncService();}
  function closeDialog(){const was=modal;modal=null;modalData=null;$('dialog').close();if(was==='welcome'&&state.first){
    if(storageOkay)readGame();
    state=state||E.initial();
    if(state.first){state.first=false;save();}
    render();
    if(state.phase==='report'||state.phase==='ending'){showDialog(state.phase);return;}
  }if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});syncService();}
  function action(label,fn,primary=false,disabled=false,id=''){const b=document.createElement('button');b.textContent=label;b.className=primary?'primary':'secondary';b.disabled=disabled;if(id)b.id=id;b.addEventListener('click',fn);$('dialog-actions').append(b);}
  function goalRows(){return ['goalGuests','goalRep','goalCash'].map((key,i)=>`<div class="detail-row"><span>${esc(t(key))}</span><strong>${[state.served+'/220',state.rep+'/90',state.cash+'/1200'][i]} ${E.medals(state)[i]?'★':'☆'}</strong></div>`).join('');}
  function overview(){return `<div class="dialog-stats"><div><strong>${state.served}</strong><small>${esc(t('served'))}</small></div><div><strong>${state.rep}</strong><small>${esc(t('reputation'))}</small></div><div><strong>${state.earned}</strong><small>${esc(t('totalRevenue'))}</small></div>`;}
  function renderDialog(){
    const content=$('dialog-content'),actions=$('dialog-actions');actions.replaceChildren();$('dialog-eyebrow').textContent=t('summer');let title='';
    if(modal==='welcome'){title=t('welcome');content.innerHTML=`<p>${esc(t('welcomeText'))}</p><div class="intro-steps">${[['table','stepBuild','stepBuildText'],['fishmeal','stepMenu','stepMenuText'],['lantern','stepOpen','stepOpenText']].map(([icon,head,desc])=>`<div>${A.icon(icon)}<strong>${esc(t(head))}</strong>${esc(t(desc))}</div>`).join('')}</div><p class="muted">${esc(t('goalDetail'))}</p>`;action(t('begin'),closeDialog,true,false,'begin');}
    else if(modal==='duet'){
      title=t('duet');
      const dish=i=>t(['rice','fishmeal','soup'][i]);
      $('dialog-eyebrow').textContent=dish(state.recipe);
      content.innerHTML='<p>'+esc(t('switchDish'))+'</p>';
      for(const i of [-1,0,1,2]){
        if(i===state.recipe||i>=0&&E.RECIPES[i].unlock>state.day)continue;
        const plan=E.clone(state);
        E.setSide(plan,i);
        const f=E.forecast(plan),selected=(state.side??-1)===i;
        const label=(selected?'✓ ':'')+(i<0?t('oneDish'):dish(i))+' · '+(f.counts?f.counts.join(' + '):f.served)+' · '+f.profit+' ◎';
        action(label,()=>{closeDialog();transact(()=>E.setSide(state,i));$('duet').focus({preventScroll:true})},selected,false,'pair-'+(i<0?'off':i));
      }
    }
    else if(modal==='help'){title=t('help');content.innerHTML=Array.from({length:6},(_,i)=>`<p>${esc(t('help'+(i+1)))}</p>`).join('');action(t('close'),closeDialog,true);}
    else if(modal==='goals'){title=t('goal');content.innerHTML=`<p>${esc(t('goalDetail'))}</p>${goalRows()}`;action(t('close'),closeDialog,true);}
    else if(modal==='building'){
      const b=state.board[modalData];if(!b){closeDialog();return;}title=t(b.type);$('dialog-eyebrow').textContent=t('level',{n:b.level});const n={table:b.level*2+2,kitchen:b.level*4+4,garden:b.level*2+1,dock:b.level*2+1,tea:b.level*6}[b.type];
      content.innerHTML=`<div class="dialog-art">${A.icon(b.type)}</div><p>${esc(t(b.type+'Desc',{n}))}</p>`;content.querySelector('.dialog-art svg').style.cssText='height:100%;width:100%';
      action(b.level===3?t('maxLevel'):t('upgrade',{n:E.upgradeCost(b)}),()=>{if(transact(()=>E.upgrade(state,modalData)))closeDialog();},true,b.level===3||state.cash<E.upgradeCost(b),'upgrade-building');
      action(t('move'),()=>{moveFrom=modalData;tool=null;closeDialog();render();},false,false,'move-building');
      action(t('sell',{n:Math.floor(E.invested(b)*.6)}),()=>{const index=modalData;closeDialog();transact(()=>E.sell(state,index));},false,false,'sell-building');
    }
    else if(modal==='report'){
      const f=state.history.at(-1);title=t('report');$('dialog-eyebrow').textContent=t('day',{n:state.day});
      content.innerHTML=`<p>${esc(t(f.satisfaction>=85?'reportGood':'reportOkay'))}</p><div class="dialog-stats"><div><strong>${f.served}</strong><small>${esc(t('served'))}</small></div><div><strong>${f.satisfaction}%</strong><small>${esc(t('satisfaction'))}</small></div><div><strong>${state.rep}</strong><small>${esc(t('reputation'))}</small></div></div><div class="receipt">${[['foodIncome',f.food],['tips',f.tips],['teaIncome',f.tea],['upkeep',-f.upkeep],['bonus',f.bonus],['net',f.profit]].map(([key,n])=>`<div><span>${esc(t(key))}</span><b>${n>0?'+':''}${n} ◎</b></div>`).join('')}</div>`;
      if(f.counts)content.insertAdjacentHTML('afterbegin','<p id="mix-receipt">'+
        [f.recipe,f.side].map((i,j)=>esc(t(['rice','fishmeal','soup'][i]))+' × '+f.counts[j]).join(' · ')+'</p>');
      action(t(state.day===14&&!state.endless?'finalDay':'next'),nextDay,true,false,'next-day');
    }
    else if(modal==='ending'){
      title=t('ending');content.innerHTML=`<div class="medals" aria-label="${E.medals(state).filter(Boolean).length} / 3">${E.medals(state).map(v=>`<span class="${v?'':'empty'}">★</span>`).join('')}</div><p>${esc(t('endingText',{n:state.served}))}</p>${goalRows()}`;
      action(t('continue'),()=>{closeDialog();E.continueGame(state);undo=[];save();render();},true,false,'continue-game');action(t('restart'),()=>showDialog('restart'),false,false,'restart');
    }
    else if(modal==='journal'){
      title=t('journal');content.innerHTML=overview()+`<p>${esc(t('history'))}</p>`+(state.history.length?`<div class="history-chart" role="img" aria-label="${esc(state.history.slice(-14).map(f=>t('day',{n:f.day})+': '+f.revenue).join(', '))}">${state.history.slice(-14).map(f=>`<i title="${f.day}: ${f.revenue}" style="height:${Math.max(3,f.revenue/Math.max(...state.history.slice(-14).map(x=>x.revenue),1)*90)}px"></i>`).join('')}</div>`:`<p class="muted">${esc(t('noHistory'))}</p>`)+`<p class="muted">${esc(t('rescueHint'))}</p>`;
      if(state.phase==='prep'&&state.cash<24&&state.rescues<2)action(t('rescue'),()=>{transact(()=>E.rescue(state));closeDialog();},true,false,'rescue');
      action(t('restart'),()=>showDialog('restart'),false,false,'restart');action(t('close'),closeDialog,true);
    }
    else if(modal==='restart'){title=t('restartTitle');content.innerHTML=`<p>${esc(t('restartText'))}</p>`;action(t('keep'),closeDialog);action(t('confirm'),()=>{closeDialog();cancelAnimationFrame(frameId);state=E.initial();undo=[];resetTools();progress=0;save();render();showDialog('welcome');},true,false,'confirm-restart');}
    $('dialog-title').textContent=title;
  }
  function nextDay(){closeDialog();const oldFish=state.fish,oldVeg=state.veg;E.next(state);undo=[];resetTools();save();render();if(state.phase==='ending'){showDialog('ending');soundNote('end');}else toast(t(state.day===4?'unlockSoup':state.day===5?'unlockTea':'harvest',{fish:state.fish-oldFish,veg:state.veg-oldVeg}));}
  function beginService(){if(state.phase==='report'){showDialog('report');return;}if(state.phase==='ending'){showDialog('ending');return;}const error=E.open(state);if(error){toast(t(error));if(state.cash<24&&state.rescues<2)showDialog('journal');return;}resetTools();undo=[];progress=0;lastGuest=0;lastTime=0;paused=false;speed=1;save();render();soundNote('open');syncService();}
  function drawService(){const f=E.forecast(state),n=Math.min(f.served,Math.max(1,Math.floor(progress*f.served)+1));$('service-label').textContent=t('serving',{n,total:f.served});$('service-progress').style.width=Math.round(progress*100)+'%';$('pause').textContent=t(paused?'resume':'pause');$('pause').setAttribute('aria-pressed',String(paused));$('speed').textContent=speed===1?'2×':'1×';const art=$('guests-art');if(art)art.innerHTML=A.guests(state,progress);const smoke=$('smoke-art');if(smoke&&!smoke.children.length)smoke.innerHTML=A.smoke(state);if(n>lastGuest){lastGuest=n;if(n>1){soundNote('cash');if(!reduceMotion){const el=document.createElement('span');el.className='float';const side=f.counts&&((n%2===0&&n/2<=f.counts[1])||Math.ceil(n/2)>f.counts[0]);el.textContent='+'+(side?f.sidePrice:f.unit)+' ◎';el.style.left=(42+(n%4)*7)+'%';$('float-layer').append(el);setTimeout(()=>el.remove(),1700);}}}}
  function syncService(){
  if(frameId)cancelAnimationFrame(frameId);
  frameId=0;
  lastTime=0;
  const playing=state.phase==='service'&&!paused&&!document.hidden&&!$('dialog').open;
  $('scene').classList.toggle('service-paused',state.phase==='service'&&!playing);
  if(playing)frameId=requestAnimationFrame(animateService);
}
function animateService(time){
  frameId=0;
  if(state.phase!=='service'||paused||document.hidden||$('dialog').open)return;
  const dt=lastTime?Math.min(.07,(time-lastTime)/1000):0;
  lastTime=time;
  progress=Math.min(1,progress+dt*speed/16);
  drawService();
  if(progress>=1)finishService();
  else frameId=requestAnimationFrame(animateService);
}
  function finishService(){if(state.phase!=='service')return;cancelAnimationFrame(frameId);frameId=0;E.settle(state);$('float-layer').replaceChildren();save(true);render();soundNote('end');showDialog('report');}
  $('build-tools').addEventListener('click',event=>{const b=event.target.closest('[data-tool]');if(!b||b.disabled)return;tool=tool===b.dataset.tool?null:b.dataset.tool;selected=null;moveFrom=null;render();});
  $('scene').addEventListener('click',event=>{const cell=event.target.closest('[data-cell]');if(cell)chooseCell(Number(cell.dataset.cell));});
  $('scene').addEventListener('keydown',event=>{if(event.altKey||event.ctrlKey||event.metaKey)return;const cell=event.target.closest('[data-cell]');if(!cell)return;const n=Number(cell.dataset.cell),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[event.key];if(delta!==undefined){event.preventDefault();const next=Math.max(0,Math.min(19,n+delta));cell.tabIndex=-1;const target=$('scene').querySelector(`[data-cell="${next}"]`);target.tabIndex=0;target.focus();}else if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();if(!event.repeat)chooseCell(n);}});
  $('recipes').addEventListener('click',event=>{const b=event.target.closest('[data-recipe]');if(b&&!b.disabled)transact(()=>E.setMenu(state,Number(b.dataset.recipe),state.price));});
  $('prices').addEventListener('click',event=>{if(event.target.closest('#duet')&&state.phase==='prep')return showDialog('duet');const b=event.target.closest('[data-price]');if(b&&!b.disabled)transact(()=>E.setMenu(state,state.recipe,Number(b.dataset.price)));});
  for(const key of ['fish','veg'])$('buy-'+key).addEventListener('click',()=>transact(()=>E.buy(state,key)));
  $('undo').addEventListener('click',()=>{if(state.phase!=='prep'||!undo.length)return;state=undo.pop();resetTools();save();render();});
  $('cancel-tool').addEventListener('click',()=>{resetTools();render();});$('open').addEventListener('click',beginService);
  $('pause').addEventListener('click',()=>{paused=!paused;drawService();syncService();});$('speed').addEventListener('click',()=>{speed=speed===1?2:1;drawService();});$('finish').addEventListener('click',finishService);
  $('help').addEventListener('click',()=>showDialog('help'));$('journal').addEventListener('click',()=>showDialog('journal'));$('goal').addEventListener('click',()=>showDialog('goals'));$('close-dialog').addEventListener('click',closeDialog);
  $('dialog').addEventListener('cancel',event=>{event.preventDefault();closeDialog();});$('dialog').addEventListener('click',event=>{if(event.target===$('dialog')){const r=$('dialog').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog();}});
  $('sound').addEventListener('click',()=>{sound=!sound;updateSound();if(sound)soundNote('open');else audio?.suspend();});
  document.addEventListener('visibilitychange',()=>{syncService();if(document.hidden)audio?.suspend();else if(sound&&audio?.state==='suspended')audio.resume().catch(()=>{});});
  document.addEventListener('keydown',event=>{if(event.altKey||event.ctrlKey||event.metaKey)return;if(event.key==='Escape'&&!$('dialog').open){resetTools();render();}if(event.code==='Space'&&!event.repeat&&!$('dialog').open&&!event.target.closest('button,a,input,select,[data-cell]')){event.preventDefault();if(state.phase==='service'){paused=!paused;drawService();syncService();}else beginService();}});
  new ResizeObserver(fitScene).observe($('scene'));
  window.addEventListener('boopland:languagechange',render);
  window.TidalGame=Object.freeze({getState:()=>E.clone(state),getProgress:()=>({progress,paused,speed}),storageKey:KEY});
  render();if(badSave)toast(t('badSave'));if(state.phase==='service'){syncService();}else if(state.phase==='report')showDialog('report');else if(state.phase==='ending')showDialog('ending');else if(state.first)showDialog('welcome');
})();
