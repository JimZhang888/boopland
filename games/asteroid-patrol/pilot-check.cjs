'use strict';
// Reproducible input-only pilot; never modifies combat state, enemies, score or health.
// This is a stress/calibration run, not a claim about human completion time.
const E = require('./engine.js');
const fs = require('node:fs');
const path = require('node:path');
const angleDiff = (a,b) => ((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;
const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
function aim(s) {
  const p=s.ship;
  const targets=[...s.rocks,...s.saucers];
  let target=null,priority=Infinity,threat=Infinity,away=0;
  for(const a of [...targets,...s.enemyBullets]) {
    const x=E.delta(p.x,a.x,s.width),y=E.delta(p.y,a.y,s.height),d=Math.hypot(x,y)-a.radius;
    const vx=a.vx-p.vx,vy=a.vy-p.vy;
    const closest=clamp(-(x*vx+y*vy)/(vx*vx+vy*vy||1),0,1.4);
    const approach=Math.hypot(x+vx*closest,y+vy*closest)-a.radius;
    if(approach<threat){threat=approach;away=Math.atan2(-y,-x);}
    if(a.type==='enemyBullet')continue;
    const urgency=d+Math.abs(angleDiff(p.angle,Math.atan2(y,x)))*75-(approach<40?180:0);
    if(urgency<priority){priority=urgency;target=a;}
  }
  if(!target)return {fire:true,turn:.2};
  let dx=E.delta(p.x,target.x,s.width),dy=E.delta(p.y,target.y,s.height);
  const flight=Math.hypot(dx,dy)/640;
  dx+=(target.vx-p.vx*.45)*flight;dy+=(target.vy-p.vy*.45)*flight;
  let heading=Math.atan2(dy,dx);
  const danger=threat<40&&p.invulnerable<=0&&p.shieldCooldown>0;
  if(danger)heading=away;
  const difference=angleDiff(p.angle,heading);
  return {
    turn:clamp(difference*7,-1,1),
    fire:Math.abs(difference)<.19,
    thrust:(danger&&Math.abs(difference)<1)||Math.hypot(p.vx,p.vy)<70&&Math.abs(difference)<.3,
    shield:p.invulnerable<.05&&threat<65,
    brake:false
  };
}
function fly(seed) {
  const s=E.createGame({seed,width:1400,height:720});
  const waves=[];
  while(s.phase==='playing'||s.phase==='intermission') {
    if(s.elapsed>2400)break;
    if(s.phase==='intermission') {
      waves.push({wave:s.wave,time:Math.round(s.elapsed),lives:s.lives,score:s.score});
      const upgrades=E.availableUpgrades(s);
      const choice=['cannon','shield','engine'].find(k=>upgrades.includes(k));
      E.chooseUpgrade(s,choice||'repair');
    } else E.advance(s,aim(s),1/30);
  }
  return {seed,phase:s.phase,wave:s.wave,elapsedSeconds:Math.round(s.elapsed),score:s.score,lives:s.lives,stats:s.stats,waves};
}
if(require.main===module) {
  const results=[2201,2202,2203,2204].map(fly);
  const out=process.env.PATROL_OUTPUT || path.join(__dirname,'verification');
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'pilot-report.json'),JSON.stringify(results,null,2)+'\n');
  console.log(JSON.stringify(results,null,2));
}
module.exports={fly};
