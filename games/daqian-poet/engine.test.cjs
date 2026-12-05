'use strict';
const assert=require('node:assert/strict'),E=require('./engine.js'),L=require('./cast-locales.js'),C=require('./characters.js');
let cases=0;function test(name,run){run();cases++;console.log('PASS '+name);}
test('all 36 poems and textual variants are recognized, including optional titles and authors',()=>{
 assert.equal(E.poems.length,36);
 for(const p of E.poems)for(const text of [p.body,...p.variants])for(const prefix of ['',p.title,p.author,p.title+p.author])assert.equal(E.identify(prefix+text).poemId,p.id,p.title);
});
test('traditional Chinese, whitespace, punctuation, and real typo handling',()=>{
 assert.equal(E.identify('床前明月光，疑是地上霜。舉頭望明月，低頭思故鄉。').poemId,'jingyesi');
 assert.equal(E.identify(E.byPoem.jingyesi.body.replace('床','窗')).status,'near');
 assert.equal(E.identify('床前明月光疑是地上霜').status,'fragment');
 assert.equal(E.identify('   …123').status,'empty');
 assert.equal(E.identify('字'.repeat(1801)).status,'long');
});
test('famous but off-topic poems cannot trigger acclaim; reuse scores less',()=>{
 assert.equal(E.evaluate(E.byPoem.chunxiao.body,'banquet').grade,'offTopic');
 assert.equal(E.evaluate(E.byPoem.shuidiao.body,'banquet').score,98);
 assert.equal(E.evaluate(E.byPoem.shuidiao.body,'banquet',['shuidiao']).score,92);
 assert.equal(E.evaluate(E.byPoem.minnong.body,'imperial').score,98);
 assert.equal(E.evaluate('我在银河等故人','tea').score,null);
});
test('every story target exists and all eight languages cover every visible story key',()=>{
 const keys=Object.keys(L['zh-CN']);for(const lang of Object.keys(L)){assert.deepEqual(Object.keys(L[lang]).sort(),[...keys].sort());for(const value of Object.values(L[lang]))assert.ok(typeof value==='string'&&value.trim());}
 for(const n of E.story.nodes){for(const k of [n.next,n.fallback,...(n.cases||[]).map(c=>c.next),...(n.options||[]).map(o=>o.next)].filter(Boolean))assert.ok(E.story.byId[k],k);for(const key of [n.text,...(n.options||[]).map(o=>o.text)].filter(Boolean))for(const lang of Object.keys(L))assert.ok(L[lang][key],lang+key);}
});
function route(which,poemFor){const game=new E.Engine();let turns=0;while(game.node.kind!=='ending'&&turns++<150){const n=game.node;if(game.state.phase==='result'){game.next();continue;}if(n.kind==='talk')game.next();else if(n.kind==='choice')game.choose(n.id==='route'?which:0);else if(n.kind==='poem'){game.present(poemFor?poemFor(n.round):E.byPoem[E.rounds[n.round].sample].body,true);}else throw Error(n.kind);}assert.equal(game.node.kind,'ending');return game;}
test('both companion routes reach the empress examination and distinct endings',()=>{
 for(let r=0;r<2;r++){const game=route(r);assert.equal(game.state.route,r?'wan':'qinglan');assert.equal(game.state.results.imperial.score,98);assert.equal(game.ending().imperial,true);assert.ok(game.state.history.includes('silence'));assert.ok(game.state.history.includes('imperial-good'));assert.deepEqual(new E.Engine(game.snapshot()).snapshot(),game.snapshot());}
});
test('unrecognized originals and off-topic poems still complete both routes without a fake quality score',()=>{for(let r=0;r<2;r++){const game=route(r,()=> '云穿古巷人未归山外炊烟起');assert.equal(game.ending().title,'endingQuiet');assert.equal(game.state.results.imperial.score,null);assert.ok(game.state.history.includes('imperial-soft'));}});
test('submission checkpoint cannot award twice and survives reload',()=>{
 const g=new E.Engine();g.move('tea');assert.equal(g.present('陌生的诗文').status,'unknown');assert.equal(g.state.phase,'node');g.present(E.byPoem.jingyesi.body);const s=g.snapshot();assert.equal(g.present(E.byPoem.jingyesi.body).status,'inactive');assert.deepEqual(g.state,s);const h=new E.Engine(s);h.next();assert.equal(h.node.id,'tea-good');assert.deepEqual(h.state.stats,s.stats);
});
test('corrupt saves are rejected; text drafts round-trip safely',()=>{
 for(const value of [null,{}, {...E.fresh(),node:'missing'},{...E.fresh(),stats:{rep:NaN}}, {...E.fresh(),phase:'result'}])assert.throws(()=>E.restore(value));const g=new E.Engine();g.move('tea');g.draft('<img src=x onerror=alert(1)> 尚未完成');assert.equal(new E.Engine(g.snapshot()).state.draft,g.state.draft);
});
test('cast portraits follow speakers; hidden identities share the correct sprite',()=>{
 for(const n of E.story.nodes){const p=C.speaker(n.who);if(p)assert.equal(C.onStage(n).active.id,p.id);}
 assert.equal(C.onStage(E.story.byId.cui).active.id,'cui');assert.equal(C.onStage(E.story.byId.cui).listener.id,'lu');assert.equal(C.speaker('guest').id,'empress');
 for(const p of C.list)for(const lang of Object.keys(L)){for(const key of ['who.'+p.id,'role.'+p.id,p.group==='companions'?p.id+'Bio':'bio.'+p.id])assert.ok(L[lang][key],lang+' '+key);}
});
test('Cui remembers the earlier response, and fresh, repeat and off-theme reactions stay separate',()=>{
 for(const [stance,id] of [['calm','cui-concede'],['polite','cui-respect'],['bold','cui-pride']]){const g=new E.Engine();g.state.stance=stance;g.move('cui-reaction');assert.equal(g.node.id,id);}
 const g=new E.Engine();g.state.used=['shuidiao'];g.move('banquet');g.present(E.byPoem.shuidiao.body);g.next();assert.equal(g.node.id,'encore');g.next();assert.equal(g.node.id,'xu-encore');g.next();assert.equal(g.node.id,'origins');
 const low=new E.Engine();low.move('banquet');low.present(E.byPoem.chunxiao.body);low.next();assert.equal(low.node.id,'missed');low.next();assert.equal(low.node.id,'cui-missed');low.next();assert.equal(low.node.id,'origins');
});
test('the cast journal unlocks encounters without leaking future characters or changing old saves',()=>{
 const fresh=E.fresh();assert.equal(C.met(fresh,E.story).length,0);const g=new E.Engine();g.move('afu-welcome');assert.deepEqual(C.met(g.state,E.story).map(p=>p.id),['afu']);
 const legacy={...E.fresh(),node:'shen-question',route:'qinglan',history:['awakening','lu-arrives','cui','shen-question']};const restored=new E.Engine(legacy);assert.deepEqual(C.met(restored.state,E.story).map(p=>p.id),['lu','shen','cui']);assert.equal(restored.state.node,'shen-question');
 for(const routeId of [0,1]){const game=route(routeId);const met=C.met(game.state,E.story).map(p=>p.id);assert.equal(met.length,10);assert.ok(game.state.history.includes(routeId?'gui-supper':'yinxing-books'));assert.ok(game.state.history.includes('gui-heard'));assert.ok(game.state.history.includes('empress-heard'));}
});
console.log(`${cases} checks passed.`);
