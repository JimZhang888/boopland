/* Recorded legal controls only. No entity/goal mutation is used by these routes. */
const E=require('./engine.js'),levels=require('./levels.js');
class Pilot{
 constructor(i){this.w=new E.World(levels[i]);this.actions=[];}
 act(type,data={}){this.actions.push({tick:this.w.tick,type,...data});if(type==='place'){const r=this.w.place(data.door,data.x,data.y);if(!r.ok)throw Error('place '+r.reason+' '+JSON.stringify(data)+' at '+JSON.stringify(this.w.player));}if(type==='grab'){if(!this.w.grab())throw Error('grab '+this.w.events.at(-1)?.reason+' player='+JSON.stringify(this.w.player)+' boxes='+JSON.stringify(this.w.boxes));}if(type==='jump')this.w.jump();if(type==='input')this.w.input={left:data.left||false,right:data.right||false};}
 run(n){for(let i=0;i<n&&!this.w.won;i++)this.w.step();}
 dir(n){if(this.w.input.left===(n<0)&&this.w.input.right===(n>0))return;this.act('input',{left:n<0,right:n>0});}
 go(x,max=1800){let n=0;while(!this.w.won&&n++<max){const b=this.w.player,dx=x-b.x;if(Math.abs(dx)<4&&Math.abs(b.vx)<18&&b.ground)break;const target=Math.max(-180,Math.min(180,dx*(b.ground?8:3)));this.dir(b.ground?(Math.abs(dx)<4?0:Math.sign(dx)):Math.sign(target-b.vx));this.run(1);}this.dir(0);this.run(20);if(n>=max)throw Error('go '+x+' stalled '+JSON.stringify(this.w.player));}
 place(d,x,y){this.act('place',{door:d,x,y});}
 grab(){this.act('grab');}
 pair(a,b){this.place(0,...a);this.place(1,...b);}
 boxTo(source,target){this.go(source-24);this.grab();this.dir(1);this.run(15);this.act('jump');this.go(target-35);this.dir(1);this.run(1);this.dir(0);this.grab();this.run(55);}
 finish(){this.act('jump');this.go(847);this.run(40);if(!this.w.won)throw Error('not won '+JSON.stringify(this.w.player)+' '+JSON.stringify(this.w.plates));return{level:this.w.level.id+1,ticks:this.w.tick,time:this.w.time,placements:this.w.placements,transfers:this.w.transfers,deaths:this.w.deaths,actions:this.actions,result:this.w.snapshot()};}
}
function solve(i){const p=new Pilot(i),v=i%6;
if(i<6){p.run(70);if(v===0){p.pair([410,440],[442,440]);return p.finish();}
if(v===1||v===2||v===4){p.pair([410,440],[442,440]);if(v===2){p.boxTo(175,660);p.go(280);p.go(231);p.grab();p.go(610);p.dir(1);p.run(15);p.act('jump');p.go(713);p.dir(1);p.run(1);p.dir(0);p.grab();p.run(60);}else p.boxTo(v===4?185:180,v===4?738:730);return p.finish();}
if(v===3){p.pair([410,440],[442,440]);p.go(550);p.pair([550,460],[800,296]);p.act('jump');while(p.w.transfers<2&&p.w.tick<2000)p.run(1);return p.finish();}
if(v===5){p.go(160);p.grab();p.pair([410,440],[442,440]);p.go(535);p.pair([535,460],[740,280]);p.act('jump');while(p.w.transfers<2&&p.w.tick<2000)p.run(1);p.go(690);p.place(1,442,440);p.go(706);p.dir(1);p.run(1);p.dir(0);p.grab();p.run(80);return p.finish();}
}else if(i<12){p.run(60);if(v===2||v===5){p.go(v===2?90:115);p.grab();}p.pair([278,460],[365,190]);p.go(165);p.dir(1);p.run(20);p.act('jump');p.run(20);p.dir(-1);p.run(90);p.dir(0);let n=0;while(p.w.transfers<1&&n++<220)p.run(1);if(!p.w.transfers)throw Error('no fling '+JSON.stringify(p.w.player));
if(v===2||v===5){ // Brake gently after launch so the crate can be left on its leaf.
 p.dir(-1);n=0;while(!p.w.player.ground&&n++<200)p.run(1);p.dir(0);p.run(50);const target=v===2?745:740;p.go(target-34);p.dir(1);p.run(1);p.dir(0);p.grab();p.run(70);
}return p.finish();
}else{p.run(70);p.pair([320,440],[350,440]);if(v===0||v===2||v===3){p.go(v===2?120:150);p.grab();p.go(470);if(v===3){p.pair([470,460],[740,320]);p.act('jump');while(p.w.transfers<2&&p.w.tick<2200)p.run(1);p.go(695);p.place(1,350,440);p.go(710);p.dir(1);p.run(1);p.dir(0);p.grab();p.run(70);}else{p.pair([620,440],[650,440]);p.go(710);p.dir(1);p.run(1);p.dir(0);p.grab();p.run(70);}return p.finish();}
if(v===1||v===4||v===5){const sources=v===5?[140,180]:[175,225];const targets=v===4?[485,745]:[710,765];for(let k=0;k<2;k++){if(k&&v!==4){p.place(1,350,440);p.place(0,650,440);p.go(380);p.go(400);p.pair([320,440],[350,440]);p.go(250);}if(v===5&&k===1){p.pair([250,460],[147,160]);const before=p.w.transfers;while(p.w.transfers===before&&p.w.tick<5000)p.run(1);p.grab();p.dir(1);p.run(180);p.go(280);p.pair([320,440],[350,440]);}else{p.go(sources[k]-24);p.grab();}p.dir(1);p.run(15);p.act('jump');p.go(440);if(v===4&&k===0){p.go(450);p.dir(1);p.run(1);p.dir(0);p.grab();p.run(60);p.go(380);p.go(250);continue;}if(v===4&&k===1){p.dir(1);p.run(15);p.act('jump');p.go(550);}p.pair([620,440],[650,440]);if(k&&v!==4){p.go(665);p.dir(1);p.run(10);p.act('jump');}p.go(targets[k]-35);p.dir(1);p.run(1);p.dir(0);p.grab();p.run(60);}return p.finish();}
}}
module.exports={Pilot,solve};
if(require.main===module){const fs=require('node:fs');let records=[],fail=[];for(let i=0;i<18;i++)try{const r=solve(i);records.push(r);console.log('PASS',i+1,r.time.toFixed(2),r.transfers,r.deaths);}catch(e){fail.push({level:i+1,error:e.message});console.log('FAIL',i+1,e.message);}fs.writeFileSync(__dirname+'/evidence/routes.json',JSON.stringify({method:'fixed-step legal input engine replay; no body/goal setters',records,fail},null,2));if(fail.length)process.exitCode=1;}






