'use strict';
// Independent greedy explorer used only by tests. It receives a complete map,
// then plays solely through public actions: no healing, stat or floor edits.
const E=require('../engine.js');
function route(s){const start=s.player.y*23+s.player.x,dist=new Map([[start,0]]),first=new Map(),queue=[start];for(let k=0;k<queue.length;k++){const p=queue[k],x=p%23,y=Math.floor(p/23);for(const [dx,dy]of [[0,-1],[1,0],[0,1],[-1,0]]){const xx=x+dx,yy=y+dy,j=yy*23+xx;if(xx<0||yy<0||xx>=23||yy>=17||s.map.tiles[j]!==1||dist.has(j))continue;dist.set(j,dist.get(p)+1);first.set(j,p===start?{type:'move',dx,dy}:first.get(p));queue.push(j);}}return {dist,first};}
function decide(s){
 const p=s.player,stats=E.stats(s),pos=p.y*23+p.x,vis=E.visible(s),enemies=s.enemies.filter(e=>vis[e.y*23+e.x]),adj=enemies.filter(e=>Math.abs(e.x-p.x)+Math.abs(e.y-p.y)===1);
 const incoming=enemies.filter(e=>e.intent?.tiles.includes(pos));
 if(p.potions&&p.hp<=stats.maxHP-stats.heal&&p.hp<stats.maxHP*.6)return {type:'potion'};
 if(incoming.length){const e=incoming[0];if(adj.includes(e)&&incoming.length===1){if(e.hp<=Math.max(1,stats.attack-e.defense))return {type:'move',dx:e.x-p.x,dy:e.y-p.y};if(p.focus>=2&&e.hp<=Math.ceil(stats.attack*1.65))return {type:'sweep'};}if(!adj.length){const {dist,first}=route(s),target=[...enemies].sort((a,b)=>dist.get(a.y*23+a.x)-dist.get(b.y*23+b.x))[0],a=first.get(target.y*23+target.x);if(a&&!incoming.some(e=>e.intent.tiles.includes((p.y+a.dy)*23+p.x+a.dx)))return a;}if(p.potions&&p.hp<stats.maxHP*.4)return {type:'potion'};if(enemies.length===1)return {type:'guard'};}
 const bombable=enemies.filter(e=>E.distance(e,p)<=4);if(p.bombs){const e=bombable.find(e=>e.type==='boss'||enemies.filter(n=>E.distance(e,n)<=1).length>=2);if(e)return {type:'bomb',target:e.id};}
 if(adj.length){if(p.focus>=2&&(adj.length>1||adj[0].hp>Math.max(1,stats.attack-adj[0].defense)))return {type:'sweep'};return {type:'move',dx:adj[0].x-p.x,dy:adj[0].y-p.y};}
 const {dist,first}=route(s),byDistance=(a,b)=>dist.get(a.y*23+a.x)-dist.get(b.y*23+b.x);
 if(enemies.length){enemies.sort(byDistance);return first.get(enemies[0].y*23+enemies[0].x);}
 if(pos===s.map.camp&&!s.map.campUsed){if(p.hp<stats.maxHP*.6)return {type:'rest'};if(p.gold>=18+s.floor*2)return {type:'forge'};}
 if(pos===s.map.exit&&s.key&&s.items.length===0&&s.enemies.length===0)return {type:'descend'};
 const targets=[...s.items,...s.enemies];if(!s.map.campUsed&&(p.hp<stats.maxHP*.6||p.gold>=18+s.floor*2)&&pos!==s.map.camp)targets.push({x:s.map.camp%23,y:Math.floor(s.map.camp/23)});
 if(!targets.length)targets.push({x:s.map.exit%23,y:Math.floor(s.map.exit/23)});
 targets.sort(byDistance);return first.get(targets[0].y*23+targets[0].x)||{type:'guard'};
}
function solve(options,limit=10000){let s=E.newGame(options),rejected=0;for(let i=0;i<limit&&s.status==='playing';i++){const a=decide(s),r=E.step(s,a);if(!r.accepted){rejected++;if(rejected>2)throw new Error('Solver rejected '+JSON.stringify(a)+' '+r.reason);}s=r.state;if(i%100===0&&!E.validate(s))throw new Error('Invalid solver state');}return s;}
module.exports={solve,decide};
if(require.main===module){for(const difficulty of ['gentle','normal','severe'])for(const role of ['guardian','scout','alchemist']){const s=solve({seed:'balance-'+role,role,difficulty});console.log(JSON.stringify({role,difficulty,status:s.status,floor:s.floor,turns:s.turn,hp:s.player.hp,potions:s.player.potions,kills:s.kills,level:s.player.level,forge:s.player.forge}));}}
