(function(root){
'use strict';
const maps=[
 {rows:['..~...','......','......','......','......','...#..'],budget:34,goals:{grass:6,wet:2},animals:['rabbit']},
 {rows:['...~...','.......','.#.....','.......','.....#.','.......'],budget:39,goals:{grass:5,forest:3,wet:2},animals:['rabbit','deer']},
 {rows:['~......','~......','...#...','.......','......~','......~'],budget:44,goals:{grass:5,wet:3,flower:3},animals:['rabbit','heron','bee']},
 {rows:['...~...','...~...','.......','.#...#.','.......','.......','..#....'],budget:48,goals:{grass:5,forest:5,wet:3},animals:['rabbit','deer','heron']},
 {rows:['........','~.......','~..#....','........','....#...','.......~','.......~'],budget:57,goals:{grass:6,forest:3,wet:4,flower:3},animals:['rabbit','deer','heron','bee']},
 {rows:['....~...','....~...','.#......','......#.','........','...#....','........'],budget:60,goals:{grass:7,forest:4,wet:4,flower:3},animals:['rabbit','deer','heron','bee']},
 {rows:['~.......','~..#....','........','....#...','........','.#......','.......~','.......~'],budget:69,goals:{grass:7,forest:6,wet:4,flower:4},animals:['rabbit','deer','heron','bee']},
 {rows:['...~~...','........','.#....#.','........','...##...','........','........','~......~'],budget:77,goals:{grass:8,forest:6,wet:5,flower:4},animals:['rabbit','deer','heron','bee']}
];
const costs={purify:4,pump:4,grass:1,forest:2,wet:3,flower:2,recycle:0};
const clone=o=>JSON.parse(JSON.stringify(o));
function create(level=0){const m=maps[level];return {level,credit:m.budget,moves:0,won:false,cells:m.rows.join('').split('').map(c=>({base:c==='~'?'water':c==='#'?'rock':'soil',clean:c!=='.',plant:null,machine:null}))};}
function xy(s,i){return [i%maps[s.level].rows[0].length,Math.floor(i/maps[s.level].rows[0].length)];}
function distance(s,a,b){const [x,y]=xy(s,a),[u,v]=xy(s,b);return Math.abs(x-u)+Math.abs(y-v);}
function neighbors(s,i){return s.cells.map((_,j)=>j).filter(j=>distance(s,i,j)===1);}
function range(s,i,r){return s.cells.map((_,j)=>j).filter(j=>distance(s,i,j)<=r);}
function ecology(s){
 const sources=new Set(s.cells.flatMap((c,i)=>c.base==='water'?[i]:[]));const queue=[...sources];
 for(let k=0;k<queue.length;k++)for(const n of neighbors(s,queue[k]))if(s.cells[n].plant==='wet'&&!sources.has(n)){sources.add(n);queue.push(n);}
 const natural=new Set(),watered=new Set();for(const i of sources)for(const j of range(s,i,2))natural.add(j);
 for(const j of natural)watered.add(j);s.cells.forEach((c,i)=>{if(c.machine==='pump')range(s,i,3).forEach(j=>watered.add(j));});
 const stable=new Set(),counts={grass:0,forest:0,wet:0,flower:0};let dormant=0;
 s.cells.forEach((c,i)=>{if(c.plant){if(c.plant==='wet'?sources.has(i):natural.has(i)){stable.add(i);counts[c.plant]++;}else dormant++;}});
 const groups={};for(const type of Object.keys(counts)){const seen=new Set();groups[type]=[];s.cells.forEach((c,i)=>{if(c.plant!==type||!stable.has(i)||seen.has(i))return;const group=[i];seen.add(i);for(let k=0;k<group.length;k++)for(const n of neighbors(s,group[k]))if(!seen.has(n)&&stable.has(n)&&s.cells[n].plant===type){seen.add(n);group.push(n);}groups[type].push(group);});}
 const touches=(g,type)=>g.some(i=>neighbors(s,i).some(j=>stable.has(j)&&s.cells[j].plant===type));
 const habitats={rabbit:groups.grass.find(g=>g.length>=3),deer:groups.forest.find(g=>g.length>=3&&touches(g,'grass')),heron:groups.wet.find(g=>g.length>=2),bee:groups.flower.find(g=>g.length>=2&&touches(g,'grass'))};
 const animals=Object.fromEntries(Object.entries(habitats).map(([k,g])=>[k,Boolean(g)]));
 const facilities=s.cells.filter(c=>c.machine).length;const m=maps[s.level];
 const goals=Object.entries(m.goals).every(([k,v])=>counts[k]>=v)&&m.animals.every(k=>animals[k]);
 return {sources,natural,watered,stable,counts,dormant,animals,habitats,facilities,goals,ready:goals&&dormant===0&&facilities===0};
}
function check(s,tool,i){
 if(s.won)return 'finished';if(!Number.isInteger(i)||!s.cells[i])return 'invalid';const c=s.cells[i];
 if(!(tool in costs))return 'invalid';if(c.base!=='soil')return 'terrain';
 if(tool==='recycle')return c.machine?null:'noMachine';
 if(c.machine||c.plant)return 'occupied';if(s.credit<costs[tool])return 'budget';
 if(tool==='purify')return null;if(!c.clean)return 'dirty';
 if(tool==='pump')return null;if(!ecology(s).watered.has(i))return 'dry';return null;
}
function act(s,tool,i){const error=check(s,tool,i);if(error)return {error};const n=clone(s);const c=n.cells[i];n.moves++;
 if(tool==='recycle'){c.machine=null;n.credit+=2;}else {n.credit-=costs[tool];if(tool==='purify'){c.machine=tool;range(n,i,2).forEach(j=>{if(n.cells[j].base==='soil')n.cells[j].clean=true;});}else if(tool==='pump')c.machine=tool;else c.plant=tool;}
 return {state:n};
}
// Check access against the current water network. Moving a reed bed
// may strand downstream plots, so return the whole projected board.
function transplant(s,from,to,e){
 if(s.won)return {error:'finished'};
 if(!Number.isInteger(from)||!Number.isInteger(to)||!s.cells[from]?.plant||!s.cells[to]||from===to)return {error:'invalid'};
 if(s.credit<1)return {error:'budget'};
 const a=s.cells[from],b=s.cells[to];
 if(distance(s,from,to)>2)return {error:'moveTo'};
 if(b.base!=='soil')return {error:'terrain'};
 if(!b.clean)return {error:'dirty'};
 if(b.machine||b.plant===a.plant)return {error:'occupied'};
 const wet=(e||ecology(s)).watered;
 if(!wet.has(to)||(b.plant&&!wet.has(from)))return {error:'dry'};
 const n=clone(s);n.moves++;n.credit--;
 n.cells[to].plant=a.plant;n.cells[from].plant=b.plant;
 return {state:n};
}
function evacuate(s){if(!ecology(s).ready)return {error:'notReady'};const n=clone(s);n.won=true;return {state:n};}
function valid(s){if(!s||!Number.isInteger(s.level)||s.level<0||s.level>=maps.length||!Number.isInteger(s.credit)||s.credit<0||s.credit>maps[s.level].budget||!Number.isInteger(s.moves)||s.moves<0||s.moves>10000||typeof s.won!=='boolean')return false;const initial=create(s.level);if(!Array.isArray(s.cells)||s.cells.length!==initial.cells.length)return false;return s.cells.every((c,i)=>c&&c.base===initial.cells[i].base&&typeof c.clean==='boolean'&&[null,'grass','wet','forest','flower'].includes(c.plant)&&[null,'purify','pump'].includes(c.machine)&&!(c.plant&&c.machine)&&(c.base==='soil'||(!c.plant&&!c.machine))&&(!c.plant||c.clean))&&(!s.won||ecology(s).ready);}
const api={maps,costs,create,xy,distance,neighbors,range,ecology,check,act,transplant,evacuate,valid,clone};root.Rewild=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);

