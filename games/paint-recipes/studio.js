(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const t=(key,values)=>BooplandI18n.t('paint-recipes.'+key,values);
  const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const pen=icon('pen'), download=icon('export');
  const names=['red','yellow','blue','white','black'];
  const pic=$('#picture'), ctx=pic.getContext('2d'), modal=$('#modal');
  const relaxed=matchMedia('(prefers-reduced-motion: reduce)');
  const animate=(el,frames,ms)=>{if(!relaxed.matches) el.animate(frames,{duration:ms,easing:'ease-out'});};
  const recipes=Paint.recipes, size=recipes.length, key='boopland.paint-recipes.v1';
  const template=()=>({now:0,guided:Array(4).fill(false),earned:Array(4).fill(false),done:['','','',''],mix:['','','',''],best:['','','','']});
  const fresh=()=>({book:0,free:false,sheet:0,dye:'',pages:recipes.map(template),art:Array.from({length:size+1},()=>[]),brush:false,width:1,recent:[]});
  const valid=x=>typeof x==='string'&&/^[0-4]{0,12}$/.test(x);
  if(!window.BooplandProgress||!window.BooplandBook)return;
  function collect(page,other,id){
    if(!page||!Array.isArray(other?.best))return;
    page.best.forEach((seq,i)=>{
      const newer=other.best[i],goal=recipes[id][i];
      if(!newer||!valid(newer))return;
      const score=Paint.match(newer,goal);
      if(score>Paint.match(seq,goal))page.best[i]=newer;
      if(score===100&&(other.earned==null||other.earned[i]===true))page.earned[i]=true;
    });
  }
  const album=window.BooplandBook({
    settings:{brush:[true,false],width:[0,1,2]},
    merge(next,other,before,{pages}){
      const latest=validated(other);
      if(!latest)return;
      pages(next.pages,latest.pages,before.pages);
      pages(next.art,latest.art,before.art);
      next.pages.forEach((p,i)=>collect(p,latest.pages[i],i));
    }
  });
  function validated(data){
    try {
      if(!data || !recipes[data.book] || !Array.isArray(data.art[data.sheet]) || data.art.length!==size+1 || !valid(data.dye)) return null;
      if(data.pages.length!==size||!data.pages.every(p=>Number.isInteger(p.now)&&p.now>=0&&p.now<4&&[p.mix,p.best,p.done].every(a=>a.length===4&&a.every(valid))))return null;
      if(!data.art.every(a=>Array.isArray(a)&&a.every(v=>valid(v.col)&&(Array.isArray(v.points)||Number.isInteger(v.id)))))return null;
      if(!Array.isArray(data.recent)||!data.recent.every(valid))data.recent=[];
      if(![0,1,2].includes(data.width))data.width=1;
      // Older albums did not track hints. Keep all stars already awarded.
      data.pages.forEach((p,k)=>{
        p.guided=p.mix.map((_,i)=>p.guided?.[i]===true);
        p.earned=p.best.map((seq,i)=>Paint.match(seq,recipes[k][i])===100&&
          (p.earned==null||p.earned[i]===true));
      });
      return data;
    } catch {return null;}
  }
  function restore(){try{return validated(JSON.parse(album.getItem(key)))}catch{return null}}
  const state=restore()||fresh();
  if (window.BooplandFeed) state.book = window.BooplandFeed.pick(size);
  const page=()=>state.pages[state.book];
  const index=()=>state.free?state.sheet:state.book;
  const actions=()=>state.art[state.sheet];
  const goal=()=>recipes[state.book][page().now];
  const mix=()=>state.free?state.dye:page().mix[page().now];
  const score=()=>Paint.match(mix(),goal());
  const finished=()=>!state.free&&page().done.every(Boolean);
  const stars=p=>p.earned.filter(Boolean).length;
  const brushMode=()=>state.free && (state.brush||state.sheet===size);
  const widths=[3,9,22];
  let guiding=false, hits=[], drawing=null, toastKey, toastTimer, panel='', failed=false;
  function toast(key){
    toastKey=key;
    $('#toast').textContent=t(key);
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('#toast').textContent='',1700);
  }
  function readGallery(){
    if(failed)return;
    const latest=restore();
    if(!latest)return;
    state.pages.forEach((p,i)=>{
      if(!state.free&&state.book===i)collect(p,latest.pages[i],i);
      else state.pages[i]=latest.pages[i];
    });
    latest.art.forEach((strokes,i)=>{if(!state.free||state.sheet!==i)state.art[i]=strokes;});
  }
  function store(setting){
    try {album.setItem(key,JSON.stringify(state),setting);failed=false;}
    catch {if(!failed)toast('error');failed=true;}
  }
  function surface(w,h) {
    const el=document.createElement('canvas');el.width=w;el.height=h;return el;
  }
  const grain=surface(192,192);
  const g=grain.getContext('2d'), bits=g.createImageData(192,192);
  for(let i=0;i<bits.data.length;i+=4){
    const v=Math.random()*255;
    bits.data.set([v,v,v,255],i);
  }
  g.putImageData(bits,0,0);
  document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')');
  function button(label,fn,content=label,className=''){
    const b=document.createElement('button');
    b.innerHTML=content; b.title=label; b.setAttribute('aria-label',label);
    b.className=className; b.onclick=fn;
    return b;
  }
  function label(b,text){b.setAttribute('aria-label',text);b.title=text;}
  function colorList(list) {
    const pal=['','','',''];
    for(const v of list) if(v.id!=null)pal[v.id]=Paint.color(v.col);
    return pal;
  }
  function stroke(c,v,start=0){
    const pts=v.points;
    c.lineWidth=widths[v.width]; c.lineCap=c.lineJoin='round';
    c.strokeStyle=Paint.color(v.col);
    c.beginPath();c.moveTo(pts[start],pts[start+1]);c.lineTo(pts[start]+.01,pts[start+1]);
    for(let i=start+2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.stroke();
  }
  function compose(canvas,id,palette,active=-1,strokes=[],areas=null){
    const c=canvas.getContext('2d');
    c.save();c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
    c.scale(canvas.width/500,canvas.height/380);
    Studio.render(c,id,palette,active,areas);
    for(const v of strokes)if(v.points)stroke(c,v);
    c.restore();
  }
  function picture(){
    hits=[];
    const pal=state.free?colorList(actions()):page().done.map(Paint.color);
    const active=state.free||finished()?-1:page().now;
    if(active>=0)pal[active]=Paint.color(mix());
    compose(pic,index(),pal,active,state.free?actions():[],hits);
    pic.classList.toggle('draw',brushMode());
    label(pic,state.free?t(brushMode()?'draw':'paint'):t('apply'));
  }
  function strip(){
    const row=$('#strip');
    row.replaceChildren();
    if(!state.free)row.append((state.book+1)+' / '+size);
    if(index()!==size) {
      const pal=state.free?colorList(actions()):recipes[state.book].map(Paint.color);
      pal.forEach((col,i)=>{
        const done=!state.free && page().done[i];
        const active=!state.free&&!finished()&&page().now===i;
        const text=t(state.free?'paint':'target')+' '+(i+1)+(done?' · '+Paint.match(done,recipes[state.book][i])+'%':'');
        const chip=button(text,()=>state.free?fill(i):select(i),'','chip'+(done?' done':'')+(active?' on':''));
        chip.style.setProperty('--paint',col||'#dbceb8');
        if(state.free){
          chip.classList.add('on');chip.dataset.free='';
          if(!col)chip.innerHTML='<span style="position:absolute">'+(i+1)+'</span>';
        }
        if(done)chip.dataset.mark=!page().guided[i]&&Paint.match(done,recipes[state.book][i])===100?'★':'✓';
        row.append(chip);
      });
    }
    if(state.free) {
      const undo=button(t('erase'),()=>{actions().pop();refresh();},icon('undo'));
      undo.disabled=!actions().length;
      row.append(undo,button(t('reset'),()=>openPanel('reset'),icon('clear')));
    }
  }
  function select(i){
    if(page().done[i]){
      page().mix[i]=page().done[i];
      page().done[i]='';
    }
    page().now=i; refresh();
  }
  function remember(seq){
    state.recent=[seq,...(state.recent||[]).filter(m=>Paint.color(m)!==Paint.color(seq))].slice(0,5);
  }
  function recalls(){
    const row=$('#recents');
    row.replaceChildren();
    if(!state.free)return;
    const list=state.recent||[];
    for(const seq of list){
      const title=Paint.count(seq).map((v,i)=>v?t(names[i])+' × '+v:'').filter(Boolean).join(' + ');
      const b=button(title,()=>change(seq),'','memory');
      b.style.setProperty('--col',Paint.color(seq));
      row.append(b);
    }
  }
  function fill(id){
    if(!mix())return toast('color');
    sweep(id,mix());remember(mix());actions().push({id,col:mix()});refresh();
    pulse(pic);
  }
  function pulse(el) {
    animate(el,[{transform:'scale(.97) rotate(-1deg)'},{transform:'scale(1.035) rotate(.6deg)'},{transform:'scale(1)'}],300);
  }
  function dab(canvas,col,wet){
    const c=canvas.getContext('2d');
    c.clearRect(0,0,canvas.width,canvas.height);
    c.save();c.scale(2.5,2.5);Studio.swatch(c,col,wet);
    if(wet&&col){c.translate(101,69);c.scale(.4,.4);Studio.brush(c,col);}
    c.restore();
  }
  const tubes=names.map((name,id)=>{
    const b=button('',()=>change(mix()+id,b),'<small></small><em></em>','tube');
    const cv=surface(235,315),c=cv.getContext('2d');
    c.scale(2.5,2.5);Studio.tube(c,id);b.prepend(cv);
    $('#tubes').append(b);
    return b;
  });
  let swap=null;
  function resetSwap(){
    swap=null;
    for(const b of tubes)b.classList.remove('taking','receiving');
  }
  tubes.forEach((b,id)=>{
    b.dataset.dragInput='click';
    let skip=false;
    b.addEventListener('click',e=>{
      if(skip&&e.detail){e.preventDefault();e.stopImmediatePropagation();}
      skip=false;
    },true);
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      skip=false;
      const before=mix();
      if(!before.includes(String(id)))return;
      b.setPointerCapture(e.pointerId);
      swap={id:e.pointerId,x:e.clientX,y:e.clientY,before};
    };
    b.onpointermove=e=>{
      if(!swap||swap.id!==e.pointerId)return;
      const dx=e.clientX-swap.x,dy=e.clientY-swap.y;
      if(!skip&&Math.hypot(dx,dy)<10)return;
      skip=true;
      const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tube');
      const target=tubes.indexOf(over);
      const remove=(target<0||target===id)&&dy>22&&Math.abs(dx)<b.clientWidth*.7&&dy<b.clientHeight+40;
      const to=remove?-1:target<0?id:target;
      if(to===swap.to)return;
      swap.to=to;
      tubes.forEach((el,i)=>el.classList.toggle('receiving',i===to&&to!==id));
      b.classList.toggle('taking',to!==id);
      const seq=Paint.exchange(swap.before,id,to);
      dab($('#mix canvas'),Paint.color(seq),true);
      $('#tip').textContent=to===id?t('exchange'):'− '+t(names[id])+(remove?'':'  →  '+t(names[to]));
    };
    b.onpointerup=e=>{
      if(!swap||swap.id!==e.pointerId)return;
      b.onpointermove(e);
      const {before,to}=swap;
      resetSwap();
      if(skip&&to!=null&&id!==to&&before===mix())change(Paint.exchange(before,id,to));
      else if(skip)desk();
    };
    b.onpointercancel=b.onlostpointercapture=e=>{
      if(swap?.id===e.pointerId){resetSwap();desk();}
    };
  });
  function change(seq,b){
    if(seq.length>12) {toast('full');pulse($('#undo'));return;}
    if(state.free)state.dye=seq;
    else {
      const p=page();
      p.mix[p.now]=seq;
      if(!seq)p.guided[p.now]=false;
    }
    if(!state.free)picture();
    desk();store();
    pulse($('#mix canvas'));
    if(!b)return;
    animate(b.querySelector('canvas'),[{transform:'scaleY(.87) scaleX(1.06)'},{transform:'none'}],210);
    if(relaxed.matches)return;
    const a=b.getBoundingClientRect(),z=$('#mix canvas').getBoundingClientRect();
    const drop=document.createElement('i');
    Object.assign(drop.style,{position:'fixed',width:'15px',height:'19px',background:Paint.color(seq.slice(-1)),border:'1px solid #59432766',borderRadius:'80% 18% 70% 60%',pointerEvents:'none',left:(a.left+a.width/2-8)+'px',top:a.top+'px'});
    document.body.append(drop);
    const dx=z.left+z.width/2-a.left-a.width/2,dy=z.top+z.height*.62-a.top;
    drop.animate([{transform:'rotate(-40deg) scale(.5)'},{transform:'translate('+dx*.5+'px,'+(dy-32)+'px) rotate(-15deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(1.3,.5)',opacity:.1}],270).onfinish=()=>drop.remove();
  }
  function tools(){
    const meter=$('#meter');
    meter.replaceChildren();
    if(index()!==size) {
      for(const [on,id,name] of [[false,'fill','paint'],[true,'pen','draw']]){
        const b=button(t(name),()=>{state.brush=on;refresh('brush');},icon(id),state.brush===on?'selected':'');
        b.setAttribute('aria-pressed',state.brush===on);
        meter.append(b);
      }
    }
    if(brushMode())meter.append(button(t('size'),()=>{state.width=(state.width+1)%3;refresh('width');},'<i style="border-radius:50%;background:#55493d;width:'+widths[state.width]+'px;height:'+widths[state.width]+'px"></i>'));
  }
  function desk(){
    const seq=mix(), n=Paint.count(seq), s=score(),ready=s>=94;
    const guide=state.free||!guiding?'':Paint.guide(seq,goal());
    if(guide&&!finished())page().guided[page().now]=true;
    const practice=page().guided[page().now];
    $('#compare').classList.toggle('free',state.free);
    dab($('#mix canvas'),Paint.color(seq),true);
    if(!state.free) {
      dab($('#sample canvas'),Paint.color(goal()),false);
      const meter=$('#meter');
      meter.innerHTML=s+'%<i style="--pct:'+s+'%"></i><small>'+t('drops',{n:goal().length})+'</small>';
      meter.classList.toggle('ready',ready);
    }
    tubes.forEach((b,i)=>{
      const txt=t(names[i]);
      b.querySelector('small').textContent=txt;
      b.querySelector('em').textContent=n[i]||'';
      b.classList.toggle('suggest',guide===String(i));
      label(b,txt+' × '+n[i]);
      if(n[i])b.title+=' · '+t('exchange');
    });
    $('#undo').disabled=!seq;
    $('#clear').disabled=!seq&&(state.free||guiding||!practice);
    $('#undo').classList.toggle('suggest',guide==='-');
    $('#hint').hidden=state.free;
    $('#advice').classList.toggle('creative',state.free);
    $('#hint').setAttribute('aria-pressed',guiding);
    $('#tip').textContent=state.free?(!seq?t('color'):t(brushMode()?'draw':'paint')+' · '+t('drops',{n:seq.length})):
      s===100?(practice?'✓ '+t('practice'):'★ '+t('exact')):guide==='-'?t('less'):guide?t('add',{c:t(names[guide])}):
      practice&&!guiding?t('rinse'):ready?'✓ '+t('ready'):seq.length===12?t('full'):state.book===0&&page().now===0?t('first'):t('start');
    $('#apply').disabled=!state.free&&!ready;
    $('#apply span').textContent=t(state.free?'save':'apply');
    $('#apply use').setAttribute('href',state.free?'#i-export':'#i-pen');
    $('#mode').innerHTML=(state.free?icon('book'):pen)+t(state.free?'task':'free');
  }
  function celebrate(){
    if(relaxed.matches)return;
    const r=pic.getBoundingClientRect();
    for(let i=0;i<16;i++) {
      const el=document.createElement('span'),a=i*Math.PI/8,d=r.width*(.22+Math.random()*.25);
      el.textContent=i%3?'●':'✦';
      Object.assign(el.style,{position:'fixed',left:r.left+r.width/2+'px',top:r.top+r.height/2+'px',fontSize:i%3?'12px':'25px',color:[Paint.color('0'),Paint.color('1'),Paint.color('2'),'#d19731'][i%4],pointerEvents:'none'});
      document.body.append(el);
      el.animate([{transform:'scale(0)'},{transform:'translate('+d*Math.cos(a)+'px,'+d*.75*Math.sin(a)+'px)',opacity:1,offset:.72},{transform:'translate('+d*1.07*Math.cos(a)+'px,'+(d*.85*Math.sin(a)+15)+'px) scale(.7)',opacity:0}],650).onfinish=()=>el.remove();
    }
  }
  // Sweep across an actual paint region, including rotated and repeated shapes.
  function sweep(id,seq){
    if(relaxed.matches)return;
    const regions=hits.filter(h=>h.id===id);
    let best=0, x=250, y=190;
    for(let row=32;row<359;row+=12){
      let run=0;
      for(let col=36;col<460;col+=10){
        if(!regions.some(h=>ctx.isPointInPath(h.p,col*2.5,row*2.5))){run=0;continue;}
        run+=10;
        if(run>best){best=run;x=col-run/2;y=row;}
      }
    }
    const cv=surface(400,400),c=cv.getContext('2d');
    c.translate(6,390);c.scale(2.16,2.16);Studio.brush(c,Paint.color(seq));
    const r=pic.getBoundingClientRect(),w=r.width*.24;
    Object.assign(cv.style,{position:'fixed',width:w+'px',height:w+'px',pointerEvents:'none',
      top:r.y+y*r.height/380-w*.97+'px',left:r.x+x*r.width/500+'px',transformOrigin:'bottom left'});
    document.body.append(cv);
    cv.animate([
      {opacity:0,transform:'translate(-42%,8%) rotate(-7deg)'},
      {opacity:1,transform:'translate(-29%,4%) rotate(0deg)',offset:.16},
      {opacity:1,transform:'translate(26%,-6%) rotate(10deg)',offset:.69},
      {opacity:0,transform:'translate(37%,-19%) rotate(5deg)'}
    ],{duration:430,easing:'ease-in-out'}).onfinish=()=>cv.remove();
  }
  function apply(){
    if(state.free||finished()||score()<94)return;
    const p=page(),i=p.now;
    if(score()===100&&!p.guided[i])p.earned[i]=true;
    if(score()>=Paint.match(p.best[i],goal()))p.best[i]=mix();
    sweep(i,mix());remember(mix());p.done[i]=mix();
    for(let j=1;j<4;j++){
      const k=(i+j)%4;
      if(!p.done[k]){p.now=k;break;}
    }
    refresh();celebrate();pulse(pic);
  }
  function result(){
    const p=page();
    const scores=p.done.map((seq,i)=>Paint.match(seq,recipes[state.book][i]));
    const count=scores.filter((s,i)=>s===100&&!p.guided[i]).length;
    $('#award').textContent='★'.repeat(count)+'☆'.repeat(4-count);
    $('#congrats').textContent=t(count<4&&p.guided.some(Boolean)?'practice':state.pages.every(a=>a.best.every(Boolean))?'all':'done');
    $('#ratings').replaceChildren(...scores.map((s,i)=>button(t('again')+' '+(i+1)+' · '+s+'%',()=>select(i),(s===100&&!p.guided[i]?'★ ':'✓ ')+'<i style="background:'+Paint.color(p.done[i])+'"></i>'+s+'%')));
    $('#next').textContent=t('next')+'  →';
    $('#save').innerHTML=download+t('save');
    $('#remix').innerHTML=pen+t('free');
  }
  function refresh(setting){
    drawing=null;resetSwap();
    $('#result').hidden=!finished();
    $('#desk').hidden=finished();
    picture();strip();
    if(finished())result();
    else { if(state.free)tools();recalls();desk(); }
    store(setting);
  }
  function toggleMode(){
    readGallery();
    if(!state.free)state.sheet=state.book;
    state.free=!state.free;refresh();
  }
  $('#mode').onclick=$('#remix').onclick=toggleMode;
  $('#undo').onclick=()=>change(mix().slice(0,-1));
  $('#clear').onclick=()=>change('');
  $('#hint').onclick=()=>{guiding=!guiding;desk();store();};
  $('#apply').onclick=()=>state.free?exportArt():apply();
  $('#save').onclick=exportArt;
  $('#again').onclick=()=>{
    state.pages[state.book]={...template(),best:page().best,earned:page().earned};refresh();
  };
  $('#next').onclick=()=>{
    readGallery();
    const start=state.book;
    for(let j=1;j<=size;j++){
      const k=(start+j)%size;
      if(!state.pages[k].done.every(Boolean)){state.book=k;refresh();return;}
    }
    state.book=(start+1)%size;refresh();
  };
  function exportArt(){
    const out=surface(1500,1140), c=out.getContext('2d');
    compose(out,index(),state.free?colorList(actions()):page().done.map(Paint.color),-1,state.free?actions():[]);
    c.globalCompositeOperation='destination-over';c.fillStyle='#fffdf4';c.fillRect(0,0,out.width,out.height);
    c.globalCompositeOperation='multiply';c.globalAlpha=.045;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,out.width,out.height);
    out.toBlob(blob=>{
      if(!blob)return toast('error');
      const a=document.createElement('a');
      a.download='paint-'+(index()+1)+'.png';a.href=URL.createObjectURL(blob);
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    });
  }
  function point(e){
    let rect=pic.getBoundingClientRect();
    return [Math.round((e.clientX-rect.left)*500/rect.width),Math.round((e.clientY-rect.top)*380/rect.height)];
  }
  pic.onpointerdown=e=>{
    if(!brushMode()||drawing||e.button!==0)return;
    if(!mix())return toast('color');
    pic.setPointerCapture(e.pointerId);
    drawing={points:point(e),width:state.width,col:mix(),pointer:e.pointerId};
    drawPart(0);
  };
  function drawPart(start){
    ctx.save();ctx.scale(2.5,2.5);stroke(ctx,drawing,start);ctx.restore();
  }
  pic.onpointermove=e=>{
    if(!drawing||e.pointerId!==drawing.pointer)return;
    const pts=drawing.points, [x,y]=point(e);
    if(Math.hypot(x-pts.at(-2),y-pts.at(-1))<1.4)return;
    pts.push(x,y);drawPart(pts.length-4);
  };
  pic.onpointerup=pic.onpointercancel=pic.onlostpointercapture=e=>{
    if(drawing&&e.pointerId===drawing.pointer){
      remember(drawing.col);actions().push(drawing);drawing=null;strip();recalls();store();
    }
  };
  $('#mix canvas').onclick=()=>{if(!mix())pulse($('#tubes'));};
  pic.onclick=e=>{
    if(brushMode())return;
    if(!state.free){
      if(finished())pulse(pic);
      else if(score()>=94)apply();
      else pulse($('#tip'));
      return;
    }
    const [x,y]=point(e);
    const hit=hits.findLast(h=>ctx.isPointInPath(h.p,x*2.5,y*2.5));
    if(hit)fill(hit.id);else pulse($('#strip'));
  };
  function gallery(artMode){
    readGallery();
    const el=$('#inside');
    el.innerHTML='<div class="row"></div><div id="gallery"></div>';
    for(const on of [false,true])el.querySelector('.row').append(button(t(on?'free':'task'),()=>gallery(on),t(on?'free':'task'),on===artMode?'selected':''));
    const total=state.pages.reduce((s,p)=>s+p.best.filter(Boolean).length,0);
    $('#heading').textContent=t('album')+' · '+total+'/36  ★ '+state.pages.reduce((s,p)=>s+stars(p),0);
    for(let id=0;id<size+Number(artMode);id++){
      const p=state.pages[id],best=p?.best.every(Boolean);
      const description=id===size?t('blank'):artMode?String(id+1):(id+1)+' · '+p.best.filter(Boolean).length+'/4 ★'+stars(p);
      const item=button(description,()=>{
        readGallery();
        state.free=artMode;
        if(artMode)state.sheet=id;
        else state.book=id;
        modal.close();refresh();
      });
      const cv=surface(300,228);
      compose(cv,id,artMode?colorList(state.art[id]):p.best.map(Paint.color),-1,artMode?state.art[id]:[]);
      item.prepend(cv);
      if(index()===id&&state.free===artMode)item.classList.add('selected');
      $('#gallery').append(item);
      if(!artMode&&best&&p.done.some((seq,i)=>seq!==p.best[i])){
        const group=document.createElement('div');
        item.replaceWith(group);
        item.style.width='100%';
        group.append(item,button(t('review'),()=>openPanel('review',id),t('review')+' ✓'));
      }
    }
  }
  let viewing=0;
  function openPanel(name,id=viewing){
    panel=name;
    const el=$('#inside');
    $('#heading').textContent=t(name);
    el.replaceChildren();
    if(name==='album')gallery(state.free);
    if(name==='help')for(const msg of ['info','exchange','tips','create']){
      const p=document.createElement('p');p.textContent=t(msg);
      if(msg==='create'&&window.BooplandFeed)p.textContent+=' '+window.BooplandFeed.saveNote;
      el.append(p);
    }
    if(name==='review'){
      viewing=id;
      const cv=surface(1000,760);cv.style.width='100%';
      compose(cv,id,state.pages[id].best.map(Paint.color));el.append(cv);
    }
    if(name==='reset')el.append(button(t('close'),()=>modal.close()),button(t('reset'),()=>{state.art[state.sheet]=[];modal.close();refresh();}));
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  $('#album').onclick=()=>openPanel('album');
  $('#help').onclick=()=>openPanel('help');
  $('#close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close();};
  window.addEventListener('boopland:languagechange',()=>{
    if($('#toast').textContent)$('#toast').textContent=t(toastKey);
    refresh();if(modal.open)openPanel(panel);
  });
  window.addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(finished())return;
    if(e.shiftKey&&/^Digit[1-5]$/.test(e.code)){
      e.preventDefault();
      change(Paint.exchange(mix(),Number(e.code.slice(-1))-1));return;
    }
    if(/^[1-5]$/.test(e.key))tubes[e.key-1].click();
    if(e.key==='Backspace'){e.preventDefault();$('#undo').click();}
    if(!state.free&&(e.key==='?'||e.key.toLowerCase()==='h'))$('#hint').click();
    if(e.key==='Enter'&&document.activeElement===document.body&&!state.free)apply();
  });
  refresh();
})();
