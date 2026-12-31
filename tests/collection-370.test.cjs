// From the repository root: node --test tests/collection-370.test.cjs
'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const read = f => fs.readFileSync(path.resolve(root,f),'utf8');
const window = {};
vm.runInNewContext(read('gamelist.js'),{window});
const all = Array.from(window.GAME_LIST);
const games = all.filter(g=>g.searchAliases?.includes('噗通370'));
const expected = [
  [
    "推着小屋走",
    "walking-cottage"
  ],
  [
    "拼招小侠",
    "stitch-hero"
  ],
  [
    "追风单车赛",
    "slipstream-sprint"
  ],
  [
    "怪兽试吃会",
    "monster-tasters"
  ],
  [
    "借个伞影",
    "umbrella-hitch"
  ],
  [
    "两头都馋",
    "twin-snack"
  ],
  [
    "萤火弹弹队",
    "glow-ricochet"
  ],
  [
    "拐弯乒乓球",
    "spin-pong"
  ],
  [
    "一路绿灯",
    "green-wave"
  ],
  [
    "拉我一把！",
    "tether-bears"
  ]
];
const feed = read('docs/feed-start.md').split(/\r?\n/);
const report = read('docs/game-ratings.md').split(/\r?\n/)
  .filter(s=>/^\| \d+ \|/.test(s)).map(s=>s.split('|').map(cell=>cell.trim()));

test('噗通 370 · 十个入口、14 语标题和合集编号',()=>{
  assert.equal(games.length,10);
  for(const [i,[title,slug]] of expected.entries()){
    const game=games[i];
    assert.equal(all[360+i],game);
    assert.equal(game.title,title);
    assert.equal(game.path,'./games/'+slug+'/index.html');
    assert.ok(game.searchAliases.includes(String(i+361)));
    assert.ok(game.searchAliases.includes('新游第十五辑'));
    assert.ok(game.genres.length>0);
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
      const words=x=>lang==='zh-CN'?x:x.locales?.[lang];
      const item=words(game);
      assert(item?.title.trim() && item.description.trim(),slug+' '+lang);
      assert.equal(all.filter(g=>words(g)?.title===item.title).length,1,item.title);
    }
  }
});

for(const game of games) {
  test(game.title+' · 独立加载、返回、随机局声明与封面',()=>{
    const folder=path.dirname(game.path), slug=path.basename(folder);
    const html=read(game.path);
    const files=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/ig)];
    assert.match(files[0][1],/^\.\.\/\.\.\/game-loader\.js\?v=/);
    const counted=files.slice(1).filter(([tag,url])=>!/\basync\b/.test(tag)&&!url.includes('analytics.js'));
    assert.equal(Number(files[0][0].match(/data-scripts=["']?(\d+)/)?.[1]),counted.length);
    for(const file of ['analytics.js','i18n.js']){
      assert.equal(files.filter(([,url])=>url.split('?')[0]==='../../'+file).length,1);
    }
    const progress=path.resolve(root,'assets/game-progress.js');
    const source=src=>path.resolve(root,folder,src.split('?')[0]);
    const shared=files.filter(([,src])=>source(src)===progress);
    assert.equal(shared.length,1,'共用存档模块只加载一次');
    assert.equal(shared[0],files.at(-2),'存档模块紧邻游戏主脚本之前');
    assert.doesNotMatch(shared[0][0],/\b(?:async|defer)\b/i);
    assert.equal(path.dirname(source(files.at(-1)[1])),path.resolve(root,folder));
    for(const [,src] of files){
      assert.doesNotMatch(src,/^(?:[a-z]+:|\/)/i);
      const file=source(src);
      assert(file===progress||path.dirname(file)===root||file.startsWith(path.resolve(root,folder)+path.sep));
      new vm.Script(read(file),{filename:src});
    }
    assert.match(html,/href=["']\.\.\/\.\.\/games\.html/);
    const doc=feed.filter(line=>line.includes('| '+String.fromCharCode(96)+slug+String.fromCharCode(96)+' |'));
    assert.equal(doc.length,1);
    const enabled=/\bdata-random-start\b/.test(files[0][0]);
    assert.equal(enabled,doc[0].includes('random=1'));
    if(enabled){
      const count=Number(doc[0].split('|')[3].trim());
      assert.ok(count>0 && doc[0].includes('1–'+Math.max(1,Math.floor(count/2))+' |'));
    }
    assert.equal(path.dirname(game.cover),folder);
    assert.match(game.color,/^#[a-f\d]{6}$/i);
    const data=fs.readFileSync(path.resolve(root,game.cover));
    assert.equal(data.toString('ascii',0,4),'RIFF');
    assert.equal(data.toString('ascii',8,12),'WEBP');
    const kind=data.toString('ascii',12,16);
    const width=kind==='VP8X'?data.readUIntLE(24,3)+1:kind==='VP8L'?(data.readUInt16LE(21)&16383)+1:data.readUInt16LE(26)&16383;
    assert.equal(width,640);
  });
}

test('噗通 370 · 大厅四维分数、页码与评分依据一致',()=>{
  const fixed=all.filter(g=>g.lobbyRank && g.lobbyPlacement!=='last').sort((a,b)=>a.lobbyRank-b.lobbyRank);
  const order=all.filter(g=>!g.lobbyRank && g.lobbyPlacement!=='last').sort((a,b)=>(b.compositeScore??-1)-(a.compositeScore??-1));
  let next=0;
  for(const game of fixed){
    const index=Math.max(next,Math.min(order.length,game.lobbyRank-1));
    order.splice(index,0,game);
    next=index+1;
  }
  order.push(...all.filter(g=>g.lobbyPlacement==='last'));
  for(const game of games){
    assert(!game.lobbyRank && !game.lobbyPlacement);
    const index=order.indexOf(game), row=report[index];
    assert.equal(Number(row[1]),index+1);
    assert.equal(Number(row[2]),Math.ceil((index+1)/12));
    assert.ok(row[3].includes(game.path.slice(1)),game.title);
    const [total,base,penalty,bonus,recommendation,a,b,c,d]=row.slice(4,13).map(Number);
    assert.deepEqual([penalty,bonus,recommendation],[0,0,0]);
    for(const point of [a,b,c,d])assert(Number.isInteger(2*point)&&point>0&&point<=10);
    assert.equal(base,Math.round(a*35+b*25+c*25+d*15)/10);
    assert.equal(total,base);
    assert.equal(total,game.compositeScore);
    assert(row[13].length>8);
  }
});
