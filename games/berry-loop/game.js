(() => {
  "use strict";
  const O=Orchard, A=Paint, $=id=>document.getElementById(id);
  const t=(key,values)=>BooplandI18n.t("berry-loop."+key,values);
  const board=$("board"),ctx=board.getContext("2d"),dialog=document.querySelector("dialog");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const key="boopland.berry-loop.v1";
  const pictures=A.sprites.map(s=>s.toDataURL());
  $("vineA").src=$("vineB").src=pictures[9];
  $("can").src=pictures[7];$("basket").src=pictures[8];
  document.documentElement.style.setProperty("--grain","url("+A.paper.toDataURL()+")");

  const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  if(!window.BooplandProgress||!window.BooplandBook)return;
  const book=window.BooplandBook({pages:['runs'],merge(next,other){
    if(int(other.best,1e9))next.best=Math.max(next.best,other.best);
    next.stars=next.stars.map((v,i)=>int(other.stars?.[i],3)?Math.max(v,other.stars[i]):v);
  }});
  const freshData=()=>({active:1,best:0,stars:Array(36).fill(0),runs:{}});
  let data=freshData(),unsaved=false;
  function readBook(){
  if(unsaved)return;
  try {
    const raw=JSON.parse(book.getItem(key));
    if(raw && int(raw.active,36) && int(raw.best,1e9) && Array.isArray(raw.stars) && raw.stars.length===36 &&
       raw.stars.every(v=>int(v,3)) && raw.runs && typeof raw.runs==="object" && !Array.isArray(raw.runs)) data=raw;
    else if(!raw)data=freshData();
  }catch{unsaved=true}
  }
  readBook();
  function restore(level) {
    const r=data.runs[level], s=O.create(level);
    if(r && r.level===level && Array.isArray(r.board) && r.board.length===s.n**2 && r.board.every(i=>int(i,s.k-1)) &&
       Array.isArray(r.counts) && r.counts.length===7 && r.counts.every(v=>int(v,1e6)) && r.moves>0 && int(r.moves,s.steps) &&
       int(r.water,1) && int(r.score,1e9) && int(r.seed,2**32-1) &&
       Array.isArray(r.flowers) && r.flowers.every(i=>s.flowers.includes(i))) {
      const run={...r,n:s.n,k:s.k,steps:s.steps,target:s.target};
      if(!O.over(run)&&O.possible(run))return run;
    }
    return s;
  }
  if (window.BooplandFeed) data.active = window.BooplandFeed.pick(data.stars.length) + 1;
  let s=restore(data.active);
  function save() {
    data.active=s.level;
    if(!O.over(s)) data.runs[s.level]=s;
    else {
      delete data.runs[s.level];
      if(O.won(s)){
        data.stars[s.level-1]=Math.max(stars(),data.stars[s.level-1]);
        data.active=Math.min(36,s.level+1);
      }
      if(!s.level && s.score>data.best){s.record=true;data.best=s.score;}
    }
    try{book.setItem(key,JSON.stringify(data));unsaved=false}catch{unsaved=true}
  }
  const stars=()=>Math.min(s.moves+1,3);
  let path=[],pointer=null,tipEnd=null,keyboard=-1,frame=0,nextHint=0,hint=[],idleTimer;
  let combo=0, lastPaint=0;
  let anim=null,pulse=null,mode="",page=0,toast="",toastTimer,traceTime=0;
  const first=()=>s.level===1 && s.moves===s.steps && s.water===1;
  const now=()=>performance.now();
  function node(tag,content,cls) {
    const n=document.createElement(tag);
    if(content!==undefined)n.textContent=content;
    if(cls)n.className=cls;
    return n;
  }
  function img(i,cls) {
    const el=node("img",undefined,cls);
    el.src=pictures[i];el.alt=i<=6?t("fruit").split(",")[i]:"";return el;
  }
  function order(field,counts=s.counts,score=s.score) {
    field.replaceChildren();
    field.classList.toggle("many",s.target.filter(Boolean).length>2);
    if(!s.level){
      for(const [k,v] of [["score",score],["best",data.best]]){
        const el=node("div",v,"score");el.prepend(node("small",t(k)));field.append(el);
      }
    }else s.target.forEach((goal,i)=>{
      if(!goal)return;
      const remaining=Math.max(0,goal-counts[i]);
      const el=node("div",undefined,"goal"+(!remaining?" done":""));
      el.append(img(i),node("b",remaining||"✓"));field.append(el);
    });
  }
  function hud(){
    $("levels").querySelector("span").textContent=s.level?t("level",{n:s.level}):t("free");
    $("moves").textContent=s.moves;
    $("moves").classList.toggle("low",s.moves<=2);
    $("water").disabled=!s.water||!!anim||O.over(s);
    $("water").querySelector("b").textContent="×"+s.water;
    // A harvest is already committed and saved before the berries fall.
    // Keep navigation available unless the result sheet is about to open.
    const finishing=!!anim&&O.over(s);
    $("restart").disabled=finishing;
    $("levels").disabled=finishing;
    $("help").disabled=finishing;
    if(!anim) order($("goals"));
    label();
  }
  function label(){
    let key=toast;
    if(O.closed(path)) key="release";
    else if(path.length) key=path.length>=3?"gravity":"drag";
    else if(!key){
      if(first())key="guide";
      else if(!s.level)key="challenge";
      else if(O.left(s,5))key="flower";
      else if(O.left(s,6)||s.level===1)key="loop";
      else if(!s.water)key="fall";
      else if(s.level===2||s.moves<=4)key="power";
      else key=["drag","fall","loop","stars"][s.level%4];
    }
    const line=key==="release"?(O.gravity(path,s.n)<0?"↺ ↑  ":"↻ ↓  ")+t(key,{n:s.board.filter(i=>i===s.board[path[0]]).length}):
      key==="combo"?t(key,{n:combo}):t(key);
    if($("tip").textContent!==line)$("tip").textContent=line;
  }
  function tell(key,duration=1800){
    clearTimeout(toastTimer);toast=key;label();
    if(key)toastTimer=setTimeout(()=>{toast="";label();},duration);
  }
  function wake(){
    if(!frame && !document.hidden)frame=requestAnimationFrame(draw);
  }
  function suggest(p,delay=0) {
    clearTimeout(idleTimer);hint=[];wake();
    if(!p && !delay)return;
    const start=()=>{
      hint=p||O.suggest(s);nextHint=now();wake();
    };
    if(delay)idleTimer=setTimeout(start,delay);else start();
  }
  function idle(){
    if(first())suggest([6,7,12,11,6]);
    else suggest(null,6500);
  }
  function reset(level,fresh=false){
    if(!fresh)readBook();
    cancel();anim=null;pulse=null;keyboard=-1;
    s=fresh?O.create(level):restore(level);
    save();dismiss();hud();tell("");idle();
  }

  // Coordinates in cells, including a paper margin on all sides.
  const pad=.23, pos=i=>[i%s.n+.5,Math.floor(i/s.n)+.5];
  const clamp=x=>Math.max(0,Math.min(1,x));
  function pen(color,width,dash=[]){
    ctx.lineJoin=ctx.lineCap="round";ctx.lineWidth=width;ctx.strokeStyle=color;
    ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  function circle(x,y,r,fill,edge,w=.02){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(edge)pen(edge,w);
  }
  function glint(x,y,r){
    ctx.beginPath();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,d=i%2?r*.28:r;
      ctx.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
    }
    ctx.closePath();ctx.fillStyle="#ffce62";ctx.fill();pen("#fff7df",.018);
  }
  function trace(p,end,color,opacity=1){
    ctx.save();ctx.globalAlpha=opacity;
    ctx.beginPath();p.forEach(i=>ctx.lineTo(...pos(i)));
    if(end)ctx.lineTo(...end);
    if(O.closed(p)){ctx.fillStyle=color+"30";ctx.fill();}
    pen("#fff8dd",.23);pen(color,.142);pen("#fff5cc",.018,[.054,.087]);
    ctx.restore();
  }
  // The stitched thread springs back along the selected path as the fruit pops.
  function cord(p,end,color,phase){
    const last=pos(p.at(-1)),pts=p.map(pos);
    if(end&&!O.closed(p))pts.push(end);
    const slack=(1-phase)**2*(pts.length-1),i=Math.floor(slack);
    if(!slack)return;
    ctx.save();ctx.globalAlpha=1-phase;
    ctx.beginPath();
    for(let j=0;j<=i;j++)ctx.lineTo(...pts[j]);
    if(i<pts.length-1){
      const a=pts[i],b=pts[i+1],f=slack-i;
      ctx.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);
    }
    pen("#fff6d6",.093);pen(color,.058);
    for(let j=0;j<=Math.min(i,p.length-1);j++)circle(...pts[j],.073,color,"#fff7df",.025);
    if(O.closed(p))glint(...last,.145);
    ctx.restore();
  }
  function guide(time){
    const guideColor=A.colors[s.board[hint[0]]];
    ctx.beginPath();hint.forEach(i=>ctx.lineTo(...pos(i)));
    pen("#fff8e7",.094);pen(guideColor,.053,[.066,.092]);
    let a=reduced.matches?0:Math.min(.9999,((time-nextHint+2800)%2800)/2050)*(hint.length-1);
    const j=Math.floor(a),p=pos(hint[j]),q=pos(hint[j+1]);
    const x=p[0]+(q[0]-p[0])*(a-j),y=p[1]+(q[1]-p[1])*(a-j);
    circle(x,y,.157,"#fffdf4c7",guideColor,.029);
    circle(x,y,.081,guideColor,"#fffae7");
    if(O.closed(hint))glint(...pos(hint[0]).map(v=>v-.31),.13);
  }
  function berry(i,v,y,scale=1,angle=0){
    const x=pos(i)[0];
    ctx.fillStyle="#9d673b24";ctx.beginPath();
    ctx.ellipse(x+.012,y+.324*scale,.284*scale,.055*scale,0,0,Math.PI*2);ctx.fill();
    A.stamp(ctx,v,x,y,.96*scale,angle+.12*Math.sin(i*44.7+v*5));
  }
  function draw(time){
    frame=0;
    if(!anim && !path.length && hint.length && time-lastPaint<29 && time>=nextHint && !reduced.matches){wake();return;}
    lastPaint=time;
    if(anim)advance(time);
    const unit=board.width/(s.n+2*pad);
    ctx.setTransform(unit,0,0,unit,unit*pad,unit*pad);
    ctx.clearRect(-pad,-pad,s.n+2*pad,s.n+2*pad);
    const wave=anim?.waves[anim.index], phase=anim?.phase??0;
    const picking=wave&&phase<1;
    const b=wave?(picking?wave.before:wave.after):s.board;
    const flowers=picking?wave.oldFlowers:wave?wave.flowers:s.flowers;
    for(let x=1;x<s.n;x++)for(let y=1;y<s.n;y++){
      ctx.beginPath();ctx.moveTo(x-.055,y);ctx.lineTo(x+.055,y);
      ctx.moveTo(x,y-.055);ctx.lineTo(x,y+.055);pen("#d4c09f",.015);
    }
    for(const i of flowers){
      const [x,y]=pos(i);
      ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.roundRect(-.46,-.46,.92,.92,.18);
      ctx.fillStyle="#ffe7a2";ctx.fill();pen("#d39a3e",.022,[.05,.05]);ctx.restore();
    }
    const loop=O.closed(path),show=path.length?path:hint,accent=A.colors[b[show[0]]];
    const bounce=reduced.matches?0:Math.sin(time*.007);
    const pop=pulse?clamp((time-pulse.start)/420):1;
    if(pop>=1)pulse=null;
    for(let i=0;i<b.length;i++){
      const [x,y]=pos(i);
      const lit=show.includes(i)||loop&&b[i]===b[path[0]];
      if(lit){
        circle(x,y,.46,accent+"24",accent,.023);
        
      }
    }
    if(path.length)trace(path,loop?null:tipEnd,accent);
    
    ctx.save();ctx.beginPath();ctx.rect(-.11,-.11,s.n+.22,s.n+.22);ctx.clip();
    for(let i=0;i<b.length;i++){
      const [x,y]=pos(i),picked=picking&&wave.take.includes(i);
      const lit=show.includes(i)||loop&&b[i]===b[path[0]];
      let scale=lit?1.055+bounce*.025:1,angle=0,offset=0;
      if(picked){
        scale=Math.max(0,1+Math.sin(phase*Math.PI)*.24-phase**2);angle=phase*.46;
      }else if(wave&&!picking&&wave.drop[i]){
        const f=phase-1;
        offset=-wave.drop[i]*Math.max(0,1-(f/.78)**2);
        if(f>.78)offset=-Math.sign(wave.drop[i])*Math.sin((f-.78)*Math.PI/.22)*.072;
        angle=offset*.08;
      }
      if(pulse?.tiles.includes(i))scale+=Math.sin(pop*Math.PI)*.17;
      if(path.at(-1)===i&&!reduced.matches)scale+=.1*Math.max(0,1-(time-traceTime)/140);
      ctx.globalAlpha=(show.length&&!lit)?(path.length?.62:.78):1;
      if(scale>0)berry(i,b[i],y+offset,scale,angle);
      ctx.globalAlpha=1;
    }
    ctx.restore();
    for(const i of flowers){
      const [x,y]=pos(i);
      A.stamp(ctx,5,x+.29,y+.29,.4);
    }
    if(wave){
      for(const i of wave.take){
        const [x,y]=pos(i);
        for(let j=0;j<5;j++){
          const angle=i+j*1.2566,dist=.17+phase*.3;
          const sx=x+Math.cos(angle)*dist,sy=y+Math.sin(angle)*dist+phase*phase*.066;
          const r=.068*Math.sin(phase*Math.PI/2);
          if(j%2)glint(sx,sy,r*1.8);
          else circle(sx,sy,r,A.colors[wave.before[i]]);
        }
      }
    }
    if(path.length){
      cord(path,tipEnd,accent,0);
      if(loop){
        const g=O.gravity(path,s.n);
        for(let x=0;x<s.n;x++){
          const y=g>0?s.n-.1:.1;
          ctx.beginPath();ctx.moveTo(x+.37,y-g*.09);ctx.lineTo(x+.5,y);ctx.lineTo(x+.63,y-g*.09);
          pen('#fff8dd',.107);pen('#3b705d',.052);
        }
      }
      if(loop)for(let i=0;i<b.length;i++){
        if(b[i]===b[path[0]]&&!path.includes(i)){
          const [x,y]=pos(i);glint(x+.32,y-.30,.134+bounce*.024);
        }
      }
    }
    if(picking&&anim.line.length)cord(anim.line,null,A.colors[b[anim.line[0]]],phase);
    if(wave&&!s.level){
      const [x,y]=pos(wave.take[Math.floor(wave.take.length/2)]);
      ctx.save();
      ctx.globalAlpha=Math.min(1,(2-phase)*2);
      ctx.textAlign="center";ctx.lineJoin="round";ctx.lineWidth=.09;
      ctx.font="bold .4px Georgia";ctx.strokeStyle="#fff8e0";ctx.fillStyle="#81433a";
      const num="+"+wave.points,px=Math.max(.57,Math.min(x,s.n-.57)),py=Math.max(.32,y-.35*phase);
      ctx.strokeText(num,px,py);ctx.fillText(num,px,py);
      ctx.restore();
    }
    if(hint.length)guide(time);
    if(keyboard>=0){
      const [x,y]=pos(keyboard);ctx.beginPath();ctx.roundRect(x-.484,y-.484,.968,.968,.2);pen("#395930",.042);
    }
    if(!dialog.open&&(anim||(!reduced.matches&&(hint.length||path.length||pulse))))wake();
  }
  function resize(){
    const side=Math.round(board.getBoundingClientRect().width*Math.min(3,devicePixelRatio||1));
    if(!side || (board.width===side && board.height===side))return;
    if(pointer!==null)cancel();
    // Resizing clears the bitmap. Paint before the next frame even if the hint is throttled.
    board.width=board.height=side;
    if(frame)cancelAnimationFrame(frame);
    lastPaint=-Infinity;
    draw(now());
  }
  new ResizeObserver(resize).observe(board);
  window.addEventListener("resize",resize);


  function advance(time){
    const a=anim;
    const d=reduced.matches?165:465;
    const elapsed=Math.max(0,time-a.start);
    if(elapsed>=a.waves.length*d){
      anim=null;hud();
      const patch=a.waves.at(-1).rescue;
      if(O.over(s))open("result");
      else if(patch)grow(patch);
      else {if(!toast)label();idle();}
      return;
    }
    const index=Math.floor(elapsed/d);
    a.phase=(elapsed%d)/d*2;
    if(a.index!==index){
      a.index=index;
      const w=a.waves[index];
      order($("goals"),w.counts,w.score);
      if(index){combo=index+1;tell("combo",1100);}
      else if(O.closed(a.line))tell("loop",1100);
    }
    if(index)a.line=[];
  }
  function grow(patch){
    pulse={start:now(),tiles:patch};tell("sprout");suggest([...patch,patch[0]]);
  }
  function start(i) {
    clearTimeout(idleTimer);hint=[];path=[i];tipEnd=null;traceTime=now();tell("");wake();
  }
  function extend(i) {
    const last=path.at(-1);
    if(i===last||!O.near(i,last,s.n)||s.board[i]!==s.board[last])return false;
    if(i===path.at(-2))path.pop();
    else if(!O.closed(path))path.push(i);
    else return false;
    traceTime=now();label();wake();return true;
  }
  function commit(){
    pointer=null;tipEnd=null;
    if(path.length<2){
      path=[];tell("drag");idle();return;
    }
    const line=path;path=[];pulse=null;
    const waves=O.harvest(s,line);
    anim={waves,line,start:now(),index:-1};
    save();hud();wake();
  }
  function cancel(){
    pointer=null;path=[];tipEnd=null;label();idle();
  }
  let previous;
  function locationOf(e){
    const r=board.getBoundingClientRect(),k=(s.n+pad*2)/r.width;
    return [(e.clientX-r.left)*k-pad,(e.clientY-r.top)*k-pad];
  }
  function at([x,y],radius){
    if(x<0||x>=s.n||y<0||y>=s.n)return -1;
    return Math.hypot(x%1-.5,y%1-.5)<=radius ? Math.floor(y)*s.n+Math.floor(x) : -1;
  }
  function slide(e){
    const end=locationOf(e);
    // Interpolate coarsely sampled drags without accepting diagonal corner cuts.
    const dx=end[0]-previous[0],dy=end[1]-previous[1];
    const count=Math.min(100,Math.ceil(Math.hypot(dx,dy)*8));
    for(let j=1;j<=count;j++){
      const i=at([previous[0]+dx*j/count,previous[1]+dy*j/count],.42);
      if(i>=0)extend(i);
    }
    previous=end;
    const [x,y]=pos(path.at(-1)),ax=end[0]-x,ay=end[1]-y;
    const elastic=.76/Math.max(.76,Math.hypot(ax,ay));
    tipEnd=[x+ax*elastic,y+ay*elastic];wake();
  }
  board.onpointerdown=e=>{
    if(e.button!==0||anim||pointer!==null||O.over(s)||dialog.open)return;
    previous=locationOf(e);
    const i=at(previous,.62);if(i<0)return;
    e.preventDefault();keyboard=-1;pointer=e.pointerId;board.setPointerCapture(pointer);start(i);
  };
  board.onpointermove=e=>{if(pointer===e.pointerId)slide(e);};
  board.onpointerup=e=>{if(pointer===e.pointerId){slide(e);commit();}};
  board.onpointercancel=board.onlostpointercapture=e=>{if(e.pointerId===pointer)cancel();};
  board.oncontextmenu=e=>e.preventDefault();
  board.onfocus=()=>{if(keyboard<0){keyboard=0;wake();}};
  board.onblur=()=>{keyboard=-1;if(pointer===null&&path.length)cancel();wake();};
  board.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(pointer!==null||anim||O.over(s))return;
    const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:s.n,ArrowUp:-s.n}[e.key];
    if(!step&&!["Enter"," ","Escape"].includes(e.key))return;
    e.preventDefault();
    if(keyboard<0)keyboard=0;
    if(step){
      const next=keyboard+step;
      if(next>=0&&next<s.board.length&&O.near(next,keyboard,s.n)&&(!path.length||extend(next)))keyboard=next;
    }else if(e.key==="Escape")cancel();
    else if(!e.repeat){if(path.length)commit();else start(keyboard);}
    wake();
  };
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      if(path.length)cancel();
      if(frame){cancelAnimationFrame(frame);frame=0;}
    }else wake();
  });
  window.addEventListener("blur",()=>{if(path.length)cancel();});
  reduced.addEventListener("change",wake);

  const sheet=$("sheet");
  function button(key,fn,cls){
    const el=node("button",t(key),cls);el.onclick=fn;return el;
  }
  const primary=(key,fn)=>button(key,fn,"primary");
  function dismiss(){
    mode="";dialog.close();wake();
  }
  function back(){
    if(O.over(s)){
      if(mode==="result"){page=Math.floor((s.level?s.level-1:0)/12);open("levels");}
      else open("result");
    }else dismiss();
  }
  function open(which) {
    if(which==="levels")readBook();
    if(path.length)cancel();
    mode=which;
    $("close").hidden=mode==="result";
    const result=s.level?(O.won(s)?(s.level===36?"all":"win"):"lose"):(s.record?"record":"finish");
    $("heading").textContent=t(mode==="result"?result:mode);
    sheet.replaceChildren();
    const actions=node("div",undefined,"actions");
    if(mode==="help"){
      for(const [i,k] of [[8,s.level?"task":"challenge"],[0,"drag"],[6,"loop"],[6,"gravity"],[1,"fall"],[5,s.level?"flower":"points"],[7,"power"],...(s.level?[[8,"stars"]]:[])]){
        const p=node("p",t(k),"rule");p.prepend(img(i));sheet.append(p);
      }
      actions.append(primary("resume",dismiss));
    }
    if(mode==="restart"){
      sheet.append(node("p",t("confirm")));
      actions.append(button("resume",dismiss),primary("restart",()=>reset(s.level,true)));
    }
    if(mode==="levels"){
      const pager=node("div",undefined,"pager"),grid=node("div",undefined,"grid");
      for(const d of [-1,1]){
        const arrow=node("button",d<0?"‹":"›","icon");
        arrow.disabled=page+d<0||page+d>2;
        arrow.setAttribute("aria-label",t(d<0?"prevPage":"nextPage"));
        arrow.onclick=()=>{page+=d;open("levels");};
        pager.append(arrow);
        if(d<0)pager.append(node("span",(page*12+1)+" – "+(page*12+12)+"   ·   ★ "+data.stars.reduce((a,b)=>a+b,0)));
      }
      for(let i=page*12+1;i<=page*12+12;i++){
        const btn=node("button",i,i===s.level?"current":"");
        btn.disabled=!window.BooplandFeed && i>1&&!data.stars[i-2];
        btn.append(node("span","★".repeat(data.stars[i-1])));
        btn.onclick=()=>reset(i);
        grid.append(btn);
      }
      sheet.append(pager,grid);
      actions.append(primary("free",()=>reset(0)));
    }
    if(mode==="result"){
      if(O.won(s)){
        sheet.append(img(8,"prize"),node("div","★".repeat(stars())+"☆".repeat(3-stars()),"stars"),
          node("p",t("level",{n:s.level})+" · "+t("moves")+" "+s.moves));
        if(stars()<3)sheet.append(node("p",t("stars")));
      }else {
        const tally=node("div",undefined,"tally");order(tally);
        sheet.append(img(s.level?7:8,"prize"),tally);
        if(s.level)sheet.append(node("p",s.water?t("power"):t("loop")));
      }
      actions.append(button("levels",()=>{page=Math.floor(Math.max(0,s.level-1)/12);open("levels");}));
      if(O.won(s)){
        actions.append(button("again",()=>reset(s.level,true)));
        actions.append(s.level===36?primary("free",()=>reset(0)):primary("next",()=>reset(s.level+1)));
      }else actions.append(primary("again",()=>reset(s.level,true)));
    }
    sheet.append(actions);
    const link=node("a",BooplandI18n.t("common.back"));
    link.href=BooplandI18n.withLanguage("../../games.html");sheet.append(link);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    if(mode==="result")dialog.querySelector(".primary")?.focus({preventScroll:true});
    else $("close").focus({preventScroll:true});
  }
  dialog.oncancel=e=>{e.preventDefault();back();};
  $("close").onclick=back;
  $("levels").onclick=()=>{page=Math.floor(Math.max(0,s.level-1)/12);open("levels");};
  $("restart").onclick=()=>open("restart");
  $("help").onclick=()=>open("help");
  $("water").onclick=()=>{
    if(!s.water||anim||O.over(s))return;
    cancel();s.water=0;
    const patch=O.bloom(s);
    save();hud();grow(patch);
  };
  window.addEventListener("boopland:languagechange",()=>{
    hud();
    if(dialog.open)open(mode);
  });
  hud();resize();idle();
})();


