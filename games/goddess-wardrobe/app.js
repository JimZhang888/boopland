'use strict';
(()=>{
  const $=q=>document.querySelector(q), t=k=>BooplandI18n.t(k);
  const paths={
    back:'M20 12H4m7-7-7 7 7 7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',check:'M4 12l5 5L20 6',
    logo:'M11 11C5 1 1 3 2 8S6 15 11 12C6 13 3 22 1 22M13 11C19 1 23 3 22 8S18 15 13 12C18 13 19 22 23 22M4 10l6 1m10-1-6 1M11 13C10 17 8 19 7 22M13 13C14 17 16 19 17 22M10 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    task:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5m-5 1h10M12 6v5M10 8h4',
    album:'M5 3h14q2 0 2 2v14q0 2-2 2H5zM2 7h5m-5 5h5m-5 5h5M9 16l4-5 2 3 2-2 3 4M15 7a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
    heart:'M12 21C10 19 2 14 2 8A5.4 5.4 0 0 1 12 5.6A5.4 5.4 0 0 1 22 8C22 14 14 19 12 21Z',
    photo:'M4 6h4l2-3h4l2 3h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2M8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0M18 9h1',
    undo:'M9 4L3 10l6 6M3 10h11q7 0 7 6v3',redo:'M15 4l6 6-6 6m6-6H10q-7 0-7 6v3',
    reset:'M4 9a8.5 8.5 0 1 1 0 7M4 3v6h6',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3 3 3-3-3-3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
    zoom:'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15 15l6 6M7 10h6m-3-3v6',
    out:'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15 15l6 6M7 10h6',
    fashion:'M8 2v4q2 3 1 5-4 3-6 9 9 4 18 0-2-6-6-9-1-2 1-5V2M8 6q2-2 4 1 2-3 4-1M9 10h6m-7 2h8M10 15l-2 5m6-5 2 5',
    beauty:'M3 12h7v10H3zM4 12V7h5v5M5 7V3q0-2 3 0v4m6 10 2-9q-1-3 1-5l5 1q0 4-3 5l-2 9q-2 5-3-1M16 8l3 1',
    salon:'M12 2C1 2 5 15 2 19q4 3 7 1l1-4m4 0 1 4q3 2 7-1C19 15 23 2 12 2ZM7 10q5-1 6-6 1 4 4 6 0 6-5 7-5-1-5-7ZM6 13l-1 4m13-4 1 4',
    gems:'M3 3q0 11 9 12 9-1 9-12M6 3q0 8 6 9 6-1 6-9M12 15l-3 4 3 3 3-3zM3 7l2-1M19 6l2 1M6 11l1-1m10 0 1 1',
    extras:'M5 8h14l2 13H3zM8 9V6a4 4 0 0 1 8 0v3M4 12q8 6 16 0m-10 2h4v3h-4z',
    studio:'M3 4h18v16H3zM3 16l5-6 5 6 3-4 5 5M14 8a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='logo'?1.05:1.65)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  const key='boopland-goddess-wardrobe-v1', D=Studio;
  const quests=[['dress',2,'flowers'],['pants',1,'bag'],['skirt',6,'coat'],['dress',4,'neck'],['top',3,'hat'],['dress',5,'ear']];
  if(!window.BooplandProgress)return;
  const gallery=window.BooplandProgress();
  let stored={},unsaved=false;
  try{stored=JSON.parse(gallery.getItem(key))||{}}catch{unsaved=true;}
  let state=D.restore(stored.state),album=Array.isArray(stored.album)?stored.album.slice(0,24).map(D.restore):[];
  let done=new Set(Array.isArray(stored.done)?stored.done:[]),task=-1;
  let campaign=Number.isInteger(stored.campaign)&&D.series[stored.campaign]?stored.campaign:-1;
  let shots=D.restoreShots(stored.shots);
  let group='fashion',slot='dress',zoom=0,modal='',undo=[],redo=[],timer,toastKeys=[],version=0,photoUrl='';
  const dialog=$('dialog'),box=$('#content'),rack=$('#rack'),stage=$('#model');
  let firstPaint;
  if(window.BooplandLoader){
    BooplandLoader.waitFor(new Promise((resolve,reject)=>{firstPaint={resolve,reject};}));
  }
  function toast(...keys){
    toastKeys=keys;
    clearTimeout(timer);
    const el=$('#toast');el.hidden=false;el.textContent=keys.map(key=>t(key)).join(' · ');
    timer=setTimeout(()=>el.hidden=true,2400);
  }
  function readGallery(){
    if(unsaved)return;
    try{
      const current=JSON.parse(gallery.getItem(key));
      album=Array.isArray(current?.album)?current.album.slice(0,24).map(D.restore):[];
      done=new Set(Array.isArray(current?.done)?current.done:[]);
      // An edit in another tab can still add to the other lookbooks.
      const saved=D.restoreShots(current?.shots);
      saved.forEach((set,i)=>{if(i!==campaign)shots[i]=set;});
    }catch{unsaved=true;}
  }
  function persist(fromGallery=false){
    if(!fromGallery)readGallery();
    try{gallery.setItem(key,JSON.stringify({state,album,done:[...done],campaign,shots}));unsaved=false;return true;}
    catch{unsaved=true;toast('fail');return false;}
  }
  function score([k,scene,j]){return Number(state[k]>=0)+Number(state.scene===scene)+Number(state[j]>=0)}
  function check(){
    const btn=$('#mission');btn.hidden=task<0&&campaign<0;
    if(campaign>=0){
      const poses=shots[campaign],rules=D.brief(campaign,poses,state);
      btn.textContent=rules.length?'◎ '+(poses.length+1)+'/3 · ✓ '+rules.filter(r=>r.ok).length+'/4':t('series')+' ✓';
      btn.setAttribute('aria-label',t('series')+' '+btn.textContent);
      return;
    }
    btn.setAttribute('aria-label',t('task'));
    if(task>=0){
      const q=quests[task],n=score(q);
      btn.textContent=t('scene'+q[1])+' · '+n+'/3';
      if(n===3&&!done.has(task)){readGallery();done.add(task);persist(true);toast('done','scene'+q[1]);}
    }
  }
  function render(){
    const ticket=++version;
    stage.setAttribute('aria-busy','true');
    requestAnimationFrame(()=>{if(ticket===version)paint(ticket)});
    $('.stage').classList.toggle('closeup',zoom>0);
    $('#zoom').innerHTML=icon(zoom===2?'out':'zoom');
  }
  function paint(ticket){
    // Supersample strand edges even on 1x displays. Bound large desktop buffers.
    const scale=Math.min(2,Math.max(1,2560/Math.max(stage.clientWidth,stage.clientHeight)));
    const temp=document.createElement('canvas');
    temp.width=Math.round(stage.clientWidth*scale);temp.height=Math.round(stage.clientHeight*scale);
    if(!temp.width||!temp.height)return;
    D.picture(temp,state,zoom).then(()=>{
      if(ticket!==version)return;
      stage.width=temp.width;stage.height=temp.height;stage.getContext('2d').drawImage(temp,0,0);
      stage.removeAttribute('aria-invalid');
      firstPaint?.resolve();firstPaint=null;
    }).catch(error=>{
      if(ticket!==version)return;
      stage.setAttribute('aria-invalid','true');
      firstPaint?.reject(error);firstPaint=null;
      toast('wardrobeLayers.failed');
    }).finally(()=>{
      if(ticket===version)stage.removeAttribute('aria-busy');
    });
  }
  function refresh(){
    render();check();
    $('[data-action=scene]').textContent=t('scene'+state.scene);
    $('[data-action=undo]').disabled=!undo.length;
    $('[data-action=redo]').disabled=!redo.length;
    $('[data-action=save]').setAttribute('aria-pressed',album.some(s=>D.same(s,state)));
    document.querySelectorAll('[data-item]').forEach(btn=>{
      const i=Number(btn.dataset.item);
      btn.setAttribute('aria-pressed',slot==='look'?D.same(state,D.looks[i]):state[slot]===i);
    });
  }
  function change(next){
    if(D.same(next,state)){if(stage.hasAttribute('aria-invalid'))render();return;}
    undo.push(state);if(undo.length>40)undo.shift();
    redo=[];state=next;persist();refresh();
  }
  const tabs=(keys,current,type)=>keys.map(k=>'<button data-'+type+'="'+k+'" aria-pressed="'+(k===current)+'">'+(type==='group'?icon(k):'')+t(k)+'</button>').join('');
  function sceneCards(container){
    for(const img of container.querySelectorAll('img[data-scene]')){
      D.sceneSource(Number(img.dataset.scene)).then(src=>{
        if(img.isConnected)img.src=src;
      }).catch(()=>{img.alt=t('wardrobeLayers.failed')});
    }
  }
  function shelf(reset=true){
    const active=document.activeElement?.dataset;
    $('#groups').innerHTML=tabs(Object.keys(D.groups),group,'group');
    $('#sub').innerHTML=tabs(D.groups[group],slot,'slot');
    const list=Array.from({length:D.counts[slot]},(_,i)=>i);
    if(D.optional.includes(slot))list.unshift(-1);
    $('#items').innerHTML=list.map(i=>'<button class="card" data-item="'+i+'">'+D.card(slot,i)+'<span>'+t(i===-1?'none':slot+i)+'</span><i class="tick">'+icon('check')+'</i></button>').join('');
    if(slot==='scene')sceneCards($('#items'));
    refresh();
    if(reset)rack.scrollTop=0;
    // Rebuilding the strips removes the focused button. Keep keyboard navigation in the chosen category.
    if(active?.group)$('#groups [aria-pressed=true]').focus({preventScroll:true});
    else if(active?.slot)$('#sub [aria-pressed=true]').focus({preventScroll:true});
    else if(!reset&&active?.item!==undefined)$('#items [data-item="'+active.item+'"]')?.focus({preventScroll:true});
    for(const id of ['#groups','#sub']){
      const holder=$(id),el=holder.querySelector('[aria-pressed=true]');
      const delta=el.getBoundingClientRect().left-holder.getBoundingClientRect().left;
      if(delta<0||delta+el.offsetWidth>holder.clientWidth)holder.scrollLeft+=delta-(holder.clientWidth-el.offsetWidth)/2;
    }
  }
  function browse(g,k=D.groups[g][0]){
    if(g!==group)$('#sub').scrollLeft=0;
    group=g;slot=k;
    zoom=g==='beauty'||g==='salon'||['ear','neck','glasses'].includes(k)?2:k==='pin'?1:0;
    shelf();
  }
  function seriesPanel(){
    const i=campaign,set=D.series[i],poses=shots[i],rules=D.brief(i,poses,state);
    box.innerHTML='<div class="series-tabs">'+D.series.map((s,n)=>
      '<button data-series="'+n+'" aria-pressed="'+(n===i)+'">'+t(s.keep)+' · '+shots[n].length+'/3</button>').join('')+'</div>'+
      '<p>'+t('brief')+'</p><div class="proofs">'+set.sets.map(([scene],j)=>
        '<button data-proof="'+j+'" '+(poses[j]?'':'disabled')+'><img alt="" '+(poses[j]?'':'data-scene="'+scene+'"')+'><span>'+(j+1)+' · '+t('scene'+scene)+'</span></button>'
      ).join('')+'</div>';
    sceneCards(box);
    // Repaint from the saved selections, never store image data in a save.
    const thumbs=box.querySelectorAll('.proofs img');
    (async()=>{
      for(const [j,look] of poses.entries()){
        if(!thumbs[j].isConnected)return;
        const pic=document.createElement('canvas');pic.width=272;pic.height=340;
        try{await D.picture(pic,look);thumbs[j].src=pic.toDataURL();}
        catch{thumbs[j].alt=t('wardrobeLayers.failed');}
      }
    })();
    const sheet=document.createElement('div');
    sheet.className='brief';
    sheet.innerHTML=rules.map(({slot:k,allowed,ok},j)=>{
      const name=(j===1?t('keep')+' · ':j>1?t('different')+' · ':'')+t(k);
      const list=allowed?allowed.map(v=>t(k+v)).join(' / '):'';
      return '<button data-guide="'+k+'" class="'+(ok?'ready':'')+'"><b>'+(ok?'✓ ':'○ ')+name+'</b><span>'+list+'</span>›</button>';
    }).join('')+'<div class="series-actions">'+
      (poses.length?'<button data-retake>'+icon('undo')+t('undo')+'</button>':'')+
      (rules.length?'<button data-shoot class="primary" '+(rules.every(r=>r.ok)?'':'disabled')+'>'+icon('photo')+t('shoot')+'</button>':
        '<strong>✓ '+t('done')+'</strong>')+
      '<button data-task="-1">'+t('off')+'</button></div>';
    box.append(sheet);
  }
  function nextScene(){
    const poses=shots[campaign],set=D.series[campaign].sets[poses.length];
    if(set){
      const next=D.select(state,'scene',set[0]);
      if(!D.same(next,state))change(next);
    }
    persist();check();open('series');
  }
  function open(name){
    if(name==='album'||name==='task')readGallery();
    modal=name;dialog.querySelector('h2').textContent=t(name);box.replaceChildren();
    if(!dialog.open)dialog.showModal();
    if(name==='series')seriesPanel();
    else if(name==='photo'){
      const pic=document.createElement('canvas');
      pic.width=1600;pic.height=2000;
      D.picture(pic,state,zoom).then(()=>{
        if(modal!=='photo')return;
        photoUrl=pic.toDataURL('image/png');
        box.innerHTML='<img alt="'+t('photo')+'" src="'+photoUrl+'"><a class="primary" download="Goddess-'+Date.now()+'.png" href="'+photoUrl+'">'+t('download')+'</a>';
      }).catch(()=>{if(modal==='photo')box.textContent=t('wardrobeLayers.failed');});
    }else if(name==='album'){
      if(!album.length){box.textContent=t('empty');return;}
      box.innerHTML='<div class="gallery">'+album.map((s,i)=>'<div><button class="card" data-wear="'+i+'" aria-label="'+t('album')+' '+(i+1)+'"><img alt=""></button><button data-remove="'+i+'">'+t('remove')+'</button></div>').join('')+'</div>';
      // Paint thumbnails one at a time so a full album doesn't allocate 24 full-size figures at once.
      const thumbnails=[...box.querySelectorAll('img')];
      (async()=>{
        for(const [i,im] of thumbnails.entries()){
          if(!im.isConnected)return;
          const pic=document.createElement('canvas');pic.width=272;pic.height=340;
          try{await D.picture(pic,album[i]);im.src=pic.toDataURL();}
          catch{im.alt=t('wardrobeLayers.failed');}
        }
      })();
    }else{
      box.innerHTML='<button class="primary" data-series="'+Math.max(0,campaign)+'">'+t('series')+' · '+shots.reduce((sum,set)=>sum+set.length,0)+'/9 ›</button><p>'+t('match')+'</p>'+quests.map((q,i)=>'<button class="quest '+(i===task?'active':'')+'" data-task="'+i+'"><img alt="" data-scene="'+q[1]+'"><span>'+t('scene'+q[1])+' · '+score(q)+'/3 '+(done.has(i)?'✓ '+t('done'):'')+'<small>'+[t(q[0]),t('scene'+q[1]),t(q[2])].join(' + ')+'</small></span></button>').join('')+
        (task>=0||campaign>=0?'<button data-task="-1">'+t('off')+'</button>':'');
      sceneCards(box);
    }
  }
  dialog.addEventListener('close',()=>{modal='';photoUrl='';box.replaceChildren()});
  function act(key){
    if(['album','photo','task'].includes(key))open(key);
    if(key==='close')dialog.close();
    if(key==='zoom'){zoom=(zoom+1)%3;render();}
    if(key==='shuffle'){zoom=0;change(D.shuffle(state));}
    if(key==='reset'){zoom=0;change({...D.base});refresh();}
    if(key==='undo'||key==='redo'){
      const [from,to]=key==='undo'?[undo,redo]:[redo,undo];
      if(from.length){to.push(state);state=from.pop();persist();refresh();}
    }
    if(key==='save'){
      readGallery();
      if(album.some(s=>D.same(s,state)))return toast('saved');
      if(album.length===24)return toast('full');
      album.unshift(state);if(persist(true))toast('saved');refresh();
    }
    if(key==='scene')browse('studio');
    if(key==='prev'||key==='next')change(D.select(state,'scene',(state.scene+(key==='prev'?-1:1)+D.counts.scene)%D.counts.scene));
  }
  document.addEventListener('click',event=>{
    const btn=event.target.closest('button');if(!btn)return;
    const d=btn.dataset;
    if(d.group)browse(d.group);
    if(d.slot)browse(group,d.slot);
    if(d.item!==undefined){
      const i=Number(d.item);
      change(D.select(state,slot,D.optional.includes(slot)&&state[slot]===i?-1:i));
    }
    if(btn=== $('#mission')&&campaign>=0)open('series');
    else if(d.action)act(d.action);
    if(d.series!==undefined){
      const index=Number(d.series);
      if(index===campaign)open('series');
      else{campaign=index;task=-1;nextScene();}
    }
    if(d.guide){
      dialog.close();
      browse(Object.keys(D.groups).find(g=>D.groups[g].includes(d.guide)),d.guide);
    }
    if(d.shoot!==undefined&&campaign>=0){
      const poses=shots[campaign];
      if(poses.length<3&&D.brief(campaign,poses,state).every(rule=>rule.ok)){
        poses.push({...state});nextScene();
      }
    }
    if(d.retake!==undefined&&campaign>=0){
      const prev=shots[campaign].pop();
      if(prev)change(prev);
      nextScene();
    }
    if(d.proof!==undefined&&campaign>=0){
      const look=shots[campaign][Number(d.proof)];
      if(look){zoom=0;change(look);refresh();dialog.close();}
    }
    if(d.wear!==undefined){zoom=0;change(album[d.wear]);refresh();dialog.close();}
    if(d.remove!==undefined){
      const index=Number(d.remove),focus=btn===document.activeElement;
      const outfit=album[index];
      readGallery();
      album=album.filter(item=>!D.same(item,outfit));persist(true);open('album');refresh();
      if(focus)($('[data-wear="'+Math.min(index,album.length-1)+'"]')||$('dialog [data-action=close]')).focus();
    }
    if(d.task!==undefined){
      campaign=-1;task=Number(d.task);persist();dialog.close();
      if(task>=0){browse('fashion',quests[task][0]);change(D.select(state,'scene',quests[task][1]));}
      check();
    }
  });
  for(const strip of [$('#groups'),$('#sub')])strip.addEventListener('wheel',ev=>{
    if(strip.scrollWidth>strip.clientWidth&&ev.deltaY&&!ev.ctrlKey){strip.scrollLeft+=ev.deltaY;ev.preventDefault();}
  },{passive:false});
  function translate(){
    if(!$('#toast').hidden)$('#toast').textContent=toastKeys.map(key=>t(key)).join(' · ');
    document.querySelectorAll('[data-action]').forEach(b=>{
      b.title=t(b.dataset.action);b.setAttribute('aria-label',b.title);
    });
    shelf(false);if(modal)open(modal);
  }
  window.addEventListener('boopland:languagechange',translate);
  new ResizeObserver(render).observe(stage);
  translate();
})();
