const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const E=require('../engine.js'),D=require('../levels.js'),O=require('./oracle.cjs');
const out=path.resolve(__dirname,'../evidence');fs.mkdirSync(out,{recursive:true});
const report={date:'2026-12-10',campaign:[],daily:[],checks:[],totals:{states:0,transitions:0,hintQueries:0,unsolvableStates:0,loopActions:0},hashes:{}};
function canonical(l,includeGoal=true){const variants=[];for(let reflect=0;reflect<2;reflect++)for(let turns=0;turns<4;turns++){const tr=p=>{let x=p%l.n,y=Math.floor(p/l.n);if(reflect)x=l.n-1-x;for(let i=0;i<turns;i++)[x,y]=[l.n-1-y,x];return y*l.n+x;},s=a=>a.map(tr).sort((a,b)=>a-b);variants.push(JSON.stringify([l.n,s(l.walls),s(l.snow),s(l.portals),...(includeGoal?[tr(l.home),s(l.seeds)]:[])]));}return variants.sort()[0];}
const canonicalSet=new Set(),terrainSet=new Set();
for(const [set,levels] of [['campaign',D.levels],['daily',D.daily]])for(const [index,l] of levels.entries()){
 const unique=[...l.walls,...l.snow,...l.portals,l.home,...l.seeds];assert.equal(new Set(unique).size,unique.length);assert.ok(unique.every(v=>Number.isInteger(v)&&v>=0&&v<l.n*l.n));assert.ok(l.portals.length===0||l.portals.length===2);
 const b=E.prepare(l),g=O.graph(l);assert.ok(g.route,`${set} ${index} solvable`);assert.equal(g.route.length,l.par);assert.equal(E.search(b).route.length,l.par);
 if(set==='campaign'){const k=canonical(l);assert.ok(!canonicalSet.has(k),'No rotated/reflected duplicate '+index);canonicalSet.add(k);terrainSet.add(canonical(l,false));}
 let returnable=0,dead=0;
 for(const [k,s] of g.nodes){
  report.totals.states++;const distance=g.distances.get(k),a=E.search(b,s);report.totals.hintQueries++;
  if(distance===undefined){dead++;report.totals.unsolvableStates++;assert.equal(a.status,'unsolvable');}else{returnable++;assert.equal(a.status,'solved');assert.equal(a.route.length,distance);if(distance){const next=O.step(l,s.p,s.mask,a.route[0]);assert.equal(g.distances.get(next.p+':'+next.mask),distance-1);}}
  for(let d=0;d<4;d++){const actual=E.slide(b,s,d),expected=O.step(l,s.p,s.mask,d);assert.deepEqual(actual,expected,`${set}:${index} ${k} direction ${d}`);report.totals.transitions++;if(expected.loop)report.totals.loopActions++;}
 }
 // An independent optimal sequence must collect everything and finish at home.
 let p=l.home,m=0,snow=0,caves=0,earlyHomes=0;
 for(const dir of g.route){const t=O.step(l,p,m,dir);p=t.p;m=t.mask;snow+=Number(l.snow.includes(p));caves+=t.path.filter(a=>a.jump).length;if(p===l.home&&m!==b.full)earlyHomes++;}
 assert.equal(p,l.home);assert.equal(m,b.full);if(l.snow.length)assert.ok(snow>0);if(l.portals.length)assert.ok(caves>0);
 assert.ok(E.replay(b,g.route));assert.equal(E.replay(b,[...g.route,0]),null);assert.equal(E.replay(b,[9]),null);
 report[set].push({level:index+1,chapter:l.chapter+1,minimum:l.par,seeds:l.seeds.length,snowStops:snow,caveCrossings:caves,reachableStates:g.nodes.size,returnable,dead,earlyHomes,route:g.route});
}
assert.equal(D.levels.length,72);assert.equal(D.daily.length,84);
assert.equal(E.search(E.prepare(D.levels[0]),undefined,0).status,'timeout');
const cycle={n:5,walls:[],snow:[],home:20,seeds:[0],portals:[11,13]};assert.equal(E.slide(E.prepare(cycle),{p:12,mask:0},3).loop,true);
const first=E.prepare(D.levels[0]);assert.equal(E.won(first,{p:first.level.home,mask:0}),false);assert.equal(E.stars(4,0,4),3);assert.equal(E.stars(5,0,4),2);assert.equal(E.stars(4,1,4),1);
assert.equal(E.replay(first,[]).s.mask,0);
const sandbox={};global.window=sandbox;global.BooplandI18n={register:(scope,dict)=>sandbox.dict=dict};require('../strings.js');const enKeys=Object.keys(sandbox.dict.en).sort();for(const [lang,dict] of Object.entries(sandbox.dict)){assert.deepEqual(Object.keys(dict).sort(),enKeys);for(const [key,value] of Object.entries(dict)){assert.ok(value.length>0);assert.deepEqual((value.match(/\{\w+\}/g)||[]).sort(),(sandbox.dict.en[key].match(/\{\w+\}/g)||[]).sort());}}
report.uniqueCampaignTerrainUpToSymmetry=terrainSet.size;
report.checks=['72 independent campaign puzzles, 84 daily route variants','Independent coordinate-based transition oracle versus every reachable production transition','Independent graph shortest paths verify every declared minimum','Current-state hints checked exhaustively, including truthful no-route states','Portal cycle action rejected atomically without collecting seeds','Snow and cave mechanics used on every applicable independent shortest route','Corrupt actions and post-win actions rejected; restart resets collection','All campaign puzzles distinct under eight rotations/reflections','8 complete dictionaries with matching dynamic placeholders'];
for(const file of ['index.html','engine.js','levels.js','game.js','strings.js','style.css','art.js'])report.hashes[file]=crypto.createHash('sha256').update(fs.readFileSync(path.resolve(__dirname,'..',file))).digest('hex');
fs.writeFileSync(path.join(out,'rules-report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({campaign:report.campaign.length,daily:report.daily.length,totals:report.totals,uniqueTerrain:terrainSet.size,chapterRanges:Array.from({length:6},(_,ch)=>{const x=report.campaign.filter(l=>l.chapter===ch+1).map(l=>l.minimum);return [Math.min(...x),Math.max(...x)];})},null,2));
