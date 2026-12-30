(()=>{
 'use strict';
 const E=window.CharmReels,I=window.BooplandI18n,A=window.CharmArt;
 const $=id=>document.getElementById(id),t=(key,values)=>I.t('charm.'+key,values),name=id=>t('name_'+id);
 const SAVE='boopland-charm-reels-v1';
 if (!window.BooplandProgress) return;
 const storage = window.BooplandProgress();
 let state=E.newGame('PAPER-012'),savedRun=false,damaged=false,storageOK=true,modalKind='',catalogTab='symbols',lastFocus=null;
 try {const raw=storage.getItem(SAVE);if(raw){const saved=E.restore(raw);if(saved){state=saved;savedRun=true;}else{damaged=true;storage.removeItem(SAVE);}}} catch {storageOK=false;}
 const modal=$('modal');
 const RECORDS=SAVE+'-records';
 let records=[],chosen=state.route,draft=state.seed,tab='swap',first=-1,second=-1,review=-1;
 let from='',to='',returnTo='',pending=false;
 function readRecords(){
  try{
   const list=JSON.parse((window.BooplandStorage ?? localStorage).getItem(RECORDS));
   if(list===null)records=[];
   else if(Array.isArray(list))records=list.filter(r=>r&&typeof r.seed==='string'&&r.seed.length<=40&&typeof r.route==='string'&&Object.hasOwn(E.ROUTES,r.route)&&
     ['chapters','stars','total'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)&&r.chapters<=12&&r.stars<=12&&r.total<=1e9).slice(0,24);
  }catch{/* A damaged index never blocks a run. */}
 }
 readRecords();
 function best(seed,route){return records.find(r=>r.seed===seed&&r.route===route);}
 function remember(){
   readRecords();
   const {seed,route,total,badges,history}=state;
   const r={seed,route,total,chapters:history.length,stars:badges.length};
   const old=best(seed,route);
   if(old&&(old.chapters>r.chapters || old.chapters===r.chapters&&(old.stars>r.stars||old.stars===r.stars&&old.total>=r.total)))return;
   records=[r,...records.filter(x=>x!==old)].slice(0,24);
   try{(window.BooplandStorage ?? localStorage).setItem(RECORDS,JSON.stringify(records));}catch{storageOK=false;}
 }
 function bestText(r){
   return r?t('best')+' · '+r.chapters+'/12 · ★ '+r.stars+' · '+t('ink')+' '+r.total:'';
 }
 function quest(s,result){
   const g=E.goal(s,result),got=s.badges.includes(s.round);
   return (got?'★ ':g.done?'☆ ✓ ':'☆ ')+t(g.key,{n:g.target});
 }
 function pathInfo(route){
   const info=el('div','path-info');
   if(route!=='classic'){
     const [a,b,c,d]=E.ROUTES[route];
     const pairs=el('div','pairs');
     for(const [x,y] of [[a,b],[c,d]]){
       const pair=el('span','pair');
       pair.append(icon(x),el('b','','+'),icon(y));
       pair.title=name(x)+' + '+name(y);pair.setAttribute('aria-label',pair.title);pair.setAttribute('role','img');
       pairs.append(pair);
     }
     info.append(pairs);
   }
   info.append(el('p','',t(route+'Rule')));
   return info;
 }
 function addPaths(body,input){
   const choices=el('div','route-grid'),info=el('div'),record=el('p','record');
   const refresh=()=>{
     info.replaceChildren(pathInfo(chosen));
     if(chosen!=='classic'){
       const ids=E.newGame('x',chosen).pool.slice(-2);
       info.append(el('p','tiny',t('kit')+' · '+ids.map(name).join(' + ')));
     }
     record.textContent=bestText(best(input.value.trim(),chosen));
     for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.route===chosen));
   };
   for(const [route,id] of Object.entries({classic:'seed',bloom:'flower',dusk:'moon',loom:'thread'})){
     const b=btn(t(route),()=>{chosen=route;refresh();});
     b.dataset.route=route;b.prepend(icon(id));choices.append(b);
   }
   input.oninput=()=>{draft=input.value;refresh();};
   body.append(el('h3','',t('routes')),choices,info,record,el('p','tiny',t('objective')));
   refresh();
 }
 const delta=n=>n>0?'+'+n:String(n);
 function nav(body,labels,current,choose){
   const row=el('div','sections');
   for(const key of labels){
     const b=btn(t(key),()=>choose(key));
     b.dataset.tab=key;b.setAttribute('aria-pressed',String(current===key));row.append(b);
   }
   body.append(row);
 }
 function drawGrid(board,held,handler){
   const grid=el('div','mini-board');
   board.forEach((id,i)=>{
     const n=handler?btn('',()=>handler(i)):el('div');
     n.className='mini'+(held.includes(i)?' marked':'');
     n.append(icon(id));n.title=(i+1)+' · '+name(id);
     n.setAttribute('aria-label',t('tileLabel',{n:i+1,name:name(id),held:t(held.includes(i)?'locked':'unlocked')}));
     grid.append(n);
   });
   return grid;
 }
 function planner(body,actions){
   const choice=state.phase==='select';
   nav(body,['swap','lineRoll','hint','quests'],tab,k=>{tab=k;first=second=-1;fillModal();});
   const score=currentScore(),head=el('div','task-line');
   head.append(el('strong','',quest(state,score)),el('span','',t('swap')+' ×'+state.swaps));
   body.append(head);
   if(tab==='quests'){
     body.append(pathInfo(state.route),el('p','',t('questRule')),el('p','tiny',t('objective')));
     const list=el('div','quest-list');
     E.QUOTAS.forEach((q,round)=>{
       list.append(el('div',round===state.round?'here':'',(round+1)+' · '+quest({...state,round})+' · '+q));
     });
     body.append(list);
   }else if(!choice)body.append(el('p','',t('emptyDetails')),pathInfo(state.route),el('p','',t('questRule')));
   else if(tab==='lineRoll'){
     const layout=el('div','swap-layout'),info=el('div','swap-info');
     const grid=drawGrid(state.board,state.locked.flatMap((v,i)=>v?[i]:[]));
     const pick=el('div','tracks');
     const inLane=(i,lane)=>E.track(lane,i)&&!state.locked[i];
     [...grid.children].forEach((b,i)=>b.classList.toggle('picked',inLane(i,first)));
     for(let lane=0;lane<6;lane++){
       const b=btn((lane<3?'→ ':'↓ ')+(lane%3+1),()=>{
         first=lane;fillModal();
         $('modal-body').querySelector('[data-lane="'+lane+'"]').focus({preventScroll:true});
       },'',!state.rerolls||!state.board.some((_,i)=>inLane(i,lane)));
       b.dataset.lane=lane;b.setAttribute('aria-pressed',String(lane===first));pick.append(b);
     }
     info.append(el('p','',t('lineTip')),pick);
     layout.append(grid,info);body.append(layout);
     const apply=btn(t('lineRoll')+' · −1',()=>{
       dispatch({type:'lineRoll',lane:first});closeModal();
     },'primary',first<0||!state.rerolls);
     apply.id='roll-line';actions.append(apply);
   }else if(tab==='swap'){
     const swap=i=>{const b=state.board.slice();[b[first],b[i]]=[b[i],b[first]];return b;};
     const b=second<0?state.board:swap(second),held=state.locked.slice();
     if(second>=0)[held[first],held[second]]=[held[second],held[first]];
     const grid=drawGrid(b,held.flatMap((v,i)=>v?[i]:[]),i=>{
       if(first===i){first=second=-1;}
       else if(first<0||second>=0){first=i;second=-1;}
       else if(b[first]!==b[i])second=i;
       fillModal();
       $('modal-body').querySelectorAll('.mini')[i]?.focus({preventScroll:true});
     });
     [...grid.children].forEach((node,i)=>{
       node.dataset.slot=i;
       if(i===first||i===second)node.classList.add('picked');
       if(!state.swaps)node.disabled=true;
       if(first>=0&&second<0&&b[i]!==b[first]){
         const diff=E.score(state,swap(i)).total-score.total;
         node.append(el('b',diff>0?'gain':'diff',delta(diff)));
         node.setAttribute('aria-label',node.getAttribute('aria-label')+' '+delta(diff));
       }
     });
     const result=E.score(state,b);
     const info=el('div','swap-info'),layout=el('div','swap-layout');
     info.append(el('h3','',score.total+' → '+result.total+'  ('+delta(result.total-score.total)+')'),
       el('strong','',quest(state,result)),el('p','',t(state.swaps?'swapRule':'questRule')),pathInfo(state.route));
     layout.append(grid,info);body.append(layout);
     const apply=btn(t('swap')+' · '+delta(result.total-score.total),()=>{dispatch({type:'swap',a:first,b:second});closeModal();},'primary',second<0);
     apply.id='swap-apply';actions.append(apply,btn(t('reset'),()=>{first=second=-1;fillModal();},'',first<0));
   }else if(!state.rerolls)body.append(el('p','',t('reroll',{n:0})+' · '+t('settle',{n:score.total})),pathInfo(state.route));
   else{
     const f=E.forecast(state),compare=el('div','compare');
     for(const [k,x] of [['holdNow',f.current],['hint',f.proposal]]){
       const panel=el('div'),held=x.held.flatMap((v,i)=>v?[i]:[]);
       panel.append(el('strong','',t(k)),drawGrid(state.board,held),el('div','', '≈ '+x.mean+'  ·  ↑ '+x.better+'%'));
       compare.append(panel);
     }
     body.append(el('h3','',t('settle',{n:f.base})),compare,el('p','tiny',t('sample')));
     if(f.base>=Math.max(f.current.mean,f.proposal.mean))body.append(el('strong','',t('sure')));
     const free=state.locked.filter(v=>!v).length;
     body.append(el('h3','',t('atLeast',{n:free})));
     const odds=el('div','odds');
     for(const id of Object.keys(E.weights(state))){
       const r=el('span','',name(id)+' '+percent(E.chance(state,id,free)));r.prepend(icon(id));odds.append(r);
     }
     body.append(odds);
     const use=btn(t('apply'),()=>{
       for(const v of [false,true])f.proposal.held.forEach((x,i)=>{
         if(x===v&&state.locked[i]!==v)dispatch({type:'lock',index:i});
       });
       closeModal();
     },'primary');
     use.id='use-hint';actions.append(use);
   }
   actions.append(btn(t('close'),closeModal));
 }
 function percent(x){return (100*x).toFixed(1)+'%';}
 function afterTrade(){
   const pool=state.pool.slice();pool[pool.indexOf(from)]=to;return {...state,pool};
 }
 function tradeView(body,actions){
   body.append(el('p','',t('tradeRule')),pathInfo(state.route));
   const choices=(ids,selected,change)=>{
     const row=el('div','trades');
     for(const id of new Set(ids)){
       const b=btn(name(id),()=>{change(id);fillModal();});
       b.prepend(icon(id));b.setAttribute('aria-pressed',String(id===selected));b.dataset.ticket=id;row.append(b);
     }
     body.append(row);
   };
   body.append(el('h3','',t('bag')));choices(state.pool,from,id=>from=id);
   body.append(el('h3','', '↓ '+t(state.route)));choices(E.ROUTES[state.route],to,id=>to=id);
   const change=percent(E.chance(state,to,1))+' → '+percent(E.chance(afterTrade(),to,1));
   const apply=btn(t('trade')+' · 28',()=>{dispatch({type:'trade',from,to});openModal('shop');},'primary',from===to||state.ink<28||state.shop.traded);
   apply.id='trade-apply';body.append(el('h3','',name(to)+' '+change));actions.append(apply,btn(t('openShop'),()=>openModal('shop')));
 }
 function reviewView(body,actions){
   const live=state.phase==='select';
   const list=state.log.slice();
   if(live)list.push(state);
   const e=list[review];
   if(!e)return currentScore();
   const nav=el('div','review-nav'),select=el('select');
   select.setAttribute('aria-label',t('booklet'));
   list.forEach((r,i)=>{
     const opt=el('option','',(r.badge?'★ ':'')+t('chapter')+' '+(r.round+1)+' · '+(r===state?t('preview'):t('entry',{n:r.turn}))+'  +'+(r===state?E.score(r).total:r.total));
     opt.value=i;select.append(opt);
   });
   const go=i=>{review=i;fillModal();};
   select.value=review;select.onchange=()=>go(+select.value);
   const prev=btn('‹',()=>go(review-1),'',!review),next=btn('›',()=>go(review+1),'',review===list.length-1);
   prev.setAttribute('aria-label',t('previous'));next.setAttribute('aria-label',t('later'));
   nav.append(prev,select,next);body.append(nav);
   const film=el('div','film');
   let last=0,result;
   for(const f of e.frames){
     result=E.score({...e,route:state.route},f.board);
     const card=el('div','frame');
     card.append(el('span','tiny',f.action==='lineRoll'?t('lineRoll')+(f.lane<3?' →':' ↓')+(f.lane%3+1):t(f.action,{n:''}).replace(/\s*·\s*$/,'')),drawGrid(f.board,f.held),
       el('strong','',result.total+(last?' ('+delta(result.total-last)+')':'')));
     film.append(card);last=result.total;
   }
   body.append(film,el('p','tiny',t(state.route)+' · '+quest({...state,round:e.round,badges:e.badge?[e.round]:[]},result)));
   if(returnTo)actions.append(btn(t(state.phase==='won'?'won':'lost'),()=>openModal('end')));
   return result;
 }
 function logButton(){
   const b=btn(t('booklet'),()=>openModal('details'));
   b.id='log';return b;
 }
 function introResume(){
   if(!savedRun)return newRun($('seed-input').value);
   closeModal();
   if(state.phase==='shop')openModal('shop');
   else if(['won','lost'].includes(state.phase))openModal('end');
 }
 function refreshStatus(action){
   if(action.type==='settle'){
     const r=state.log.at(-1);
     $('status').textContent=(r.badge?'★ '+t('swap')+' +1 · ':'')+t('lastScore')+' +'+r.total+' · '+
       (state.earned>=E.QUOTAS[state.round]?t('quotaReady'):t('shortfall',{n:E.QUOTAS[state.round]-state.earned}));
   }
   if(action.type==='lock'&&state.locked[action.index]){
     const id=state.board[action.index];
     $('status').textContent=name(id)+' · '+symbolDescription(id);
   }
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const pop=node=>node?.animate([{transform:'scale(.94)'},{transform:'scale(1.035)'},{transform:'none'}],{duration:260});
     if(action.type==='lock')pop($('reels').children[action.index]);
     if(action.type==='swap'){pop($('reels').children[action.a]);pop($('reels').children[action.b]);}
     if(action.type==='settle'){
       pop($('quota'));
       $('scout').animate([{transform:'translateY(0)'},{transform:'translateY(-8px) rotate(-8deg)'},{transform:'none'}],{duration:460});
     }
   }
 }

 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
 function btn(text,fn,cls='',disabled=false){const b=el('button',cls,text);b.disabled=disabled;b.addEventListener('click',fn);return b;}
 const {icon}=A;
 document.querySelectorAll('[data-art]').forEach(node=>node.prepend(icon(node.dataset.art)));
 for(const src of ['symbols.webp','charms.webp','case.webp']){
   const img=new Image();img.src=src;
   if(img.decode)window.BooplandLoader?.waitFor(img.decode());
 }
 $('plan').onclick=()=>openModal('plan');
 document.querySelector('.journey h2').before(icon('stamp'));
 document.querySelector('.ledger h2').before(icon('quill'));
 $('collection').prepend(icon('book'));
 $('crank').innerHTML=A.crank;
 $('crank').onclick=()=>dispatch({type:state.phase==='select'?'reroll':'spin'});
 function save(){try{storage.setItem(SAVE,E.serialize(state));storageOK=true;savedRun=true;}catch{storageOK=false;}}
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
   state=next;save();if(['won','lost'].includes(state.phase))remember();render();refreshStatus(action);
   if(action.type==='spin'||action.type==='reroll'||action.type==='lineRoll'){
     [...$('reels').children].forEach((tile,i)=>{
       if(action.type==='reroll'&&state.locked[i])return;
        if(action.type==='lineRoll'&&(!E.track(action.lane,i)||state.locked[i]))return;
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
 function currentScore(){return state.phase==='select'?E.score(state):state.last;}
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
   $('mission').textContent=t(state.route)+' · ★ '+state.badges.length+'/12';
   $('plan-label').textContent=t('swap')+' '+state.swaps+' · '+t('hint');
   $('plan').title=t('plan');
   $('plan').setAttribute('aria-label',t('plan')+' · '+quest(state,score));
   $('scout').classList.toggle('happy',state.badges.includes(state.round));
   const hits=score?.events.filter(e=>e.kind==='pattern').flatMap(e=>e.cells)||[];
   for(const i of hits)$('reels').children[i].classList.add('linked');
   const hint=select?t('selectHint',{n:score.total}):state.phase==='shop'?t('shopHint'):state.phase==='won'?t('won'):state.phase==='lost'?t('lost'):ready?t('closedHint'):t('readyHint');
   $('status').textContent=select?quest(state,score)+' · '+t('selectHint',{n:score.total}):state.phase==='ready'&&!ready?quest(state,score)+' · '+t('spin'):hint;
   const primary=$('primary'),secondary=$('secondary');primary.disabled=false;
   if(select){primary.textContent=t('settle',{n:score.total});secondary.textContent=t('reroll',{n:state.rerolls});secondary.disabled=state.rerolls===0;}
   else if(state.phase==='shop'){primary.textContent=t('openShop');secondary.textContent=t('next',{n:state.round+2});secondary.disabled=false;}
   else if(['won','lost'].includes(state.phase)){primary.textContent=t('restart');secondary.textContent=t('details');secondary.disabled=!state.last;}
   else{primary.textContent=t('spin');primary.disabled=state.spins===0;secondary.textContent=t('sealQuota');secondary.disabled=!ready;}
   $('details').disabled=!score&&!state.log.length;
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
   if(kind==='details'){
     review=state.log.length-(state.phase==='select'?0:1);returnTo=modalKind==='end'?'end':'';
   }
   if(kind==='plan'){tab=state.phase==='select'?(state.swaps?'swap':'hint'):'quests';first=second=-1;}
   if(kind==='menu'){draft=state.seed;chosen=state.route;pending=false;}
   modalKind=kind;fillModal();
   if(!modal.open)modal.showModal();
   $('modal-body').scrollTop=0;
   $('modal-actions').querySelector('button')?.focus({preventScroll:true});
 }
 function closeModal(){modal.close();modalKind='';if(lastFocus?.isConnected)lastFocus.focus();else $('primary').focus();}
 $('modal-close').onclick=closeModal;
 modal.addEventListener('cancel',event=>{if(modalKind==='intro')event.preventDefault();else if(modalKind==='introHelp'){event.preventDefault();openModal('intro');}else modalKind='';});
 function newRun(seed,route=chosen){state=E.newGame(seed,route);chosen=route;draft=state.seed;save();closeModal();render();}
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
   if(full)body.append(pathInfo(state.route),el('p','',t('questRule')),el('p','',t('objective')),el('p','',t('tradeRule')));
 }
 function seedForm(body){
   const form=el('div','seed-form');const label=el('label','',t('seed'));label.htmlFor='seed-input';const input=el('input');input.id='seed-input';input.maxLength=40;input.value=draft;input.autocomplete='off';input.spellcheck=false;
   form.append(label,input,btn(t('newSeed'),()=>{input.value='PAPER-'+Date.now().toString(36).toUpperCase();input.oninput();},'soft'));body.append(form,el('p','tiny',t('seedHint')));addPaths(body,input);
 }
 function itemCard(id,type,buyable=false){
   const card=el('article','item');card.dataset.item=id;
   card.append(icon(id));
   const text=el('div');text.append(el('h3','',name(id)));
   if(type==='symbol')text.append(el('p','tiny',t(E.BY_ID[id].family)+' · '+t('baseValue',{n:E.BY_ID[id].value})));
   text.append(el('p','',type==='symbol'?symbolDescription(id):charmDescription(id)));card.append(text);
   if(buyable){const cost=E.price(state,type,id),b=btn(t('buy',{n:cost}),()=>dispatch({type:type==='symbol'?'buySymbol':'buyCharm',id}),'',state.ink<cost||(type==='symbol'&&state.pool.length>=40));b.dataset.buy=id;
     if(type==='symbol'&&state.pool.length<40){
       text.append(el('p','odds-change',percent(E.chance(state,id,1))+' → '+percent(E.chance({...state,pool:state.pool.concat(id)},id,1))));
     }
     card.append(b);}
   return card;
 }
 function bagContent(body,removing=false){
   body.append(el('p','',t('bagHint')),el('p','tiny',t('tickets',{n:state.pool.length})));
   const weights=E.weights(state),sum=Object.values(weights).reduce((a,b)=>a+b,0),grid=el('div','bag-grid');
   Object.entries(weights).forEach(([id,w])=>{
     const card=el('article','bag-card');card.append(icon(id),el('h3','',name(id)+' ×'+state.pool.filter(x=>x===id).length),el('p','',((w/sum)*100).toFixed(1)+'%'),el('p','tiny',symbolDescription(id)));
     if(removing){const cost=E.removePrice(state),b=btn(t('remove',{n:cost}),()=>dispatch({type:'remove',id}),'',state.ink<cost||state.pool.length<=6);b.dataset.remove=id;
       if(state.pool.length>6){const pool=state.pool.slice();pool.splice(pool.indexOf(id),1);
         card.append(el('small','odds-change','→ '+percent(E.chance({...state,pool},id,1))));}
       card.append(b);}grid.append(card);
   });body.append(grid);
 }
 function fillModal(){
   const body=$('modal-body'),actions=$('modal-actions'),previousScroll=body.scrollTop;
   body.replaceChildren();actions.replaceChildren();
   $('modal-close').hidden=['intro','introHelp'].includes(modalKind);
   modal.dataset.kind=modalKind;
   const title={plan:'plan',trade:'trade',intro:'title',introHelp:'help',help:'help',menu:'menu',bag:'bag',details:'details',shop:'openShop',collection:'collection',end:state.phase==='won'?'won':'lost'}[modalKind];$('modal-title').textContent=t(title||'title');
   if(modalKind==='intro'||modalKind==='help'||modalKind==='introHelp'){
     if(modalKind==='intro'){
       const img=el('img','intro-art');img.src='atelier.webp';img.alt='';img.width=1000;img.height=667;
       body.append(img,el('p','intro-lead',t('tagline')));
       if(!storageOK)body.append(el('p','warning',t('saveUnavailable')));
       if(damaged)body.append(el('p','warning',t('corrupt')));
     }
     addRules(body,modalKind!=='intro');body.append(el('p','tiny',t('footFiction')));
     if(modalKind==='intro'){
       if(!savedRun)seedForm(body);else body.append(el('p','record',state.seed+' · '+t(state.route)+' · '+t('chapter')+' '+(state.round+1)+' · ★ '+state.badges.length));
       const copy=el('div','intro-copy');
       copy.append(...Array.from(body.children).slice(1));
       body.append(copy);
       actions.append(btn(t(savedRun?'resume':'start'),introResume,'primary'));
       actions.append(btn(t('help'),()=>openModal('introHelp')));
     }else actions.append(btn(t('close'),modalKind==='introHelp'?()=>openModal('intro'):closeModal,'primary'));
   } else if(modalKind==='menu'){
     body.append(el('p','intro-lead',t('tagline')),el('p','tiny',t('rule6')));seedForm(body);body.append(btn(t('collection'),()=>openModal('collection')));
     if(!storageOK)body.append(el('p','warning',t('saveUnavailable')));
     actions.append(btn(t(pending?'confirm':'restart'),()=>{
       if(pending||state.turn===0||['won','lost'].includes(state.phase))newRun($('seed-input').value);
       else{pending=true;fillModal();}
     }),btn(t('resume'),closeModal,'primary'));
   } else if(modalKind==='plan'){
     planner(body,actions);
   } else if(modalKind==='trade'){
     tradeView(body,actions);
   } else if(modalKind==='bag'){
     bagContent(body);actions.append(btn(t('catalogSymbols'),()=>{catalogTab='symbols';openModal('collection');}),btn(t('close'),closeModal,'primary'));
   } else if(modalKind==='collection'){
     const tabs=el('div','tabs');for(const [id,key] of [['symbols','catalogSymbols'],['charms','catalogCharms'],['mine','inventory']])tabs.append(btn(t(key),()=>{catalogTab=id;fillModal();},catalogTab===id?'active':''));body.append(tabs);
     const grid=el('div','shop-grid');
     if(catalogTab==='symbols')E.SYMBOLS.forEach(s=>grid.append(itemCard(s.id,'symbol')));
     else{const charms=catalogTab==='mine'?state.charms:E.CHARMS.map(c=>c.id);if(!charms.length)body.append(el('p','',t('emptyCharms')));charms.forEach(id=>grid.append(itemCard(id,'charm')));}
     body.append(grid);actions.append(btn(t('close'),closeModal,'primary'));
   } else if(modalKind==='details'){
     const result=reviewView(body,actions);if(!result)body.append(el('p','',t('emptyDetails')));
     else{
       body.append(el('p','tiny',t(state.phase==='select'&&review===state.log.length?'preview':'booklet')),el('h3','',t('scoreTotal',{n:result.total})));
       let stage=-1;result.events.forEach((e,i)=>{
         if(stage!==e.stage){stage=e.stage;body.append(el('h3','event-heading',t('step'+stage)));}
         const row=el('div','event');
         row.append(el('span','event-index',String(i+1)),icon(e.id||result.resolved[e.row*3]),el('span','',t('event'+e.kind,{cell:e.kind==='pattern'?e.cells.map(i=>i+1).join(' · '):(e.cell??0)+1,name:e.id?name(e.id):'',count:e.count,row:(e.row??0)+1})),el('strong','',e.kind==='copy'?'→':'+'+e.amount));
         body.append(row);
       });
     }actions.append(btn(t('close'),closeModal,'primary'));
   } else if(modalKind==='shop'){
     if(state.phase!=='shop'){closeModal();return;}
     const last=state.history.at(-1),summary=el('div','shop-summary');summary.append(el('div','',t('shopWallet',{n:state.ink})),el('p','tiny',t('quotaPaid',{n:last.quota,grant:last.grant})));body.append(summary);
     const nextRound=state.round+1;
     const ahead=el('div','ahead');
     ahead.append(icon('stamp'),el('strong','',t('chapter')+' '+(nextRound+1)+' · '+E.QUOTAS[nextRound]),
       el('span','',quest({...state,round:nextRound})));
     body.append(ahead);
     if(state.route!=='classic'){
       body.append(pathInfo(state.route));
       if(nextRound>=8&&nextRound<=9)body.append(el('p','record',t('chapter')+' 10 · '+t('duet')));
       const trade=btn(t('trade')+' · 28',()=>{from=state.pool[0];to=E.ROUTES[state.route].find(id=>id!==from);openModal('trade');},'',state.ink<28||state.shop.traded);
       trade.id='trade';body.append(trade);
     }
     body.append(el('h3','',t('shopSymbols')));const symbols=el('div','shop-grid');state.shop.symbols.forEach(id=>symbols.append(itemCard(id,'symbol',true)));body.append(symbols);
     const charmHeading=el('h3','',t('shopCharms'));
     body.append(charmHeading,el('p','tiny',t('owned',{n:state.charms.length})));const charms=el('div','shop-grid');state.shop.charms.forEach(id=>charms.append(itemCard(id,'charm',true)));body.append(charms);
     const refresh=btn(t('refresh',{n:8*(state.shop.refreshes+1)}),()=>dispatch({type:'refresh'}),'',state.shop.refreshes>=2||state.ink<8*(state.shop.refreshes+1));refresh.id='shop-refresh';body.append(refresh,el('p','tiny',t('refreshLeft',{n:2-state.shop.refreshes})));
     const section=el('div','section-title');section.append(el('h3','',t('bag')),btn(t('inventory'),()=>{catalogTab='mine';openModal('collection');}));body.append(section,el('p','tiny',t('removeHint')));bagContent(body,true);
     const next=btn(t('next',{n:state.round+2}),()=>{closeModal();dispatch({type:'next'});},'primary');next.id='shop-next';
     const jump=(target,key,id)=>{
       const b=btn('',()=>{body.scrollTop+=target.getBoundingClientRect().top-body.getBoundingClientRect().top-summary.offsetHeight-8;},'jump');
       b.title=t(key);b.setAttribute('aria-label',b.title);b.append(icon(id));return b;
     };
     actions.append(jump(ahead,'shopSymbols','flower'),jump(charmHeading,'shopCharms','echo'),jump(section,'bag','purse'),next);
   } else if(modalKind==='end'){
     const result=el('div','result-art');
     result.setAttribute('aria-hidden','true');
     result.append(...(state.phase==='won'?['flower','sun','flower']:['cloud','dew','seed']).map(icon));
     body.append(result,el('p','intro-lead',t(state.phase==='won'?'winBody':'loseBody')),el('p','tiny',t('total')),el('div','end-score',String(state.total)),el('p','tiny',t('seed')+': '+state.seed));
     body.append(el('strong','record',t(state.route)+' · ★ '+state.badges.length+'/12 · '+(state.phase==='lost'?t('shortfall',{n:E.QUOTAS[state.round]-state.earned}):state.badges.length>=8?t('goalWin'):t('objective'))),
       el('p','tiny',bestText(best(state.seed,state.route))));
     const journal=el('div','journal');state.history.forEach(h=>journal.append(el('div','',t('chapter')+' '+(h.round+1)+' · '+h.earned+'/'+h.quota)));body.append(journal);
     actions.append(btn(t('sameSeed'),()=>newRun(state.seed,state.route),'primary'),logButton(),btn(t('menu'),()=>openModal('menu')));
   }
   I.apply(modal);body.scrollTop=['shop','trade','plan'].includes(modalKind)?previousScroll:0;
 }
 document.addEventListener('keydown',e=>{
   if(modal.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if(e.key==='Escape'){e.preventDefault();openModal('menu');return;}if(e.code==='Space'){if(/BUTTON|A/.test(e.target.tagName))return;e.preventDefault();primaryAction();}else if(e.key.toLowerCase()==='r'&&state.phase==='select')dispatch({type:'reroll'});else if(/^[1-9]$/.test(e.key)&&state.phase==='select')dispatch({type:'lock',index:Number(e.key)-1});
 });
 window.addEventListener('boopland:languagechange',()=>{render();if(modal.open)fillModal();});
 window.addEventListener('pagehide',()=>{if(savedRun)save();});
 window.CharmApp=Object.freeze({getState:()=>JSON.parse(JSON.stringify(state))});
 render();openModal('intro');
})();
