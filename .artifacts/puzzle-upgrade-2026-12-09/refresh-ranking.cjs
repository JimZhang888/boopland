const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
const parse=text=>{const c={window:{}};vm.runInNewContext(text,c);return JSON.parse(JSON.stringify(c.window.GAME_LIST));};
let registry=read('gamelist.js');const before=parse(registry);
const spec={
 'pipe-workshop':{old:91.3,dims:[9,9.5,9,9.5],reason:'九十九张图纸；提示先观察再应用、持续断口诊断和触屏逆转改善连续解题。提示仍依赖参考图，短横屏大棋盘触区有限。'},
 'pocket-traffic':{old:92,dims:[9,9.5,9.5,9.5],reason:'九十九关最少步挑战；当前路线分析、可保存分岔点和未满星筛选支持比较与改善路线。固定谜题熟记后变化仍有限。'}
};
for(const [slug,s] of Object.entries(spec)){
 s.score=Number(s.dims.reduce((sum,n,i)=>sum+n*[3.5,2.5,2.5,1.5][i],0).toFixed(1));
 const pattern=new RegExp('(\\"?path\\"?: "\\./games/'+slug+'/index\\.html",\\s*compositeScore: )([\\d.]+)');
 assert.ok(pattern.test(registry),slug);registry=registry.replace(pattern,(_,prefix)=>prefix+s.score.toFixed(1));
 const old=before.find(g=>g.path===`./games/${slug}/index.html`),catalog=JSON.parse(read(`games/${slug}/catalog-entry.json`));
 // Replace only this entry's exact descriptions; preserve registry formatting and unrelated work.
 for(const [a,b] of [[old.description,catalog.description],...Object.keys(catalog.locales).map(lang=>[old.locales[lang].description,catalog.locales[lang].description])]){
  assert.ok(registry.includes(JSON.stringify(a)));registry=registry.replace(JSON.stringify(a),JSON.stringify(b));
 }
}
const games=parse(registry),sort=items=>items.map((g,index)=>({...g,index})).sort((a,b)=>(Number.isFinite(b.compositeScore)?b.compositeScore:-Infinity)-(Number.isFinite(a.compositeScore)?a.compositeScore:-Infinity)||a.index-b.index);
for(let i=0;i<before.length;i++)if(!spec[before[i].path.split('/')[2]])assert.deepEqual(games[i],before[i]);
assert.equal(games.length,before.length);
const prior=new Map(sort(before.map(g=>spec[g.path.split('/')[2]]?{...g,compositeScore:spec[g.path.split('/')[2]].old}:g)).map((g,i)=>[g.path,i+1]));
let md=read('docs/game-ratings.md');const rows=new Map();
for(const line of md.split(/\r?\n/)){const m=line.match(/^\| \d+ \| \d+ \| .*?\(\.\.\/games\/([^/]+)\/index\.html\)/);if(m)rows.set(m[1],line.split('|').map(x=>x.trim()));}
for(const [slug,s] of Object.entries(spec)){const row=rows.get(slug);assert.ok(row);row[4]=row[5]=s.score.toFixed(1);row[6]='0';s.dims.forEach((n,i)=>row[7+i]=n.toFixed(1));row[11]=s.reason;}
const ranked=sort(games),rated=ranked.filter(g=>Number.isFinite(g.compositeScore));assert.equal(rows.size,rated.length);
const snapshot=ranked.map((g,i)=>{
 const slug=g.path.split('/')[2],row=rows.get(slug);
 if(!row)return {slug,title:g.title,registryOrder:g.index+1,status:'unrated',baseScore:null,preferenceDeduction:null,rankingScore:null,rank:null,displayPosition:i+1,page:Math.floor(i/12)+1};
 assert.equal(Number(row[4]),g.compositeScore,slug);row[1]=String(i+1);row[2]=String(Math.floor(i/12)+1);
 return {slug,title:g.title,registryOrder:g.index+1,baseScore:Number(row[5]),preferenceDeduction:Number(row[6]),rankingScore:g.compositeScore,previousRank:prior.get(g.path),rank:i+1,page:Math.floor(i/12)+1};
});
md=md.replace(/^\| \d+ \| \d+ \|[^\n]*(?:\r?\n\| \d+ \| \d+ \|[^\n]*)*/m,rated.map(g=>'| '+rows.get(g.path.split('/')[2]).slice(1,-1).join(' | ')+' |').join('\n'));
md=md.replace('发条小镇版本复评：2026-12-09。','发条小镇、管线工坊与口袋停车场版本复评：2026-12-09。');
md=md.replace('发条小镇沿用本次版本复评，新增《滑行邮差》与《苔光山谷》的同口径评估，其余 150 款基础分不变','发条小镇沿用本次版本复评，新增《滑行邮差》与《苔光山谷》的同口径评估，管线工坊和口袋停车场完成体验优化复评，其余 148 款基础分不变');
md=md.replace('2026-12-09-mosslight-valley-ranking.json','2026-12-09-puzzle-upgrade-ranking.json');
md=md.replace('沿用原有同分稳定排序后当前显示第 **7** 位','沿用原有同分稳定排序后，新增时显示第 **7** 位（当前序位以下表为准）');
if(!md.includes('## 管线工坊与口袋停车场版本复评'))md=md.replace('## 全部评分','## 管线工坊与口袋停车场版本复评\n\n2026-12-09：管线工坊加入先观察再应用的提示、持续断口检查和触屏逆转，操作体验 **9.0 → 9.5**，综合 **91.3 → 92.0**。口袋停车场加入当前路线分析、可保存的分岔点和未满星筛选，耐玩性 **9.0 → 9.5**，综合 **92.0 → 93.3**。其他分项保留，不按功能数量加分。依据、实际输入流程及限制见[优化复评报告](./game-rating-reports/puzzle-upgrade-2026-12-09.md)。当前完整列表分别为第 6、第 5 位，同分保持清单顺序。\n\n## 全部评分');
const cache=crypto.createHash('sha256').update(registry).digest('hex').slice(0,12);
write('gamelist.js',registry);write('games.html',read('games.html').replace(/gamelist\.js\?v=[a-z\d-]+/,'gamelist.js?v='+cache));write('docs/game-ratings.md',md);
write('docs/game-rating-reports/2026-12-09-puzzle-upgrade-ranking.json',JSON.stringify({date:'2026-12-09',version:'v1+traditional-2',baseRuleVersion:'v1',strictV22Complete:false,note:'管线工坊操作体验半分提升至92.0，口袋停车场耐玩性半分提升至93.3；其他分数、偏好扣分和清单顺序不变。编辑评价，非玩家评分。',gameCount:games.length,ratedCount:rated.length,unratedCount:games.length-rated.length,adjustedCount:snapshot.filter(g=>g.preferenceDeduction).length,cacheVersion:cache,games:snapshot},null,2)+'\n');
console.log(JSON.stringify({cache,changes:snapshot.filter(g=>spec[g.slug])},null,2));
