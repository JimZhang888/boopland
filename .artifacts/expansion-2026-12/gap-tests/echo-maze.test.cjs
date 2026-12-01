const {test}=require('node:test');const assert=require('node:assert/strict');const {load}=require('./helpers.cjs');
const E=load(['games/echo-maze/maps.js','games/echo-maze/maze.js'],'EchoMaze');
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
function route(rows){const sy=rows.findIndex(r=>r.includes('S')),sx=rows[sy].indexOf('S');
  const q=[{x:sx,y:sy,path:[]}],seen=new Set([sx+','+sy]);
  for(const n of q){if(rows[n.y][n.x]==='E')return n.path;for(const [d,[dx,dy]]of Object.entries(dirs)){
    const x=n.x+dx,y=n.y+dy,key=x+','+y;if(!rows[y]?.[x]||rows[y][x]==='#'||seen.has(key))continue;
    seen.add(key);q.push({x,y,path:[...n.path,d]});}}
}
for(const [i,rows]of E.maps.entries())test('maze '+(i+1)+': independent path reaches exit and victory freezes movement',()=>{
  const path=route(rows);assert.ok(path?.length);const s=E.start(i);
  for(const [n,d]of path.entries())assert.equal(E.move(s,d),n===path.length-1?'won':'moved');
  assert.equal(s.won,true);assert.equal(s.steps,path.length);assert.equal(s.visited.size,path.length+1);
  const old=JSON.stringify(s);for(const d of Object.keys(dirs))assert.equal(E.move(s,d),'idle');
  assert.equal(E.emit(s,10000),false);assert.equal(JSON.stringify(s),old);
  const restart=E.start(i);assert.equal(restart.steps,0);assert.equal(restart.charges,3);assert.equal(restart.won,false);
});
test('echo charges, exact cooldown boundary and wall/invalid input do not consume steps',()=>{
  const s=E.start(0);assert.equal(E.move(s,'diagonal'),'idle');
  const wall=Object.keys(dirs).find(d=>{const[dx,dy]=dirs[d];return !s.rows[s.player.y+dy]?.[s.player.x+dx]||s.rows[s.player.y+dy][s.player.x+dx]==='#';});
  assert.ok(wall);assert.equal(E.move(s,wall),'wall');assert.equal(s.steps,0);
  assert.equal(E.emit(s,0),true);assert.equal(E.emit(s,E.duration-1),false);assert.equal(s.charges,2);
  assert.equal(E.emit(s,E.duration),true);assert.equal(E.emit(s,E.duration*2),true);assert.equal(E.emit(s,E.duration*3),false);assert.equal(s.charges,0);
});
