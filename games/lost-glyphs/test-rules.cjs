const assert=require('node:assert/strict');const R=require('./rules.js');let checks=0;const ok=(v,msg)=>{assert(v,msg);checks++;};
let s=R.fresh();ok(R.unlocked(s,0),'first chapter open');for(let c=1;c<4;c++)ok(!R.unlocked(s,c),'future chapter locked');ok(!R.operate(s,0,R.locks[0].answer),'known mechanism solution cannot bypass dictionary');
for(let c=0;c<3;c++){
 for(const id of R.groups[c])s.guesses[id]=id;
 ok(!R.validate(s,c),'answers alone cannot bypass observing');s.seen.fill(true,c*4,c*4+4);ok(R.validate(s,c),'legal dictionary solution');
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=c*8+i,b=c*8+j;[s.guesses[a],s.guesses[b]]=[s.guesses[b],s.guesses[a]];ok(!R.validate(s,c),'every pair swap rejected');[s.guesses[a],s.guesses[b]]=[s.guesses[b],s.guesses[a]];}
 s.solved[c]=true;ok(R.operate(s,c,R.locks[c].answer),'legal mechanism solution');for(let i=0;i<R.locks[c].fields.length;i++)for(const alt of R.locks[c].fields[i].options){if(alt===R.locks[c].answer[i])continue;const v=[...R.locks[c].answer];v[i]=alt;ok(!R.operate(s,c,v),'one-field counterexample rejected');}
 s.choices[c]=[...R.locks[c].answer];s.doors[c]=true;ok(R.unlocked(s,c+1),'next chapter opens');
}
ok(R.operate(s,3,R.locks[3].answer),'cross-chapter solution');for(let i=0;i<R.locks[3].fields.length;i++)for(const alt of R.locks[3].fields[i].options){if(alt===R.locks[3].answer[i])continue;const v=[...R.locks[3].answer];v[i]=alt;ok(!R.operate(s,3,v),'final counterexample');}
s.choices[3]=[...R.locks[3].answer];s.doors[3]=true;assert.deepEqual(R.sanitize(s),s);checks++;
for(const corrupt of [null,{},[],{version:22},{version:1,solved:[true,true,true],doors:[true,true,true,true],chapter:3},{version:1,guesses:Array(24).fill(99),seen:[true],chapter:99}]){const clean=R.sanitize(corrupt);ok(clean.chapter===0&&!clean.doors.some(Boolean),'corrupt save cannot unlock');}
const forged=JSON.parse(JSON.stringify(s));forged.guesses[0]=1;const clean=R.sanitize(forged);ok(!clean.doors.some(Boolean)&&clean.guesses[8]===-1,'damaged predecessor revokes downstream progression');
ok(new Set(R.paths).size===24,'24 unique glyph drawings');ok(R.scenes.length===12,'12 evidence scenes');const seen=new Set(R.scenes.flatMap(x=>x.pairs.flat()));ok(seen.size===24,'all glyphs have contextual evidence');
global.window={};global.BooplandI18n={register:(_,m)=>{const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];assert.deepEqual(Object.keys(m).sort(),languages.sort());const keyset=Object.keys(m.en).sort();for(const [lang,dict] of Object.entries(m)){assert.deepEqual(Object.keys(dict).sort(),keyset,lang);for(const value of Object.values(dict))ok(typeof value==='string'&&value.trim().length>0,lang+' translated');}}};require('./locales.js');console.log(JSON.stringify({passed:checks,chapters:3,glyphs:24,locales:Object.keys(window.GlyphMessages).length,all:true},null,2));
