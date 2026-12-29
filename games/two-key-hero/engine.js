/* Deterministic combat. Seconds on a monotonic play clock; rendering never changes rules. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.HeroEngine=api;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const VERSION=1;
const TYPES={n:{hits:1},g:{hits:2},s:{hits:2},p:{hits:1},h:{hits:3},m:{hits:4}};
const PATTERNS=[
 'nNnNnnNNnNnNgGnNnNnNgGnNnN', 'nnNNnNnNggGGnNnN', 'nGnGNgNgngNGnNnN', 'gGnnNNgGnNgGnnNN',
 'nNnnNNgGnNgnNGnN', 'ggGGnNnNgGnNnnNN', 'nGNgngNGgGnnNNnN', 'nNgGngNGnNggGGmM',
 'nNsSnNssSSnNgGnN', 'sSnNsNnSgGsSnNnN', 'nNpPnNpPnNppPPnN', 'pPnNpGgPnpNPsSnN',
 'gGsSpPnNsGgSnNnN', 'ppPPsSnNgGppPPsS', 'sGsGpPpPsSnNgGnN', 'nPsGnpSGpPsSgGmM',
 'nNhHnNgGhHnNpPnN', 'hHsSpPnNhHggGGnN', 'pHsHnPhSnNsSpPhH', 'ssSShHppPPgGnNnN',
 'gHsPpGShnNhpPHsS', 'pPsShHgGppSShHnN', 'hGsPpShGnNsSpPhH', 'nNgGsSpPhHgGsSmM'
];
const DIFF={calm:{window:.62,late:.43,gap:1.18,hp:7},flow:{window:.48,late:.34,gap:1,hp:5},sharp:{window:.34,late:.27,gap:.89,hp:4}};
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let z=Math.imul(seed^seed>>>15,1|seed);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296;};}
function schedule(level,difficulty,mode,seed){
 const d=DIFF[difficulty],out=[];let at=3;const random=rng(seed);
 let chars=PATTERNS[level]||PATTERNS[0];
 if(mode==='practice')chars='nNgGsSpPhHmM'.repeat(100);
 else if(mode==='survival'){chars='nNgGnNsSpP';for(let i=0;i<1100;i++){const pool=i<20?'nnnggsp':i<60?'nnnggsspph':'nnggsspphhm';let c=pool[Math.floor(random()*pool.length)];chars+=random()<.5?c:c.toUpperCase();}}
 else if(level!==0)chars=chars.repeat(2);
 [...chars].forEach((c,i)=>{const type=c.toLowerCase(),hits=TYPES[type].hits,side=c===type?-1:1;
 out.push({id:i,type,side,at,center:at,step:0,hits,done:false,missed:false,lastHit:-99});
 // Multi-hit opponents own a reserved slot. Later chapters also have readable
 // opposite-side single-hit pairs: their windows overlap, never their deadlines.
 const next=chars[i+1],duet=mode==='campaign'&&level>=8&&i%4<2&&hits===1&&next&&TYPES[next.toLowerCase()].hits===1&&(next===next.toLowerCase()? -1:1)!==side;
 const base=mode==='practice'?2.5:level===0?2.15:duet?.60:1.28+(i%4===3?.32:0);
 at+=(base+(hits-1)*.95)*d.gap+(i%8===7?1.1:0);
 });return out;
}
// Rehearse the same approach and follow-up at the original cadence. Only
// practice runs can replace the schedule, never a scored stage or survival run.
function drill(options,origin,missAt){
 const wave=schedule(options.level,options.difficulty,origin,options.seed);
 const start=Math.max(0,Math.min(wave.length-5,missAt-2));
 const group=wave.slice(start,start+5);
 const last=group.at(-1),period=last.at-group[0].at+(last.hits-1)*.95+3;
 return Array.from({length:15},(_,id)=>{
  const e=group[id%5],at=3+e.at-group[0].at+Math.floor(id/5)*period;
  return {...e,id,at,center:at};
 });
}
class Run{
 constructor(options={}){this.options={level:Math.max(0,Math.min(23,options.level|0)),difficulty:DIFF[options.difficulty]?options.difficulty:'flow',mode:['campaign','practice','survival','tutorial'].includes(options.mode)?options.mode:'campaign',seed:Number.isInteger(options.seed)?options.seed:1729};this.d=DIFF[this.options.difficulty];this.focus=-1;
 if(this.options.mode==='practice'&&['survival','campaign'].includes(options.origin)&&Number.isInteger(options.missAt)&&options.missAt>=0&&options.missAt<1110){
   this.options.origin=options.origin;this.options.missAt=options.missAt;
   this.enemies=drill(this.options,options.origin,options.missAt);
 }else this.enemies=schedule(this.options.level,this.options.difficulty,this.options.mode,this.options.seed);
 if(this.options.mode==='tutorial'){this.enemies=schedule(0,'calm','practice',1).slice(0,6);this.enemies.forEach((e,i)=>{e.at=3+i*4;e.center=e.at;});}this.time=0;this.hp=this.d.hp;this.score=0;this.combo=0;this.maxCombo=0;this.hits=0;this.perfect=0;this.misses=0;this.kills=0;this.weapon=0;this.lastInput=-99;this.ended=false;this.won=false;this.events=[];this.history=[];this.index=0;this.duration=this.enemies.at(-1).at+(this.enemies.at(-1).hits-1)*.95+2;}
 get active(){return this.enemies.filter(e=>!e.done&&e.at-this.time<2.8&&e.at-this.time>-8);}
 side(e){return e.type==='s'||e.type==='m'?e.side*(e.step%2?-1:1):e.side;}
 open(e){return e.step?e.lastHit+.18:e.center-this.d.window-(this.weapon>0?.1:0);}
 close(e){return e.step?e.lastHit+.86:e.center+this.d.late;}
 emit(type,values={}){this.events.push({type,t:this.time,...values});if(this.events.length>60)this.events.shift();}
 damage(reason,side,id){this.focus=id??this.enemies.find(e=>!e.done)?.id??this.focus;this.misses++;this.combo=0;if(this.options.mode!=='practice'&&this.options.mode!=='tutorial')this.hp--;this.emit('miss',{reason,side});if(this.hp<=0){this.ended=true;this.emit('end');}}
 advance(t){if(this.ended||!Number.isFinite(t)||t<this.time)return;const end=Math.min(t,36000);for(const e of this.enemies){if(e.done)continue;if(this.close(e)<end-1e-8){this.time=this.close(e);e.done=true;e.missed=true;this.damage('late',this.side(e),e.id);if(this.ended)return;}else if(e.at>end+3)break;}this.time=end;this.index=this.enemies.findIndex(e=>!e.done);if(this.index<0&&!this.ended){this.ended=true;this.won=true;this.emit('end');}}
 press(side,t=this.time){if(side!==1&&side!==-1)return{result:'invalid'};this.advance(t);if(this.ended)return{result:'ended'};if(t-this.lastInput<.105-1e-8)return{result:'ignored'};this.history.push([t,side]);
 const available=this.enemies.filter(e=>!e.done&&this.time>=this.open(e)-1e-8&&this.time<=this.close(e)+1e-8);
 const target=available.find(e=>this.side(e)===side);
 // Tutorial time waits at the target. A mistaken attempt must not lock the
 // debounce clock at that frozen instant and prevent the corrective input.
 if(target||this.options.mode!=='tutorial')this.lastInput=t;
 if(!target){
  // A late press just after contact belongs to the already charged miss. Give
  // its correct explanation without charging a second, fictitious early miss.
  const justMissed=this.enemies.some(e=>e.missed&&this.side(e)===side&&this.time-this.close(e)<=.18+1e-8&&this.time>=this.close(e));
  if(justMissed){this.emit('miss',{reason:'late',side});return{result:'late'};}
  const ahead=this.enemies.find(e=>!e.done&&this.side(e)===side);const reason=available.length?'wrong':ahead&&ahead.step&&this.time<this.open(ahead)?'recover':'early';this.damage(reason,side);return{result:reason};}
 const center=target.step?target.lastHit+.42:target.center;const quality=Math.abs(this.time-center)<=.14+1e-8?'perfect':'hit';const armed=this.weapon>0;
 this.hits++;if(quality==='perfect')this.perfect++;this.combo++;this.maxCombo=Math.max(this.combo,this.maxCombo);this.score+=(quality==='perfect'?120:80)+Math.min(50,Math.floor(this.combo/5)*5)+(armed?20:0);if(armed)this.weapon--;
 target.lastHit=this.time;target.step++;const finished=target.step>=target.hits;
 this.emit('hit',{id:target.id,side,quality,kind:target.type,step:target.step,combo:this.combo,finished,armed});
 if(finished){target.done=true;this.kills++;if(this.kills%8===0){this.weapon=6;this.emit('weapon');}if(this.kills%12===0)this.emit('flourish');}else this.emit('follow',{side:this.side(target),kind:target.type});
 this.advance(this.time);return{result:quality,finished,enemy:target.id};
 }
 stars(){return this.ended&&this.won?this.misses===0&&this.perfect/Math.max(1,this.hits)>=.65?3:this.misses<=2?2:1:0;}
 snapshot(){return{version:VERSION,options:this.options,time:this.time,history:this.history};}
 static restore(value){if(!value||value.version!==VERSION||!Array.isArray(value.history)||value.history.length>30000||!Number.isFinite(value.time)||value.time<0||value.time>36000)throw Error('invalid save');const r=new Run(value.options);let prev=0;for(const a of value.history){if(!Array.isArray(a)||a.length!==2||!Number.isFinite(a[0])||a[0]<prev||a[0]>value.time||(a[1]!==1&&a[1]!==-1))throw Error('invalid input');r.press(a[1],a[0]);prev=a[0];}r.advance(value.time);r.events=[];return r;}
}
return{Run,TYPES,PATTERNS,DIFF,schedule,VERSION};});
