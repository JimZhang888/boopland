/* node --test tests/collection-512.test.cjs */
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const catalogue={window:{}};
vm.runInNewContext(read('gamelist.js'),catalogue);
const games=catalogue.window.GAME_LIST;
const slugs=['river-ribbon','sword-gather','double-sprout','street-standin','sunlit-neighbors'];
const group=games.filter(g=>g.searchAliases?.includes('噗通512'));
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const book=(slug,name)=>vm.runInNewContext(read('games/'+slug+'/levels.js')+'\nJSON.stringify('+name+');');

test('第 508 至 512 款的大厅卡片、入口、封面和随机入口一一对应',()=>{
  assert.equal(group.length,5);
  for(let i=0;i<slugs.length;i++){
    const slug=slugs[i],g=games[507+i];
    assert.equal(group[i],g);
    assert.equal(g.path,'./games/'+slug+'/index.html');
    assert.ok(g.searchAliases.includes(String(508+i)));
    assert.equal(games.filter(item=>item.path===g.path||item.title===g.title).length,1);
    assert.ok(read(g.path).includes('data-random-start'));
    assert.ok(read('docs/feed-start.md').includes('/'+slug+'/index.html?lang=zh-CN&random=1'));
    assert.ok(read('sitemap.xml').includes('/'+slug+'/index.html</loc>'));
    for(let lang of languages){
      const words=lang==='zh-CN'?g:g.locales[lang];
      assert.ok(words.title&&words.description);
    }
    const source=JSON.parse(read('games/'+slug+'/catalog-entry.json'));
    for(let [k,v] of Object.entries(source))assert.deepEqual(JSON.parse(JSON.stringify(g[k])),v);
    const cover=fs.readFileSync(path.join(root,g.cover));
    assert.equal(cover.toString('ascii',8,12),'WEBP');assert.match(g.color,/^#[0-9a-f]{6}$/i);
  }
});

test('河桥全部 144 张图只有一个答案，轮廓旋转与方向一致',()=>{
  const R=require('../games/river-ribbon/rules.js');
  const levels=JSON.parse(book(slugs[0],'riverLevels'));
  assert.equal(levels.length,144);
  const distinct=new Set();
  for(const l of levels){
    const all=R.all(l.start.length-1,l.flip);
    assert.equal(all.length,5**(l.start.length-1)*(l.flip?2:1));
    const valid=all.filter(s=>R.check(l,s).ok);
    assert.deepEqual(valid,[l.answer]);
    assert.equal(R.moves(l.start,l.answer),l.par);
    assert.ok(l.par>=1);
    const {water,road}=R.geometry(l.answer);
    const turn=l.answer.at(-1)===1;
    water.forEach(([x,y],i)=>{
      const [a,b]=road[turn?road.length-i-1:i];
      assert.ok(Math.abs(a-(turn?6-y:y))+Math.abs(b-(turn?x:6-x))<1e-7);
    });
    distinct.add(JSON.stringify([l.b,l.g,l.h]));
  }
  assert.equal(distinct.size,144);
  for(const [j,solution] of [[12,[1,4,0]],[13,[2,2,0]]]){
    const candidates=R.all(2,false).map(p=>R.check(levels[j],p));
    const open=candidates.filter(c=>!c.blocked.includes(true));
    assert.equal(open.length,12);
    assert.equal(open.filter(c=>c.buoys.every(Boolean)).length,4);
    assert.deepEqual(levels[j].answer,solution);
  }
});

test('街区 144 题用逐格投影独立验证，首日到末日均可达成',()=>{
  const S=require('../games/sunlit-neighbors/rules.js');
  const levels=JSON.parse(book(slugs[4],'streetLevels'));
  assert.equal(levels.length,144);
  function mask(h,day){
    const shade=[new Set(),new Set()];
    h.forEach((v,j)=>day.sun.forEach((factor,dir)=>{
      for(let distance=1;distance<=(1+factor)*v;distance++)
        shade[dir].add(j*2+1+distance*(dir===0?-1:1));
    }));
    return day.w.map((w,i)=>shade[Math.floor(w/2)].has(i*2)===(w%2===1));
  }
  const apart=(a,b)=>a.reduce((n,x,i)=>n+Math.abs(x-b[i]),0)/2;
  for(const [i,l] of levels.entries()){
    const ways=S.splits(l.start.length,l.max,S.total(l.start));
    let good;
    for(const day of l.days.slice().reverse()){
      const today=ways.filter(h=>{
        const matches=mask(h,day);assert.deepEqual(S.satisfied(h,day),matches);
        return matches.every(Boolean);
      });
      if((i===12||i===13)&&day===l.days[0])assert.equal(today.length,5);
      good=today.filter(h=>!good||good.some(g=>apart(h,g)===1));
    }
    assert.ok(good.length>0);
    assert.equal(l.par,Math.min(...good.map(h=>apart(h,l.start)))+l.days.length-1);
    assert.deepEqual(S.futures(l)[0],good);
    if(i===12)assert.deepEqual(good,[[1,1,2]]);
    if(i===13)assert.deepEqual(good,[[2,1,1]]);
  }
});

test('河桥、街区和片场的十四种语言包含同样的字段与插值',()=>{
  for(const i of [0,3,4]){
    const slug=slugs[i];
    const sandbox={document:{documentElement:{dataset:{i18nScope:slug}}},matchMedia:()=>({matches:true}),
      BooplandI18n:{register(scope,dict){sandbox.dict=dict}}};
    vm.runInNewContext((i===3?'':read('assets/paper-journal/journal.js'))+'\n'+read('games/'+slug+'/words.js'),sandbox);
    for(const lang of languages){
      const messages=sandbox.dict[lang];
      const fields=v=>v.match(/{\w+}/g)?.sort()||[];
      assert.equal(messages.title,(lang==='zh-CN'?group[i]:group[i].locales[lang]).title);
      assert.deepEqual(Object.keys(messages).sort(),Object.keys(sandbox.dict.en).sort());
      for(const [k,v] of Object.entries(messages)){
        assert.ok(v,slug+' '+lang+' '+k);
        assert.deepEqual(fields(v),fields(sandbox.dict.en[k]),slug+' '+lang+' '+k);
      }
    }
  }
});

for(const file of ['sword-gather/qa/verify.cjs','double-sprout/tests/verify.cjs','street-standin/studio/check.cjs'])
  test(file,()=>{execFileSync(process.execPath,[path.join(root,'games',file)],{cwd:root,encoding:'utf8'})});
