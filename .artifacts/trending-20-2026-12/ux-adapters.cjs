'use strict';
const assert=require('node:assert/strict');
// All state observations are read-only. Gameplay changes go through real UI input.
async function saved(page,key){return page.evaluate(key=>{const e=JSON.parse(localStorage.getItem(key));return typeof e?.data==='string'?JSON.parse(e.data):typeof e?.payload==='string'?JSON.parse(e.payload):e;},key);}
async function tap(input,selector,reason,options={}){const r=await input(selector,reason,options);assert.ok(r.delivered,reason+': input not delivered to '+selector);return r;}
async function hold(page,selector,ms=300,dx=0){
 const p=await page.locator(selector).first().evaluate(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);return{x,y,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:!!hit&&(hit===e||e.contains(hit))};});assert.ok(p.inside&&p.hit,'hold target must be visible and uncovered: '+selector);
 const touch=page.viewportSize().width<700;
 if(touch){const c=await page.context().newCDPSession(page);try{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y,id:1}]});if(dx)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p.x+dx,y:p.y,id:1}]});await page.waitForTimeout(ms);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}finally{await c.detach();}}
 else{await page.mouse.move(p.x,p.y);await page.mouse.down();try{if(dx)await page.mouse.move(p.x+dx,p.y);await page.waitForTimeout(ms);}finally{await page.mouse.up();}}
 await page.waitForTimeout(60);return{selector,kind:touch?'touch-hold':'mouse-hold',durationMs:ms,dx,point:{x:p.x,y:p.y}};
}
module.exports = {
 'ink-poker':{start:'#modalFooter .primary',help:'#guide',close:'#modalClose',async play({page,input,snapshot}){
  const key='boopland-ink-poker-v1',before=await saved(page,key);
  await tap(input,'#hand [data-card]','select one poker card');
  assert.equal(await page.locator('#hand [aria-pressed="true"]').count(),1);
  const predicted=Number((await page.locator('#forecast').innerText()).replace(/[^\d]/g,''));assert.ok(predicted>0);
  await tap(input,'#play','play selected poker hand');const after=await saved(page,key);
  assert.equal(after.played,before.played+1);assert.equal(after.handsLeft,before.handsLeft-1);assert.equal(after.score,before.score+predicted);
  await snapshot('poker-hand-scored');return{verified:true,actions:['select-card','play-hand'],before:{score:before.score,hands:before.handsLeft},predicted,after:{score:after.score,hands:after.handsLeft}};
 }},
 'charm-reels':{start:'#modal-actions .primary',help:'#help',close:'#modal-close',async play({page,input,snapshot}){
  const key='boopland-charm-reels-v1',before=await saved(page,key);await tap(input,'#primary','spin nine symbols');
  const spun=await saved(page,key);assert.equal(spun.phase,'select');assert.equal(spun.spins,before.spins-1);assert.equal(spun.board.length,9);
  await tap(input,'#reels [data-index="0"]','lock first symbol');assert.equal(await page.locator('#reels [data-index="0"]').getAttribute('aria-pressed'),'true');
  await tap(input,'#secondary','reroll unlocked symbols');const rerolled=await saved(page,key);assert.equal(rerolled.board[0],spun.board[0]);assert.equal(rerolled.rerolls,spun.rerolls-1);
  const preview=Number((await page.locator('#preview-desktop').textContent()).replace(/[^\d]/g,''));assert.ok(preview>0);
  await tap(input,'#primary','settle symbol score');const after=await saved(page,key);assert.equal(after.phase,'ready');assert.equal(after.earned,before.earned+preview);
  await snapshot('reels-settled');return{verified:true,actions:['spin','lock','reroll','settle'],spins:[before.spins,after.spins],lockedSymbol:spun.board[0],preview,earned:after.earned};
 }},
 'deep-dig-notebook':{start:'#modal-footer .primary',help:'#help',close:'#modal-footer .primary',async play({page,input,snapshot}){
  const key='boopland-deep-dig-notebook-v1',before=await saved(page,key);let dug=before,attempts=0;
  while(dug.y===0&&attempts++<8){await tap(input,'[data-dir="0,1"]','dig downward from surface');dug=await saved(page,key);}
  assert.ok(dug.y>0);assert.ok(dug.dug>before.dug);assert.ok(dug.energy<before.energy);assert.ok(dug.turns>before.turns);
  await snapshot('underground-after-dig');await tap(input,'#return','return through open tunnel');const after=await saved(page,key);assert.equal(after.y,0);assert.equal(after.energy,before.energy);
  return{verified:true,actions:['dig-down','return-to-camp'],digInputs:attempts,before:{depth:before.y,energy:before.energy},underground:{depth:dug.y,energy:dug.energy,dug:dug.dug},after:{depth:after.y,energy:after.energy}};
 }},
 'paper-spire':{start:'[data-modal="start"]',help:'#help-button',close:'[data-modal="close"]',async play({page,input,snapshot}){
  const key='boopland-paper-spire-v1';await tap(input,'.map-node.combat.available','enter available first combat');const before=await saved(page,key);assert.equal(before.phase,'battle');
  await tap(input,'#hand [data-action="select"]:not(.unaffordable)','select affordable combat card',{allowScroll:true});
  await tap(input,'[data-action="play"]','play combat card');const played=await saved(page,key);assert.equal(played.stats.played,before.stats.played+1);assert.ok(played.player.energy<=before.player.energy);
  await snapshot('combat-card-played');await tap(input,'[data-action="endTurn"]','end turn and resolve enemy intent');const after=await saved(page,key);assert.equal(after.battle.turn,before.battle.turn+1);
  return{verified:true,actions:['enter-combat','select-card','play-card','end-turn'],cardsPlayed:[before.stats.played,after.stats.played],turn:[before.battle.turn,after.battle.turn],health:[before.player.hp,after.player.hp]};
 }},
 'backpack-frontier':{start:'#startButton',help:'#guideButton',close:'#modalClose',async play({page,input,snapshot}){
  const before=await page.evaluate(()=>FrontierApp.snapshot());await tap(input,'[data-offer="0"]','inspect first shop item');await tap(input,'#buyButton','buy inspected item');
  const bought=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(bought.items.length,before.items.length+1);assert.ok(bought.gold<before.gold);
  await tap(input,'#rotate','rotate purchased item');const rotated=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(rotated.items.at(-1).rot,1);
  await tap(input,'#board [data-x="0"][data-y="0"]','place rotated item in pack');const packed=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(packed.items.at(-1).x,0);assert.equal(packed.items.at(-1).y,0);
  await snapshot('backpack-item-placed');await tap(input,'#fight','begin equipped battle');await tap(input,'#pauseButton','pause battle animation');const paused=await page.locator('#battleClock').innerText();await page.waitForTimeout(180);assert.equal(await page.locator('#battleClock').innerText(),paused);
  await tap(input,'#skipButton','resolve battle via provided skip control');const after=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(after.phase,'report');assert.equal(after.history.length,1);
  await snapshot('backpack-battle-report');await tap(input,'#nextButton','continue to next trading round');const next=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(next.round,2);
  return{verified:true,actions:['buy','rotate','place','fight','pause','skip-animation','next-round'],gold:[before.gold,bought.gold],placedItem:packed.items.at(-1),battleReports:after.history.length,round:next.round};
 }},
 'room-drafts':{start:'#modal-action',help:'#help',close:'#modal-close',async play({page,input,snapshot}){
  const before=await page.evaluate(()=>ManorGame.state);await tap(input,'.directions button:not(:disabled)','open an available unexplored doorway');
  await snapshot('room-draft-open');let chosen=null;
  for(let rotation=0;rotation<4&&chosen===null;rotation++){
   const candidates=await page.locator('.draft-card:has(.fit:not(.bad)) [data-select]').evaluateAll(ns=>ns.map(n=>n.dataset.select));
   for(const index of candidates){await tap(input,'[data-select="'+index+'"]','select fitting room draft',{allowScroll:true});if(await page.locator('#modal-action').isEnabled()){chosen=index;break;}}
   if(chosen===null&&rotation<3)await tap(input,'[data-rotate="0"]','rotate first room draft',{allowScroll:true});
  }
  assert.notEqual(chosen,null,'a legal and affordable room draft is selectable');await tap(input,'#modal-action','confirm selected room draft');
  const after=await page.evaluate(()=>ManorGame.state),count=s=>Object.values(s.map).filter(Boolean).length;assert.notEqual(after.pos,before.pos);assert.ok(count(after)>count(before));assert.equal(after.pending,null);
  if(await page.locator('#modal').evaluate(e=>e.open))await tap(input,'#modal-close','close newly discovered room note');
  return{verified:true,actions:['open-door','choose-room'],position:[before.pos,after.pos],rooms:[count(before),count(after)],steps:[before.steps,after.steps]};
 }},
 'corridor-anomalies':{start:'#modal-actions button',help:'#help',close:'#modal-close',async play({page,input,snapshot}){
  assert.equal(await page.locator('html').getAttribute('data-phase'),'baseline');await tap(input,'#advance','leave baseline and enter first corridor');
  assert.equal(await page.locator('html').getAttribute('data-phase'),'decision');const current=await page.locator('#scene').innerHTML();
  await tap(input,'#reference','compare remembered corridor');assert.equal(await page.locator('#back').isDisabled(),true);const reference=await page.locator('#scene').innerHTML();
  await tap(input,'#reference','return from reference to current corridor');const changed=current!==reference;await tap(input,changed?'#back':'#forward','judge actual rendered scene difference');
  assert.equal(await page.locator('html').getAttribute('data-phase'),'feedback');assert.match(await page.locator('#message').getAttribute('class'),/correct/);
  await snapshot('corridor-correct-feedback');await tap(input,'#advance','continue to next corridor');assert.equal(await page.locator('html').getAttribute('data-phase'),'decision');
  return{verified:true,actions:['advance','reference-on','reference-off','judge','advance'],renderedSceneChanged:changed,correctFeedback:true};
 }},
 'night-guestbook':{start:'#modal-primary',help:'#help',close:'#modal-primary',async play({page,input,snapshot}){
  await snapshot('night-preparation');await tap(input,'#modal-primary','complete night preparation');const before=await page.evaluate(()=>NightGuestbookUI.snapshot());assert.equal(before.phase,'receiving');
  const method=await page.locator('#ask').isEnabled()?'#ask':'#register';await tap(input,method,'verify selected visitor using available method');const checked=await page.evaluate(()=>NightGuestbookUI.snapshot());assert.equal(checked.checks,before.checks-(method==='#ask'?1:2));assert.equal(await page.locator(method).isDisabled(),true);
  await tap(input,'#leave','decline inspected visitor');assert.equal(await page.locator('#admit').isDisabled(),true);await tap(input,'#guest-1','select next visitor');
  return{verified:true,actions:['prepare-night','verify-visitor','decline','next-visitor'],method,checks:[before.checks,checked.checks]};
 }},
 'relic-cabinet':{start:'#modal-actions .primary',help:'#help',close:'#modal-x',async play({page,input,snapshot}){
  await snapshot('relic-chapter-brief');await tap(input,'#modal-actions .primary','open first appraisal workbench');
  if(await page.locator('.tabs').isVisible())await tap(input,'[data-pane="desk"]','switch to appraisal desk');
  await tap(input,'#tray button','select first relic');const before=await page.locator('#readings').innerText();await tap(input,'[data-tool="lens"]','inspect relic with magnifier');const after=await page.locator('#readings').innerText();assert.notEqual(after,before);
  await tap(input,'#open-atlas','open illustrated identification atlas');await snapshot('relic-atlas');await tap(input,'[data-identify]','identify relic using visible atlas entry',{allowScroll:true});
  assert.ok((await page.locator('#identity').innerText()).length>0);return{verified:true,actions:['open-case','select-relic','magnify','open-atlas','identify'],readingsChanged:true,identity:await page.locator('#identity').innerText()};
 }},
 'rescue-dispatch':{start:'[data-modal-action="start"]',help:'#help',close:'#modal-close',async play({page,input,snapshot}){
  await tap(input,'[data-pin="0"]','select first neighborhood request');await tap(input,'[data-hero="aya"]','assign suitable crew member');assert.match(await page.locator('#forecast').innerText(),/100%/);
  await tap(input,'#dispatch','dispatch selected crew');assert.equal(await page.evaluate(()=>DispatchGame.getState().tasks[0].status),'active');assert.equal(await page.locator('[data-hero="aya"]').isDisabled(),true);
  await snapshot('crew-dispatched');for(let i=0;i<4;i++)await tap(input,'#advance','advance dispatch time');const after=await page.evaluate(()=>DispatchGame.getState());assert.equal(after.tasks[0].status,'success');assert.equal(after.tick,4);assert.equal(await page.locator('[data-hero="aya"]').isDisabled(),false);
  return{verified:true,actions:['select-mission','assign-crew','dispatch','advance-four-ticks'],missionStatus:after.tasks[0].status,tick:after.tick,crewReturned:true};
 }},
 'peg-expedition':{start:'#dialog-actions button',help:'#help',close:'#dialog-actions button',async play({page,input,snapshot}){
  await tap(input,'[data-route="0"]','choose first expedition route');await tap(input,'[data-hand-index="1"]','choose second orb');
  await tap(input,'#board','aim by touching the peg board');await tap(input,'#fire','launch selected orb');assert.equal(await page.evaluate(()=>PegGame.snapshot().stats.shots),1);
  await tap(input,'#pause','pause orb flight');const paused=await page.evaluate(()=>JSON.stringify(PegGame.snapshot()));await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>JSON.stringify(PegGame.snapshot())),paused);
  await snapshot('peg-flight-paused');await tap(input,'#dialog-actions button','resume orb flight');await page.waitForFunction(()=>!['shot','enemy'].includes(PegGame.snapshot().phase),null,{timeout:15000});
  const after=await page.evaluate(()=>PegGame.snapshot());assert.ok(after.stats.hits>0);return{verified:true,actions:['choose-route','choose-orb','aim','fire','pause','resume'],shots:after.stats.shots,hits:after.stats.hits,phase:after.phase};
 }},
 'summit-journal':{start:'#dialogFooter .primary',help:'#helpButton',close:'#dialogClose',async play({page,input,snapshot}){
  const before=await page.evaluate(()=>SummitJournal.getState());await tap(input,'#holds [data-mode="hand"]:not(.risky)','grip a safe reachable handhold');const gripped=await page.evaluate(()=>SummitJournal.getState());assert.ok(gripped.pending);assert.ok(gripped.stamina<before.stamina);
  await snapshot('climber-selecting-foot');await tap(input,'#holds [data-mode="foot"]','place foot on reachable support');const after=await page.evaluate(()=>SummitJournal.getState());assert.equal(after.pending,null);assert.equal(after.moves,before.moves+1);assert.notEqual(after.hold,before.hold);
  return{verified:true,actions:['grip-handhold','place-foot'],hold:[before.hold,after.hold],stamina:[before.stamina,after.stamina],moves:after.moves};
 }},
 'ricochet-delvers':{start:'[data-action="start"]',help:'#help',close:'[data-action="close"]',async play({page,input,snapshot}){
  const before=await page.evaluate(()=>RicochetGame.snapshot());const gesture=await hold(page,'#stick',300,24);const moved=await page.evaluate(()=>RicochetGame.snapshot());assert.ok(moved.hero.x>before.hero.x+5);assert.ok(moved.stats.shots>0);
  await tap(input,'#horn','use defensive horn');assert.ok(await page.evaluate(()=>RicochetGame.snapshot().pulseClock>0));await tap(input,'#fire-toggle','turn off automatic fire');assert.equal(await page.evaluate(()=>RicochetGame.snapshot().autoFire),false);
  await tap(input,'#pause','pause active defense');const paused=await page.evaluate(()=>RicochetGame.snapshot().tick);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>RicochetGame.snapshot().tick),paused);await snapshot('ricochet-paused');await tap(input,'[data-action="resume"]','resume defense');
  return{verified:true,actions:['move-with-stick','automatic-shot','horn','toggle-fire','pause','resume'],gesture,heroX:[before.hero.x,moved.hero.x],shots:moved.stats.shots,pausedTick:paused};
 }},
 'salvage-shift':{start:'#modal-actions .primary',help:'#help',close:'#modal-actions .primary',async play({page,input,snapshot,viewport}){
  const before=await page.evaluate(()=>SalvageGame.snapshot());let gesture;
  if(viewport.width>=900){const point=await page.evaluate(()=>{const s=SalvageGame.snapshot();return SalvageGame.worldToScreen(s.player.x+70,s.player.y);}),box=await page.locator('#world').boundingBox();assert.ok(point.x>0&&point.y>0&&point.x<box.width&&point.y<box.height);await page.mouse.click(box.x+point.x,box.y+point.y);await page.waitForTimeout(450);gesture={kind:'mouse-floor-destination',point:{x:box.x+point.x,y:box.y+point.y}};}
  else gesture=await hold(page,'[data-move="1,0"]',350);
  const moved=await page.evaluate(()=>SalvageGame.snapshot());assert.ok(moved.player.x>before.player.x+1);
  await tap(input,'#brake','enable careful hauling');assert.equal(await page.evaluate(()=>SalvageGame.snapshot().cautious),!before.cautious);
  await tap(input,'#pause','pause salvage shift');const paused=await page.evaluate(()=>SalvageGame.snapshot());assert.equal(paused.status,'paused');await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>SalvageGame.snapshot().elapsed),paused.elapsed);
  await snapshot('salvage-paused');await tap(input,'#modal-actions .primary','resume salvage shift');assert.equal(await page.evaluate(()=>SalvageGame.snapshot().status),'active');
  return{verified:true,actions:['move','careful-mode','pause','resume'],gesture,playerX:[before.player.x,moved.player.x],elapsedAtPause:paused.elapsed};
 }},
 'stack-village':{start:'#modal-action',help:'#help',close:'#modal-close',async play({page,input,snapshot}){
  const before=await page.evaluate(()=>JSON.parse(JSON.stringify(CardValley.state)));
  for(let i=0;i<5&&!await page.locator('[data-type="villager"]').count();i++)await tap(input,'#next','turn table page to find villager');
  await tap(input,'[data-type="villager"]','select villager card');
  for(let i=0;i<5&&!await page.locator('[data-type="forest"]').count();i++)await tap(input,'#prev','turn table page to forest');
  await tap(input,'[data-type="forest"]','stack villager on forest');const working=await page.evaluate(()=>JSON.parse(JSON.stringify(CardValley.state)));assert.ok(working.stacks.some(s=>s.cards.some(c=>c.type==='forest')&&s.cards.some(c=>c.type==='villager')&&s.job));
  await snapshot('village-gathering-wood');await tap(input,'#pause','pause village clock');const paused=await page.evaluate(()=>CardValley.state.time);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>CardValley.state.time),paused);await tap(input,'#pause','resume village clock');
  await tap(input,'#speed','use provided double-speed control');assert.equal(await page.evaluate(()=>CardValley.state.speed),2);
  await page.waitForFunction(()=>CardValley.state.stats.produced.wood>0,null,{timeout:20000});const after=await page.evaluate(()=>JSON.parse(JSON.stringify(CardValley.state)));assert.equal(after.stats.produced.wood,2);
  return{verified:true,actions:['select-villager','stack-on-forest','pause','resume','double-speed','finish-gathering'],woodProduced:after.stats.produced.wood,speed:after.speed,day:after.day,initialStacks:before.stacks.length};
 }},
 'sky-traffic':{start:'#primary',help:'#help',close:'#primary',async play({page,input,snapshot}){
  await tap(input,'#pause','pause traffic while planning route');const paused=await page.evaluate(()=>SkyTrafficGame.snapshot());assert.equal(paused.paused,true);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>SkyTrafficGame.snapshot().time),paused.time);
  await tap(input,'#flights button','select first arriving aircraft');const id=await page.locator('#flights [aria-pressed="true"]').getAttribute('data-id');await tap(input,'#runway-a','assign runway A landing route');const routed=await page.evaluate(()=>SkyTrafficGame.snapshot()),plane=routed.planes.find(p=>p.id===id);assert.equal(plane.runway,'A');assert.ok(plane.route.some(p=>p.role==='land'));
  await snapshot('traffic-route-planned');await tap(input,'#speed','change selected aircraft speed');const faster=await page.evaluate(()=>SkyTrafficGame.snapshot());assert.equal(faster.planes.find(p=>p.id===id).speedMode,(plane.speedMode+1)%3);
  await tap(input,'#hold','send selected aircraft to holding pattern');assert.equal(await page.evaluate(id=>SkyTrafficGame.snapshot().planes.find(p=>p.id===id).holding,id),true);await tap(input,'#pause','resume traffic');assert.ok(await page.evaluate(t=>SkyTrafficGame.snapshot().time>t,paused.time));
  return{verified:true,actions:['pause','select-aircraft','assign-runway','change-speed','hold','resume'],aircraft:id,routePoints:plane.route.length,pausedTime:paused.time};
 }},
 'card-shop-notebook':{start:'[data-action="begin"]',help:'[data-action="help"]',close:'[data-action="dismiss"]',async play({page,input,snapshot}){
  await tap(input,'[data-action="select"][data-set="0"]','select first card set');const before=await page.evaluate(()=>CardShopApp.getState());await tap(input,'#panel [data-action="buy"]','buy six packs for inventory');const bought=await page.evaluate(()=>CardShopApp.getState());assert.equal(bought.cash,before.cash-36);assert.equal(bought.stock[0],before.stock[0]+6);
  await tap(input,'#panel [data-action="open"]','open a collectible pack');assert.equal(await page.locator('.pack-cards svg').count(),3);await snapshot('card-shop-open-pack');await tap(input,'#modal-footer [data-action="dismiss"]','close opened pack');
  await tap(input,'[data-action="start"]','start customer service');const serving=await page.evaluate(()=>CardShopApp.getState());assert.equal(serving.phase,'trade');assert.equal(serving.upgrades.table,0);assert.equal(serving.queue.length,4);await tap(input,'[data-action="serve"]','serve first customer');const after=await page.evaluate(()=>CardShopApp.getState());assert.equal(after.guest,1);
  return{verified:true,actions:['select-set','buy-stock','open-pack','start-wave','serve-customer'],cash:[before.cash,bought.cash,after.cash],packsOpened:after.ledger.opened[0],servedGuests:after.guest};
 }},
 'paper-beast-lineage':{start:'#modal-action',help:'#help',close:'#modal-action',async play({page,input,snapshot}){
  const before=await page.evaluate(()=>PaperBeastGame.snapshot());await tap(input,'.cell[data-x="0"][data-y="4"]','move selected creature one cell');const moved=await page.evaluate(()=>PaperBeastGame.snapshot());assert.equal(moved.battle.units[0].y,4);assert.equal(moved.battle.units[0].ap,before.battle.units[0].ap-1);
  await snapshot('beast-moved');await tap(input,'#primary','end creature team turn');const after=await page.evaluate(()=>PaperBeastGame.snapshot());assert.equal(after.battle.round,before.battle.round+1);
  return{verified:true,actions:['move-creature','end-turn'],y:[before.battle.units[0].y,moved.battle.units[0].y],round:[before.battle.round,after.battle.round]};
 }},
 'paper-blast-path':{start:'#primaryButton',help:'#helpButton',close:'#primaryButton',async play({page,input,snapshot}){
  const before=await page.evaluate(()=>PaperBlastGame.snapshot());const gesture=await hold(page,'#right',250);const moved=await page.evaluate(()=>PaperBlastGame.snapshot());assert.ok(moved.player.x>before.player.x+1);
  await page.waitForFunction(()=>PaperBlastGame.snapshot().player.grounded);await tap(input,'#placeButton','place a paper puff charge');assert.ok(await page.evaluate(()=>PaperBlastGame.snapshot().bomb));await tap(input,'#blastButton','detonate charge and launch player');const blasted=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(blasted.bomb,null);assert.equal(JSON.parse(blasted.save).blasts,JSON.parse(before.save).blasts+1);assert.ok(blasted.player.y<moved.player.y);
  await snapshot('paper-puff-launched');await tap(input,'#resetButton','return to current checkpoint');const after=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(after.room,before.room);assert.ok(Math.abs(after.player.x-after.checkpoint.x)<2);
  return{verified:true,actions:['move','place-charge','detonate','reset-checkpoint'],gesture,x:[before.player.x,moved.player.x],launchY:blasted.player.y,blasts:JSON.parse(blasted.save).blasts,checkpoint:after.checkpoint};
 }},
 'seat-harmony':{start:'#modal-actions .primary',help:'#help',close:'#modal-close',async play({page,input,snapshot}){
  const before=await page.evaluate(()=>SeatHarmonyApp.snapshot());await tap(input,'[data-person="0"]','select waiting guest');await tap(input,'[data-seat="1"]','seat selected guest');
  const seated=await page.evaluate(()=>SeatHarmonyApp.snapshot());assert.equal(seated.state.placements[0],1);assert.equal(seated.state.moves,before.state.moves+1);
  await snapshot('guest-seated');await tap(input,'#undo','undo seating move');const after=await page.evaluate(()=>SeatHarmonyApp.snapshot());assert.deepEqual(after.state.placements,before.state.placements);
  return{verified:true,actions:['select-guest','place-in-seat','undo'],placement:seated.state.placements,restored:after.state.placements};
 }}
};
