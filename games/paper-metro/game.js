(() => {
  'use strict';
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("metroPlan", {
  "zh-CN": {"gap": "未通", "change": "换乘", "full": "等车", "open": "点环线首站可断开末段，接入新站。", "loop": "连满三站后回到起点，列车沿画线方向绕行。"},
  "en": {"gap": "No path", "change": "Transfer", "full": "Waiting", "open": "Tap the first stop to reopen the loop and extend it.", "loop": "Return to the first stop after 3+ stations for a one-way loop."},
  "ja": {"gap": "未接続", "change": "乗換", "full": "乗車待ち", "open": "起点をタップで環状線を開き、駅を追加。", "loop": "3駅以上つないで起点に戻すと、描いた向きの環状線に。"},
  "ko": {"gap": "미연결", "change": "환승", "full": "대기", "open": "첫 역을 눌러 순환선을 열고 역을 추가하세요.", "loop": "세 역 이상 잇고 출발역으로 돌아오면 그린 방향으로 순환해요."},
  "fr": {"gap": "Sans trajet", "change": "Transfert", "full": "Attente", "open": "Touchez le départ pour ouvrir et prolonger la boucle.", "loop": "Après 3 arrêts, revenez au départ pour une boucle à sens unique."},
  "de": {"gap": "Ohne Weg", "change": "Umstieg", "full": "Warten", "open": "Tippe auf den Start, um den Ring zu öffnen und zu erweitern.", "loop": "Nach 3 Stationen zum Start zurück für eine Ringlinie in Zeichenrichtung."},
  "es": {"gap": "Sin ruta", "change": "Cambio", "full": "Espera", "open": "Toca el inicio para abrir y alargar el circuito.", "loop": "Tras 3 paradas, vuelve al inicio para crear un circuito de sentido único."},
  "pt-BR": {"gap": "Sem rota", "change": "Baldeação", "full": "Espera", "open": "Toque no início para abrir e ampliar o circuito.", "loop": "Após 3 estações, volte ao início para um circuito de mão única."},
  "vi": {"gap": "Chưa nối", "change": "Đổi tàu", "full": "Chờ tàu", "open": "Chạm ga đầu để mở vòng rồi nối thêm ga.", "loop": "Nối ít nhất 3 ga rồi về ga đầu để tạo vòng một chiều."},
  "tr": {"gap": "Hat yok", "change": "Aktarma", "full": "Bekleyen", "open": "Halkayı açıp uzatmak için ilk durağa dokun.", "loop": "3 duraktan sonra başa dönerek tek yönlü bir halka çiz."},
  "id": {"gap": "Terputus", "change": "Transit", "full": "Menunggu", "open": "Ketuk halte awal untuk membuka dan memperpanjang jalur.", "loop": "Setelah 3 stasiun, kembali ke awal untuk jalur melingkar satu arah."},
  "zh-TW": {"gap": "未通", "change": "換乘", "full": "等車", "open": "點環線首站可斷開末段，接入新站。", "loop": "連滿三站後回到起點，列車沿畫線方向繞行。"},
  "ru": {"gap": "Нет пути", "change": "Пересадка", "full": "Ждут", "open": "Нажми на первую станцию, чтобы разомкнуть и продлить линию.", "loop": "Соедините от 3 станций и вернитесь к первой для кольца в одну сторону."},
  "it": {"gap": "Senza linea", "change": "Cambio", "full": "In attesa", "open": "Tocca la partenza per aprire e allungare l’anello.", "loop": "Dopo 3 fermate, torna alla prima per creare un anello a senso unico."}
});
  const $=id=>document.getElementById(id), I=window.BooplandI18n;
  const t=(key,values)=>I.t('metro.'+key,values);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const letters='ABCDE', svg=$('map'), stage=$('map-stage');
  let game=new PaperMetro(), selected=0, draft=null, started=false, paused=false, speed=1;
  let width=800,height=500,radius=14, mapVersion='', stationVersion='', dialogType='';
  let pointer=null, pointerAt=null, lastFrame=0, uiTime=0, message={key:'ready',until:Infinity};
  let positionKey='', positions=[], compactMap=false;
  let best=0, savedBest=0;
  const nodeMap=new Map();
  function bestKey(){return 'boopland-paper-metro-best-v1'+(game.calm?'-calm':'');}
  const pendingScores=new Map();
  const scoreStorage=()=>(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage);
  function currentBest(){
    try{
      const n=Number(scoreStorage().getItem(bestKey()));
      return Number.isFinite(n)&&n>0?Math.floor(n):0;
    }catch{return 0;}
  }
  function readBest(){
    savedBest=currentBest();
    best=Math.max(savedBest,pendingScores.get(bestKey())||0);
  }
  function saveBest(retry=false){
    const key=bestKey();
    best=Math.max(best,game.score);
    if(best===savedBest || (!retry&&pendingScores.get(key)===best))return;
    best=Math.max(best,currentBest());
    try{
      scoreStorage().setItem(key,String(best));
      savedBest=best;pendingScores.delete(key);
    }catch{pendingScores.set(key,best);}
  }
  let messageTimer=0,frameId=0;
  function say(key,values={},seconds=6){
    message={key,values,until:performance.now()+seconds*1000};
    clearTimeout(messageTimer);
    // Notices still expire while a draft or pause has stopped the trains.
    messageTimer=setTimeout(()=>{message.until=0;refreshUI();},seconds*1000);
    refreshUI();
  }
  function setText(id,value){const el=$(id);if(el.textContent!==String(value))el.textContent=value;}
  function point(id){
    const key=width+':'+height+':'+game.stations.length;
    if(positionKey!==key){
      positionKey=key;
      positions=game.stations.map(s=>({x:24+s.x*(width-48),y:16+s.y*(height-40)}));
      // A newly opened stop can sit beneath a neighbouring queue even in week two.
      const crowded=positions.some((p,i)=>positions.some((q,j)=>j<i&&
        (Math.hypot(p.x-q.x,p.y-q.y)<44 || (Math.abs(p.x-q.x)<28&&Math.abs(p.y-q.y)<56))));
      compactMap=(width<600||height<420)&&(game.stations.length>9||crowded);
      radius=compactMap?10:width>650&&height>350?18:13;
      if(compactMap){
        // Keep late-game touch targets apart on short maps, anchored near their geography.
        positions=game.stations.map(s=>({x:24+(s.x-.08)/.82*(width-48),y:24+(s.y-.08)/.84*(height-52)}));
        const anchors=positions.map(p=>({...p})),gap=height<200?38:43;
        for(let pass=0;pass<90;pass++){
          for(let a=0;a<positions.length;a++)for(let b=a+1;b<positions.length;b++){
            const p=positions[a],q=positions[b],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||.01;
            if(d<gap){const push=(gap-d)*.52;p.x-=dx/d*push;p.y-=dy/d*push;q.x+=dx/d*push;q.y+=dy/d*push;}
          }
          positions.forEach((p,i)=>{p.x=Math.max(23,Math.min(width-27,p.x+(anchors[i].x-p.x)*.008));p.y=Math.max(23,Math.min(height-26,p.y+(anchors[i].y-p.y)*.008));});
        }
      }
    }
    return positions[id];
  }
  function shape(type,x,y,r,fill='#fffef7',stroke='#4e5849',sw=2){
    const attr=`fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"`;
    if(type==='circle')return `<circle cx="${x}" cy="${y}" r="${r}" ${attr}/>`;
    if(type==='square')return `<rect x="${x-r*.86}" y="${y-r*.86}" width="${r*1.72}" height="${r*1.72}" rx="1" ${attr}/>`;
    if(type==='triangle')return `<path d="M${x},${y-r*1.12}L${x+r},${y+r*.78}L${x-r},${y+r*.78}Z" ${attr}/>`;
    if(type==='diamond')return `<path d="M${x},${y-r*1.18}L${x+r},${y}L${x},${y+r*1.18}L${x-r},${y}Z" ${attr}/>`;
    const pts=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.48:r*1.12;return `${x+Math.cos(a)*rr},${y+Math.sin(a)*rr}`;});
    return `<polygon points="${pts.join(' ')}" ${attr}/>`;
  }
  // Use the same elbow on both journeys, including when extending from the first stop.
  function segment(a,b){
    const p=point(Math.min(a,b)),q=point(Math.max(a,b));
    const dx=q.x-p.x,dy=q.y-p.y,d=Math.min(Math.abs(dx),Math.abs(dy));
    const corner={x:p.x+Math.sign(dx)*d,y:p.y+Math.sign(dy)*d};
    return a<b?[p,corner,q]:[q,corner,p];
  }
  function routePath(route){return route.slice(1).map((id,i)=>segment(route[i],id).map((p,j)=>(j===0?'M':'L')+p.x.toFixed(1)+','+p.y.toFixed(1)).join(' ')).join(' ');}
  function atSegment(a,b,progress){const pts=segment(a,b),first=Math.hypot(pts[1].x-pts[0].x,pts[1].y-pts[0].y),second=Math.hypot(pts[2].x-pts[1].x,pts[2].y-pts[1].y),distance=(first+second)*progress;
    const [p,q,f]=distance<=first&&first>.01?[pts[0],pts[1],distance/first]:[pts[1],pts[2],second>.01?(distance-first)/second:0];
    return{x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,angle:Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI};}
  function loopArrows(route,weight) {
    if(!game.loop(route))return '';
    return route.slice(1).map((id,i)=>{
      const p=atSegment(route[i],id,.5);
      return `<path d="M-4 -4L1 0L-4 4" stroke="#fffce9" stroke-width="2.4"
        transform="translate(${p.x} ${p.y}) rotate(${p.angle}) scale(${weight/9})"/>`;
    }).join('');
  }
  function resize(){const rect=stage.getBoundingClientRect();width=Math.max(80,rect.width);height=Math.max(80,rect.height);svg.setAttribute('viewBox',`0 0 ${width} ${height}`);mapVersion='';stationVersion='';
    renderMap();}
  function renderMap(){
    point(0); // Recompute the station scale before drawing tracks after a resize or a new stop.
    const version=game.revision+':'+selected+':'+JSON.stringify(draft)+':'+width+':'+height;
    if(mapVersion!==version){
      mapVersion=version;
      $('tracks').innerHTML=game.lines.filter(l=>l.route.length>1).map(l=>{
        const d=routePath(l.route), weight=(l.id===selected?11:8)*(radius/18)**.65;
        return `<g opacity="${draft && l.id===selected ? .25 : 1}" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="${d}" stroke="#fff9e6" stroke-width="${weight+5}"/>
          <g ${l.trains.length?'':'stroke-dasharray="7 9"'}>
            <path d="${d}" stroke="#805332" opacity=".72" stroke-width="${weight+1.7}" transform="translate(0 1)"/>
            <path d="${d}" stroke="${l.color}" stroke-width="${weight}"/>
            <path d="${d}" stroke="#fff4d9" stroke-width="1.4" opacity=".54" transform="translate(0 -1.9)"/>
          </g>
          ${loopArrows(l.route,weight)}
        </g>`;
      }).join('');
      $('draft-track').innerHTML=draft?.length>1?`<path d="${routePath(draft)}" fill="none" stroke="${game.lines[selected].color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 5"/>`:'';
    }
    if(pointerAt&&draft?.length){const last=point(draft[draft.length-1]);$('draft-track').innerHTML=(draft.length>1?`<path d="${routePath(draft)}" fill="none" stroke="${game.lines[selected].color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="9 5"/>`:'')+`<path d="M${last.x},${last.y}L${pointerAt.x},${pointerAt.y}" fill="none" stroke="${game.lines[selected].color}" stroke-width="2" stroke-dasharray="4 6" opacity=".6"/>`;}
    renderStations();
    $('trains').innerHTML=game.lines.map(l=>l.trains.map(train=>{
      const from=l.route[train.index];const nextIndex=train.index===l.route.length-1?train.index-1:train.index===0?1:train.index+train.dir;
      const p=atSegment(from,l.route[nextIndex],train.dwell>0?0:train.progress);
      // Leave the station silhouette readable while a train is boarding.
      const a=point(from), b=point(l.route[nextIndex]);
      const gap=Math.min(Math.hypot(p.x-a.x,p.y-a.y), Math.hypot(p.x-b.x,p.y-b.y));
      const scale=(radius/16)*(.68+.32*Math.min(1,gap/(radius*1.8)));
      // Six windows show the occupied fraction even after seat upgrades.
      const occupied=Math.ceil(train.load.length*6/game.capacity);
      const seats=Array.from({length:6},(_,i)=>{
        const x=-12.8+(i%3)*7.8, y=i<3?-4.6:.5;
        return `<rect x="${x}" y="${y}" rx="1.1" width="5.6" height="4.1" fill="${i<occupied?'#344c4a':'#c1c6b3'}"/>`;
      }).join('');
      return `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)}) scale(${scale})" color="${l.color}">
        <use href="#carriage"/>${seats}
      </g>`;
    }).join('')).join('');
  }
  function renderStations(force=false){
    const ver=game.stations.map(s=>s.queue.map(p=>p.type).join(',')+':'+Math.floor(s.pressure*5)).join('|')+':'+selected+':'+JSON.stringify(draft)+':'+width+':'+height+':'+I.language;
    if(ver===stationVersion&&!force)return;stationVersion=ver;
    for(const station of game.stations){
      let node=nodeMap.get(station.id);
      const arriving=!node&&station.id>=5;
      if(!node){node=document.createElementNS('http://www.w3.org/2000/svg','g');node.dataset.station=station.id;node.setAttribute('role','button');node.setAttribute('tabindex','0');$('stations').append(node);nodeMap.set(station.id,node);}
      const p=point(station.id), inDraft=draft?.includes(station.id), count=station.queue.length;
      node.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      node.setAttribute('aria-label',t('stationLabel',{n:station.id+1,shape:t('shape'+station.type[0].toUpperCase()+station.type.slice(1)),count}));
      const ring=radius+(compactMap?5:7), circumference=2*Math.PI*ring;
      const visibleQueue=compactMap?[...new Set(station.queue.map(p=>p.type))].map(type=>({type})):station.queue.slice(0,10);
      const spacing=compactMap?7:radius===18?10:8;
      const rows=Math.ceil(visibleQueue.length/5);
      const queueY=radius+(compactMap?9:13);
      const plateWidth=Math.min(5,visibleQueue.length)*spacing+4;
      const plate=rows?`<rect x="${-plateWidth/2}" y="${queueY-spacing/2-1}" width="${plateWidth}" height="${rows*spacing+2}" rx="4" fill="#fff8e8" opacity=".85"/>`:'';
      const queue=visibleQueue.map((pass,i)=>{
        const rowLength=Math.min(5,visibleQueue.length-5*Math.floor(i/5));
        const x=(i%5-(rowLength-1)/2)*spacing, y=queueY+Math.floor(i/5)*spacing;
        return shape(pass.type,x,y,spacing*.46,'#354947','#fff8df',.85);
      }).join('');
      // Keep station IDs inside dense markers, apart from the queue of the stop above.
      const number=compactMap
        ? `<text text-anchor="middle" y="${station.type==='triangle'?5:3}" font-family="Arial,sans-serif" font-size="8" font-weight="bold" fill="#413e2f">${station.id+1}</text>`
        : `<text class="label" text-anchor="end" x="${-radius-1}" y="${-radius+1}" font-size="${radius===18?15:12}">${station.id+1}</text>`;
      const total=compactMap&&count?`<text class="label" x="${radius+4}" y="3" font-size="10">${count}</text>`:count>10?`<text class="label" x="0" y="${radius+36}" text-anchor="middle" font-size="11">+${count-10}</text>`:'';
      node.innerHTML=`<circle r="25" fill="transparent"/><circle r="${radius+5}" fill="#fff9e8" opacity=".86"/>${station.pressure>0?`<circle r="${ring}" fill="none" stroke="#dec9b7" stroke-width="${compactMap?2:3}"/><circle r="${ring}" fill="none" stroke="#b76b59" stroke-width="${compactMap?2.5:3.5}" stroke-dasharray="${circumference*station.pressure/18} ${circumference}" transform="rotate(-90)"/>${compactMap?'':`<text x="${ring+4}" y="-9" font-size="10" fill="#a05445">!</text>`}`:''}${inDraft?`<circle r="${radius+5}" fill="${game.lines[selected].color}" opacity=".15"/>`:''}
        <g class="station-shape">
          ${shape(station.type,0,2.7,radius,'#d8a269','#865937',3)}
          ${shape(station.type,0,0,radius,'url(#porcelain)',inDraft?game.lines[selected].color:'#495341',inDraft?3.6:2.3)}
          ${compactMap?'':shape(station.type,0,0,radius*.8,'none','#d1bd8d',.8)}
        </g>
        ${number}${plate}${queue}${total}`;
      if(arriving)node.insertAdjacentHTML('afterbegin',`<circle class="station-arrival" r="${radius+6}"/>`);
    }
  }
  function refreshUI(){
    wake();
    saveBest(); const line=game.lines[selected];
    setText('score',game.score);setText('waiting',game.stations.reduce((n,s)=>n+s.queue.length,0));setText('best',best);
    setText('week',t('week',{n:game.week}));$('week-progress').style.width=((game.time%60)/60*100)+'%';
    setText('line-count',game.unlocked+' / 5');setText('selected-line',t('line',{name:letters[selected]}));
    const route=draft||line.route;
    const loop=game.loop(route);
    const cycle=(loop?1:2)*route.slice(1).reduce((n,id,i)=>n+game.edgeTime(route[i],id),0);
    setText('route-count',t('stops',{n:route.length-Number(loop)})+(cycle?(loop?' · ↻ ':' · ↔ ')+Math.round(cycle)+'s':''));
    setText('train-count',line.trains.length);
    setText('fleet-note',t('fleet',{n:game.freeTrains}));setText('capacity',t('capacity',{n:game.capacity}));setText('mode-label',game.calm?t('calm'):'');
    $('remove-train').disabled=!started||!!draft||!line.trains.length||game.gameOver;
    $('add-train').disabled=!started||!!draft||line.route.length<2||game.freeTrains<=0||line.trains.length>=5||game.gameOver;
    $('redraw').disabled=!started||!!draft||game.gameOver;$('clear').disabled=!started||!!draft||!line.route.length||game.gameOver;
    $('draft-controls').hidden=!draft;$('apply').disabled=!draft||draft.length<2;$('undo').disabled=!draft?.length;
    $('pause').textContent=paused?'▷':'Ⅱ';$('pause').setAttribute('aria-label',t(paused?'resume':'pause'));$('pause').setAttribute('aria-pressed',String(paused));$('pause').disabled=!started||game.gameOver;
    $('speed').textContent=speed+'×';$('speed').disabled=!started||game.gameOver;
    $('pause-badge').hidden=!started||(!draft&&!paused)||game.gameOver;setText('pause-badge',t(draft?'editing':'paused'));
    document.querySelector('.workspace').style.setProperty('--route',line.color);
    $('status').classList.toggle('danger',!draft&&!game.calm&&game.stations.some(s=>s.pressure>3));
    for(const l of game.lines){const b=$('line-'+l.id);b.classList.toggle('selected',l.id===selected);b.classList.toggle('locked',l.id>=game.unlocked);b.disabled=l.id>=game.unlocked||!started||game.gameOver;b.setAttribute('aria-pressed',String(l.id===selected));b.setAttribute('aria-label',l.id>=game.unlocked?t('locked'):t('lineLabel',{name:letters[l.id],stops:l.route.length-Number(game.loop(l.route)),trains:l.trains.length}));setText('line-trains-'+l.id,l.trains.length);}
    const report=game.demand();
    const sum=(rows,k)=>rows.reduce((n,row)=>n+row[k],0);
    const label=k=>I.t('metroPlan.'+k);
    const worst=report.sort((a,b)=>game.stations[b.station].queue.length-game.stations[a.station].queue.length)[0];
    const reason=row=>['gap','change','full'].filter(k=>row[k]).map(k=>label(k)+' '+row[k]).join(' · ');
    if(draft?.length>=2){
      const next=game.demand(selected,draft);
      const preview=['gap','change'].map(k=>label(k)+' '+sum(report,k)+'→'+sum(next,k));
      const canClose=draft.length>=3&&!game.loop(draft);
      setText('status',canClose&&!sum(report,'gap')&&!sum(report,'change')&&!sum(next,'gap')&&!sum(next,'change')
        ? label('loop') : preview.join(' · '));
    }
    else if(draft)setText('status',t(draft.length?'draft':'planHelp',{n:draft.length}));
    else{const danger=game.stations.filter(s=>s.pressure>3).sort((a,b)=>b.pressure-a.pressure)[0];
      if(danger&&!game.calm)setText('status',t('danger',{n:danger.id+1,seconds:Math.ceil(18-danger.pressure)})+' · '+reason(report.find(r=>r.station===danger.id)));
      else if(worst&&game.stations[worst.station].queue.length>=3)setText('status','#'+(worst.station+1)+' · '+reason(worst));
      else if(loop&&(message.key==='extend'||message.until<=performance.now()))setText('status',label('open'));
      else if(message.until>performance.now())setText('status',t(message.key,message.values));
      else setText('status',t(line.route.length?'extend':'ready'));
    }
  }
  function buildLines(){
    $('legend').innerHTML=['circle','triangle','square','diamond','star'].map((type,i)=>shape(type,13+30*i,12,7.8,'url(#porcelain)','#71694b',1.6)).join('');
    $('line-list').innerHTML=game.lines.map(l=>`
      <button id="line-${l.id}" class="line-button" style="--route:${l.color}" data-line="${l.id}">
        <span class="line-badge">${letters[l.id]}</span>
        <svg class="line-pencil" viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true"><use href="#pencil"/></svg>
        <span class="line-info"><svg viewBox="-21 -13 42 26" aria-hidden="true"><use href="#coach"/></svg><span id="line-trains-${l.id}"></span></span>
        <svg class="line-lock" viewBox="0 0 20 20" aria-hidden="true"><use href="#lock"/></svg>
      </button>`).join('');
    $('line-list').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>selectLine(Number(b.dataset.line))));
  }
  function selectLine(id){if(!started||id>=game.unlocked||game.gameOver)return;if(draft){say('editFirst');return;}selected=id;mapVersion='';refreshUI();renderMap();}
  function visitStation(id){
    if(!started||dialogType||game.gameOver)return false;
    const route=game.lines[selected].route;
    if(!draft){
      if(!route.length)draft=[id];
      else if(game.loop(route)&&id===route[0])draft=route.slice(0,-1);
      else if(id===route[route.length-1])draft=[...route];
      else if(id===route[0])draft=[...route].reverse();
      else{say('extend');return false;}
    }else if(!draft.length)draft=[id];
    else if(id===draft[draft.length-1])return false;
    else if(id===draft[draft.length-2])draft.pop();
    else if(game.loop(draft))return false;
    else if(!draft.includes(id)||(draft.length>=3&&id===draft[0]))draft.push(id);
    else return false;
    mapVersion='';refreshUI();renderMap();return true;
  }
  function applyDraft(){if(!draft||draft.length<2)return;if(game.setRoute(selected,draft)){draft=null;pointerAt=null;mapVersion='';say(game.lines[selected].trains.length?'extend':'noTrain');renderMap();}}
  function cancelDraft(){draft=null;pointer=null;pointerAt=null;mapVersion='';refreshUI();renderMap();}
  function coordinates(e){const r=svg.getBoundingClientRect();return{x:(e.clientX-r.left)*width/r.width,y:(e.clientY-r.top)*height/r.height};}
  function hit(p){let nearest=null,dist=26;for(const s of game.stations){const q=point(s.id),d=Math.hypot(p.x-q.x,p.y-q.y);if(d<dist){nearest=s.id;dist=d;}}return nearest;}
  function segmentHit(a,b){const dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy;return game.stations.map(s=>{const p=point(s.id),u=length?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/length)):0;return{id:s.id,u,d:Math.hypot(p.x-a.x-u*dx,p.y-a.y-u*dy)};}).filter(s=>s.d<radius+6).sort((a,b)=>a.u-b.u);}
  svg.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||pointer||dialogType||!started||game.gameOver)return;const p=coordinates(e),id=hit(p);if(id===null)return;
    e.preventDefault();const before=draft?[...draft]:null;
    if(!visitStation(id))return;
    pointer={id:e.pointerId,start:p,last:p,dragged:false,before};svg.setPointerCapture(e.pointerId);
  });
  function extendPointer(e){
    if(!pointer||pointer.id!==e.pointerId)return;
    const p=coordinates(e);
    if(p.x===pointer.last.x&&p.y===pointer.last.y)return;
    if(Math.hypot(p.x-pointer.start.x,p.y-pointer.start.y)>8)pointer.dragged=true;
    if(pointer.dragged){for(const s of segmentHit(pointer.last,p))if(s.id!==draft?.[draft.length-1]&&Math.hypot(point(s.id).x-pointer.last.x,point(s.id).y-pointer.last.y)>radius+3)visitStation(s.id);const id=hit(p);if(id!==null&&id!==draft?.[draft.length-1])visitStation(id);pointerAt=p;renderMap();}
    pointer.last=p;
  }
  svg.addEventListener('pointermove',extendPointer);
  svg.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;
    extendPointer(e);
    const didDrag=pointer.dragged;pointer=null;pointerAt=null;mapVersion='';if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);if(didDrag&&draft?.length>=2)applyDraft();else renderMap();});
  function abortPointer(){if(!pointer)return;draft=pointer.before;pointer=null;pointerAt=null;mapVersion='';refreshUI();renderMap();}
  function abortActive(e){if(e.pointerId===pointer?.id)abortPointer();}
  svg.addEventListener('pointercancel',abortActive);svg.addEventListener('lostpointercapture',abortActive);
  $('stations').addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.dataset.station===undefined||!['Enter',' '].includes(e.key))return;
    e.preventDefault(); e.stopPropagation();
    if(e.repeat||pointer)return;
    const id=Number(e.target.dataset.station);
    if(e.key==='Enter'&&draft?.length>=2&&draft[draft.length-1]===id)applyDraft();
    else visitStation(id);
  });
  $('redraw').onclick=()=>{draft=[];refreshUI();renderMap();};$('apply').onclick=applyDraft;$('cancel-draw').onclick=cancelDraft;
  $('undo').onclick=()=>{if(draft){draft.pop();refreshUI();renderMap();}};
  $('clear').onclick=()=>{game.clearRoute(selected);say('cleared');renderMap();};
  $('add-train').onclick=()=>{game.assignTrain(selected,1);refreshUI();renderMap();};$('remove-train').onclick=()=>{game.assignTrain(selected,-1);refreshUI();renderMap();};
  function togglePause(){if(!started||game.gameOver)return;paused=!paused;saveBest(true);refreshUI();}
  $('pause').onclick=togglePause;$('speed').onclick=()=>{speed=speed===1?2:1;refreshUI();};
  $('help').onclick=()=>openDialog('help');$('restart').onclick=()=>openDialog(started?'restart':'intro');
  document.addEventListener('keydown',e=>{
    if(dialogType||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.key==='Escape'&&draft){e.preventDefault();cancelDraft();return;}
    if(e.key==='Backspace'&&draft){e.preventDefault();$('undo').click();return;}
    if(e.target.closest('input,textarea,select,[contenteditable]'))return;
    if(/^[1-5]$/.test(e.key)){selectLine(Number(e.key)-1);return;}
    if(e.target.closest('button,a,[role="button"]'))return;
    if(e.key===' '){e.preventDefault();togglePause();}
    else if(e.key==='Enter'&&draft)applyDraft();
  });
  function illustration(kind){
    const train=(x,y,s,color)=>`<use href="#coach" transform="translate(${x} ${y}) scale(${s})" color="${color}"/>`;
    const scenes={
      draw:`<path d="M12 31H32L53 10" stroke="#ce6445" stroke-width="5" fill="none"/>${shape('circle',12,31,8)}${shape('triangle',53,10,8)}<use href="#pencil" transform="translate(1 14) rotate(-20) scale(.41)" color="#d46945"/>`,
      travel:`<path d="M3 23h61" stroke="#578e7b" stroke-width="5"/>${train(21,23,.94,'#548c7a')}${shape('square',54,23,10)}${shape('square',51,39,3,'#495844')}${shape('triangle',59,39,3,'#495844')}`,
      crowd:`${shape('circle',33,19,11)}<circle cx="33" cy="19" r="16" fill="none" stroke="#cb6349" stroke-width="3.4" stroke-dasharray="71 31" transform="rotate(-90 33 19)"/>${['square','triangle','square','triangle','square'].map((type,i)=>shape(type,17+i*8,40,3,'#495844')).join('')}`,
      train:train(33,22,1.35,'#cc6746'),
      line:'<use href="#pencil" transform="translate(1 25) rotate(-22) scale(.62)" color="#578e7b"/>',
      edit:`<path d="M15 22a18 18 0 1 1 7 14M4 13l10 10 12-9" fill="none" stroke="#597965" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
      carriage:train(17,22,.8,'#597998')+train(49,22,.8,'#597998')
    };
    return `<svg class="drawing" viewBox="0 -2 66 48" aria-hidden="true">${scenes[kind]}</svg>`;
  }
  function action(text,fn,primary=false,detail='',icon=''){
    const b=document.createElement('button');
    b.className=detail?'supply-choice':primary?'primary':'';
    if(detail)b.innerHTML=illustration(icon)+`<span><strong>${esc(text)}</strong><small>${esc(detail)}</small></span>`;
    else b.textContent=text;
    b.onclick=fn;$('dialog-actions').append(b);
  }
  function closeDialog(){dialogType='';$('dialog').close();lastFrame=performance.now();refreshUI();}
  function openDialog(type){
    dialogType=type;$('dialog').dataset.kind=type;$('dialog-actions').replaceChildren();setText('dialog-kicker',t(type==='intro'?'title':'city'));
    const paragraph=key=>`<p>${esc(t(key))}</p>`;
    if(type==='intro'){
      setText('dialog-title',t('introTitle'));
      $('dialog-body').innerHTML=`<div class="instructions">${['draw','travel','crowd'].map((kind,i)=>`<p>${illustration(kind)}<span>${esc(t('step'+(i+1)))}</span></p>`).join('')}</div>`;
      action(t('start'),()=>start(false),true);action(t('calmStart'),()=>start(true));
    }else if(type==='help'){
      setText('dialog-title',t('helpTitle'));
      $('dialog-body').innerHTML=`<div class="instructions">${['draw','travel','train','crowd','edit'].map((kind,i)=>`<p>${illustration(kind)}<span>${esc(t('help'+(i+1)))}</span></p>`).join('')}</div>`;
      const loopHelp=document.createElement('p');
      loopHelp.textContent=I.t('metroPlan.loop');
      $('dialog-body').append(loopHelp);
      action(t('close'),()=>{if(started)closeDialog();else openDialog('intro');},true);
    }else if(type==='restart'){
      setText('dialog-title',t('restartTitle'));$('dialog-body').innerHTML=paragraph('restartText');action(t('cancel'),closeDialog);action(t('confirmRestart'),()=>start(game.calm),true);
    }else if(type==='supply'){
      setText('dialog-title',t('supplyTitle'));$('dialog-body').innerHTML=paragraph('supplyText');
      for(const choice of ['train','line','carriage'])if(choice!=='line'||game.unlocked<5)action(t(choice+'Gift'),()=>{game.chooseSupply(choice);closeDialog();say('ready');},false,t(choice+'GiftText'),choice);
    }else if(type==='over'){
      saveBest(true);setText('dialog-title',t('overTitle'));
      const failed=game.stations[game.failedStation];
      const sign=`<svg class="result-station" viewBox="-32 -32 64 64" aria-hidden="true">
        <circle r="28" fill="none" stroke="#bd6047" stroke-width="3.5"/>
        ${shape(failed.type,0,0,21,'url(#porcelain)','#495341',2.4)}
        <text y="6" font-size="15" text-anchor="middle" fill="#495341">${failed.id+1}</text></svg>`;
      $('dialog-body').innerHTML=`<div class="result-score">${sign}${game.score}</div><p>${esc(t('overText',{n:game.failedStation+1}))}</p><p>${esc(t('result',{week:game.week,best}))}</p>`;action(t('again'),()=>start(game.calm),true);action(t('calmStart'),()=>start(true));
    }
    if(type==='over'&&pendingScores.has(bestKey())){
      const note=document.createElement('p');
      note.textContent=BooplandI18n.t('common.sessionOnly');
      $('dialog-body').append(note);
    }
    $('dialog-body').scrollTop=0;
    if(!$('dialog').open)$('dialog').showModal();
  }
  $('dialog').addEventListener('cancel',e=>{e.preventDefault();if(dialogType==='help'&&started||dialogType==='restart')closeDialog();});
  function start(calm){saveBest(true);game=new PaperMetro({calm});readBest();started=true;paused=false;speed=1;selected=0;draft=null;pointer=null;pointerAt=null;positionKey='';mapVersion='';stationVersion='';nodeMap.clear();$('stations').replaceChildren();closeDialog();say('ready',{},12);renderMap();}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!game.gameOver){abortPointer();paused=true;refreshUI();}lastFrame=performance.now();wake();});
  window.addEventListener('pagehide',saveBest);
  window.addEventListener('boopland:languagechange',()=>{I.apply();refreshUI();stationVersion='';renderMap();if(dialogType)openDialog(dialogType);});
  function wake(){
    if(frameId||document.hidden||!started||paused||draft||dialogType||game.gameOver)return;
    frameId=requestAnimationFrame(frame);
  }
  function frame(now){
    const dt=Math.max(0,Math.min(.1,(now-(lastFrame||now))/1000));lastFrame=now;
    if(!document.hidden){
      const running=started&&!paused&&!draft&&!dialogType;
      if(running){game.tick(dt*speed);for(const event of game.events.splice(0)){if(event.type==='station')say('newStation',{n:event.id+1},10);}if(game.gameOver)openDialog('over');else if(game.supply)openDialog('supply');}
      if(running && (now-uiTime>150 || dialogType)){refreshUI();uiTime=now;}
      // Redraw motion only while running; edit actions render their own changes.
      if(running||mapVersion===''||stationVersion==='')renderMap();
    }
    frameId=0;wake();
    if(!frameId)lastFrame=0;
  }
  readBest();buildLines();new ResizeObserver(resize).observe(stage);resize();refreshUI();openDialog('intro');
})();
