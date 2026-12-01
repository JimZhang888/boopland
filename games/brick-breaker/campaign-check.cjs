/* Deterministic independent paddle controller; no state shortcuts or time gates. */
'use strict';
const E = require('./engine.js');
const assert = require('node:assert/strict');
const fs = require('node:fs');
function fold(x) { const span=706, period=span*2; const v=((x-7)%period+period)%period; return 7+(v<span?v:period-v); }
function run(seed,height) {
  const s=E.create({seed,height}), stages=[]; let retries=0, active=0, steps=0, last=0;
  while(s.status!=='won' && active<7200 && retries<20) {
    if(s.status==='ready') E.launch(s);
    if(s.status==='cleared') { stages.push({level:s.level,seconds:+(active-last).toFixed(2),hits:s.hits}); last=active; E.nextLevel(s); continue; }
    if(s.status==='lost') { retries++; E.retry(s); continue; }
    const incoming=s.balls.filter(b=>b.vy>0).map(b=>({b,time:(s.paddle.y-s.radius-b.y)/b.vy})).filter(v=>v.time>=0).sort((a,b)=>a.time-b.time)[0];
    if(incoming) {
      const b=incoming.b, impact=fold(b.x+b.vx*incoming.time);
      const target=s.bricks.filter(b=>b.hp>0).sort((a,b)=>Math.abs(a.x+a.w/2-impact)-Math.abs(b.x+b.w/2-impact))[Math.floor(s.levelTime/9)%Math.min(3,s.bricks.filter(b=>b.hp>0).length)];
      const angle=target?Math.atan2(target.x+target.w/2-impact,s.paddle.y-target.y):0;
      const aim=impact-Math.max(-.85,Math.min(.85,angle/1.14))*s.paddle.w/2;
      E.setPaddle(s,aim);
    } else if(s.powers.length) E.setPaddle(s,s.powers.reduce((a,b)=>a.y>b.y?a:b).x);
    else E.setPaddle(s,s.balls[0].x);
    E.advance(s,1/120); active+=1/120; steps++;
    assert.ok(s.balls.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.x>=6.99&&b.x<=713.01),'finite bounded balls');
  }
  if(s.status==='won')stages.push({level:24,seconds:+(active-last).toFixed(2),hits:s.hits});
  return {seed,height,status:s.status,levelsCompleted:stages.length,activeSeconds:+active.toFixed(2),retries,steps,stages};
}
const report=[run(20261201,900),run(7319,430)];
fs.writeFileSync(require('node:path').join(__dirname,'campaign-results.json'),JSON.stringify(report,null,2)+'\n');
for(const r of report) console.log(JSON.stringify({...r,stages:undefined}));
assert.ok(report.every(r=>r.status==='won'&&r.levelsCompleted===24),'all 24 levels must be reachable by actual paddle inputs');
