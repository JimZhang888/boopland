(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const E=MossEngine, $=s=>document.querySelector(s), key='boopland-mosslight-valley-v1';
  const t=(key,values)=>BooplandI18n.t('moss.'+key,values), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let state=E.create(),saved=false,recovered=false,storageFailed=false,selected=-1,seed='radish',modal=null,tab='restore',shopTab='seeds',craftTab='goods',message='',previousFocus=null,target=null,fish=null,soundOn=false,audio=null,frame=0,lastTime=0,toastTimer=0;
  let lastSave;
  function readFarm(name){
    try{return pageStorage().getItem(name);}catch{storageFailed=true;return null;}
  }
  lastSave=readFarm(key);
  const backup=readFarm(key+'.backup'), good=E.decode(lastSave)||E.decode(backup);
  if(good){state=good;saved=true;recovered=!E.decode(lastSave);}
  else if(lastSave||backup)storageFailed=true;
  function save(checkpoint=false){
  try{
    const previous=pageStorage().getItem(key);
    // An old tab may still be walking when a newer farm is saved.
    if(checkpoint && previous!==lastSave)return;
    const raw=E.encode(state);
    if(raw!==previous){
      if(E.decode(previous))pageStorage().setItem(key+'.backup',previous);
      pageStorage().setItem(key,raw);
    }
    lastSave=raw;storageFailed=false;saved=true;
  }catch{storageFailed=true;}
  $('#save-status').textContent=t(storageFailed?'saveFailed':'saved');
}
  const button=(action,label,attrs='',kind='')=>`<button class="${kind}" data-action="${action}" ${attrs}>${label}</button>`;
  const icon=id=>`<canvas class="item-icon" data-icon="${id}" width="32" height="32" aria-hidden="true"></canvas>`;
  const itemName=id=>t(id), fmt=n=>Number(n).toLocaleString(BooplandI18n.language);
  function costs(cost,coin=0){return `<div class="resource-list">${coin?`<span class="${state.money<coin?'missing':''}">${fmt(coin)} G</span>`:''}${Object.entries(cost).map(([id,n])=>`<span class="${E.qty(state,id)<n?'missing':''}">${t(id)} ${E.qty(state,id)}/${n}</span>`).join('')}</div>`;}
  function card(id,title,detail,actions='',extra=''){return `<article class="item-card ${extra}">${icon(id)}<div class="item-info"><strong>${title}</strong>${detail}</div><div class="actions">${actions}</div></article>`;}
  function icons(){document.querySelectorAll('canvas[data-icon]').forEach(c=>MossArt.Renderer.item(c,c.dataset.icon));}
  function ping(ok){if(!soundOn)return;try{audio||=new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.setValueAtTime(ok?620:220,audio.currentTime);o.frequency.exponentialRampToValueAtTime(ok?830:180,audio.currentTime+.09);v.gain.setValueAtTime(.025,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+.17);}catch{}}
  function explain(r){const values={...r.values};if(values.item)values.item=t(values.item);if(values.bonus)values.bonus=t(values.bonus);if(values.place)values.place=t(values.place);return t(r.key,values);}
  function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3200);const feedback=$('#feedback');if(feedback)feedback.textContent=text;}
  function act(action,{keep=true,quiet=false}={}){const r=E.dispatch(state,action);message=explain(r);if(r.ok){save();if(action.type==='sleep'){selected=-1;target=null;seed=E.crops[E.season(state)*4].id;}if(['plot','forage'].includes(action.type)){const p=action.type==='plot'?renderer.plotPoint(action.index):{x:state.player.x,y:state.player.y};renderer.burst(p.x+7,p.y);}render();if(modal&&keep)renderModal();}if(!quiet){toast(message);ping(r.ok);}return r;}
  const renderer=new MossArt.Renderer($('#world'),()=>state);
  renderer.onHotspot=placeHotspots;
  window.addEventListener('moss:artready',({detail})=>{
    if(detail==='items-v2')icons();
    else if(detail!=='characters-v2')hotspots();
    renderer.render(performance.now());
  });
  function hud(){document.title=t('title');$('#date').textContent=t('date',{year:E.year(state),season:t(['spring','summer','autumn','winter'][E.season(state)]),day:E.seasonDay(state)});const hh=String(Math.floor(state.time/60)).padStart(2,'0'),mm=String(state.time%60).padStart(2,'0');$('#clock').textContent=hh+':'+mm+' · '+t(E.weather(state));$('#weather-icon').textContent={sun:'☀',rain:'☂',wind:'≈',snow:'❄'}[E.weather(state)];$('#money').textContent=fmt(state.money);$('#energy-value').textContent=Math.round(state.energy)+'/'+E.maxEnergy(state);$('#energy-fill').style.width=Math.min(100,state.energy/E.maxEnergy(state)*100)+'%';$('#location').textContent=t(state.zone);$('#season-caption').textContent=t('seasonWarning',{n:22-E.seasonDay(state)});
    const progress=state.buildings.length+state.bundles.filter(Boolean).length;$('#goal-card').innerHTML=`<small>${t('restore')} · ${progress}/10</small><strong>${t(E.nextGoal(state))}</strong><div class="goal-progress"><i style="width:${progress*10}%"></i></div><p>${t('journal')}</p>`;
    const ripe=state.plots.filter(p=>p.crop&&p.growth>=E.byCrop[p.crop].days).length,wet=state.plots.filter((p,i)=>E.needsWater(state,i)).length;$('#daily-card').innerHTML=`<h3>${t('today')}</h3><p><span>${t('ready')}</span><b>${ripe}</b></p><p><span>${t('dry')}</span><b>${wet}</b></p><p><span>${t('forecast')}</span><b>${t(E.weather(state,1))}</b></p>`;$('#daily-note').textContent=t('seasonWarning',{n:22-E.seasonDay(state)});$('#save-status').textContent=t(storageFailed?'saveFailed':'saved');
    $('.toolbar').classList.toggle('first-day',firstPlot()>=0);
    $('#travel').innerHTML=['farm','village','forest','mine'].map((z,i)=>button('travel',`<span>${['⌂','♧','♠','◇'][i]}</span><b>${t(z)}</b>`,`data-zone="${z}" aria-pressed="${z===state.zone}"`,z===state.zone?'active':'')).join('');$('#travel').ariaLabel=t('farm');$('.menus').ariaLabel=t('journal');$('#hotspots').ariaLabel=t('worldLabel');
  }
  function render(){hud();hotspots();inspect();icons();renderer.render(performance.now());}
  function hotspots(){let html='';if(state.zone==='farm')for(let i=0;i<48;i++){if(!E.plotOpen(state,i))continue;const p=state.plots[i];html+=`<button class="hotspot plot ${selected===i?'selected':selected<0&&i===firstPlot()?'first-plot':''}" data-action="plot" data-index="${i}" aria-label="${esc((i+1)+' · '+(p.crop?t(p.crop):t('emptyPlot'))+' · '+plotAction(i))}"></button>`;}
    for(const [id,x,y,action] of (window.MossScene?.points(state)||MossArt.points[state.zone])){if(action==='forage'&&state.forage.used.includes(Number(id.slice(6))))continue;if(id==='wellPlace'&&!state.buildings.includes('well'))continue;const label={home:'sleep',barn:'livestock',workshop:'craft',water:'fishing',wellPlace:'waterAll',hall:'restore',market:'shop',board:'orders',cave:'enterMine',lift:'enterMine'}[id]||id;html+=`<button class="hotspot ${action==='forage'?'forage':'place'}" data-action="${action}" data-id="${id}" data-x="${x}" data-y="${y}" aria-label="${esc(action==='forage'?t('foraging')+' '+(Number(id.slice(6))+1):t(label))}">${action==='forage'?'':t(label)}</button>`;}
    $('#hotspots').innerHTML=html;placeHotspots();
  }
  function placeHotspots(){if(!renderer?.camera)return;$('#hotspots').querySelectorAll('.hotspot').forEach(el=>{let x,y,w,h;if(el.classList.contains('plot')){const q=renderer.plotPoint(+el.dataset.index);x=q.x;y=q.y;w=q.w*renderer.camera.zoom;h=q.h*renderer.camera.zoom;}else{x=+el.dataset.x;y=+el.dataset.y;w=32;h=32;if(el.classList.contains('forage')){x-=8;y-=12;w=20*renderer.camera.zoom;h=20*renderer.camera.zoom;}}
      const p=renderer.project(x,y);
      const hidden=p.x+w<0||p.y+h<0||p.x>renderer.w||p.y>renderer.h;
      if(el.hidden!==hidden)el.hidden=hidden;
      if(hidden)return;
      if(el.classList.contains('place')){
        // Clamp the label to the visible part of the map without measuring it every frame.
        el.style.setProperty('--map-x',p.x+'px');
        el.style.setProperty('--map-y',p.y+'px');
      }else{
        el.style.left=p.x+'px';el.style.top=p.y+'px';el.style.width=w+'px';el.style.height=h+'px';
      }
    });
  }
  function plotAction(i){const p=state.plots[i];return p.crop?(p.growth>=E.byCrop[p.crop].days?t('harvest'):E.isWatered(state,i)?t('wateredLabel'):t('water')):!p.tilled?t('till'):t('plant');}
  function firstPlot(){
    if(state.day!==1||state.zone!=='farm'||!state.seeds[seed])return -1;
    const beds=state.plots.slice(0,24);
    if(beds.some((p,i)=>p.crop&&E.isWatered(state,i)))return -1;
    const started=beds.findIndex(p=>p.tilled);
    return started<0?0:started;
  }
  function inspect(){
    const el=$('#inspect'),i=firstPlot();
    if(i>=0&&selected<0){
      el.hidden=false;
      el.innerHTML='<div><strong>'+t(seed)+' · '+(i+1)+'</strong><small>'+[t('till'),t('plant'),E.isWatered(state,i)?'☂ ✓':t('water')].join(' → ')+'</small></div>'+button('beginPlot',plotAction(i),'','primary');
      return;
    }
    if(selected<0||state.zone!=='farm'){el.hidden=true;return;}const p=state.plots[selected],c=E.byCrop[p.crop];el.hidden=false;el.innerHTML=`<div><strong>${c?t(c.id):t('emptyPlot')+' '+(selected+1)}</strong><small>${c?t('grow')+' '+Math.min(p.growth,c.days)+'/'+c.days+' · '+t(p.growth>=c.days?'ready':E.isWatered(state,selected)?'wateredLabel':'dry'):t(seed)+' ×'+(state.seeds[seed]||0)}</small></div><div style="display:flex;gap:5px">${!p.crop&&p.tilled?button('chooseSeed',t('seeds')):''}${button('work',plotAction(selected),`data-index="${selected}"`,'primary')}${p.tilled&&!p.fertilized&&E.qty(state,'compost')?button('fertilize','✦',`data-index="${selected}" aria-label="${t('fertilize')}"`):''}${button('unselect','×','aria-label="'+t('close')+'"','close-inspect')}</div>`;}
  function open(type,sub){if(!modal){previousFocus=document.activeElement;clearTimeout(toastTimer);$('#toast').classList.remove('show');}if(type==='journal'&&sub)tab=sub;if(type==='shop'&&sub)shopTab=sub;modal=type;message='';renderModal();wake();}
  function close(){if(modal==='fish'&&state.fishing){act({type:'fishFinish',quality:0},{keep:false});fish=null;}modal=null;$('#modal-root').innerHTML='';$('.game-shell').inert=false;previousFocus?.isConnected&&previousFocus.focus();if(!previousFocus?.isConnected)$('#world').focus();wake();}
  function tabs(keys,current,action){return `<div class="tabs">${keys.map(k=>button(action,t(k),`data-id="${k}" aria-pressed="${k===current}"`,current===k?'active':'')).join('')}</div>`;}
  function fieldButton(){
    if(!E.fieldRows(state).length)return '';
    return '<div class="menu-row">'+button('fieldwork',t('fieldwork'))+'</div>';
  }
  function fieldCards(){
    const rows=E.fieldRows(state);
    let html='<p class="muted">'+t('fieldTip')+'</p>';
    html+='<p>'+t('energy')+' '+state.energy+' · '+$('#clock').textContent+' · '+t('seasonWarning',{n:22-E.seasonDay(state)})+'</p>';
    if(!rows.length)return html+'<p>'+t('nothing')+'</p>';
    if(!rows.some(r=>r.n))return html+'<p>'+t(state.energy<1?'tired':'tooLate')+'</p>';
    return html+'<div class="cards">'+rows.map(row=>{
      const {id,inside,harvest,beds,n}=row;
      const title=t(id)+' · '+t(inside?'greenhouse':'farm');
      const detail=harvest?t('ready')+' ×'+beds.length:t('seeds')+' ×'+state.seeds[id]+' · '+E.byCrop[id].days+' '+t('dayLabel');
      const actions=(n>3?[3,n]:[n]).map(count=>{
        const attrs='data-id="'+id+'" data-inside="'+inside+'" data-harvest="'+harvest+'" data-n="'+count+'"';
        return button('field',t(harvest?'harvest':'plant')+' ×'+count,attrs);
      });
      return card(id,title,'<small>'+detail+'</small>',actions.join(''));
    }).join('')+'</div>';
  }
  function renderModal(){if(!modal)return;const oldScroll=$('.modal-body')?.scrollTop||0,oldFocus=document.activeElement?.dataset;let title=t(modal==='welcome'?'welcomeTitle':modal),body='',foot=button('close',t('close')),cls='';
    if(modal==='welcome'){
      cls='welcome';body=`<div class="eyebrow">MOSSLIGHT VALLEY</div><h1>${t('title')}</h1><p class="intro">${t('intro')}</p><div class="welcome-art" aria-hidden="true"></div><div class="welcome-list"><span>${t('spring')} · ${t('summer')} · ${t('autumn')} · ${t('winter')}</span><span>84 ${t('dayLabel')}</span></div>${button('start',t(saved?'continue':'start'),'','primary start-button')}<p class="welcome-tip">${t('welcomeTip')}</p>`;foot=`<a href="${BooplandI18n.withLanguage('../../games.html')}">${BooplandI18n.t('common.back')}</a>`;
    }else if(modal==='help'){body=`<div class="dialogue">${t('welcomeTip')}</div><p style="line-height:2.1">${t('helpText')}</p>`;
    }else if(modal==='settings'){
      body=`<p>${t(storageFailed?'saveFailed':'saved')}</p><div class="settings-buttons">${button('export',t('export'))}${button('import',t('import'))}${button('help',t('help'))}${button('restart',t('restart'),'','danger')}</div><p class="keyboard-hint">WASD · E · B · P · C · J · Esc</p><p class="muted">${t('sleepHint')}</p>`;
    }else if(modal==='restart'){body=`<p>${t('restartConfirm')}</p>`;foot=button('settings',t('cancel'))+button('newGame',t('confirm'),'','danger');
    }else if(modal==='importConfirm'){title=t('import');body=`<p>${t('restartConfirm')}</p>`;foot=button('settings',t('cancel'))+button('applyImport',t('confirm'),'','primary');
    }else if(modal==='sleep'){
      const crops=state.plots.filter((p,i)=>E.needsWater(state,i)).length;body=`<div class="season-banner">${t('date',{year:E.year(state),season:t(['spring','summer','autumn','winter'][E.season(state)]),day:E.seasonDay(state)})}</div><p>${t('sleepHint')}</p><div class="summary-grid"><div><b>${crops}</b><small>${t('dry')}</small></div><div><b>${state.jobs.length}</b><small>${t('processing')}</small></div><div><b>${t(E.weather(state,1))}</b><small>${t('forecast')}</small></div></div>${state.animals.length&&state.fed!==state.day?`<p class="missing-info">${t('feed')} · ${state.animals.length*8} G</p>`:''}`;foot=button('close',t('stay'))+button('sleepNow',t('sleepNow'),'','primary');
    }else if(modal==='morning'){
      title=t('date',{year:E.year(state),season:t(['spring','summer','autumn','winter'][E.season(state)]),day:E.seasonDay(state)});const log=state.log[0];body=`<div class="dialogue">${t('newDay',{animals:log?.animals||0,products:log?.products||0})}</div><div class="summary-grid"><div><b>${log?.animals||0}</b><small>${t('livestock')}</small></div><div><b>${log?.products||0}</b><small>${t('craft')}</small></div><div><b>${fmt(state.money)}</b><small>G</small></div></div><p>${t('seasonWarning',{n:22-E.seasonDay(state)})}</p>`;foot=button('close',t('continue'),'','primary');
      body+=fieldButton();
    }else if(modal==='fieldwork'){
      body=fieldCards();
    }else if(modal==='bag'){
      const items=Object.entries(state.inv).filter(([id,n])=>n>0);body=`<div class="cards">${items.map(([id,n])=>card(id,`${t(id)} ×${n}`,`<small>${t('sell')}: ${E.sellPrice(state,id)} G</small>`,button('sell',t('sell'),`data-id="${id}"`)+button('sellAll',t('sellAll'),`data-id="${id}"`)+(['berry','herb','mushroom','bread','soup'].includes(id)?button('eat',t('eat'),`data-id="${id}"`):''))).join('')}</div>${items.length?'':`<p>${t('noItems')}</p>`}<h3>${t('seeds')}</h3><div class="resource-list">${Object.entries(state.seeds).filter(x=>x[1]>0).map(([id,n])=>`<span>${t(id)} ×${n}</span>`).join('')}</div>`;
      body=fieldButton()+body;
    }else if(modal==='chooseSeed'){
      title=t('selectSeed');body=`<div class="cards">${E.crops.filter(c=>(state.seeds[c.id]||0)>0).map(c=>card(c.id,t(c.id)+` ×${state.seeds[c.id]}`,`<small>${t(['spring','summer','autumn','winter'][c.season])} · ${c.days} ${t('dayLabel')}</small>`,button('seed',t('confirm'),`data-id="${c.id}"`,seed===c.id?'primary':''))).join('')}</div>`;foot=button('shop',t('shop'))+button('close',t('close'));
    }else if(modal==='shop'){
      body=tabs(['seeds','livestock','upgrades'],shopTab,'shopTab')+`<p class="muted">${t('moneyLabel')}: ${fmt(state.money)} G · ${t('seasonWarning',{n:22-E.seasonDay(state)})}</p><div class="cards">`;
      if(shopTab==='seeds')body+=E.crops.filter(c=>c.season===E.season(state)||state.buildings.includes('greenhouse')).map(c=>card(c.id,t(c.id),`<small>${c.days} ${t('dayLabel')} · ${c.regrow?'↻ '+c.regrow+' '+t('dayLabel')+' · ':''}${t('sell')}: ${c.price} G</small><small>${t('owned')}: ${state.seeds[c.id]||0}</small>`,button('buySeed',c.cost+' G',`data-id="${c.id}" ${state.money<c.cost?'disabled':''}`)+button('buySeed5','5 × '+c.cost+' G',`data-id="${c.id}" ${state.money<c.cost*5?'disabled':''}`))).join('');
      if(shopTab==='livestock')body+=Object.entries(E.animals).map(([id,a])=>card(id,t(id),`<small>${t(a.produce)} · ${a.days} ${t('dayLabel')}<br>${t('feed')}: 8 G / ${t('dayLabel')}</small>`,button('animal',a.price+' G',`data-id="${id}" ${state.money<a.price||state.animals.length>=6?'disabled':''}`))).join('');
      if(shopTab==='upgrades')body+=['tool','rod','pack'].map(id=>{const lv=state[id],max=id==='pack'?1:3,cost={wood:15*(lv+1),[lv===0?'copper':'iron']:5*(lv+1)};return card(id,t(id)+` ${lv}/${max}`,lv>=max?`<small>${t('completed')}</small>`:costs(cost,250*(lv+1)),button('upgrade',t('upgrades'),`data-id="${id}" ${lv>=max||state.money<250*(lv+1)||!E.enough(state,cost)?'disabled':''}`));}).join('');body+='</div>';
    }else if(modal==='craft'){
      body=tabs(['goods','upgrades'],craftTab,'craftTab')+'<div class="cards">';if(craftTab==='goods')body+=E.recipes.map(r=>{const available=!r.machine||(state.machines[r.machine]||0)+(state.buildings.includes('mill')?1:0)>state.jobs.filter(j=>j.machine===r.machine).length;return card(r.id,t(r.id)+` ×${r.out}`,costs(r.cost)+`<small>${r.machine?t(r.machine)+' · ':''}${r.days?r.days+' '+t('dayLabel'):t('craft')} · ${t('sell')} ${E.sellPrice(state,r.id)} G</small>`,button('make',t('craft'),`data-id="${r.id}" ${!E.enough(state,r.cost)||!available?'disabled':''}`));}).join('');else body+=Object.entries(E.machines).map(([id,cost])=>card(id,t(id),costs(cost)+`<small>${t('owned')}: ${state.machines[id]||0} / 4</small>`,button('machine',t('craft'),`data-id="${id}" ${!E.enough(state,cost)||(state.machines[id]||0)>=4?'disabled':''}`))).join('');body+='</div>';if(state.jobs.length)body+=`<h3>${t('processing')}</h3><div class="resource-list">${state.jobs.map(j=>`<span>${t(j.id)} ×${j.n}</span>`).join('')}</div>`;
    }else if(modal==='animals'){
      title=t('livestock');body=`<div class="cards">${state.animals.map(a=>card(a.id,t(a.id),`<small>${t('friendship')} ${a.bond} · ${t(E.animals[a.id].produce)}</small>`)).join('')}</div><div class="menu-row">${button('feed',t('feed')+' · '+(state.animals.length*8)+' G',state.fed===state.day||!state.animals.length?'disabled':'')}${button('pet',t('pet'),state.petDay===state.day||!state.animals.length?'disabled':'')}${button('shopAnimals',t('shop'))}</div>`;
    }else if(modal==='journal'){
      title=t('journal');body=tabs(['restore','calendar','orders','friendship','skills','achievements','collection'],tab,'journalTab');
      if(tab==='restore'){
        body+=`<div class="season-banner">${t(E.nextGoal(state))}</div><div class="cards">${E.buildings.map(b=>{const built=state.buildings.includes(b.id),ready=E.buildReady(state,b)&&state.money>=b.coin&&E.enough(state,b.cost);return card(b.id,t(b.id)+(built?' ✓':''),`<small>${t(b.reward)}</small>`+(built?'':costs(b.cost,b.coin)+(b.need.length?`<small>${t('requirements')}: ${[...b.need.map(t),...(b.bundle!==undefined?[t('donate')+' '+t(['spring','summer','autumn','winter'][b.bundle])]:[]),...(b.id==='lighthouse'?[t('mine')+' 40']:[]),...(b.id==='observatory'?[t('friendGate')]:[])].join(' · ')}</small>`:'')),button('build',t(built?'completed':'build'),`data-id="${b.id}" ${built||!ready?'disabled':''}`));}).join('')}</div><h3>${t('ceremony')}</h3><p>${t('lighthouseReward')}</p>${button('ceremony',t(state.won?'completed':'ceremony'),state.won||state.buildings.length<6||!state.bundles.every(Boolean)||state.day<84?'disabled':'','primary')}`;
      }else if(tab==='calendar'){
        body+=`<p>${t('seasonWarning',{n:22-E.seasonDay(state)})}</p><div class="cards">${['spring','summer','autumn','winter'].map((sea,i)=>card(E.crops[i*4].id,t(sea)+(state.bundles[i]?' ✓':''),costs(E.bundleCost(i))+`<small>450 G + ${t('crystal')} ×5</small>`,button('bundle',t(state.bundles[i]?'completed':'donate'),`data-index="${i}" ${state.bundles[i]||!E.enough(state,E.bundleCost(i))?'disabled':''}`))).join('')}</div><h3>${t('calendar')}</h3><div class="resource-list">${Array.from({length:21},(_,i)=>`<span style="${i+1===E.seasonDay(state)?'background:#57774f;color:#fff4d4':''}">${i+1}</span>`).join('')}</div><p>${t('goalYear')}</p>`;
      }else if(tab==='orders'){
        body+='<div class="cards">'+[0,1,2].map(i=>{const o=E.order(state,i),done=state.completedOrders.includes(o.key);return card(o.id,t(o.npc)+' · '+t(o.id),costs({[o.id]:o.count})+`<small>${t('reward')}: ${o.reward} G · ${t('friendship')} +12</small>`,button('order',t(done?'completed':'confirm'),`data-index="${i}" ${done||E.qty(state,o.id)<o.count?'disabled':''}`));}).join('')+'</div>';
      }else if(tab==='friendship'){
        body+='<div class="cards">'+E.npc.map((id,i)=>card(['herb','wood','trout','relic'][i],t(id),`<div class="story-stars">${'♥'.repeat(Math.min(5,Math.floor(state.friends[id].xp/48)))}${'♡'.repeat(Math.max(0,5-Math.floor(state.friends[id].xp/48)))}</div><small>${t('giftsLike')}: ${E.favorites[id].map(t).join(' · ')}</small>`,button('npc',t('talk'),`data-id="${id}"`))).join('')+'</div>';
      }else if(tab==='skills'){
        body+='<div class="cards">'+['farm','fish','mine','forage'].map((id,i)=>{const lv=E.level(state,id),percent=(state.skills[id]-lv*lv*12)/((lv+1)*(lv+1)*12-lv*lv*12)*100;return card(['radish','trout','crystal','herb'][i],t(['farming','fishing','mining','foraging'][i])+' '+lv+'/10',`<div class="progress"><i style="width:${Math.min(100,percent)}%"></i></div>`);}).join('')+'</div>';
        body+=`<h3>${t('farming')} 5 · ${t('upgrades')}</h3><div class="menu-row">${button('profession',t('grower')+' · '+t('harvest')+' +20%',`data-id="grower" ${state.profession||E.level(state,'farm')<5?'disabled':''}`)}${button('profession',t('artisan')+' · '+t('craft')+' +30%',`data-id="artisan" ${state.profession||E.level(state,'farm')<5?'disabled':''}`)}</div>${state.profession?`<p>✓ ${t(state.profession)}</p>`:''}`;
      }else if(tab==='achievements'){
        body+='<div class="cards">'+E.milestones.map(([type,n],i)=>{const val=type==='floor'?state.mine.best:type==='friend'?Object.values(state.friends).filter(f=>f.xp>=80).length:state.stats[type],done=state.claimed.includes(i),name={harvest:'harvest',orders:'orders',floor:'mine',craft:'craft',friend:'friendship',earned:'moneyLabel'}[type];return card(['radish','jam','crystal','cloth','herb','pumpkin','relic','wood'][i],t(name),`<small>${val}/${n} · ${200+i*75} G</small><div class="progress"><i style="width:${Math.min(100,val/n*100)}%"></i></div>`,button('claim',t(done?'completed':'claim'),`data-index="${i}" ${done||val<n?'disabled':''}`));}).join('')+'</div>';
      }else if(tab==='collection'){body=`${body}<p>${state.collections.length}/${Object.keys(E.prices).length}</p><div class="cards">${Object.keys(E.prices).map(id=>card(id,state.collections.includes(id)?t(id):'???',`<small>${state.collections.includes(id)?'✓ '+t('collection'):t('notYet')}</small>`,'',state.collections.includes(id)?'':'locked')).join('')}</div>`;}
    }else if(modal==='npc'){
      const id=openNpc||'lina',f=state.friends[id];title=t(id);body=`<div class="story-stars">${'♥'.repeat(Math.min(5,Math.floor(f.xp/48)))}${'♡'.repeat(Math.max(0,5-Math.floor(f.xp/48)))}</div><div class="dialogue">${t('dialogue_'+id+'_'+Math.min(3,Math.floor(f.xp/80)))}</div><p class="muted">${t('giftsLike')}: ${E.favorites[id].map(t).join(' · ')}</p>${button('talk',t('talk'),`data-id="${id}" ${f.talk===state.day?'disabled':''}`)}<div class="select-row"><select id="gift-item" aria-label="${t('gift')}">${Object.entries(state.inv).filter(([k,n])=>n>0).map(([k,n])=>`<option value="${k}">${t(k)} ×${n}</option>`).join('')}</select>${button('gift',t('gift'),`data-id="${id}" ${f.gift===state.day||!Object.values(state.inv).some(n=>n>0)?'disabled':''}`)}</div>`;
    }else if(modal==='mine'){
      const m=state.mine;title=t('mine')+(m.floor?' · '+m.floor+'/40':'');if(!m.floor){body=`<p>${t('dialogue_mira_1')}</p><p>${t('mine')} ${m.best}/40</p><div class="menu-row">${[1,...Array.from({length:Math.min(7,Math.floor(m.best/5))},(_,i)=>(i+1)*5+1)].map(f=>button('mineEnter',t('entered',{n:f}),`data-floor="${f}"`)).join('')}</div>`;}else{body=`<div class="summary-grid"><div><b>${m.health}</b><small>♥</small></div><div><b>${Math.round(state.energy)}</b><small>${t('energy')}</small></div><div><b>${m.nodes}/4</b><small>${t('mining')}</small></div></div>${E.mineGate(state,m.floor+1)?'<p class="missing-info">'+t('mineLocked',{item:t(E.mineGate(state,m.floor+1))})+'</p>':''}<div class="mine-nodes">${[0,1,2,3].map(i=>`<span class="${i<m.nodes?'used':''}">◆</span>`).join('')}</div><div class="menu-row">${button('mineHit',t('quick')+' · 4 '+t('energy'),m.nodes>=4?'disabled':'')}${button('mineCareful',t('careful')+' · 8 '+t('energy'),m.nodes>=4?'disabled':'')}${button('mineDown',t('descend'),m.nodes<3||m.floor>=40||E.mineGate(state,m.floor+1)?'disabled':'','primary')}</div>`;foot=button('mineLeave',t('leaveMine'))+button('close',t('close'));}
    }else if(modal==='fish'){
      title=t('fishing');body=`<p>${t('fishHelp')}</p><div class="fish-track" role="img" aria-label="${esc(t('fishHelp'))}"><div class="fish-target" style="left:${50-fishWidth()/2}%;width:${fishWidth()}%"></div><div class="fish-cursor" id="fish-cursor" style="left:${fish.position}%"></div></div><p class="muted">${t('energy')}: ${Math.round(state.energy)} · Space / Enter</p>`;foot=button('close',t('cancel'))+button('reel',t('reel'),'','primary');
    }else if(modal==='ending'){
      title=t('title');body=`<div style="text-align:center"><div class="story-stars">✦ ✦ ✦ ✦</div><h2>${t('goalEnd')}</h2><p class="dialogue">${t('endingText')}</p><div class="summary-grid"><div><b>${state.endingDay}</b><small>${t('dayLabel')}</small></div><div><b>${state.stats.harvest}</b><small>${t('harvest')}</small></div><div><b>${fmt(state.stats.earned)}</b><small>G</small></div></div></div>`;foot=button('close',t('continue'),'','primary');
    }
    $('#modal-root').innerHTML=`<div class="overlay"><section class="modal ${cls}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-head"><h2 id="modal-title">${title}</h2>${modal==='welcome'?'':button('close','×',`aria-label="${t('close')}"`)}</header><div class="modal-body">${body}</div><div id="feedback" role="status" aria-live="polite" style="padding:0 20px;font-size:13px;color:#846840">${esc(message)}</div><footer class="modal-foot">${foot}</footer></section></div>`;
    $('.game-shell').inert=true;icons();$('.modal-body').scrollTop=oldScroll;const focus=oldFocus?.action?Array.from(document.querySelectorAll('.modal button')).find(b=>!b.disabled&&b.dataset.action===oldFocus.action&&b.dataset.id===oldFocus.id):null;(focus||$('.modal .primary')||$('.modal button'))?.focus({preventScroll:true});
  }
  let openNpc=null,imported=null;
  function fishWidth(){return E.fishWidth(state);}
  function fishPosition(time){return E.fishPosition(time-fish.start);}
  function resumeFish(){fish={start:performance.now(),position:E.fishPosition(0)};open('fish');}
  function startFish(){const r=act({type:'fishStart'},{keep:false});if(r.ok)resumeFish();}
  function reel(){if(!fish||modal!=='fish')return;const quality=E.fishQuality(state,fish.position);const r=act({type:'fishFinish',quality},{keep:false});fish=null;close();toast(explain(r));}
  function selectPlot(i){if(selected===i){act({type:'plot',index:i,crop:seed});return;}selected=i;const q=renderer.plotPoint(i);target={x:q.x+q.w/2,y:q.y+q.h+1};inspect();hotspots();}
  function travel(zone){if(act({type:'travel',zone},{keep:false}).ok){selected=-1;target=null;render();}}
  document.addEventListener('click',event=>{const el=event.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action,id=el.dataset.id,i=Number(el.dataset.index);
    if(a==='start'){save(true);close();if(recovered)toast(t('saveRecovered'));else if(firstPlot()<0)toast(t('welcomeTip'));if(state.fishing)resumeFish();return;}
    if(['help','settings','bag','shop','craft','journal','sleep','restart'].includes(a)){open(a);return;}
    if(a==='close'){close();return;}
    if(a==='travel'){travel(el.dataset.zone);return;}
    if(a==='plot'){selectPlot(i);return;}
    if(a==='beginPlot'){
      const index=firstPlot();
      if(index>=0){selectPlot(index);act({type:'plot',index,crop:seed});}
      return;
    }
    if(a==='fieldwork'){open('fieldwork');return;}
    if(a==='field'){
      act({type:'field',id,inside:el.dataset.inside==='true',harvest:el.dataset.harvest==='true',n:+el.dataset.n});
      return;
    }
    if(a==='work'){act({type:'plot',index:i,crop:seed});return;}
    if(a==='fertilize'){act({type:'fertilize',index:i});return;}
    if(a==='unselect'){selected=-1;inspect();hotspots();return;}
    if(a==='chooseSeed'){open('chooseSeed');return;}
    if(a==='seed'){seed=id;close();inspect();return;}
    if(a==='shopTab'){shopTab=id;message='';renderModal();return;}
    if(a==='craftTab'){craftTab=id;message='';renderModal();return;}
    if(a==='journalTab'){tab=id;message='';renderModal();return;}
    if(a==='restore'){open('journal','restore');return;}
    if(a==='orders'){open('journal','orders');return;}
    if(a==='animals'){open('animals');return;}
    if(a==='shopAnimals'){open('shop','livestock');return;}
    if(a==='buySeed'||a==='buySeed5'){act({type:'buySeed',id,n:a==='buySeed5'?5:1});return;}
    if(a==='sell'||a==='sellAll'){act({type:'sell',id,all:a==='sellAll'});return;}
    if(a==='forage'){const index=Number(id.slice(6)),pt=(window.MossScene?.points(state)||MossArt.points.forest)[index];target={x:pt[1],y:pt[2]+8};act({type:'forage',index});return;}
    if(a==='sleepNow'){const r=act({type:'sleep'},{keep:false,quiet:true});modal='morning';message=explain(r);renderModal();return;}
    if(a==='newGame'){state=E.create(Date.now());selected=-1;seed='radish';target=null;save();close();render();toast(t('welcomeTip'));return;}
    if(a==='npc'){openNpc=id;open('npc');return;}
    if(a==='gift'){act({type:'gift',id,item:$('#gift-item').value});return;}
    if(a==='fish'){startFish();return;}
    if(a==='reel'){reel();return;}
    if(a==='mine'){open('mine');return;}
    if(a==='mineEnter'){act({type:'mineEnter',floor:Number(el.dataset.floor)});return;}
    if(a==='mineHit'||a==='mineCareful'){act({type:'mineHit',careful:a==='mineCareful'});return;}
    if(a==='ceremony'){if(act({type:'ceremony'},{keep:false}).ok)open('ending');return;}
    if(a==='export'){const blob=new Blob([E.encode(state)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='mosslight-valley-day-'+state.day+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return;}
    if(a==='import'){$('#import-file').value='';$('#import-file').click();return;}
    if(a==='applyImport'){if(imported){state=imported;imported=null;selected=-1;target=null;seed=E.crops[E.season(state)*4].id;save();close();render();toast(t('saveImportOk'));if(state.fishing)resumeFish();}return;}
    if(['animal','upgrade','machine','profession','build','talk','eat','feed','pet','mineDown','mineLeave','waterAll'].includes(a)){act({type:a,id});return;}
    if(['bundle','order','claim'].includes(a)){act({type:a,index:i});return;}
    if(a==='make')act({type:'craft',id});
  });
  $('#import-file').addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;const candidate=file.size<=200000?E.decode(await file.text()):null;if(!candidate){toast(t('saveImportBad'));return;}imported=candidate;open('importConfirm');});
  const keys=new Set();
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(modal){if(e.key==='Escape'&&modal!=='welcome'){e.preventDefault();close();}if(modal==='fish'&&(e.code==='Space'||e.key==='Enter')&&!e.repeat){e.preventDefault();reel();}if(e.key==='Tab'){const focusable=Array.from($('.modal').querySelectorAll('button:not(:disabled),a,select')).filter(x=>x.getClientRects().length),first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}return;}
    if(e.target.matches('input,select,textarea'))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(k)){e.preventDefault();keys.add(k);target=null;}
    if(e.repeat)return;if(k==='b')open('bag');if(k==='p')open('shop');if(k==='c')open('craft');if(k==='j')open('journal');if(k==='escape')open('settings');if(k==='e'){e.preventDefault();if(selected>=0&&state.zone==='farm')act({type:'plot',index:selected,crop:seed});else{const nodes=[...document.querySelectorAll('.hotspot:not([hidden])')];let best=null,dist=Infinity;for(const el of nodes){const r=el.getBoundingClientRect(),c=$('#world').getBoundingClientRect(),p=renderer.project(state.player.x,state.player.y);const d=Math.hypot(r.x-c.x-p.x,r.y-c.y-p.y);if(d<dist){dist=d;best=el;}}best?.click();}}
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();});
  $('#world').addEventListener('pointerdown',e=>{if(modal)return;const r=e.currentTarget.getBoundingClientRect(),p=renderer.unproject(e.clientX-r.left,e.clientY-r.top);target={x:Math.max(38,Math.min(420,p.x)),y:Math.max(58,Math.min(321,p.y))};});
  function wake(){
    if(frame||document.hidden||(modal&&modal!=='fish'))return;
    lastTime=0;
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    if(document.hidden||(modal&&modal!=='fish')){renderer.walking=false;frame=0;return;}
    const dt=lastTime?Math.min(40,now-lastTime):0;lastTime=now;
    frame=requestAnimationFrame(tick);
    if(!modal){let dx=0,dy=0;const speed=dt*.075;if(keys.has('a')||keys.has('arrowleft'))dx=-speed;if(keys.has('d')||keys.has('arrowright'))dx=speed;if(keys.has('w')||keys.has('arrowup'))dy=-speed;if(keys.has('s')||keys.has('arrowdown'))dy=speed;
      if(target){const dist=Math.hypot(target.x-state.player.x,target.y-state.player.y);if(dist<speed){state.player.x=target.x;state.player.y=target.y;target=null;}else{dx=(target.x-state.player.x)/dist*speed;dy=(target.y-state.player.y)/dist*speed;}}
      if(dx||dy){state.player.x=Math.max(38,Math.min(420,state.player.x+dx));state.player.y=Math.max(58,Math.min(324,state.player.y+dy));}renderer.walking=!!(dx||dy);if(window.MossScene&&dx)MossScene.facing=dx<0?-1:1;
    }else{
      renderer.walking=false;
    }
    if(fish&&modal==='fish'&&$('#fish-cursor')){fish.position=fishPosition(now);$('#fish-cursor').style.left=fish.position+'%';}renderer.render(now);
  }
  document.addEventListener('visibilitychange',()=>{keys.clear();if(document.hidden){save(true);if(fish)fish.paused=performance.now();audio?.suspend();}else if(fish?.paused){fish.start+=performance.now()-fish.paused;delete fish.paused;}if(!document.hidden)wake();});
  window.addEventListener('pagehide',()=>save(true));window.addEventListener('boopland:languagechange',()=>{
    clearTimeout(toastTimer);$('#toast').classList.remove('show');$('#toast').textContent='';
    message='';render();if(modal)renderModal();});
  // QA is read-only: input tests use the same visible buttons as players.
  window.MossApp=Object.freeze({snapshot:()=>JSON.parse(JSON.stringify(state)),storageKey:key,view:()=>({modal,tab,shopTab,seed,selected})});
  render();open('welcome');
})();
