(() => {
  "use strict";
  const $=q=>document.querySelector(q);
  const G=Garden,{places}=G,{defs,use,icon}=BeeArt;
  const t=(key,values)=>BooplandI18n.t("honeybee."+key,values);
  const name=i=>t("names").split(",")[i];
  const season=i=>t(["spring","summer","fall","winter"][i]);
  const weather=s=>t(["sunny","rain","windy"][G.sky(s)]);
  const jar=()=>icon("jar",24,22), drop=()=>icon("drop",15,11);
  const flower=(k,w=35)=>icon("flower"+k,w);
  const portrait=(i,w=44)=>icon("bee"+i,w);
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other){
      if(next.day===1&&next.total===0&&next.best===0&&next.yearBest===0)return;
      for(const k of ['best','yearBest'])if(Number.isSafeInteger(other[k])&&other[k]<=1e9)next[k]=Math.max(next[k],other[k]);
    }
  });
  const storage="boopland:honeybee-garden:v1";
  const colors=["#99631b","#b95342","#287685"];
  const reduced=matchMedia("(prefers-reduced-motion:reduce)");
  let s;
  try{s=G.load(localProgress.getItem(storage))}catch{s=G.fresh()}
  function save(){try{localProgress.setItem(storage,JSON.stringify(s))}catch{}}
  let active=0,seed=-1,drag=null,flight=null,forecast,report=null,modal="",note="",noteTimer;
  let speed=1,frame=0;
  const ui=$("dialog"),map=$("#map");
  $("#art").innerHTML=defs;
  let second=!s.bees[0].path.length&&!!s.bees[0].second?.path.length;
  const route=()=>second?s.bees[active].second:s.bees[active];
  const path=()=>route().path;
  const timeLabel=m=>t("day",{n:m.day})+" · "+season(G.season(m));
  function weatherIcon(j) {
    const paths=[
      '<circle r="6" fill="#f6c960"/><path d="M0 -12v3M0 9v3M9 0h3M-12 0h3M-8 -8l2 2M6 6l2 2M-8 8l2 -2M6 -6l2 -2"/>',
      '<path d="M-9 4C-15 3 -14 -6 -7 -6Q0 -16 7 -6C16 -5 14 4 9 4Z" fill="#c7dce1"/><path d="M-6 7l-2 4M0 7l-2 4M6 7l-2 4"/>',
      '<path d="M-11 -4H5C12 -4 8 -14 4 -9M-9 1H9C13 1 13 -4 12 -5M-6 6H4Q11 9 6 11"/>'
    ];
    return '<svg width="24" height="24" viewBox="-14 -14 28 28" fill="none" stroke="'+(j===0?'#b87526':'#588193')+'" stroke-width="1.8" stroke-linecap="round">'+paths[j]+'</svg>';
  }
  function pill(x,y,n,fill,fg,r) {
    return '<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="'+fill+'" stroke="#fffbec" stroke-width="1.4"/><text text-anchor="middle" y="4.6" fill="'+fg+'" font-size="13">'+n+'</text></g>';
  }
  // A curved lane makes the return leg visible even for a single stop.
  function curve(from,to,id) {
    const [ax,ay]=places[from], [bx,by]=places[to];
    const factor=.11+id*.055;
    return [ax,ay,(ax+bx)/2-(by-ay)*factor,(ay+by)/2+(bx-ax)*factor,bx,by];
  }
  function point([ax,ay,cx,cy,bx,by],f) {
    const g=1-f;
    return [g*g*ax+2*g*f*cx+f*f*bx,g*g*ay+2*g*f*cy+f*f*by];
  }
  function trail(points,id,alternate=false) {
    let d="";
    let prev=8;
    const route=points.length?[...points,8]:[];
    for(const next of route){
      const [ax,ay,cx,cy,bx,by]=curve(prev,next,id);
      d+="M"+ax+" "+ay+"Q"+cx+" "+cy+" "+bx+" "+by;
      prev=next;
    }
    const editing=id===active&&second===alternate;
    const width=editing?3:2,opacity=editing||flight?1:.34;
    return '<path d="'+d+'" fill="none" stroke="'+colors[id]+'" stroke-width="'+width+'" stroke-dasharray="'+(alternate?'2 6':'6 5')+'" stroke-linecap="round" opacity="'+opacity+'"/>';
  }
  function flowers(stock) {
    $("#plants").innerHTML=s.beds.map((type,i)=>{
      const [x,y]=places[i],visit=path().indexOf(i);
      const selected=visit>=0&&seed<0;
      const n=stock[i],stroke=seed>=0?"#66835a":colors[active];
      const highlight=selected||seed>=0;
      return `<g data-bed="${i}" transform="translate(${x} ${y})" role="button" tabindex="${flight?-1:0}" aria-label="${name(type)} · ${n}" aria-pressed="${selected}">
      <circle r="39" stroke="${highlight?stroke:"none"}" stroke-width="1.5" stroke-dasharray="${selected?'4 3':'2 6'}" fill="${highlight?'#ffe8ac73':'transparent'}"/>
      <g opacity="${n?.99:.52}">${use('flower'+type,0,-1,.99,(i*11)%27-13)}</g>
      <rect x="-19" y="29" width="38" height="21" rx="10" fill="#fff9e7" stroke="#d9be8e"/>
      ${use("drop",-10,40,.67)}
      <text x="5" y="44" font-size="14" fill="#694728" text-anchor="middle">${n}</text>
      ${selected?pill(-27,-24,visit+1,stroke,'#fff8df',11):""}
      ${G.bloom(type)===G.season(s)?'<path d="M25 -34 Q26 -26 33 -25 Q27 -24 25 -16 Q23 -24 17 -25 Q23 -26 25 -34" fill="#f7c95a" stroke="#ab722e"/>':""}
      </g>`;
    }).join("");
  }
  function bees() {
    $("#flies").classList.toggle("airborne",!!flight);
    $("#flies").innerHTML=s.bees.map((_,id)=>'<g data-bee="'+id+'">'+use('bee'+id,0,0,.69)+'</g>').join("");
    positions(0);
  }
  function positions(time) {
    const ids=s.bees.map((_,i)=>i);
    for(const id of ids){
      let [x,y]=[[210,133],[146,143],[181,110]][id],flip=id===1?1:-1,angle=0;
      if(flight) {
        const trip=flight.trips.findLast(l=>l.id===id&&l.t<=time);
        if(trip&&(trip.to!==8||time<trip.t+trip.d)){
          const f=Math.min(1,(time-trip.t)/trip.d);
          const p=curve(trip.from,trip.to,id);
          [x,y]=point(p,f);
          flip=p[4]<p[0]?-1:1;
          y-=12;
          if(!reduced.matches)angle=Math.sin(time*9+id)*7;
        }
      }
      $("#flies").children[id].setAttribute("transform","translate("+x+" "+y+") scale("+flip+" 1) rotate("+angle+")");
    }
  }
  function refreshMap() {
    $("#lines").innerHTML=s.bees.map((b,id)=>trail(b.path,id)+(b.second?.path.length?trail(b.second.path,id,true):"")).join("");
    flowers(flight?flight.stockNow:G.supply(s));
    bees();if(flight)positions(flight.time);
  }
  function hint(key) {
    clearTimeout(noteTimer);note=key;
    if(key)noteTimer=setTimeout(()=>{note="";updateTip()},2700);
    updateTip();
  }
  function updateTip(){
    let html="";
    if(seed>=0)html=flower(seed,30)+t("replace");
    else if(note)html=t(note,{n:active===2?4:3});
    else if(second&&!path().length)html=t("drawB");
    else if(!path().length)html=t("tap");
    else if(!forecast.trips.some(l=>l.id===active&&l.second===second))html=t("tooLate");
    else if(path().length===1&&!s.win&&s.day===1)html=t("more");
    else {
      html=(forecast.seal&&!(forecast.seal&s.seals)?"✿ +1 · ":"")+t("predict")+drop()+forecast.nectar+" → "+jar()+"+"+forecast.jars;
      for(const k of forecast.unlocked)html+=" +"+flower(k,28);
    }
    $("#tip").innerHTML=html;
  }
  function draw() {
    forecast=flight||G.plan(s);
    $("#calendar").innerHTML='<strong>'+timeLabel(s)+'</strong><span>'+weatherIcon(G.sky(s))+weather(s)+'</span>';
    $("#shop").innerHTML=jar()+s.jars+" · "+t("shop");
    $("#shop").disabled=!!flight;
    $("#goal").innerHTML=s.win?
      "★ "+jar()+s.total+" · "+flower(12,22)+G.count(s)+"/13":
      jar()+Math.min(s.total,G.target)+"/"+G.target+" + ✿"+Math.min(3,G.seals(s))+"/3 "+t("or")+" "+flower(12,23)+G.count(s)+"/13";
    if(forecast.pair){
      const [a,b]=forecast.pair;
      $("#goal").insertAdjacentHTML("beforeend",'<button id="order" aria-label="'+t("order")+'">'+flower(a,26)+'→'+flower(b,26)+(forecast.bonus?"✓":"+1")+jar()+'</button>');
      $("#order").onclick=()=>open("order");
    }
    $("#plan").hidden=!!flight;
    $("#flying").hidden=!flight;
    $("#team").innerHTML=s.bees.map((bee,id)=>'<button aria-label="'+t("crew")+' '+(id+1)+'" aria-pressed="'+(active===id)+'" class="'+(active===id?'active':'')+'" data-choose="'+id+'">'+portrait(id,38)+'<small>'+(bee.path.length+(bee.second?.path.length||0))+'</small></button>').join("")+
      (s.bees.length<3?'<button class="add" data-shop aria-label="'+t("team")+'">+</button>':"");
    const toggle=$("#route");
    toggle.innerHTML=second?'A ⇄ <b>B</b>':'<b>A</b> ⇄ B';
    toggle.classList.toggle("active",!!s.bees[active].second?.path.length);
    toggle.setAttribute("aria-pressed",String(second));
    toggle.setAttribute("aria-label",t("routes")+" · "+(second?'B':'A'));
    toggle.disabled=seed>=0;
    $("#job").innerHTML=(route().pollen?flower(0,23):drop())+t("job"+Number(route().pollen))+" ⇄";
    $("#book").innerHTML=seed>=0?t("cancel"):flower(1,25)+t("book");
    $("#go").innerHTML=t("go")+" ▸";
    $("#undo").disabled=seed>=0||!path().length;
    $("#go").disabled=seed>=0||!forecast.end;
    if(flight)$("#pause").textContent=t(flight.paused?"resume":"pause");
    refreshMap();updateTip();
  }
  function chooseBed(k){
    if(flight)return;
    if(seed>=0){G.setBed(s,k,seed);seed=-1;}
    else if(path().includes(k))path().splice(path().indexOf(k));
    else if(path().length<4)path().push(k);
    else {hint("full");return;}
    note="";save();draw();
  }
  function coords(e) {
    const transform=map.getScreenCTM().inverse();
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(transform);
  }
  function findBed(p){
    return places.findIndex(([x,y])=>Math.hypot(x-p.x,y-p.y)<43);
  }
  function dragMove(e){
    if(!drag||e.pointerId!==drag.id)return;
    const p=coords(e),prior=drag.p;
    if(seed>=0||(!drag.moved&&Math.hypot(p.x-prior.x,p.y-prior.y)<9))return;
    if(!drag.moved){
      drag.moved=true;
      route().path=drag.first>=0&&drag.first!==8?[drag.first]:[];
    }
    const distance=Math.hypot(p.x-prior.x,p.y-prior.y),steps=Math.max(1,Math.ceil(distance/7));
    for(let j=1;j<=steps;j++) {
      const k=findBed({x:prior.x+(p.x-prior.x)*j/steps,y:prior.y+(p.y-prior.y)*j/steps});
      if(k>=0&&k<8&&!path().includes(k)&&path().length<4)path().push(k);
    }
    drag.p=p;note="";
    if(drag.last!==path().join()){drag.last=path().join();draw()}
  }
  function cancelDrag(){
    if(drag){route().path=drag.old;drag=null;draw();}
  }
  map.addEventListener("pointerdown",e=>{
    if(flight||drag||e.button!==0)return;
    const p=coords(e);
    drag={p,id:e.pointerId,first:findBed(p),old:path().slice()};
    map.setPointerCapture(e.pointerId);
  });
  map.addEventListener("pointermove",dragMove);
  map.addEventListener("pointerup",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    dragMove(e);
    const {first,moved,old}=drag;drag=null;
    if(!moved){
      if(first===8&&seed<0)open("shop");
      if(first>=0&&first<8)chooseBed(first);
    }else{
      if(!path().length)route().path=old;
      save();draw();
    }
  });
  map.addEventListener("lostpointercapture",cancelDrag);
  map.addEventListener("pointercancel",cancelDrag);
  map.addEventListener("keydown",e=>{
    const k=e.target.dataset.bed;
    if(k!==undefined&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&["Enter"," "].includes(e.key)){
      e.preventDefault();chooseBed(+k);
      $('#plants [data-bed="'+k+'"]').focus();
    }
  });
  $("#team").onclick=e=>{
    const button=e.target.closest("button");if(!button)return;
    cancelDrag();
    if(button.hasAttribute("data-shop"))return open("shop");
    active=+button.dataset.choose;
    second=!s.bees[active].path.length&&!!s.bees[active].second?.path.length;seed=-1;note="";draw();
  };
  $("#route").onclick=()=>{
    cancelDrag();second=!second;
    if(second)s.bees[active].second??={path:[],pollen:false};
    note="";draw();
  };
  $("#job").onclick=()=>{
    cancelDrag();const b=route();b.pollen=!b.pollen;
    seed=-1;save();draw();hint(b.pollen?"switch1":"switch0");
  };
  $("#undo").onclick=()=>{cancelDrag();path().pop();note="";save();draw()};
  $("#book").onclick=()=>{if(seed>=0){seed=-1;draw()}else open("book")};
  $("#shop").onclick=()=>open("shop");
  $("#guide").onclick=()=>open("guide");
  function panel() {
    const title=modal==="reset"?"reset":modal==="report"?"result":modal;
    $("dialog h2").textContent=t(title);
    const full=(key,attr)=>'<button class="full main" '+attr+'>'+t(key)+'</button>';
    const line=(art,copy,btn="")=>'<div class="row">'+art+'<div>'+copy+'</div>'+btn+'</div>';
    const jars=n=>jar()+' '+n;
    const record='<p>'+t("best")+' '+s.best+' · '+t("yearly")+' '+s.yearJars+' / ★ '+s.yearBest+'</p>';
    const stamps='<p>✿ '+[0,1,2,3].map(i=>season(i)+(s.seals&(1<<i)?' ✓':' ○')).join(' · ')+'</p><p>'+t("seals")+'</p>';
    const wallet='<div class="shopline"><span>'+jars(s.jars)+'</span><span>'+drop()+' '+s.wax+'/'+G.rate(s)+'</span><span>'+flower(12)+' '+G.count(s)+'/13</span></div>';
    let html="";
    if(modal==="order"){
      const [a,b]=forecast.pair;
      html='<div class="flowers"><span>'+flower(a,52)+name(a)+'</span> → <span>'+flower(b,52)+name(b)+'</span></div><p>'+t("request")+'</p>'+stamps;
      if(!flight)html+=full("book","data-openbook");
      html+=full("close","data-dismiss");
    }else if(modal==="book"){
      html='<p>'+t("hints")+'</p>';
      for(const [k,pair] of G.recipes.entries()){
        const ready=s.genes[k]===2;
        const parents=pair?'<small>'+name(pair[0])+' + '+name(pair[1])+'</small>':"";
        html+=line(flower(k,44),'<b>'+name(k)+'</b> · '+season(G.bloom(k))+parents,
          ready?'<button data-plant="'+k+'">'+t("plant")+'</button>':'<b>'+s.genes[k]+'/2</b>');
      }
    }else if(modal==="shop"){
      const buy=(key,cost)=>'<button data-buy="'+key+'" '+(cost>s.jars?'disabled':'')+'>'+jars(cost)+'</button>';
      html=wallet;
      if(s.bees.length<3)html+=line(portrait(s.bees.length),'<b>'+t("team")+'</b><small>'+t(s.bees.length===1?"recruit":"rare")+'</small>',buy("bee",s.bees.length===1?4:10));
      else html+=line(portrait(2),t("rare"),"✓");
      html+=line(jar(),'<b>'+t("press")+'</b><small>'+drop()+' × '+(s.press?'5':'6 → 5')+' = '+jar()+' × 1</small>',s.press?'✓':buy("press",7));
      html+='<p>'+t("win")+'</p>'+stamps+'<p>'+t("total")+' '+jars(s.total)+' '+(s.win?"★ "+t("day",{n:s.win}):"")+'</p>'+record;
      html+=full("close","data-dismiss");
    }else if(modal==="guide"){
      html='<p><b>'+t("win")+'</b></p>'+stamps+'<p>'+t("how1")+'</p>'+
       '<p>'+t("routes")+'</p>'+line(drop(),t("switch0",{n:3}))+line(flower(0),t("switch1"))+
       '<p>'+t("hints")+'</p><p>'+t("how2")+'</p><p>'+t("how3")+'</p>'+wallet+record+
       full("close","data-dismiss")+(flight?"":'<button class="full" data-reset>'+t("reset")+'</button>');
    }else if(modal==="reset"){
      html='<p>'+t("confirm")+'</p>'+full("cancel","data-dismiss")+'<button class="full" data-confirm>'+t("reset")+'</button>';
    }else if(modal==="report"){
      const p=report;
      html='<div class="harvest">';
      if(s.win===p.day)html+='<div class="prize">★ '+t("earn")+' · '+t("day",{n:p.day})+'</div>';
      html+='<div class="shopline"><span>'+drop()+' '+p.nectar+'</span>→<span>'+jar()+' +'+p.jars+'</span><span>'+drop()+' '+s.wax+'/'+G.rate(s)+'</span></div>';
      for(const [id,n] of p.honey.entries()){
        const bee=s.bees[id];
        const jobs=[bee,bee.second].flatMap((r,j)=>r&&p.events.some(e=>e.id===id&&e.to===8&&e.second===!!j)?[t("job"+Number(r.pollen))]:[]);
        html+=line(portrait(id),jobs.join(' ⇄ ')||'—',drop()+' +'+n);
      }
      if(p.pair)html+=line(flower(p.pair[0])+"→"+flower(p.pair[1]),t("order"),jar()+" +"+p.bonus);
      html+='</div><div class="outlook">';
      if(p.unlocked.length)html+='<div class="flowers"><b>'+t("new")+'</b>'+p.unlocked.map(k=>'<span>'+flower(k)+name(k)+'</span>').join("")+'</div>';
      if(!s.win)html+=stamps;
      if(p.yearEnd)html+='<p class="prize">'+t("yearly")+' · '+p.yearTotal+' ★ '+s.yearBest+'</p>';
      html+='<p>'+t("total")+' '+s.total+'/'+G.target+' · '+t("book")+' '+G.count(s)+'/13</p>';
      html+='<p>'+t("tomorrow")+' · '+season(G.season(s))+' · '+weather(s)+'</p>'+full("next","data-dismiss")+"</div>";
    }
    $("#page").innerHTML=html;
  }
  function open(which) {
    cancelDrag();
    if(flight&&!flight.paused)pause();
    modal=which;panel();
    if(!ui.open)ui.showModal();
    ui.scrollTop=0;
  }
  $("#page").onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.plant!==undefined){seed=+b.dataset.plant;note="";ui.close();draw();}
    if(b.hasAttribute("data-openbook"))open("book");
    if(b.hasAttribute("data-dismiss"))ui.close();
    if(b.dataset.buy&&G.buy(s,b.dataset.buy)){
      if(b.dataset.buy==="bee"){active=s.bees.length-1;second=false}
      seed=-1;note="";save();draw();ui.close();
    }
    if(b.hasAttribute("data-reset"))open("reset");
    if(b.hasAttribute("data-confirm")){s=G.fresh();seed=-1;note="";active=0;second=false;save();draw();ui.close()}
  };
  $("#close").onclick=()=>ui.close();
  function end(){
    if(!flight)return;
    cancelAnimationFrame(frame);
    report=flight;flight=null;
    if(!G.settle(s,report))return;
    save();note="";$("#effects").innerHTML="";draw();open("report");
  }
  function stats(){
    $("#live").innerHTML=drop()+flight.deposited+" → "+jar()+"+"+Math.floor((s.wax+flight.deposited)/G.rate(s))+" · ×"+speed;
    $("progress").value=flight.time;
  }
  function tick(now) {
    if(!flight||flight.paused)return;
    const f=flight;
    f.time+=Math.min(.1,Math.max(0,(now-f.last)/1000))*speed;f.last=now;
    if(f.time>=f.end+.36){end();return}
    let change=false;
    while(f.index<f.events.length&&f.events[f.index].t<=f.time){
      const ev=f.events[f.index++];
      if(ev.to===8)f.deposited+=ev.deposit;
      else f.stockNow[ev.to]-=ev.take;
      change=true;
    }
    if(change){flowers(f.stockNow);stats()}
    $("progress").value=f.time;
    positions(f.time);
    $("#effects").innerHTML=f.events.filter(e=>e.t<=f.time&&f.time-e.t<.67).map(e=>{
      const [x,y]=places[e.to],phase=(f.time-e.t)/.67;
      const label=e.level===2?"✦":e.to===8?"+"+e.deposit:e.take?"−"+e.take:"0";
      return '<text x="'+(x+19)+'" y="'+(y-14-(reduced.matches?0:phase*25))+'" text-anchor="middle" font-size="19" fill="'+colors[e.id]+'" stroke="#fff9eb" stroke-width="4" paint-order="stroke">'+label+'</text>';
    }).join("");
    frame=requestAnimationFrame(tick);
  }
  function pause(){
    if(!flight)return;
    flight.paused=!flight.paused;
    $("#pause").textContent=t(flight.paused?"resume":"pause");
    if(flight.paused)cancelAnimationFrame(frame);
    else {flight.last=performance.now();frame=requestAnimationFrame(tick)}
  }
  $("#go").onclick=()=>{
    if(flight||!forecast.end||seed>=0)return;
    cancelDrag();if(!forecast.end)return;
    flight={...forecast,paused:false,index:0,stockNow:G.supply(s),deposited:0,time:0,last:performance.now()};
    $("progress").max=flight.end+.36;
    draw();stats();frame=requestAnimationFrame(tick);
  };
  $("#finish").onclick=end;
  $("#pause").onclick=pause;
  $("#fast").onclick=()=>{speed=speed===1?2:speed===2?4:1;$("#fast").textContent="×"+(speed===4?1:speed*2);stats()};
  function suspend(){
    cancelDrag();if(flight&&!flight.paused)pause();save();
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden)suspend()});
  window.addEventListener("blur",()=>{if(flight&&!flight.paused)suspend()});
  window.addEventListener("pagehide",suspend);
  window.addEventListener("boopland:languagechange",()=>{draw();if(ui.open)panel()});
  draw();
})();
