// Run from the project root with node --test tests/collection-360.test.cjs
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const read = f=>fs.readFileSync(path.resolve(root,f),'utf8');
const window = {};
vm.runInNewContext(read('gamelist.js'),{window});
const all = Array.from(window.GAME_LIST);
const selected = all.filter(item=>item.searchAliases?.includes('噗通360'));
const locales = ['en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const slugs = [
 'bubble-tea','pup-spa','rug-rescue','sugar-slices','pearl-bracelet',
 'cotton-cloud','wax-letter','slime-lab','fossil-find','glass-chime'
];
const rows = read('docs/game-ratings.md').split(/\r?\n/).filter(r=>/^\| \d+ \|/.test(r)).map(r=>r.split('|').map(v=>v.trim()));

test('慢慢做 · 十款可按编号、合集、解压标签和14 语标题查找',()=>{
 assert.equal(selected.length,10);
 assert.equal(new Set(selected.map(x=>x.path)).size,10);
 for (const [i,slug] of slugs.entries()) {
  const game=selected[i];
  assert.equal(game.path,'./games/'+slug+'/index.html');
  assert.equal(all[i+350].path,game.path);
  assert(game.searchAliases.includes(String(i+351)));
  assert(game.searchAliases.includes('慢慢做'));
  assert(game.genres.includes('解压'));
  assert.equal(game.category,'休闲');
  for(const lang of ['zh-CN',...locales]){
   const words=x=>lang==='zh-CN'?x:x.locales?.[lang];
   const text=words(game);
   assert(text?.title?.trim()&&text.description?.trim(),slug+' '+lang);
   assert.equal(all.filter(x=>words(x)?.title===text.title).length,1,text.title)
  }
 }
});

for (const game of selected) {
 test(game.title+' · 独立加载、脚本顺序、存档隔离入口、封面和翻译依赖',()=>{
  const folder=path.dirname(game.path);
  const html=read(game.path);
  const files=Array.from(html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/ig));
  assert.match(files[0][1],/^\.\.\/\.\.\/game-loader\.js\?v=/);
  assert.match(files[0][0],/\bdata-random-start\b/);
  const counted=files.slice(1).filter(([tag,url])=>!/\basync\b/.test(tag)&&!url.includes('analytics.js'));
  assert.equal(Number(files[0][0].match(/data-scripts=["']?(\d+)/)?.[1]),counted.length);
  for(const f of ['analytics.js','i18n.js']) assert.equal(files.filter(([,url])=>url.split('?')[0]==='../../'+f).length,1);
  const progress=path.resolve(root,'assets/game-progress.js');
  const progressIndex=files.findIndex(([,src])=>path.resolve(root,folder,src.split('?')[0])===progress);
  if(folder.endsWith('/fossil-find')) assert.equal(progressIndex,-1);
  else assert(progressIndex>0&&progressIndex<files.length-1,'存档模块先于游戏加载');
  for(const [,src] of files) {
   assert.doesNotMatch(src,/^(?:[a-z]+:|\/)/i);
   const file=path.resolve(root,folder,src.split('?')[0]);
   assert(file===progress||path.dirname(file)===root||file.startsWith(path.resolve(root,folder)+path.sep));
   new vm.Script(read(file),{filename:src});
  }
  assert.match(html,/href=["']\.\.\/\.\.\/games\.html/);
  assert.equal(path.dirname(game.cover),folder);
  assert.match(game.color,/^#[0-9a-f]{6}$/i);
  const data=fs.readFileSync(path.join(root,game.cover));
  assert.equal(data.toString('ascii',0,4),'RIFF');
  assert.equal(data.toString('ascii',8,12),'WEBP');
  const kind=data.toString('ascii',12,16);
  const width=kind==='VP8X'?data.readUIntLE(24,3)+1:kind==='VP8L'?(data.readUInt16LE(21)&16383)+1:data.readUInt16LE(26)&16383;
  assert.equal(width,640);
 });
}
test('慢慢做 · 四维分数、名次和页码来自当前榜单，无额外加分或指定位置',()=>{
 const fixed=all.filter(x=>x.lobbyRank&&x.lobbyPlacement!=='last').sort((a,b)=>a.lobbyRank-b.lobbyRank);
 const order=all.filter(x=>!x.lobbyRank&&x.lobbyPlacement!=='last').sort((a,b)=>(b.compositeScore??-1)-(a.compositeScore??-1));
 let next=0;
 for(const g of fixed){
  const slot=Math.max(next,Math.min(order.length,g.lobbyRank-1));
  order.splice(slot,0,g); next=slot+1;
 }
 order.push(...all.filter(x=>x.lobbyPlacement==='last'));
 for(const g of selected){
  assert(!g.lobbyRank&&!g.lobbyPlacement);
  const n=order.indexOf(g), row=rows[n];
  assert.equal(Number(row[1]),n+1);
  assert.equal(Number(row[2]),Math.ceil((n+1)/12));
  assert(row[3].includes(g.path.slice(1)),g.title+' position '+(n+1));
  const [score,base,penalty,bonus,recommendation,a,b,c,d]=row.slice(4,13).map(Number);
  assert.deepEqual([penalty,bonus,recommendation],[0,0,0]);
  for(const point of [a,b,c,d])assert(Number.isInteger(2*point)&&point>0&&point<=10);
  assert.equal(base,Math.round(a*35+b*25+c*25+d*15)/10);
  assert.equal(score,base);
  assert.equal(score,g.compositeScore);
  assert(row[13].length>8);
 }
});
