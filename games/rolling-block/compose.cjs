// The second book. Build a route graph first, then keep only boards with the
// intended encounters on the shortest route. No puzzle generation during play.
'use strict';
const E = require('./engine');
let seed;
function random() {
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
}
const pick = a => a[Math.floor(random()*a.length)];
const dist = ([x,y],[a,b]) => Math.abs(x-a)+Math.abs(y-b);
function candidate(chapter, slot) {
  const portal = [6,9,11].includes(chapter);
  const tide = chapter===7 || chapter>=10;
  const keys = [0,0,2+(slot>1),2,0,2][chapter-6];
  const bridge = chapter>=10 || chapter===9 && slot>=2;
  const w = portal ? 9 + slot%2 : 7 + slot%3;
  const h = 6 + (slot + chapter)%3;
  const cut = Math.floor(w/2);
  const grid = Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{
    if (x===cut && portal) return '.';
    if (x===cut && tide) return random()<.26 ? '.' : (y%2?'1':'2');
    if (bridge && x===(portal?cut+2:cut+1)) return random()<.29?'.':'a';
    if (random() < (portal?.14:.19)) return '.';
    if (tide && random()<.10) return pick(['1','2']);
    return random() < .09?'~':'#';
  }));
  // Discard unconnected specks of paper.
  const cells=[];
  for (let y=0;y<h;y++) for(let x=0;x<w;x++) {
    if(![grid[y][x+1],grid[y][x-1],grid[y-1]?.[x],grid[y+1]?.[x]].some(t=>t && t!=='.')) grid[y][x]='.';
    if(grid[y][x]==='#') cells.push([x,y]);
  }
  const used=[];
  function take(test) {
    const c=pick(cells.filter(p=>!used.includes(p)&&test(...p)));
    if(!c) return [-99,-99];
    used.push(c);return c;
  }
  const start=take(x=>x<cut);
  const goal=take((x,y)=>x>cut+(bridge?(portal?2:1):0) && dist(start,[x,y])>=5);
  const l={chapter,rows:grid.map(r=>r.join('')),start,goal,initialMask:0,switches:[]};
  if(tide) l.tide=true;
  if(portal) l.portals=[take((x,y)=>x<cut&&dist(start,[x,y])>=3),take((x,y)=>x>cut&&dist(goal,[x,y])>=2)];
  if(bridge) {
    const [x,y]=take(x=>x<cut);
    l.switches.push({x,y,mask:1,hard:slot%2===1});
  }
  if(keys) l.gems=Array.from({length:keys},(_,i)=>take((x,y)=>(i===0?x<cut:i===1?x>cut:true)&&used.every(c=>dist([x,y],c)>=2)));
  if(used.length!==2+(portal?2:0)+Number(bridge)+keys)return;
  if(random()<.5) {
    used.forEach(p=>p[0]=w-1-p[0]);
    l.switches.forEach(s=>s.x=w-1-s.x);
    l.rows=l.rows.map(r=>[...r].reverse().join(''));
  }
  if(random()<.5) {
    used.forEach(p=>p.reverse());
    l.switches.forEach(s=>[s.x,s.y]=[s.y,s.x]);
    l.rows=Array.from({length:w},(_,i)=>l.rows.map(r=>r[i]).join(''));
  }
  return l;
}
function build(id,chapter,slot) {
  const min=[9,11,14,17,18,23][chapter-6]+slot*3;
  for(let tries=0;tries<10000;tries++) {
    const l=candidate(chapter,slot);
    if(!l)continue;
    const solution=E.solve(l);
    if(!solution || solution.length<min || solution.length>min+7)continue;
    let s=E.initial(l), tides=0, thin=false;
    for(const d of solution){
      s=E.step(l,s,d);
      for(const [x,y] of E.footprint(s)){
        const t=E.tile(l,x,y);
        if(t==='1'||t==='2')tides++;
        if(t==='~')thin=true;
      }
    }
    if((slot>0&&!thin)||(l.tide&&tides<(slot>1?3:1)))continue;
    if(l.tide && E.solve({...l,rows:l.rows.map(r=>r.replace(/[12]/g,'.'))}))continue;
    if(l.gems && (E.solve({...l,gems:[]})?.length??Infinity)>solution.length-4)continue;
    return {id,...l,par:solution.length,solution};
  }
  throw Error('No match '+id);
}
function compose(first) {
  seed=0x712c52;
  const book=first.slice(0,24);
  for(let i=0;i<24;i++){
    const l=build(i+25,6+Math.floor(i/4),i%4);book.push(l);
    console.log(l.id,l.par,l.rows.join('/'));
  }
  const daily=[];
  for(let i=0;i<60;i++){
    const l=build(i+101,6+i%6,(Math.floor(i/6)+i)%4);
    daily.push(l);console.log('daily',l.id,l.par);
  }
  return {book,daily};
}
function publish(first) {
  const {book,daily}=compose(first);
  const format=a=>a.map(l=>JSON.stringify(l)).join(',\n    ');
  const src=`/* Offline book and separate daily deck. Rebuild with generate-levels.cjs. */
(function(root){
  const levels = [
    ${format(book)}
  ];
  const daily = [
    ${format(daily)}
  ];
  Object.defineProperty(levels, 'daily', {value:daily});
  if (typeof module === 'object' && module.exports) module.exports = levels;
  else root.RollingBlockLevels = levels;
})(typeof globalThis !== 'undefined' ? globalThis : this);
`;
  require('node:fs').writeFileSync(require('node:path').join(__dirname,'levels.js'),src);
}
module.exports=publish;
if (require.main===module) publish(require('./levels'));
