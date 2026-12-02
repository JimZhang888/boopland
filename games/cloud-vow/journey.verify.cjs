const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const E=require('./engine.js');
const J=require('./journey.js');

function roundtrip(s){assert.ok(J.restore(JSON.stringify(s),E),'state must survive save/load');}
function walk(s,n){assert.ok(J.travel(s,n),`travel ${s.journey.chapter}:${s.journey.node} → ${n}`);roundtrip(s);}
function grow(s){while(J.cultivate(s));while(s.journey.points){const t=s.journey.talents;const id=t.blade<3?'blade':t.ward<3?'ward':t.flow<2?'flow':t.blade<5?'blade':t.ward<5?'ward':t.flow<5?'flow':null;if(!id)break;J.talent(s,id);}}
function solve(s){
 const c=s.journey.chapter;
 const solutions={2:[0,2,4,7],3:['up','right','down','right','up','left','down'],4:[0,1,1,2,2,0,1,2,0,1,1,2,2,0],5:[1,1,1,0,0,0]};
 for(const step of solutions[c])assert.ok(J.puzzle(s,step),`puzzle ${c}: ${step}`);
 assert.ok(J.current(s).cleared.includes(5));roundtrip(s);
}
function prepare(s){
 grow(s);const kinds=J.types[s.journey.node]==='boss'?[J.chapters[s.journey.chapter].boss,'healer']:s.journey.node===9?['duelist','healer']:['raider','fox'];
 const skills=s.journey.unlocked>=4?['sever','ember']:kinds.includes('healer')?['cloud','ember']:['cloud','frost'];
 skills.forEach((id,i)=>J.loadSkill(s,id,i));J.tactic(s,'break');
}
function fight(s,trial=false){
 if(!trial){prepare(s);assert.ok(J.startBattle(s));}
 let rounds=0;
 while(!s.battle.result&&rounds++<120){
   const b=s.battle,alive=b.enemies.map((e,i)=>({e,i})).filter(x=>x.e.hp>0);
   const chosen=alive.find(x=>x.e.kind==='healer')||alive.sort((a,b)=>a.e.hp-b.e.hp)[0];J.target(s,chosen.i);
   J.tactic(s,s.hp<s.maxHp*.6?'heal':alive.some(x=>x.e.shield)?'break':'strike');
   let action='attack';
   if(s.hp<s.maxHp*.42&&s.potions)action='potion';
   else if(b.focus>=5)action='duet';
   else if(alive.some(x=>J.intent(x.e,b)==='heavy')&&s.mp<15)action='guard';
   else{
     const options=s.journey.loadout.filter(id=>J.actionAllowed(s,id)&&id!=='mend');
     options.sort((a,b)=>{
       const score=id=>J.skills[id].power+(J.skills[id].element===chosen.e.weak&&chosen.e.shield?3:0)+(id==='sever'&&chosen.e.shield?2:0)+(id==='ember'&&!chosen.e.burn?1:0)+(J.skills[id].all?(alive.length-1)*.9:0);
       return score(b)-score(a);
     });
     if(options.length)action=options[0];
   }
   assert.ok(J.act(s,action).ok);roundtrip(s);
 }
 assert.equal(s.battle.result,'won',`chapter ${s.journey.chapter} node ${s.journey.node}, round ${rounds}, HP ${s.hp}`);
 J.leaveBattle(s);roundtrip(s);return rounds;
}
function recover(s){const c=s.journey.chapter,n=s.journey.node;assert.ok(J.fastTravel(s,c,0));J.rest(s);for(const id of ['hunt','medicine','relic'])J.claim(s,id);grow(s);assert.ok(J.fastTravel(s,c,n));}
function chapter(s,choice='mercy'){
 const result={chapter:s.journey.chapter,turns:0,battles:0,levelBefore:s.level};
 J.claim(s,'medicine');grow(s);J.forge(s,s.journey.gear.weapon);
 for(const n of [1,2,5,16,5,8,11,9,6,3,1,4,7,10,17,10,12,11,13,14,15]){
   walk(s,n);const m=J.current(s);J.harvest(s);
   if(m.cleared.includes(n))continue;
   const type=J.types[n];
   if(['battle','elite','boss'].includes(type)){result.turns+=fight(s);result.battles++;recover(s);}
   else if(type==='puzzle')solve(s);
   else if(type==='choice')assert.ok(J.resolve(s,choice));
   else if(type!=='exit')assert.ok(J.resolve(s));
   if(['cache','secret'].includes(type)){const gear=J.chapters[s.journey.chapter];if(type==='cache')J.equip(s,gear.robe);else J.equip(s,gear.charm);}
 }
 J.equip(s,J.chapters[s.journey.chapter].weapon);result.levelAfter=s.level;roundtrip(s);return result;
}

test('four expanded chapters are winnable without repeat grinding; all 72 locations and four endings work',()=>{
 const s=J.fresh(E),report=[];
 for(let c=2;c<=5;c++){report.push(chapter(s,c%2?'insight':'mercy'));assert.equal(J.current(s).visited.length,18);assert.equal(J.current(s).kills,7);if(c<5)assert.ok(J.advance(s));}
 for(const [choice,m,i,ending]of[['human',2,2,'together'],['human',0,4,'keeper'],['free',2,2,'dawn'],['free',4,0,'wanderer']]){
   const copy=structuredClone(s);copy.journey.mercy=m;copy.journey.insight=i;assert.ok(J.finish(copy,choice));assert.equal(copy.journey.ending,ending);assert.equal(J.finish(copy,choice),false);roundtrip(copy);
 }
 console.log('Campaign balance:',JSON.stringify(report));
});
test('old saves migrate and new saves reject invalid combat/equipment/puzzle data',()=>{
 const old=E.create();assert.ok(J.restore(old,E));assert.equal(J.enter(old),false);
 const s=J.fresh(E);roundtrip(s);const saved=J.restore(s,E);saved.journey.gold++;assert.notEqual(saved.journey.gold,s.journey.gold);
 for(const corrupt of [x=>x.journey.gear.weapon='missing',x=>x.journey.loadout=['cloud','cloud'],x=>x.journey.maps[4].puzzle.jars=[8,8,8],x=>x.maxHp=1,x=>x.journey.maps[2].claims=['hunt','hunt']]){const copy=structuredClone(s);corrupt(copy);assert.equal(J.restore(copy,E),null);}
 const completed=J.fresh(E);delete completed.journey;completed.level=3;completed.zone='altar';completed.maxHp=200;completed.maxMp=72;completed.hp=200;completed.mp=72;
 assert.ok(E.restore(completed));assert.ok(J.enter(completed));roundtrip(completed);
});
test('short routes can finish without optional loot or trial grinding; revisits do not duplicate chapter gifts',()=>{
 const s=J.fresh(E);
 for(let c=2;c<=5;c++){
   J.claim(s,'medicine');grow(s);
   for(const n of [1,3,6,9,11,8,11,13,14,15]){
     walk(s,n);if(J.current(s).cleared.includes(n))continue;
     if(['battle','elite','boss'].includes(J.types[n])){fight(s);recover(s);}else if(J.types[n]!=='exit')assert.ok(J.resolve(s));
   }
   J.equip(s,J.chapters[c].weapon);
   if(c<5){assert.ok(J.advance(s));const before=[s.potions,s.journey.herbs];assert.ok(J.fastTravel(s,c,15));assert.ok(J.advance(s));assert.deepEqual([s.potions,s.journey.herbs],before);}
 }
 assert.ok(J.finish(s,'free'));assert.equal(s.journey.battles,16);roundtrip(s);
});
test('route gates, crafting, quests, talents and loot enforce costs and single rewards',()=>{
 const s=J.fresh(E);const j=s.journey;assert.equal(J.travel(s,14),false);assert.equal(J.finish(s,'free'),false);
 const oldGold=j.gold;assert.ok(J.forge(s,'moonBlade'));assert.equal(j.gold,oldGold-45);assert.equal(j.upgrades.moonBlade,1);
 assert.ok(J.buy(s,'tonic'));assert.equal(j.tonics,3);assert.ok(J.craft(s,'potion'));assert.equal(j.herbs,2);
 assert.equal(J.claim(s,'medicine'),false);J.buy(s,'herbs');J.buy(s,'herbs');assert.ok(J.claim(s,'medicine'));assert.equal(J.claim(s,'medicine'),false);
 const st=J.stats(s);J.talent(s,'blade');assert.equal(J.stats(s).attack,st.attack+4);assert.ok(J.respec(s));assert.equal(J.stats(s).attack,st.attack);
 assert.equal(J.equip(s,'heavenBlade'),false);assert.equal(J.loadSkill(s,'sever',0),false);assert.ok(J.loadSkill(s,'frost',0));assert.equal(new Set(j.loadout).size,2);roundtrip(s);
});
test('weakness, guard, cooldowns, target selection and companion qi alter battle outcomes',()=>{
 const s=J.fresh(E);walk(s,1);walk(s,2);J.startBattle(s);J.tactic(s,'heal');
 const base=structuredClone(s);assert.equal(J.target(s,20),false);assert.ok(J.target(s,1));assert.equal(J.act(s,'duet').ok,false);
 J.target(s,0);J.act(s,'cloud');assert.equal(s.battle.enemies[0].shield,0);assert.equal(J.actionAllowed(s,'cloud'),false);assert.ok(s.hp>=base.hp-30);J.act(s,'attack');assert.equal(J.actionAllowed(s,'cloud'),true);
 const guarded=structuredClone(base),unprotected=structuredClone(base);for(const x of [guarded,unprotected]){x.battle.round=3;x.hp=100;x.mp=0;J.tactic(x,'strike');}
 J.act(guarded,'guard');J.act(unprotected,'attack');assert.ok(guarded.hp>unprotected.hp);assert.ok(guarded.mp>unprotected.mp);
 const qi=s.battle.qi;for(let i=0;i<10;i++)J.tactic(s,i%2?'heal':'break');assert.equal(s.battle.qi,qi);
});
test('all four puzzles have reachable solutions and cannot award loot twice',()=>{
 for(const c of [2,3,4,5]){const s=J.fresh(E);s.journey.chapter=c;s.journey.unlocked=c;s.zone=J.chapters[c].zone;s.journey.node=5;s.journey.maps[c].visited.push(5);solve(s);const xp=s.xp;assert.equal(J.puzzle(s,0),false);assert.equal(J.resetPuzzle(s),false);assert.equal(s.xp,xp);}
});
test('trial boons stack only within a run; cashout and defeat preserve the correct bank',()=>{
 const s=J.fresh(E);grow(s);assert.ok(J.startTrial(s));fight(s,true);assert.equal(s.journey.trial.offer.length,3);const coins=s.journey.gold,bank=s.journey.trial.bankGold;assert.ok(J.cashOut(s));assert.equal(s.journey.gold,coins+bank);assert.equal(s.journey.trial,null);roundtrip(s);
 J.rest(s);J.startTrial(s);fight(s,true);const tr=s.journey.trial;assert.ok(J.chooseBoon(s,tr.offer[0]));assert.equal(J.chooseBoon(s,'fury'),false);roundtrip(s);J.trialBattle(s);const bank2=tr.bankGold,coins2=s.journey.gold;s.hp=1;J.tactic(s,'strike');while(!s.battle.result)J.act(s,'attack');assert.equal(s.battle.result,'lost');roundtrip(s);J.leaveBattle(s);assert.equal(s.journey.gold,coins2+Math.floor(bank2/2));assert.equal(s.journey.trial,null);assert.equal(s.journey.node,0);assert.ok(s.potions>=2);roundtrip(s);
});
test('expanded UI keys, enemy names, story and item traits exist in all eight languages',()=>{
 const context={window:{},BooplandI18n:{register(){}}};vm.createContext(context);for(const file of ['locales.js','journey-locales.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),context);
 const messages=context.window.CloudVowMessages,english=messages.en;
 const keys=new Set();const src=['journey-ui.js','journey.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');for(const match of src.matchAll(/['"](j[A-Z][A-Za-z]+)['"]/g))if(!['jNode','jEvent','jConfirm','jPuzzle','jChapterEnd','jEnding','jEncounter','jHarvest'].includes(match[1]))keys.add(match[1]);
 for(const c of [2,3,4,5])for(const pre of ['chapter','campStory','bossStory','choiceStory'])keys.add(pre+c);
 for(const [c,chapter]of Object.entries(J.chapters)){keys.add(chapter.story);keys.add(chapter.zone);if(c<5)keys.add('afterStory'+c);keys.add('puzzle_'+chapter.puzzle);keys.add('puzzleDesc_'+chapter.puzzle);keys.add('hint_'+chapter.puzzle);}
 for(const key of [...J.names,...Object.keys(J.foes),...Object.keys(J.items)])keys.add(key);
 for(const item of Object.values(J.items))keys.add('trait_'+item.trait);for(const id of Object.keys(J.skills)){keys.add('skill_'+id);keys.add('skillDesc_'+id);}for(const key of keys)assert.ok(english[key],key);
 for(const [lang,strings]of Object.entries(messages))for(const [key,value]of Object.entries(english)){assert.ok(strings[key],lang+':'+key);const vars=x=>[...x.matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort();assert.deepEqual(vars(strings[key]),vars(value),lang+':'+key);}
});
