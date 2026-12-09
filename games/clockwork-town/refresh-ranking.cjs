// Rebuild the current v1 lobby snapshot after the documented 2026-12-09 review.
// All other scores and stable registry positions are preserved.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
const registry=read('gamelist.js'),context={window:{}};vm.runInNewContext(registry,context);
const before=context.window.GAME_LIST.map((g,index)=>({...g,index,slug:g.path.split('/')[2]}));
const sorted=games=>games.slice().sort((a,b)=>(Number.isFinite(b.compositeScore)?b.compositeScore:-Infinity)-(Number.isFinite(a.compositeScore)?a.compositeScore:-Infinity)||a.index-b.index);
const prior=new Map(sorted(before.map(g=>g.slug==='clockwork-town'?{...g,compositeScore:90}:g)).map((g,i)=>[g.slug,i+1]));
const score=Number((9*3.5+9.5*2.5+9*2.5+9*1.5).toFixed(1));assert.equal(score,91.3);
const match=registry.match(/(path: "\.\/games\/clockwork-town\/index\.html",\s*compositeScore: )([\d.]+)/);assert.ok(match);
const updated=registry.replace(match[0],match[1]+score.toFixed(1));
const cache=crypto.createHash('sha256').update(updated).digest('hex').slice(0,12);
const games=before.map(g=>g.slug==='clockwork-town'?{...g,compositeScore:score}:g),ranking=sorted(games);
let md=read('docs/game-ratings.md');const rows=new Map();
for(const line of md.split(/\r?\n/)){const m=line.match(/^\| \d+ \| \d+ \| .*?\(\.\.\/games\/([^/]+)\/index\.html\)/);if(m)rows.set(m[1],line.split('|').map(x=>x.trim()));}
const evaluated=ranking.filter(g=>Number.isFinite(g.compositeScore)),unrated=ranking.filter(g=>!Number.isFinite(g.compositeScore));
assert.equal(rows.size,evaluated.length,'Scored games must have review rows');
const town=rows.get('clockwork-town');town[4]='91.3';town[5]='91.3';town[7]='9.0';town[8]='9.5';town[9]='9.0';town[10]='9.0';town[11]='二十章纸雕主线、十八份常设委托与可续领的三类变式图纸；最少步、提示、撤销、独立续局及场景物件入口完整。主线仍线性，变式限三类，保留阅读学习成本。';
const snapshot=ranking.map((g,i)=>{const row=rows.get(g.slug);if(!row)return {slug:g.slug,title:g.title,registryOrder:g.index+1,status:'unrated',baseScore:null,preferenceDeduction:null,rankingScore:null,previousRank:null,rank:null,displayPosition:i+1,page:Math.floor(i/12)+1};row[1]=String(i+1);row[2]=String(Math.floor(i/12)+1);assert.equal(Number(row[4]),g.compositeScore,g.slug+' score drift');return {slug:g.slug,title:g.title,registryOrder:g.index+1,baseScore:Number(row[5]),preferenceDeduction:Number(row[6]),rankingScore:g.compositeScore,previousRank:prior.get(g.slug),rank:i+1,page:Math.floor(i/12)+1};});
const newRows=evaluated.map(g=>'| '+rows.get(g.slug).slice(1,-1).join(' | ')+' |').join('\n');
md=md.replace(/^\| \d+ \| \d+ \|[^\n]*(?:\r?\n\| \d+ \| \d+ \|[^\n]*)*/m,newRows);
md=md.replace('发条小镇版本复评：2026-12-05','发条小镇版本复评：2026-12-09');
md=md.replace('当前范围：大厅登记的全部 151 款游戏。',`当前大厅登记 ${games.length} 款，已评分 ${evaluated.length} 款，另有 ${unrated.length} 款待评。`);
md=md.replace('全部 151 款仍使用同一套四维口径',`${evaluated.length} 款已评分游戏仍使用同一套四维口径`);
md=md.replace('当前数据见[榜单记录](./game-rating-reports/2026-12-05-clockwork-town-ranking.json)','当前数据见[榜单记录](./game-rating-reports/2026-12-09-clockwork-town-ranking.json)');
const rank=snapshot.find(g=>g.slug==='clockwork-town');
if(!md.includes('2026-12-09：纳入二十章'))md=md.replace(/## 发条小镇版本复评\r?\n/,'## 发条小镇版本复评\n\n2026-12-09：纳入二十章版本的实际流程复验，新增场景物件入口与三类可续领的变式委托。四项为 **9.0 / 9.5 / 9.0 / 9.0**，榜单分 **90.0 → 91.3**，列表 **第 15 位（第 2 页）→ 第 '+rank.rank+' 位（第 '+rank.page+' 页）**。本次仅耐玩性由 8.5 调整为 9.0，其余分项保留；没有额外偏好扣分。详见[本次复评](./game-rating-reports/clockwork-town-2026-12-09.md)，历史记录如下。\n');
md=md.replace('发条小镇的本次复评分项和依据见[版本复评报告](./game-rating-reports/clockwork-town-2026-12-05.md)','发条小镇的本次复评分项和依据见[版本复评报告](./game-rating-reports/clockwork-town-2026-12-09.md)');
if(unrated.length&&!md.includes('## 已登记待评游戏'))md+='\n## 已登记待评游戏\n\n以下游戏保留清单原顺序，在所有已评分游戏之后展示，不补造分数：\n\n'+unrated.map(g=>`- [${g.title}](../games/${g.slug}/index.html)：待评。`).join('\n')+'\n';
write('gamelist.js',updated);
write('games.html',read('games.html').replace(/gamelist\.js\?v=[a-z\d-]+/,'gamelist.js?v='+cache));
write('docs/game-ratings.md',md);
write('docs/game-rating-reports/2026-12-09-clockwork-town-ranking.json',JSON.stringify({date:'2026-12-09',version:'v1+traditional-2',baseRuleVersion:'v1',preferencePolicyVersion:'v2.2',strictV22Complete:false,note:'发条小镇二十章与流动委托版本按同一四维口径复评为91.3；其余分数、偏好调整与同分顺序保持不变。不是九维正式复评或玩家投票。',gameCount:games.length,ratedCount:evaluated.length,unratedCount:unrated.length,adjustedCount:snapshot.filter(g=>g.preferenceDeduction).length,cacheVersion:cache,games:snapshot},null,2)+'\n');
console.log(JSON.stringify({score,rank:rank.rank,page:rank.page,games:games.length,cache},null,2));
