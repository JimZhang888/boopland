
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');

// Number of powered wheels and their radius. Brake just inside the goal.
const demos=[[1,32],[1,24],[2,32],[1,24],[2,40],[2,32],[1,24],[1,24],[2,32],[2,40],[1,24],[2,24]];
test('all optional medals are achievable on physical builds within budget',()=>{
  demos.forEach(([motors,r],i)=>{
    const parts=E.example();
    parts[1].r=parts[2].r=r;
    if(motors===1)parts[2].type='wheel';
    if(i===5)for(const y of [404,364]){
      parts.push({type:'beam',id:parts.length+1,x:340,y:(y+424)/2,
        len:Math.hypot(120,424-y),a:Math.atan2(424-y,120)});
    }
    assert.ok(E.validParts(parts));
    assert.ok(parts.reduce((n,p)=>n+E.cost(p),0)<=E.levels[i].budget);
    const s=new E.Simulation(parts,i);
    assert.equal(E.medal(i,parts,s),false);
    for(let n=0;n<3600&&s.status==='run';n++){
      s.drive=s.cab.position.x<E.levels[i].goal+8?1:0;
      s.brake=!s.drive;
      s.power=1;
      s.step();
    }
    assert.ok(E.medal(i,parts,s),'level '+(i+1));
  });
});
