// Original sandlot batting game. Coordinates are in half strike zones, y positive down.
(function(root,make){
 const api=make();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.Diamond=api;
})(globalThis,function(){
 'use strict';
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 function random(seed){
   let x=seed>>>0;
   return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
 }
 // time to plate, horizontal spin, extra late drop, control, goal and fence in metres
 const clubs=[
   [1.42,.12,.20,.77,2,83],[1.24,.55,.30,.74,3,88],
   [1.17,.25,.85,.73,3,90],[1.09,.82,.66,.72,4,94],
   [1.02,.74,.95,.74,5,96],[.95,.95,1.03,.76,6,99]
 ];
 function start(level=0,seed=0,mode='match'){
   if(!clubs[level])throw RangeError('club');
   return {level,seed:seed>>>0,mode,outs:0,strikes:0,balls:0,bases:0,runs:0,hits:0,homers:0,
     fouls:0,swings:0,pitches:0,scored:0,streak:0,best:0,extra:null,over:false};
 }
 function pitch(s){
   if(s.over||s.extra)return null;
   const [pace,bend,fall,control,goal,fence]=clubs[s.level];
   const r=random(Math.imul(s.seed+31,347357)+Math.imul(1+s.pitches,266771)+s.level*97409);
   r();r();
   const teach=s.level===0&&!s.seed&&s.pitches<3;
   const type=teach?0:Math.floor(r()*(s.level===0?2:4));
   let x=(r()*2-1)*.9,y=(r()*2-1)*.9;
   // In practice all pitches can be hit. Two slow opening tosses make the timing legible.
   if(teach){x=[0,-.44,.58][s.pitches];y=[.05,-.41,.3][s.pitches]}
   else if(s.mode!=='practice'&&r()>control&&s.balls<3){
     const miss=(r()<.5?-1:1)*(1.24+r()*.21);
     if(r()<.5)x=miss;else y=miss;
   }else if(s.mode!=='practice'&&s.balls===3&&r()<.32)x=(r()<.5?-1:1)*1.3;
   const duration=teach?1.65:pace*[.94,1.10,1.06,1.21][type]*(.98+r()*.07);
   const spin=(type===1?1:type===2?.48:type===3?.68:.07)*(r()>.5?1:-1)*bend;
   const drop=(type===2?1:type===3?.65:.15)*fall;
   const shift=Math.floor(r()*3)-1;
   return {type,spin,drop,duration,x,y,goal,fence,shift,roll:r(),risk:r(),strike:Math.abs(x)<=1&&Math.abs(y)<=1};
 }
 function position(p,t){
   const z=clamp(t/p.duration,0,1.3);
   const kick=z*z*z*z;
   return {z,x:-.39*(1-z)+p.x*z+p.spin*(kick-z),
    y:-.68*(1-z)+p.y*z-1.35*z*(1-z)+p.drop*(kick-z)};
 }
 // Swing is made when the bat crosses (x,y). A small undercut adds elevation.
 function contact(p,swing){
   if(!swing)return {kind:p.strike?'called':'ball'};
   const {x,y,time}=swing;
   if(![x,y,time].every(Number.isFinite))throw TypeError('swing');
   const dt=time-p.duration,dx=x-p.x,dy=y-p.y;
   const lenience=.185+p.duration*.038;
   const distance=Math.hypot(dx,dy*1.22),error=dt/lenience;
   if(swing.bunt===true){
     // A deadened tap is easier to time. Steering into the unguarded lane takes precision.
     const angle=dx*68+error*11,loft=4;
     let kind='sacrifice';
     if(Math.abs(error)>1.04||distance>.95)kind='miss';
     else if(Math.abs(angle)>45)kind='foul';
     else if(Math.abs(dy)>.42)kind='out';
     else if(Math.abs(error)<.54&&Math.abs(dx)>=.24&&Math.abs(dx)<=.54&&dx*p.shift<=0)kind='hit';
     return {kind,dt,dx,dy,bases:1,sweet:0,metres:Math.round(19+9*Math.abs(dx)),angle,loft};
   }
   const angle=error*59+dx*22;
   const sweet=clamp(1-Math.abs(error)*.52-distance*.64,0,1);
   const loft=19+dy*60-Math.abs(error)*9;
   const metres=Math.round((17+sweet*102)*clamp(1-Math.abs(loft-27)/49,.26,1));
   let kind='hit',bases=1;
   if(Math.abs(dt)>lenience||distance>.87||sweet<=.045)kind='miss';
   else if(Math.abs(angle)>45)kind='foul';
   else if(metres>=p.fence&&loft>13){kind='homer';bases=4}
   else{
     const gap=Math.min(...[-30,0,30].map(a=>Math.abs(a+p.shift*7-angle)));
     // Three outfielders have publicly visible sectors. Nearby fly balls are caught.
     if((loft>=13&&metres>=42&&gap<5+Math.max(0,74-metres)*.11)||
        (metres<27&&Math.abs(angle)<33)||loft>55)kind='out';
     else if(metres>80&&gap>11)bases=3;
     else if(metres>=63&&gap>6)bases=2;
   }
   return {kind,bases,dt,dx,dy,sweet,metres,angle,loft};
 }
 const pop=x=>(x&1)+((x>>1)&1)+((x>>2)&1);
 function finish(n){
   n.best=Math.max(n.streak,n.best);
   n.over=n.mode==='practice'?n.pitches>=10:n.outs>=3||n.pitches>=36;
   if(n.over)n.extra=null;
   return n;
 }
 function play(s,swing){
   const p=pitch(s);
   if(!p)return null;
   const hit=contact(p,swing);
   let n={...s,pitches:s.pitches+1,swings:s.swings+Number(!!swing),scored:0};
   let event=hit.kind;
   if(event==='ball')n.balls++;
   if(event==='foul'){n.fouls++;if(n.strikes<2)n.strikes++}
   if(event==='miss'||event==='called')n.strikes++;
   if(n.strikes===3)event='strikeout';
   if(n.balls===4)event='walk';
   if(event==='walk'){
     let base=1;
     while(base<8&&(n.bases&base))base<<=1;
     if(base===8)n.scored=1;else n.bases|=base;
   }
   if(event==='sacrifice'){
     if(n.bases&&n.outs<2){
       n.scored=n.bases>>2;
       n.bases=(n.bases<<1)&7;
       n.strikes=n.balls=0;
       n.outs++;
     }else event='out';
   }
   if(event==='out'||event==='strikeout'){n.outs++;n.streak=0}
   if(event==='hit'||event==='homer'){
     n.hits++;n.streak++;if(event==='homer')n.homers++;
     const shifted=(n.bases<<hit.bases)|(1<<(hit.bases-1));
     n.scored=pop(n.bases)+1-pop(shifted);
     n.bases=shifted&7;
     if(n.bases&&event==='hit'&&n.mode!=='practice'){
       const chance=clamp(Math.round(29+hit.metres*.48+Math.abs(hit.angle)*.26),32,88);
       n.extra={chance,roll:p.risk,from:n.bases&4?4:n.bases&2?2:1};
     }
   }
   if(['out','strikeout','homer','walk','hit'].includes(event))n.strikes=n.balls=0;
   n.runs+=n.scored;
   return {next:finish(n),hit,event};
 }
 // Optional extra base for the leading runner. Choice is resolved once for this pitch.
 function run(s,go){
   if(!s.extra||s.over)return null;
   const {from,roll,chance}=s.extra;
   const n={...s,extra:null,scored:0};
   let event='hold';
   if(go){
     n.bases&=~from;
     if(roll*100<chance){
       event='safe';
       if(from===4){n.scored=1;n.runs++}else n.bases|=from<<1;
     }else{n.outs++;event='tagged'}
   }
   return {event,next:finish(n)};
 }
 return {clubs,start,pitch,position,contact,play,run,pop};
});
