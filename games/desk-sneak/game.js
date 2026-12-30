(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const tr=(key,args)=>BooplandI18n.t("desk-sneak."+key,args);
  const icons={
    back:'<path d="M11 5 3.5 12 11 19M4 12h16"/>',
    bot:'<path d="M12 6V3"/><circle cx="12" cy="2.7" r="1.7" fill="#f7b953"/><rect x="1" y="9" width="22" height="7" rx="2" fill="#fac477"/><rect x="3" y="6" width="18" height="14" rx="5" fill="#78bdaf"/><rect x="5.8" y="8.5" width="12.6" height="9" rx="3.3" fill="#fff0c9" stroke-width="1"/><path d="M9.5 12v1m5-1v1m-3.3 1.5q.9.9 1.8 0" stroke-width="1.3"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M8.8 9a3.2 3.1 0 1 1 5 2.5q-1.8 1-1.8 2.3M12 17v.2"/>',
    wait:'<path d="M5 3h14M5 21h14M7 3v3q0 3.6 5 6 5-2 5-6V3M7 21v-3q0-3.6 5-6 5 2 5 6v3"/><path d="M9 6h6q0 1-3 3-3-2-3-3M9 19l3-3 3 3" fill="currentColor" stroke-width=".6"/>',
    star:'<path d="M12 2 15.4 8l6.8 1-5 5 1.2 7-6.4-3.2L5.6 21l1.2-7-5-5 6.8-1Z" fill="#ffd569" stroke="#ab6827"/><path d="m9 10 2-3" stroke="#fff2b9"/>',
    next:'<path d="M3 12h17m-7-6 7 6-7 6"/>',
    home:'<rect x="2" y="2" rx="4.5" width="20" height="20" fill="#91b576" stroke="#597a48" stroke-width="1.2"/><path d="m5.5 12 6.5-6 6.5 6M8 11v6h8v-6M12 17v-3" stroke="#fffde7"/>',
    medal:'<path d="m8 11-5-9h6l4 7 3-7h5l-5 9" fill="#e39566" stroke="#a86643" stroke-width="1.2"/><circle cx="12" cy="15" r="7" fill="#ffce60" stroke="#b37737" stroke-width="1.35"/><path d="m12 11 1.2 2.7 2.9.3-2 2 .5 2.9-2.6-1.4-2.6 1.4L10 16l-2-2 2.8-.3Z" stroke="none" fill="#fff5bc"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    undo:'<path d="M8 5 2.5 10.5 8 16M3 10.5h10q8 0 8 8.5"/>',
    reset:'<path d="M4 10a8.5 8.5 0 1 1 .8 8M4 4v6.5h6.5"/>',
    ccw:'<path d="M6 10C1 11 0 16 5 18.5c5 2.5 17 1.5 17-4.1 0-3-3.2-5.2-10-5.2m4-4.5-4.6 4.5 4.5 4.2"/><path d="M7.5 15v.1M11 16v.1M15 16v.1" stroke-width="1.35"/>',
    hint:'<path d="M9 16c-.5-3.5-4-4-4-8a7 7 0 0 1 14 0c0 4-3.5 4.5-4 8Z" fill="#ffe59d"/><path d="M9 19h6m-5 3h4m-3-6V10L9 8m4 8v-6l2-2"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    light:'<path d="M3 6h4l4 3v6l-4 3H3ZM15 7l5-3m-5 8h7m-7 5 5 3" stroke="#bd563b"/>',
    book:'<path d="M4 5h16v11H4a2.6 2.6 0 0 0 0 5h16M4 5q-2 0-2 2v11M7 5v11" fill="#d2dfc9"/><path d="M19 16v5"/>',
    drawer:'<path d="M2 12 5 5h14l3 7v7H2Z" fill="#c7bbde"/><path d="M2 12h20M9 15h6"/>'
  };
  icons.cw='<g transform="translate(24 0) scale(-1 1)">'+icons.ccw+'</g>';
  const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true">'+icons[name]+'</svg>';
  for (const el of document.querySelectorAll("[data-icon]"))el.innerHTML=icon(el.dataset.icon);
  const canvas=$("desk"),stage=Stage(canvas), reduce=matchMedia("(prefers-reduced-motion:reduce)");
  const size=Desk.total, prefix="desk-sneak:v1:";
  function read(key) {
    try{return (window.BooplandFeed?.storage??window.BooplandStorage??localStorage).getItem(prefix+key)}catch{return null}
  }
  function save(key,value) {
    try{(window.BooplandFeed?.storage??window.BooplandStorage??localStorage).setItem(prefix+key,String(value))}catch{}
  }
  let selected=Number(read("index"));
  let index=window.BooplandFeed?.pick(size)??(Number.isInteger(selected)&&selected>=0&&selected<size?selected:0);
  const scores=Array.from({length:size},(_,i)=>{
    const record=Number(read("best"+i));
    return Number.isSafeInteger(record)&&record>0?record:0;
  });
  let muted=read("mute")==="1",ac;
  // Short non-musical toy clicks and spring sounds. Nothing is played on load.
  function fx(type) {
    if(muted||document.hidden)return;
    try{
      ac??=new (window.AudioContext||window.webkitAudioContext)();
      if(ac.state==="suspended")ac.resume();
      const [start,end,duration,volume]=({
        step:[410,160,.065,.047],tap:[620,370,.057,.04],jump:[280,860,.16,.048],
        star:[890,1760,.18,.043],fail:[258,60,.22,.063],win:[480,1440,.3,.04],
        wait:[270,215,.08,.05]
      })[type];
      const now=ac.currentTime,o=ac.createOscillator(),v=ac.createGain();
      o.type=type==="fail"?"triangle":"sine";o.frequency.setValueAtTime(start,now);
      o.frequency.exponentialRampToValueAtTime(end,now+duration);
      v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(volume,now+.006);
      v.gain.exponentialRampToValueAtTime(.0001,now+duration);
      o.connect(v).connect(ac.destination);o.start(now);o.stop(now+duration+.01);
    }catch{}
  }
  let b,s,history,route,look,trapped=false,hint=-1,hover=-1,modal="",tip="",tipUntil=0;
  let spin=0,angle=0,startAngle=0,turned=0,stepTime=0,stepLength=0,drag;
  let preview=null,pending=[];
  let dirty=true,frame=0,last=0,popupAt=0;
  const tilt=()=>canvas.clientWidth<500?.19:.265;
  function storeRoute(){
    save("index",index);
    trapped=!s.hit && !s.win && !b.solve(s);
    const key="path"+index;
    if(route!==read(key))save(key,route);
    if(s.win) {
      const other=Number(read("best"+index));
      scores[index]=Math.min(scores[index]||Infinity,s.t,Number.isSafeInteger(other)&&other>=b.par?other:Infinity);
      save("best"+index,scores[index]);
    }
  }
  function configure(i,reset=false) {
    index=i;b=Desk.board(i);s=b.initial;history=[s];route="";
    if(!reset) {
      const old=read("path"+index);
      if(old && /^[0-4]+$/.test(old))for(const d of old) {
        const next=b.move(s,+d);
        if(!next)break;
        route+=d;history.push(s=next);
      }
    }
    // Replaying a cleared desk starts a fresh run. Its medal stays intact.
    if(s.win && scores[i]){s=b.initial;history=[s];route=""}
    angle=spin=stepLength=turned=popupAt=0;
    look=1;tip="";hint=hover=-1;drag=preview=null;pending=[];
    storeRoute();refresh();
    if(s.win||s.hit)openModal(s.win?"win":"lose");
  }
  function text(id,value){
    const el=$(id);if(el.textContent!==value)el.textContent=value;
  }
  function label(el,key){
    el.setAttribute("aria-label",tr(key));el.title=tr(key);
  }
  function setMessage(key){
    tip=key;tipUntil=performance.now()+2050;refresh();
  }
  const localDirection=d=>((d-spin)%4+4)%4;
  function refresh() {
    invalidate();
    const slot=preview?.slots[preview.choice];
    const visible=slot?.preview||s;
    const danger=b.view(visible).danger.has(visible.cell);
    const ready=s.mask===b.all;
    text("index",String(index+1).padStart(2,"0"));text("count",Desk.count(s.mask)+"/"+b.stars.length);
    text("steps",tr("steps",{n:s.t}));text("par",b.par);$("target").title=tr("par",{n:b.par});
    $("target").setAttribute("aria-label",$("target").title);
    $("count").parentElement.classList.toggle("ready",ready);
    $("undo").disabled=s.t===0;
    $("undo").classList.toggle("guided",trapped);
    $("wait").classList.toggle("danger",danger);
    $("hint").classList.toggle("guided",hint>=0);
    let what=tip||(trapped?"trap":hint===4?"suggestWait":hint>=0?"recommend":danger?"alert":ready?"home":
      s.t<4?["begin","patrol","climb","bridge","climb","drawers","drawers","bridge"][index]||"goal":"goal");
    if(what==="begin"&&s.t>0)what="timing";
    $("wait").classList.toggle("guided",hint===4&&!slot);
    const safe=slot?.safe&&!preview.cancel;
    text("note",slot?(safe?"✓ ":"✕ ")+tr("wait")+" × "+slot.delay+" · "+tr(preview.keyboard?"keyTime":"slideTime"):tr(what));
    $("note").classList.toggle("alert",slot?!safe:["alert","trap","blocked"].includes(what));
  }
  function button(parent,key,action,main=false) {
    const el=document.createElement("button");el.textContent=tr(key);
    if(main)el.className="main";
    el.onclick=()=>{fx("tap");close();action?.()};
    parent.append(el);
  }
  function paragraph(key,args,cls=""){
    const p=document.createElement("p");p.textContent=tr(key,args);
    p.className=cls;$("detail").append(p);
  }
  function portrait(win){
    const g=$("portrait").getContext("2d"),a=Toys(g);
    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,180,113);g.translate(90,106);
    g.lineJoin="round";g.lineCap="round";a.shadow(0,0,46,7);
    a.bot({mood:win?"win":"caught"});
    if(win){
      a.star(53,-68,14,.2);a.shine(-48,-77,8,"#ffcc6b");a.shine(-58,-54,5,"#ffcc6b");
    }else{
      a.path("M39 -83 l10 -10 M43 -76 l13 -3 M28 -88 l3 -10",null,"#c75b45",3);
    }
  }
  let focusBack;
  function openModal(kind) {
    if(!modal)focusBack=document.activeElement;
    if(preview)cancelTiming();
    modal=kind;popupAt=0;drag=null;pending=[];
    const won=kind==="win",lost=kind==="lose",levels=kind==="levels";
    $("shade").hidden=false;$("close").hidden=lost||won;
    $("portrait").hidden=!(lost||won);
    document.querySelector(".shell").inert=true;
    const detail=$("detail"),actions=$("actions");
    detail.replaceChildren();actions.replaceChildren();
    detail.className=levels?"grid":"";
    let head=kind;
    if (won||lost) {
      head=lost?"spotted":scores.every(Boolean)?"complete":"escaped";
      portrait(won);
      if(won){
        paragraph(s.t===b.par?"medal":"par",{n:b.par});
        const p=document.createElement("p");
        p.textContent=tr("steps",{n:s.t})+"　 ·　 "+tr("best",{n:scores[index]});detail.append(p);
        button(actions,"again",()=>configure(index,true));
        const next=index+1<size?index+1:scores.findIndex(v=>!v);
        if(next>=0){button(actions,"levels",()=>openModal("levels"));button(actions,"next",()=>configure(next),true)}
        else button(actions,"levels",()=>openModal("levels"),true);
      } else {
        paragraph("tryHere");
        button(actions,"again",()=>configure(index,true));
        button(actions,"undo",undo,true);
      }
    }else if(levels){
      for(let j=0;j<size;j++){
        const el=document.createElement("button");el.textContent=j+1;
        if(j===index)el.classList.add("here");
        if(scores[j]){
          const gold=Desk.board(j).par===scores[j];
          if(gold)el.classList.add("gold");
          const small=document.createElement("small");
          small.innerHTML=icon(gold?"medal":"check");small.append(String(scores[j]));el.append(small);
          el.title=tr("best",{n:scores[j]});
        }
        el.onclick=()=>{fx("tap");close();configure(j)};
        detail.append(el);
      }
      paragraph("progress",{n:scores.filter(Boolean).length,total:size});
      if(window.BooplandFeed){
        const info=document.createElement("p");info.textContent=window.BooplandFeed.saveNote;detail.append(info);
      }
    }else{
      ["star","light","book","drawer"].forEach((shape,i)=>{
        const row=document.createElement("div");row.className="row";
        const mark=document.createElement("i");mark.innerHTML=icon(shape);
        row.append(mark,document.createTextNode(tr("how"+(i+1))));detail.append(row);
      });
      paragraph("timingGuide");
      paragraph("keys",{},"keys");
      button(actions,"done",null,true);
    }
    if(won||lost){
      const a=document.createElement("a");a.href=BooplandI18n.withLanguage("../../games.html");
      a.textContent=BooplandI18n.t("common.back");a.className="return";actions.append(a);
    }
    text("heading",tr(head));
    $("panel").scrollTop=0;
    const active=won||lost?actions.querySelector("button.main"):$("close");
    active?.focus({preventScroll:true});
  }
  function close(){
    modal="";$("shade").hidden=true;document.querySelector(".shell").inert=false;
    if(focusBack?.isConnected)focusBack.focus({preventScroll:true});
    invalidate();
  }
  function dismiss(){
    const old=modal;close();
    if(old==="lose")undo();
    if(old==="win")openModal("levels");
    if(old==="levels"&&s.win)openModal("win");
  }
  function translate(){
    for(const el of document.querySelectorAll("[data-key]"))label(el,el.dataset.key);
    label($("sound"),muted?"soundOn":"soundOff");
    $("sound").innerHTML=icon(muted?"mute":"sound");
    refresh();if(modal)openModal(modal);
  }
  function turn(d) {
    if(modal||popupAt||drag||preview||pending.length)return;
    startAngle=angle;
    spin+=d;turned=performance.now();hover=-1;
    refresh();fx("tap");
  }
  function go(d,scheduled=false) {
    if(modal||popupAt||drag||preview||(!scheduled&&pending.length)||s.win||s.hit)return;
    const n=b.move(s,d);
    if(!n){fx("wait");setMessage("blocked");return}
    const from=s.cell;
    if(from!==n.cell){
      const [dx,dy]=Desk.dir[d];
      const facing=dx*Math.cos(angle+tilt())-dy*Math.sin(angle+tilt());
      if(Math.abs(facing)>.1)look=Math.sign(facing);
    }
    fx(n.hit?"fail":n.win?"win":n.mask!==s.mask?"star":d===4?"wait":n.cell.drawer||n.cell.floor!==from.floor?"jump":"step");
    stepTime=performance.now();stepLength=reduce.matches?0:n.cell.drawer?245:175;
    if(n.hit||n.win)popupAt=stepTime+stepLength+(reduce.matches?60:460);
    s=n;history.push(n);route+=d;
    hint=hover=-1;tip="";storeRoute();refresh();
  }
  function undo() {
    if(!s.t || modal)return;
    cancelTiming();pending=[];
    popupAt=stepLength=0;history.pop();s=history.at(-1);
    route=route.slice(0,-1);tip="";hint=hover=-1;
    storeRoute();refresh();fx("tap");
  }
  function suggest(){
    if(modal || popupAt || pending.length || preview)return;
    const path=b.solve(s);fx("tap");
    if(path){hint=Number(path[0]);tip="";refresh()}
    else setMessage("trap");
  }
  let idleTimer=0;
  function wake(){
    if(frame||document.hidden)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    frame=requestAnimationFrame(render);
  }
  function invalidate(){dirty=true;wake()}
  function render(now) {
    frame=0;
    if(document.hidden)return;
    if(tip&&now>tipUntil){tip="";refresh()}
    if(popupAt && now>=popupAt) openModal(s.win?"win":"lose");
    if (turned) {
      const t=reduce.matches?1:Math.min(1,Math.max(0,(now-turned)/255));
      angle=startAngle+(spin*Math.PI/2-startAngle)*(1-(1-t)**3);
      if(t>=1)turned=0;
      dirty=true;
    }
    const fraction=stepLength?Math.max(0,Math.min(1,(now-stepTime)/stepLength)):1;
    if(stepLength)dirty=true;
    if(fraction>=1)stepLength=0;
    if(pending.length&&!stepLength&&!modal){
      go(pending.shift(),true);
      wake();
      return;
    }
    if(dirty || (!modal&&!reduce.matches&&now-last>=65)) {
      const time=reduce.matches?0:now;
      if(preview){
        const slot=preview.slots[preview.choice];
        stage.draw(b,slot.preview,angle+tilt(),{time,fraction:1,look,hint:-1,hover:-1,preview});
      }else stage.draw(b,s,angle+tilt(),{time,prev:history.at(-2),fraction,hint,hover,look});
      dirty=false;last=now;
    }
    if(turned||stepLength||popupAt)wake();
    else if(!modal&&!reduce.matches)idleTimer=setTimeout(wake,60);
    else if(tip)idleTimer=setTimeout(wake,Math.max(1,tipUntil-now));
  }
  function explore(dir,keyboard=false) {
    const slots=b.departures(s,dir);
    if(!slots.length)return;
    preview={slots,dir,choice:0,origin:s.cell,keyboard,cancel:false};
    fx("tap");refresh();
  }
  function cancelTiming() {
    if(!drag&&!preview)return;
    clearTimeout(drag?.timer);
    drag=preview=null;hover=-1;refresh();
  }
  function commitTiming(){
    const {dir,slots,choice,cancel}=preview;
    cancelTiming();
    if(cancel||!slots[choice].safe)return;
    pending=[...Array(choice).fill(4),dir];
    go(pending.shift(),true);
  }
  function scrub(dx,dy){
    const n=Math.min(preview.slots.length-1,Math.round(Math.abs(dx)/24));
    const cancel=Math.abs(dy)>46;
    if(n!==preview.choice||preview.cancel!==cancel){
      preview.choice=n;preview.cancel=cancel;refresh();
    }
  }
  function relative(e){
    const rect=canvas.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  canvas.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button!==0||modal||popupAt||turned||pending.length)return;
    if(preview){cancelTiming();return}
    canvas.setPointerCapture(e.pointerId);
    const [x,y]=relative(e);
    drag={x,y,angle,id:e.pointerId,rotating:false,dir:stage.pick(x,y)};
    if(drag.dir>=0&&drag.dir<4){
      const held=drag;
      drag.timer=setTimeout(()=>{
        if(drag===held&&!held.rotating)explore(held.dir);
      },280);
    }
    hover=drag.dir;invalidate();
  });
  canvas.addEventListener("pointermove",e=>{
    if(!e.isPrimary)return;
    const [x,y]=relative(e);
    if(drag) {
      const dx=x-drag.x;
      if(preview){scrub(dx,y-drag.y);return}
      if(Math.hypot(dx,y-drag.y)>10)clearTimeout(drag.timer);
      if(Math.abs(dx)>10)drag.rotating=true;
      if(drag.rotating){
        angle=drag.angle+dx/Math.max(90,canvas.clientWidth*.31);
        hover=-1;invalidate();
      }
      return;
    }
    if(e.pointerType!=="touch") {
      const d=stage.pick(x,y);
      canvas.style.cursor=d<0?"grab":"pointer";
      if(d!==hover){hover=d;invalidate()}
    }
  });
  canvas.addEventListener("pointerleave",()=>{hover=-1;invalidate()});
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(preview){
      if(e.type==="pointerup"){
        const [x,y]=relative(e);scrub(x-drag.x,y-drag.y);
        commitTiming();
      }else cancelTiming();
      return;
    }
    clearTimeout(drag.timer);
    const prev=drag;drag=null;hover=-1;invalidate();
    const [x,y]=relative(e);
    if(prev.rotating){
      startAngle=angle;
      const dx=x-prev.x;
      if(Math.abs(dx)>32 && e.type==="pointerup")spin+=Math.sign(dx)*Math.max(1,Math.round(Math.abs(angle-prev.angle)/(Math.PI/2)));
      turned=performance.now();refresh();
    }else if(e.type==="pointerup" && Math.abs(y-prev.y)<20){
      const d=prev.dir>=0?prev.dir:stage.pick(x,y);
      if(d>=0)go(d);else if(!stepLength)setMessage("tooFar");
    }
  }
  for(const ev of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(ev,release);
  $("sound").onclick=()=>{muted=!muted;save("mute",muted?1:0);translate();fx("tap")};
  $("help").onclick=()=>{if(!popupAt)openModal("help")};
  $("levels").onclick=()=>{if(!popupAt)openModal("levels")};
  $("close").onclick=dismiss;
  $("shade").onclick=e=>{if(e.target===$("shade")&&!s.hit&&!s.win)dismiss()};
  $("reset").onclick=()=>{fx("tap");configure(index,true)};
  $("undo").onclick=undo;$("hint").onclick=suggest;
  $("cw").onclick=()=>turn(1);$("ccw").onclick=()=>turn(-1);
  $("wait").onclick=()=>go(4);
  document.addEventListener("keydown",e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    const key=e.key.toLowerCase();
    if(modal){
      if(key==="escape"){e.preventDefault();dismiss()}
      if(key==="z"&&modal==="lose"){e.preventDefault();close();undo()}
      return;
    }
    const d=["arrowup","arrowright","arrowdown","arrowleft","w","d","s","a"].indexOf(key);
    if(preview){
      if(key==="escape"){e.preventDefault();cancelTiming();return}
      if(!preview.keyboard)return;
      if(d>=0){
        e.preventDefault();
        preview.choice=Math.max(0,Math.min(preview.slots.length-1,preview.choice+(d%4===1||d%4===2?1:-1)));
        refresh();
      }
      if(key==="enter"){e.preventDefault();commitTiming()}
      return;
    }
    if(d>=0){
      e.preventDefault();
      if(e.shiftKey&&!drag&&!pending.length&&!popupAt&&!turned)explore(localDirection(d),true);
      else if(!e.shiftKey)go(localDirection(d));
    }
    if(key===" " && !e.target.closest?.("a,button")){
      e.preventDefault();go(4);
    }
    if(key==="q"||key==="e"){e.preventDefault();turn(key==="q"?-1:1)}
    if(key==="z"){e.preventDefault();undo()}
  });
  function interruptTiming(){
    if(preview||drag&&!drag.rotating)cancelTiming();
  }
  window.addEventListener("blur",interruptTiming);
  window.addEventListener("resize",interruptTiming);
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){interruptTiming();cancelAnimationFrame(frame);frame=0;ac?.suspend().catch(()=>{})}
    else invalidate()
  });
  window.addEventListener("boopland:languagechange",translate);
  new ResizeObserver(()=>{invalidate()}).observe(canvas);
  reduce.addEventListener("change",()=>{invalidate()});
  // Fine paper grain is drawn once, including over the figures.
  const tile=document.createElement("canvas");tile.width=tile.height=156;
  const c=tile.getContext("2d"),grain=c.createImageData(156,156);
  for(let i=0;i<grain.data.length;i+=4) {
    const value=Math.random()*195+60;
    grain.data[i]=grain.data[i+1]=grain.data[i+2]=value;grain.data[i+3]=Math.random()*144;
  }
  c.putImageData(grain,0,0);$("paper").style.backgroundImage="url("+tile.toDataURL()+")";
  configure(index);translate();
})();
