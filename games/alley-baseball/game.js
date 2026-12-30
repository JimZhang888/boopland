(() => {
'use strict';
const $=id=>document.getElementById(id), B=Diamond, t=(k,v)=>BooplandI18n.t('alley.'+k,v);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), tr=(id,x,y,z=1)=>set(id,'transform',`translate(${x} ${y}) scale(${z})`);
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
// Draw the home team in separate layers so the bat can meet the exact point of contact.
$('pitch').innerHTML=`
<defs>
 <linearGradient id="maple" x2="0" y2="1"><stop stop-color="#b87640"/><stop offset=".32" stop-color="#ffe0a0"/><stop offset=".66" stop-color="#efb669"/><stop offset="1" stop-color="#c28a4e"/></linearGradient>
 <linearGradient id="jersey" x2=".4" y2="1"><stop stop-color="#fffef3"/><stop offset="1" stop-color="#e8d7ad"/></linearGradient>
 <linearGradient id="denim" x2=".2" y2="1"><stop stop-color="#95bdb8"/><stop offset="1" stop-color="#457578"/></linearGradient>
 <linearGradient id="fur" x2=".3" y2="1"><stop stop-color="#f7bd70"/><stop offset=".54" stop-color="#ffd89c"/><stop offset="1" stop-color="#fff3cf"/></linearGradient>
 <radialGradient id="hide" cx=".32" cy=".24" r=".79"><stop stop-color="#fffef9"/><stop offset=".67" stop-color="#fff9ec"/><stop offset="1" stop-color="#e3c7a9"/></radialGradient>
 <radialGradient id="clay"><stop stop-color="#edc598"/><stop offset=".82" stop-color="#f0ceaa"/><stop offset="1" stop-color="#f4d8b3" stop-opacity="0"/></radialGradient>
 <radialGradient id="grass" cx=".51" cy=".12" r=".92"><stop stop-color="#c3d2ae"/><stop offset=".9" stop-color="#dae2bb" stop-opacity=".82"/><stop offset="1" stop-color="#dae2bb" stop-opacity="0"/></radialGradient>
 <g id="ballArt" stroke="#83563d" stroke-width="1.15">
  <circle r="18" fill="url(#hide)"/>
  <path d="M-16 -8Q-4 -3 -9 15M9 -15Q4 2 16 8" stroke="#ae483e" fill="none" stroke-width=".8"/>
  <path d="M-15 -5l2 -4m1 7 3 -4m-3 7 5 -3m-4 6 5 -1m-5 4 5 1m-6 2 4 2M7 -12l4 2m-5 1 5 1m-5 2 5 1m-5 3 5 -1m-4 5 5 -2m-3 5 4 -3m-1 6 3 -3" stroke="#c45645" fill="none"/>
 </g>
 <g id="player" stroke="#855333" stroke-width="1.55" fill="url(#fur)">
  <path d="M45 141Q16 158 10 133Q6 117 16 117Q23 115 25 129Q27 138 43 127Z"/>
  <path d="M11 126l12 -5m-9 15 11 -5m-4 14 9 -9" stroke="#cc8244" stroke-width="4"/>
  <path d="M38 131Q39 153 20 173L38 183 62 155 88 183 107 172 79 132Z" fill="url(#jersey)"/>
  <path d="M41 145l-15 23m49 -19 19 24" stroke="#bc9673" stroke-width="1"/>
  <path d="M26 158l20 11 -12 15 -17 -8ZM78 169l19 -12 10 16 -19 9Z" fill="url(#denim)"/>
  <path d="M18 171q-11 7 -9 19 11 4 36 0 6 -7 -6 -11L33 180ZM83 179l18 -10q7 7 16 6 9 0 9 12 -12 5 -34 5Z" fill="#c76749"/>
  <path d="M10 186l35 1m45 1 36 -5" stroke="#ffe9bb" stroke-width="4"/>
  <path d="M29 178l-4 4m9 -2 -3 3m73 -9 -6 5m11 -3 -5 5" stroke="#fff3ca"/>
  <path d="M36 90Q45 87 80 93L90 135Q67 147 29 136L32 112Z" fill="url(#jersey)"/>
  <path d="M31 131q28 9 57 -2l1 7q-24 11 -60 1Z" fill="#765841"/>
  <path d="M39 95q23 22 40 0M32 125q16 7 23 5M74 105l5 23" stroke="#447774" stroke-width="2"/>
  <path d="M43 110q9 2 18 0l-14 17" stroke="#be6046" stroke-width="4" fill="none"/>
  <path d="M21 55Q12 38 18 19Q31 22 41 33Q59 26 80 29L102 9Q110 17 104 47Q112 52 114 69L118 71L114 76L118 79Q108 102 66 102Q31 103 19 83L13 81L18 77L12 74L18 71Z"/>
  <path d="M66 93q4 -20 23 -18 9 4 16 -7 8 -6 10 4l-3 5 4 2q-12 20 -50 21Z" fill="#fff4dc" stroke="none"/>
  <path d="M21 63l14 4 -14 3m2 4 12 0 -8 6m45 -31 -4 14 -5 -11m18 -6 -4 10 -5 -8" fill="#d68a48" stroke="none"/>
  <path d="M45 58Q29 80 14 52Q5 29 14 21Q22 18 42 35Z"/>
  <path d="M31 54Q17 47 19 30Q25 33 35 43" fill="#eba284" stroke-width="1"/>
  <path d="M16 32Q20 3 56 4Q92 -1 101 37L94 49Q51 45 42 60L38 51Q33 33 16 32Z" fill="url(#denim)"/>
  <path d="M17 31Q34 30 42 54Q64 36 98 42M55 5Q67 15 60 43M51 5Q32 9 31 35" stroke="#345d5d" fill="none" stroke-width="1" stroke-dasharray="2 2"/>
  <path d="M59 41Q87 34 112 32Q126 31 126 38Q119 46 90 48L62 46Z" fill="#3d6c6c"/>
  <path d="M64 42Q98 35 120 35" stroke="#9dc3b7" stroke-width="2"/>
  <ellipse cx="53" cy="5" rx="7" ry="3.5" fill="#c8674a"/>
  <path d="M77 16l6 5 8 -2 -2 7 4 5 -8 -1 -5 5 -1 -7 -6 -4 7 -2Z" fill="#ffe9a8" stroke="#365858" stroke-width=".8"/>
  <ellipse cx="54" cy="78" rx="10" ry="5" fill="#ed9775" opacity=".65" stroke="none"/>
  <path d="M49 80l2 -5m3 5 2 -5m3 4 1 -4M37 83L15 88M39 87L24 95M109 81l16 -4m-16 8 14 1" stroke-width="1.05" fill="none"/>
  <path d="M67 60l10 2m23 -6 -5 3" stroke-width="2.2"/>
  <g fill="#593e2d" stroke="none"><ellipse cx="75" cy="71" rx="4" ry="6"/><ellipse cx="101" cy="66" rx="3.2" ry="5"/><path d="M88 76Q93 72 98 75Q94 84 88 76"/></g>
  <path d="M93 79q-1 9 -10 5m10 -5q6 6 9 1" fill="none"/>
  <path d="M76 69v1M102 64v1" stroke="white" stroke-width="2.5"/>
 </g>
 <g id="wood" stroke="#854f2d" stroke-width="1.6">
  <path d="M-19 -4Q30 -4 73 -8L163 -13Q178 -14 178 0Q178 13 166 13L92 9Q41 4 -19 4Z" fill="url(#maple)"/>
  <path d="M50 0q81 -6 106 -4 -21 3 -66 4m-7 4 67 3m4 -15 9 1" stroke="#b97745" stroke-width="1.1"/>
  <path d="M-19 -4h44v8h-44Z" fill="#8f6548"/>
  <path d="M-17 4l4 -8m3 8 4 -8m4 8 4 -8m3 8 4 -8m3 8 4 -8m3 8 4 -8" stroke="#fae4b7"/>
  <path d="M-20 -9q-8 1 -5 17l7 1q4 -11 -2 -18Z" fill="#d69b5d"/>
  <path d="M133 -10l-1 21m6 -21 -1 21" stroke="#a54c37" stroke-width="2.6"/>
  <path d="M167 -11Q181 -1 167 11" fill="none" stroke-width="1"/>
 </g>
 <g id="paws" fill="url(#jersey)" stroke="#845439" stroke-width="1.6">
  <path d="M40 103Q25 119 43 127Q64 134 81 124L75 109 54 110Z"/>
  <path d="M61 111l3 17m4 -19 2 18" stroke="#497977" stroke-width="2"/>
  <path d="M71 116q0 -14 10 -12 10 1 8 14 0 14 -12 10 -9 -2 -6 -12ZM89 115q0 -15 10 -13 11 1 7 15 0 11 -10 9 -7 0 -7 -11Z" fill="url(#fur)"/>
  <path d="M74 108l1 8m4 -9v9m15 -11v9m5 -9v8" stroke-width="1"/>
 </g>
 <g id="pitcher" stroke="#745641" stroke-width="1.3">
  <path d="M-14 19l-8 21h10L0 26l13 14h11L12 19Z" fill="url(#jersey)"/>
  <path d="M-20 34q-13 2 -6 9h14v-7ZM10 36l4 7h14q3 -10 -18 -7Z" fill="#976546"/>
  <path d="M-12 4Q-20 9 -16 22Q0 28 16 22L11 3Z" fill="var(--cap,#bf6347)"/>
  <path d="M-4 9l3 13M-12 18l9 1" stroke="#ffe2b0"/>
  <circle cx="-17" cy="-14" r="8" fill="#b78156"/><circle cx="17" cy="-14" r="8" fill="#b78156"/>
  <path d="M-20 -8Q-17 -23 6 -19Q22 -19 22 -3Q19 12 0 11Q-22 11 -20 -8Z" fill="#d7a46d"/>
  <ellipse cx="1" cy="3" rx="9" ry="6" fill="#ffe6bd" stroke="none"/>
  <path d="M-9 -4v2m18 -2v2M-1 1h4" stroke="#56392d" stroke-width="3"/>
  <path d="M-19 -13Q-15 -32 7 -27Q22 -24 19 -12L14 -10 -16 -9Z" fill="var(--cap,#bf6347)"/>
  <path d="M-14 -13Q-1 -15 17 -12Q24 -6 9 -7L-10 -8Q-23 -8 -14 -13Z" fill="var(--cap,#bf6347)"/>
  <path d="M-3 -24l6 5m-1 -5 -5 5" stroke="#ffeab5" stroke-width="2"/>
  <path d="M9 20Q1 5 9 7L13 12Q10 -4 16 1L19 6Q28 -4 26 13Q23 26 9 20Z" fill="#a9774c"/>
  <path d="M15 17l1 -7m4 7 3 -10" stroke="#ebc485"/>
 </g>
</defs>
<path d="M12 141Q134 -55 382 99L397 140 230 387Z" fill="url(#grass)"/>
<path d="M13 136Q131 -48 383 105" stroke="#7b9372" stroke-width="3.4" stroke-dasharray="14 3"/>
<path d="M13 131Q131 -53 383 100" stroke="#7c8e6c"/>
<text id="fence" x="195" y="21" font-size="12" fill="#5a714c" text-anchor="middle"></text>
<path d="M13 136L230 378 383 105" stroke="#fffdf6" stroke-width="5"/>
<path d="M13 136L230 378 383 105" stroke="#bba37e" stroke-width=".8"/>
<ellipse cx="214" cy="132" rx="86" ry="26" fill="url(#clay)"/>
<path d="M191 137l51 -1m-62 4 26 -1m34 2 10 -.5" stroke="#ac8256" opacity=".45"/>
<g id="fielders"></g>
<g id="thrower" transform="translate(214 95)">
 <use href="#pitcher"/>
 <g id="arm"><path d="M-11 11Q-26 19 -31 -7" stroke="#9e6c44" stroke-width="8"/><circle cx="-31" cy="-6" r="6" fill="#e3ac73" stroke="#916037"/><use id="held" href="#ballArt" transform="translate(-33 -10) scale(.34)"/></g>
</g>
<ellipse cx="186" cy="344" rx="222" ry="57" fill="url(#clay)" opacity=".8"/>
<path d="M34 371l69 1m-48 5 21 1m225 -15l45 -6m-40 12l21 -3m-209 -16l28 -6m7 28 20 -2" stroke="#c09a69" stroke-width="1.35"/>
<path d="M193 359l74 -1 6 16 -43 15 -43 -14Z" fill="url(#jersey)" stroke="#8e7352" stroke-width="1.6"/>
<path d="M197 363l67 -1 4 10 -38 13 -38 -11Z" stroke="#bea482" stroke-dasharray="3 3"/>
<g id="box">
 <path d="M143 189Q217 187 317 189L317 341Q239 343 143 341Z" fill="#fffdf5" fill-opacity=".77" stroke="#4e7367" stroke-width="2.6"/>
 <path d="M201 189v152m58 -152v152M143 240h174M143 290h174" stroke="#7a947f" stroke-dasharray="4 5"/>
</g>
<g id="batter" transform="translate(5 180) scale(.94)">
 <ellipse cx="68" cy="191" rx="60" ry="6" fill="#876a45" opacity=".18"/>
 <use id="body" href="#player"/>
 <g id="swing"><use href="#wood"/></g>
 <use href="#paws"/>
</g>
<g id="aim" stroke="#4f6058" stroke-width="1.6"><circle r="13"/><path d="M-18 0h11M7 0h11M0 -18v11M0 7v11"/></g>
<g id="guide">
 <circle id="spot" r="20" fill="#fffbec" fill-opacity=".82" stroke-width="2.5" stroke-dasharray="4 4"/>
 <circle id="ring" stroke-width="3"/>
 <g id="lanes" stroke="#76572b" stroke-width="2" fill="#fedc87">
   <path id="pull" d="M-58 0l12 -11v6h10v10h-10v6Z"/>
   <path id="push" d="M58 0l-12 -11v6H36v10h10v6Z"/>
 </g>
 <path id="mark" d="M-5 0H5M0 -5V5" stroke-width="2"/>
</g>
<path id="trace" stroke="#a45734" stroke-dasharray="3 6" stroke-width="2.5"/>
<g id="streak"></g>
<g id="pop" stroke="#c96836" stroke-width="2.2" fill="#ffdc70">
 <path d="M-46 -2l21 -5 -15 -26 28 14 11 -29 10 29 29 -14 -14 26 24 8 -23 8 12 25 -25 -12 -10 24 -9 -24 -28 13 12 -25Z"/>
</g>
<g id="ball"><use href="#ballArt"/></g>
<g id="meter">
 <path d="M27 406L373 406" stroke="#c5b699" stroke-width="8"/>
 <rect id="zone" x="0" y="399" width="1" height="14" fill="#8ab19b" rx="5" stroke="#4b735c"/>
 <path d="M300 396v20" stroke="#385e50" stroke-width="3"/>
 <path id="ideal" fill="#f6cc68" stroke="#84553a" d="M288 406l12 -10 12 10 -12 10Z"/>
 <path id="needle" d="M0 398l7 8 -7 8 -7 -8Z" fill="#bb5434" stroke="#723d2c" stroke-width="2"/>
</g>`;

// Only save the inputs. Rebuild both the score and every replay through the same rules.
const key='boopland:alley-baseball:1';
const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
  merge(next, other, before) {
    const a = next.book, b = other.book;
    if (!b || !Array.isArray(b.best) || b.best.length !== 6) return;
    a.best = a.best.map((v,i) => valid(b.best[i],36) ? Math.max(v,b.best[i]) : v);
    for (const k of ['long','practice','streak']) if (valid(b[k])) a[k] = Math.max(a[k],b[k]);
    for (const k of ['hr','safe']) if (valid(b[k]))
      a[k] = Math.min(1e6, b[k] + Math.max(0, a[k] - (before.book?.[k] || 0)));
  }
});
let book={best:[0,0,0,0,0,0],hr:0,long:0,safe:0,practice:0,streak:0},stored=true;
let s=B.start(window.BooplandFeed?.pick(6) ?? 0),history=[],last=null,phase='ready',panel='',paused=false,clock=0,prev=0,raf=0;
let bunting=false;
let p=B.pitch(s),aim=null,replay=null,reviewFrom='',hitPhase='',inputLock=0;
const practice=()=>s.mode==='practice', goal=()=>B.clubs[s.level][4];
const won=()=>!practice()&&s.runs>=goal(), complete=()=>s.over||won();
const valid=(v,cap=1e6)=>Number.isSafeInteger(v)&&v>=0&&v<=cap;
function save(){
 try{
  tabSave.setItem(key,JSON.stringify({book,level:s.level,mode:s.mode,seed:s.seed,
   inputs:history.map(e=>[e.swing,e.go])}));
  stored=true;
 }catch{stored=false}
}
function shot(swing){
 const a=B.play(s,swing);
 last={pitch:B.pitch(s),swing,hit:a.hit,event:a.event,scored:a.next.scored,go:null};
 history.push(last);
 s=a.next;
}
function run(go){
 const a=B.run(s,go);
 last.go=go;last.run=a.event;last.scored+=a.next.scored;s=a.next;
}
function load(){
 try{
  const data=JSON.parse(tabSave.getItem(key));
  if(!data)return;
  const b=data.book;
  if(Array.isArray(b?.best))book.best=book.best.map((n,i)=>valid(b.best[i],36)?b.best[i]:n);
  for(const k of ['hr','long','safe','practice','streak'])if(valid(b?.[k]))book[k]=b[k];
  if(!valid(data.level,5)||!valid(data.seed,4294967295)||!['match','practice'].includes(data.mode)||
   !Array.isArray(data.inputs)||data.inputs.length>36)return;
  s=B.start(data.level,data.seed,data.mode);
  for(const [v,g] of data.inputs){
   if(complete()||(v!==null&&(!v||Math.abs(v.x)>4||Math.abs(v.y)>4||v.time<0||v.time>3)))throw Error();
   shot(v);
   if(g!==null){
    if(typeof g!=='boolean'||!s.extra||complete())throw Error();
    run(g);
   }
  }
 }catch{
  s=B.start();last=null;history=[];
 }
}
function updateBook(){
 if(practice())book.practice=Math.max(book.practice,s.hits);
 else book.best[s.level]=Math.max(book.best[s.level],s.runs);
 book.streak=Math.max(book.streak,s.best);
 if(last.event==='homer')book.hr++;
 if(['homer','hit'].includes(last.event))book.long=Math.max(book.long,last.hit.metres);
 save();
}
const show=(id,on)=>$(id).style.display=on?'':'none';
function set(id,k,v){
 const node=$(id);
 if(node.getAttribute(k)!==String(v))node.setAttribute(k,v);
}
const pt=v=>[230+87*v.x,265+76*v.y];
function field(q){
 $('pitch').style.setProperty('--cap',['#bf6347','#567f9a','#8d7669','#a47e34','#6f8366','#916285'][s.level]);
 $('fence').textContent=q.fence+' m';
 $('fielders').innerHTML=[-30,0,30].map(a=>{
   const x=202+(a+7*q.shift)*3.85,y=44+Math.pow((x-202)/20,2)*.95;
   return `<g transform="translate(${x} ${y}) scale(.42)"><ellipse cy="42" rx="34" ry="7" fill="#8e9f79"/><use href="#pitcher"/></g>`;
 }).join('');
 const w=273*(.185+q.duration*.038)/q.duration;
 set('zone','x',300-w);set('zone','width',2*w);
 tr('guide',...pt(q));
 show('pull',q.shift>=0);show('push',q.shift<=0);
 set('guide','stroke',q.strike?'#35735d':'#a74f32');
 set('mark','transform',q.strike?'':'rotate(45)');
 $('streak').innerHTML=Array.from({length:5},(_,i)=>`<circle id="tail${i}" fill="#d39a5a" opacity="${.38-.065*i}"/>`).join('');
}
function pose(x,y,prog){
 const a=Math.atan2(y-289,x-89)*180/Math.PI;
 const length=clamp(Math.hypot(x-89,y-289)/139,.53,2);
 const u=motion?Math.min(1,prog/.083):1;
 const follow=motion?clamp((prog-.18)/.24,0,1):0;
 const ang=-126+(a+126)*Math.sin(Math.PI/2*u)+follow*16;
 set('swing','transform',`translate(89 116) rotate(${ang}) scale(${.722+u*(length-.722)} 1)`);
 set('body','transform',`rotate(${u*4} 60 140)`);
}
function stand(){
 pose(230,265,0);
 if(!motion)set('swing','transform','translate(89 116) rotate(-126) scale(.722 1)');
 set('body','transform','');
 set('arm','transform','');show('held',true);
 for(const id of ['ball','pop','streak','guide','trace','aim'])show(id,false);
 tr('needle',27,406);
}
function ready(){
 phase='ready';p=B.pitch(s);aim=null;replay=null;clock=0;
 field(p);stand();
 if(!history.length&&(!s.level||practice())){
  show('guide',true);set('ring','r',32);set('guide','opacity',.8);
 }
 ui();
}
// Perspective: near the plate the ball slows in screen space so the ring and ball meet.
function locate(q,time){
 const v=B.position(q,time),z=clamp(v.z,0,1),blend=Math.min(1,z*1.5);
 return [181+49*z+(v.x+.39*(1-z))*87,85+180*(1-(1-z)**2)+(v.y+.68*(1-z))*76*blend];
}
function flight(q,time){
 const v=clamp(time/q.duration,0,1),r=.34+.69*v*v;
 const [x,y]=locate(q,clamp(time,0,q.duration)), dt=time-q.duration;
 set('ball','transform',`translate(${x} ${y}) scale(${r}) rotate(${motion?time*(q.spin<0?-425:425):0})`);
 show('held',false);show('ball',true);
 if(motion)set('arm','transform',`rotate(${-128*Math.min(1,time*4)} -11 11)`);
 show('guide',true);show('streak',motion);
 const reveal=practice()?0:[0,.12,.22,.30,.38,.45][s.level];
 set('guide','opacity',clamp((v-reveal)*8,0,1));
 set('ring','r',Math.max(12,20-62*dt));
 set('ring','stroke',Math.abs(dt)<.1?'#bf712c':'currentColor');
 set('ring','stroke-width',Math.abs(dt)<.1?4:1.6);
 for(let i=0;motion&&i<5;i++){
  const [tx,ty]=locate(q,Math.max(0,Math.min(time,q.duration)-(i+1)*.042));
  tr('tail'+i,tx,ty);set('tail'+i,'r',r*(14-i*2.3));
 }
 tr('needle',clamp(27+time*273/q.duration,27,373),406);
}
function impact(e,time){
 const h=e.hit,q=e.pitch;
 const [x,y]=pt(q),[a,b]=pt(e.swing||q);
 const hit=['hit','out','homer','foul','sacrifice'].includes(h.kind);
 const u=motion?clamp((time-.13)/.65,0,1):1;
 show('pop',hit&&time<.33&&motion);tr('pop',x,y,.8+u);
 show('guide',true);show('held',false);show('ball',true);show('streak',false);
 set('guide','opacity',.8);set('ring','r',20);set('ring','stroke-width',1.5);
 set('ring','stroke',q.strike?'#35735d':'#a74f32');
 tr('needle',clamp(300+(h.dt||0)*273/q.duration,27,373),406);
 if(e.swing){
  pose(a,b,e.swing.bunt?.085:time);tr('aim',a,b);show('aim',time>.24);
 }
 if(!hit){tr('ball',x,y);return}
 const endX=clamp(202+3.85*h.angle,12,388);
 const endY=h.kind==='homer'?12:clamp(345-302*h.metres/q.fence+(endX-202)**2/670,48,355);
 const cx=(x+endX)/2,cy=Math.max(-42,Math.min(y,endY)-Math.max(0,h.loft)*2);
 const midX=x+(cx-x)*u,midY=y+(cy-y)*u;
 const bx=(1-u)*midX+u*((1-u)*cx+u*endX), by=(1-u)*midY+u*((1-u)*cy+u*endY);
 show('trace',true);
 set('trace','d',`M${x} ${y}Q${midX} ${midY} ${bx} ${by}`);
 tr('ball',bx,by,1.13-.72*u);
}
function score(){
 $('round').textContent=practice()?t('hits'):t('round',{n:s.level+1});
 $('runs').textContent=practice()?s.hits+' / 10':s.runs+' / '+goal();
 for(const [k,max,color] of [['balls',4,'#527b62'],['strikes',3,'#c18a34'],['outs',3,'#b74d32']]){
  const v=s[k];
  $(k).innerHTML=Array.from({length:max},(_,i)=>`<i style="${i<v?'background:'+color+';border-color:'+color:''}"></i>`).join('');
  $(k).setAttribute('aria-label',v+' / '+max);
  if(practice()&&k==='outs')$(k).textContent=v;
 }
 let list=[];
 for(let i=1;i<=3;i++){
  const occupied=s.bases&(1<<(i-1));
  if(occupied)list.push(i);
  set('base'+i,'fill',occupied?'#dc8640':'#fffef6');
  set('base'+i,'stroke-width',occupied?3:1);
 }
 set('bases','aria-label',t('bases')+' '+(list.join(', ')||'—'));
}
function el(tag,text,cls=''){
 const a=document.createElement(tag);a.textContent=text;a.className=cls;return a;
}
function button(text,fn,cls='',id=''){
 const b=el('button',text,cls);b.id=id;
 if(fn)b.onclick=fn;else b.disabled=true;
 return b;
}
const eventName=e=>t(e.event==='hit'?'hit'+e.hit.bases:e.event);
function detail(e){
 const h=e.hit;
 let msg='';
 if(e.swing){
   const dt=Math.round(h.dt*1000);
   msg=(Math.abs(dt)<30?t('perfect'):t(dt<0?'early':'late')+' '+Math.abs(dt)+' ms');
   if(h.kind!=='miss')msg+=' · '+h.metres+' m';
   else if(Math.abs(dt)<180)msg+=' · '+t('off');
 }else msg=t(e.pitch.strike?'watch':'goodEye');
 if(e.run)msg+=' · '+t(e.run);
 if(e.scored&&!practice())msg+=' · +'+e.scored;
 return msg;
}
function hint(e){
 const h=e.hit;
 if(e.swing?.bunt)return t('buntTip');
 if(!e.swing)return t(e.pitch.strike?'aim':'goodEye');
 if(!e.pitch.strike&&h.kind==='miss')return t('take');
 if(h.kind==='out')return t(h.metres<27?'off':'gap');
 if(h.kind==='miss')return t(Math.abs(h.dt)>.17?'timing':'off');
 if(h.kind==='foul')return t('foulRule');
 if(e.event==='hit')return t('lift');
 return t('power');
}
function pitchLabel(q){
 return t('type'+q.type)+' '+(Math.abs(q.spin)>.06?(q.spin<0?'↙':'↘'):'↓')+' · '+q.duration.toFixed(2)+' s';
}
function toggleBunt(){
 if(panel||phase==='replay'||paused||complete()||s.extra)return;
 bunting=!bunting;ui();$('pitch').focus({preventScroll:true});
}
function ui(){
 score();
 const act=$('actions'),live=phase==='flight',slow=phase==='replay',done=phase==='impact',first=!history.length;
 const bunt=button('B · '+t('bunt'),toggleBunt,'','bunt');
 bunt.setAttribute('aria-pressed',bunting);
 show('lanes',slow?!!replay?.swing?.bunt:live||!done?bunting:!!last?.swing?.bunt);
 const next=button(t(first?'start':'next'),begin,'primary','start');
 const pause=$('pause');
 pause.disabled=slow;pause.onclick=()=>open('pause');
 const btns=[$('levels'),$('practice'),$('records')];
 btns.forEach(b=>b.disabled=live||slow);
 $('help').disabled=slow;
 const number=$('number'),title=$('result'),msg=$('message');
 number.textContent='#'+(history.length+Number(!done&&!slow))+' / '+(practice()?10:36);
 if(slow){
   title.textContent=t('slow')+' ×0.4';number.textContent='#'+(history.indexOf(replay)+1);
   msg.textContent=eventName(replay)+' · '+detail(replay);
   act.replaceChildren(button(t('close'),endReplay,'primary'));return;
 }
 if(live){
  title.textContent=pitchLabel(p);
  msg.textContent=t(bunting?'buntTip':'timing');
  act.replaceChildren(button(t('wait'),null,'live','wait'),bunt,button(t('pass'),()=>resolve(null),'','take'));
  return;
 }
 if(done){
  title.textContent=eventName(last)+(last.scored&&!practice()?' +'+last.scored:'');
  msg.textContent=detail(last)+(s.extra&&!complete()?' · '+t('lead',{n:1+Math.log2(s.extra.from)}):'');
  if(!s.extra&&['out','miss','foul'].includes(last.hit.kind))msg.textContent+=' · '+hint(last);
  if(s.extra&&!complete()){
   act.replaceChildren(button(t('hold'),()=>extra(false),'','hold'),
    button(t('go')+' '+s.extra.chance+'%',()=>extra(true),'primary','go'));
  }else{
   const replayBtn=button(t('slow'),()=>slowmo(last),'','slow');
   if(complete())act.replaceChildren(button(t('summary'),()=>open('summary'),'primary','end'),replayBtn);
   else{
    if(bunting)msg.textContent=t('buntTip');
    act.replaceChildren(next,bunt,replayBtn);
   }
  }
  return;
 }
 title.textContent=pitchLabel(p);
 msg.textContent=t(bunting?'buntTip':'aim');
 act.replaceChildren(next,bunt);
}
function drawTime(){
 const dt=clock-p.duration,active=Math.abs(dt)<.185+p.duration*.038;
 const reveal=practice()?0:[0,.12,.22,.30,.38,.45][s.level];
 if(!p.strike&&clock/p.duration>reveal+.13)$('message').textContent='× '+t('take');
 const word=active?t(p.strike?'now':'pass'):t('wait');
 if($('wait').textContent!==word){
  $('wait').textContent=word;
  $('wait').style.background=active?'#f4d27f':'';
 }
}
function begin(){
 if(performance.now()<inputLock||complete()||s.extra||!['ready','impact'].includes(phase)||panel)return;
 ready();phase='flight';ui();flight(p,0);animate();
}
function resolve(swing){
 if(phase!=='flight'||paused)return;
 shot(swing);bunting=false;updateBook();phase='impact';clock=0;aim=null;hitPhase='result';
 inputLock=performance.now()+390;
 impact(last,0);ui();animate();
}
function extra(go){
 if(!s.extra||complete())return;
 run(go);if(last.run==='safe')book.safe++;
 book.best[s.level]=Math.max(book.best[s.level],s.runs);
 save();ui();
 if(complete()){hitPhase='';open('summary')}
}
function slowmo(e){
 reviewFrom=panel==='records'||panel==='summary'?panel:'';
 closePanel(false);
 paused=false;phase='replay';replay=e;clock=0;hitPhase='';
 field(e.pitch);stand();ui();flight(e.pitch,0);animate();
}
function endReplay(){
 replay=null;phase='impact';clock=1;
 field(last.pitch);stand();impact(last,1);ui();
 if(reviewFrom)open(reviewFrom);
}
function animate(){
 cancelAnimationFrame(raf);prev=performance.now();
 if(!paused)raf=requestAnimationFrame(frame);
}
function frame(now){
 if(paused)return;
 const tick=clamp((now-prev)/1000,0,.1);prev=now;
 clock+=tick*(phase==='replay'?.4:1);
 if(phase==='flight'){
  if(clock>p.duration+.27){resolve(null);return}
  flight(p,clock);drawTime();
 }else if(phase==='replay'){
  const stamp=replay.swing?.time??replay.pitch.duration+.26;
  if(clock<stamp)flight(replay.pitch,clock);
  else if(clock<stamp+1.04)impact(replay,clock-stamp);
  else{endReplay();return}
 }else if(phase==='impact'){
  impact(last,clock);
  if(clock>=.94){
   if(hitPhase==='result'&&complete())open('summary');
   hitPhase='';return;
  }
 }else return;
 raf=requestAnimationFrame(frame);
}
function strike(x,y){
 if(panel||paused||phase==='replay')return;
 if(phase!=='flight'){begin();return}
 const time=clock+clamp((performance.now()-prev)/1000,0,.08);
 // Small fingertip tolerance, strongest on the first pitcher.
 const d=Math.hypot(x-p.x,y-p.y),f=d?Math.min(1,(.16-.014*s.level)/d):0;
 const offset=time-p.duration;
 const dt=Math.sign(offset)*Math.max(0,Math.abs(offset)-.022);
 resolve({...(bunting?{bunt:true}:{}),x:x+(p.x-x)*f,y:y+(p.y-y)*f,time:p.duration+dt});
}
$('pitch').addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 const v=new DOMPoint(e.clientX,e.clientY).matrixTransform($('pitch').getScreenCTM().inverse());
 if(v.x<0||v.y<0||v.x>400||v.y>428)return;
 strike((v.x-230)/87,(v.y-265)/76);
});
document.addEventListener('keydown',e=>{
 if(panel||paused||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='KeyB'&&!e.repeat){toggleBunt();return}
 if(e.key==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)phase==='replay'?endReplay():open('pause');return}
 if(phase==='flight'&&e.key.startsWith('Arrow')){
  e.preventDefault();
  aim=aim||{x:0,y:0};
  aim.x=clamp(aim.x+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.24,-1.5,1.5);
  aim.y=clamp(aim.y+(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)*.24,-1.5,1.5);
  show('aim',true);tr('aim',...pt(aim));return;
 }
 if((e.code==='Space'||(e.key==='Enter'&&e.target===$('pitch')))&&!e.target.closest('a,button')){
  e.preventDefault();
  if(!e.repeat)strike(aim?.x||0,aim?.y||0);
 }
});


const dialog=document.querySelector('dialog'),content=$('content');
let pending=null;
function fresh(level,mode='match',seed=0){
 closePanel(false);
 s=B.start(level,seed,mode);bunting=false;history=[];last=null;paused=false;hitPhase='';ready();save();
}
function switchGame(level,mode='match',seed=0){
 pending={level,mode,seed};
 if((!complete()&&history.length)||phase==='flight')open('confirm');
 else fresh(level,mode,seed);
}
function open(name){
 paused=true;cancelAnimationFrame(raf);panel=name;
 renderPanel();
 if(!dialog.open)dialog.showModal();
 content.scrollTop=0;dialog.scrollTop=0;
}
function closePanel(resume=true){
 panel='';dialog.close();paused=false;
 if(resume)animate();
}
function row(...items){
 const box=el('div','','row');
 for(const i of items)box.append(typeof i==='string'?el('span',i):i);
 return box;
}
function renderPanel(){
 const name=panel;
 $('caption').textContent=t(name==='summary'?(practice()?'finished':won()?'won':'lost'):name);
 content.replaceChildren();
 const add=(...v)=>content.append(...v);
 const closeBtn=button(t(name==='pause'?'resume':'close'),()=>closePanel(),'primary');
 const retry=button(t('retry'),()=>switchGame(s.level,s.mode,s.seed),'','retry');
 const shuffle=button(t('mix'),()=>switchGame(s.level,s.mode,1+Math.floor(Math.random()*999999)));
 const line=k=>el('p',t(k));
 const sheet=el('div','','sheet');
 if(name==='confirm'){
  add(line('replace'),row(closeBtn,button(t('start'),()=>fresh(pending.level,pending.mode,pending.seed),'','confirm')));
 }else if(name==='help'){
  add(line('aim'),line('rules'),line('how'),el('p','B · '+t('bunt')+' — '+t('buntTip')),line('keys'),closeBtn);
 }else if(name==='pause'){
  add(closeBtn,row(retry,shuffle),button(t('help'),()=>open('help')),button(t('clubs'),()=>open('clubs')));
 }else if(name==='clubs'){
  add(el('small',t('choose')));
  B.clubs.forEach(([pace,bend,drop,control,runs,fence],i)=>{
   const pick=button('',()=>switchGame(i),'entry','club'+(i+1));
   pick.append(el('b',(book.best[i]>=runs?'✓ ':'')+(i+1)+' · '+t('club'+i)),
    el('small',t('runs')+' '+book.best[i]+' / '+runs+' · '+fence+' m'));
   add(pick);
  });
  add(button(t('practice'),()=>switchGame(s.level,'practice'),'primary'));
 }else if(name==='summary'){
  sheet.append(row(el('b',practice()?t('hits'):t('runs')),el('strong',practice()?s.hits+' / 10':s.runs+' / '+goal())),
    row(t('hits')+' '+s.hits,t('homer')+' '+s.homers,t('streak')+' '+s.best),
    row(t('safe')+' '+history.filter(a=>a.run==='safe').length,t('foul')+' '+s.fouls,'#'+s.pitches));
  const summary=el('div','','box-score');
  summary.append(sheet,el('p',eventName(last)+' · '+detail(last)),el('small',hint(last)));
  add(summary);
  if(won()&&s.level<5)add(button(t('advance'),()=>fresh(s.level+1),'primary','advance'));
  else if(practice())add(button(t('clubs'),()=>open('clubs'),'primary'));
  else if(won())add(button(t('clubs'),()=>open('clubs'),'primary'));
  else retry.className='primary';
  add(row(retry,shuffle),button(t('records'),()=>open('records')));
 }else if(name==='records'){
  sheet.append(row(el('b',t('best')),t('homer')+' '+book.hr,book.long+' m'),
   row(t('safe')+' '+book.safe,t('streak')+' '+book.streak),
   row(t('practice')+' '+book.practice+' / 10',t('clubs')+' '+book.best.filter((v,i)=>v>=B.clubs[i][4]).length+' / 6'));
  add(sheet);
  if(last){
   const n=history.filter(a=>a.swing&&a.hit.dt<-.06).length,m=history.filter(a=>a.swing&&a.hit.dt>.06).length;
   add(row(el('b',t('slow')+' ×0.4'),t('early')+' '+n,t('late')+' '+m));
   history.slice().reverse().forEach((e,i)=>{
    const b=button('',()=>slowmo(e),'entry');
    b.append(el('b','▷ '+(history.length-i)+' · '+eventName(e)),el('small',detail(e)));
    add(b);
   });
  }
  add(closeBtn);
 }
 if(!stored)add(el('small',t('local')));
}
$('help').onclick=()=>open('help');
$('levels').onclick=()=>open('clubs');
$('practice').onclick=()=>switchGame(s.level,'practice');
$('records').onclick=()=>open('records');
$('close').onclick=()=>closePanel();
dialog.oncancel=e=>{e.preventDefault();closePanel()};
function suspend(){
 if(!panel){
  if(phase==='replay')endReplay();
  if(!panel&&phase==='flight')open('pause');
 }
 save();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('blur',()=>{if(!panel&&phase==='flight')suspend()});
window.addEventListener('pagehide',suspend);
window.addEventListener('boopland:languagechange',()=>{ui();if(panel)renderPanel()});
load();
if(last){
 phase='impact';clock=1;field(last.pitch);stand();impact(last,1);ui();
 if(complete())open('summary');
}else ready();
})();
