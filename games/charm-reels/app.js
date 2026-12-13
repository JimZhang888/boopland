(()=>{
 'use strict';
 const E=window.CharmReels,I=window.BooplandI18n,A=window.CharmArt;
 const $=id=>document.getElementById(id),t=(key,values)=>I.t('charm.'+key,values),name=id=>t('name_'+id);
 const SAVE='boopland-charm-reels-v1';
 let state=E.newGame('PAPER-012'),savedRun=false,damaged=false,storageOK=true,modalKind='',catalogTab='symbols',lastFocus=null;
 try {const raw=localStorage.getItem(SAVE);if(raw){const saved=E.restore(raw);if(saved){state=saved;savedRun=true;}else{damaged=true;localStorage.removeItem(SAVE);}}} catch {storageOK=false;}
 const modal=$('modal');
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
 function btn(text,fn,cls='',disabled=false){const b=el('button',cls,text);b.disabled=disabled;b.addEventListener('click',fn);return b;}
 const {icon}=A;
 document.querySelectorAll('[data-art]').forEach(node=>node.prepend(icon(node.dataset.art)));
 document.querySelector('.botanical').append(icon('seed'),icon('leaf'));
 document.querySelector('.journey h2').before(icon('stamp'));
 document.querySelector('.ledger h2').before(icon('quill'));
 $('collection').prepend(icon('book'));
 $('crank').innerHTML=A.crank;
 $('crank').onclick=()=>dispatch({type:state.phase==='select'?'reroll':'spin'});
 function save(){try{localStorage.setItem(SAVE,E.serialize(state));storageOK=true;savedRun=true;}catch{storageOK=false;}}
 function symbolDescription(id){
   const per=(id,n)=>t('per',{name:name(id),n});
   const both=(a,b,n)=>t('perEither',{a:name(a),b:name(b),n});
   const d={seed:()=>per('dew',3),leaf:()=>per('seed',2),flower:()=>both('dew','sun',4),mushroom:()=>per('moon',3),bee:()=>per('flower',5)+' '+per('leaf',1),dew:()=>per('cloud',2),sun:()=>both('leaf','flower',3),moon:()=>per('star',3),star:()=>per('moon',4),cloud:()=>per('dew',2),bell:()=>t('perFamily',{family:t('craft'),n:2}),key:()=>per('lantern',5),lantern:()=>both('sun','moon',3),thread:()=>t('adjacent'),book:()=>t('variety'),crane:()=>t('families'),spiral:()=>t('chainRule'),rainbow:()=>t('allFamilies'),mirror:()=>t('copyRule'),stone:()=>t('stoneRule')};
   return d[id]();
 }
 function charmDescription(id){const families={garden:'nature',prism:'sky',thimble:'craft',amulet:'wonder'};return families[id]?t('familyBuff',{family:t(families[id])}):t('charm_'+id);}
 function dispatch(action){
   const next=E.reduce(state,action);
   if(next===state){if(action.type==='lock')$('status').textContent=t('lockLimit',{n:E.limits(state).locks});return false;}
   state=next;save();render();
   if(action.type==='spin'||action.type==='reroll'){
     [...$('reels').children].forEach((tile,i)=>{
       if(action.type==='reroll'&&state.locked[i])return;
       tile.style.animationDelay=(i%3)*45+'ms';
       tile.classList.add('animate');
     });
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
       $('crank').querySelector('svg').animate(
         [{transform:'rotateX(0)'},{transform:'rotateX(100deg)'},{transform:'rotateX(0)'}],
         {duration:330,easing:'ease-in-out'}
       );
     }
   }
   if(state.phase==='shop'&&action.type==='close')openModal('shop');
   else if(state.phase==='won'||state.phase==='lost')openModal('end');
   else if(modalKind==='shop')fillModal();
   return true;
 }
 function currentScore(){return state.phase==='select'?E.evaluate(state.board,state.charms,{spins:state.spins}):state.last;}
 function renderLedger(score){
   const rows=$('breakdown');
   rows.replaceChildren();
   $('score-label').textContent=score?t(state.phase==='select'?'preview':'lastScore'):'';
   $('preview-desktop').textContent=score?'+'+score.total:'';
   if(score){
     const totals=new Map();
     for(const {stage,amount} of score.events){
       if(amount)totals.set(stage,(totals.get(stage)||0)+amount);
     }
     for(const [stage,total] of totals){
       const row=el('div','subtotal');
       row.append(el('span','',t('step'+stage).replace(/^\d+ · /,'')),el('strong','','+'+total));
       rows.append(row);
     }
   }else{
     const sample=el('div','example');
     sample.append(icon('seed'),el('span','','+'),icon('dew'));
     rows.append(sample,el('p','',t('brief2')));
   }
   $('charm-rack').replaceChildren(...state.charms.map(id=>{
     const n=el('span','charm-token');
     n.append(icon(id));n.title=name(id)+': '+charmDescription(id);return n;
   }));
 }
 function render(){
   document.title=t('title')+' · Boopland';
   document.querySelector('.meters').setAttribute('aria-label',t('workbench'));
   $('round').textContent=(state.round+1)+' / 12';$('ink').textContent=state.ink;$('spins').textContent=state.spins;
   $('quota').textContent=state.earned+' / '+E.QUOTAS[state.round];$('quota-bar').max=E.QUOTAS[state.round];$('quota-bar').value=state.earned;
   const ready=state.earned>=E.QUOTAS[state.round];$('quota-state').textContent=ready?t('quotaReady'):'';
   $('seed-label').textContent=t('seed')+': '+state.seed;$('saved').textContent=t(storageOK?'saved':'saveUnavailable');
   $('stamps').replaceChildren(...E.QUOTAS.map((quota,i)=>{
     const done=i<state.history.length;
     const s=el('span','stamp '+(done?'done':i===state.round?'current':''));
     if(done)s.append(icon('seal'));else s.textContent=i+1;
     s.title=t('chapter')+' '+(i+1)+': '+quota;
     return s;
   }));
   const select=state.phase==='select';
   const focusIndex=document.activeElement.dataset.index;
   $('reels').replaceChildren(...Array.from({length:9},(_,i)=>{
     const id=state.board[i],tile=btn('',()=>dispatch({type:'lock',index:i}),'tile'+(!id?' empty':'')+(state.locked[i]?' locked':''),!select);
     tile.dataset.index=i;
     if(id){
       tile.append(icon(id),el('span','tile-name',name(id)),el('span','base-value',E.BY_ID[id].value));
       tile.title=name(id)+' · '+t('baseValue',{n:E.BY_ID[id].value})+' · '+symbolDescription(id);
     }
     tile.setAttribute('aria-label',t('tileLabel',{n:i+1,name:id?name(id):t('readyHint'),held:t(state.locked[i]?'locked':'unlocked')}));
     tile.setAttribute('aria-pressed',String(Boolean(state.locked[i])));return tile;
   }));
   if(select&&focusIndex!==undefined)$('reels').children[focusIndex]?.focus({preventScroll:true});
   $('lock-hint').textContent=select?t('lockHint',{n:state.locked.filter(Boolean).length,max:E.limits(state).locks}):'';
   const score=currentScore();
   renderLedger(score);
   const hint=select?t('selectHint',{n:score.total}):state.phase==='shop'?t('shopHint'):state.phase==='won'?t('won'):state.phase==='lost'?t('lost'):ready?t('closedHint'):t('readyHint');
   $('status').textContent=hint;
   const primary=$('primary'),secondary=$('secondary');primary.disabled=false;
   if(select){primary.textContent=t('settle',{n:score.total});secondary.textContent=t('reroll',{n:state.rerolls});secondary.disabled=state.rerolls===0;}
   else if(state.phase==='shop'){primary.textContent=t('openShop');secondary.textContent=t('next',{n:state.round+2});secondary.disabled=false;}
   else if(['won','lost'].includes(state.phase)){primary.textContent=t('restart');secondary.textContent=t('details');secondary.disabled=!state.last;}
   else{primary.textContent=t('spin');primary.disabled=state.spins===0;secondary.textContent=t('sealQuota');secondary.disabled=!ready;}
   $('details').disabled=!score;
   const crank=$('crank');
   crank.disabled=select?!state.rerolls:state.phase!=='ready'||!state.spins;
   crank.title=select?secondary.textContent:t('spin');
   crank.setAttribute('aria-label',crank.title);
 }
 function primaryAction(){if(state.phase==='select')dispatch({type:'settle'});else if(state.phase==='ready')dispatch({type:'spin'});else if(state.phase==='shop')openModal('shop');else openModal('menu');}
 function secondaryAction(){if(state.phase==='select')dispatch({type:'reroll'});else if(state.phase==='ready')dispatch({type:'close'});else if(state.phase==='shop'){closeModal();dispatch({type:'next'});}else openModal('details');}
 $('primary').onclick=primaryAction;$('secondary').onclick=secondaryAction;
 $('help').onclick=()=>openModal('help');$('menu').onclick=()=>openModal('menu');$('bag').onclick=()=>openModal('bag');$('details').onclick=()=>openModal('details');$('collection').onclick=()=>openModal('collection');
 function openModal(kind){
   if(!modal.open)lastFocus=document.activeElement;
   modalKind=kind;fillModal();
   if(!modal.open)modal.showModal();
   $('modal-body').scrollTop=0;
   $('modal-actions').querySelector('button')?.focus({preventScroll:true});
 }
 function closeModal(){modal.close();modalKind='';if(lastFocus?.isConnected)lastFocus.focus();else $('primary').focus();}
 $('modal-close').onclick=closeModal;
 modal.addEventListener('cancel',event=>{if(modalKind==='intro')event.preventDefault();else modalKind='';});
 function newRun(seed){state=E.newGame(seed);save();closeModal();render();}
 function addRules(body,full){
   const list=el('ol','rule-list');
   const keys=full?['rule1','rule2','rule3','rule4','rule5','rule6']:['brief1','brief2','brief3'];
   for(const key of keys){
     const li=el('li','',t(key));
     if(key==='rule2'){
       const sample=el('div','hold-sample');
       for(const id of ['seed','dew']){
         const held=el('span','tile locked');
         held.append(icon(id));sample.append(held);
       }
       sample.append(el('span','',t('lockHint',{n:2,max:4})));
       li.append(sample);
     }
     list.append(li);
   }
   body.append(list);
 }
 function seedForm(body){
   const form=el('div','seed-form');const label=el('label','',t('seed'));label.htmlFor='seed-input';const input=el('input');input.id='seed-input';input.maxLength=40;input.value=state.seed;input.autocomplete='off';input.spellcheck=false;
   form.append(label,input,btn(t('newSeed'),()=>{input.value='PAPER-'+Date.now().toString(36).toUpperCase();},'soft'));body.append(form,el('p','tiny',t('seedHint')));
 }
 function itemCard(id,type,buyable=false){
   const card=el('article','item');card.dataset.item=id;
   card.append(icon(id));
   const text=el('div');text.append(el('h3','',name(id)));
   if(type==='symbol')text.append(el('p','tiny',t(E.BY_ID[id].family)+' · '+t('baseValue',{n:E.BY_ID[id].value})));
   text.append(el('p','',type==='symbol'?symbolDescription(id):charmDescription(id)));card.append(text);
   if(buyable){const cost=E.price(state,type,id),b=btn(t('buy',{n:cost}),()=>dispatch({type:type==='symbol'?'buySymbol':'buyCharm',id}),'',state.ink<cost||(type==='symbol'&&state.pool.length>=40));b.dataset.buy=id;card.append(b);}
   return card;
 }
 function bagContent(body,removing=false){
   body.append(el('p','',t('bagHint')),el('p','tiny',t('tickets',{n:state.pool.length})));
   const weights=E.weights(state),sum=Object.values(weights).reduce((a,b)=>a+b,0),grid=el('div','bag-grid');
   Object.entries(weights).forEach(([id,w])=>{
     const card=el('article','bag-card');card.append(icon(id),el('h3','',name(id)+' ×'+state.pool.filter(x=>x===id).length),el('p','',((w/sum)*100).toFixed(1)+'%'),el('p','tiny',symbolDescription(id)));
     if(removing){const cost=E.removePrice(state),b=btn(t('remove',{n:cost}),()=>dispatch({type:'remove',id}),'',state.ink<cost||state.pool.length<=6);b.dataset.remove=id;card.append(b);}grid.append(card);
   });body.append(grid);
 }
 function fillModal(){
   const body=$('modal-body'),actions=$('modal-actions'),previousScroll=body.scrollTop;
   body.replaceChildren();actions.replaceChildren();
   $('modal-close').hidden=modalKind==='intro';
   modal.dataset.kind=modalKind;
   const title={intro:'title',help:'help',menu:'menu',bag:'bag',details:'details',shop:'openShop',collection:'collection',end:state.phase==='won'?'won':'lost'}[modalKind];$('modal-title').textContent=t(title||'title');
   if(modalKind==='intro'||modalKind==='help'){
     if(modalKind==='intro'){
       const img=el('img','intro-art');img.src='atelier.webp';img.alt='';img.width=1000;img.height=667;
       body.append(img,el('p','intro-lead',t('tagline')));
       if(damaged)body.append(el('p','warning',t('corrupt')));
     }
     addRules(body,modalKind==='help');body.append(el('p','tiny',t('footFiction')));
     if(modalKind==='intro'){
       if(!savedRun)seedForm(body);
       const copy=el('div','intro-copy');
       copy.append(...Array.from(body.children).slice(1));
       body.append(copy);
       actions.append(btn(t(savedRun?'resume':'start'),()=>{if(savedRun){closeModal();if(state.phase==='shop')openModal('shop');else if(['won','lost'].includes(state.phase))openModal('end');}else newRun($('seed-input').value);},'primary'));
       actions.append(btn(t('help'),()=>openModal('help')));
     }else actions.append(btn(t('close'),closeModal,'primary'));
   } else if(modalKind==='menu'){
     body.append(el('p','intro-lead',t('tagline')),el('p','tiny',t('rule6')));seedForm(body);body.append(btn(t('collection'),()=>openModal('collection')));
     actions.append(btn(t('restart'),()=>newRun($('seed-input').value),'primary'),btn(t('resume'),closeModal));
   } else if(modalKind==='bag'){
     bagContent(body);actions.append(btn(t('catalogSymbols'),()=>{catalogTab='symbols';openModal('collection');}),btn(t('close'),closeModal,'primary'));
   } else if(modalKind==='collection'){
     const tabs=el('div','tabs');for(const [id,key] of [['symbols','catalogSymbols'],['charms','catalogCharms'],['mine','inventory']])tabs.append(btn(t(key),()=>{catalogTab=id;fillModal();},catalogTab===id?'active':''));body.append(tabs);
     const grid=el('div','shop-grid');
     if(catalogTab==='symbols')E.SYMBOLS.forEach(s=>grid.append(itemCard(s.id,'symbol')));
     else{const charms=catalogTab==='mine'?state.charms:E.CHARMS.map(c=>c.id);if(!charms.length)body.append(el('p','',t('emptyCharms')));charms.forEach(id=>grid.append(itemCard(id,'charm')));}
     body.append(grid);actions.append(btn(t('close'),closeModal,'primary'));
   } else if(modalKind==='details'){
     const result=currentScore();if(!result)body.append(el('p','',t('emptyDetails')));
     else{
       body.append(el('p','tiny',t(state.phase==='select'?'preview':'lastScore')),el('h3','',t('scoreTotal',{n:result.total})));
       let stage=-1;result.events.forEach((e,i)=>{
         if(stage!==e.stage){stage=e.stage;body.append(el('h3','event-heading',t('step'+stage)));}
         const row=el('div','event');
         row.append(el('span','event-index',String(i+1)),icon(e.id||result.resolved[e.row*3]),el('span','',t('event'+e.kind,{cell:(e.cell??0)+1,name:name(e.id),count:e.count,row:(e.row??0)+1})),el('strong','',e.kind==='copy'?'→':'+'+e.amount));
         body.append(row);
       });
     }actions.append(btn(t('close'),closeModal,'primary'));
   } else if(modalKind==='shop'){
     if(state.phase!=='shop'){closeModal();return;}
     const last=state.history.at(-1),summary=el('div','shop-summary');summary.append(el('div','',t('shopWallet',{n:state.ink})),el('p','tiny',t('quotaPaid',{n:last.quota,grant:last.grant})));body.append(summary);
     body.append(el('h3','',t('shopSymbols')));const symbols=el('div','shop-grid');state.shop.symbols.forEach(id=>symbols.append(itemCard(id,'symbol',true)));body.append(symbols);
     body.append(el('h3','',t('shopCharms')),el('p','tiny',t('owned',{n:state.charms.length})));const charms=el('div','shop-grid');state.shop.charms.forEach(id=>charms.append(itemCard(id,'charm',true)));body.append(charms);
     const refresh=btn(t('refresh',{n:8*(state.shop.refreshes+1)}),()=>dispatch({type:'refresh'}),'',state.shop.refreshes>=2||state.ink<8*(state.shop.refreshes+1));refresh.id='shop-refresh';body.append(refresh,el('p','tiny',t('refreshLeft',{n:2-state.shop.refreshes})));
     const section=el('div','section-title');section.append(el('h3','',t('bag')),btn(t('inventory'),()=>{catalogTab='mine';openModal('collection');}));body.append(section,el('p','tiny',t('removeHint')));bagContent(body,true);
     const next=btn(t('next',{n:state.round+2}),()=>{closeModal();dispatch({type:'next'});},'primary');next.id='shop-next';actions.append(next);
   } else if(modalKind==='end'){
     const result=el('div','result-art');
     result.setAttribute('aria-hidden','true');
     result.append(...(state.phase==='won'?['flower','sun','flower']:['cloud','dew','seed']).map(icon));
     body.append(result,el('p','intro-lead',t(state.phase==='won'?'winBody':'loseBody')),el('p','tiny',t('total')),el('div','end-score',String(state.total)),el('p','tiny',t('seed')+': '+state.seed));
     const journal=el('div','journal');state.history.forEach(h=>journal.append(el('div','',t('chapter')+' '+(h.round+1)+' · '+h.earned+'/'+h.quota)));body.append(journal);
     actions.append(btn(t('sameSeed'),()=>newRun(state.seed),'primary'),btn(t('menu'),()=>openModal('menu')));
   }
   I.apply(modal);body.scrollTop=modalKind==='shop'?previousScroll:0;
 }
 document.addEventListener('keydown',e=>{
   if(modal.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if(e.code==='Space'){if(/BUTTON|A/.test(e.target.tagName))return;e.preventDefault();primaryAction();}else if(e.key.toLowerCase()==='r'&&state.phase==='select')dispatch({type:'reroll'});else if(/^[1-9]$/.test(e.key)&&state.phase==='select')dispatch({type:'lock',index:Number(e.key)-1});
 });
 window.addEventListener('boopland:languagechange',()=>{render();if(modal.open)fillModal();});
 window.addEventListener('pagehide',()=>{if(savedRun)save();});
 window.CharmApp=Object.freeze({getState:()=>JSON.parse(JSON.stringify(state))});
 render();openModal('intro');
})();
