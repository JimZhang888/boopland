const{test}=require('node:test');const assert=require('node:assert/strict');const{closure}=require('./helpers.cjs');
function setup(){return closure('games/school-goalkeeper/game.js','  function drawShooter(kick)',
  '{makeKicks,verdict,newMatch,startShot,choose,tick,get state(){return {kicks,records,state,elapsed,dive};}}',{extra:{paint(){}}});}
test('goalkeeper exact save and graze windows include boundary milliseconds',()=>{
  const {api:E}=setup(),kick={zone:2,strike:1000};
  for(const [offset,type]of [[-391,'miss'],[-390,'tip'],[-261,'tip'],[-260,'save'],[145,'save'],[146,'tip'],[275,'tip'],[276,'miss']])assert.equal(E.verdict(kick,{zone:2,time:1000+offset}).type,type);
  assert.equal(E.verdict(kick,null).reason,'stood');assert.equal(E.verdict(kick,{zone:1,time:1000}).reason,'wrong');
  for(let i=0;i<50;i++){const kicks=E.makeKicks();assert.equal(kicks.length,10);assert.equal(new Set(kicks.slice(0,6).map(x=>x.zone)).size,6);assert.ok(kicks.every(x=>x.zone>=0&&x.zone<6));assert.notEqual(kicks[5].zone,kicks[6].zone);}
});
test('goalkeeper ten completed saves score once, ignores second dives and resets the match',()=>{
  const {api:E,document}=setup();E.newMatch();assert.equal(E.state.state,'ready');
  for(let k=0;k<10;k++){
    E.startShot();E.tick(0);const kick=E.state.kicks[k];let now=0;
    while(E.state.elapsed<kick.strike){now+=50;E.tick(now);}
    E.choose(kick.zone);const saved=JSON.stringify(E.state.dive);E.choose((kick.zone+1)%6);assert.equal(JSON.stringify(E.state.dive),saved);
    document.hidden=true;const elapsed=E.state.elapsed;E.tick(now+1000);assert.equal(E.state.elapsed,elapsed);document.hidden=false;
    while(E.state.state==='live'){now+=50;E.tick(now);}
    assert.equal(E.state.records.length,k+1);assert.equal(E.state.records[k].type,'save');E.tick(now+10000);assert.equal(E.state.records.length,k+1);
  }
  E.startShot();assert.equal(E.state.records.length,0);assert.equal(E.state.state,'live');assert.equal(E.state.elapsed,0);
});
