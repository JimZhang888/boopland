(() => {
  "use strict";
  // Let the shared loader offer Retry if any startup script failed.
  if(!window.BooplandI18n || typeof ToyPhysics==="undefined" || !ToyPhysics ||
    typeof ToyLevels==="undefined" || typeof ToyPaint==="undefined" ||
    BooplandI18n.t("tumble.title")==="tumble.title")return;
  const $=selector=>document.querySelector(selector);
  const t=(key,values)=>BooplandI18n.t("tumble."+key,values);
  const P=ToyPhysics, L=ToyLevels, mode=matchMedia("(prefers-reduced-motion: reduce)");
  const scrub=$("#scrub"),table=$("#table"),ctx=table.getContext("2d"),dialog=$("dialog");
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other){
      L.forEach(({routes},i)=>{
        const path=other.best?.[i];
        if(routes.includes(path)&&(!next.best[i]||path.length<next.best[i].length))next.best[i]=path;
      });
    }
  });
  const saveKey="boopland:tumble-town:v1";
  const pieces=s=>s.filter(p=>p.kind==="tile");
  let index=0,level,state,history=[],best=Array(L.length).fill(""),phase="",note="",hint="",hover="",press;
  let width,height,unit,ground,centerX,frame=0,motion=null,menu="",keyboard=false;
  const route=()=>history.map(h=>h.id).join("");
  const remaining=()=>level.limit-history.length;
  
  const medals=()=>best.filter((s,i)=>s && s.length<=L[i].par).length;
  const progress=()=>t("progress",{n:best.filter(Boolean).length,m:medals()});
  const running=()=>!!motion;
  const watching=()=>!!motion?.replay;
  function save(){
    try{
      (window.BooplandFeed?.storage ?? localProgress).setItem(saveKey,JSON.stringify({index,best,path:route()}));
    }catch{ /* In private browsing the in-memory game still works. */ }
  }
  function restore(){
    let data;
    try{ data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(saveKey)) }catch{}
    if (window.BooplandFeed) index = window.BooplandFeed.pick(L.length);
    if(Number.isInteger(data?.index) && L[data.index])index=data.index;
    if(Array.isArray(data?.best)){
      best=L.map((l,i)=>l.routes.includes(data.best[i])?data.best[i]:"");
    }
    load(index,false);
    const path=data?.path;
    if(typeof path==="string" && path.length<=level.limit){
      for(const id of path){
        if(phase || !pieces(state).some(p=>p.id===id)){load(index,false);break}
        commit(id,P.turn(level,state,id));
      }
    }
    save();refresh();
  }
  function load(i,persist=true){
    motion=null;index=i;level=L[i];history=[];phase=hint=note=hover="";press=null;
    state=level.blocks;
    ToyPaint.clear();resize();
    if(persist){save();refresh()}
  }
  function commit(id,turn){
    history.push({state,id,captures:turn.captures,hit:turn.hit});
    state=turn.state;
    phase=turn.hit?"ouch":turn.win?"win":!remaining()?"empty":"";
    if(phase==="win" && (!best[index] || history.length<best[index].length))best[index]=route();
  }
  function undo(){
    if(watching() || (!history.length && !motion))return;
    if(!motion && history.length)state=history.pop().state;
    if(!motion)phase="";
    motion=null;hint=note=hover="";press=null;
    save();refresh();
  }
  function simulate(id){
    if(phase || running() || dialog.open || !pieces(state).some(p=>p.id===id))return;
    press=null;
    const turn=P.turn(level,state,id,true);
    hover=hint=note="";
    startMotion([{id,from:state,turn}],false);
  }
  function replay(){
    if(watching()){motion=null;refresh();return}
    if(running())return;
    const path=route() || best[index];
    if(!path)return;
    const steps=[];
    let from=level.blocks;
    for(const id of path){
      const turn=P.turn(level,from,id,true);
      steps.push({id,from,turn});
      from=turn.state;
    }
    hint=note=hover="";
    startMotion(steps,true);
  }
  function startMotion(steps,replay){
    motion={steps,replay,i:0,elapsed:0,last:0};
    refresh();
  }
  // A replay can branch at any recorded frame. The experiment never
  // reaches commit(), changes the original steps, or writes to the book.
  const replayStep=()=>motion.steps[motion.i];
  const lastFrame=()=>Math.max(0,Math.floor((Math.round(replayStep().turn.time*120)-1)/2));
  function pose(){
    const m=motion,{turn,id,from}=replayStep();
    if(m.trial){
      const {turn:result}=m.trial;
      paint(result.state,"",result.hit,{from,id,pos:result.time+2,speed:1,captures:result.captures});
      updateCounts(result.state,"–");
      return;
    }
    const frames=turn.frames,view=frames[m.seek];
    paint(view,"",false,{from,id,pos:m.seek/60,speed:1,captures:turn.captures});
    for(const p of pieces(view)){
      halo(p,"#4e713d",true);
      const x=X(p.x),y=Y(p.y),size=Math.max(12,unit*.32);
      oval(x,y,size*.75,size*.75,"#fff8df");ctx.fillStyle="#40582f";
      ctx.textAlign="center";ctx.font="bold "+size+"px Georgia";ctx.fillText(p.id,x,y+size*.34);ctx.textAlign="start";
    }
    updateCounts(view,"–");
  }
  function seek(frame){
    if(!watching())return;
    motion.seek=Math.min(lastFrame(),Math.max(0,frame));
    motion.trial=null;motion.hold=true;
    scrub.value=motion.seek;refresh();
  }
  function split(id){
    if(!motion?.hold||motion.trial)return;
    const {from,id:first,turn}=replayStep(),frame=motion.seek;
    if(!pieces(turn.frames[frame]).some(p=>p.id===id))return;
    const revised=P.turn(level,from,first,true,{id,frame});
    motion.trial={turn:revised,id,frame};
    motion.hold=false;motion.elapsed=0;motion.last=0;
    refresh();
  }
  scrub.onpointerdown=()=>seek(Number(scrub.value));
  scrub.oninput=()=>seek(Number(scrub.value));
  let away=false;
  window.addEventListener("blur",()=>{away=true;press=null});
  window.addEventListener("focus",()=>{away=false;if(motion)motion.last=0;schedule()});
  function tick(time){
    frame=0;
    if(!motion || motion.hold || away || document.hidden || dialog.open)return;
    const m=motion,step=m.steps[m.i],{from,id}=step,turn=m.trial?.turn??step.turn;
    const dt=m.last?Math.min((time-m.last)/1000,.05):0;
    m.last=time;m.elapsed+=dt;
    const lead=m.replay&&!m.trial ? .34 : 0;
    const speed=mode.matches?4:m.replay?Math.max(1.18,turn.time/1.65):Math.max(1.42,turn.time/1.85);
    const pos=(m.elapsed-lead)*speed+(m.trial?.frame||0)/60;
    if(m.replay&&!m.trial)scrub.value=Math.min(lastFrame(),Math.max(0,Math.floor(pos*60)));
    if(pos<0)paint(from,id);
    else{
      const n=Math.min(turn.frames.length-1,Math.floor(pos*60));
      const visible=turn.frames[n];
      paint(visible,"",pos>=turn.time && turn.hit,{from,id,pos,speed,captures:turn.captures});
      if(m.trial)paperBits(step.turn.frames[m.trial.frame].find(p=>p.id===m.trial.id),m.elapsed/.36,false);
      updateCounts(visible,m.trial?"–":level.limit-(m.replay?m.i:history.length)-1);
    }
    if(pos>turn.time+(turn.hit ? .2 : .12)*speed){
      if(m.trial){m.hold=true;refresh();return}
      if(m.i+1<m.steps.length){m.i++;m.elapsed=0;refresh();return}
      motion=null;
      if(!m.replay){commit(id,turn);save()}
      refresh();return;
    }
    schedule();
  }
  function schedule(){
    if(running() && !motion.hold && !frame && !document.hidden && !dialog.open)frame=requestAnimationFrame(tick);
  }
  function resize(){
    ({width,height}=table.getBoundingClientRect());
    if(!width||!height)return;
    const ratio=Math.min(window.devicePixelRatio||1,3);
    table.width=Math.round(width*ratio);table.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const top=Math.max(...level.blocks.map(p=>p.y+p.h/2));
    const avail=level.right-level.left;
    unit=Math.min(width/(avail+.45),height/(top+1.42),125);
    centerX=width/2-(level.right+level.left)*unit/2;
    ground=height/2+unit*(top-.32)/2;
    if(!running()){paint();targets()}else if(motion.hold)pose();else if(dialog.open)paint();else schedule();
  }
  const X=x=>centerX+x*unit,Y=y=>ground-y*unit;
  function stroke(points,color,width,dash=[]){
    ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.stroke();ctx.setLineDash([]);
  }
  function oval(x,y,w,h,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*Math.PI);ctx.fill();
  }
  function paperBits(p,f,shiny){
    if(mode.matches || f<0 || f>1)return;
    const count=shiny?18:11;
    for(let i=0;i<count;i++){
      const a=i*2.4,r=(.42+(i%5)*.14)*f;
      const dx=r*Math.cos(a),dy=(shiny?-1.25:-.65)*f+r*Math.sin(a)+f*f*.73;
      const size=unit*(1-f)*.078;
      ctx.save();ctx.translate(X(p.x+dx),Y(p.y)+dy*unit);ctx.rotate(a+f*3);
      ctx.fillStyle=shiny?["#e99b3c","#81a777","#ffcb4e"][i%3]:ToyPaint.colors[p.id.charCodeAt(0)-65][i%3];
      ctx.fillRect(-size,-size*.5,size*1.8,size);ctx.restore();
    }
  }
  function halo(p,color,dashed){
    ctx.save();ctx.translate(X(p.x),Y(p.y));ctx.rotate(-p.a);
    const w=p.w*unit,h=p.h*unit;
    ctx.lineWidth=Math.max(2,unit*.034);ctx.strokeStyle=color;
    if(dashed)ctx.setLineDash([unit*.09,unit*.075]);
    ctx.beginPath();ctx.roundRect(-w/2-3,-h/2-3,w+6,h+6,unit*.12);ctx.stroke();
    ctx.restore();
  }
  function paint(shapes=state,highlight=hint,danger=history.at(-1)?.hit,fx=null){
    if(!unit)return;
    const u=unit, l=X(level.left),r=X(level.right);
    ctx.clearRect(0,0,width,height);ctx.lineCap=ctx.lineJoin="round";
    const shade=ctx.createLinearGradient(l,0,r,0);
    shade.addColorStop(0,"#e1cc9e22");shade.addColorStop(.5,"#d2b48288");shade.addColorStop(1,"#e1cc9e22");
    oval((l+r)/2,ground+u*.07,(r-l)*.51,u*.16,shade);
    stroke([[l,ground-.25*u],[l,ground],[r,ground],[r,ground-.25*u]],"#a88658",Math.max(1.3,u*.021));
    for(let i=0;i<31;i++){
      const x=l+(r-l)*(i+.24)/31;
      stroke([[x,ground+u*(i%5)*.034],[x+.1*u,ground+.03*u]],"#98622738",.85);
    }
    for(const p of shapes){
      const x=X(p.x),y=Y(p.y);
      if(p.y-p.h/2<.12)oval(x-.04*u,ground+.01*u,p.w*u*.53,.052*u,"#76401729");
      ctx.save();
      ctx.shadowColor="#6a3a1e30";ctx.shadowOffsetX=-u*.035;ctx.shadowOffsetY=u*.045;ctx.shadowBlur=u*.06;
      ToyPaint.draw(ctx,p,x,y,u,-p.a);ctx.restore();
      if(p.kind==="tile" && (p.id===hover || p.id===press?.id))halo(p,"#7a562d",false);
      if(p.id===danger){
        halo(p,"#b74630",true);
        ctx.fillStyle="#a53927";ctx.font="bold "+(.43*u)+"px Georgia";ctx.fillText("!",x-.06*u,y-.87*u);
      }
    }
    // Keep a miniature of every collected toy in the basket it landed in.
    const collected=watching()?motion.steps.slice(0,motion.i).flatMap(s=>s.turn.captures):history.flatMap(h=>h.captures);
    if(fx)collected.push(...fx.captures.filter(p=>fx.pos>=p.at));
    for(const [a,b] of level.mats){
      const saved=collected.filter(p=>p.x>=a && p.x<=b);
      const size=Math.min(.72,(b-a-.08)/saved.length);
      saved.forEach((p,i)=>{
        const x=(a+b)/2+size*(i-(saved.length-1)/2);
        ToyPaint.draw(ctx,p,X(x),Y(size*.39),u*size/p.w,i%2?.1:-.09);
      });
      ToyPaint.draw(ctx,{kind:"mat",w:b-a,h:.9},X((a+b)/2),ground,u);
    }
    if(highlight){
      const p=shapes.find(p=>p.id===highlight);
      if(p){
        halo(p,"#465e36",true);
        const x=X(p.x),y=Y(p.y);
        oval(x,y,.24*u,.24*u,"#fffbe6");
        ctx.fillStyle="#40582f";ctx.font="bold "+(.33*u)+"px Georgia";ctx.textAlign="center";ctx.fillText(p.id,x,y+.105*u);ctx.textAlign="start";
      }
    }
    if(press?.preview && !fx){
      const future=press.preview;
      // Reveal only the beginning of each fall. Slow, delayed cascades still
      // have to be read by the player, just as they do after a quick tap.
      for(const p of shapes.filter(P.target)){
        const points=[[X(p.x),Y(p.y)]];
        for(let i=1;i<Math.min(35,future.frames.length);i+=2){
          const pos=future.frames[i].find(s=>s.id===p.id);
          if(!pos)break;
          points.push([X(pos.x),Y(pos.y)]);
        }
        const [x,y]=points.at(-1);
        if(Math.hypot(x-X(p.x),y-Y(p.y))<.13*u)continue;
        stroke(points,"#fffbdf",Math.max(3,.082*u));
        stroke(points,"#566b48",Math.max(1.7,.045*u),[u*.085,u*.1]);
        oval(x,y,.093*u,.093*u,"#fffce7");oval(x,y,.067*u,.067*u,"#566b48");
      }
    }
    if(fx){
      const removed=fx.from.find(p=>p.id===fx.id);
      paperBits(removed,fx.pos/fx.speed/.36,false);
      for(const p of fx.captures){
        const f=(fx.pos-p.at)/fx.speed/.38;
        if(f>=0 && f<=1 && !mode.matches){
          paperBits(p,f,true);
        }
      }
    }
  }

  function targets(){
    const group=$("#targets");
    const hadFocus=group.contains(document.activeElement);
    group.replaceChildren();
    if(phase || running())return;
    const tiles=pieces(state);
    for(const p of tiles){
      const b=document.createElement("button");
      const rank=k=>tiles.slice().sort((a,b)=>a[k]-b[k]).indexOf(p)+1;
      b.ariaLabel=t("tile",{id:p.id,x:rank("x"),y:rank("y")});
      b.dataset.id=p.id;
      Object.assign(b.style,{left:X(p.x)+"px",top:Y(p.y)+"px",width:p.w*unit+"px",height:p.h*unit+"px",transform:"translate(-50%,-50%) rotate("+(-p.a)+"rad)"});
      b.onclick=()=>{keyboard=true;simulate(p.id)};group.appendChild(b);
    }
    if(hadFocus || keyboard)group.firstChild?.focus({preventScroll:true});
    keyboard=false;
  }
  function point(e){
    const rect=table.getBoundingClientRect();
    return [(e.clientX-rect.left-centerX)/unit,(ground-e.clientY+rect.top)/unit];
  }
  function pick(e,view=state){
    const [x,y]=point(e);
    let nearest,score=Infinity,solid=false;
    for(const p of view){
      const dx=x-p.x,dy=y-p.y,c=Math.cos(p.a),s=Math.sin(p.a);
      const a=Math.abs(dx*c+dy*s)-p.w/2,b=Math.abs(dy*c-dx*s)-p.h/2;
      const d=Math.max(a,b);
      if(p.kind!=="tile"){if(d<-.045)solid=true;continue}
      if(d<score){nearest=p.id;score=d}
    }
    return !solid && score<Math.min(.2,8/unit)?nearest:"";
  }
  table.addEventListener("pointerdown",e=>{
    if(!e.isPrimary || e.button!==0)return;
    if(watching()){
      if(!motion.hold||motion.trial)seek(Number(scrub.value));
      else split(pick(e,replayStep().turn.frames[motion.seek]));
      return;
    }
    if(phase || running())return;
    table.setPointerCapture(e.pointerId);
    press={id:pick(e),x:e.clientX,y:e.clientY};
    const held=press;
    if(held.id)setTimeout(()=>{
      if(press!==held || running() || dialog.open)return;
      held.preview=P.turn(level,state,held.id,true);
      $("#note").textContent=t("cancel");paint();
    },280);
    paint();
  });
  table.addEventListener("pointermove",e=>{
    if(press && e.isPrimary && Math.hypot(press.x-e.clientX,press.y-e.clientY)>15){
      const wasPreview=press.preview;press=null;hover="";
      if(wasPreview)refresh();else paint();
    }
    if(phase || running() || e.pointerType==="touch" || !e.isPrimary)return;
    const id=pick(e);
    if(hover!==id){hover=id;table.style.cursor=id?"pointer":"default";paint()}
  });
  table.addEventListener("pointerleave",()=>{hover="";if(!running())paint()});
  table.addEventListener("pointercancel",()=>{press=null;if(!running())refresh()});
  table.addEventListener("pointerup",e=>{
    if(!press || !e.isPrimary)return;
    const prev=press;press=null;
    if(Math.hypot(prev.x-e.clientX,prev.y-e.clientY)>15 || pick(e)!==prev.id){refresh();return}
    if(prev.id)simulate(prev.id);
    else{note="invalid";hint="";refresh()}
  });
  function showHint(){
    const solution=level.routes.find(s=>s.startsWith(route()));
    hint=solution?.[history.length]||"";
    note=hint?"chosen":"rewind";refresh();
  }
  function updateCounts(shapes,moves){
    const total=P.count(level.blocks),n=total-P.count(shapes);
    const text=n+" / "+total;
    if($("#saved").textContent!==text){
      $("#saved").textContent=text;
    }
    const goalText=t("goal",{n,m:total});
    if($("#goal").ariaLabel!==goalText) $("#goal").ariaLabel=goalText;
    if($("#moves").textContent!==String(moves))$("#moves").textContent=moves;
  }
  function refresh(){
    table.style.cursor='default';
    const run=running(),watch=watching(),win=phase==="win",failed=phase && !win;
    $("#levels span").textContent=String(index+1).padStart(2,"0")+" / "+L.length;
    $("#levels").ariaLabel=t("levels")+" · "+t("level",{n:index+1});
    $("#par").textContent=t("gold",{n:level.par});
    $("#gold").ariaLabel=$("#gold").title=t("medal",{n:level.par});
    updateCounts(state,remaining());
    const special=best.every(Boolean) && index===L.length-1;
    $(".status").classList.toggle("bad",!!failed && !run);
    $("#result").textContent=run || !phase?"":t(win?special?"complete":history.length<=level.par?"perfect":"win":phase);
    const helper=index===0?"intro":index===3?"preview":index===6?"rolling":index===18?"weight":P.count(level.blocks)>1?"many":"protect";
    $("#note").textContent=run?(watch?t("watch",{n:motion.i+1,m:motion.steps.length}):t("fall")):
      win?(special?progress():t("summary",{n:history.length,p:level.par})):failed?t("try"):t(note || helper,{id:hint});
    scrub.hidden=!watch;
    if(watch){
      scrub.max=lastFrame();
      if(!motion.hold&&!motion.trial)scrub.value=0;
      if(motion.trial){
        const tr=motion.trial.turn;
        const outcome=motion.hold?(tr.hit?"ouch":tr.win?"win":"seek"):"fall";
        $("#note").textContent=t("study")+" · "+t(outcome);
      }else if(motion.hold){
        $("#note").textContent=(motion.seek/60).toFixed(2)+" s · "+t("branch");
      }else $("#note").textContent+=" · "+t("seek");
    }
    $("#next").hidden=!win || run;
    $("#next").textContent=t(index===L.length-1?"levels":"next");
    $("#reset").classList.toggle("primary",!!failed && !run);
    $("#undo").disabled=watch || (!history.length && !run);
    $("#hint").disabled=run || !!phase;
    $("#replay").disabled=!watch && (run || (!history.length && !best[index]));
    $("#replay use").setAttribute("href",watch?"#stop":"#film");
    $("#replay span").textContent=$("#replay").title=t(watch?"stop":!history.length && best[index]?"best":"replay");
    if(!run)paint();else if(motion.hold)pose();
    targets();schedule();
    if(keyboard && phase && !run){(win?$("#next"):$("#reset")).focus({preventScroll:true});keyboard=false}
  }
  function fillMenu(){
    const help=menu==="help";
    $("#heading").textContent=t(menu);
    $("#progress").textContent=help?"":progress();
    $("#selection").hidden=help;$("#helpBody").hidden=!help;
    if(help){
      $("#helpBody").replaceChildren();
      ["tile","star","house","mat"].forEach((kind,i)=>{
        const line=document.createElement("div"),canvas=document.createElement("canvas"),label=document.createElement("span");
        canvas.width=144;canvas.height=132;canvas.ariaHidden="true";
        ToyPaint.draw(canvas.getContext("2d"),{kind,w:kind==="mat"?2.1:1.1,h:1.1,id:"A"},72,kind==="mat"?57:66,[95,104,78,64][i]);
        label.textContent=t("rule"+(i+1))+(i===3?" "+t("practice"):"");line.append(canvas,label);$("#helpBody").appendChild(line);
      });
    }else{
      $("#selection").replaceChildren();
      L.forEach((l,i)=>{
        const b=document.createElement("button");b.textContent=i+1;
        b.ariaLabel=t("level",{n:i+1});
        if(i===index)b.setAttribute("aria-current","true");
        if(best[i]){
          const perfect=best[i].length<=l.par;
          b.className=perfect?"perfect":"solved";
          b.ariaLabel+=" · "+t("summary",{n:best[i].length,p:l.par});
          b.title=b.ariaLabel;
          const badge=document.createElement("i");badge.textContent=perfect?"★":"✓";b.appendChild(badge);
        }
        b.onclick=()=>{dialog.close();load(i)};
        $("#selection").appendChild(b);
      });
    }
  }
  function open(key){
    press=null;menu=key;fillMenu();dialog.showModal();dialog.scrollTop=0;
  }
  $("#done").onclick=$("#close").onclick=()=>dialog.close();
  dialog.onclose=()=>{if(motion)motion.last=0;schedule()};
  $("#help").onclick=()=>open("help");
  $("#levels").onclick=()=>open("levels");
  $("#undo").onclick=undo;
  $("#reset").onclick=()=>load(index);
  $("#replay").onclick=replay;
  $("#hint").onclick=showHint;
  $("#next").onclick=()=>index<L.length-1?load(index+1):open("levels");
  window.addEventListener("keydown",e=>{
    if(dialog.open || e.repeat || e.altKey || e.ctrlKey || e.metaKey)return;
    if(watching()){
      if(e.key==="Escape"){e.preventDefault();replay();return}
      const delta=e.key==="ArrowLeft"?-3:e.key==="ArrowRight"?3:0;
      if(delta){e.preventDefault();seek(Number(scrub.value)+delta);return}
      if(/^[a-g]$/i.test(e.key)){split(e.key.toUpperCase());return}
    }
    if(e.key==="r" || e.key==="R")load(index);
    if(e.key==="z" || e.key==="Z")undo();
    if(e.key.toLowerCase()==="h" && !phase && !running())showHint();
    if(/^[a-g]$/i.test(e.key))simulate(e.key.toUpperCase());
  });
  window.addEventListener("boopland:languagechange",()=>{refresh();if(dialog.open)fillMenu()});
  window.addEventListener("pagehide",save);
  document.addEventListener("visibilitychange",()=>{
    if(motion)motion.last=0;
    if(document.hidden){press=null;save()}else if(running())schedule();else refresh();
  });
  new ResizeObserver(resize).observe($("#stage"));
  ToyPaint.draw($("#goal canvas").getContext("2d"),{kind:"star",w:1.1,h:1.1},46,46,80);
  restore();
})();
