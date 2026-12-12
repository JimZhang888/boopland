(() => {
  'use strict';
  const E=window.InkPoker,I=window.BooplandI18n,$=id=>document.getElementById(id),t=(key,values)=>I.t('ink.'+key,values);
  const SAVE='boopland-ink-poker-v1',GLYPHS={S:'♠',H:'♥',C:'♣',D:'♦'};
  let state,selected=[],started=false,saved=false,notice='',modalKind='',returnFocus=null,sortSuit=false,lessonChoice='pair',editChoice='etch',editSuit='H',editId=null;
  let message='',saveFailed=false;
  try {const raw=localStorage.getItem(SAVE);state=E.deserialize(raw);saved=!!state;if(raw&&!state)notice='restoreError';}catch{notice='savedError';saveFailed=true;}
  if(!state)state=E.newGame('INK-'+new Date().toISOString().slice(0,10));
  function number(n){return new Intl.NumberFormat(I.language,{maximumFractionDigits:2}).format(n);}
  function multiplier(n){return (Math.abs(n-Math.round(n*100)/100)>1e-7?'≈':'')+number(n);}
  function node(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
  function button(text,fn,cls='',disabled=false){const b=node('button',cls,text);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b;}
  function textBlock(text,cls=''){return node('p',cls,text);}
  function h3(text){return node('h3','',text);}
  function save(){try{localStorage.setItem(SAVE,E.serialize(state));saveFailed=false;}catch{saveFailed=true;message=t('savedError');}}
  function rank(c){return ({11:'J',12:'Q',13:'K',14:'A'})[c.rank]||String(c.rank);}
  function cardName(c){return t('cardLabel',{rank:rank(c),suit:t('suit_'+c.suit),mark:t(c.mark)});}
  function shortCard(c){return rank(c)+GLYPHS[c.suit];}
  function illustration(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#' + id);
    svg.append(use);
    return svg;
  }
  function cardElement(c,onClick,isSelected=false,isScoring=false){
    const b=button('',onClick,'playing-card'+(['H','D'].includes(c.suit)?' red':'')+' mark-'+c.mark+(isSelected?' selected':'')+(isScoring?' scoring':''));
    b.dataset.card=c.id;b.setAttribute('aria-pressed',String(isSelected));b.setAttribute('aria-label',cardName(c));
    const face=node('span','suit suit-'+c.suit);
    face.setAttribute('aria-hidden','true');
    b.append(node('span','corner',shortCard(c)),face);
    let text='+'+E.cardValue(c);
    if(c.mark==='etch')text+=' +20';else if(c.mark==='foil')text+=' | +3×';else if(c.mark==='glass')text+=' | ×1.25';
    b.append(node('span','card-value',(isScoring?'✓ ':'')+text));return b;
  }
  function stampGlyph(id){
    const seal = node('span','stamp-glyph');
    if (['margin','rose','raven','twins','trio','odd','miniature','echo','dawn','vault'].includes(id)) seal.classList.add('clay');
    seal.append(illustration('s-'+id));
    return seal;
  }
  function render(){
    const focusedCard=$('hand').contains(document.activeElement)?document.activeElement.dataset.card:null;
    document.title=t('title');document.querySelector('.workshop').setAttribute('aria-label',t('title'));
    $('chapter').textContent=t('chapter',{n:state.stage+1});$('round').textContent=t('round',{n:state.round+1});
    $('route').replaceChildren(...Array.from({length:24},(_,i)=>node('i',i<state.wins?'past':i===state.stage*3+state.round?'now':'')));
    $('score').textContent=number(state.score);$('target').textContent=number(E.target(state));$('progress').style.width=Math.min(100,state.score/E.target(state)*100)+'%';
    $('score').closest('.scoreboard').classList.toggle('large-values',Math.max(state.score,E.target(state))>=10000);
    $('hands').textContent=state.handsLeft;$('discards').textContent=state.discardsLeft;$('money').textContent=number(state.money);$('seedTag').textContent=t('seed')+': '+state.seed;
    $('stampbar').replaceChildren();
    $('stampCount').textContent=state.stamps.length+' / 6';
    for(let i=0;i<6;i++){
      const id=state.stamps[i];
      if(id){const b=button('',()=>showStamps(),'stamp');b.setAttribute('aria-label',(i+1)+'. '+t('stamp_'+id)+'. '+t('desc_'+id));b.append(node('span','stamp-number',i+1),stampGlyph(id),node('span','stamp-name',t('stamp_'+id)));$('stampbar').append(b);}
      else {const el=node('div','stamp empty-stamp');el.setAttribute('aria-label',t('emptyStamps'));el.append(node('span','stamp-number',i+1));$('stampbar').append(el);}
    }
    const boss=E.boss(state);
    $('challengeTag').textContent=boss==='none'?t('normal',{name:t('stage'+state.stage)}):t('boss_'+boss);
    $('challengeTag').title=t('bossLabel',{name:t('stage'+state.stage)});
    $('deckCount').textContent=t('deckCount',{n:state.draw.length,total:state.deck.length});
    const p=E.preview(state,selected);
    const proof=E.cardsFor(state,selected);
    $('proofCards').replaceChildren(...Array.from({length:5},(_,i)=>{
      const card=proof[i];
      if(!card)return node('span','proof-slot');
      return node('span','proof-slot filled'+(['H','D'].includes(card.suit)?' red':''),shortCard(card));
    }));
    $('handType').textContent=p.ok?t('handLevel',{hand:t('hand_'+p.type),n:p.level}):t(p.error==='needFive'?'needFive':'selectHint');
    $('chips').textContent=p.ok?number(p.chips):'—';$('mult').textContent=p.ok?multiplier(p.mult):'—';$('forecast').textContent=p.ok?number(p.score):'0';
    $('details').disabled=!p.ok&&!state.last;
    $('message').textContent=message||(state.last?t('last',{n:number(state.last.score)}):'');
    const cards=E.cardsFor(state,state.hand).sort((a,b)=>sortSuit?(E.SUITS.indexOf(a.suit)-E.SUITS.indexOf(b.suit)||b.rank-a.rank):(b.rank-a.rank||E.SUITS.indexOf(a.suit)-E.SUITS.indexOf(b.suit)));
    $('hand').replaceChildren(...cards.map(c=>cardElement(c,()=>select(c.id),selected.includes(c.id),p.ok&&p.scoring.includes(c.id))));
    $('play').textContent=state.phase==='shop'?t('shopTitle'):['won','lost'].includes(state.phase)?t('details'):t('play');
    $('play').disabled=state.phase==='play'&&!p.ok;
    $('discard').disabled=state.phase!=='play'||!selected.length||state.discardsLeft===0||!state.draw.length;
    $('sort').disabled=state.phase!=='play';
    I.apply(); // Static bindings must not overwrite the phase-sensitive primary action.
    for(const id of ['book','guide','new']) $(id).title=$(id).getAttribute('aria-label');
    $('play').textContent=state.phase==='shop'?t('shopTitle'):['won','lost'].includes(state.phase)?t('details'):t('play');
    if(focusedCard)$('hand').querySelector(`[data-card="${CSS.escape(focusedCard)}"]`)?.focus({preventScroll:true});
  }
  function select(id){if(state.phase!=='play'||!started)return;message='';if(selected.includes(id))selected=selected.filter(x=>x!==id);else if(selected.length<5)selected.push(id);else message=t('select');render();}
  function transact(fn,refresh){const result=fn();if(!result.ok){const error=$('shopError');if(error)error.textContent=t(result.error);else{message=t(result.error);render();}return false;}save();render();if(refresh)refresh();return true;}
  function play(){if(state.phase==='shop')return showShop();if(['won','lost'].includes(state.phase))return showEnding();transact(()=>E.play(state,selected),()=>{selected=[];message='';render();if(state.phase==='shop')showShop();else if(state.phase!=='play')showEnding();});}
  function discard(){transact(()=>E.discard(state,selected),()=>{selected=[];message='';render();if(state.phase==='lost')showEnding();});}
  function openDialog(kind,title,content,actions,canClose=true){
    const wasHidden=$('overlay').hidden,same=modalKind===kind,scroll=same?$('modalBody').scrollTop:0;
    if(wasHidden)returnFocus=document.activeElement;
    modalKind=kind;$('overlay').dataset.kind=kind;$('modalTitle').textContent=title;$('modalBody').replaceChildren(...content);$('modalBody').scrollTop=scroll;
    const back=node('a','',I.t('common.back'));back.href=I.withLanguage('../../games.html');
    $('modalFooter').replaceChildren(back,...actions);$('modalClose').hidden=!canClose;$('overlay').hidden=false;
    document.querySelector('.shell').inert=true;
    if(wasHidden||!same)requestAnimationFrame(()=>{const primary=$('modalFooter').querySelector('.primary')||$('modalClose');primary.focus({preventScroll:true});});
  }
  function closeDialog(){if(!started)return;modalKind='';$('overlay').hidden=true;document.querySelector('.shell').inert=false;returnFocus?.focus?.({preventScroll:true});}
  function showGuide(initial=false){
    const art=node('img','tutorial-art');art.src='./cover-play.webp';art.alt='';
    const intro=node('div','guide-spread'),copy=node('div','guide-copy');
    const seal=node('span','guide-seal');seal.append(illustration('i-seal'));
    copy.append(seal,h3(t('help1Title')),textBlock(t('quickStart')));
    if(initial&&saved)copy.append(textBlock(t('savedRun'),'tutorial-note'));
    if(initial&&notice)copy.append(textBlock(t(notice),'notice'));
    intro.append(art,copy);
    const instructions=node('details','guide-rules');
    instructions.open=!initial;
    instructions.append(node('summary','',t('guide')));
    for(let i=1;i<=4;i++)instructions.append(h3(t('help'+i+'Title')),textBlock(t('help'+i)));
    instructions.append(textBlock(t('traceOrder'),'tutorial-note'),textBlock(t('autosave'),'fine'));
    const go=button(t(initial&&!saved?'start':'continue'),()=>{started=true;save();closeDialog();render();if(state.phase==='shop')showShop();else if(['won','lost'].includes(state.phase))showEnding();},'primary');
    openDialog('guide',t(initial?'title':'guide'),[intro,instructions],[go],!initial);
  }
  function seedControl(){const label=node('label','seed-entry',t('seed'));const input=node('input');input.id='seedInput';input.value=state.seed;input.maxLength=40;input.autocomplete='off';input.spellcheck=false;label.append(input);return label;}
  function newRun(){
    openDialog('new',t('restartTitle'),[textBlock(t('restartText')),seedControl(),textBlock(t('seedHint'),'fine')],[button(t('close'),closeDialog),button(t('restart'),()=>{state=E.newGame($('seedInput').value);selected=[];message='';started=true;saved=true;save();closeDialog();render();},'primary')]);
  }
  function errorBox(){const p=node('p','shop-error');p.id='shopError';p.setAttribute('role','status');return p;}
  function ownedStamps(allowSell=false){
    const list=node('div','stamp-list');
    state.stamps.forEach((id,i)=>{
      const item=node('div','stamp-detail'),name=node('strong');
      name.append(stampGlyph(id),node('span','',(i+1)+'. '+t('stamp_'+id)));
      item.append(name,textBlock(t('desc_'+id)));
      const controls=node('div','tools');
      if(['play','shop'].includes(state.phase)){
        const left=button('←',()=>transact(()=>E.moveStamp(state,id,-1),()=>modalKind==='shop'?showShop():showStamps()),'',i===0);left.setAttribute('aria-label',t('moveLeft'));left.dataset.left=id;
        const right=button('→',()=>transact(()=>E.moveStamp(state,id,1),()=>modalKind==='shop'?showShop():showStamps()),'',i===state.stamps.length-1);right.setAttribute('aria-label',t('moveRight'));right.dataset.right=id;controls.append(left,right);
      }
      if(allowSell){const sell=button(t('sell',{n:Math.floor(E.STAMP_MAP[id].price/2)}),()=>transact(()=>E.sell(state,id),()=>showShop()));sell.dataset.sell=id;controls.append(sell);}
      item.append(controls);list.append(item);
    });
    return list;
  }
  function showStamps(){openDialog('stamps',t('stampsTitle'),[textBlock(t('stampOrder'),'fine'),ownedStamps(),errorBox()],[button(t('close'),closeDialog,'primary')]);}
  function showShop(){
    if(state.phase!=='shop')return;
    const sum=node('div','shop-summary');sum.append(node('strong','',t('reward',{n:state.reward})),node('strong','',t('wallet',{n:state.money})));
    const offers=node('div','offers');
    state.shop.offers.forEach((o,i)=>{
      const offer=node('article','offer'),meta=E.STAMP_MAP[o.id];
      const buy=button(t(o.sold?'sold':'buy',{n:meta.price}),()=>transact(()=>E.buyStamp(state,i),showShop),'',o.sold||state.money<meta.price||state.stamps.length>=6);buy.dataset.buy=i;
      offer.append(stampGlyph(o.id),h3(t('stamp_'+o.id)),textBlock(t('desc_'+o.id)),buy);offers.append(offer);
    });
    const reroll=button(t('reroll',{n:2+state.shop.rerolls}),()=>transact(()=>E.reroll(state),showShop),'',state.money<2+state.shop.rerolls);reroll.dataset.action='reroll';
    const selector=node('select');selector.setAttribute('aria-label',t('lessonTitle'));selector.id='lessonSelect';
    E.HANDS.forEach(type=>{const o=node('option','',t('handLevel',{hand:t('hand_'+type),n:state.levels[type]}));o.value=type;selector.append(o);});selector.value=lessonChoice;
    const study=button(t('upgrade',{n:E.lessonPrice(state,lessonChoice)}),()=>transact(()=>E.lesson(state,lessonChoice),showShop),'',state.money<E.lessonPrice(state,lessonChoice)||state.levels[lessonChoice]>=20);study.id='study';
    selector.addEventListener('change',()=>{lessonChoice=selector.value;study.textContent=t('upgrade',{n:E.lessonPrice(state,lessonChoice)});study.disabled=state.money<E.lessonPrice(state,lessonChoice)||state.levels[lessonChoice]>=20;});
    const line=node('div','shop-line');line.append(selector,study);
    const work=button(t('workbench')+' →',()=>{editId=null;showWorkbench();});work.id='workbench';
    const list=[sum,offers,node('div','shop-line'),errorBox(),h3(t('lessonTitle')),textBlock(t('lessonText'),'fine'),line,h3(t('workbench')),textBlock(t('workbenchText'),'fine'),work,h3(t('stampsTitle')),textBlock(t('stampOrder'),'fine'),ownedStamps(true)];list[2].append(reroll);
    const next=button(t('next'),()=>transact(()=>E.next(state),()=>{selected=[];message='';closeDialog();render();}),'primary');next.id='nextTrial';
    openDialog('shop',t('shopTitle'),list,[next]);
  }
  function showWorkbench(){
    if(state.phase!=='shop')return;
    const heading=node('div','shop-summary');heading.append(node('strong','',t('wallet',{n:state.money})),node('span','',t('editLeft',{n:4-state.shop.edits})));
    const deck=node('div','deck-grid');
    [...state.deck].sort((a,b)=>E.SUITS.indexOf(a.suit)-E.SUITS.indexOf(b.suit)||a.rank-b.rank).forEach(c=>deck.append(cardElement(c,()=>{editId=c.id;showWorkbench();},c.id===editId)));
    const controls=node('div','work-controls'),actions=node('select');actions.id='editSelect';actions.setAttribute('aria-label',t('workbench'));
    Object.entries(E.EDIT_COSTS).forEach(([action,cost])=>{const o=node('option','',t(action)+' · '+cost+' ◉');o.value=action;actions.append(o);});actions.value=editChoice;
    const suits=node('select');suits.setAttribute('aria-label',t('chooseSuit'));suits.id='suitSelect';
    E.SUITS.forEach(suit=>{const o=node('option','',GLYPHS[suit]+' '+t('suit_'+suit));o.value=suit;suits.append(o);});suits.value=editSuit;suits.disabled=editChoice!=='suit';
    const apply=button(t('apply',{n:E.EDIT_COSTS[editChoice]}),()=>transact(()=>E.editCard(state,editId,editChoice,editSuit),()=>{if(!state.deck.some(c=>c.id===editId))editId=null;showWorkbench();$('shopError').textContent=t('changed');}),'primary',!editId||state.money<E.EDIT_COSTS[editChoice]||state.shop.edits>=4);apply.id='applyEdit';
    actions.addEventListener('change',()=>{editChoice=actions.value;apply.textContent=t('apply',{n:E.EDIT_COSTS[editChoice]});apply.disabled=!editId||state.money<E.EDIT_COSTS[editChoice]||state.shop.edits>=4;suits.disabled=editChoice!=='suit';});suits.addEventListener('change',()=>editSuit=suits.value);
    controls.append(actions,suits);
    openDialog('workbench',t('workbench'),[heading,textBlock(t('chooseCard')),controls,errorBox(),deck,textBlock(t('workbenchText'),'fine'),textBlock(t('finishNote'),'fine')],[button(t('shopTitle'),showShop),apply]);
  }
  function showDetails(){
    const current=E.preview(state,selected),p=current.ok?current:state.last;if(!p)return;
    const sum=node('div','shop-summary');sum.append(node('strong','',t('handLevel',{hand:t('hand_'+p.type),n:p.level})),node('strong','',number(p.score)));
    const trace=node('div','trace');
    p.trace.forEach(entry=>{
      let label='';const v=entry.values;
      if(entry.key==='base')label=t('baseLine',{hand:t('hand_'+v.type),n:v.level});
      else if(entry.key==='boss')label=t('boss_'+v.boss);
      else if(entry.key==='card'||entry.key==='glass'){
        const c={rank:v.rank,suit:v.suit};label=t('cardLine',{card:shortCard(c),mark:t(entry.key==='glass'?'glass':(v.mark||'plain'))});
      }else if(entry.key==='stamp')label=t('stamp_'+v.id)+(v.active?'':' · '+t('inactive'));
      const line=node('div','trace-row');line.append(node('span','',label),node('b','',number(entry.chips)+' × '+multiplier(entry.mult)));trace.append(line);
    });
    openDialog('details',t('details'),[sum,textBlock(t('traceOrder'),'fine'),textBlock(t('precisionNote'),'fine'),trace],[button(t('close'),closeDialog,'primary')]);
  }
  function showJournal(){
    const table=node('table','rule-table'),thead=node('thead'),row=node('tr');[t('hand'),t('chipsLabel'),t('multLabel')].forEach(x=>row.append(node('th','',x)));thead.append(row);table.append(thead);
    const body=node('tbody');E.HANDS.forEach((type,i)=>{const r=node('tr'),lv=state.levels[type],name=node('td');name.append(node('strong','',t('handLevel',{hand:t('hand_'+type),n:lv})),node('div','fine',t('rule_'+type)));r.append(name);[E.BASE[i][0]+15*(lv-1),E.BASE[i][1]+2*(lv-1)].forEach(x=>r.append(node('td','',x)));body.append(r);});table.append(body);
    const stamps=node('div','stamp-list');E.STAMPS.forEach(meta=>{const d=node('div','stamp-detail'),name=node('strong');name.append(stampGlyph(meta.id),node('span','',t('stamp_'+meta.id)));d.append(name,textBlock(t('desc_'+meta.id)));stamps.append(d);});
    const bosses=node('div');for(let i=0;i<8;i++)bosses.append(textBlock((i+1)+'. '+t('boss_'+['dry','faded','narrow','short','full','faces','solo','final'][i]),'fine'));
    const seed=textBlock(t('seed')+': '+state.seed,'tutorial-note');
    const deck=node('div','deck-grid');[...state.deck].sort((a,b)=>a.rank-b.rank||E.SUITS.indexOf(a.suit)-E.SUITS.indexOf(b.suit)).forEach(c=>{const card=cardElement(c,()=>{});card.removeAttribute('aria-pressed');card.tabIndex=-1;deck.append(card);});
    openDialog('journal',t('collection'),[seed,textBlock(t('seedHint'),'fine'),textBlock(t(saveFailed?'savedError':'autosave'),'fine'),h3(t('handTable')),table,textBlock(t('help2'),'fine'),h3(t('bossInfo')),bosses,h3(t('allStamps')),textBlock(t('traceOrder'),'fine'),stamps,h3(t('deckCount',{n:state.draw.length,total:state.deck.length})),deck],[button(t('close'),closeDialog,'primary')]);
  }
  function showEnding(){
    const won=state.phase==='won',imprint=node('div','ending-art');
    imprint.append(illustration(won?'i-seal':'s-vault'));
    const content=[imprint,textBlock(t(won?'winText':'lossText',{score:number(state.score),target:number(E.target(state))})),textBlock(t('resultSummary',{n:state.wins,score:number(state.totalScore)}),'tutorial-note'),textBlock(t('seed')+': '+state.seed,'fine')];
    openDialog('ending',t(won?'winTitle':'lossTitle'),content,[button(t('collection'),showJournal),button(t('restart'),newRun,'primary')]);
  }
  $('play').addEventListener('click',play);$('discard').addEventListener('click',discard);$('sort').addEventListener('click',()=>{sortSuit=!sortSuit;render();});
  $('guide').addEventListener('click',()=>showGuide());$('book').addEventListener('click',showJournal);$('new').addEventListener('click',newRun);$('details').addEventListener('click',showDetails);$('modalClose').addEventListener('click',closeDialog);
  window.addEventListener('keydown',event=>{
    if(!$('overlay').hidden){
      if(event.key==='Escape'&&started){event.preventDefault();closeDialog();}
      if(event.key==='Tab'){
        const tabbables=[...$('overlay').querySelectorAll('button:not(:disabled),a[href],input,summary,select:not(:disabled)')].filter(e=>!e.hidden&&e.getClientRects().length&&e.tabIndex!==-1);
        const first=tabbables[0],last=tabbables.at(-1);
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
      }
      return;
    }
    if(event.key==='Escape'){selected=[];render();}
    if(event.key==='Enter'&&document.activeElement===document.body&&started)play();
  });
  window.addEventListener('boopland:languagechange',()=>{render();const kind=modalKind;if(kind==='guide')showGuide(!started);else if(kind==='shop')showShop();else if(kind==='workbench')showWorkbench();else if(kind==='journal')showJournal();else if(kind==='stamps')showStamps();else if(kind==='details')showDetails();else if(kind==='new')newRun();else if(kind==='ending')showEnding();});
  window.addEventListener('pagehide',()=>{if(started)save();});
  render();showGuide(true);
})();
