const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {create,sleep}=require('./browser-helper.cjs'),{decision}=require('./verify-agent.cjs'),{Engine}=require('./engine.js'),levels=require('./levels.js');
const out=path.join(__dirname,'evidence'),url='file:///D:/boopland/boopland/games/paper-timefight/index.html?lang=zh-CN';
(async()=>{
 const c=await create(),started=Date.now(),report={method:'Isolated headless Chrome; CDP mouse and keyboard. Read-only state guides automated actions. No unlock injection, teleport, health edits, or direct engine commands in the browser.',started:new Date().toISOString(),levels:[]};
 try{
  report.browser=await c.call('Browser.getVersion');await c.size(1280,720);await c.nav(url);await c.shot('campaign-first-entry');await c.click('#modalContent .primary');
  const frozen=(await c.state()).time;await c.aim(570,150);await sleep(600);assert.equal((await c.state()).time,frozen);
  for(let index=0;index<18;index++){
   let attempts=0,steps=0,states=[];
   while(attempts<4){
    let s=await c.state();assert.equal(s.index,index);if(s.state.status==='won')break;
    if(s.state.status==='dead'){attempts++;await sleep(600);await c.key('KeyR');continue;}
    if(steps++>450)throw Error('No route in level '+(index+1));
    const d=decision(s.state,index,attempts);await c.aim(d.aim.x,d.aim.y);
    const move=[];if(d.mx>.1)move.push('KeyD');if(d.mx<-.1)move.push('KeyA');if(d.my>.1)move.push('KeyS');if(d.my<-.1)move.push('KeyW');if(!move.length)move.push('ShiftLeft');
    for(const code of move)await c.down(code);
    if(d.action)await c.key({fire:'KeyF',guard:'Space',grab:'KeyE',throw:'KeyQ'}[d.action]);
    await sleep(155);for(const code of move)await c.up(code);await sleep(25);
    if([0,8,17].includes(index)&&steps===3)await c.shot('campaign-play-'+(index+1));
    if(steps%30===0){const debug=await c.state();console.log('level',index+1,'steps',steps,'world',debug.time.toFixed(2),'mode',debug.mode,'modal',debug.modal);if(debug.time===0){await c.shot('campaign-paused');throw Error('Input blocked: '+JSON.stringify(debug));}}
   }
   const s=await c.state();assert.equal(s.state.status,'won','level '+(index+1));await sleep(620);
   const restored=Engine.restore(levels,s.log);assert.equal(restored.status,'won');assert.equal(restored.frames.length,s.frames);
   assert.equal(await c.val("JSON.stringify(PaperFight.Engine.restore(PaperLevels,PaperTimeInspect().log).snapshot())===JSON.stringify(PaperTimeInspect().state)"),true,'same-browser deterministic replay');
   const entry={level:index+1,attempts:attempts+1,worldSeconds:s.time,stats:s.stats,steps,replayFrames:s.frames,replayMatches:true};report.levels.push(entry);fs.writeFileSync(path.join(out,'campaign-level-'+(index+1)+'.json'),JSON.stringify({entry,commands:s.log},null,2));console.log(JSON.stringify(entry));
   if([0,5,8,11,17].includes(index))await c.shot('campaign-clear-'+(index+1));
   if([0,8,17].includes(index)){
    const buttonIndex=index===17?2:3;await c.click('#modalContent .buttons button:nth-child('+buttonIndex+')');await sleep(300);assert.equal((await c.state()).mode,'replay');await c.shot('campaign-replay-'+(index+1));await c.click('#pause');await sleep(80);assert.equal((await c.state()).mode,'result');
   }
   if(index<17){await c.click('#modalContent .primary');assert.equal((await c.state()).index,index+1);}
  }
  report.saved=await c.val("localStorage.getItem('boopland-paper-timefight-v1')");fs.writeFileSync(path.join(out,'campaign-save.json'),report.saved);report.errors=c.errors();assert.deepEqual(report.errors,[]);report.completed=true;
 }catch(e){report.failure=e.stack;report.errors=c.errors();await c.shot('campaign-failure').catch(()=>{});console.error(e.stack);console.error(report.errors);process.exitCode=1;}
 finally{report.wallSeconds=(Date.now()-started)/1000;fs.writeFileSync(path.join(out,'browser-campaign.json'),JSON.stringify(report,null,2));await c.close();}
})();
