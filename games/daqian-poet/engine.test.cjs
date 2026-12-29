'use strict';
const assert=require('node:assert/strict'),E=require('./engine.js'),L=require('./paper-locales.js'),C=require('./characters.js');
let cases=0;function test(name,run){run();cases++;console.log('PASS '+name);}
test('all 73 entries and textual variants are recognized, including optional titles and authors',()=>{
 assert.equal(E.poems.length,73);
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
test('every story target exists and all fourteen languages cover every visible story key',()=>{
 const keys=Object.keys(L['zh-CN']);for(const lang of Object.keys(L)){assert.deepEqual(Object.keys(L[lang]).sort(),[...keys].sort());for(const value of Object.values(L[lang]))assert.ok(typeof value==='string'&&value.trim());}
 for(const n of E.story.nodes){for(const k of [n.next,n.fallback,...(n.cases||[]).map(c=>c.next),...(n.options||[]).map(o=>o.next)].filter(Boolean))assert.ok(E.story.byId[k],k);for(const key of [n.text,...(n.options||[]).map(o=>o.text)].filter(Boolean))for(const lang of Object.keys(L))assert.ok(L[lang][key],lang+key);}
});
test('the small-print choice and thirty-day ending use distinct text in every language',()=>{
 const option=E.story.byId['lu-decision'].options[1],ending=E.story.byId.trial;
 assert.notEqual(option.text,ending.text);
 assert.equal(L['zh-CN'][option.text],'先印一小批，我陪你去卖。');
 assert.match(L['zh-CN'][ending.text],/^只批了三十日/);
 for(const [lang,d] of Object.entries(L))assert.notEqual(d[option.text],d[ending.text],lang);
 const g=new E.Engine();
 g.move('lu-decision');
 const lu=g.state.stats.lu;
 assert.ok(g.choose(1));
 assert.equal(g.state.stats.lu,lu+2);
 const restored=new E.Engine(g.snapshot());
 assert.equal(restored.state.marks.at(-1).pick,1);
 assert.equal(restored.state.node,g.state.node);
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

const S=require('./salon.js');
test('exact slips, all routes, theme labels and exercises are solvable',()=>{
 const ids=Object.keys(S.slips);
 for(const key of ids){
  const c=S.proof(key),a={};
  assert.equal([...c.wrong].filter((v,i)=>v!==c.original[i]).length,1);
  assert.equal(new Set(c.options).size,3);
  assert.ok(S.play(c,a,(c.pos+1)%c.wrong.length)&&a.miss&&!a.done);
  assert.ok(S.play(c,a,c.pos)&&a.found);
  assert.ok(S.play(c,a,c.wrong[c.pos])&&!a.done);
  assert.ok(S.play(c,a,c.original[c.pos])&&a.done);
 }
 for(const l of Object.values(L)){
  for(const p of E.poems)for(const k of p.tags)assert.ok(l['tag.'+k]);
  for(const id in E.story.finales)assert.ok(l['end.'+id]);
  for(const k in E.rounds)assert.ok(l['topic.'+k]);
 }
 let cards=0;
 for(const mode of S.modes)for(let seed=0;seed<200;seed++){
  const d=S.deck(mode,seed),s=S.start(mode,seed);
  assert.equal(new Set(d.map(c=>c.id)).size,6);
  for(const c of d){
   const a=s.answer;
   if(c.mode==='check'){S.play(c,a,c.pos);S.play(c,a,c.original[c.pos]);}
   if(c.mode==='theme'){assert.deepEqual(c.options.filter(id=>E.byPoem[id].tags.includes(c.tag)),[c.id]);S.play(c,a,c.id);}
   if(c.mode==='order'){assert.notEqual(c.options.join(''),'0123');for(let i=0;i<4;i++)S.play(c,a,i);S.play(c,a,'submit');}
   if(c.mode==='couplets'){
    assert.equal(c.options.length,c.pairs.length);
    assert.ok(c.options.every((v,i)=>v!==i));
    const order=c.options.slice();
    for(const [i,pair] of c.pairs.entries()){
     const verse=S.lines(E.byPoem[pair.id]);
     assert.equal(verse[verse.indexOf(pair.open)+1],pair.close);
     if(order[i]===i)continue;
     const j=order.indexOf(i);
     S.play(c,a,i);S.play(c,a,j);
     [order[i],order[j]]=[order[j],order[i]];
    }
    S.play(c,a,'submit');
   }
   assert.ok(S.next(s));cards++;
  }
  assert.equal(s.index,6);assert.deepEqual(s.missed,[]);assert.ok(S.restore(s));
 }
 console.log({slips:ids.length,cards});
});
test('both volumes, every ending and every visible second volume node can be reached from fresh state',()=>{
 const counts={},seen=new Set();
 for(const companion of [0,1])for(const trust of [false,true]){
  const base=new E.Engine();
  while(base.node.kind!=='ending'){
   const n=base.node;
   if(n.kind==='talk'||base.state.phase==='result')base.next();
   else if(n.kind==='choice')base.choose(n.id==='route'?companion:n.id==='imperial'?2:n.id==='origins'?1:0);
   else base.present(n.round==='imperial'&&!trust?E.byPoem.jingyesi.body:E.byPoem[E.rounds[n.round].sample].body);
  }
  for(let path=0;path<3;path++)for(let season=0;season<2;season++)for(let press=0;press<3;press++)for(let x=0;x<3;x++)for(let y=0;y<3;y++){
   const g=new E.Engine(base.snapshot());g.second();
   let steps=0;
   while(g.node.kind!=='ending'){
    assert.ok(steps++<40);
    const n=g.node;seen.add(n.id);
    if(n.kind==='talk'||g.state.phase==='result')g.next();
    else if(n.kind==='choice')assert.ok(g.choose(({trace:path,season,press})[n.id]));
    else if(n.kind==='proof'){
     const c=S.proof(n.source),a=g.state.proof={};S.play(c,a,c.pos);S.play(c,a,c.original[c.pos]);assert.ok(g.finishProof());
    }else{
     const pick=n.round===g.state.path?x:y;
     const r=g.present([E.byPoem[E.rounds[n.round].sample].body,E.byPoem.zhushi.body,'纸背后来又见一行青'][pick],true);
     assert.equal(r.fit,pick===0);if(pick===2)assert.equal(r.score,null);
    }
   }
   const hits=Number(!x)+Number(!y);
   const target=press===0?hits===2?['school','kitchen','landing'][path]:'small':press===1?['reply','ledger','homeward'][path]:trust&&hits?'decree':'trial';
   seen.add(g.node.id);assert.equal(g.node.finale,target);
   counts[target]=(counts[target]||0)+1;
   const h=new E.Engine(g.snapshot());assert.deepEqual(h.snapshot(),g.snapshot());
   assert.ok(h.rewind(h.state.marks.findIndex(m=>m.id==='trace')));
   assert.equal(h.node.id,'trace');assert.deepEqual(h.state.stats,base.state.stats);
   assert.deepEqual(h.state.results,base.state.results);assert.deepEqual(h.state.used,base.state.used);
  }
 }
 console.log(counts,seen.size);
 assert.equal(Object.keys(counts).length,9);
 assert.deepEqual(E.story.nodes.filter(n=>n.volume===2&&n.kind!=='gate'&&!seen.has(n.id)),[]);
});
test('v1 fields migrate, unknown remains unrated, invalid result cannot masquerade as a match',()=>{
 const g=route(0),legacy=g.snapshot();for(const k of ['texts','marks','proof','path'])delete legacy[k];
 const h=new E.Engine(legacy);assert.equal(h.second(),true);assert.equal(h.node.id,'fan');
 legacy.results.imperial={...legacy.results.imperial,status:'unknown'};assert.throws(()=>E.restore(legacy));
 assert.equal(E.evaluate(E.poems[0].body+'my translation','tea').score,null);
 for(const key of ['constructor','__proto__','toString'])assert.throws(()=>E.restore({...E.fresh(),node:key}));
 for(const v of ['窗前','床明','床前明月月']){
  const b='床前明月光',cells=E.compare(v,b);assert.equal(cells.map(x=>x[0]).join(''),v);assert.equal(cells.map(x=>x[1]).join(''),b);
 }
});
console.log(cases+" checks passed.");
