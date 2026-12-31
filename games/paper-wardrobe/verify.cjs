const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const c={window:{BooplandI18n:{register:(_,messages)=>c.messages=messages}}};vm.createContext(c);
for(const file of ['engine.js','scene-art.js','wardrobe-art.js','wear-art.js','model.js','art.js','translations.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),c);
require('../../scripts/wardrobe-packs.cjs').read(__dirname,c,c.window.WardrobeFiles);
require('../../scripts/wardrobe-packs.cjs').read(__dirname,c,c.window.WardrobeCardFiles);
const E=c.window.PaperWardrobe,A=c.window.WardrobeArt,state=E.freshState();
assert.equal(E.items.length,139);assert.equal(E.unlocked(state).length,127);assert.equal(E.tasks.length,12);
assert.equal(new Set(E.items.map(x=>x.id)).size,E.items.length);
for(const item of E.items){assert.ok(E.categories.includes(item.category));assert.ok(E.slots.includes(item.slot));assert.ok(A.thumbnail(item).startsWith('<svg'));}
const clothes=E.items.filter(item=>item.category!=='scene');
const expected=clothes.map(x=>x.id).sort();
const {WardrobeSprites:cards,WardrobeWear:wear,WardrobeSceneArt:scenes}=c.window;
assert.equal(expected.length,129);
assert.deepEqual(Object.keys(cards).sort(),Array.from(expected));
assert.deepEqual(Object.keys(wear).sort(),Array.from(expected));
assert.equal(new Set(Object.values(scenes)).size,6);
for(const {id} of clothes){
  assert.match(wear[id][2],/^data:image\/webp;base64,/);
  assert.notEqual(cards[id][2],wear[id][2],id+' needs distinct art');
  assert.ok(A.thumbnail(E.byId[id]).includes(cards[id][2]),id+' card');
}
assert.equal(E.equip(state.outfit,'starDress',state),null,'Locked rewards cannot be worn');
let outfit=E.equip(state.outfit,'teaDress',state);assert.equal(outfit.top,null);assert.equal(outfit.bottom,null);
outfit=E.equip(outfit,'teaDress',state);assert.equal(outfit.dress,null);assert.ok(outfit.top&&outfit.bottom);
outfit=E.equip(state.outfit,'teaDress',state);outfit=E.equip(outfit,'blueStripe',state);assert.equal(outfit.dress,null);assert.equal(outfit.top,'blueStripe');assert.ok(outfit.bottom);
outfit=E.equip(state.outfit,'beret',state);outfit=E.equip(outfit,'pearlCollar',state);assert.equal(outfit.hat,'beret');assert.equal(outfit.neck,'pearlCollar');assert.equal(outfit.bag,'bookBag');
const styled=E.freshState();
for(const id of ['straightLob','navyCrop','runShorts','jadeBangle','sportWatch','moonChain','roundSpecs']){
  styled.outfit=E.equip(styled.outfit,id,styled);
}
for(const [slot,id] of Object.entries({top:'navyCrop',bottom:'runShorts',watch:'sportWatch',neck:'moonChain',bracelet:'jadeBangle',glasses:'roundSpecs'}))assert.equal(styled.outfit[slot],id);
E.saveLook(styled);
styled.outfit={...styled.outfit,hairColor:5,lipColor:3};
E.saveLook(styled);
assert.equal(styled.album.length,2);
assert.deepEqual({...E.sanitize(JSON.parse(JSON.stringify(styled))).album[0].outfit},styled.outfit);
assert.equal(E.cleanOutfit({hairColor:6,lipColor:-1},styled).hairColor,0);
assert.equal(E.cleanOutfit({hairColor:2.1,lipColor:'3'},styled).lipColor,0);
for(const item of E.items){
  const look=styled.outfit[item.slot]===item.id?styled.outfit:E.equip(styled.outfit,item.id,{unlocked:[item.id]});
  const svg=A.render(look,{stage:true});
  if(item.category!=='scene'){
    assert.ok(svg.includes(wear[item.id][2]),item.id+' worn');
    assert.ok(!svg.includes(cards[item.id][2]),item.id+' card leaked into preview');
  }
  assert.ok(!/NaN|undefined/.test(svg.replace(/data:image[^"]+/g,'')),item.id);
  if(!['background','sticker'].includes(item.slot))assert.ok(svg.includes('data-worn="'+item.id+'"'),item.id);
}
const looks={
  rain:{},picnic:{prop:null,socks:null},concert:{dress:'nightDress',top:null,bottom:null,coat:'woolCoat',socks:'darkTights',shoes:'ankleBoots',prop:null},
  gallery:{top:'linenShirt',bottom:'denimCulottes',shoes:'canvasShoes',hat:'beret',prop:null},
  seaside:{dress:'linenDress',top:null,bottom:null,coat:null,socks:null,shoes:'sandals',prop:null},
  stars:{coat:'woolCoat',socks:'darkTights',prop:null},
  cyclist:{top:'sageCardigan',bottom:'cocoaTrousers',shoes:'maryJanes',prop:null},
  curator:{top:'blueStripe',bottom:'denimCulottes',shoes:'canvasShoes',prop:null},
  florist:{dress:'teaDress',top:null,bottom:null,shoes:'maryJanes',hat:'roseBow',prop:null},
  reader:{top:'oatKnit',bottom:'checkSkirt',shoes:'maryJanes',prop:null},
  collector:{top:'cocoaVest',bottom:'cocoaTrousers',shoes:'maryJanes',prop:null},
  violinist:{top:'lilacKnit',bottom:'inkSkirt',shoes:'balletShoes',neck:'pearlCollar',prop:null}
};
for(const task of E.tasks){
  const s=E.freshState();s.outfit={...s.outfit,...looks[task.id]};
  for(const id of Object.values(s.outfit).filter(x=>typeof x==='string'))assert.ok(E.unlocked(s).some(x=>x.id===id),'All tasks solvable with initial wardrobe: '+id);
  const result=E.complete(s,task);assert.equal(result.score,100,task.id+' has a complete starter solution');assert.equal(result.newReward,task.reward);assert.equal(s.unlocked.length,1);
  assert.equal(E.complete(s,task).newReward,null);assert.equal(s.unlocked.length,1);assert.equal(s.scores[task.id],100);
  s.outfit={...E.defaultOutfit,top:'sailorShirt',bottom:'creamShorts',socks:null,coat:null,shoes:'sandals',prop:null,bag:null,neck:null};
  E.complete(s,task);assert.equal(s.scores[task.id],100,'Best score never decreases');
}
const rain=E.tasks[0],bad={...E.defaultOutfit,top:'blueStripe',bottom:'creamShorts',socks:null,shoes:'balletShoes',prop:null,bag:null};
assert.ok(!E.evaluate(bad,rain).pass);assert.equal(E.evaluate(bad,rain).rows[0].message,'rainNeed');
const goodCycle={...E.defaultOutfit,...looks.cyclist},cycle=E.tasks.find(t=>t.id==='cyclist');
assert.equal(E.evaluate({...goodCycle,prop:'clearUmbrella'},cycle).rows[2].points,0);
assert.equal(E.evaluate({...goodCycle,prop:'clearUmbrella'},cycle).pass,false,'Color and style cannot excuse occupied hands on a bicycle');
assert.equal(E.evaluate({...goodCycle,bottom:'sagePleats'},cycle).pass,false,'Cycling requires practical bottoms');
assert.equal(E.evaluate(E.equip(goodCycle,'surfSuit',state),cycle).rows[2].points,0);
assert.equal(E.evaluate({...goodCycle,top:'daisyTank',bottom:'creamShorts',hat:'beret',neck:'softScarf'},cycle).pass,false,'Accessories alone cannot satisfy the style');
assert.equal(E.evaluate({...goodCycle,top:'cocoaVest',hat:'leafClip'},cycle).pass,false,'Accent color alone cannot complete a commission');
assert.equal(E.tasks.filter(t=>E.evaluate(E.defaultOutfit,t).pass).length,3);
assert.equal(E.suggest(state,cycle,2),'clearUmbrella');
assert.equal(E.suggest(state,rain,0),null);
for(const task of E.tasks){
  const result=E.evaluate(state.outfit,task);
  result.rows.forEach((row,index)=>{
    const id=E.suggest(state,task,index);
    if(!id||task.activity==='cycle'&&index===2)return;
    const next=E.evaluate(E.equip(state.outfit,id,state),task);
    assert.ok(next.rows[index].points>row.points&&next.rows.every((r,i)=>r.points>=result.rows[i].points));
  });
}
// At least three distinct starter bottoms can earn 100 in every scene, even
// if two of them have already been used in a different order.
const plans=new Set(),starterIds=new Set(E.unlocked(state).map(item=>item.id));
for(let day=20000;day<20152;day++){
  const {top,ids}=E.seriesPlan(day);
  plans.add([top,...ids].join('/'));
  const s=E.freshState();s.series.day=day;s.mode='series';
  for(const id of ids){
    const task=E.tasks.find(t=>t.id===id);
    const [bottoms,pieces]=({
      rain:[['roseSkirt','roseMini','checkSkirt'],{}],
      gallery:[['denimCulottes','graphiteYoga','slimJeans'],{shoes:'canvasShoes'}],
      picnic:[['sagePleats','denimShorts','creamShorts'],{shoes:'sandals',neck:'softScarf'}],
      seaside:[['sagePleats','denimShorts','creamShorts'],{shoes:'sandals'}],
      stars:[['cocoaTrousers','cargoJeans','trackPants'],{coat:'woolCoat',socks:'darkTights'}],
      concert:[['cocoaTrousers','cargoJeans','trackPants'],{coat:'woolCoat',socks:'darkTights'}]
    })[id];
    for(const bottom of bottoms){
      s.outfit={...E.defaultOutfit,top,bottom,...pieces};
      assert.ok(Object.values(s.outfit).every(piece=>typeof piece!=='string'||starterIds.has(piece)));
      const result=E.completeSeries(s,task);
      assert.ok(result.pass&&result.score===100,day+' '+id+' '+bottom);
    }
    const wrong=E.seriesResult(s.series,{...s.outfit,top:'oatKnit'},task);
    assert.ok(!wrong.pass&&wrong.issue==='seriesTop');
  }
  assert.equal(Object.keys(s.series.looks).length,3);
  assert.equal(E.completeSeries(s,E.tasks.find(t=>t.id===ids[0])).issue,'seriesUsed');
  assert.equal(Object.keys(s.scores).length+s.unlocked.length+s.album.length,0);
}
assert.equal(plans.size,152);
const daily=E.freshState();
daily.mode='series';daily.task='rain';
daily.series.day=20000;
daily.outfit={...daily.outfit,top:E.seriesPlan(daily.series.day).top,bottom:'roseSkirt'};
assert.equal(E.completeSeries(daily,rain).score,100);
const bestLook={...daily.outfit};
daily.outfit.shoes='canvasShoes';
assert.equal(E.completeSeries(daily,rain).pass,false);
assert.deepEqual({...daily.series.looks.rain},bestLook);
daily.outfit={...bestLook,hair:'inkBraid'};
E.completeSeries(daily,rain);
assert.equal(daily.series.looks.rain.hair,'inkBraid');
const expired=E.freshState();
expired.mode='series';expired.series.day--;
expired.series.looks.rain=expired.outfit;
assert.equal(E.sanitize(expired).mode,'free');
assert.equal(Object.keys(E.sanitize(expired).series.looks).length,0);
console.log('PASS: 152 daily sets × 3 scenes × 3 distinct starter bottoms, style and color checks, tips, daily reset.');
{
  const model=E.freshState();
  const legacy={...model.outfit};
  delete legacy.eyeColor;delete legacy.expression;delete legacy.earring;
  assert.deepEqual(E.cleanOutfit(legacy,model),model.outfit);
  for(const [key,max] of Object.entries(E.beautyLimits)){
    for(const invalid of [-1,.3,null,'1',max+1])assert.equal(E.cleanOutfit({[key]:invalid},model)[key],0);
  }
  for(const hair of clothes.filter(item=>item.slot==='hair')){
    for(let expression=0;expression<4;expression++){
      const look={...model.outfit,hair:hair.id,skin:expression%3,expression,earring:expression,eyeColor:4,hairColor:5};
      const markup=A.render(look,{portrait:true}).replace(/data:image[^"]+/g,'');
      assert.doesNotMatch(markup,/undefined|NaN/);
      assert.equal(E.evaluate(look,rain).score,E.evaluate(model.outfit,rain).score);
    }
  }
  model.outfit={...legacy,eyeColor:4,expression:3,earring:2};
  E.saveLook(model);
  assert.deepEqual({...E.sanitize(JSON.parse(JSON.stringify(model))).album[0].outfit},model.outfit);
  model.outfit.expression=2;
  assert.equal(E.saveLook(model),'saved');
  const light=[
    [['pinafore','rainBoots','sandCoat'],['pinafore','ankleBoots','sandCoat'],['pinafore','ankleBoots','woolCoat']],
    [['pinafore','maryJanes','creamSocks'],['pinafore','canvasShoes'],['pinafore','canvasShoes','creamSocks','woolCoat']],
    [['oatKnit','roseSkirt','maryJanes','woolCoat'],['oatKnit','roseSkirt','maryJanes'],['violetGown','maryJanes','woolCoat']],
    [['sageCardigan','cocoaTrousers','canvasShoes'],['sageCardigan','denimCulottes','canvasShoes'],['sageCardigan','cocoaTrousers','rainBoots']]
  ];
  const book=E.tripBook(model);
  assert.equal(new Set(E.routes.flat()).size,12);
  for(const [i,route] of E.routes.entries()){
    const ids=Array.from(new Set(light[i].flat().concat(book.pages[i].ids))).slice(0,8);
    const page=E.suitcase(model,{ids,started:true},i);
    assert(page.started);
    assert.equal(E.tryPacked(ids,page.looks[0],'starDress',route[0]),null);
    page.looks=light[i].map((set,j)=>E.tripLook(ids,set,route[j],model.outfit));
    const rating=E.tripScore(page.looks,route);
    assert(rating.light,JSON.stringify({i,rating}));
    E.recordTrip(page,route);
    book.pages[i]=page;
    page.looks[0]={...page.looks[1],background:route[0].background};
    E.recordTrip(page,route);
    assert(E.tripScore(page.record.looks,route).light);
    assert.equal(E.tripScore(page.looks,route).light,false);
  }
  const restored=E.tripBook(E.freshState(),JSON.parse(JSON.stringify(book)));
  assert.deepEqual(JSON.parse(JSON.stringify(restored)),JSON.parse(JSON.stringify(book)));
  const old=E.tripBook(model,{...book.pages[0],record:undefined});
  assert.equal(old.pages[0].best,300);
  assert.equal(old.pages[1].best,0);
  const broken=E.tripBook(model,{active:15,pages:[{ids:['starDress','starDress','missing'],started:true,best:500}]});
  assert.equal(broken.active,0);
  assert.equal(broken.pages[0].started,false);
  assert.equal(broken.pages[0].best,0);
  console.log('PASS: 16 hairstyles × 4 expressions, 4 light packing medals, legacy and independent trip records.');
}
assert.equal(E.evaluate({...goodCycle,hair:'shortAsh',skin:2,background:'night',sticker:'littleCat'},cycle).score,E.evaluate(goodCycle,cycle).score,'Cosmetic choices do not affect score');
// Many legitimate combinations pass; the system is not a single-answer puzzle.
let passes=0;
for(const top of E.items.filter(x=>x.slot==='top'&&!E.tasks.some(t=>t.reward===x.id)))for(const bottom of E.items.filter(x=>x.slot==='bottom'&&!E.tasks.some(t=>t.reward===x.id)))for(const shoes of E.items.filter(x=>x.slot==='shoes'&&!E.tasks.some(t=>t.reward===x.id))){
  const look={...E.defaultOutfit,top:top.id,bottom:bottom.id,shoes:shoes.id};
  for(const task of E.tasks){const r=E.evaluate(look,task);assert.ok(r.score>=0&&r.score<=100);assert.equal(r.pass,r.score>=75);}
  if(E.evaluate(look,rain).pass)passes++;
}
assert.ok(passes>30);
const saved=E.freshState();saved.unlocked=['starDress'];saved.scores={concert:100};saved.outfit=E.equip(saved.outfit,'starDress',saved);saved.album=[{id:'one',date:new Date().toISOString(),outfit:saved.outfit,task:'concert'}];
const restored=E.sanitize(JSON.parse(JSON.stringify(saved)));assert.equal(restored.outfit.dress,'starDress');assert.equal(restored.album[0].outfit.dress,'starDress');assert.equal(restored.scores.concert,100);
const corrupted=E.sanitize({version:1,outfit:{hair:'missing',dress:'starDress',skin:99},unlocked:['bad'],scores:{rain:Infinity},album:[null,{date:'bad'}],mode:'oops'});
assert.equal(corrupted.outfit.hair,'honeyBob');assert.equal(corrupted.outfit.dress,null);assert.equal(corrupted.album.length,0);assert.equal(corrupted.mode,'free');
const keys=Object.keys(c.messages.en).sort();
for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
  assert.deepEqual(Object.keys(c.messages[lang]).sort(),keys);
  for(const key of keys){assert.equal(typeof c.messages[lang][key],'string',lang+':'+key);assert.ok(c.messages[lang][key].trim());assert.deepEqual([...c.messages[lang][key].matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort(),[...c.messages.en[key].matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort());}
  for(const item of E.items)assert.ok(c.messages[lang]['item_'+item.id]);
  for(const task of E.tasks)assert.ok(c.messages[lang]['task_'+task.id]&&c.messages[lang]['task_'+task.id+'Desc']);
}
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const m of html.matchAll(/(?:src|href)="([^"#]+)"/g))assert.ok(fs.existsSync(path.resolve(__dirname,m[1].split(/[?#]/, 1)[0])),m[1]);
for(const m of html.matchAll(/data-i18n(?:-label)?="wardrobe\.([^"#]+)"/g))assert.ok(keys.includes(m[1]),m[1]);
assert.equal((html.match(/src="\.\.\/\.\.\/analytics.js"/g)||[]).length,1);
assert.ok(!/type="module"|https?:\/\//.test(html));
for(const task of E.tasks){const report=E.evaluate(E.defaultOutfit,task);for(const row of report.rows)assert.ok(c.messages.en[row.message]);}
vm.runInContext(fs.readFileSync(path.join(__dirname,'../../gamelist.js'),'utf8'),c);
const records=c.window.GAME_LIST.filter(x=>x.path==='./games/paper-wardrobe/index.html');assert.equal(records.length,1);assert.equal(records[0].category,'休闲');
assert.ok(fs.existsSync(path.resolve(__dirname,'../..',records[0].cover)),'Lobby cover is present');
for(const lang of ['en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'])assert.ok(records[0].locales[lang].title&&records[0].locales[lang].description);

{
  const book = E.freshState();
  const tops = E.unlocked(book).filter(item => item.slot === 'top');
  const bottoms = E.unlocked(book).filter(item => item.slot === 'bottom');
  const outfits = tops.flatMap(top => bottoms.map(bottom => ({...book.outfit, top:top.id, bottom:bottom.id})));
  assert.ok(outfits.length > 24);
  for (const next of outfits.slice(0,24)) {
    book.outfit = next;
    assert.equal(E.saveLook(book), 'saved');
    assert.equal(E.saveLook(book), 'duplicateLook');
  }
  book.outfit = outfits[24];
  const old = E.sanitize(JSON.parse(JSON.stringify(book)));
  assert.equal(E.saveLook(book), 'albumFull');
  assert.equal(E.saveLook(book, 5), 'saved');
  assert.equal(book.album.length, 24);
  assert.equal(book.album[0].id, old.album[5].id);
  assert.equal(JSON.stringify(book.album.slice(1)), JSON.stringify(old.album.filter((_,i) => i !== 5)));
  assert.equal(JSON.stringify(E.sanitize(JSON.parse(JSON.stringify(book))).album), JSON.stringify(book.album));
  assert.deepEqual(book.scores, old.scores);
  assert.deepEqual(book.unlocked, old.unlocked);
}
console.log(`PASS: ${E.items.length} items (${E.unlocked(state).length} starters), all 12 tasks score 100 with starter pieces, ${passes} rainy-day solutions, mutually exclusive garments, rewards, score bounds, save sanitation, ${keys.length} translated keys × 14 languages, relative resources, analytics and lobby registration.`);
