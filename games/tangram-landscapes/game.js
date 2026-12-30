(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const $ = id => document.getElementById(id);
  const G = Tangram, I = BooplandI18n, t = (key, params) => I.t('tangram.'+key,params);
  const svgNS='http://www.w3.org/2000/svg';
  const board=$('board'), layer=$('pieces'), dialog=$('dialog');
  const atlas=$('atlas'), atlasButton=$('atlas-button');
  const kind=['large','large','medium','square','para','small','small'];
  const colors=['#80a281','#df8b5e','#c9bf72','#f2bd61','#77a8b4','#caa0a5','#99b5a2'];
  const inks=['#526957','#805e4f','#697452','#806b46','#506f77','#775d68','#5b735e'];
  // Small woodcut-like marks are fixed to the paper as it turns.
  const engravings=[
    'M-.30 .13 -.07-.14 .06 .02 .14-.07 .31 .13m-.47 .04 .33 .002m-.22 .055 .12 .003',
    'M-.28 .08q.09-.09.18-.02t.19-.01.2-.03m-.49 .11q.08-.06.18-.02t.22-.01',
    'M-.2 .12Q-.05-.05 .12-.15m-.19 .19q-.13-.09-.11-.18.12.025.12.14m.045-.04q.11.02.19-.08-.13-.02-.18.065',
    'M-.18 .08a.18 .18 0 0 1 .36 0m-.43 .03h.49m-.38 .06h.27m-.19 .05h.13',
    'M-.27 .13q.13-.13.2-.08t.15-.02.21-.12m-.47 .08q.12-.14.22-.09t.22-.09',
    'M-.15 .01q.10-.05.16.06.07-.13.18-.12',
    'M-.14 .09q.03-.15.21-.22-.01.19-.21.22zm.025-.014.15-.14'
  ];
  const initialTurns=[4,4,0,0,0,2,0];
  const templates=[
    [[0,1],[3,2],[4,5,6]], [[0,3,1],[5,2,4,6]],
    [[0,3,2,1],[5,4,6]], [[0,1,3,2,4,5,6]], [[0,1],[2,4],[5,3,6]]
  ];
  const spacing=.42;
  function trayPlan(rows) {
    let height=0,width=0; const slots=[];
    for(const row of rows) {
      const boxes=row.map(id=>G.bounds(G.polygon({id,x:0,y:0,turn:initialTurns[id]})));
      const h=Math.max(...boxes.map(b=>b.h));
      const w=boxes.reduce((sum,b)=>sum+b.w,0)+(row.length-1)*spacing;
      let x=-w/2;
      row.forEach((id,i)=>{
        const b=boxes[i]; slots[id]=[x-b.l,height+(h-b.h)/2-b.t]; x+=b.w+spacing;
      });
      width=Math.max(width,w); height+=h+spacing;
    }
    height-=spacing; slots.forEach(p=>p[1]-=height/2);
    return {slots,width,height};
  }
  const plans=templates.map(trayPlan);
  const path=poly=>'M'+poly.map(p=>p.join(' ')).join('L')+'Z';
  const ptkey=p=>p.map(v=>Math.round(v*1e6)).join('/');
  function borderPath(segments) {
    const edges=segments.slice(), paths=[];
    while(edges.length){
      const [first,second]=edges.pop(), loop=[first,second];
      let end=ptkey(second);
      while(end!==ptkey(first)){
        const i=edges.findIndex(([a,b])=>ptkey(a)===end || ptkey(b)===end);
        if(i<0) break;
        const [a,b]=edges.splice(i,1)[0], next=ptkey(a)===end?b:a;
        loop.push(next); end=ptkey(next);
      }
      paths.push(path(loop));
    }
    return paths.join('');
  }
  const scenes=Landscapes.map(s=>{
    const bounds=G.bounds(s.tiles.flat()), outline=G.outline(s.tiles);
    return {...s,bounds,outline,path:borderPath(outline)};
  });
  const pad=n=>String(n).padStart(2,'0'), clone=arr=>arr.map(p=>({...p}));
  const fresh=()=>initialTurns.map((turn,id)=>({id,turn,flip:false,space:'home',x:0,y:0}));
  const book='tangram-landscapes:atlas', saveKey='tangram-landscapes:studio-v2';
  const freeScene={key:'free',tiles:[],outline:[],bounds:{l:0,t:0,w:6,h:6}};
  let volatile=false;
  function read(key){
    try{return JSON.parse(pageStorage().getItem(key))}
    catch(e){if(!(e instanceof SyntaxError))volatile=true;return null}
  }
  function valid(arr){
    return Array.isArray(arr)&&arr.length===7&&arr.every((p,i)=>p?.id===i&&Number.isInteger(p.turn)&&p.turn>=0&&p.turn<8&&
      typeof p.flip==='boolean'&&(!p.flip||i===4)&&['home','tray','target'].includes(p.space)&&
      [p.x,p.y].every(n=>Number.isFinite(n)&&Math.abs(n)<100));
  }
  const inFrame=p=>p.space==='target'&&G.polygon(p).every(([x,y])=>x>=-1e-8&&y>=-1e-8&&x<=6+1e-8&&y<=6+1e-8);
  const validWork=arr=>valid(arr)&&arr.every(inFrame)&&arr.every((p,i)=>!arr.slice(0,i).some(q=>G.intersects(G.polygon(q),G.polygon(p))));
  const legacy=read(book), data=read(saveKey)||{};
  const done=new Set(Array.isArray(legacy)?legacy.filter(key=>scenes.some(s=>key===s.key)):[]);
  const works=Array.isArray(data.works)?data.works.filter(validWork).slice(0,24):[];
  const drafts={}, best={}, solutions={}, archive={}, groups=[], cards=[];
  // An alternate diagonal counts, exchanging the two equal triangles does not.
  const dissection=arr=>arr.map(p=>G.signature(G.polygon(p))).sort().join(';');
  let printScene, printIndex=0;
  for(const {key} of [...scenes,freeScene]){
    if(valid(data.drafts?.[key]))drafts[key]=data.drafts[key];
    if(Number.isInteger(data.best?.[key])&&data.best[key]>=7&&data.best[key]<=9)best[key]=data.best[key];
    if(key==='free')continue;
    const history=Array.isArray(data.archive?.[key])?data.archive[key]:[data.solutions?.[key]];
    const goal=scenes.find(s=>s.key===key).tiles;
    archive[key]=history.slice(0,24).filter(a=>valid(a)&&a.every(p=>p.space==='target')&&G.measure(goal,a.map(G.polygon)).won);
    if(archive[key].length){solutions[key]=archive[key][0];done.add(key)}
  }
  let current=0, scene=scenes[0], pieces=[], selected=-1, layout=null, page=0;
  let linked=[];
  let gesture=null, score={}, dialogType='', celebrating=false, frame=0, undoPoses=[];
  let mode='normal', moves=0, hint=null, ended=false, galleryIndex=-1, snapped=false;
  const free=()=>mode==='free', challenge=()=>mode==='challenge', custom=()=>mode==='custom';
  const busy=()=>dialog.open||atlas.classList.contains('open');
  function storeDraft(){
    if(!pieces.length||custom()||challenge())return;
    if(celebrating)delete drafts[scene.key];
    else drafts[scene.key]=clone(pieces);
  }
  function save(){
    storeDraft();
    try{
      pageStorage().setItem(book,JSON.stringify([...done]));
      const run=challenge()&&!ended&&!celebrating?{moves,pieces}:null;
      pageStorage().setItem(saveKey,JSON.stringify({drafts,best,archive,works,current,mode,run}));
      volatile=false;
    }catch{volatile=true}
    $('collection').classList.toggle('offline',volatile);
  }
  function mini(s,full=false){
    const {l,t:top,w,h}=s.bounds;
    const scale=Math.min(80/w,41/h),x=50-(l+w/2)*scale,y=28-(top+h/2)*scale;
    const art=full?s.tiles.map((p,i)=>'<path d="'+path(p)+'" fill="'+colors[i]+'" stroke="'+inks[i]+'" stroke-width=".024"/>').join(''):
      '<path d="'+s.path+'" fill="#839c89" stroke="#536b60" stroke-width="1" vector-effect="non-scaling-stroke" fill-rule="evenodd"/>';
    return '<svg class="mini" viewBox="0 0 100 55" aria-hidden="true"><circle cx="79" cy="11" r="6" fill="#d79770" opacity=".64"/><path d="M7 48q12-2 24-.5m28 2q17-2 34-1m-21 5h10" fill="none" stroke="#9cae9a" stroke-width=".8"/><g transform="translate('+x+' '+y+') scale('+scale+')">'+art+'</g></svg>';
  }
  function drawing(arr){
    const tiles=arr.map(G.polygon), outline=G.outline(tiles);
    return {key:'custom',tiles,outline,bounds:G.bounds(tiles.flat()),path:borderPath(outline)};
  }
  scenes.forEach((s,i)=>{
    const button=document.createElement('button');button.className='card';
    button.innerHTML='<small>'+pad(i+1)+'</small><div></div><span></span><b class="tick"></b>';
    button.onclick=()=>{
      closeAtlas();
      if(mode!=='normal'||i!==current)start(i);
      else if(celebrating)openDialog('win');
    };
    $('cards').append(button);cards.push(button);
  });
  function refreshCards(){
    cards.forEach((button,i)=>{
      const s=scenes[i],complete=done.has(s.key),name=t(s.key);
      button.hidden=Math.floor(i/8)!==page;
      button.querySelector('span').textContent=name;
      button.querySelector('div').innerHTML=mini(solutions[s.key]?{...s,tiles:solutions[s.key].map(G.polygon)}:s,complete&&!challenge()&&(current!==i||celebrating));
      button.querySelector('.tick').textContent=best[s.key]?'★'+best[s.key]:complete?'✓':drafts[s.key]?.some(p=>p.space==='target')?'•':'';
      button.setAttribute('aria-current',String(current===i&&!free()&&!custom()));
      button.setAttribute('aria-label',t('scene',{n:i+1,name})+(complete?' · '+t('done'):'')+(best[s.key]?' · '+t('best',{n:best[s.key]}):''));
    });
    $('count').textContent=done.size+' / '+scenes.length;
    $('count').setAttribute('aria-label',t('total',{n:done.size}));
    $('chapter').textContent=t('part'+page)+' · '+(page+1)+'/3';
    $('prev').title=t('prev');$('more').title=t('more');
    for(const id of ['prev','more'])$(id).setAttribute('aria-label',t(id));
  }
  $('prev').onclick=()=>{page=(page+2)%3;refreshCards()};
  $('more').onclick=()=>{page=(page+1)%3;refreshCards()};
  $('bird').innerHTML=TangramArt.bird;
  function remember(){
    undoPoses.push(clone(pieces));
    if(undoPoses.length>80)undoPoses.shift();
  }
  // Keep the contact shadow in block units. A CSS pixel offset here scales with the board.
  for(let id=0;id<7;id++){
    const g=document.createElementNS(svgNS,'g'), d=path(G.blocks[id]);
    g.classList.add('tan');g.dataset.id=id;g.setAttribute('tabindex','0');g.setAttribute('role','button');
    const edge=' stroke-linejoin="round" vector-effect="non-scaling-stroke"';
    g.innerHTML='<path d="'+d+'" transform="translate(0 .046)" fill="'+inks[id]+'" stroke="'+inks[id]+'" stroke-width="1.25" pointer-events="none"'+edge+'/>'+
      '<path d="'+d+'" fill="'+colors[id]+'" stroke="'+inks[id]+'" stroke-width="1.5" filter="url(#shadow)"'+edge+'/>'+
      '<path d="'+d+'" fill="url(#edgeLight)" pointer-events="none"/>'+
      '<path d="'+d+'" fill="url(#tangrain)" opacity=".45" pointer-events="none"/>'+
      '<path d="'+d+'" fill="url(#blockWood)" opacity=".14" pointer-events="none"/>'+
      '<path transform="scale(.947)" d="'+d+'" fill="none" stroke="#faf1d6" opacity=".79" stroke-width="1.2" pointer-events="none"'+edge+'/>'+
      '<path d="'+engravings[id]+'" fill="none" stroke="'+inks[id]+'" stroke-width=".029" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>'+
      '<path class="selection" d="'+d+'" fill="none" stroke="#294b42" stroke-width="2.6" pointer-events="none" visibility="hidden"'+edge+'/>';
    g.addEventListener('focus',()=>{if(!gesture&&!busy())select(id)});groups[id]=g;layer.append(g);
  }
  function fit(){
    const w=board.clientWidth,h=board.clientHeight;
    if(!w||!h)return;
    cancelGesture();linked=[];
    const side=w/h>=1.13, head=h<235?19:28, gap=Math.min(17,Math.max(6,w*.018)),bb=scene.bounds;
    let unit=0;
    for(const ratio of [.55,.51,.59,.47,.63,.43])for(const plan of plans){
      const a=side?{x:0,y:0,w:w*ratio,h}:{x:0,y:0,w,h:h*ratio};
      const b=side?{x:a.w,y:0,w:w-a.w,h}:{x:0,y:a.h,w,h:h-a.h};
      const u=Math.min((a.w-2*gap)/(bb.w+.24),(a.h-head-2*gap)/(bb.h+.24),
        (b.w-2*gap)/(plan.width+.12),(b.h-head-2*gap)/(plan.height+.12));
      if(u<=unit)continue;
      unit=u;
      const tx=a.w*.5-(bb.l+bb.w/2)*unit, ty=(a.h+head)*.5-(bb.t+bb.h/2)*unit;
      const bx=b.x+b.w/2, by=b.y+(b.h+head)*.5;
      layout={w,h,side,a,b,head,gap,tx,ty,bx,by,unit,plan};
    }
    if(!layout)return;
    board.setAttribute('viewBox','0 0 '+w+' '+h);
    drawPaper();drawTarget();
    pieces.forEach(p=>{if(p.space!=='home')limit(p);drawPiece(p)});
    updateScore();
  }
  function pos(p){
    const {tx,ty,bx,by,unit,plan}=layout;
    if(p.space==='home'){
      const b=G.bounds(G.polygon({...p,x:0,y:0}));
      const orig=G.bounds(G.polygon({id:p.id,x:0,y:0,turn:initialTurns[p.id]}));
      return [bx+(plan.slots[p.id][0]+(orig.l+orig.r-b.l-b.r)/2)*unit,
        by+(plan.slots[p.id][1]+(orig.t+orig.b-b.t-b.b)/2)*unit];
    }
    return p.space==='tray'?[bx+p.x*unit,by+p.y*unit]:[tx+p.x*unit,ty+p.y*unit];
  }
  function setPos(p,x,y){
    const {side,b,tx,ty,bx,by,unit}=layout, tray=side?x>=b.x:y>=b.y;
    p.space=tray?'tray':'target';p.x=(x-(tray?bx:tx))/unit;p.y=(y-(tray?by:ty))/unit;
  }
  function limit(p) {
    const {w,h,unit}=layout,[cx,cy]=pos(p),bb=G.bounds(G.polygon({...p,x:0,y:0}));
    const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
    const x=clamp(cx,2-bb.l*unit,w-2-bb.r*unit),y=clamp(cy,2-bb.t*unit,h-2-bb.b*unit);
    if(x!==cx||y!==cy)setPos(p,x,y);
  }
  const guides=()=>mode==='normal'?Math.max(0,2-current):0;
  function drawPaper(){
    const {a,b,side,w,h,head}=layout;
    const guideCount=guides(),my=head<25?15:21;
    const label=(x,y,str)=>'<path d="m'+(x+1)+' '+(y-5)+' 3.5-3.5 3.5 3.5-3.5 3.5z" fill="#8e9b85"/><text class="zone-label" x="'+(x+14)+'" y="'+y+'">'+str+'</text>';
    const paper=$('paper'),rim=7,L=8;
    const corners=[[rim,rim,1,1],[a.w-rim,rim,-1,1],[rim,a.h-rim,1,-1],[a.w-rim,a.h-rim,-1,-1]]
      .map(([x,y,sx,sy])=>'M'+(x+sx*L)+' '+y+'H'+x+'v'+(sy*L)).join('');
    let drawer='<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" fill="#f6ecd4"/>'+
      '<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" fill="url(#dot)" opacity=".8"/>';
    const border=side?'M'+b.x+' 0v'+h:'M0 '+b.y+'h'+w;
    paper.innerHTML=drawer+
      '<rect width="'+w+'" height="'+h+'" fill="url(#fibers)"/><path d="'+corners+'" stroke="#a7ad98" fill="none"/>'+
      '<path d="'+border+'" stroke="#b3baa6"/><path transform="translate('+(side?'3 0':'0 3')+')" d="'+border+'" stroke="#bac0ab" stroke-dasharray="2 4"/>'+
      label(14,my,t(free()?'free':challenge()?'challenge':'silhouette'))+label(b.x+13,b.y+my,t('tans'))+
      (guideCount?'<text class="zone-note" x="'+(a.w-12)+'" y="'+my+'" text-anchor="end">'+t('guides',{n:guideCount})+'</text>':'');
  }
  function drawTarget(){
    const {tx,ty,unit}=layout, node=$('target');
    node.setAttribute('transform','translate('+tx+' '+ty+') scale('+unit+')');
    if(free()){node.innerHTML=grid();return}
    node.innerHTML='<path d="'+scene.path+'" fill="#91ab91aa" fill-rule="evenodd" stroke="#627665" stroke-dasharray="7 3" stroke-width="1.65" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>'+
      '<path d="'+scene.path+'" fill="url(#tangrain)" opacity=".85" fill-rule="evenodd"/>'+
      scene.tiles.slice(0,guides()).map(p=>'<path d="'+path(p)+'" transform="translate('+G.center(p).map(x=>x*.014).join(' ')+') scale(.986)" fill="none" stroke="#fffbed" stroke-width="1.55" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>').join('');
  }
  function drawPiece(p){
    const [x,y]=pos(p),u=layout.unit;
    groups[p.id].setAttribute('transform','translate('+x+' '+y+') scale('+u+') rotate('+(p.turn*45)+') scale('+(p.flip?-1:1)+' 1)');
  }
  function boardPoly(p){
    const [x,y]=pos(p);return G.polygon({...p,x:(x-layout.tx)/layout.unit,y:(y-layout.ty)/layout.unit});
  }
  function grid(){
    return '<rect width="6" height="6" fill="#fefbf2" stroke="#648371" stroke-dasharray=".12 .08" stroke-width=".04"/>'+
      Array.from({length:11},(_,i)=>'<path d="M0 '+(i+1)/2+'h6M'+(i+1)/2+' 0v6" stroke="#a4b599" opacity=".45" stroke-width=".018"/>').join('');
  }
  function outline(poly,color){
    return '<path d="'+path(poly)+'" fill="none" stroke="'+color+'" stroke-width="2.6" stroke-linejoin="round" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>';
  }
  function renderOverlay(){
    const {tx,ty,unit}=layout, layer=$('overlay');
    layer.setAttribute('transform','translate('+tx+' '+ty+') scale('+unit+')');
    let html='';
    if(hint){
      const q=hint.q;
      if(hint.level===1)html='<circle cx="'+q.x+'" cy="'+q.y+'" r=".39" fill="#ffefad99" stroke="#8a512c" stroke-width=".04" stroke-dasharray=".12 .06"/>';
      else html='<path d="'+path(q.poly)+'" fill="'+colors[hint.id]+'" opacity=".63"/>'+outline(q.poly,'#75412d');
      html+='<g transform="translate('+q.x+' '+q.y+')"><path d="M-.13 0H.13M0-.13V.13" stroke="#704632" stroke-width=".044"/></g>';
    }
    for(const {id} of linked)html+=outline(boardPoly(pieces[id]),'#285451');
    for(const id of score.invalid||[])html+=outline(boardPoly(pieces[id]),'#b03c25');
    if(snapped&&selected>=0){
      const p=pieces[selected];
      html+='<g transform="translate('+p.x+' '+p.y+')"><circle r=".17" fill="#335e50"/><path d="M-.08 0l.06 .07.11-.14" stroke="#fff" stroke-width=".033" fill="none"/></g>';
    }
    layer.innerHTML=html;
  }
  function updateStatus(){
    const p=pieces[selected];
    $('adjust').setAttribute('aria-expanded',String(!$('pad').hidden));
    $('left').disabled=$('right').disabled=$('adjust').disabled=!p||celebrating||ended;
    $('flip').disabled=!p||p.id!==4||celebrating||ended||!!linked.length;
    $('flip').setAttribute('aria-pressed',String(!!pieces[4]?.flip));
    $('quality-undo').disabled=!undoPoses.length||challenge();
    $('hint').hidden=free();$('save').hidden=!free();
    $('hint').disabled=ended;
    $('hint').querySelector('span').textContent=celebrating?t('win'):challenge()?moves+' / 9':t('hint')+(hint?' '+hint.level+'/3':'');
    $('hint').querySelector('use').setAttribute('href',celebrating||challenge()?'#i-challenge':'#i-hint');
    $('hint').title=celebrating?t('win'):challenge()?t('challenge'):t('hint');
    $('hint').setAttribute('aria-label',$('hint').title+(challenge()&&!celebrating?' · '+moves+' / 9':''));
    let msg=p?t('selected',{piece:t(kind[selected])}):t('drag'),warn=false;
    if(free())msg=t('draw',{n:pieces.filter(inFrame).length});
    if(challenge())msg=t('budget',{n:9-moves});
    if(snapped&&!challenge()&&!free())msg='✓ '+t(kind[selected]);
    if(score.collisions){msg=t('overlap',{n:Math.max(1,Math.round(score.overlap*100))});warn=true}
    else if(score.invalid?.length){msg=t('outside');warn=true}
    if(hint){
      warn=false;
      const q=hint.q, piece=pieces[hint.id];
      const cmd=piece.flip!==q.flip?t('flip'):G.poseKey(piece)!==q.key?
        (((q.turn-piece.turn+8)%8<=4?'↻ ':'↺ ')+Math.min((q.turn-piece.turn+8)%8,(piece.turn-q.turn+8)%8)*45+'°'):'◎';
      msg=hint.level===1?t('spot',{piece:t(kind[hint.id])}):cmd+' · '+t('place');
    }
    if(linked.length&&!warn)msg=t('group',{n:linked.length});
    if(celebrating)msg=t('win');
    if(ended)msg=t('lost');
    const label=$('status').querySelector('span');
    if(label.textContent!==msg)label.textContent=msg;
    $('status').classList.toggle('warn',warn);
    $('bird').classList.toggle('cheer',snapped||!!hint);
  }
  function select(id){
    if(id!==selected){linked=[];snapped=false;if(hint?.id!==id)hint=null}
    selected=id;
    groups.forEach((g,i)=>{
      g.querySelector('.selection').setAttribute('visibility',i===id?'visible':'hidden');
      g.setAttribute('aria-pressed',String(i===id));
    });
    if(layout)renderOverlay();
    updateStatus();
  }
  function updateScore(){
    if(!layout)return;
    const polygons=pieces.map(boardPoly);
    const invalid=new Set();
    score=G.measure(scene.tiles,polygons);
    let count=0;
    for(const p of pieces){
      const i=p.id;
      for(let j=0;j<i;j++){
        if(G.intersects(polygons[i],polygons[j])){
          invalid.add(i);invalid.add(j);score.collisions=true;
        }
      }
      if(p.space!=='target')continue;
      if(free()?inFrame(p):G.measure(scene.tiles,[polygons[i]]).coverage*8>=G.size[i]-1e-8)count++;
      else invalid.add(i);
    }
    score.invalid=[...invalid];
    score.won=!free()&&count===7&&!invalid.size&&score.won;
    const value=free()?Math.round(count*100/7):score.won?100:Math.min(99,Math.round(score.coverage*100));
    $('percent').textContent=free()?count+'/7':value+'%';
    document.querySelector('.track i').style.width=value+'%';
    renderOverlay();updateStatus();
  }
  function commit(cost=true){
    if(challenge()&&cost)moves++;
    if(hint&&pieces[hint.id].space==='target'&&G.signature(G.polygon(pieces[hint.id]))===G.signature(hint.q.poly))hint=null;
    updateScore();
    if(score.won){
      celebrating=true;hint=null;snapped=false;
      $('pad').hidden=true;
      if(!custom()){
        const key=scene.key, code=dissection(pieces);
        done.add(key);solutions[key]=clone(pieces);
        archive[key]=[solutions[key],...archive[key].filter(a=>dissection(a)!==code)].slice(0,24);
        if(challenge())best[scene.key]=Math.min(best[scene.key]||9,moves);
      }
      refreshCards();select(-1);openDialog('win');
    }else if(challenge()&&moves>=9){
      ended=true;$('pad').hidden=true;updateStatus();openDialog('lost');
    }
    save();updateStatus();
  }
  function snap(p,radius){
    snapped=false;
    if(p.space!=='target')return;
    if(free()){
      const poly=G.polygon(p);
      const segments=pieces.filter(q=>q!==p&&q.space==='target').flatMap(q=>G.edges(G.polygon(q)));
      const delta=G.alignment(poly,segments,.18);
      const [x,y]=poly[0];
      if(delta.length!==undefined){p.x+=delta.x;p.y+=delta.y}
      else {p.x+=Math.round(x*2)/2-x;p.y+=Math.round(y*2)/2-y}
    }else{
      const dest=G.magnet(scene.variants,p,radius);
      if(dest){
        p.x=dest.x;p.y=dest.y;snapped=true;
      }else{
        const segments=scene.outline.concat(pieces.filter(q=>q!==p&&q.space==='target').flatMap(q=>G.edges(G.polygon(q))));
        const shift=G.alignment(G.polygon(p),segments,Math.min(radius,.17));
        p.x+=shift.x;p.y+=shift.y;
      }
    }
    limit(p);
  }
  function nextHint(){
    if(celebrating)return openDialog('win');
    if(challenge())return openDialog('challenge');
    if(gesture)return;
    linked=[];
    if(!hint){
      const {used,open}=G.continuation(scene.variants,pieces.filter(p=>p.space==='target'));
      const id=selected>=0&&!used.includes(selected)?selected:pieces.find(p=>!used.includes(p.id))?.id;
      if(id===undefined)return;
      const q=open.find(v=>G.pieceType[v.id]===G.pieceType[id]);
      select(id);layer.append(groups[id]);hint={q,id,level:1};snapped=false;
    }else if(hint.level===1)hint.level++;
    else{
      const {q,id}=hint;
      remember();
      Object.assign(pieces[id],{turn:q.turn,flip:q.flip,x:q.x,y:q.y,space:'target'});
      // A conflicting loose piece returns to its own tray slot, never disappears.
      for(const p of pieces)if(p.id!==id&&p.space==='target'&&G.intersects(q.poly,G.polygon(p)))Object.assign(p,fresh()[p.id]);
      hint=null;snapped=true;pieces.forEach(drawPiece);commit();return;
    }
    renderOverlay();updateStatus();
  }
  function finishMove(p,original,repeat=false){
    // Dropping back on the same magnet shouldn't consume a move or an undo.
    if(p.space===original.space && Math.hypot(p.x-original.x,p.y-original.y)<1e-7){
      Object.assign(p,original);drawPiece(p);updateScore();return;
    }
    if(!repeat){
      const now={...p};
      Object.assign(p,original);remember();Object.assign(p,now);
    }
    drawPiece(p);commit(original.space==='target'||p.space==='target');
  }
  function joinEdges(){
    if(challenge()||selected<0||celebrating||ended)return;
    linked=linked.length?[]:G.assembly(pieces,selected);
    if(linked.length){hint=null;snapped=false;}
    renderOverlay();updateStatus();
  }
  function poseGroup(x,y,turn=0,align=false){
    const {tx,ty,unit,a}=layout;
    const moved=G.rigid(linked,x,y,turn);
    const lead=moved[0];
    if(align){
      const q=!free()&&G.magnet(scene.variants,lead,.25);
      if(q){x=q.x;y=q.y;}
      else{
        const outside=pieces.filter(p=>p.space==='target'&&!linked.some(q=>q.id===p.id));
        const edges=outside.flatMap(q=>G.edges(G.polygon(q)));
        if(!free())edges.push(...scene.outline);
        const d=G.alignment(G.polygon(lead),edges,.17);
        if(free()&&d.length===undefined){
          const [u,v]=G.polygon(lead)[0];x+=Math.round(u*2)/2-u;y+=Math.round(v*2)/2-v;
        }else{x+=d.x;y+=d.y;}
      }
    }
    const b=G.bounds(moved.flatMap(G.polygon));
    if(b.w*unit>a.w-4||b.h*unit>a.h-4)return false;
    const dx=Math.max((2-tx)/unit-b.l,Math.min(x-lead.x,(a.w-2-tx)/unit-b.r));
    const dy=Math.max((2-ty)/unit-b.t,Math.min(y-lead.y,(a.h-2-ty)/unit-b.b));
    for(const p of moved){
      p.x+=dx;p.y+=dy;Object.assign(pieces[p.id],p);drawPiece(p);
    }
    return true;
  }
  function finishGroup(repeat=false){
    const changed=linked.some(q=>q.turn!==pieces[q.id].turn||Math.hypot(q.x-pieces[q.id].x,q.y-pieces[q.id].y)>1e-7);
    if(!changed){updateScore();return;}
    if(!repeat){
      const before=clone(pieces);
      for(const p of linked)before[p.id]={...p};
      undoPoses.push(before);if(undoPoses.length>80)undoPoses.shift();
    }
    linked=linked.map(p=>({...pieces[p.id]}));
    commit();
  }
  function rotateOrFlip(command){
    if(selected<0||busy()||gesture||ended||celebrating)return;
    const p=pieces[selected];
    if(linked.length){
      if(command!=='flip'&&poseGroup(p.x,p.y,command==='left'?-1:1))finishGroup();
      return;
    }
    if(command==='flip'&&p.id!==4)return;
    remember();snapped=false;
    const cost=p.space==='target';
    if(command==='flip')p.flip=!p.flip;
    else p.turn=(p.turn+(command==='left'?7:1))%8;
    limit(p);snap(p,.17);drawPiece(p);commit(cost||p.space==='target');
  }
  function point(event){
    const r=board.getBoundingClientRect();return [(event.clientX-r.left)*layout.w/r.width,(event.clientY-r.top)*layout.h/r.height];
  }
  function finishGesture(){
    if(!gesture)return;
    clearTimeout(gesture.hold);
    const id=gesture.pointer;gesture=null;$('lens').setAttribute('hidden','');
    if(frame)cancelAnimationFrame(frame);frame=0;
    if(board.hasPointerCapture(id))board.releasePointerCapture(id);
  }
  function cancelGesture(){
    if(!gesture)return;
    const p=pieces[gesture.id];Object.assign(p,gesture.original);
    for(const q of linked){Object.assign(pieces[q.id],q);drawPiece(q);}
    linked=[];
    finishGesture();snapped=false;drawPiece(p);updateScore();
  }
  function movePointer(e){
    if(!gesture||e.pointerId!==gesture.pointer)return;
    const [x,y]=point(e),dx=x-gesture.x,dy=y-gesture.y,p=pieces[gesture.id];
    gesture.moved=Math.max(gesture.moved,Math.hypot(dx,dy));
    if(gesture.moved<4)return;
    clearTimeout(gesture.hold);
    if(linked.length)poseGroup(gesture.original.x+dx/layout.unit,gesture.original.y+dy/layout.unit,0,true);
    else{
      setPos(p,gesture.cx+dx,gesture.cy+dy);limit(p);
      snap(p,gesture.touch?.33:.24);drawPiece(p);
    }
    if(gesture.touch){
      const lens=$('lens'), [cx,cy]=pos(p), d=Math.min(122,layout.w*.37,layout.h*.76);
      const span=Math.min(d*.62,layout.unit*2.45);
      lens.style.width=lens.style.height=d+'px';
      lens.style.left=(x>layout.w/2?5:layout.w-d-5)+'px';
      lens.style.top=(y>layout.h/2?5:layout.h-d-5)+'px';
      lens.setAttribute('viewBox',[cx-span/2,cy-span/2,span,span].join(' '));lens.removeAttribute('hidden');
    }
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;updateScore()});
  }
  board.addEventListener('pointerdown',e=>{
    if(gesture||!layout||e.button!==0||busy()||ended||celebrating)return;
    const [x,y]=point(e);
    let id=Number(e.target.closest('.tan')?.dataset.id);
    if(!Number.isInteger(id)&&e.pointerType==='touch'){
      const near=pieces.map(p=>{const [a,b]=pos(p);return {id:p.id,d:Math.hypot(x-a,y-b)}}).sort((a,b)=>a.d-b.d)[0];
      if(near.d<19)id=near.id;
    }
    const empty=!Number.isInteger(id);
    if(empty)id=selected;
    if(id<0)return;
    $('pad').hidden=true;
    const p=pieces[id],[cx,cy]=pos(p);
    select(id);layer.append(groups[id]);groups[id].focus({preventScroll:true});
    gesture={pointer:e.pointerId,touch:e.pointerType==='touch',id,x,y,cx,cy,moved:0,original:{...p},empty};
    if(!empty&&!challenge()&&p.space==='target'&&!linked.length){
      gesture.hold=setTimeout(()=>{
        if(!gesture||gesture.moved>=4)return;
        joinEdges();gesture.joined=!!linked.length;
      },420);
    }
    board.setPointerCapture(e.pointerId);e.preventDefault();
  });
  board.addEventListener('pointermove',movePointer);
  board.addEventListener('pointerup',e=>{
    if(!gesture||e.pointerId!==gesture.pointer)return;
    movePointer(e);
    const {id,moved,empty,x,y,original,joined}=gesture,p=pieces[id];
    finishGesture();
    if(linked.length){
      if(moved>=4)finishGroup();
      else if(empty){poseGroup((x-layout.tx)/layout.unit,(y-layout.ty)/layout.unit,0,true);finishGroup();}
      else if(!joined){linked=[];updateScore();}
      return;
    }
    if(moved<4&&!empty)return;
    if(moved<4){setPos(p,x,y);limit(p);snap(p,.32);drawPiece(p)}
    finishMove(p,original);
  });
  for(const type of ['pointercancel','lostpointercapture'])board.addEventListener(type,e=>{
    if(gesture?.pointer===e.pointerId)cancelGesture();
  });
  for(const cmd of ['left','right','flip'])$(cmd).onclick=()=>rotateOrFlip(cmd);
  // A captured drag may suppress Chrome's next compatibility click. Activate
  // a stationary touch once; let scrolling, pinching and cancellation pass.
  let tap=null;
  document.addEventListener('touchstart',e=>{
    const btn=e.target.closest('button');
    tap=btn&&e.touches.length===1?{btn,start:e.changedTouches[0]}:null;
  },{passive:true});
  document.addEventListener('touchcancel',()=>{tap=null},{passive:true});
  document.addEventListener('touchend',e=>{
    if(!tap)return;
    const {btn,start}=tap,end=e.changedTouches[0];tap=null;
    if(gesture||btn.disabled||e.touches.length||start.identifier!==end.identifier)return;
    if(Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>8)return;
    if(!btn.contains(document.elementFromPoint(end.clientX,end.clientY))||!e.cancelable)return;
    e.preventDefault();btn.click();
  },{passive:false});
  const arrows=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Enter','Escape'];
  const shifts=[[-1,0],[0,-1],[0,1],[1,0]];
  function nudge(i,step=1,repeat=false){
    if(i===5){
      if(!$('pad').hidden){
        $('pad').hidden=true;$('adjust').setAttribute('aria-expanded','false');
        $('adjust').focus({preventScroll:true});
      }
      return;
    }
    if(selected<0||gesture||busy()||celebrating||ended)return;
    const p=pieces[selected],[x,y]=pos(p),original={...p};
    if(linked.length){
      const [dx,dy]=shifts[i]||[0,0];
      if(poseGroup(p.x+dx*step/layout.unit,p.y+dy*step/layout.unit,0,i===4))finishGroup(repeat);
      return;
    }
    snapped=false;
    if(i===4)snap(p,.45);
    else{
      const [dx,dy]=shifts[i];setPos(p,x+step*dx,y+step*dy);limit(p);
      if(!free())snap(p,.49/layout.unit);
    }
    finishMove(p,original,repeat);
  }
  $('adjust').onclick=()=>{
    if(gesture)return;
    $('pad').hidden=!$('pad').hidden;
    $('adjust').setAttribute('aria-expanded',String(!$('pad').hidden));
  };
  Array.from($('pad').children).forEach((b,i)=>b.onclick=()=>nudge(i));
  $('quality-undo').onclick=()=>{
    if(!undoPoses.length||gesture||busy()||challenge())return;
    pieces=undoPoses.pop();celebrating=false;hint=null;snapped=false;
    fit();save();
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&atlas.classList.contains('open')){closeAtlas();return}
    if(busy()||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'&&gesture){cancelGesture();return}
    if(gesture)return;
    const key=e.key.toLowerCase();
    if(key==='z'&&!e.repeat)$('quality-undo').click();
    if(key==='g'&&!e.repeat)joinEdges();
    if(selected<0)return;
    if(arrows.includes(e.key)&&(e.key!=='Enter'||e.target.closest('.tan'))){
      e.preventDefault();
      if(!e.repeat||!challenge())nudge(arrows.indexOf(e.key),e.shiftKey?5:1,e.repeat);
    }else if(['q','e','f'].includes(key)){
      e.preventDefault();
      if(!e.repeat||!challenge())rotateOrFlip({q:'left',e:'right',f:'flip'}[key]);
    }
  });
  const compact=matchMedia('(max-width:920px),(max-height:525px)');
  function showAtlas(){
    cancelGesture();
    page=Math.floor(current/8);refreshCards();
    if(compact.matches){
      atlas.classList.add('open');document.querySelector('.mast').inert=true;
      document.querySelector('.workbook').inert=true;atlas.setAttribute('role','dialog');atlas.setAttribute('aria-modal','true');
    }
    cards[current].focus({preventScroll:true});
  }
  function closeAtlas(){
    if(!atlas.classList.contains('open'))return;
    atlas.classList.remove('open');atlas.removeAttribute('role');atlas.removeAttribute('aria-modal');
    document.querySelector('.mast').inert=false;document.querySelector('.workbook').inert=false;
    if(compact.matches)atlasButton.focus({preventScroll:true});
  }
  atlasButton.onclick=showAtlas;$('atlas-close').onclick=closeAtlas;
  compact.addEventListener('change',()=>{if(!compact.matches)closeAtlas()});
  function dialogButton(key,fn,primary=false){
    const btn=document.createElement('button');btn.textContent=t(key);btn.dataset.action=key;
    if(primary)btn.className='primary';btn.onclick=fn;$('dialog-actions').append(btn);
  }
  const close=()=>dialog.close();
  function renderDialog(){
    const content=$('dialog-content');
    $('dialog-actions').replaceChildren();
    const heading=key=>'<h2 id="dialog-title">'+t(key)+'</h2>';
    const para=k=>k==='ruleFree' && window.BooplandFeed
      ? '<p>'+t('sessionFree')+'</p><p>'+window.BooplandFeed.saveNote+'</p>'
      : '<p>'+t(k)+'</p>';
    const replay=()=>start(current,mode,true);
    const back=()=>start(current);
    const collection=()=>openDialog('collection');
    if(dialogType==='help'){
      content.innerHTML=heading('help')+['rule1','rule2','rule3','rule4','jointRule','ruleHint','ruleChallenge','ruleFree'].map(para).join('');
      dialogButton('close',close,true);
    }else if(dialogType==='pause'){
      content.innerHTML=heading('pause')+mini(scene.tiles.length?scene:scenes[current]);
      if(volatile)content.innerHTML+=para('volatile');
      dialogButton('keep',close,true);
    }else if(dialogType==='reset'){
      content.innerHTML=heading('resetQ')+para('resetText');
      dialogButton('keep',close);dialogButton('reset',replay,true);
    }else if(dialogType==='challenge'||dialogType==='lost'){
      content.innerHTML=heading(ended?'lost':'challenge')+para('ruleChallenge')+
        (best[scene.key]?'<p>★ '+t('best',{n:best[scene.key]})+'</p>':'');
      if(challenge())dialogButton('normal',back);else dialogButton('keep',close);
      dialogButton(challenge()?'replay':'play',()=>start(current,'challenge',true),true);
    }else if(dialogType==='prints'){
      const history=archive[printScene.key],other=history.length>1;
      content.innerHTML='<h2 id="dialog-title">'+t(printScene.key)+'</h2>'+
        TangramArt.finish(printScene,history[printIndex].map(G.polygon),colors,inks,path)+
        '<p>'+t('prints')+' · '+(printIndex+1)+' / '+history.length+'</p>';
      dialogButton('collection',collection);
      if(other)dialogButton('more',()=>{printIndex=(printIndex+1)%history.length;renderDialog()});
      dialogButton('replay',()=>start(scenes.indexOf(printScene),'normal',true),true);
    }else if(dialogType==='collection'){
      content.innerHTML=heading('collection')+para(volatile?'volatile':'ruleFree')+
        '<div class="gallery"></div>';
      works.forEach((arr,i)=>{
        const btn=document.createElement('button');
        btn.innerHTML=mini(drawing(arr),true)+pad(i+1);
        btn.onclick=()=>{galleryIndex=i;openDialog('work')};
        content.querySelector('.gallery').append(btn);
      });
      const completed=scenes.filter(s=>archive[s.key].length);
      if(completed.length&&!challenge()){
        const title=document.createElement('h3');title.textContent=t('prints');
        const strip=document.createElement('div');strip.className='gallery prints';
        for(const s of completed){
          const btn=document.createElement('button');
          btn.innerHTML=mini(drawing(archive[s.key][0]),true)+t(s.key)+' ×'+archive[s.key].length;
          btn.onclick=()=>{printScene=s;printIndex=0;openDialog('prints')};strip.append(btn);
        }
        content.append(title,strip);
      }
      dialogButton('close',close);dialogButton('free',()=>free()?close():start(current,'free'),true);
    }else if(dialogType==='work'||dialogType==='remove'){
      content.innerHTML=heading(dialogType==='work'?'custom':'removeQ')+mini(drawing(works[galleryIndex]),true);
      if(dialogType==='work'){
        dialogButton('remove',()=>openDialog('remove'));
        dialogButton('edit',()=>start(current,'free',false,works[galleryIndex]));
        dialogButton('play',()=>start(current,'custom'),true);
      }else{
        dialogButton('keep',()=>openDialog('work'));
        dialogButton('remove',()=>{
          if(custom()&&scene.source===works[galleryIndex])start(current);
          works.splice(galleryIndex,1);save();collection();
        },true);
      }
    }else if(dialogType==='invalid'){
      content.innerHTML=heading('save')+para(works.length>=24?'full':'ruleFree');
      dialogButton('keep',close,true);
    }else if(dialogType==='win'){
      content.innerHTML=heading(challenge()?'challengeWin':!custom()&&done.size===scenes.length?'all':'win')+
        TangramArt.finish(scene,pieces.map(G.polygon),colors,inks,path)+
        '<p class="sub">'+t(scene.key)+' · '+(challenge()?t('best',{n:best[scene.key]}):custom()?t('collection'):t('total',{n:done.size}))+'</p>';
      if(!custom()&&!challenge()&&scene.variants.length>1){
        const link=document.createElement('button');link.className='variants';
        link.textContent=t('prints')+' ×'+archive[scene.key].length+'  ›';
        link.onclick=()=>{printScene=scene;printIndex=0;openDialog('prints')};
        content.querySelector('.sub').append(' · ',link);
      }
      if(volatile)content.innerHTML+=para('volatile');
      dialogButton('replay',replay);
      if(custom())dialogButton('collection',collection,true);
      else{
        dialogButton(challenge()?'normal':'challenge',challenge()?back:()=>openDialog('challenge'));
        if(done.size<scenes.length||challenge())dialogButton('next',()=>{
          let i=(current+1)%scenes.length;
          if(!challenge())while(done.has(scenes[i].key))i=(i+1)%scenes.length;
          start(i,mode);
        },true);
        else dialogButton('atlasShort',()=>{close();showAtlas()},true);
      }
    }
    dialog.setAttribute('aria-labelledby','dialog-title');
    dialog.scrollTop=0;
  }
  function openDialog(type){
    cancelGesture();$('pad').hidden=true;
    dialogType=type;renderDialog();if(!dialog.open){dialog.showModal();dialog.scrollTop=0;}
  }
  $('help').onclick=()=>openDialog('help');$('reset').onclick=()=>openDialog('reset');
  $('pause').onclick=()=>openDialog('pause');$('hint').onclick=nextHint;
  $('challenge').onclick=()=>custom()||free()?start(current):openDialog('challenge');
  $('free').onclick=()=>start(current,free()?'normal':'free');
  $('collection').onclick=()=>openDialog('collection');
  $('save').onclick=()=>{
    if(gesture||!free())return;
    if(!validWork(pieces))return openDialog('invalid');
    // Keep colours in the comparison. Swapping equal triangles is a new drawing.
    const shapes=pieces.map(p=>G.signature(G.polygon(p)));
    const existing=works.findIndex(arr=>arr.every((p,i)=>G.signature(G.polygon(p))===shapes[i]));
    if(existing>=0){galleryIndex=existing;return openDialog('work')}
    if(works.length>=24)return openDialog('invalid');
    works.unshift(clone(pieces));galleryIndex=0;save();openDialog('work');
  };
  dialog.querySelector('.dialog-x').onclick=close;
  dialog.addEventListener('close',()=>{if(!dialog.open)dialogType=''});
  function language(){
    $('name').textContent=t(scene.key);
    $('coverage').textContent=t(free()?'tans':'coverage');
    $('challenge').hidden=free();
    $('challenge').querySelector('use').setAttribute('href',custom()?'#i-atlas':'#i-challenge');
    $('free').querySelector('use').setAttribute('href',free()?'#i-atlas':'#i-free');
    $('challenge').querySelector('span').textContent=t(custom()||free()?'normal':'challenge');
    $('free').querySelector('span').textContent=t(free()?'normal':'free');
    $('challenge').setAttribute('aria-pressed',String(challenge()));
    $('free').setAttribute('aria-pressed',String(free()));
    for(const id of ['free','challenge']){
      const label=$(id).querySelector('span').textContent;
      $(id).title=label;$(id).setAttribute('aria-label',label);
    }
    ['west','north','south','east','snap','close'].forEach((key,i)=>{
      const btn=$('pad').children[i];btn.title=t(key);btn.setAttribute('aria-label',t(key));
    });
    atlas.setAttribute('aria-label',t('atlas'));
    groups.forEach((g,id)=>g.setAttribute('aria-label',t('tan',{n:id+1,piece:t(kind[id])})));
    refreshCards();updateStatus();if(layout)drawPaper();if(dialog.open)renderDialog();
  }
  function start(index,next='normal',replay=false,load=null,run=null){
    cancelGesture();close();$('pad').hidden=true;
    storeDraft();
    current=index;mode=next;page=Math.floor(current/8);
    scene=free()?freeScene:custom()?(replay?scene:{...drawing(works[galleryIndex]),source:works[galleryIndex]}):scenes[index];
    if(!free())scene.variants??=G.solve(scene.tiles);
    celebrating=false;ended=false;selected=-1;hint=null;snapped=false;undoPoses=[];
    moves=run?.moves||0;
    if(replay&&!challenge()&&!custom())delete drafts[scene.key];
    pieces=clone(run?.pieces||load||(!challenge()&&!custom()&&drafts[scene.key])||fresh());
    groups.forEach(g=>layer.append(g));
    $('folio').innerHTML=free()?'✎':custom()?'◇':(challenge()?'★ ':'')+pad(index+1)+' <i>/</i> 24';
    fit();select(-1);language();save();
  }
  window.addEventListener('boopland:languagechange',language);
  window.addEventListener('pagehide',cancelGesture);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      cancelGesture();
      if(!busy()&&!celebrating&&!ended&&pieces.some(p=>p.space!=='home'))openDialog('pause');
    }
  });
  window.addEventListener('blur',cancelGesture);
  new ResizeObserver(fit).observe(board);
  const resume=Number.isInteger(data.current)&&scenes[data.current]?data.current:0;
  const run=data.mode==='challenge'&&valid(data.run?.pieces)&&Number.isInteger(data.run.moves)&&data.run.moves>=0&&
    data.run.moves<9&&data.run.pieces.filter(p=>p.space==='target').length<=data.run.moves?data.run:null;
  start(window.BooplandFeed?.pick(scenes.length) ?? resume,run?'challenge':data.mode==='free'?'free':'normal',false,null,run);
})();
