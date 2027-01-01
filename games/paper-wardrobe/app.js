(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const extraText = {
    prevLook: ["上一套","Previous look","前の服装","이전 코디","Tenue précédente","Vorheriger Look","Look anterior","Look anterior","Bộ trước","Önceki kombin","Gaya sebelumnya","上一套","Предыдущий образ","Look precedente"],
    nextLook: ["下一套","Next look","次の服装","다음 코디","Tenue suivante","Nächster Look","Siguiente look","Próximo look","Bộ sau","Sonraki kombin","Gaya berikutnya","下一套","Следующий образ","Look successivo"],
    mix: ["拆件拼搭","Mix looks","着回し","코디 조합","Mixer les tenues","Looks mischen","Mezclar looks","Misturar looks","Phối lại","Kombinle","Padu padan","拆件拼搭","Сочетания","Combina look"],
    mixGuide: ["点右图或下方单品试穿，翻页可继续借衣。点左图收起配饰。","Tap the right look or a piece to try it. Browse for more. Tap accessories on the left to remove them.","右の服や下のアイテムをタップ。別のページの服も借りられます。左で小物を外します。","오른쪽 옷이나 아래 아이템을 눌러 입어 보세요. 다른 페이지에서도 골라요. 왼쪽 액세서리는 눌러 벗어요.","Touchez la tenue de droite ou une pièce pour l’essayer. Changez de page pour continuer. À gauche, touchez un accessoire pour le retirer.","Tippe rechts aufs Outfit oder unten auf ein Teil. Blättere für mehr. Tippe links auf Accessoires zum Ablegen.","Toca el look derecho o una prenda para probarla. Cambia de página para combinar más. Toca los accesorios de la izquierda para quitarlos.","Toque na roupa da direita ou numa peça para provar. Vire a página para combinar mais. Toque nos acessórios à esquerda para removê-los.","Chạm trang phục bên phải hoặc món bên dưới để thử. Lật trang để phối thêm. Chạm phụ kiện bên trái để tháo.","Sağdaki giysiye ya da aşağıdaki parçaya dokun. Başka sayfalardan da seç. Soldaki aksesuara dokunarak çıkar.","Ketuk busana kanan atau item di bawah untuk mencoba. Buka halaman lain untuk memadukan lagi. Ketuk aksesori kiri untuk melepas.","點右圖或下方單品試穿，翻頁可繼續借衣。點左圖收起配飾。","Примеряйте вещи с фото справа или из списка. Листайте, чтобы добавить другие. Нажмите на аксессуар слева, чтобы его снять.","Tocca il look a destra o un capo per provarlo. Sfoglia le pagine per altri capi. Tocca gli accessori a sinistra per toglierli."],
    wearMix: ["穿上这套","Wear this look","これを着る","이대로 입기","Porter cette tenue","Anziehen","Usar este look","Vestir este look","Mặc bộ này","Bunu giy","Pakai gaya ini","穿上這套","Надеть","Indossa"],
    trip: ["旅行衣箱","Travel trunk","旅のトランク","여행 가방","Valise de voyage","Reisekoffer","Maleta de viaje","Mala de viagem", "Vali du lịch", "Seyahat valizi", "Koper perjalanan", "旅行衣箱", "Чемодан", "Valigia da viaggio"],

    depart: ["出发","Depart","出発","출발","Partir","Los","Salir","Partir", "Lên đường", "Yola çık", "Berangkat", "出發", "В путь", "Parti"],
    repack: ["重新装箱","Repack","詰め直す","다시 싸기","Refaire","Neu packen","Rehacer","Refazer", "Xếp lại vali", "Valizi yeniden hazırla", "Kemas ulang", "重新裝箱", "Собрать заново", "Rifai la valigia"],
    confirm: ["重新装箱会清空本次三套搭配，保留最高分。继续吗？","Clear these three looks and keep your best score?","最高点を残して3コーデを消しますか？","최고점을 남기고 세 코디를 지울까요?","Effacer les trois tenues en gardant le record ?","Drei Looks löschen und Bestwert behalten?","¿Borrar los tres conjuntos y guardar el récord?","Apagar os três looks e manter o recorde?", "Xếp lại vali sẽ xóa 3 bộ đồ vừa phối nhưng vẫn giữ điểm cao nhất. Tiếp tục?", "Valizi yeniden hazırlarsan bu üç kombin silinir. En iyi puanın korunur. Devam edilsin mi?", "Mengemas ulang akan menghapus ketiga paduan ini. Skor tertinggi tetap tersimpan. Lanjutkan?", "重新裝箱會清空本次三套搭配，保留最高分。繼續嗎？", "Если собрать чемодан заново, все три образа будут удалены. Рекорд сохранится. Продолжить?", "Rifacendo la valigia perderai i tre abbinamenti. Il record rimarrà salvato. Vuoi continuare?"],
    print: ["三联明信片","Triptych","三連ポストカード","세 장 엽서","Carte triptyque","Dreierkarte","Tríptico","Tríptico", "Bưu thiếp ba ảnh", "Üçlü kartpostal", "Kartu pos tiga foto", "三聯明信片", "Открытка из трёх фото", "Cartolina con tre foto"]
  };
  BooplandI18n.register('paper-wardrobePlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('paper-wardrobePlus.' + key, args);

  const E=window.PaperWardrobe,A=window.WardrobeArt,I=window.BooplandI18n;
  const $=id=>document.getElementById(id),t=(key,values)=>I.t('wardrobe.'+key,values),name=id=>t('item_'+id),taskName=id=>t('task_'+id);
  const storageKey='boopland-paper-wardrobe-v1';
  const scenes=E.items.filter(piece=>piece.slot==='background').map(piece=>piece.id);
  const history=[],future=[];
  const inspirationIndex={free:1,task:0};
  let state,storageOK=true,category='top',closeup=false;
  let modal=null,exportURL=null,exportPending=false,statusTimer;
  const currentTask=()=>E.tasks.find(task=>task.id===state.task);
  const inSeries=()=>state.mode==='series';
  const plan=()=>E.seriesPlan(state.series.day);
  const seriesCount=()=>Object.keys(state.series.looks).length;
  const preview=()=>inSeries()?E.seriesResult(state.series,state.outfit,currentTask()):E.evaluate(state.outfit,currentTask());
  const escape=A.escape;
  try {
    state=E.sanitize(JSON.parse(pageStorage().getItem(storageKey)));
  }catch{
    state=E.freshState();
    storageOK=false;
  }
  document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=A.icon(node.dataset.icon));
  function status(key,values={}){
    showStatus(t(storageOK?key:'storageError',values),storageOK?2100:5000);
  }
  function showStatus(text,delay){
    clearTimeout(statusTimer);
    $('status').textContent=text;
    $('status').classList.add('shown');
    statusTimer=setTimeout(()=>$('status').classList.remove('shown'),delay);
  }
  function persist(){
    try{
      let current=state;
      if(state.series.day!==E.localDay()){
        const other=JSON.parse(pageStorage().getItem(storageKey));
        if(other?.series?.day===E.localDay()){
          if(inSeries())return;
          current={...state,series:other.series};
        }
      }
      pageStorage().setItem(storageKey,JSON.stringify(current));
      storageOK=true;
    }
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
    top:['oatKnit','roseBlouse','yogaTee','cherryTee','sageCardigan','moonTee','marinerTee','catTee','pocketTee','sunTee','mintCrop','laceCami','navyCrop','peachCrop','coralCami','daisyTank','courtPolo','trackZip'],
    hair:['honeyBob','inkBraid','chestnutWaves','himeBlack','pixieBlack','twinBlack','straightLob','collarWaves','pearlLob','sportPony','doubleBun','braidedUpdo'],
    feet:['blackSheer','nudeSheer','whiteSheer'],
    dress:['rubyGown','ivyGown','sailorSwim','teaDress','champagneGown','iceGown','violetGown','noirGown','dotSwim','surfSuit'],
    bottom:['sagePleats','tierMini','lilacYoga','cuffJeans','roseMini','graphiteYoga','cargoJeans','slimJeans','flareJeans','denimShorts','runShorts','denimMini','courtSkirt','trackPants','latteMini'],
    accessory:['rubyHeart','jadeDrop','moonChain','daisyChain','pearlBangle','goldCuff','jadeBangle','silkBand','leatherWatch','petalWatch','sportWatch','goldWatch','crystalCrown','daisyCrown','roundSpecs','sunSpecs']
  };
  function loadCards(container){
    for(const image of container.querySelectorAll('image[data-backdrop]')){
      const id=image.dataset.backdrop;
      loadBackdrop(id).then(()=>{
        if(!image.isConnected)return;
        image.setAttribute('href',window.WardrobeSceneArt[id]);
        image.removeAttribute('data-backdrop');
      }).catch(()=>{
        if(image.isConnected)image.ownerSVGElement.replaceWith(I.t('wardrobeLayers.failed'));
      });
    }
    for(const image of container.querySelectorAll('image[data-sprite]')){
      const id=image.dataset.sprite;
      loadWardrobeLayer(window.WardrobeCardFiles[id]).then(()=>{
        if(!image.isConnected)return;
        const src=window.WardrobeSprites[id][2];
        if(!src)throw Error('Missing card '+id);
        image.setAttribute('href',src);
        image.removeAttribute('data-sprite');
      }).catch(()=>{
        if(image.isConnected)image.ownerSVGElement.replaceWith(I.t('wardrobeLayers.failed'));
      });
    }
  }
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
    loadCards($('items'));
    $('closet-scroll').scrollTop=scroll;
    updateItemBadges();
  }
  function browse(id,itemId){
    if(id!==category)setCloseup(id==='hair');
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
  async function loadBackdrop(id){
    if(window.WardrobeSceneArt[id])return;
    await loadWardrobeLayer(window.WardrobeSceneFiles[id]);
    if(!window.WardrobeSceneArt[id])throw Error('Missing backdrop '+id);
  }
  function loadPiece(id){
    if(window.WardrobeSceneFiles[id])return loadBackdrop(id);
    const layer=window.WardrobeWear[id];
    if(!layer||layer[2])return;
    return loadWardrobeLayer(window.WardrobeFiles[id]).then(()=>{
      if(!layer[2])throw Error('Missing layer '+id);
    });
  }
  const loadLook=outfit=>Promise.all(Object.values(outfit).map(loadPiece));
  function setCloseup(on){
    if(closeup===on)return;
    closeup=on;
    $('closeup').setAttribute('aria-pressed',String(on));
    const label=$('export').querySelector('span');
    label.dataset.i18n=on?'wardrobe.avatar':'wardrobe.export';
    label.textContent=t(on?'avatar':'export');
    previewLook(state.outfit);
  }
  let revision=0;
  function previewLook(outfit){
    const stage=$('stage'),ticket=++revision;
    const apply=()=>{
      if(ticket!==revision)return;
      stage.classList.toggle('closeup',closeup);
      stage.style.backgroundImage=closeup?'':'url("'+window.WardrobeSceneArt[outfit.background]+'")';
      stage.innerHTML=A.render(outfit,{stage:true,closeup});
      stage.setAttribute('aria-label',[t(closeup?'closeup':'preview'),t('expression'+outfit.expression),...E.slots.filter(slot=>outfit[slot]).map(slot=>name(outfit[slot]))].join(' · '));
      stage.removeAttribute('aria-busy');
      stage.removeAttribute('aria-invalid');
    };
    // Keep the last complete outfit until the current selection is ready.
    // A slow previous choice must never overwrite a later tap or undo.
    if(window.WardrobeSceneArt[outfit.background]&&
       !Object.values(outfit).some(id=>window.WardrobeWear[id]?.[2]===null))return apply();
    stage.setAttribute('aria-busy','true');
    const ready=loadLook(outfit).then(apply);
    window.BooplandLoader?.waitFor(ready);
    ready.catch(()=>{
      if(ticket!==revision)return;
      stage.removeAttribute('aria-busy');
      stage.setAttribute('aria-invalid','true');
      showStatus(I.t('wardrobeLayers.failed'),3500);
    });
  }
  function render(){
    const outfit=state.outfit;
    $('inspire').classList.toggle('on-left',['postage','littleCat','sparkles'].includes(outfit.sticker));
    previewLook(outfit);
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
    if($('stage').hasAttribute('aria-invalid')&&state.outfit[E.byId[id].slot]===id){
      previewLook(state.outfit);return;
    }
    const next=E.equip(state.outfit,id,state);
    if(!next){showLocked(id);return;}
    if(closeup&&!['hair','hat','neck','glasses','coat','dress','top','bag'].includes(E.byId[id].slot))setCloseup(false);
    if(drop&&state.outfit[E.byId[id].slot]===id)return;
    changeOutfit(next);
  }
  function selectTask(id,series=false){
    const task=E.tasks.find(task=>task.id===id);
    if(!task)return;
    setCloseup(false);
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
    loadCards($('dialog-content'));
    // Saved looks can include pieces not yet tried during this session.
    for(const image of $('dialog-content').querySelectorAll('image[data-layer]')){
      const id=image.dataset.layer;
      const svg=image.ownerSVGElement;
      svg.style.visibility='hidden';
      Promise.resolve(loadPiece(id)).then(()=>{
        if(!image.isConnected)return;
        image.setAttribute('href',window.WardrobeWear[id][2]);
        image.removeAttribute('data-layer');
        if(!svg.querySelector('image[data-layer]'))svg.style.visibility='';
      }).catch(()=>{if(image.isConnected)svg.replaceWith(I.t('wardrobeLayers.failed'));});
    }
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
    if(day===state.series.day)return state.series;
    try{
      const other=JSON.parse(pageStorage().getItem(storageKey));
      if(other?.series?.day===day)return E.sanitize(other).series;
    }catch{}
    return {day,looks:{}};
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
  const tripKey=storageKey+'-trip';
  const tripHistory=E.routes.map(()=>[]);
  let book,tripURL,packCategory='dress',goalOpen=false;
  try{book=E.tripBook(state,JSON.parse(pageStorage().getItem(tripKey)));}
  catch{book=E.tripBook(state);}
  function saveTrip(){
    try{pageStorage().setItem(tripKey,JSON.stringify(book));}
    catch{storageOK=false;}
  }
  function showPacking(category){
    const {ids}=book.pages[book.active];
    packCategory=category;
    const categories=E.categories.filter(id=>id!=='hair'&&id!=='scene');
    const tabs=categories.map(id=>`<button data-pack-category="${id}" aria-pressed="${id===category}" title="${escape(t(id))}" aria-label="${escape(t(id))}">${A.icon(id)}</button>`).join('');
    const options=E.travelItems(state).filter(i=>i.category===category).map(i=>{
      const packed=ids.includes(i.id);
      return `<button class="item-card" data-add="${i.id}" ${packed?'disabled':''} aria-pressed="${packed}">
        ${A.thumbnail(i)}<span class="item-name">${escape(name(i.id))}</span>
        <span class="item-tags">${escape(i.tags.map(tag=>t(tag)).join(' · '))}</span><i class="mark">${A.icon('check')}</i></button>`;
    }).join('');
    openModal(t(category)+' · '+ids.length+'/8',`<div class="packing-tabs"><button data-trip aria-label="${escape(plus('trip'))}">${A.icon('back')}</button>${tabs}</div>
      <div class="packing-grid">${options}</div>`,{type:'packing'});
  }
  function tripPicker(){
    const choices=book.pages.map((page,i)=>{
      const medal=page.record&&E.tripScore(page.record.looks,E.routes[i]).light;
      return `<option value="${i}" ${i===book.active?'selected':''}>${medal?'★ ':''}${i+1} · ${escape(t('route'+i))} · ${page.best}/300</option>`;
    }).join('');
    return `<select id="itinerary" aria-label="${escape(t('routes'))}">${choices}</select>`;
  }
  function showTrip(focus){
    const index=book.active,trip=book.pages[index],route=E.routes[index];
    const {ids,started,looks,best,stop}=trip,task=route[stop],look=looks[stop];
    const current=started?E.tripScore(looks,route):null;
    const pieces=ids.map(id=>{
      const item=E.byId[id],worn=started&&look[item.slot]===id;
      const next=started&&E.tryPacked(ids,look,id,task);
      const gain=next?E.evaluate(next,task).score-current.scores[stop]:0;
      const blocked=started&&!next&&!worn;
      const badge=gain>0?`<small class="gain">+${gain}</small>`:'';
      const label=escape(name(id));
      return `<button data-pack="${id}" aria-pressed="${worn}" title="${label}" aria-label="${label}${gain>0?' +'+gain:''}" ${blocked?'disabled':''}>${A.thumbnail(item)}<span>${started?(worn?'✓ ':''):'− '}${label}</span>${badge}</button>`;
    }).join('');
    const stops=route.map((task,i)=>`<button data-stop="${i}" aria-pressed="${i===stop}">${escape(taskName(task.id))}${started?' · '+current.scores[i]:''}</button>`).join('');
    const fill=`<button class="trip-empty" data-fill aria-label="${escape(t('closet'))}">＋</button>`.repeat(8-ids.length);
    const grid=`<div class="trip-grid">${pieces}${fill}</div>`;
    const counter=current?escape(t('lightCount',{looks:current.distinct,pieces:current.count})):'';
    const goal=`<details class="trip-goal${current?.light?' gold':''}" ${goalOpen?'open':''}><summary>${current?.light?'★':'☆'} ${escape(t('lightBadge'))} <b>${counter}</b></summary>${escape(t('lightGoal'))}</details>`;
    let main;
    if(!started){
      main=`<p>${escape(t('packTip'))}</p>${grid}<div class="trip-controls">
        <button data-trip-undo ${tripHistory[index].length?'':'disabled'}>${A.icon('undo')}${escape(t('undo'))}</button>
        <button class="primary" data-depart ${E.canPack(ids)?'':'disabled'}>${escape(plus('depart'))} · ${ids.length}/8 →</button></div>`;
    }else{
      const rows=E.evaluate(look,task).rows.map(r=>`<span class="${r.points===r.max?'met':''}">${escape(t(r.key))} ${r.points}/${r.max}</span>`).join('');
      main=`<div class="trip-fitting"><div>${A.render(look)}</div><div><div class="trip-scores">${rows}</div>${grid}</div></div>
        <div class="trip-controls"><button data-trip-undo aria-label="${escape(t('undo'))}" title="${escape(t('undo'))}" ${tripHistory[index].length?'':'disabled'}>${A.icon('undo')}</button>
        <button data-repack>${escape(plus('repack'))}</button>
        <button class="primary" data-print-trip ${exportPending?'disabled':''}>${escape(plus('print'))} · ${current.total}/300</button></div>`;
    }
    const review=trip.record?`<button data-best-trip ${exportPending?'disabled':''}>${A.icon('card')}${escape(t('recordCard'))}</button>`:'';
    const body=`<div class="trip-notes"><div class="trip-controls route-bar">${tripPicker()}${review}</div>
      <div class="trip-stops">${stops}</div><p>${escape(t('task_'+task.id+'Desc'))}</p>${goal}</div>
      <div class="trip-outfits">${main}</div>`;
    const content=$('dialog-content');
    const scroll=modal?.type==='trip'?content.scrollTop:0;
    const notesScroll=content.querySelector('.trip-notes')?.scrollTop||0;
    openModal(plus('trip'),body,{type:'trip'});
    $('itinerary').title=t('best',{score:best});
    content.querySelector('details').ontoggle=event=>{goalOpen=event.target.open;};
    $('itinerary').onchange=event=>{
      book.active=Number(event.target.value);
      saveTrip();showTrip('#itinerary');
    };
    content.scrollTop=scroll;
    content.querySelector('.trip-notes').scrollTop=notesScroll;
    if(focus)content.querySelector(focus)?.focus({preventScroll:true});
  }
  function editTrip(b){
    const index=book.active,trip=book.pages[index],route=E.routes[index],history=tripHistory[index];
    const {ids,looks,stop,started}=trip;
    if(b.hasAttribute('data-print-trip')||b.hasAttribute('data-best-trip'))return printTrip(b.hasAttribute('data-best-trip'));
    if(b.hasAttribute('data-fill'))return showPacking(packCategory);
    let focus;
    if(b.dataset.stop!=null){
      trip.stop=Number(b.dataset.stop);
      focus=`[data-stop="${trip.stop}"]`;
    }else if(b.hasAttribute('data-trip-undo')){
      const previous=history.pop();
      if(!previous)return;
      if(started){trip.stop=previous.stop;looks[trip.stop]=previous.look;}
      else trip.ids=previous;
      focus='[data-trip-undo]';
    }else if(b.dataset.pack){
      const id=b.dataset.pack;
      if(!started){
        history.push([...ids]);
        packCategory=E.byId[id].category;
        trip.ids=ids.filter(i=>i!==id);
        focus='[data-fill]';
      }else{
        const next=E.tryPacked(ids,looks[stop],id,route[stop]);
        if(!next)return;
        history.push({stop,look:looks[stop]});
        looks[stop]=next;
        E.recordTrip(trip,route);
        focus=`[data-pack="${id}"]`;
      }
    }else if(b.hasAttribute('data-depart')||b.hasAttribute('data-repack')){
      if(started&&!confirm(plus('confirm')))return;
      history.length=0;
      book.pages[index]=E.suitcase(state,{...trip,stop:0,started:!started},index);
      $('dialog-content').scrollTop=0;
      focus='[data-stop="0"]';
    }else return;
    if(history.length>25)history.shift();
    saveTrip();showTrip(focus);
  }
  async function printTrip(best=false){
    if(exportPending)return;
    const lang=I.language;
    const index=book.active,trip=book.pages[index],view=modal;
    const looks=(best?trip.record:trip).looks.map(o=>({...o}));
    exportPending=true;
    $('dialog-content').querySelectorAll('[data-print-trip],[data-best-trip],#itinerary').forEach(el=>el.disabled=true);
    try{
      await Promise.all(looks.map(loadLook));
      const canvas=document.createElement('canvas');canvas.width=2340;canvas.height=1080;
      const ctx=canvas.getContext('2d');
      let total=0;
      for(const [i,task] of E.routes[index].entries()){
        const score=E.evaluate(looks[i],task).score;
        total+=score;
        const svg=A.render(looks[i],{postcard:true,title:t('route'+index),caption:taskName(task.id),date:score+' / 100'});
        const src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
        try{
          const img=new Image();img.src=src;await img.decode();ctx.drawImage(img,i*780,0,780,1080);
        } finally{URL.revokeObjectURL(src);}
      }
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob)throw Error('PNG');
      if(modal!==view||lang!==I.language)return;
      if(tripURL)URL.revokeObjectURL(tripURL);
      tripURL=URL.createObjectURL(blob);
      const label=best?t('recordCard'):plus('print');
      const medal=E.tripScore(looks,E.routes[index]).light?'★ ':'';
      openModal(medal+label+' · '+total+'/300',`<img class="trip-print" alt="${escape(label)}" src="${tripURL}"><div class="trip-controls"><button data-trip>← ${escape(plus('trip'))}</button><a class="primary export-link" download="paper-wardrobe-trip.png" href="${tripURL}">↓ ${escape(t('download'))}</a></div>`,{type:'tripPrint'});
    }catch{
      if(modal===view)openModal(plus('print'),`<p>${escape(t('exportError'))}</p><button data-trip>← ${escape(plus('trip'))}</button>`,{type:'tripPrint'});
    }
    finally{exportPending=false;if(modal?.type==='trip')showTrip();}
  }
  function showTasks(mode){
    const list=E.tasks.filter(task=>task.type===mode);
    const cards=list.map(task=>`<button class="task-card" data-task="${task.id}">
      ${A.thumbnail(E.byId[task.background])}<span><b>${escape(taskName(task.id))}</b>
      <small>${escape(t('task_'+task.id+'Desc'))}</small><small>${escape(t('reward',{name:name(task.reward)}))}</small></span>
      <strong>${state.scores[task.id]>=75?'✓ ':''}${state.scores[task.id]??'↗'}</strong></button>`).join('');
    openModal(t(mode==='order'?'chooseOrder':'chooseTitle'),`${mode==='challenge'?`<button class="primary trip-start" data-trip>${escape(plus('trip'))} · 8 ↗</button>`+seriesCard():''}<p>${escape(t('taskHint'))}</p><div class="task-list">${cards}</div>`,{type:'tasks',mode});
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
    const mix=replacing?'':'<button class="mix-start" data-mix-start>'+A.icon('wand')+escape(plus('mix'))+'</button>';
    openModal(t('album')+' · '+state.album.length+'/24',mix+body,{type:'album',replacing});
  }

  function showMix(view){
    const sources=E.mixSources(state);
    if(!view){
      const index=sources.findIndex(o=>E.slots.some(k=>o[k]!==state.outfit[k]&&E.byId[o[k]]?.category!=='scene'));
      view={type:'mix',index:Math.max(0,index),stack:[{...state.outfit}]};
    }
    const draft=view.stack.at(-1),donor=sources[view.index],size=state.album.length;
    const sourceLabel=view.index<size?t('album')+' '+(view.index+1)+'/'+size:
      t('inspire')+' '+(view.index-size+1)+'/'+(sources.length-size);
    const items=E.slots.map(slot=>E.byId[donor[slot]]).filter(item=>item&&item.category!=='scene');
    const pieces=items.map(item=>{
      const selected=draft[item.slot]===item.id,allowed=E.mixPiece(state,draft,item.id);
      return '<button data-borrow="'+item.id+'" aria-pressed="'+selected+'" title="'+escape(name(item.id))+
        '" aria-label="'+escape(name(item.id))+'" '+(allowed?'':'disabled')+'>'+A.thumbnail(item)+'</button>';
    }).join('');
    let check='';
    if(state.mode!=='free'){
      const result=inSeries()?E.seriesResult(state.series,draft,currentTask()):E.evaluate(draft,currentTask());
      check='<strong aria-live="polite">'+escape(result.issue?seriesHint(result):taskName(state.task)+' · '+result.score+'/100')+'</strong>';
    }
    const same=Object.keys(E.defaultOutfit).every(k=>state.outfit[k]===draft[k]);
    openModal(plus('mix'),
      '<div class="mix-layout"><div class="mix-photos">'+
        '<div data-draft>'+A.render(draft)+'<b>'+escape(t('preview'))+'</b></div>'+
        '<div data-donor>'+A.render(donor)+'<b>'+escape(sourceLabel)+'</b></div></div>'+
      '<div class="mix-studio"><div class="mix-nav">'+
        '<button data-source="-1" aria-label="'+escape(plus('prevLook'))+'">'+A.icon('left')+'</button>'+
        '<span>'+escape(plus('mixGuide'))+'</span>'+
        '<button data-source="1" aria-label="'+escape(plus('nextLook'))+'">'+A.icon('right')+'</button></div>'+
      '<div class="mix-pieces">'+pieces+'</div>'+check+
      '<div class="mix-tools"><button data-mix-undo '+(view.stack.length<2?'disabled':'')+'>'+escape(t('undo'))+'</button>'+
        '<button class="primary" data-mix-apply '+(same?'disabled':'')+'>'+escape(plus('wearMix'))+'</button>'+
      '</div></div></div>',view);
  }
  // An SVG image receives clicks anywhere inside its rectangle, including
  // transparent pixels between sleeves, braids or open lapels. Check only
  // the touched pixel on demand, in the coordinates of the actual sprite.
  let probe;
  function pieceAt(event){
    const svg=event.target.closest('svg');
    if(!svg)return;
    const point=new DOMPoint(event.clientX,event.clientY);
    for(const node of document.elementsFromPoint(point.x,point.y)){
      if(!svg.contains(node))continue;
      const id=node.closest('[data-worn]')?.dataset.worn;
      if(!id)continue;
      // Tinted portraits paint the same bitmap through several SVG uses.
      // Sample the source image in the visible copy's coordinate system.
      const source=node instanceof SVGUseElement&&node.href.baseVal.endsWith('-portrait')
        ? node.closest('[data-worn]').querySelector('image') : node;
      if(!(source instanceof SVGImageElement))return id;
      const at=point.matrixTransform(node.getScreenCTM().inverse()),b=source.getBBox();
      if(!probe){
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=1;
        probe=canvas.getContext('2d',{willReadFrequently:true});
      }
      probe.clearRect(0,0,1,1);
      probe.drawImage(source,b.x-at.x+.5,b.y-at.y+.5,b.width,b.height);
      if(probe.getImageData(0,0,1,1).data[3]>24)return id;
    }
  }
  function mixClick(event){
    const view=modal,btn=event.target.closest('button'),draft=view.stack.at(-1);
    const focus=btn?.matches(':focus-visible');
    const jump=btn?.dataset.source;
    const id=btn?.dataset.borrow||pieceAt(event);
    if(btn?.hasAttribute('data-mix-apply')){
      if(inSeries()&&state.series.day!==E.localDay())return showSeries();
      closeModal();
      changeOutfit({...draft});
      return;
    }
    if(btn?.hasAttribute('data-mix-undo')&&view.stack.length>1)view.stack.pop();
    else if(jump){
      const n=E.mixSources(state).length;
      view.index=(view.index+Number(jump)+n)%n;
    }else if(id){
      if(event.target.closest('[data-draft]')&&['hair','shoes','top','bottom','dress'].includes(E.byId[id]?.slot))return;
      const next=E.mixPiece(state,draft,id);
      if(!next||Object.keys(E.defaultOutfit).every(k=>draft[k]===next[k]))return;
      view.stack.push(next);
      if(view.stack.length>26)view.stack.splice(1,1);
    }else return;
    showMix(view);
    if(focus){
      const selector=jump?'[data-source="'+jump+'"]':id?'[data-borrow="'+id+'"]':'[data-mix-undo]';
      $('dialog-content').querySelector(selector)?.focus({preventScroll:true});
    }
  }

  function showHelp(){
    const list=[1,6,2,7,3,4,5].map(n=>`<li>${escape(t('help'+n))}</li>`).join('');
    const extras=`<li>${escape(t('makeup'))} · ${['hair','expression','eyeColor','earring'].map(key=>escape(t(key))).join(' / ')}</li>
      <li>${escape(plus('trip'))} · ${escape(t('packTip'))} ☆ ${escape(t('lightGoal'))}</li>`;
    openModal(t('help'),`<div class="lesson">${A.thumbnail(E.byId.roseBlouse)}${A.icon('right')}${A.thumbnail(E.byId.sagePleats)}${A.icon('right')}${A.thumbnail(E.byId.maryJanes)}</div><ol class="help-list">${list}${extras}</ol>`,{type:'help'});
  }
  function detailPicker(key){
    const value=state.outfit[key];
    const options=[0,1,2,3].map(i=>{
      const label=escape(t(key+i));
      let icon;
      if(key==='expression'){
        const open='<circle cy="13" r="1.65" fill="#543b31" stroke="none"/>';
        const shut='<path d="M-3 14q3-4 6 0" fill="none"/>';
        const mouth=i===1||i===3?'<path d="M11 18Q16 19 21 18Q16 28 11 18Z" fill="#db8674"/>':'<path d="M12 19q4 4 8 0" fill="none"/>';
        icon=`<svg viewBox="0 0 32 32" stroke="#694934" stroke-width="1.5" stroke-linecap="round"><circle cx="16" cy="16" r="13" fill="#ffe4c4"/><g transform="translate(10 0)">${i===3?shut:open}</g><g transform="translate(22 0)">${i>=2?shut:open}</g>${mouth}</svg>`;
      }else icon=i?`<svg viewBox="-10 -4 20 20">${A.jewel(i)}</svg>`:A.icon('close');
      return `<button data-palette="${key}" data-shade="${i}" aria-pressed="${value===i}" aria-label="${label}" title="${label}">${icon}</button>`;
    }).join('');
    return `<div class="palette details" role="group" aria-label="${escape(t(key))}"><b>${escape(t(key))}</b><span>${escape(t(key+value))}</span><div>${options}</div></div>`;
  }
  function showBeauty(){
    const swatches=Object.entries(A.palettes).map(([key,colors])=>{
      const title=i=>escape(t(key==='eyeColor'?['naturalTone','hairColor1','hairColor3','green','blue','purple'][i]:i?key+i:'naturalTone'));
      return `<div class="palette" role="group" aria-label="${escape(t(key))}">
        <b>${escape(t(key))}</b><span>${title(state.outfit[key])}</span>
        <div>${colors.map((color,i)=>`<button data-palette="${key}" data-shade="${i}" style="--shade:${color||'transparent'}" aria-pressed="${state.outfit[key]===i}" aria-label="${title(i)}" title="${title(i)}"></button>`).join('')}</div>
      </div>`;
    }).join('');
    const portrait=A.render(state.outfit,{portrait:true});
    const haircuts=E.unlocked(state).filter(item=>item.slot==='hair');
    const index=haircuts.findIndex(item=>item.id===state.outfit.hair);
    const arrow=offset=>{
      const id=haircuts[(index+offset+haircuts.length)%haircuts.length].id;
      return `<button data-hair="${offset}" aria-label="${escape(name(id))}" title="${escape(name(id))}">${A.icon(offset<0?'left':'right')}</button>`;
    };
    const hair=`<div class="hair-choices">${arrow(-1)}<b aria-live="polite">${escape(name(state.outfit.hair))}</b>${arrow(1)}</div>`;
    const scroll=modal?.type==='beauty'?$('dialog-content').scrollTop:0;
    openModal(t('makeup'),`<div class="beauty-editor"><div class="mirror">${portrait}${hair}</div><div>${detailPicker('expression')}${swatches}${detailPicker('earring')}</div></div>`,{type:'beauty',haircuts,index});
    $('dialog-content').scrollTop=scroll;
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
  async function exportPostcard(avatar=false){
    if(exportPending)return;
    const from=modal,language=I.language;
    exportPending=true;$('export').disabled=true;
    status('exporting');
    const date=new Date(),outfit={...state.outfit};
    const options={postcard:!avatar,avatar,title:t('name'),caption:state.mode==='free'?name(outfit.background):taskName(state.task),date:dateText(date)};
    let sourceURL;
    try{
      await loadLook(outfit);
      const svg=A.render(outfit,options);
      sourceURL=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
      const img=new Image();
      await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=sourceURL;});
      const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
      const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('PNG unavailable')),'image/png'));
      if(from!==modal)return;
      if(language!==I.language){queueMicrotask(()=>exportPostcard(avatar));return;}
      if(exportURL)URL.revokeObjectURL(exportURL);exportURL=URL.createObjectURL(blob);
      const fileDate=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
      const content=`<img class="export-preview" src="${exportURL}" alt="${escape(t(avatar?'closeup':'preview'))}">
        <p>${avatar?'PNG · 1024 × 1024':escape(t('exportTip'))}</p>
        <div class="dialog-buttons"><button data-format>${escape(t(avatar?'export':'avatar'))}</button>
        <a class="primary export-link" href="${exportURL}" download="paper-wardrobe-${avatar?'portrait-':''}${fileDate}.png">↓ ${escape(t(avatar?'avatar':'download'))}</a></div>`;
      openModal(t(avatar?'closeup':'exportTitle'),content,{type:'export',avatar});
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
    const id=pieceAt(event);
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
    setCloseup(false);
    const index=scenes.indexOf(state.outfit.background);
    wear(scenes[(index+direction+scenes.length)%scenes.length]);
  }
  $('previous').onclick=()=>shiftScene(-1);
  $('following').onclick=()=>shiftScene(1);
  $('outfit-caption').onclick=()=>browse('scene',state.outfit.background);
  $('beauty').onclick=showBeauty;
  $('closeup').onclick=()=>setCloseup(!closeup);
  $('zoom').onclick=showZoom;
  $('inspire').onclick=()=>{
    const next=E.inspiration(inspirationIndex[state.mode==='free'?'free':'task']++,state.outfit.skin);
    for(const key of Object.keys(E.beautyLimits))next[key]=state.outfit[key];
    setCloseup(false);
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
  $('export').onclick=()=>exportPostcard(closeup);
  $('close-dialog').onclick=closeModal;
  $('dialog').addEventListener('close',()=>{if(!$('dialog').open)modal=null;});
  $('dialog').addEventListener('click',event=>{if(event.target===$('dialog')){const rect=$('dialog').getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)closeModal();}});
  $('dialog-content').addEventListener('click',event=>{
    if(event.target.closest('[data-format]'))return exportPostcard(!modal.avatar);
    if(event.target.closest('[data-mix-start]'))return showMix();
    if(modal?.type==='mix')return mixClick(event);
    if(event.target.closest('[data-trip]'))return showTrip();
    if(modal?.type==='packing'){
      const button=event.target.closest('button');
      if(!button)return;
      if(button.dataset.packCategory){
        showPacking(button.dataset.packCategory);
        $('dialog-content').querySelector('[data-pack-category][aria-pressed=true]').focus({preventScroll:true});
      }else if(button.dataset.add){
        const id=button.dataset.add,{ids}=book.pages[book.active];
        if(ids.length>=8||ids.includes(id))return;
        const history=tripHistory[book.active];
        history.push([...ids]);if(history.length>25)history.shift();
        ids.push(id);saveTrip();showTrip(`[data-pack="${id}"]`);
      }
      return;
    }
    if(modal?.type==='trip'){
      const button=event.target.closest('button');
      if(button&&!exportPending)editTrip(button);
      return;
    }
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
    const hair=event.target.closest('[data-hair]');
    if(hair){
      const {haircuts,index}=modal,offset=Number(hair.dataset.hair);
      wear(haircuts[(index+offset+haircuts.length)%haircuts.length].id);
      showBeauty();
      $('dialog-content').querySelector(`[data-hair="${offset}"]`).focus({preventScroll:true});
      return;
    }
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

  window.BooplandDay?.onChange(()=>{
    if(modal?.type!=='series'&&!(modal?.type==='tasks'&&modal.mode==='challenge'))return;
    const choices=()=>document.querySelectorAll('#dialog-content button');
    const focus=[...choices()].indexOf(document.activeElement);
    if(modal.type==='series')showSeries();
    else showTasks('challenge');
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange',()=>{
    $('status').classList.remove('shown');
    renderCategories();renderItems();render();
    switch(modal?.type){
      case 'beauty':showBeauty();break;
      case 'zoom':showZoom();break;
      case 'help':showHelp();break;
      case 'album':showAlbum(modal.replacing);break;
      case 'mix':showMix(modal);break;
      case 'packing':showPacking(packCategory);break;
      case 'trip':case 'tripPrint':showTrip();break;
      case 'tasks':showTasks(modal.mode);break;
      case 'series':showSeries();break;
      case 'locked':showLocked(modal.id);break;
      case 'result':showResult(modal.result,modal.task,modal.tips);break;
      case 'export':exportPostcard(modal.avatar);break;
    }
  });
  renderCategories();renderItems();render();
  if(!storageOK)status('storageError');
})();
