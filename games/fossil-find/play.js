// Three hammer marks can shake off the triangular crust between them.
// Reject slivers and coincident marks. Either winding order works.
function fossilWedge([a,b,c]){
  const side=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
  if(!c || Math.abs(side(a,b,c))<5000)return null;
  const sign=Math.sign(side(a,b,c));
  return p=>sign*side(a,b,p)>=0&&sign*side(b,c,p)>=0&&sign*side(c,a,p)>=0;
}

(() => {
  'use strict';
  const A=FossilArt, t=BooplandI18n.t, $=s=>document.querySelector(s);
  const board=$('#board'), c=board.getContext('2d'), field=$('#field');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='fossil-find-v1', total=A.total*3;
  const ids=Array.from({length:total},(_,i)=>i);
  let book={}, memoryOnly=false;
  function database() {return window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;}
  function read() {
    try {
      const data=JSON.parse(database().getItem(key))||{};
      for(const id of ids) if([0,1,2].includes(data[id]?.frame)&&Number.isFinite(data[id]?.time))book[id]=data[id];
    } catch { memoryOnly=true; }
  }
  function save(id,frame) {
    read();
    book[id]={frame,time:Date.now()};
    try { database().setItem(key,JSON.stringify(book));memoryOnly=false; }
    catch { memoryOnly=true; }
  }
  read();
  const group=s=>[3*s,3*s+1,3*s+2].filter(i=>book[i]).sort((a,b)=>book[b].time-book[a].time);
  const found=()=>new Set(Object.keys(book).map(i=>Math.floor(i/3))).size;
  let game, display=null, gallery=false, restoring=false;
  let pointer=null, cursor=null, prev=null, motes=[], effect=null, raf=0;
  let lastDraw=0;
  const surfaces={};
  for(const k of ['shell','soil','base','mount']) surfaces[k]=A.surface();
  function layer(name,paint) {
    const g=surfaces[name];
    g.clearRect(-320,-230,640,460);
    g.save(); paint(g);g.restore();
  }
  function blit(name) { c.drawImage(surfaces[name].canvas,-320,-230,640,460); }
  const grid=[];
  for(let x=-224;x<=224;x+=8) for(let y=-120;y<=120;y+=8){
    if((x/233)**2+(y/132)**2<1)grid.push({x,y});
  }
  function pick(rock,previous) {
    const allowed=ids.filter(i=>i%3===rock);
    const fresh=allowed.filter(i=>!group(Math.floor(i/3)).length);
    const missing=allowed.filter(i=>!book[i]);
    const pool=fresh.length?fresh:missing.length?missing:allowed;
    const list=pool.length===1?pool:pool.filter(i=>Math.floor(i/3)!==previous);
    return list[Math.floor(Math.random()*list.length)];
  }
  function release() {
    if(pointer!==null&&board.hasPointerCapture(pointer)) board.releasePointerCapture(pointer);
    pointer=null;prev=null;cursor=null;
  }
  function keepDig() {
    if(restoring||!game)return;
    try {
      if(game.phase===3)database().removeItem(key+'-dig');
      else {
        const {id,marks,strokes,tool,wood,wedge}=game;
        database().setItem(key+'-dig',JSON.stringify({id,marks,strokes,tool,wood,wedge}));
      }
      memoryOnly=!!window.BooplandStorage?.saveNote;
    } catch { memoryOnly=true; }
  }
  // Replay only strokes that uncovered new ground. No canvas snapshots are saved.
  function resumeDig() {
    let d;
    try { d=JSON.parse(database().getItem(key+'-dig')); }
    catch { return false; }
    const validTool=i=>[0,1,2].includes(i);
    const coord=v=>Number.isFinite(v)&&Math.abs(v)<=1000;
    if(!d||!ids.includes(d.id)||!validTool(d.tool)||!validTool(d.wood)||
      !Array.isArray(d.marks)||d.marks.length>3||!d.marks.every(p=>p&&coord(p.x)&&coord(p.y))||
      !Array.isArray(d.strokes)||d.strokes.length>grid.length||
      !d.strokes.every(s=>Array.isArray(s)&&s.length===5&&validTool(s[4])&&s.slice(0,4).every(coord)))return false;
    restoring=true;
    reset(d.id);
    game.wedge=d.wedge===true&&d.marks.every(p=>Math.abs(p.x)<=235&&Math.abs(p.y)<=122);
    d.marks.forEach(hit);
    for(const [x,y,X,Y,w] of d.strokes){
      if(game.phase!==1)break;
      game.tool=w; prev={x,y}; sweep({x:X,y:Y});
    }
    game.tool=d.tool;game.wood=d.wood;prev=cursor=effect=null;
    restoring=false;refresh();return true;
  }
  function reset(id) {
    release();motes=[];effect=null;
    game={id,wedge:true,rock:id%3,species:Math.floor(id/3),tool:1,wood:0,phase:0,hits:0,clean:0,dirty:grid.slice(),marks:[],strokes:[]};
    layer('shell',g=>A.stone(g,game.rock,'shell'));
    layer('base',g=>{ A.stone(g,game.rock,'base');A.plate(g,game.species); });
    layer('soil',g=>A.stone(g,game.rock,'soil'));
    if(!restoring){keepDig();refresh();}
  }
  function flash(kind,p) { effect={kind,p,start:performance.now()};drawSoon(); }
  function scatter(p,n,type,rock) {
    if(restoring||reduced.matches) return;
    while(n-->0) {
      const a=Math.random()*Math.PI*2;
      const d=type==='dust'?25+Math.random()*65:95+Math.random()*200;
      const x=p.x+d*.14*Math.cos(a),y=p.y+d*.08*Math.sin(a);
      motes.push({x,y,dx:d*Math.cos(a),dy:d*Math.sin(a)-d*.65,rock,type,size:.3+Math.random()**2*1.8,age:0,life:type==='dust'?.3+Math.random()*.17:.56+Math.random()*.18});
    }
    if(motes.length>135)motes=motes.slice(-135);
    drawSoon();
  }
  function cracks(ctx,marks,clear=false){
    if(!marks.length)return;
    ctx.save();
    ctx.beginPath();
    marks.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(marks.length===3)ctx.closePath();
    if(clear){
      ctx.globalCompositeOperation='destination-out';
      ctx.fillStyle='#000';
      ctx.fill();
    }else{
      ctx.fillStyle='#fff5b35c';
      ctx.fill();
      ctx.setLineDash([9,6]);ctx.strokeStyle='#ffe394';ctx.lineWidth=4;
      ctx.stroke();
      for(const {x,y} of marks)A.dot(ctx,x,y,11,11,'#f6b052','#613916',3);
    }
    ctx.restore();
  }
  function hit(p) {
    const g=surfaces.shell, r=A.random(317*game.id+game.hits*59), rock=game.rock;
    game.hits++;
    game.marks.push(p);
    g.save();g.clip(A.lines[rock]);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3+r()*.76;
      let x=p.x,y=p.y;
      for(let k=0;k<4+game.hits;k++){
        const b=a+.85*(r()-.5);
        const X=x+Math.cos(b)*(14+r()*27),Y=y+Math.sin(b)*(14+r()*23);
        const line=`M${x} ${y}L${X} ${Y}`,w=4.2-k*.58;
        A.at(g,0,2,0,()=>A.line(g,line,A.rocks[rock][4],w+1));
        A.line(g,line,A.rocks[rock][0],w);
        if(k===2)A.line(g,`M${X} ${Y} l${Math.cos(b-1)*20} ${Math.sin(b-1)*23}l${Math.cos(b)*18} ${Math.sin(b)*20}`,A.rocks[rock][0],1.7);
        x=X;y=Y;
      }
    }
    A.at(g,p.x,p.y,r()*3,()=>A.path(g,'M-20 -9L-3 -17L14 -13L23 5L8 13L-12 11Z',A.rocks[rock][1],A.rocks[rock][0],2));
    g.restore();
    scatter(p,20,'chip',rock);
    if(game.hits===3) {
      game.phase=1;cursor=null;
      const inside=game.wedge&&fossilWedge(game.marks);
      if(inside){
        cracks(surfaces.soil,game.marks,true);
        game.dirty=game.dirty.filter(p=>!inside(p));
        game.clean=(1-game.dirty.length/grid.length)/.79;
      }
      for(let i=0;i<9;i++)scatter({x:(r()-.5)*450,y:(r()-.5)*240},5,'chip',rock);
      flash('burst',p);
    } else flash('hit',p);
    if(!restoring){keepDig();refresh();}
  }
  function sweep(p) {
    const g=surfaces.soil, size=[32,51,73][game.tool];
    const from=prev||p,dx=p.x-from.x,dy=p.y-from.y,length=Math.hypot(dx,dy);
    const steps=Math.min(60,Math.ceil(length/(size*.35)))||1;
    g.save();g.globalCompositeOperation='destination-out';
    for(let j=1;j<=steps;j++){
      const x=from.x+dx*j/steps,y=from.y+dy*j/steps;
      const fade=g.createRadialGradient(x,y,size*.74,x,y,size*1.12);
      fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
      g.fillStyle=fade;g.fillRect(x-size*1.15,y-size*1.15,size*2.3,size*2.3);
    }
    g.restore();
    const left=game.dirty.length;
    game.dirty=game.dirty.filter(({x,y})=>{
      const k=length?Math.max(0,Math.min(1,((x-from.x)*dx+(y-from.y)*dy)/(length*length))):1;
      return (x-from.x-k*dx)**2+(y-from.y-k*dy)**2>size*size*.82;
    });
    if(left!==game.dirty.length) {
      scatter(p,5,'dust',2);
      game.strokes.push([from.x,from.y,p.x,p.y,game.tool]);
    }
    game.clean=Math.min(1,(1-game.dirty.length/grid.length)/.79);
    cursor={...p,tilt:Math.atan(dx/20)*.16};prev=p;
    if(game.clean>=1){
      game.phase=2;
      cursor=null;
      if(!restoring){flash('clean',p);keepDig();refresh();}
    } else if(!restoring){
      updateBars();drawSoon();
    }
  }
  function mount() {
    game.phase=3;
    game.fresh=!group(game.species).length;
    save(game.id,game.wood);
    keepDig();
    layer('mount',g=>A.frame(g,game.wood,game.rock,game.species));
    cursor=null;flash('mount',{x:0,y:0});refresh();
  }
  function drawSoon() {
    if(!raf&&!gallery&&!document.hidden)raf=requestAnimationFrame(draw);
  }
  function shine(p) {
    c.save();
    c.clip(A.rect(c,-235,-141,470,276,3));
    const offset=p?p.x:145;
    A.at(c,offset,0,.39,()=>{
      c.fillStyle='#fffbdc22';c.fillRect(-22,-320,38,640);c.fillRect(24,-320,9,640);
    });
    c.restore();
    if(!p)return;
    const x=Math.max(-226,Math.min(226,p.x)),y=Math.max(-137,Math.min(137,p.y));
    const px=x*.92,py=y*.94;
    c.save();
    A.line(c,`M${px+42} ${py+42}l39 39`,'#66412b',18);
    A.line(c,`M${px+42} ${py+42}l39 39`,'#ca8752',12);
    c.beginPath();c.arc(px,py,72,0,2*Math.PI);c.clip();
    c.translate(px,py);c.scale(1.96,1.96);c.translate(-x,-y);
    blit('mount');c.restore();
    A.dot(c,px,py,72,72,null,'#684228',9);
    A.dot(c,px,py,72,72,null,'#efc375',5);
    A.line(c,`M${px-53} ${py-33}q13 -20 36 -26`,'#fffcedab',5);
  }
  function draw(now) {
    raf=0;if(gallery||document.hidden)return;
    const delta=Math.min(.04,(now-lastDraw)/1000);lastDraw=now;
    c.clearRect(-320,-230,640,460);
    const phase=display?3:game.phase;
    const k=effect?.kind, u=effect?Math.max(0,Math.min(1,(now-effect.start)/(reduced.matches?1:k==='hit'?245:k==='burst'?375:560))):1;
    c.save();
    if(k==='hit') c.translate(0,Math.sin(u*16)*(1-u)*5);
    if(phase===3) {
      if(k==='mount'){
        const z=1-.15*(1-u)**3+Math.sin(u*Math.PI)*.025;c.scale(z,z);
      }
      blit('mount');shine(cursor);
    } else if(phase===0){
      blit('shell');
      if(game.wedge){
        const preview=game.hits===2&&cursor?game.marks.concat(hammerPoint(cursor)):game.marks;
        cracks(c,preview);
      }
    }
    else {
      blit('base');
      if(phase===1||k==='clean'){
        c.globalAlpha=phase===1?1:(1-u)**3;blit('soil');c.globalAlpha=1;
      }
      if(k==='burst'&&phase===1) {
        for(let i=0;i<7;i++){
          const a=i*Math.PI*2/7,b=(i+1)*Math.PI*2/7;
          const {x,y}=effect.p;
          c.save();
          c.globalAlpha=(1-u)**2;
          c.translate(u*126*Math.cos(a+.44),u*120*Math.sin(a+.44)+u*u*120);
          c.clip(new Path2D(`M${x} ${y}l${Math.cos(a)*680} ${Math.sin(a)*680}L${x+Math.cos(b)*680} ${y+Math.sin(b)*680}Z`));
          blit('shell');c.restore();
        }
      }
    }
    c.restore();
    if(phase===2||k==='mount'||k==='clean'){
      for(const [x,y,i] of [[-196,-72,1],[186,-84,.74],[168,90,1.1],[-173,97,.72]]){
        A.spark(c,x,y,i*(.92+Math.sin(u*Math.PI)*.67));
      }
    }
    motes=motes.filter(m=>{
      m.age+=delta;
      const v=m.age/m.life;
      if(v>=1)return false;
      const x=m.x+m.dx*m.age,y=m.y+m.dy*m.age+(m.type==='chip'?480:150)*m.age*m.age;
      c.globalAlpha=1-v**2;
      if(m.type==='chip')A.shard(c,m.rock,x,y,m.size,v*8);
      else A.dot(c,x,y,2.1*m.size,1.6*m.size,'#f4d18f','#a27344',.9);
      c.globalAlpha=1;return true;
    });
    if(phase<=1) {
      const p=k==='hit'?effect.p:cursor||{x:123,y:-78};
      const isBrush=phase===1;
      const sign=p.x>181?-1:1;
      const scale=isBrush ? (cursor ? .95 : .86) : .94;
      const tilt=isBrush? .87+(p.tilt||0) : k==='hit'?u*.39:.42;
      c.save();c.shadowColor='#5c3d2840';c.shadowOffsetY=9;c.shadowOffsetX=-3;c.shadowBlur=7;
      c.translate(p.x,p.y+(k==='hit'?-Math.sin(u*Math.PI)*20:0));
      c.scale(scale*sign,scale);c.rotate(tilt);
      if(isBrush)A.brush(c,game.tool);else A.hammer(c);
      c.restore();
    }
    if(u>=1)effect=null;
    if(motes.length||effect)drawSoon();
  }
  function resize() {
    if(gallery)return;
    const s=Math.min(field.clientWidth/640,field.clientHeight/460);
    if(!s)return;
    board.style.width=s*640+'px';board.style.height=s*460+'px';
    const scale=Math.min(2.5,s*(window.devicePixelRatio||1));
    board.width=Math.round(640*scale);board.height=Math.round(460*scale);
    c.setTransform(board.width/640,0,0,board.height/460,board.width/2,board.height/2);
    c.lineJoin=c.lineCap='round';drawSoon();
  }
  const stages=['shell','dust','ready','framed'];
  const note=()=>window.BooplandFeed?.saveNote || (memoryOnly?t('temporary'):'');
  const bars=[...document.querySelectorAll('#steps div')];
  function updateBars() {
    const phase=display?3:game.phase;
    bars.forEach((e,i)=>{
      const fraction=phase>i?1:i===0?game.hits/3:i===1?game.clean:0;
      e.className=phase===i?'now':phase>i?'done':'';
      e.lastElementChild.style.width=Math.round(fraction*100)+'%';
    });
  }
  function refresh() {
    $('#count').textContent=found()+'/'+A.total;
    $('#studio').hidden=gallery;$('#gallery').hidden=!gallery;
    if(gallery){buildGallery();return;}
    const item=display||game;
    const phase=display?3:game.phase;
    board.dataset.stage=stages[phase];
    const label=phase<2?t(stages[phase]):t('f'+item.species);
    const helper=phase===0?t(game.wedge?'cleave':'hits',{n:game.hits}):phase===1?t('width'):phase===2?t('frame'):t('inspect');
    $('#message strong').textContent=phase===3&&!display&&game.fresh?t('newFind',{name:label}):label;
    $('#message span').textContent=(phase===3?t('rock'+item.rock)+' · ':'')+helper+(phase===3&&note()?' · '+note():'');
    board.setAttribute('aria-label',label+' · '+helper);
    updateBars();
    $('#tray').hidden=phase===3;$('#finished').hidden=phase!==3;
    $('#again').textContent=t(display?'museum':'again');
    $('#tray').replaceChildren();
    if(phase<3){
      for(let i=0;i<3;i++){
        const el=document.createElement('button'), title=t(['rock','tool','wood'][phase]+i);
        const chosen=[game.rock,game.tool,game.wood][phase]===i;
        el.setAttribute('aria-pressed',chosen);
        const icon=A.icon(phase,i); icon.setAttribute('aria-hidden','true');
        el.append(icon,document.createTextNode(title));
        el.onclick=()=>{
          if(chosen)return;
          if(phase===0)reset(pick(i,game.species));
          else{
            if(phase===1)game.tool=i;else game.wood=i;
            keepDig();refresh();
          }
          if(el.matches(':focus-visible'))$('#tray').children[i].focus();
        };
        $('#tray').append(el);
      }
    }
    drawSoon();
  }
  const thumbnails=new Map();
  function buildGallery(){
    $('#gallery h2').textContent=t('museum')+' · '+Object.keys(book).length+'/'+total;
    $('#note').textContent=(found()?t('browse'):t('empty'))+(note()?' · '+note():'');
    const list=$('#shelves');list.replaceChildren();
    for(let i=0;i<A.total;i++){
      const ids=group(i);
      const el=document.createElement('button');el.disabled=!ids.length;
      const id=ids[0],key=ids.length?id+'-'+book[id].frame:'?'+i;
      if(!thumbnails.has(key)){
        const g=A.surface(.65,640,425);
        if(ids.length)A.frame(g,book[id].frame,id%3,i);
        else {
          g.globalAlpha=.23;
          A.at(g,0,0,(i%3-1)*.15,()=>A.stone(g,i%3,'shell',true),.82);
          g.globalAlpha=1;g.fillStyle='#927252';g.font='italic 140px Georgia';g.textAlign='center';g.fillText('?',0,52);
        }
        thumbnails.set(key,g.canvas);
      }
      el.append(thumbnails.get(key),document.createTextNode(ids.length?t('f'+i)+'  '+ids.length+'/3':'— '+String(i+1).padStart(2,'0')+' —'));
      el.onclick=()=>inspect(ids,0);
      list.append(el);
    }
  }
  function inspect(ids,index) {
    const id=ids[index];
    gallery=false;display={id,species:Math.floor(id/3),rock:id%3,wood:book[id].frame};
    release();effect=null;motes=[];
    layer('mount',g=>A.frame(g,display.wood,display.rock,display.species));
    refresh();resize();
    const tray=$('#tray');
    if(ids.length>1) {
      const variants=ids.map((id,i)=>{
        const button=document.createElement('button');
        button.setAttribute('aria-pressed',i===index);
        button.append(A.icon(0,id%3),document.createTextNode(t('rock'+id%3)));
        button.onclick=()=>inspect(ids,i);return button;
      });
      tray.replaceChildren(...variants);tray.hidden=false;
    }
  }
  function showGallery() {
    release();effect=null;motes=[];gallery=true;display=null;read();refresh();
  }
  function back(){
    release();gallery=false;display=null;
    if(game.phase===3)layer('mount',g=>A.frame(g,game.wood,game.rock,game.species));
    refresh();resize();
  }
  $('#museum').onclick=()=>gallery?back():showGallery();
  $('#resume').onclick=back;
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    if(display)showGallery();else if(gallery)back();else return;
    $('#museum').focus({preventScroll:true});
  });
  $('#again').onclick=()=>display?showGallery():reset(pick((game.rock+1)%3,game.species));
  $('#photo').onclick=()=>{
    const item=display||game;
    const g=A.surface(2,660,496);
    g.fillStyle='#fcf3df';g.fillRect(-330,-248,660,496);
    A.at(g,0,-19,0,()=>g.drawImage(surfaces.mount.canvas,-320,-230,640,460));
    g.fillStyle='#55412e';g.font='bold 24px Georgia, KaiTi, serif';g.textAlign='center';
    const title=t('f'+item.species)+' · '+t('rock'+item.rock);
    g.fillText(title,0,207,590);
    const link=document.createElement('a');link.download=title+'.png';link.href=g.canvas.toDataURL('image/png');link.click();
  };
  const hammerPoint=p=>({x:Math.min(235,Math.max(-235,p.x)),y:Math.min(122,Math.max(-122,p.y))});
  function position(e) {
    const b=board.getBoundingClientRect();
    return {
      x:Math.max(-320,Math.min(320,(e.clientX-b.left)*640/b.width-320)),
      y:Math.max(-230,Math.min(230,(e.clientY-b.top)*460/b.height-230))
    };
  }
  board.addEventListener('pointerdown',e=>{
    if(pointer!==null||e.button!==0||!e.isPrimary)return;
    const p=position(e);
    if(Math.abs(p.x)>290||Math.abs(p.y)>195)return;
    pointer=e.pointerId;board.setPointerCapture(pointer);prev=null;
    if(display||game.phase===3){cursor=p;drawSoon();}
    else if(game.phase===0)hit(hammerPoint(p));
    else if(game.phase===1)sweep(p);
    else mount();
  });
  board.addEventListener('pointermove',e=>{
    if(pointer!==null&&e.pointerId!==pointer)return;
    const p=position(e);
    if(pointer===null){
      if(e.pointerType==='mouse'&&(game.phase!==2||display)){cursor=p;drawSoon();}
    } else if(display||game.phase===3){cursor=p;drawSoon();}
    else if(game.phase===1)sweep(p);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,e=>{
    if(e.pointerId===pointer){if(!display&&game.phase===1)keepDig();release();drawSoon();}
  });
  board.addEventListener('pointerleave',()=>{if(pointer===null){cursor=null;drawSoon();}});
  board.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(!['Enter',' '].includes(e.key))return;
    e.preventDefault();
    // Holding the key may clear soil. Framing needs a separate confirmation.
    if(e.repeat&&(display||game.phase>=2))return;
    if(display||game.phase===3){cursor=cursor?null:{x:0,y:0};drawSoon();}
    else if(game.phase===0)hit([{x:-150,y:80},{x:0,y:-108},{x:150,y:80}][game.hits]);
    else if(game.phase===1) {
      prev=null;
      const point=game.dirty.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))[0];
      sweep(point);keepDig();
    } else mount();
  });
  window.addEventListener('boopland:languagechange',()=>{
    if(display){const ids=group(display.species);inspect(ids,ids.indexOf(display.id));}
    else refresh();
  });
  document.addEventListener('visibilitychange',()=>{if(pointer!==null)keepDig();release();if(!document.hidden)drawSoon();});
  window.addEventListener('pagehide',()=>{if(pointer!==null)keepDig();release();});
  window.addEventListener('pageshow',()=>{read();$('#count').textContent=found()+'/'+A.total;resize();});
  if(!resumeDig())reset(window.BooplandFeed?.pick(total) ?? pick(0,-1));
  new ResizeObserver(resize).observe(field);
  resize();
})();
