(() => {
  'use strict';
  const E=window.PaperWardrobe,A=window.WardrobeArt,I=window.BooplandI18n;
  const $=id=>document.getElementById(id),t=(key,values)=>I.t('wardrobe.'+key,values),name=id=>t('item_'+id),taskName=id=>t('task_'+id);
  const storageKey='boopland-paper-wardrobe-v1';
  const scenes=E.items.filter(piece=>piece.slot==='background').map(piece=>piece.id);
  const history=[],future=[];
  let state,storageOK=true,category='top',inspirationIndex=0;
  let modal=null,exportURL=null,exportPending=false,statusTimer;
  const currentTask=()=>E.tasks.find(task=>task.id===state.task);
  const inSeries=()=>state.mode==='series';
  const plan=()=>E.seriesPlan(state.series.day);
  const seriesCount=()=>Object.keys(state.series.looks).length;
  const preview=()=>inSeries()?E.seriesResult(state.series,state.outfit,currentTask()):E.evaluate(state.outfit,currentTask());
  const escape=A.escape;
  try {
    state=E.sanitize(JSON.parse(localStorage.getItem(storageKey)));
  }catch{
    state=E.freshState();
    storageOK=false;
  }
  document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=A.icon(node.dataset.icon));
  function status(key,values={}){
    clearTimeout(statusTimer);
    $('status').textContent=t(storageOK?key:'storageError',values);
    $('status').classList.add('shown');
    statusTimer=setTimeout(()=>$('status').classList.remove('shown'),storageOK?2100:5000);
  }
  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify(state));storageOK=true;}
    catch{storageOK=false;status('storageError');}
  }
  function remember(){
    history.push({...state.outfit});
    if(history.length>25)history.shift();
    future.length=0;
  }
  function changeOutfit(next,message){
    if(Object.keys(E.defaultOutfit).every(slot=>next[slot]===state.outfit[slot]))return;
    remember();
    state.outfit=next;
    persist();
    render();
    if(message)status(message);else if(storageOK)$('status').classList.remove('shown');
  }
  function step(from,to){
    if(!from.length)return;
    $('status').classList.remove('shown');
    to.push(state.outfit);
    state.outfit=from.pop();
    persist();
    render();
  }
  function dateText(date){return new Intl.DateTimeFormat(I.language,{year:'numeric',month:'short',day:'numeric'}).format(new Date(date));}
  function renderCategories(){
    $('categories').innerHTML=E.categories.map(id=>`<button data-category="${id}" aria-pressed="${id===category}" title="${escape(t(id))}" aria-label="${escape(t(id))}">${A.icon(id)}<span>${escape(t(id))}</span></button>`).join('');
  }
  const featured={
    top:['oatKnit','cherryTee','moonTee','marinerTee','catTee','pocketTee','sunTee','mintCrop','laceCami','roseBlouse','navyCrop','peachCrop','coralCami','daisyTank','courtPolo','yogaTee','trackZip'],
    hair:['honeyBob','himeBlack','pixieBlack','twinBlack','straightLob','collarWaves','pearlLob','sportPony','doubleBun','braidedUpdo'],
    feet:['blackSheer','nudeSheer','whiteSheer'],
    dress:['rubyGown','ivyGown','sailorSwim','teaDress','champagneGown','iceGown','violetGown','noirGown','dotSwim','surfSuit'],
    bottom:['sagePleats','cuffJeans','cargoJeans','slimJeans','flareJeans','denimShorts','graphiteYoga','runShorts','denimMini','lilacYoga','courtSkirt','roseMini','trackPants','tierMini','latteMini'],
    accessory:['rubyHeart','jadeDrop','moonChain','daisyChain','pearlBangle','goldCuff','jadeBangle','silkBand','leatherWatch','petalWatch','sportWatch','goldWatch','crystalCrown','daisyCrown','roundSpecs','sunSpecs']
  };
  function renderItems(){
    const scroll=$('closet-scroll').scrollTop;
    const first=featured[category]||[];
    const remaining=E.items.filter(item=>item.category===category&&!first.includes(item.id));
    $('items').innerHTML=[...first.map(id=>E.byId[id]),...remaining].map(item=>{
      const reward=E.tasks.find(task=>task.reward===item.id),locked=reward&&!state.unlocked.includes(item.id);
      const tags=item.tags.filter(Boolean).map(tag=>t(tag)).join(' · ');
      const label=escape([name(item.id),locked?t('locked',{task:taskName(reward.id)}):tags].filter(Boolean).join(' · '));
      return `<button class="item-card${locked?' locked':''}" data-item="${item.id}" draggable="${!locked}" aria-pressed="${state.outfit[item.slot]===item.id}" title="${label}" aria-label="${label}">
        ${A.thumbnail(item)}<span class="item-name">${escape(name(item.id))}</span><span class="item-tags">${escape(tags||t(item.category))}</span>
        <i class="mark">${A.icon(locked?'lock':'check')}</i><small class="used" hidden></small></button>`;
    }).join('');
    $('closet-scroll').scrollTop=scroll;
    updateItemBadges();
  }
  function browse(id,itemId){
    category=id;
    renderCategories();
    renderItems();
    $('closet-scroll').scrollTop=0;
    if(itemId){
      const card=$('items').querySelector(`[data-item="${itemId}"]`);
      card.scrollIntoView({block:'nearest'});
      card.focus({preventScroll:true});
      card.classList.add('found');
    }else $('categories').querySelector(`[data-category="${category}"]`).focus({preventScroll:true});
  }
  function renderBrief(){
    const free=state.mode==='free';
    $('brief').hidden=free;
    document.querySelector('.wardrobe-heading').hidden=!free;
    if(free)return;
    const result=preview();
    $('brief-title').textContent=taskName(state.task);
    $('brief-description').textContent=result.issue?seriesHint(result):t('task_'+state.task+'Desc');
    const choose=inSeries()?t('seriesShort')+' '+seriesCount()+'/3':t(state.mode==='order'?'chooseOrder':'choose');
    $('choose').innerHTML=escape(choose)+A.icon('right');
    $('criteria').setAttribute('aria-label',t('tips')+' · '+result.score+'/100'+(result.issue?' · '+seriesHint(result):''));
    $('criteria').innerHTML=result.rows.map(row=>`<span class="${row.points===row.max?'met':''}">${escape(t(row.key))} <b>${row.points}/${row.max}</b></span>`).join('')+
      `<strong class="${result.pass?'met':''}">${result.issue?'! ':result.pass?'✓ ':''}${result.score}/100 ${A.icon('help')}</strong>`;
  }
  function render(){
    const outfit=state.outfit;
    $('inspire').classList.toggle('on-left',['postage','littleCat','sparkles'].includes(outfit.sticker));
    $('stage').style.backgroundImage='url("'+window.WardrobeSceneArt[outfit.background]+'")';
    $('stage').innerHTML=A.render(outfit,{stage:true});
    $('stage').setAttribute('aria-label',[t('preview'),...E.slots.filter(slot=>outfit[slot]).map(slot=>name(outfit[slot]))].join(' · '));
    $('outfit-caption').textContent=name(outfit.background);
    renderBrief();
    $('unlocked-count').textContent=t('owned',{owned:E.unlocked(state).length,total:E.items.length});
    $('submit-label').textContent=t(state.mode==='free'?'save':state.mode==='order'?'deliver':'submit');
    $('album-count').textContent=state.album.length;
    $('album').setAttribute('aria-label',t('album')+' '+state.album.length);
    $('undo').disabled=!history.length;
    $('redo').disabled=!future.length;
    document.querySelectorAll('[data-mode]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.mode===(inSeries()?'challenge':state.mode)));
    $('skin-picker').innerHTML=A.skinColors.map((color,i)=>`<button style="--skin:${color}" data-skin="${i}" aria-label="${escape(t('skinTone',{number:i+1}))}" aria-pressed="${outfit.skin===i}"></button>`).join('');
    updateItemBadges();
  }
  function updateItemBadges(){
    const outfit=state.outfit, base=state.mode==='free'?null:preview().score;
    $('items').querySelectorAll('[data-item]').forEach(button=>{
      button.classList.remove('found');
      const item=E.byId[button.dataset.item];
      button.setAttribute('aria-pressed',outfit[item.slot]===item.id);
      markItem(button,item,base);
    });
  }
  function markItem(button,item,base){
    const used=item.slot==='bottom'&&inSeries()&&plan().ids.some(id=>id!==state.task&&state.series.looks[id]?.bottom===item.id);
    const badge=button.querySelector('.used');
    badge.hidden=!used;
    badge.textContent=used?t('used'):'';
    // Compare the actual outfit after equipping, including the pieces a
    // dress replaces. Don't recommend an invalid daily combination.
    const trial=state.mode!=='free' && state.outfit[item.slot]!==item.id && E.equip(state.outfit,item.id,state);
    const score=trial && (inSeries()?E.seriesResult(state.series,trial,currentTask()):E.evaluate(trial,currentTask()));
    const gain=score&&!score.issue ? score.score-base : 0;
    badge.classList.toggle('gain',gain>0);
    if(gain>0){badge.hidden=false;badge.textContent='+'+gain;}
    button.setAttribute('aria-label',button.title+(used?' · '+t('seriesUsed'):gain>0?' · +'+gain:''));
  }
  function wear(id,drop=false){
    const next=E.equip(state.outfit,id,state);
    if(!next){showLocked(id);return;}
    if(drop&&state.outfit[E.byId[id].slot]===id)return;
    changeOutfit(next);
  }
  function selectTask(id,series=false){
    const task=E.tasks.find(task=>task.id===id);
    if(!task)return;
    state.task=id;
    state.mode=series?'series':task.type;
    const next=series?state.series.looks[id]||E.equip(state.outfit,plan().top,state):state.outfit;
    if(next.background!==task.background||Object.keys(E.defaultOutfit).some(slot=>next[slot]!==state.outfit[slot]))remember();
    state.outfit={...next,background:task.background};
    persist();closeModal();render();
    if(series)browse('bottom');
  }
  function openModal(title,content,view){
    $('status').classList.remove('shown');
    modal=view;
    $('dialog').dataset.kind=view.type;
    $('dialog-title').textContent=title;
    $('dialog-content').innerHTML=content;
    if(!storageOK)$('dialog-content').insertAdjacentHTML('afterbegin','<p>'+escape(t('storageError'))+'</p>');
    if(!$('dialog').open)$('dialog').showModal();
    $('dialog-content').scrollTop=0;
    I.apply($('dialog'));
  }
  function closeModal(){$('dialog').close();modal=null;}
  function seriesHint(result){
    return t(result.issue||'seriesRule',{name:name(plan().top)});
  }
  function todaySeries(){
    const day=E.localDay();
    return day===state.series.day?state.series:{day,looks:{}};
  }
  function seriesCard(){
    const series=todaySeries(),top=E.seriesPlan(series.day).top;
    return `<button class="task-card series-card" data-series>
      ${A.thumbnail(E.byId[top])}<span><b>${escape(t('seriesTitle'))}</b>
      <small>${escape(t('seriesRule',{name:name(top)}))}</small></span>
      <strong>${Object.keys(series.looks).length}/3</strong></button>`;
  }
  function showSeries(){
    const series=todaySeries(),{ids,top}=E.seriesPlan(series.day);
    let total=0;
    const cards=ids.map(id=>{
      const task=E.tasks.find(task=>task.id===id),look=series.looks[id];
      const score=look?E.evaluate(look,task).score:0;
      total+=score;
      return `<button data-round="${id}">${look?A.render(look):A.thumbnail(E.byId[task.background])}
        <b>${escape(taskName(id))}</b><strong>${look?'✓ '+score:'↗'}</strong></button>`;
    }).join('');
    const done=Object.keys(series.looks).length===3;
    openModal(t('seriesTitle'),`<div class="series-intro">${A.thumbnail(E.byId[top])}
      <span>${escape(t('seriesRule',{name:name(top)}))}</span></div>
      <div class="series-grid">${cards}</div>
      <p class="series-total">${done?'✓ '+escape(t('seriesDone'))+' · ':''}${total} / 300</p>
      <small>${escape(t('seriesHelp'))}</small>`,{type:'series',day:series.day});
  }
  function showTasks(mode){
    const list=E.tasks.filter(task=>task.type===mode);
    const cards=list.map(task=>`<button class="task-card" data-task="${task.id}">
      ${A.thumbnail(E.byId[task.background])}<span><b>${escape(taskName(task.id))}</b>
      <small>${escape(t('task_'+task.id+'Desc'))}</small><small>${escape(t('reward',{name:name(task.reward)}))}</small></span>
      <strong>${state.scores[task.id]>=75?'✓ ':''}${state.scores[task.id]??'↗'}</strong></button>`).join('');
    openModal(t(mode==='order'?'chooseOrder':'chooseTitle'),`${mode==='challenge'?seriesCard():''}<p>${escape(t('taskHint'))}</p><div class="task-list">${cards}</div>`,{type:'tasks',mode});
  }
  function saveOutfit(replaceIndex=null){
    const result=E.saveLook(state,replaceIndex);
    status(result);
    if(result==='albumFull'){showAlbum(true);return;}
    if(result==='saved')persist();
    if($('dialog').open)closeModal();
    render();
  }
  function showAlbum(replacing=false){
    const cards=state.album.map((look,index)=>`<article class="album-card">${A.render(look.outfit)}<span>${A.escape(dateText(look.date))} · ${A.escape(look.task?taskName(look.task):name(look.outfit.background))}</span>
      ${replacing ? `<button data-replace="${index}">${A.escape(t('replaceLook'))}</button>` : `<button data-restore="${A.escape(look.id)}">${A.escape(t('wearAgain'))}</button><button data-delete="${index}">${A.escape(t('deleteLook'))}</button>`}
    </article>`).join('');
    const body=cards ? `${replacing?'<p>'+A.escape(t('albumFull'))+'</p>':''}<div class="album-grid">${cards}</div>` : `<div class="empty-album"><span aria-hidden="true">${A.icon("album")}</span><p>${A.escape(t('albumEmpty'))}</p></div>`;
    openModal(t('album')+' · '+state.album.length+'/24',body,{type:'album',replacing});
  }

  function showHelp(){
    const list=[1,6,2,7,3,4,5].map(n=>`<li>${escape(t('help'+n))}</li>`).join('');
    openModal(t('help'),`<div class="lesson">${A.thumbnail(E.byId.roseBlouse)}${A.icon('right')}${A.thumbnail(E.byId.sagePleats)}${A.icon('right')}${A.thumbnail(E.byId.maryJanes)}</div><ol class="help-list">${list}</ol>`,{type:'help'});
  }
  function showBeauty(){
    const swatches=Object.entries(A.palettes).map(([key,colors])=>{
      const title=i=>escape(t(i?key+i:'naturalTone'));
      return `<div class="palette" role="group" aria-label="${escape(t(key))}">
        <b>${escape(t(key))}</b><span>${title(state.outfit[key])}</span>
        <div>${colors.map((color,i)=>`<button data-palette="${key}" data-shade="${i}" style="--shade:${color||'transparent'}" aria-pressed="${state.outfit[key]===i}" aria-label="${title(i)}" title="${title(i)}"></button>`).join('')}</div>
      </div>`;
    }).join('');
    const portrait=A.render(state.outfit,{portrait:true});
    openModal(t('makeup'),`<div class="beauty-editor">${portrait}<div>${swatches}</div></div>`,{type:'beauty'});
  }
  function showZoom(){openModal(t('preview'),A.render(state.outfit),{type:'zoom'});}
  function showLocked(id){
    const task=E.tasks.find(task=>task.reward===id);
    openModal(name(id),`<div class="reward-box">${A.thumbnail(E.byId[id])}<b>${escape(t('locked',{task:taskName(task.id)}))}</b></div>
      <p>${escape(t('task_'+task.id+'Desc'))}</p><p>${escape(t('taskHint'))}</p>
      <div class="dialog-buttons"><button class="primary" data-task="${task.id}">${escape(t(task.type))} ↗</button></div>`,{type:'locked',id});
  }
  function suggestion(id,keepGreen=false){
    if(!id)return '';
    const removing=state.outfit[E.byId[id].slot]===id;
    return `<button class="suggestion" data-suggest="${id}">${A.thumbnail(E.byId[id])}
      ${escape(t(keepGreen?'keepGreen':removing?'putAway':'tryPiece',{name:name(id)}))}</button>`;
  }
  function showResult(result,task,tips=false){
    const rows=result.rows.map((row,i)=>{
      const values={...row.values};
      if(values.color)values.color=t(values.color);
      if(values.style)values.style=values.style.map(tag=>t(tag)).join(' / ');
      const target={mild:'2–4',cold:'≥ 6',sun:'≤ 3'}[task.weather];
      const warmth=row.key==='weather'&&target?' · '+t('warmth',{value:values.warmth,target}):'';
      const checks=row.key==='activity'&&task.activity==='cycle'
        ?Object.entries(E.cycleChecks(state.outfit)).map(([key,met])=>`<span class="check ${met?'met':''}">${met?'✓':'○'} ${escape(t(key))}</span>`).join(''):'';
      const tip=result.issue?null:E.suggest(state,task,i);
      return `<div class="score-row"><b>${escape(t(row.key))} · ${row.points} / ${row.max}</b>
        <small>${escape(t(row.message,values)+warmth)}</small>${checks?'<div>'+checks+'</div>':''}
        ${suggestion(tip,checks&&tip==='forestJacket')}</div>`;
    }).join('');
    const reward=inSeries()?'':!tips&&result.pass?`<div class="reward-box">${A.thumbnail(E.byId[task.reward])}<div><b>${escape(t('reward',{name:name(task.reward)}))}</b>
      <p>${escape(t(result.newReward?'unlocked':'alreadyReward'))}</p></div><button data-try="${task.reward}">${escape(t('tryOn'))}</button></div>`:`<p>${escape(t(tips?'help7':'taskHint'))}</p>`;
    const next=!tips&&result.pass,series=inSeries();
    const best=series?(state.series.looks[task.id]?E.evaluate(state.series.looks[task.id],task).score:0):state.scores[task.id];
    const note=series?`<div class="series-note">${escape(seriesHint(result))}
      ${result.issue==='seriesTop'?suggestion(plan().top):result.issue?'<button data-bottom>'+escape(t('bottom'))+' ↗</button>':''}</div>`:'';
    openModal(t(tips?'tips':'result'),`<div class="score-header">${A.render(state.outfit)}<div><b>${escape(taskName(task.id))}</b>
      <strong>${result.score}<small> / 100</small></strong>${escape(t(series&&result.pass&&seriesCount()===3&&!tips?'seriesDone':result.pass?'passed':'retry'))}
      ${tips||series&&!best?'':'<p>'+escape(t('best',{score:best}))+'</p>'}</div></div>
      ${note}${tips?'<p>'+escape(t('task_'+task.id+'Desc'))+'</p>':''}${rows}${reward}<div class="dialog-buttons">${tips?'':'<button data-dialog-save>'+escape(t('save'))+'</button>'}
      <button class="primary" ${next?(series?'data-series':'data-next'):'data-close'}>${escape(t(next?(series?'seriesTitle':'nextTask'):'keepStyling'))}</button></div>`,{type:'result',result,task,tips});
  }
  async function exportPostcard(){
    if(exportPending)return;
    exportPending=true;$('export').disabled=true;const language=I.language;
    status('exporting');
    const date=new Date(),outfit={...state.outfit};
    const svg=A.render(outfit,{postcard:true,title:t('name'),caption:state.mode==='free'?name(outfit.background):taskName(state.task),date:dateText(date)});
    let sourceURL;
    try{
      sourceURL=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
      const img=new Image();
      await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=sourceURL;});
      const canvas=document.createElement('canvas');canvas.width=1040;canvas.height=1440;
      const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,1040,1440);
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('PNG unavailable')),'image/png'));
      if(language!==I.language){
        queueMicrotask(exportPostcard);
        return;
      }
      if($('dialog').open)return;
      if(exportURL)URL.revokeObjectURL(exportURL);exportURL=URL.createObjectURL(blob);
      const fileDate=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
      const content=`<img class="export-preview" src="${exportURL}" alt="${A.escape(t('preview'))}"><p>${A.escape(t('exportTip'))}</p><a class="primary export-link" href="${exportURL}" download="paper-wardrobe-${fileDate}.png">↓ ${A.escape(t('download'))}</a>`;
      openModal(t('exportTitle'),content,{type:'export'});
    }catch{status('exportError');}
    finally{if(sourceURL)URL.revokeObjectURL(sourceURL);exportPending=false;$('export').disabled=false;}
  }

  $('categories').addEventListener('click',event=>{
    const button=event.target.closest('[data-category]');
    if(button)browse(button.dataset.category);
  });
  $('items').addEventListener('click',event=>{
    const card=event.target.closest('[data-item]');
    if(card)wear(card.dataset.item);
  });
  $('stage').addEventListener('click',event=>{
    const id=event.target.closest('[data-worn]')?.dataset.worn;
    if(id)browse(E.byId[id].category,id);
    else if(!event.target.closest('[data-doll]'))browse('scene',state.outfit.background);
  });
  // Native drag is an optional desktop shortcut. Touch scrolling stays native.
  let dragging=null;
  $('items').addEventListener('dragstart',event=>{
    const card=event.target.closest('[data-item]');
    if(!card||card.classList.contains('locked'))return event.preventDefault();
    dragging=card.dataset.item;
    event.dataTransfer.setData('text/plain',name(dragging));
    event.dataTransfer.effectAllowed='copy';
    $('stage').classList.add('target');
  });
  $('items').addEventListener('dragend',()=>{dragging=null;$('stage').classList.remove('target');});
  $('stage').addEventListener('dragover',event=>{if(dragging)event.preventDefault();});
  $('stage').addEventListener('drop',event=>{event.preventDefault();if(dragging)wear(dragging,true);});
  $('skin-picker').addEventListener('click',event=>{
    const button=event.target.closest('[data-skin]');if(!button)return;
    const skin=Number(button.dataset.skin);
    changeOutfit({...state.outfit,skin});
    $('skin-picker').querySelector(`[data-skin="${skin}"]`).focus({preventScroll:true});
  });
  document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{
    if(button.dataset.mode==='free'){
      state.mode='free';persist();render();
    }else showTasks(button.dataset.mode);
  }));
  function shiftScene(direction){
    const index=scenes.indexOf(state.outfit.background);
    wear(scenes[(index+direction+scenes.length)%scenes.length]);
  }
  $('previous').onclick=()=>shiftScene(-1);
  $('following').onclick=()=>shiftScene(1);
  $('outfit-caption').onclick=()=>browse('scene',state.outfit.background);
  $('beauty').onclick=showBeauty;
  $('zoom').onclick=showZoom;
  $('inspire').onclick=()=>{
    const next=E.inspiration(inspirationIndex++,state.outfit.skin);
    next.hairColor=state.outfit.hairColor;
    next.lipColor=state.outfit.lipColor;
    if(state.mode!=='free')next.background=currentTask().background;
    changeOutfit(inSeries()?E.equip(next,plan().top,state):next);
  };
  $('undo').onclick=()=>step(history,future);
  $('redo').onclick=()=>step(future,history);
  $('reset').onclick=()=>{
    const next={...E.defaultOutfit,skin:state.outfit.skin};
    if(state.mode!=='free')next.background=currentTask().background;
    if(inSeries())next.top=plan().top;
    changeOutfit(next,inSeries()?null:'resetDone');
  };
  $('criteria').onclick=()=>showResult(preview(),currentTask(),true);
  $('submit').onclick=()=>{
    if(state.mode==='free')return saveOutfit();
    if(inSeries()&&state.series.day!==E.localDay())return showSeries();
    const task=currentTask(),result=inSeries()?E.completeSeries(state,task):E.complete(state,task);
    persist();renderItems();render();showResult(result,task);
  };
  $('choose').onclick=()=>inSeries()?showSeries():showTasks(state.mode);
  $('album').onclick=()=>showAlbum();
  $('help').onclick=showHelp;
  $('export').onclick=exportPostcard;
  $('close-dialog').onclick=closeModal;
  $('dialog').addEventListener('close',()=>{if(!$('dialog').open)modal=null;});
  $('dialog').addEventListener('click',event=>{if(event.target===$('dialog')){const rect=$('dialog').getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)closeModal();}});
  $('dialog-content').addEventListener('click',event=>{
    if(event.target.closest('[data-series]'))return showSeries();
    const round=event.target.closest('[data-round]');
    if(round){
      const today=todaySeries();
      if(today.day!==modal.day)return showSeries();
      state.series=today;
      return selectTask(round.dataset.round,true);
    }
    if(event.target.closest('[data-bottom]')){closeModal();return browse('bottom');}
    const piece=event.target.closest('[data-suggest]')?.dataset.suggest;
    if(piece){closeModal();wear(piece);browse(E.byId[piece].category,piece);return;}
    const swatch=event.target.closest('[data-palette]');
    if(swatch){
      const {palette,shade}=swatch.dataset;
      changeOutfit({...state.outfit,[palette]:Number(shade)});
      showBeauty();
      $('dialog-content').querySelector(`[data-palette="${palette}"][data-shade="${shade}"]`).focus();
      return;
    }
    const task=event.target.closest('[data-task]');if(task){selectTask(task.dataset.task);return;}
    const replace=event.target.closest('[data-replace]');
    if(replace){if(window.confirm(t('confirmReplace')))saveOutfit(Number(replace.dataset.replace));return;}
    const remove=event.target.closest('[data-delete]');
    if(remove){
      if(window.confirm(t('confirmDelete'))){
        state.album.splice(Number(remove.dataset.delete),1);status('deletedLook');persist();render();showAlbum();
      }
      return;
    }
    const restore=event.target.closest('[data-restore]');if(restore){const look=state.album.find(x=>x.id===restore.dataset.restore);if(look){changeOutfit({...look.outfit},'restored');closeModal();}return;}
    const reward=event.target.closest('[data-try]')?.dataset.try;
    if(reward){
      closeModal();wear(reward,true);browse(E.byId[reward].category,reward);return;
    }
    if(event.target.closest('[data-close]'))closeModal();
    if(event.target.closest('[data-dialog-save]'))saveOutfit();
    if(event.target.closest('[data-next]')){const list=E.tasks.filter(x=>x.type===state.mode),i=list.findIndex(x=>x.id===state.task);selectTask(list[(i+1)%list.length].id);}
  });

  window.addEventListener('boopland:languagechange',()=>{
    $('status').classList.remove('shown');
    renderCategories();renderItems();render();
    switch(modal?.type){
      case 'beauty':showBeauty();break;
      case 'zoom':showZoom();break;
      case 'help':showHelp();break;
      case 'album':showAlbum(modal.replacing);break;
      case 'tasks':showTasks(modal.mode);break;
      case 'series':showSeries();break;
      case 'locked':showLocked(modal.id);break;
      case 'result':showResult(modal.result,modal.task,modal.tips);break;
      case 'export':closeModal();exportPostcard();break;
    }
  });
  renderCategories();renderItems();render();
  if(!storageOK)status('storageError');
})();
