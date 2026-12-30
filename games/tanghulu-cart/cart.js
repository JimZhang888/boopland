(() => {
"use strict";
const K=Kitchen, $=q=>document.querySelector(q), el=id=>document.getElementById(id);
const t=(key,v)=>BooplandI18n.t("tanghulu."+key,v);
if(!window.BooplandProgress)return;
const localProgress=window.BooplandProgress({
  merge(next,other,before){
    const latest=K.restore(other);
    next.best=Math.max(next.best,latest.best);
    next.unlocked=Math.max(next.unlocked,latest.unlocked);
    if(JSON.stringify(next.book)===JSON.stringify(before.book||[]))next.book=latest.book;
  }
});
const key="boopland:tanghulu-cart:1";
let s=K.fresh(),local=true;
try{s=K.restore(JSON.parse(localProgress.getItem(key)))}catch(e){if(e.name!=="SyntaxError")local=false}
let scrape=false;
let w,o,selected=null,modal="",hold=null,raf=0,last=0,active=false,history=[],notice,focusBack;
const save=()=>{try{localProgress.setItem(key,JSON.stringify(s));local=true;}catch{local=false}};
const icon=(name,alt="",cls="")=>'<img class="'+cls+'" draggable="false" alt="'+alt+'" src="'+name+'.webp">';
const fruit=i=>icon("f"+i,t("f"+i),"fruit");
const coin='<i class="coin" aria-hidden="true"></i>';
const act=(a,label,cls="",attr="")=>'<button data-act="'+a+'" class="'+cls+'" '+attr+'>'+label+'</button>';
const button=(a,cls="",attr="")=>act(a,t(a),cls,attr);
const money=n=>coin+' '+n;
function say(str){
  clearTimeout(notice);
  el("toast").hidden=false;el("toast").textContent=str;
  notice=setTimeout(()=>el("toast").hidden=true,2000);
}
function shell(v,i){
  const portion=K.total(v), level=Math.min(1,portion);
  const tint=K.clamp((v.heat-71)/28,0,1), cloud=K.clamp((50-v.heat)/48,0,1);
  const gloss=level*(1-cloud*.67);
  const colors=v.coat.map((c,j)=>'rgba(255,235,159,'+Math.min(.85,c*.14)+') '+j*30+'deg '+(j+1)*30+'deg');
  return '<i class="glass" style="--opacity:'+gloss+';--shade:'+tint*.67+';--fog:'+cloud*.56+
    ';--swirl:conic-gradient('+colors.join(",")+');--size:'+(1.04+Math.min(.18,portion*.07))+
    ';--shift:'+Math.sin((v.angle+i*.03)*Math.PI*2)*11+'%;--drop:'+Math.max(0,...v.coat.map(c=>c-1.25))*9+'%"><i></i></i>';
}
function skewer(v,mode){
  const n=v.stick.length, edit=mode==="pick",glazed=["roll","plate"].includes(mode);
  return '<div class="skewer '+mode+'" style="--n:'+n+'"><div class="shaft"></div>'+v.stick.map((p,i)=>{
    const content=p?'<span class="pulp" style="--offset:'+p.dy*50+'%">'+fruit(p.id)+(glazed?shell(v,i):'')+'</span>':"";
    const label=t("slot",{i:i+1})+(p?" · "+t("f"+p.id):"");
    return edit?'<button class="slot '+(p?"full":"")+'" data-slot="'+i+'" aria-label="'+label+'">'+content+'</button>':'<span class="slot">'+content+'</span>';
  }).join("")+'</div>';
}
function render(){
  clearTimeout(notice);el("toast").hidden=true;
  w=s.free?s.studio:s.work;o=K.order(s);
  const step=w.stage, day=1+Math.floor(s.sales.length/3),pick=step==="pick",fire=step==="fire",roll=step==="roll",fail=step==="fail",g=K.grade(s);
  const end=["paid","day","end"].includes(step);
  el("desk").hidden=end;el("receipt").hidden=!end;
  el("desk").dataset.step=step;
  if(end){receipt();return}
  const size=w.stick.length;
  el("stats").innerHTML=(s.free?button("business","plain"):'<strong>'+t("day",{d:day})+' · '+(s.sales.length%3+1)+'/3</strong>')+
    (s.free?'<b>'+t("free")+'</b>':'<span class="budget">'+t("cost")+' '+money(g.cost)+'</span>')+
    act("shop",money(K.ledger(s).net)+(s.tool?" ✓":" ＋"),"pill",'aria-label="'+t("shop")+' '+K.ledger(s).net+'"');
  const pattern=[...o.pattern].map((c,i)=>'<span class="example '+(w.stick[i]?(g.matches[i]?"yes":"no"):"")+'">'+(c==="*"?"?":fruit(c))+'</span>').join("");
  const special=t(o.rule|| (o.pattern.includes("*")?"wild":"sample"));
  el("client").innerHTML=s.free?icon("cart","","guest")+'<div class="bubble"><b>'+t("free")+'</b>'+
    (pick?'<div class="length">'+[3,4,5].map(n=>act("size"+n,n,n===size?"chosen":"")).join("")+'</div>':t("art"))+'</div>':
    icon("g"+(o.guest+(fail?8:0)),t("guest"+o.guest),"guest")+
    '<div class="bubble"><b>'+special+'</b><div class="pattern">'+pattern+'</div><small>'+t("taste"+o.guest)+' · '+t("layers",{n:o.layers})+'</small></div>';
  let hint="",view="",buttons="";
  if(pick){
    const ready=w.stick.every(Boolean);
    hint=t(ready?g.recipe===35?"ready":"wrong":selected===null?"drag":"place");
    const tray=Array.from({length:o.n},(_,i)=>'<button class="basket '+(i===selected?"selected":"")+'" data-fruit="'+i+'" aria-pressed="'+(i===selected)+'" aria-label="'+t("f"+i)+' · '+K.prices[i]+'"><span>'+fruit(i)+'</span><small>'+money(K.prices[i])+'</small></button>').join("");
    view='<div class="board">'+skewer(w,"pick")+'</div><div class="tray" style="--count:'+o.n+'">'+tray+'</div>';
    buttons=act("undo","↶","undo",'aria-label="'+t("undo")+'" '+(history.length||w.stick.some(Boolean)?"":"disabled"))+button("fire","primary",ready?"":"disabled");
  }else if(fire||roll){
    hint=t(fire?"fireHint":"rollHint");
    const pan='<div class="pan">'+icon("pan")+'<span class="syrup"></span>'+Array.from({length:13},(_,i)=>'<i style="--l:'+(20+i*5)+'%;--y:'+(21+(i*13)%36)+'%;--i:'+i+'"></i>').join("")+'</div>';
    if(fire){
      view='<div class="stove">'+skewer(w,"fire")+pan+'<div class="flames">'+("<i></i>".repeat(7))+'</div></div>'+
      '<div class="gauge"><output id="temp"></output><div class="track"><i style="left:'+(o.target-o.width)+'%;width:'+o.width*2+'%"></i><b></b></div></div>';
      buttons=button("backPick")+button("ignite","primary");
    }else{
      view='<div class="rotor"><div id="wheel" role="slider" tabindex="0" aria-label="'+t("rollHint")+'" aria-valuemin="0" aria-valuemax="400">'+
        '<svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="118" fill="none" stroke="#ddcfb6" stroke-width="9"/>'+
        w.coat.map((c,i)=>'<circle class="sector" cx="130" cy="130" r="118" transform="rotate('+(i*30-89)+' 130 130)" fill="none" stroke-width="10" stroke-dasharray="57 800"/>').join("")+
        '<g id="needle"><circle fill="#b85232" stroke="#fff" stroke-width="2" cx="130" cy="12" r="9"/></g></svg>'+
        '<div class="bath">'+pan+skewer(w,"roll")+'</div><output id="turn"></output></div>'+button("scrape")+'</div>';
      buttons=button("refire")+button("reglaze","","disabled")+button("inspect","primary",K.total(w)>.01?"":"disabled");
    }
  }else {
    hint=t(fail?"rejected":s.free?"art":"check");
    view='<div class="dish">'+skewer(w,"plate")+'</div><div class="grades">'+
      ["recipe","align","heat","glaze"].map((k,i)=>'<div><small>'+t(k)+'</small><b>'+g[k]+'<em>/'+[35,15,25,25][i]+'</em></b></div>').join("")+'</div>'+
      '<div class="verdict '+(!s.free&&!g.ok?"bad":"")+'"><strong>'+g.score+(s.free?"":" / "+o.need)+'</strong> '+
      (s.free?"":g.fault?t(g.fault):t("net")+" "+money(g.income-g.cost))+'</div>';
    buttons=button("retry",fail?"primary":"")+(fail?"":button(s.free?"collect":"serve","primary"));
  }
  el("hint").textContent=hint;
  el("bench").innerHTML=view;el("actions").innerHTML=buttons;
  if(fire)heatView();
  if(roll)rollView();
}
function heatView(){
  const temp=Math.round(w.heat),ok=Math.abs(w.heat-o.target)<=o.width;
  $(".stove").style.setProperty("--hot",w.heat/100);
  $(".stove").classList.toggle("lit",active);
  $(".track b").style.left=w.heat+"%";
  el("temp").textContent=temp+"°  ·  "+(ok?"✓ "+t("lift"):t("target")+" "+(o.target-o.width)+"–"+(o.target+o.width)+"°");
  el("temp").classList.toggle("good",ok);
  $('[data-act="ignite"]').textContent=t(active?"release":"ignite");
}
function rollView(){
  const v=K.total(w),aim=s.free?K.clamp(Math.round(v),1,2):o.layers;
  const wheel=el("wheel");
  const tooMuch=w.coat.some(c=>c>aim+.19);
  el("hint").textContent=t(scrape?"blade":tooMuch?"heavy":"rollHint");
  const toggle=$('[data-act="scrape"]');
  toggle.textContent=(scrape?"＋ ":"− ")+t(scrape?"rollBack":"scrape");
  toggle.setAttribute("aria-pressed",scrape);
  wheel.classList.toggle("scraping",scrape);
  wheel.setAttribute("aria-label",t(scrape?"blade":"rollHint"));
  document.querySelector('[data-act="reglaze"]').disabled=v<.01;
  wheel.querySelectorAll(".sector").forEach((c,i)=>{
    const k=w.coat[i]; c.setAttribute("stroke",k>aim+.19?"#b75439":k>=aim-.1?"#5b865c":k>.1?"#e4a434":"#eddfc8");
  });
  el("needle").setAttribute("transform","rotate("+360*w.angle+" 130 130)");
  el("turn").textContent=(K.grade(s).glaze===25?"✓ ":"")+v.toFixed(2)+" / "+aim;
  wheel.setAttribute("aria-valuenow",Math.round(v*100));
  $(".bath").style.setProperty("--hot",w.heat/100);
  $(".bath .skewer").outerHTML=skewer(w,"roll");
  $(".bath .skewer").style.transform="translateY("+Math.sin(w.angle*6.283)*10+"%) rotate(-7deg)";
  $(".bath").style.setProperty("--tilt",Math.cos(w.angle*6.283)*12+"deg");
  $('[data-act="inspect"]').disabled=v<.01;
}
function receipt(){
  const n=s.sales.length,day=w.stage==="day",end=w.stage==="end",row=s.sales[n-1];
  const summary=K.ledger(s,w.stage==="paid"?n-1:day?n-3:0,w.stage==="paid");
  const unlock=day&&n<=9;
  el("receipt").innerHTML='<div class="hero">'+icon(end?"cart":"g"+(row.guest+4),end?t("title"):t("guest"+row.guest),"happy")+
    (end?icon("medal","","medal"):s.last?skewer(s.last,"plate"):"")+'</div><div class="bill"><h2>'+t(end?"final":day?"closeDay":row.score>=96?"delight":"thanks",{d:n/3})+'</h2>'+
    '<p>'+(end?t("best")+" "+s.best+" · ★ "+summary.stars+"/18":day?"★ "+summary.stars+"/3":row.score+" / 100")+'</p>'+
    '<div class="sums">'+["earned","spent","net"].map(k=>'<span>'+t(k)+'<b>'+money(summary[k])+'</b></span>').join("")+'</div>'+
    (unlock?'<div class="unlock">'+fruit(K.limit(n)-1)+' '+t("newFruit")+" · "+t("f"+(K.limit(n)-1))+'</div>':"")+
    '<nav>'+(end?button("free")+button("season","primary"):button("shop")+button(day?"nextDay":"next","primary"))+'</nav></div>';
}
function panel(name){
  stop();
  if(!modal)focusBack=document.activeElement;
  modal=name;
  el("shade").hidden=!name;
  el("desk").inert=el("receipt").inert=!!name;
  if(!name){if(focusBack?.isConnected)focusBack.focus({preventScroll:true});return}
  let body="";
  const entry=k=>'<p><b>'+t(k)+'</b> '+t(k+"Info")+'</p>';
  if(name==="help")body=["pick","fire","glaze","serve","shop"].map(entry).join("");
  if(name==="pause")body=button("resume","primary")+(!["paid","day","end"].includes(w.stage)?button("restart"):"")+button(s.free?"business":"free")+button("shop");
  if(name==="shop"){
    let net=K.ledger(s).net;
    body='<p>'+t("net")+" "+money(net)+'</p><p>'+t("shopInfo")+'</p>'+
      [1,2].map(j=>act("buy"+j,(s.tool===j?"✓ ":"")+t("tool"+j)+" · "+money(15),s.tool===j?"chosen":"",s.tool||net<15||s.work.stage==="end"?"disabled":"")).join("");
  }
  if(name==="book"){
    body='<nav>'+button(s.free?"business":"free","primary")+button("shop")+'</nav><p>'+t("collection")+" · "+s.book.length+'/36</p><div class="album">'+
      s.book.map((v,i)=>act("view"+i,skewer(v,"plate"),"mini",'aria-label="'+t("piece",{i:i+1})+'"')).join("")+'</div>';
  }
  if(name.startsWith("view")){
    const i=Number(name.slice(4)),v=s.book[i];
    body='<div class="dish">'+skewer(v,"plate")+'</div><p>'+v.stick.map(p=>t("f"+p.id)).join(" · ")+'</p><nav>'+button("remove")+button("book")+'</nav>';
  }
  if(name.startsWith("remove")||name==="restart"||name==="season"){
    body='<p>'+t(name.startsWith("remove")?"confirmRemove":name+"Info")+'</p><nav>'+button("cancel")+button("yes","primary")+'</nav>';
  }
  el("sheet").innerHTML='<header><h2 id="caption">'+t(name.startsWith("view")?"collection":name.startsWith("remove")?"remove":name)+'</h2>'+act("close","×","plain",'aria-label="'+t("resume")+'"')+'</header><div class="pages">'+body+(!local?'<p>'+t("offline")+'</p>':"")+'</div>';
  $('[data-act="close"]').focus({preventScroll:true});
}
function commit(){save();render()}
function change(stage){scrape=false;stop();w.stage=stage;selected=null;commit()}
function reset(keep=false){
  stop();selected=null;
  const v=K.blank(w.stick.length);
  if(keep)v.stick=w.stick.slice();
  else history=[];
  if(s.free)s.studio=v;else s.work=v;
  commit();
}
function place(id,i,dy){
  if(w.stage!=="pick")return;
  history.push(w.stick.slice());if(history.length>64)history.shift();
  w.stick[i]={id,dy:Math.round(K.clamp(dy,-.5,.5)*100)/100};
  selected=null;commit();
  const slot=$('[data-slot="'+i+'"]');
  slot.classList.add("land");
  if(Math.abs(dy)>.25)el("hint").textContent=t("crooked");
}
function perform(a){
  if(["pause","book","help","shop"].includes(a)){panel(a===modal?"":a);return}
  if(a==="resume"||a==="close"||a==="cancel"){panel("");return}
  if(a==="restart"||a==="season"||a.startsWith("view")){panel(a);return}
  if(a==="remove"){panel("remove"+modal.slice(4));return}
  if(a==="yes"){
    const name=modal;panel("");
    if(name==="restart"){reset();return}
    if(name==="season"){
      s={...K.fresh(),best:s.best,unlocked:s.unlocked,studio:s.studio,book:s.book,seed:s.seed%99999+1};
      history=[];selected=null;commit();return;
    }
    if(name.startsWith("remove")){s.book.splice(+name.slice(6),1);save();panel("book")}
    return;
  }
  if(a==="free"||a==="business"){
    panel("");scrape=false;s.free=a==="free";history=[];selected=null;commit();return;
  }
  if(a.startsWith("buy")&&!s.tool&&K.ledger(s).net>=15&&s.work.stage!=="end"){
    s.tool=+a.slice(-1);s.bought=s.work.stage==="day"?s.sales.length-1:s.sales.length;commit();panel("shop");return
  }
  if(modal)return;
  if(a.startsWith("size")&&s.free){
    let n=+a.slice(-1);w.stick=Array.from({length:n},(_,i)=>w.stick[i]||null);
    history=[];commit();return
  }
  switch(a){
    case "undo":
      if(history.length)w.stick=history.pop();
      else w.stick[w.stick.findLastIndex(Boolean)]=null;
      selected=null;commit();break;
    case "fire": if(w.stick.every(Boolean))change("fire");break;
    case "ignite": active?finishHeat():startHeat();break;
    case "backPick":reset(true);break;
    case "scrape":if(w.stage==="roll"){scrape=!scrape;rollView()}break;
    case "reglaze":w.angle=0;w.coat.fill(0);change("roll");break;
    case "refire":w.heat=0;w.angle=0;w.coat.fill(0);change("fire");break;
    case "inspect":if(K.total(w)>.01)change("check");break;
    case "retry":reset(true);break;
    case "serve":
      if(K.sell(s))history=[];
      commit();break;
    case "nextDay":case "next":change("pick");break;
    case "collect":{
      const idx=s.book.findIndex(v=>JSON.stringify(v)===JSON.stringify(w));
      if(idx>=0){panel("view"+idx);return}
      if(s.book.length>=36){say(t("full"));return}
      s.book.unshift(w);s.studio=K.blank(w.stick.length);history=[];commit();panel("view0");break
    }
  }
}
function startHeat(){
  if(w.stage!=="fire"||active||modal)return;
  active=true;last=performance.now();heatView();
  const clock=()=>{
    if(!active)return;
    const now=performance.now();
    w.heat=Math.min(100,w.heat+Math.max(0,Math.min(90,now-last))*(.026+Math.floor(s.sales.length/3)*.0016));
    last=now;heatView();
    if(w.heat>=100)finishHeat();else raf=requestAnimationFrame(clock);
  };
  raf=requestAnimationFrame(clock);
}
function finishHeat(){
  if(!active)return;
  stop();change("roll");
  if(K.grade(s).heat<9)say(t(w.heat<o.target?"cold":"burn"));
}
function stop(){
  cancelAnimationFrame(raf);active=false;
  if(w?.stage==="fire"&&$(".stove"))heatView();
  $(".ghost")?.remove();$(".target")?.classList.remove("target");
  hold=null;
}
function getSlot(x,y){
  let closest,dist=Infinity;
  for(const b of document.querySelectorAll(".slot[data-slot]")){
    const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    const dx=Math.abs(x-cx),dy=(y-cy)*2/r.height;
    if(dx<dist&&dx<=r.width*.67&&Math.abs(dy)<=1.48){dist=dx;closest={b,dy}}
  }
  return closest;
}
function point(e){
  const r=el("wheel").getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  return Math.hypot(x,y)<r.width*.115?null:Math.atan2(y,x)/(Math.PI*2)
}
function move(e){
  if(!hold||hold.pid!==e.pointerId)return;
  if(hold.type==="drag"){
    if(Math.hypot(hold.x-e.clientX,hold.y-e.clientY)>7)hold.moved=true;
    if(!hold.moved)return;
    const ghost=$(".ghost");
    ghost.hidden=false;ghost.style.left=e.clientX+"px";ghost.style.top=e.clientY+"px";
    $(".target")?.classList.remove("target");
    getSlot(e.clientX,e.clientY)?.b.classList.add("target");
  }
  if(hold.type==="roll"){
    const a=point(e),b=hold.a;hold.a=a;
    if(a==null||b==null)return;
    let delta=a-b;if(delta>.5)delta--;if(delta<-.5)delta++;
    if(Math.abs(delta)>.23)return;
    K.rotate(w,delta,scrape);rollView()
  }
}
document.addEventListener("pointerdown",e=>{
  const node=e.target.closest("[data-fruit],[data-slot],#wheel,[data-act=ignite]");
  if(!node||modal||hold||!e.isPrimary||e.button!==0)return;
  e.preventDefault();
  const h={pid:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now()};
  node.setPointerCapture(e.pointerId);
  if(node.id==="wheel")hold={...h,type:"roll",a:point(e)};
  else if(node.dataset.act==="ignite"){
    if(active){finishHeat();return}
    hold={...h,type:"heat"};startHeat();
  }else if(node.hasAttribute("data-fruit")){
    hold={...h,type:"drag",id:+node.dataset.fruit};
    const clone=node.querySelector("img").cloneNode();clone.className="ghost";clone.hidden=true;document.body.append(clone);
  }else hold={...h,type:"slot",i:+node.dataset.slot}
});
document.addEventListener("touchstart",e=>{if(e.target.closest("[data-fruit],[data-slot],#wheel,[data-act=ignite]") && e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener("pointermove",move);
document.addEventListener("pointerup",e=>{
  if(!hold||hold.pid!==e.pointerId)return;
  move(e);const h=hold;hold=null;
  if(h.type==="heat"){
    if(performance.now()-h.time>210)finishHeat();
    return;
  }
  if(h.type==="roll"){save();return}
  stop();
  const p=getSlot(e.clientX,e.clientY);
  if(h.type==="drag"&&h.moved){
    if(p)place(h.id,+p.b.dataset.slot,p.dy);
    else say(t("place"));
  }else if(h.type==="drag"){selected=selected===h.id?null:h.id;render()}
  else if(p&&+p.b.dataset.slot===h.i){
    if(selected!==null)place(selected,h.i,p.dy);
    else if(w.stick[h.i])place(w.stick[h.i].id,h.i,0);
    else say(t("drag"))
  }
});
for(const type of ["pointercancel","lostpointercapture"])document.addEventListener(type,e=>{if(hold?.pid===e.pointerId){stop();save()}});
document.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b||b.disabled||hold)return;
  if(!e.detail&&b.hasAttribute("data-fruit")){
    selected=+b.dataset.fruit;render();$('[data-slot="'+Math.max(0,w.stick.indexOf(null))+'"]').focus();return;
  }
  if(!e.detail&&b.hasAttribute("data-slot")){
    const i=+b.dataset.slot;
    if(selected!==null||w.stick[i])place(selected??w.stick[i].id,i,0);
    else say(t("drag"));
    return
  }
  const a=b.dataset.act;
  if(!a||(a==="ignite"&&e.detail))return;
  perform(a);
});
document.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==="Escape"){panel(modal?"":"pause");return}
  if(!modal&&!hold&&w.stage==="roll"&&e.key.toLowerCase()==="s"&&!e.repeat)perform("scrape");
  if(!modal&&!hold&&e.target.id==="wheel"&&["ArrowLeft","ArrowRight"].includes(e.key)){
    e.preventDefault();K.rotate(w,(e.key==="ArrowLeft"?-1:1)/12,scrape);rollView();save()
  }
});
function pause(){stop();save();if(!modal)panel("pause")}
window.addEventListener("pagehide",pause);
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
window.addEventListener("blur",()=>{if(hold||active)pause()});
window.addEventListener("resize",()=>{if(hold){stop();save()}});
window.addEventListener("boopland:languagechange",()=>{stop();render();if(modal)panel(modal)});
render();save();
window.BooplandLoader?.waitFor(Promise.all([...new Set([...document.images].map(img=>img.src).concat(w.stage==="pick"?["board.webp","basket.webp"]:[]))].map(name=>{
  const img=new Image();img.src=name;return img.decode()
})));
})();
