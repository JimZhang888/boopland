(() => {
'use strict';
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("eraserMix", {
  "zh-CN": {"red": "找出红萝卜", "white": "找出白萝卜", "ring": "只擦响的那只铃", "sound": "找找声音线"},
  "en": {"red": "Find the red radish", "white": "Find the white radish", "ring": "Erase only the ringing bell", "sound": "Look for sound marks"},
  "ja": {"red": "赤いラディッシュを探そう", "white": "白い大根を探そう", "ring": "鳴っているベルだけ消す", "sound": "音の線を探そう"},
  "ko": {"red": "빨간 무를 찾아요", "white": "흰 무를 찾아요", "ring": "울리는 종만 지워요", "sound": "소리 표시를 봐요"},
  "fr": {"red": "Trouve le radis rouge", "white": "Trouve le radis blanc", "ring": "Efface juste la cloche qui sonne", "sound": "Repère les traits du son"},
  "de": {"red": "Finde das rote Radieschen", "white": "Finde den weißen Rettich", "ring": "Nur die klingelnde Glocke wegradieren", "sound": "Achte auf Schalllinien"},
  "es": {"red": "Busca el rábano rojo", "white": "Busca el rábano blanco", "ring": "Borra solo la campana que suena", "sound": "Busca las ondas de sonido"},
  "pt-BR": {"red": "Ache o rabanete vermelho", "white": "Ache o rabanete branco", "ring": "Apague só o sino que toca", "sound": "Procure as ondas de som"},
  "vi": {
    "red": "Tìm củ cải đỏ",
    "white": "Tìm củ cải trắng",
    "ring": "Chỉ xóa chuông đang reo",
    "sound": "Tìm kiếm dấu hiệu âm thanh"
  },
  "tr": {
    "red": "Kırmızı turpu bul",
    "white": "Beyaz turpu bul",
    "ring": "Sadece çalan zili sil",
    "sound": "Ses işaretlerine bak"
  },
  "id": {
    "red": "Cari lobak merah",
    "white": "Cari lobak putih",
    "ring": "Hapus hanya lonceng yang berdering",
    "sound": "Cari tanda suara"
  },
  "zh-TW": {
    "red": "找出紅蘿蔔",
    "white": "找出白蘿蔔",
    "ring": "只擦響的那隻鈴",
    "sound": "找找聲音線"
  },
  "ru": {
    "red": "Найти красный редис",
    "white": "Найти белый редис",
    "ring": "Сотри только звенящий колокольчик",
    "sound": "Найди линии звука"
  },
  "it": {
    "red": "Trova il ravanello rosso",
    "white": "Trova il ravanello bianco",
    "ring": "Cancella solo la campanella che suona",
    "sound": "Cerca i segni sonori"
  }
});
const extraHints='算式里有一笔多余的线|One stroke too many in the equation.|式のどこかに線が一本多いよ|식에 선 하나가 더 있어요|Un trait de trop dans le calcul.|Ein Strich zu viel in der Rechnung.|Sobra una línea en la operación.|Há um traço a mais na conta.|Phép tính thừa một nét.|İşlemde bir çizgi fazla.|Ada satu garis berlebih dalam hitungan.|算式裡有一筆多餘的線|В примере одна лишняя черта.|Un tratto di troppo nel calcolo.'.split('|');
BooplandI18n.register('eraserSums',Object.fromEntries(BooplandI18n.languages.map(({code},i)=>[code,{extra:extraHints[i]}])));
const $=id=>document.getElementById(id), art=window.Sketch, lang=window.BooplandI18n;
const drawing=$('drawing'), effect=$('effect'), base=document.createElement('canvas'), panel=$('panel');
drawing.before(base);base.setAttribute('aria-hidden','true');
if(!window.BooplandProgress)return;
const localProgress=window.BooplandProgress({
  scores:{best:'max'},
  merge(next,other,before){
    next.visits.forEach((count,i)=>{
      const old=num(before.visits?.[i],99999),latest=num(other.visits?.[i],99999);
      next.visits[i]=(latest+count-old+100000)%100000;
    });
  }
});
const W=600,H=460,D=2,N=W*H/4,R=30,storeKey='boopland.hidden-eraser.v1';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function canvas(w=W*D,h=H*D){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
function context(el){
 el.width=W*D;el.height=H*D;
 const g=el.getContext('2d');g.scale(D,D);g.lineCap=g.lineJoin='round';return g
}
const bg=context(base),top=context(drawing),fx=context(effect);
let n=0,v=0,hint=0,state='play',status='',pointer=null,cursor=null,keys=false;
let trail=[],saved=[],active=null,best=Array(24).fill(0),visits=Array(24).fill(0),storage=true;
let pieces=[],ways=[],hit=[],wear=0,distance=0,particles=[],raf=0,wonAt=0,choice=0,earned=false,used=false,restoring=false;
const marks=new Uint8Array(N),safe=new Uint8Array(N),rubbed=new Uint8Array(N);
const num=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max?x:0;
function T(key,args={}){
 if(v>=6&&n===2&&key==='q2')return lang.t(v%2?'eraserMix.white':'eraserMix.red');
 if(v>=6&&n===3&&['q3','h3'].includes(key))return lang.t(key==='q3'?'eraserMix.ring':'eraserMix.sound');
 if(v>=12&&n===11&&key==='h11')return lang.t('eraserSums.extra');
 return lang.t(key,{hour:art.clockFace(v)[0],...args});
}
const icon='<svg aria-hidden="true"><use href="#award"/></svg>';
const budget=4400;
const pct=()=>Math.max(0,Math.round((1-wear/budget)*100));

function load(){
 try{
  const file=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(storeKey)||'{}');
  if(!file||typeof file!=='object')return;
  best=best.map((_,i)=>num(file.best?.[i],2));
  visits=visits.map((_,i)=>num(file.visits?.[i],99999));
  n=num(file.n,23);v=num(file.v,11+(art.variations[n]||0));hint=num(file.hint,2);used=!!file.used||!!hint;
  const paths=file.paths;
  if(Array.isArray(paths)&&paths.length<=240&&paths.reduce((amount,p)=>amount+(p?.length||0),0)<48000&&paths.every(p=>Array.isArray(p)&&p.length>=2&&p.length<=12000&&!(p.length%2)&&p.every((z,i)=>Number.isInteger(z)&&z>=0&&z<=(i%2?H:W))))saved=paths
 }catch(error){if(!(error instanceof SyntaxError))storage=false}
}
function save(){
 try{
  const paths=trail.length<=240?trail:[];
  (window.BooplandFeed?.storage ?? localProgress).setItem(storeKey,JSON.stringify({n,v,hint,used,best,visits,paths}));storage=true
 }catch{storage=false}
}
function layout(){
 const pad=$('pad'),w=Math.min(pad.clientWidth,pad.clientHeight*W/H,855);
 $('paper').style.width=w+'px';$('paper').style.height=w*H/W+'px'
}
new ResizeObserver(layout).observe($('pad'));
function texture(){
 const el=canvas(364,364),g=el.getContext('2d'),pix=g.createImageData(el.width,el.height);
 let seed=9572;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<pix.data.length;i+=4){
  let val=rand()*205+rand()*50;
  pix.data[i]=val;pix.data[i+1]=val;pix.data[i+2]=val;pix.data[i+3]=25
 }
 g.putImageData(pix,0,0);
 for(let j=0;j<2600;j++){
  const x=rand()*364,y=rand()*364;g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*9,y-rand()*7);
  g.strokeStyle=rand()>.5?'#884b2111':'#fffbec25';g.stroke()
 }
 $('paper').style.setProperty('--grain','url('+el.toDataURL()+')')
}
// Use the ink of each cel, including thin strings, instead of bounding-box hit tests.
function prepare(){
 bg.clearRect(0,0,W,H);top.clearRect(0,0,W,H);
 pieces=[];marks.fill(0);safe.fill(0);art.setVariant(v);
 const layers=[];
 art.scene(bg,n,0,0,()=>{let el=canvas();layers.push(el);return context(el)});
 const test=canvas(W/2,H/2).getContext('2d',{willReadFrequently:true});
 layers.forEach((el,j)=>{
  top.drawImage(el,0,0,W,H);test.clearRect(0,0,W/2,H/2);test.drawImage(el,0,0,W/2,H/2);
  let alpha=test.getImageData(0,0,W/2,H/2).data;
  let part={l:W,r:0,u:H,b:0,count:0};
  for(let i=0;i<N;i++)if(alpha[i*4+3]>77){
   const x=i%(W/2)*2,y=(i/(W/2)|0)*2;
   part.l=Math.min(x,part.l);part.r=Math.max(x,part.r);part.u=Math.min(y,part.u);part.b=Math.max(y,part.b);
   marks[i]=j+1;part.count++
  }
  part.x=(part.l+part.r)/2;part.y=(part.u+part.b)/2;
  pieces.push(part)
 });
 // Two separable sliding windows give the edge a brush-width tolerance.
 const row=new Uint8Array(N);
 for(let y=0;y<H/2;y++){
  let sum=0;
  for(let x=-17;x<W/2;x++){
   let i=y*W/2+x;
   if(x+17<W/2&&marks[i+17])sum++;
   if(x>=18&&marks[i-18])sum--;
   if(x>=0)row[i]=sum>0
  }
 }
 for(let x=0;x<W/2;x++){
  let sum=0;
  for(let y=-17;y<H/2;y++){
   let i=y*W/2+x;
   if(y+17<H/2&&row[i+17*W/2])sum++;
   if(y>=18&&row[i-18*W/2])sum--;
   if(y>=0)safe[i]=sum>0
  }
 }
 hit=pieces.map(()=>0);wear=0;distance=0;rubbed.fill(0);
 ways=[pieces.map((_,i)=>i)];
 if(n===7||n===21)ways=pieces.map((_,i)=>[i]);
 if(n===12)ways=[[0,1],[1,2]];
 if(n===19){
  // Remove 1 of the pair and 2 of the triple.
  ways=[];
  const counts=art.toppings(v);
  const tripleFirst=counts.indexOf(3)<counts.indexOf(2);
  const a=tripleFirst?[3,4]:[0,1],b=tripleFirst?[0,1,2]:[2,3,4];
  for(const i of a)for(const j of b)ways.push([i,...b.filter(k=>k!==j)])
 }
 if(n===22)ways=[[0],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
}
function stamp(x,y){
 const k=R/2;
 for(let j=Math.max(0,Math.ceil(y/2-k));j<=Math.min(H/2-1,y/2+k);j++){
  const r=Math.sqrt(k*k-(j-y/2)**2);
  for(let a=Math.max(0,Math.ceil(x/2-r));a<=Math.min(W/2-1,x/2+r);a++){
   const i=j*W/2+a;
   if(rubbed[i])continue;
   rubbed[i]=1;
   if(marks[i])hit[marks[i]-1]++;
   if(!safe[i])wear++
  }
 }
}
function stroke(x,y,X,Y){
 const len=Math.hypot(X-x,Y-y),steps=Math.ceil(len/7)||1;
 distance+=len;
 for(let i=1;i<=steps;i++)stamp(x+(X-x)*i/steps,y+(Y-y)*i/steps);
 // Scratches outside the removable cels fade the ink and leave a pink pencil trace.
 top.save();top.globalCompositeOperation='destination-out';top.lineWidth=R*2;
 top.beginPath();top.moveTo(x,y);top.lineTo(X+.01,Y);top.stroke();top.restore();
 const bad=!safe[Math.min(H/2-1,Y>>1)*W/2+Math.min(W/2-1,X>>1)];
 if(bad){
  top.save();top.strokeStyle='#f1bfaa';top.globalAlpha=.36;top.lineWidth=R*1.68;
  top.beginPath();top.moveTo(x,y);top.lineTo(X+.01,Y);top.stroke();top.restore()
 }
 if(active&&!reduce.matches&&particles.length<40){
  for(let i=0;i<2;i++)particles.push({x:X+(Math.random()-.5)*38,y:Y+15,v:Math.random()*5-2.5,life:1,bad})
 }
}
function ratios(){return pieces.map((p,i)=>hit[i]/p.count)}
function enough(i,values){
 return values[i]>=(n===8?.26:n===12?.39:n===0||n===1||n===4?.45:n===21?.62:.53)
}
function possible(r){return ways.filter(list=>r.every((f,i)=>f<.34||list.includes(i)))}
function judge(){
 const r=ratios(),opts=possible(r);
 let result=opts.find(list=>list.every(i=>enough(i,r)));
 if(wear>=budget){state='lost';status='lost'}
 else if(!opts.length){state='lost';status='wrong'}
 else if(result&&(distance>=14||result.every(i=>pieces[i].count<800))){
  state='won';status='a'+n;
  choice=n===19||n===22?result:result[0];
  earned=!used&&pct()>=80;
  best[n]=Math.max(best[n],earned?2:1);
  if(!restoring)visits[n]=(visits[n]+1)%100000;
  wonAt=performance.now();cursor=null;particles=[];celebrate(reduce.matches?1:.01)
 }else if(pct()<22)status='worn';
 else if(trail.length){
  status=r.some((f,i)=>f>.03&&!enough(i,r))||result?'almost':r.some((f,i)=>enough(i,r))?'more':'miss'
 }else status=n===0?'drag':'';
 update();animate()
}
function replay(){
 prepare();state='play';
 for(const path of trail){
  for(let i=0;i<path.length;i+=2)stroke(path[i?i-2:i],path[i?i-1:i+1],path[i],path[i+1])
 }
 judge()
}
function remix(index){
 if(visits[index]&&art.variations[index]){
  const versions=Array.from({length:art.variations[index]},(_,i)=>12+i)
   .filter(id=>index!==n||id!==v);
  if(index===15)return v<12||v===12?13:12;
  return versions[Math.floor(Math.random()*versions.length)]
 }
 if(!visits[index]||![2,3,20].includes(index))return visits[index]%6;
 // Use new IDs so a saved stroke always replays against its original mask.
 const options=Array.from({length:6},(_,i)=>6+i).filter(id=>index!==n||
   (index===3?id%2!==v%2:id%3!==v%3));
 return options[Math.floor(Math.random()*options.length)];
}
function begin(index,paths=[],help=0,version=remix(index)){
 n=index;v=version;trail=paths;hint=help;if(!restoring)used=false;active=null;cursor=null;pointer=null;keys=false;particles=[];
 replay();save()
}
function undo(){if(!trail.length||active)return;trail.pop();replay();save()}
function point(x,y){
 if(!active||wear>=budget)return;
 const l=active.length;
 if(l>=12000)return;
 const px=l?active[l-2]:x,py=l?active[l-1]:y;
 if(l&&Math.abs(x-px)+Math.abs(y-py)<2)return;
 active.push(x,y);stroke(px,py,x,y);meter();
 if(wear>=budget){$('note').textContent=T('lost');$('note').className='bad'}
 animate()
}
function start(p,x,y){
 if(active||state!=='play'||panel.open)return;
 active=[];pointer=p;point(x,y)
}
function end(cancel=false){
 if(!active)return;
 if(!cancel)trail.push(active);
 active=null;pointer=null;
 if(cancel)replay();else judge();
 save()
}
function position(ev){
 const box=drawing.getBoundingClientRect();
 return [Math.max(0,Math.min(W,Math.round((ev.clientX-box.left)*W/box.width))),Math.max(0,Math.min(H,Math.round((ev.clientY-box.top)*H/box.height)))]
}
drawing.addEventListener('pointerdown',ev=>{
 if(ev.button!==0||active||state!=='play')return;
 ev.preventDefault();keys=false;drawing.setPointerCapture(ev.pointerId);cursor=position(ev);start(ev.pointerId,...cursor)
});
drawing.addEventListener('pointermove',ev=>{
 if((active&&pointer!==ev.pointerId)||state!=='play'||(ev.pointerType==='touch'&&!active))return;
 keys=false;cursor=position(ev);
 if(active){
  const list=ev.getCoalescedEvents?.()||[];
  for(const p of list)point(...position(p));
  point(...cursor)
 }
 animate()
});
drawing.addEventListener('pointerleave',()=>{if(!active){cursor=null;animate()}});
drawing.addEventListener('pointerup',ev=>{
 if(pointer!==ev.pointerId)return;
 point(...position(ev));if(ev.pointerType!=='mouse')cursor=null;end()
});
for(const name of ['pointercancel','lostpointercapture'])drawing.addEventListener(name,ev=>{if(ev.pointerId===pointer){cursor=null;end(true)}});
drawing.oncontextmenu=ev=>ev.preventDefault();
drawing.onkeydown=ev=>{
 if(ev.altKey||ev.ctrlKey||ev.metaKey||state!=='play'||active&&pointer!=='kbd')return;
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(ev.key))return;
 ev.preventDefault();keys=true;cursor=cursor||[300,230];
 if(ev.key===' '){if(!ev.repeat)start('kbd',...cursor);return}
 let x=cursor[0],y=cursor[1],jump=ev.shiftKey?30:12;
 x+=jump*((ev.key==='ArrowRight')-(ev.key==='ArrowLeft'));
 y+=jump*((ev.key==='ArrowDown')-(ev.key==='ArrowUp'));
 cursor=[Math.max(0,Math.min(W,x)),Math.max(0,Math.min(H,y))];point(...cursor);animate()
};
drawing.onkeyup=ev=>{if(ev.key===' '&&pointer==='kbd')end()};
drawing.onblur=()=>{if(keys){cursor=null;keys=false;if(pointer==='kbd')end(true);animate()}};
document.addEventListener('keydown',e=>{if(!panel.open&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='z'&&state!=='won'){e.preventDefault();undo()}});

function meter(){
 const value=pct();
 const el=$('meter'),gold=!used&&value>=80;
 el.classList.toggle('gold',gold);
 if(el.getAttribute('aria-valuenow')===String(value))return;
 el.setAttribute('aria-valuenow',value);
 el.firstElementChild.style.width=(28+.72*value)+'%';
 el.classList.toggle('empty',!value)
}
function update(){
 const goal=T('q'+n);
 $('goal').textContent=goal;
 $('album').querySelector('strong').textContent=String(n+1).padStart(2,'0');
 $('album').setAttribute('aria-label',T('album')+' · '+T('level',{n:n+1}));
 drawing.setAttribute('aria-label',T('canvas',{goal}).replace(/([?？!！])。/g,'$1'));
 drawing.style.cursor=state==='play'?'none':'default';
 $('undo').disabled=!trail.length;$('undo').hidden=state==='won';
 $('next').hidden=state!=='won';$('next').querySelector('span').textContent=T(n===23?'book':'next');
 $('meter').hidden=state==='won';$('hint').hidden=state==='won';
 $('hint').disabled=state==='lost';
 $('hint').setAttribute('aria-pressed',String(hint>0));
 const key=state==='play'&&hint?hint===1?'h'+n:'guide':status;
 const note=$('note');
 note.className=state==='lost'||key==='miss'||key==='worn'?'bad':'';
 note.replaceChildren();
 if(state==='won'&&earned){note.insertAdjacentHTML('beforeend',icon);note.querySelector('svg').setAttribute('aria-label',T('gold'));note.querySelector('svg').removeAttribute('aria-hidden')}
 let msg=key?T(key):'';
 if(state==='won'&&n===23&&best.every(Boolean))msg+=' '+T('all');
 note.append(msg);
 $('reset').setAttribute('aria-label',T('retry'));
 meter();if(panel.open)contents()
}
function recommend(){
 const r=ratios();
 const candidates=possible(r);
 const cost=way=>way.reduce((sum,i)=>sum+Math.max(0,.55-r[i]),0);
 candidates.sort((a,b)=>cost(a)-cost(b));
 const w=candidates[0]||ways[0];return w.filter(i=>!enough(i,r)).length?w.filter(i=>!enough(i,r)):w
}
function trace(xs,color='#3c6956',width=3){
 fx.beginPath();xs.forEach(([x,y],i)=>i?fx.lineTo(x,y):fx.moveTo(x,y));
 fx.strokeStyle=color;fx.lineWidth=width;fx.stroke()
}
function advice(now,level){
 const targets=recommend().map(i=>pieces[i]);
 if(!targets.length)return;
 fx.save();
 fx.setLineDash([8,7]);fx.lineDashOffset=reduce.matches?0:-now*.012;
 if(level===1){
  
  let clue=[ [119,102,61,64],[307,135,206,90],[299,237,230,41],[207,131,171,103],[302,219,143,51],[299,253,235,66],[405,234,132,122],[300,274,167,56],[300,183,211,62],[431,194,118,87],[300,371,180,58],[124,200,77,111],[300,238,117,92],[301,212,187,107],[414,279,68,97],[299,214,231,108],[292,216,140,141],[217,211,136,75],[299,266,132,118],[287,221,167,164],[130+(2-v%2*2)*170,111,72,70],[299,228,245,104],[296,77,132,68],[230,315,102,29] ][n];
  if(n===11&&v>=12)clue=[[124,295,474][art.equation(v).i],204,61,88];
  if(clue){
   fx.beginPath();fx.ellipse(...clue,-.04,0,Math.PI*2);fx.strokeStyle='#fffbed';fx.lineWidth=6;fx.stroke();fx.strokeStyle='#447061';fx.lineWidth=3;fx.stroke()
  }
 }else{
  targets.forEach((p,j)=>{
   let w=p.r-p.l,h=p.b-p.u,path=[];
   if(w<53||h<53)path=w>h?[[p.l+8,p.y],[p.r-8,p.y]]:[[p.x,p.u+7],[p.x,p.b-7]];
   else {
    const count=Math.max(2,Math.round(h/46));
    for(let k=0;k<count;k++){
     let y=p.u+h*(k+.5)/count;
     let left=W,right=0;
     const index=pieces.indexOf(p)+1;
     for(let x=p.l;x<=p.r;x+=2)if(marks[(y>>1)*W/2+(x>>1)]===index){left=Math.min(x,left);right=x}
     if(left>right){left=p.l;right=p.r}
     const r=Math.min(21,(right-left)/2);path.push([k%2?right-r:left+r,y],[k%2?left+r:right-r,y])
    }
   }
   trace(path,whiteInk,7);trace(path);
   if(j===0&&!active){
    const phase=(now%2400)/2400*(path.length-1);
    let k=reduce.matches?0:Math.floor(phase),amt=reduce.matches?0:phase-k;
    const [x,y]=path[k].map((v,i)=>v*(1-amt)+path[k+1][i]*amt);
    fx.globalAlpha=.8;art.eraser(fx,x,y,.53);fx.globalAlpha=1
   }
  })
 }
 fx.restore()
}
const whiteInk='#fff9e7';
const spare=canvas(1,1).getContext('2d');
function celebrate(t){
 bg.clearRect(0,0,W,H);top.clearRect(0,0,W,H);
 // Discard the hidden cels. Only the resolved scene is visible.

 art.scene(bg,n,t,choice,()=>spare)
}
function animate(){if(!raf&&!document.hidden)raf=requestAnimationFrame(paint)}
function paint(now){
 raf=0;fx.clearRect(0,0,W,H);
 if(panel.open||document.hidden)return;
 let repeat=false;
 if(state==='won'){
  const p=reduce.matches?1:Math.min(1,Math.max(0,(now-wonAt)/540));
  if(p>0)celebrate(1-(1-p)**3);
  const u=reduce.matches?1:Math.min(1,Math.max(0,(now-wonAt)/900));
  if(u<1){
   for(let j=0;j<20;j++){
    const a=j*2.4,r=80+u*(184+j%4*33);
    fx.save();fx.translate(300+Math.cos(a)*r,212+Math.sin(a)*r*.69+u*u*50);fx.rotate(a+u*3);
    fx.globalAlpha=1-u;fx.fillStyle=['#cd7855','#76a78c','#ecae40'][j%3];fx.fillRect(-4,-8,8,16);fx.restore()
   }
   repeat=true
  }
 }else if(state==='play'){
  if(hint){advice(now,hint);repeat=!reduce.matches}
  else if(!n&&!trail.length&&!active&&!best[0]&&!cursor){
   const u=reduce.matches?.5:(now%3600)/3600;
   fx.save();fx.globalAlpha=reduce.matches?.92:Math.min(.97,Math.max(0,Math.sin(Math.PI*u*1.35)*3));
   const x=302-58*Math.cos(u*13),y=167+u*82;
   art.eraser(fx,x,y,.79,-.58);fx.restore();repeat=!reduce.matches
  }
  if(cursor){
   fx.beginPath();fx.arc(...cursor,R,0,Math.PI*2);fx.lineWidth=4;fx.strokeStyle='#fff8e4cf';fx.stroke();
   fx.lineWidth=2;fx.strokeStyle='#5f6652';fx.stroke();
   if(pointer==='kbd'||!active||matchMedia('(pointer:fine)').matches)art.eraser(fx,...cursor,.48,-.7)
  }
 }
 if(particles.length){
  for(const bit of particles){
   fx.save();fx.globalAlpha=bit.life;fx.translate(bit.x,bit.y);fx.rotate(bit.life*bit.v);fx.fillStyle=bit.bad?'#cb684c':'#d69b79';fx.fillRect(-4,-1.5,8,3);fx.restore();
   bit.y+=3-bit.life*5;bit.x+=bit.v;bit.life-=.058
  }
  particles=particles.filter(bit=>bit.life>0);repeat=true
 }
 if(repeat)animate()
}
// A completed page becomes a miniature of its ending in the sketchbook.
const prints=[];
function print(i){
 if(!prints[i]){
  const card=canvas(144,110),g=card.getContext('2d');
  g.scale(.24,.24);art.setVariant(0);
  art.scene(g,i,1,i===19?[0,2,3]:i===22?[0]:0,()=>spare);
  art.setVariant(v);card.setAttribute('aria-hidden','true');prints[i]=card
 }
 return prints[i]
}
let mode='help';
function contents(){
 $('panelTitle').textContent=T(mode);
 $('guide').hidden=mode!=='help';$('pages').hidden=mode==='help';
 $('pages').replaceChildren();
 if(mode==='album')best.forEach((rank,i)=>{
  const bt=document.createElement('button');bt.textContent=i+1;
  if(i===n)bt.setAttribute('aria-current','page');
  let desc=T('level',{n:i+1});
  if(rank){
   bt.classList.add('filled');bt.append(print(i));bt.insertAdjacentHTML('beforeend',rank===2?icon:'<i aria-hidden="true">✓</i>');
   desc+=' · '+T(rank===2?'gold':'done')
  }
  bt.setAttribute('aria-label',desc);
  bt.onclick=()=>{panel.close();if(i!==n||state==='won')begin(i)};
  $('pages').append(bt)
 });
 $('stats').textContent=(mode==='album'?T('stats',{n:best.filter(Boolean).length,s:best.filter(a=>a===2).length}):'')+(storage?'':' '+T('saved'))
}
function show(m){if(active)return;mode=m;contents();panel.showModal();animate()}
$('help').onclick=()=>show('help');
$('album').onclick=()=>show('album');
$('close').onclick=()=>panel.close();
panel.onclose=animate;
panel.onclick=ev=>{if(ev.target===panel){const r=panel.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)panel.close()}};
$('undo').onclick=undo;
$('reset').onclick=()=>{if(!active)begin(n,[],0,state==='won'?remix(n):v)};
$('next').onclick=()=>n===23?show('album'):begin(n+1);
$('hint').onclick=()=>{if(!active){used=true;hint=(hint+1)%3;update();animate();save()}};
window.addEventListener('boopland:languagechange',update);
function pause(){cursor=null;if(active)end(true);cancelAnimationFrame(raf);raf=0}
window.addEventListener('pagehide',pause);
window.addEventListener('pageshow',animate);
window.addEventListener('blur',()=>{if(active)end(true)});
document.addEventListener('visibilitychange',()=>document.hidden?pause():animate());
load();layout();texture();restoring=true;begin(window.BooplandFeed?.pick(best.length) ?? n,saved,hint,v);restoring=false
})();





