'use strict';
(()=>{
const $=id=>document.getElementById(id),paper=$('paper'),panel=document.querySelector('dialog');
const {designs,dist,sample,clamp,mask}=Lace;
const t=k=>BooplandI18n.t('paper-lace.'+k),name=id=>t('names').split(' ')[id].replace(/\u00a0/g,' ');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const key='boopland.paper-lace.v1',pi=Math.PI;
const blank=(n,color=0)=>({n,color,lines:[]});
const valid=s=>s&&[4,6,8,10,12].includes(s.n)&&Art.colors[s.color]&&Array.isArray(s.lines)&&s.lines.every(l=>
  Array.isArray(l)&&l.length>=2&&l.length<=200&&l.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)));
if(!window.BooplandProgress||!window.BooplandBook)return;
let albumChanged=false,unsaved=false;
const archive=window.BooplandBook({
  pages:['drafts'],records:{best:'max'},settings:{guides:[false,true]},
  merge(next,other,before,{equal}){
    // The free cut is the only draft with a negative page number.
    if(equal(next.drafts[-1],before.drafts?.[-1])&&valid(other.drafts?.[-1]))next.drafts[-1]=other.drafts[-1];
    if(!albumChanged&&Array.isArray(other.album))next.album=other.album.filter(valid).slice(0,60);
  }
});
function load(initial=false){
  const init={id:0,best:{},drafts:{},album:[],guides:true};
  try{
    const s=JSON.parse(archive.getItem(key));
    if(s&&Number.isInteger(s.id)&&(s.id===-1||designs[s.id])&&Array.isArray(s.album)&&s.album.every(valid)&&
       s.best&&typeof s.best==='object'&&s.drafts&&typeof s.drafts==='object'&&Object.values(s.drafts).every(valid)){
      const best={};
      designs.forEach((_,i)=>{const n=s.best[i];if(Number.isFinite(n)&&n>0&&n<=100)best[i]=n;});
      return {id:s.id,best,drafts:{...s.drafts},album:s.album,guides:s.guides!==false};
    }
  }catch{}
  return initial?init:null;
}
const state=load(true);
let stamping=false;
let id,sheet,compare,progress,current,redo=[],pointer=null,stroke,folded,result,opened=false;
let noticeTimer,frameId,burst=0,started=0,panelPage,selected,confirmAction,confirmKey;
function notify(k){
  clearTimeout(noticeTimer);$('toast').textContent=t(k);$('toast').hidden=false;
  noticeTimer=setTimeout(()=>$('toast').hidden=true,2100);
}
function syncAlbum(includeDrafts=false){
  if(unsaved)return;
  const latest=load();
  if(!latest)return;
  state.album=latest.album;
  for(const [i,n] of Object.entries(latest.best))state.best[i]=Math.max(state.best[i]||0,n);
  if(includeDrafts)state.drafts=latest.drafts;
}
function store(setting){
  try{
    archive.setItem(key,JSON.stringify(state),setting);
    if(unsaved&&$('toast').textContent===t('storage'))$('toast').hidden=true;
    albumChanged=unsaved=false;return true;
  }
  catch{unsaved=true;notify('storage');return false;}
}
const free=()=>id===-1, guided=()=>!free()&&state.guides;
const tone=()=>Art.colors[sheet.color];
const rating=()=>progress.ok?1+(progress.score>=88)+(progress.score>=96):0;
const signature=s=>JSON.stringify(s);
const saved=()=>state.album.some(s=>signature(s)===signature(sheet));
function select(k,replacing=false){
  stopStroke();
  if(!replacing)syncAlbum(true);
  opened=false;started=burst=0;
  state.id=id=k;redo=[];stamping=false;
  sheet=state.drafts[id]??=blank(free()?8:designs[id].n,sheet?.color||0);
  compare=free()?null:Lace.makeGoal(id);
  $('shop').classList.remove('reveal');
  $('ribbon').hidden=$('finish').hidden=true;
  $('folds').hidden=!free();$('guide').hidden=free();
  $('free').setAttribute('aria-pressed',free());
  refresh();store();
}
function refresh(){
  current=mask(sheet.n,sheet.lines);
  progress=compare?.(current);
  folded=Art.folded(sheet.n,tone(),sheet.lines);
  if(!free())Art.swatch($('target'),sheet.n,tone(),designs[id].lines);
  Art.swatch($('live'),sheet.n,tone(),sheet.lines);
  $('assist').hidden=free();
  $('stamp').hidden=!free()||!sheet.lines.length;
  if($('stamp').hidden)stamping=false;
  $('stamp').setAttribute('aria-pressed',stamping);
  $('assist').setAttribute('aria-pressed',guided());
  $('assist').innerHTML=icon(guided()?'eye':'hide');
  $('undo').disabled=$('reset').disabled=$('open').disabled=!sheet.lines.length;
  $('redo').disabled=!redo.length;
  $('open').classList.toggle('ready',!!progress?.ok);
  labels();schedule();
}
function labels(){
  $('patterns').querySelector('span').textContent=free()?t('patterns'):String(id+1).padStart(2,'0')+' · '+name(id);
  for(const [i,b] of [...$('palette').children].entries()){
    b.title=t('colors').split(' ')[i];b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',i===sheet.color);
  }
  for(const b of $('folds').querySelectorAll('button'))b.setAttribute('aria-pressed',+b.textContent===sheet.n);
  const guide=guided()?designs[id].lines[progress.need]:null;
  const loop=guide&&dist(guide[0],guide.at(-1))<.01;
  paper.setAttribute('aria-label',t(stamping?'place':free()?'draw':'cut'));
  const hint=stamping?'place':free()?'draw':progress.ok?'ready':progress.extra?'again':!guided()?'match':loop?'loop':sheet.lines.length?'more':'cut';
  $('hint').textContent=t(hint)+(progress&&sheet.lines.length?'  ·  '+progress.score+'%':'');
  $('hint').classList.toggle('ready',!!progress?.ok);
  for(const k of ['edit','save','png','help','album','undo','redo','reset','assist','guide'])$(k).title=t(k);
  if(opened){
    const ok=progress?.ok;
    $('rating').innerHTML=free()?'':[0,1,2].map(i=>icon(rating()>i?'award':'blank')).join('');
    $('caption').textContent=free()?t('free'):(ok?name(id)+' · '+t('win'):t(progress.extra?'again':'near'))+'  '+progress.score+'%';
    const allDone=ok&&!free()&&designs.every((_,i)=>state.best[i]);
    $('next').textContent=t(free()?'fresh':allDone?'patterns':ok?'next':'edit');
    $('next').insertAdjacentHTML('beforeend',icon(free()?'pen':allDone?'grid':ok?'arrow':'fold'));
    $('save').innerHTML=icon(saved()?'saved':'heart')+'<span>'+t(saved()?'saved':'save')+'</span>';
    $('edit').hidden=!free()&&!ok;
  }
}
function layout(){
  const w=paper.clientWidth,h=paper.clientHeight;
  const half=Math.sin(pi/sheet.n);
  const r=Math.min(h*.85,w/(half*2+.43),w*1.02);
  return {w,h,x:w*.5,y:h*.5+r*.51,r,half};
}
function position(e){
  const {x,y,r}=layout(),b=paper.getBoundingClientRect();
  return [(e.clientX-b.x-x)/r,(e.clientY-b.y-y)/r];
}
function schedule(reflow=false){
  // Keep the canvas in proportion on rotation, even behind a dialog.
  if(!frameId&&!document.hidden&&(!panel.open||reflow===true))frameId=requestAnimationFrame(paint);
}
function paint(now){
  frameId=0;
  const {ctx:c,w,h}=Art.fit(paper);
  if(!w||!h)return;
  if(opened){
    const u=motion.matches?1:clamp((now-started)/960);
    const f=1-(1-u)**3, radius=Math.min(w,h)*(.405+.067*f+.02*Math.sin(pi*u));
    const cx=w/2,cy=h/2+radius*.36*(1-f);
    c.save();c.translate(cx,cy);c.rotate(pi/sheet.n*f-(1-f)*.55);
    // Each moving sector rotates about its crease. Its screen projection is
    // compressed by cos(angle), passing edge-on halfway through the flip.
    const step=2*pi/sheet.n,start=-pi/2-step/2;
    const count=1+f*(sheet.n-1),flat=Math.floor(count),axis=start+step*flat;
    c.save();
    if(flat<sheet.n){
      c.beginPath();c.moveTo(0,0);c.arc(0,0,radius*1.1,start,axis);c.closePath();c.clip();
    }
    Art.show(c,result,0,0,radius,radius/150);c.restore();
    if(flat<sheet.n){
      const proj=-Math.cos((count-flat)*pi);
      c.save();c.rotate(axis);c.scale(1,proj);c.rotate(-axis);
      c.beginPath();c.moveTo(0,0);c.arc(0,0,radius*1.1,axis,axis+step);c.closePath();c.clip();
      Art.show(c,result,0,0,radius,radius/130);c.restore();
    }
    c.restore();
    for(let i=0;i<9;i++){
      const a=i*2.4+.34,r=radius*(1.03+(.19+i%3*.046)*f);
      Art.sparkle(c,cx+Math.sin(a)*r,cy+Math.cos(a)*r,(.5+i%3*.23)*f*radius/246);
    }
    if(u<1)schedule();
    return;
  }
  const {x,y,r,half}=layout(),k=Math.min(1.3,r/350);
  const xy=([a,b])=>[x+a*r,y+b*r];
  if(guided()&&!progress.ok){
    Art.scrap(c,x+r*half*.88,y-r*.29,k,.54,tone());
    Art.scrap(c,x+r*half*1.12,y-r*.36,k*.68,-.93,tone());
  }
  Art.scrap(c,x-r*half*.98,y-r*.08,k*.7,.36,tone());
  Art.sparkle(c,x+half*r*1.17,y-r*.86,k*.86);
  Art.sparkle(c,x+half*r*1.36,y-r*.78,k*.53);
  Art.stack(c,folded,x,y,r);
  const size=clamp(r*.035,8,16);
  if(guided()&&!progress.ok){
    const l=designs[id].lines[progress.need].map(xy);
    const p=Lace.path(l);
    c.save();c.setLineDash([size*.68,size*.59]);
    Art.draw(c,p,null,'#75332282',size*.43);
    Art.draw(c,p,null,'#fffbdc',size*.245);
    c.restore();
    const [sx,sy]=l[0],[ex,ey]=l.at(-1);
    const pulse=motion.matches?0:.5+.5*Math.sin(now/270);
    Art.dot(c,sx,sy,size*(1.19+pulse*.45),'#fffbdc38','#fff2bbba',1.3);
    Art.dot(c,sx,sy,size*.76,'#ffda64','#fffceb',2.4);
    const star=Array.from({length:10},(_,j)=>[ex+Math.sin(j*pi/5)*size*(j%2?.53:1.18),ey-Math.cos(j*pi/5)*size*(j%2?.53:1.18)]);
    Art.draw(c,Lace.path(star,true),'#f9c547','#884633',3.5);
    Art.draw(c,Lace.path(star,true),'#f9c547','#fff8d9',2);
    if(!stroke){
      const dir=sx<=x?1:-1;
      // Keep the scissor handles clear of the guide toggle on short screens.
      const toggle=$('assist');
      const reserved=dir===1&&sy>toggle.offsetTop-r*.27?toggle.offsetLeft+toggle.offsetWidth:0;
      const space=Math.max(0,(dir===1?sx:w-sx)-6-reserved);
      const length=Math.min(r*.49,space*.94,228);
      const loop=Math.hypot(sx-ex,sy-ey)<size;
      if(loop&&length>30){
        const len=Math.min(length,space*.82);
        Art.scissors(c,sx-dir*size*1.3,sy,len,dir===1?-.05:pi+.05,pulse*.62);
      }else if(length>42)Art.scissors(c,sx-dir*size*.98,sy+size*.48,length,dir===1?-.49:pi+.49,pulse*.62);
      if(!motion.matches)schedule();
    }
  }else if(!stroke){
    Art.scissors(c,x+half*r*.67,y-r*.51,Math.min(r*.47,w*.32),-2.12,.18);
  }
  if(stroke?.length){
    const points=stroke.map(xy),[a,b]=points.at(-1);
    if(points.length>1){
      Art.draw(c,Lace.path(points),null,'#74341e98',6);
      Art.draw(c,Lace.path(points),null,'#fff9df',3);
      const nowLine=stamping?stroke:prepare(stroke,false);
      Art.swatch($('live'),sheet.n,tone(),nowLine?[...sheet.lines,nowLine]:sheet.lines);
    }
    const side=points[0][0]<=x?1:-1;
    const toggle=$(free()?'stamp':'assist');
      const reserved=side>0&&!toggle.hidden&&b>toggle.offsetTop-r*.18?toggle.offsetLeft+toggle.offsetWidth:0;
      const room=(side>0?a:w-a)-12-reserved;
    const len=Math.min(room*.88,r*.34,(h-b-4)*1.3);
    if(len>48)Art.scissors(c,a-side*5,b+3,len,side>0?-.44:pi+.44,.5+.5*Math.sin(stroke.length*.56));
    Art.dot(c,a,b,6,'#ffe27d','#70452e',1.4);
  }
  if(burst&&!motion.matches){
    const u=clamp((now-burst)/590);
    if(u<1){
      c.save();c.globalAlpha=1-u*u;
      for(let j=0;j<7;j++){
        const l=sheet.lines.at(-1);
        if(!l)break;
        const [a,b]=xy(l[Math.floor(j/7*l.length)]);
        Art.scrap(c,a+r*Math.sin(j*2.4)*u*.5,b+r*(u*u*.74-u*.43),k*(.45+j%2*.34),u*6+j,tone());
      }
      c.restore();schedule();
    }else burst=0;
  }
}
function prepare(points,snap){
  let l=sample(points,Math.min(96,points.length));
  if(l.length>3)l=sample(Lace.smooth(l,3),96);
  if(snap&&guided()&&!progress.ok)l=Lace.assist(l,designs[id].lines,sheet.n,id);
  else {
    const clean=Lace.trim(l,sheet.n);
    if(clean.length<2)return null;
    l=clean;
  }
  return l.map(p=>p.map(v=>Math.round(v*10000)/10000));
}
function stopStroke(){
  if(pointer===null)return;
  const token=pointer;pointer=null;stroke=null;
  if(paper.hasPointerCapture(token))paper.releasePointerCapture(token);
  Art.swatch($('live'),sheet.n,tone(),sheet.lines);schedule();
}
const imprint=e=>Lace.imprint(sheet.lines.at(-1),sheet.n,position(e));
paper.onpointerdown=e=>{
  if(opened||e.button!==0||pointer!==null||!e.isPrimary)return;
  e.preventDefault();
  pointer=e.pointerId;paper.setPointerCapture(pointer);stroke=stamping?imprint(e):[position(e)];schedule();
};
paper.onpointermove=e=>{
  if(pointer!==e.pointerId)return;
  if(stamping){
    stroke=imprint(e);
    if(!stroke)Art.swatch($('live'),sheet.n,tone(),sheet.lines);
    schedule();return;
  }
  const p=position(e);
  if(dist(p,stroke.at(-1))>.004)stroke.push(p);
  schedule();
};
paper.onpointerup=e=>{
  if(pointer!==e.pointerId)return;
  let line;
  if(stamping)line=imprint(e);
  else {
    const points=[...stroke,position(e)];
    if(points.some(p=>dist(p,points[0])>=.032))line=prepare(points,true);
  }
  stopStroke();
  if(!line)return notify('miss');
  const next=mask(sheet.n,[...sheet.lines,line]);
  if(next.size-current.size<12||next.size>pi*240*240/sheet.n*.982)return notify('miss');
  sheet.lines.push(line);redo=[];burst=performance.now();refresh();store();
};
paper.onpointercancel=paper.onlostpointercapture=e=>{if(e.pointerId===pointer)stopStroke();};
window.addEventListener('blur',stopStroke);
window.addEventListener('resize',()=>{stopStroke();Art.desk($('desk'));schedule(true)});
document.addEventListener('visibilitychange',()=>{stopStroke();schedule()});
new ResizeObserver(()=>schedule(true)).observe(paper);
for(const [i,color] of Art.colors.entries()){
  const b=document.createElement('button');
  b.style.setProperty('--color',color);b.style.setProperty('--tilt',(i%2?-4:5)+'deg');
  b.onclick=()=>{stopStroke();sheet.color=i;refresh();store();};
  $('palette').append(b);
}
for(const n of [4,6,8,10,12]){
  const b=document.createElement('button');b.textContent=n;
  b.onclick=()=>{
    if(sheet.n===n)return;
    stopStroke();
    const remap=l=>l.map(p=>Lace.point(n,Math.hypot(...p),Lace.angle(p,sheet.n)).map(x=>+x.toFixed(5)));
    sheet.lines=sheet.lines.map(remap);redo=redo.map(remap);sheet.n=n;
    refresh();store();
  };
  $('folds').lastElementChild.append(b);
}
$('undo').onclick=()=>{stopStroke();redo.push(sheet.lines.pop());burst=0;refresh();store()};
$('redo').onclick=()=>{stopStroke();sheet.lines.push(redo.pop());refresh();store()};
$('stamp').onclick=()=>{stopStroke();stamping=!stamping;refresh();};
$('assist').onclick=()=>{stopStroke();state.guides=!state.guides;refresh();store('guides')};
$('free').onclick=()=>free()?show('patterns'):select(-1);
$('patterns').onclick=()=>show('patterns');
$('reset').onclick=()=>confirm('clear',fresh);
$('guide').onclick=()=>show('target');
$('help').onclick=()=>show('help');
$('album').onclick=()=>show('album');
function fresh(){
  state.drafts[id]=blank(sheet.n,sheet.color);select(id,true);
}
$('open').onclick=()=>{
  stopStroke();opened=true;started=performance.now();
  if(progress?.ok)state.best[id]=Math.max(progress.score,state.best[id]||0);
  result=Art.disk(sheet.n,tone(),sheet.lines,Math.min(1024,Math.max(450,innerHeight)));
  $('shop').classList.add('reveal');$('ribbon').hidden=$('finish').hidden=false;
  labels();schedule();store();
};
function refold(){
  opened=false;$('shop').classList.remove('reveal');$('ribbon').hidden=$('finish').hidden=true;
  burst=0;refresh();
}
$('edit').onclick=refold;
$('next').onclick=()=>{
  syncAlbum();
  if(free())return saved()?fresh():confirm('clear',fresh);
  if(!progress.ok)return refold();
  let k=(id+1)%designs.length;
  if(designs.every((_,i)=>state.best[i]))return show('patterns');
  while(state.best[k])k=(k+1)%designs.length;
  select(k);
};
$('save').onclick=()=>{
  syncAlbum();
  if(saved())return show('album');
  if(state.album.length>=60)return notify('full');
  albumChanged=true;
  state.album.unshift(JSON.parse(signature(sheet)));
  if(store())notify('saved');
  labels();
};
function exportWork(s){
  const img=Art.disk(s.n,Art.colors[s.color],s.lines,995);
  const canvas=Art.surface(2048),c=canvas.getContext('2d');
  c.translate(1024,1024);c.rotate(pi/s.n);c.drawImage(img,-1000,-1000);
  const link=document.createElement('a');link.download='paper-lace-'+Date.now()+'.png';link.href=canvas.toDataURL('image/png');link.click();
}
$('png').onclick=()=>exportWork(sheet);
function close(){panel.close();schedule();}
$('close').onclick=close;
panel.onclose=schedule;
panel.onclick=e=>{if(e.target===panel){
  const b=panel.getBoundingClientRect();
  if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)close();
}};
function confirm(k,fn){confirmKey=k;confirmAction=fn;show('confirm')}
function show(page){
  stopStroke();panelPage=page;
  const body=$('content');body.replaceChildren();
  const add=(tag,host=body,cls='')=>{
    const el=document.createElement(tag);host.append(el);el.className=cls;return el;
  };
  const title=$('panelTitle');
  title.textContent=t(page==='piece'?'album':page);
  function action(host,key,fn){
    const b=add('button',host);b.innerHTML=icon(key)+'<span>'+t(key)+'</span>';
    b.setAttribute('aria-label',t(key));b.title=t(key);b.onclick=fn;return b;
  }
  function thumb(host,s,size){
    const canvas=add('canvas',host);
    canvas.width=canvas.height=size;
    Art.swatch(canvas,s.n,Art.colors[s.color],s.lines);
  }
  if(page==='patterns'||page==='album'){
    syncAlbum();
    const library=page==='album',items=library?state.album:designs;
    title.textContent+='  '+(library?items.length+' / 60':Object.keys(state.best).length+' / '+designs.length);
    if(!items.length)add('p').textContent=t('empty');
    const grid=add('div',body,library?'grid':'grid designs');
    items.forEach((s,j)=>{
      const b=add('button',grid);
      thumb(b,library?s:{...s,color:j%6},190);
      add('span',b).textContent=library?'#'+(items.length-j):(j+1)+' · '+name(j);
      if(!library&&state.best[j])add('em',b).textContent='✓ '+state.best[j]+'%';
      if(!library&&j===id)b.className='selected';
      b.onclick=()=>{
        if(library){selected=j;return show('piece');}
        close();
        if(j===id&&opened&&progress.ok)return fresh();
        select(j);
      };
    });
  }else if(page==='piece'){
    const s=state.album[selected];thumb(body,s,600);
    const row=add('div',body,'row');
    action(row,'album',()=>show('album'));
    action(row,'edit',()=>{
      syncAlbum(true);
      state.drafts[id]=sheet;
      const take=()=>{close();state.drafts[-1]=JSON.parse(signature(s));select(-1,true);};
      if(state.drafts[-1]?.lines.length&&signature(s)!==signature(state.drafts[-1]))confirm('replace',take);else take();
    });
    action(row,'png',()=>exportWork(s));
    action(row,'remove',()=>confirm('drop',()=>{
      syncAlbum();
      const i=state.album.findIndex(piece=>signature(piece)===signature(s));
      if(i!==-1){albumChanged=true;state.album.splice(i,1);store();}
      labels();show('album');
    }));
  }else if(page==='confirm'){
    add('p').textContent=t(confirmKey);
    action(add('div',body,'row'),'confirm',()=>{close();confirmAction();}).className='primary';
  }else if(page==='target'){
    title.textContent=name(id);
    thumb(body,{...designs[id],color:sheet.color},720);
  }else if(page==='help'){
    const demo=add('canvas');demo.width=600;demo.height=220;
    const c=demo.getContext('2d'),d=designs[0];
    Art.stack(c,Art.folded(d.n,Art.colors[0],[]),170,203,182);
    c.setLineDash([6,6]);Art.draw(c,Lace.path(d.lines[0].map(([x,y])=>[170+x*182,203+y*182])),null,'#fffdea',3);c.setLineDash([]);
    Art.scissors(c,112,74,112,-.44);
    Art.draw(c,'M270 115 Q300 106 332 114 M315 96 L332 114 311 128',null,'#936541',4);
    Art.show(c,Art.disk(d.n,Art.colors[0],d.lines,180),463,110,102);
    for(const k of ['how1','how2','how3','howStamp'])add('p').textContent=t(k);
  }
  if(!panel.open)panel.showModal();body.scrollTop=0;
  $('close').focus({preventScroll:true});
}
window.addEventListener('keydown',e=>{
  if(panel.open||pointer!==null)return;
  if(e.key==='Escape'&&opened)refold();
  if(!opened&&(e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();$(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo').click();
  }
});
window.addEventListener('boopland:languagechange',()=>{labels();if(panel.open)show(panelPage);$('toast').hidden=true;});
Art.desk($('desk'));select(window.BooplandFeed?.pick(designs.length) ?? state.id,true);
})();
