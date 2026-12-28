'use strict';
const assert=require('node:assert/strict'), S=require('../engine.js'), book=require('../levels.js');
const all=new Set();
// A separate implementation prepends the incoming value, then resolves
// the two nearest equal neighbours. No move hints are used by this oracle.
function oracle(l) {
  let count=0, best=-1, routes=[];
  function walk(f,route,score) {
    const pair=l.seeds[route.length];
    if(!pair){
      count++;
      if(score>best){best=score;routes=[];}
      if(score===best)routes.push(route);
      return;
    }
    for(let j=0;j<4;j++){
      const after=f.slice();
      let total=score;
      after[j]=f[j].map((stack,s)=>{
        const q=[pair[s]].concat(stack);
        while(q.length>1 && q[0]===q[1]){
          q.splice(0,2,q[0]+1);
          total++;
        }
        if(q[0]===4) q.shift();
        return q;
      });
      if(after[j].every(q=>q.length<4))walk(after,route+(j+1),total);
    }
  }
  walk(l.field,'',0);return {count,best,ways:routes.length,route:routes[0]};
}
function check(l) {
  assert.equal(l.field.length,4);
  assert.equal(all.has(S.encode(l)),false);
  all.add(S.encode(l));
  assert(l.field.flat().every(a=>a.length<=3 && a.every((n,i)=>n>=0&&n<4&&n!==a[i-1])));
  const r=S.solve(l);
  assert.deepEqual(r,oracle(l));
  assert(r.count>=1 && r.best>=1);
  for(let i=0;i<=r.route.length;i++){
    const start=S.replay(l,r.route.slice(0,i));
    assert.equal(S.solve(l,start).best,r.best);
    if(!start.seed) {assert(!start.stuck);assert.equal(S.stars(start.score,r.best),3);}
  }
  return r;
}
assert.equal(book.campaign.length,48);
let maxPeak=0,maxHarvest=0;
for(const record of book.campaign) {
  const l=S.parse(record);
  assert.equal(S.encode(l),record);
  const info=check(l), final=S.replay(l,info.route);
  maxPeak=Math.max(maxPeak,final.peak);
  maxHarvest=Math.max(maxHarvest,final.baskets);
}
assert(maxPeak>=5 && maxHarvest>=3);
assert.equal(book.pairs.length,12);
book.pairs.forEach(([s,i,side,v],n)=>{
  const a=S.parse(s), b=S.modified(a,i,side,v);
  assert.notEqual(a.seeds[i][side],b.seeds[i][side]);
  const ar=check(a),br=check(b);
  assert.equal(ar.ways,1);assert.equal(br.ways,1);
  assert.notEqual(ar.route[0],br.route[0]);
  if(!n){
    assert.deepEqual(ar,{count:7,best:10,ways:1,route:'3214'});
    assert.deepEqual(br,{count:10,best:9,ways:1,route:'1214'});
    assert.equal(S.solve(a,S.replay(a,'1')).count,0);
    assert.equal(S.replay(a,'1').score,3);
  }
});
const tricky=S.parse('012:012 012:123 123:012 301:301 | 00');
const moves=S.replay(tricky).moves;
assert.equal(moves[0].gain,6);assert.deepEqual(moves[0].field[0],[[3],[3]]);
assert.deepEqual(moves.map(m=>m.blocked),[0,2,1,3]);
for(const m of moves.slice(1)) {assert.equal(m.field,tricky.field);assert.equal(m.gain,0);}
assert.deepEqual(S.grow(tricky.field,[3,3],3).field[3],[[0,1],[0,1]]);
assert.equal(S.replay(tricky,'4'),null);
assert.equal(S.replay(tricky,'1a'),null);
for(let i=0;i<365;i++){
  const day=new Date(Date.UTC(2026,0,i+1));
  const key=+day.toISOString().slice(0,10).replaceAll('-','');
  const level=S.daily(key);
  assert.equal(S.encode(level),S.encode(S.daily(key)));
  check(level);
}
console.log('Passed 48 fields, 12 twin pairs, 365 dates, campaign medal targets, overflow and double harvest.');
const fs=require('node:fs'), vm=require('node:vm'), metadata=require('../catalog-entry.json');
vm.runInNewContext(fs.readFileSync(require.resolve('../translations.js'),'utf8'),{
  BooplandI18n:{register(scope,dict) {
    assert.equal(scope,'doubleSprout');
    const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
    assert.deepEqual(Object.keys(dict),langs);
    assert.deepEqual(Object.keys(metadata.locales),langs.slice(1));
    for(const [lang,messages] of Object.entries(dict)){
      const local=lang==='zh-CN' ? metadata : metadata.locales[lang];
      assert.equal(local.title,messages.title);
      assert(local.description.trim().length>0);
      assert.deepEqual(Object.keys(messages).sort(),Object.keys(dict.en).sort());
      for(const [k,msg] of Object.entries(messages)){
        assert(msg.trim().length>0,lang+'/'+k);
        assert.deepEqual((msg.match(/{\w+}/g)||[]).sort(),(dict.en[k].match(/{\w+}/g)||[]).sort());
        assert.equal(msg.split('|').length,dict.en[k].split('|').length);
      }
    }
  }}
});
console.log('Passed fourteen translations, variables, catalog titles and descriptions.');
