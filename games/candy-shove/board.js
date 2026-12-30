// The same coordinate system draws the tray and positions its real row buttons.
window.CandyBoard = function (actions) {
  'use strict';
  const A=CandyArt, $=id=>document.getElementById(id);
  const canvas=$('board'), c=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const t=(k,v)=>BooplandI18n.t('shove.'+k,v);
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>.5-.5*Math.cos(Math.PI*clamp(x));
  let state,w,h,u,ox,oy,width,height,bg,rows=[],scene,raf;
  let pointer=null,hover=-1,suggest=-1,key=-1;
  let startX=0, rightInlet=false, reverse=false, hintReverse=false;
  const backward=()=>key<0&&(hover>=0?reverse:suggest>=0&&hintReverse);
  function setup(ctx) {
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
  }
  function mini(canvas,id) {
    const ctx=canvas.getContext('2d');
    setup(ctx);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    A.sweet(ctx,id,60,60,116,-.09);
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',t(id));
  }
  function labelRows() {
    rows.forEach((button,r)=>{
      const line=state.board.slice(r*w,r*w+w);
      const last=line[w-1];
      button.setAttribute('aria-label',t('row',{n:r+1})+' · '+t('hand')+' '+t(state.hand)+' · '+
        [...line].map(id=>t(id==='.'?'empty':id)).join(', ')+' · '+t('next')+' '+
        (state.seed?'→ ':'')+t(last==='.'?state.bag[0]:last)+
        (state.seed?' · ← '+t(line[0]==='.'?state.bag[0]:line[0]):''));
    });
  }
  function rack() {
    mini($('held'),state.hand);
    $('reserve').hidden=!state.board.includes('.');
    const bag=$('bag');
    if(!$('reserve').hidden) {
      const ids=[...state.bag.slice(0,state.seed?2:Math.max(1,state.left-1))];
      const ctx=bag.getContext('2d');
      bag.width=96*ids.length;
      setup(ctx);
      ids.forEach((id,i)=>A.sweet(ctx,id,48+i*96,48,98,i%2?.08:-.05));
      bag.setAttribute('role','img');
      bag.setAttribute('aria-label',ids.map(id=>t(id)).join(', '));
    }
    labelRows();
    preview();
  }
  function active() {return key>=0?key:hover>=0?hover:suggest;}
  function preview() {
    const r=active();
    $('preview').hidden=r<0||!!scene;
    if(!$('preview').hidden) {
      const id=state.board[backward()?r*w:(r+1)*w-1];
      mini($('coming'),id==='.'?state.bag[0]:id);
    }
  }
  function resize() {
    if(!state)return;
    const area=$('field').getBoundingClientRect();
    const rackHeight=$('rack').getBoundingClientRect().height;
    u=Math.max(1,Math.min(area.width/(w+1.92),(area.height-rackHeight)/(h+.54),124));
    width=(w+1.92)*u; height=(h+.54)*u;
    ox=1.095*u;oy=.245*u;
    $('stage').style.width=width+'px';
    canvas.style.height=height+'px';
    const pixel=Math.min(3,Math.max(1.5,window.devicePixelRatio||1));
    canvas.width=Math.ceil(width*pixel); canvas.height=Math.ceil(height*pixel);
    rows.forEach((button,r)=>{
      button.style.top=(r*u+oy)+'px';
      button.style.height=u+'px';
    });
    bg=A.sheet(canvas.width,canvas.height);
    const ctx=bg.getContext('2d');
    ctx.scale(canvas.width/width,canvas.height/height);
    ctx.translate(ox,oy);
    A.tray(ctx,w,h,u);
    draw();
  }

  const X=i=>(i%w+.5)*u, Y=i=>(Math.floor(i/w)+.5)*u;
  const tilt=i=>Math.sin(64*i+2.5)*.078;
  function empty(x,y) {
    c.save();c.setLineDash([u*.04,u*.046]);
    c.beginPath();c.arc(x,y,.28*u,0,Math.PI*2);c.strokeStyle='#b89f7b8a';c.lineWidth=.014*u;c.stroke();
    c.restore();
  }
  function markRow(r,accent=false) {
    const y=r*u;
    A.pill(c,-u*.04,y+.02*u,(w+.08)*u,.96*u,.145*u,
      accent?'#fcd6744f':'#becf834d',accent?'#cf8236':'#8d9d60',.024*u);
    if(accent) {
      c.save();c.setLineDash([.058*u,.047*u]);
      A.pill(c,hintReverse?w*u:-u*.99,y+.035*u,.78*u,.93*u,.17*u,null,'#c88036',.022*u);
      c.restore();
    }
  }
  function draw() {
    if (!bg) return;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    c.drawImage(bg,0,0);
    c.scale(canvas.width/width,canvas.height/height);
    c.translate(ox,oy);setup(c);
    const chosen=scene?scene.row:active(), left=scene?scene.move.reverse:backward();
    if(!scene&&suggest>=0)markRow(suggest,true);
    if(chosen>=0&&chosen!==suggest&&(!scene||scene.kind==='slide'))markRow(chosen);
    for(let r=0;r<h;r++) {
      const y=(r+.5)*u, selected=r===chosen;
      c.save();
      if(selected&&left){c.translate((w-.24)*u,0);c.scale(-1,1);}
      if(!selected)A.arrow(c,-u*.645,y,.765*u,true);
      else if(!scene) {
        A.sweet(c,state.hand,-.645*u,y,.858*u,-.11,'wink');
        A.arrow(c,-.163*u,y,.375*u,true);
      }
      const last=state.board[left?r*w:(r+1)*w-1];
      if(selected&&!scene) {
        const x=(w+.487)*u;
        A.sweet(c,last==='.'?state.bag[0]:last,x,y,.61*u,.11);
        A.arrow(c,(w+.153)*u,y,.29*u,false);
      } else if(!selected && state.seed) {
        c.translate(w*u,0);c.scale(-1,1);
        A.arrow(c,-u*.413,y,.7*u,true);
      } else if(!selected || scene.kind!=='slide') {
        const x=(w+.411)*u;
        A.path(c,'M'+(x-u*.07)+' '+(y-u*.104)+'l'+(u*.14)+' '+(u*.104)+' l'+(-u*.14)+' '+(u*.119),null,'#ae956e',.036*u);
      }
      c.restore();
    }
    if(!scene) {
      for(let i=0;i<w*h;i++) {
        if(state.board[i]==='.')empty(X(i),Y(i));
        else A.sweet(c,state.board[i],X(i),Y(i),.945*u,tilt(i));
      }
      if(chosen>=0) {
        const x=(left ? .5 : w-.5)*u,y=(chosen+.5)*u;
        c.save(); c.setLineDash([u*.065,u*.043]);
        A.pill(c,x-u*.46,y-u*.46,u*.92,u*.92,u*.19,null,'#a37745',.024*u);
        c.restore();
      }
    } else drawMotion(scene);
  }

  function drawMotion({kind,frame,row,before,move,after,p}) {
    if(kind==='slide') {
      const f=smooth(p*1.18)+.039*Math.sin(Math.PI*clamp((p-.68)/.32));
      for(let i=0;i<w*h;i++) {
        if(Math.floor(i/w)===row)continue;
        if(before.board[i]==='.')empty(X(i),Y(i));
        A.sweet(c,before.board[i],X(i),Y(i),.945*u,tilt(i));
      }
      for(let j=-1;j<w;j++) {
        const i=row*w+(move.reverse?w-1-j:j);
        const out=j===w-1;
        const pos=j+.5+f-(j===-1?.14*(1-f):0);
        const x=(move.reverse?w-pos:pos)*u;
        const y=(row+.5-(out?.12*Math.sin(f*Math.PI):0))*u;
        const id=j===-1?before.hand:before.board[i];
        const size=(out?.94-.44*f:.945)*u;
        A.sweet(c,id,x,y,size,tilt(i)+Math.sin(f*Math.PI)*.13+(out?f*.22:0));
        if(out&&id==='.') A.sweet(c,after.hand,x,y,size*f,.1);
      }
    } else if(kind==='pop') {
      const swell=Math.sin(Math.PI*clamp(p*1.55)), shrink=smooth((p-.47)/.46);
      const {hit,board}=frame;
      for(let i=0;i<board.length;i++) {
        const x=X(i),y=Y(i);
        if(!hit.has(i)) {
          A.sweet(c,board[i],x,y,.945*u,tilt(i));
          continue;
        }
        c.save();
        c.globalAlpha=1-shrink;
        A.pill(c,x-.49*u,y-.49*u,.98*u,.98*u,.3*u,'#ffda7877','#d79145',.017*u);
        A.sweet(c,board[i],x,y-u*.04*swell,u*(.95+.13*swell)*(1-shrink),tilt(i)+.08*swell,'pop');
        c.restore();
        const puff=clamp((p-.26)/.74);
        for(let k=0;k<7;k++) {
          const a=k*2.4+i*3,r=u*(.18+.48*puff);
          const sx=x+r*Math.cos(a),sy=y+r*Math.sin(a)+puff*puff*u*.08;
          const size=Math.sin(Math.PI*puff)*u;
          if(k%3===0) A.sparkle(c,sx,sy,.19*size,k===0?'#fffcda':'#e89237');
          else A.dot(c,sx,sy,.049*size,.035*size,['#f89a72','#eec255','#9fbe86'][k%3],a);
        }
      }
    } else if(kind==='drop') {
      for(const {from,to} of frame.drops) {
        const fall=clamp(p*1.28)**2;
        const bump=from===to?0:Math.sin(Math.PI*clamp((p-.78)/.22));
        const y=Y(from)+(Y(to)-Y(from))*fall-.056*u*bump;
        A.sweet(c,frame.board[from],X(to),y,.945*u,tilt(from)*(1-fall)+tilt(to)*fall);
      }
    } else {
      for(let i=0;i<w*h;i++) {
        const incoming=move.board[i]==='.';
        const f=incoming?smooth((p-i%w*.046)*1.23):1;
        A.sweet(c,after.board[i],X(i),Y(i)-u*.31*(1-f),u*.945*f,tilt(i));
      }
    }
  }
  function animate(row,after,move,done) {
    resetAim();
    let before=state;
    let received=false;
    function receive(){
      received=true;
      mini($('held'),after.hand);
      if(!reduced.matches)$('held').animate?.([
        {transform:'translateX(12px) scale(.7) rotate(11deg)',opacity:.55},
        {transform:'translateX(-3px) scale(1.15) rotate(-6deg)',opacity:1},
        {transform:'translateX(0) scale(1)'}
      ],{duration:285,easing:'ease-out'});
    }
    const queue=[{kind:'slide',ms:270}];
    move.frames.forEach((frame,i)=>{
      queue.push({kind:'pop',frame,i,ms:425});
      if(frame.drops.some(d=>d.from!==d.to))queue.push({kind:'drop',frame,ms:255});
    });
    if(move.board!==after.board)queue.push({kind:'refill',ms:260});
    function tick(time) {
      if(!scene||scene.p>=1) {
        const step=queue.shift();
        if(!step) {scene=null; done();return;}
        scene={...step, row,before,move,after,start:time,p:0};
        if(step.kind==='pop')actions.wave(step.i,step.frame.hit.size);
        if(step.kind==='refill')actions.refill();
        preview();
      }
      scene.p=clamp((time-scene.start)/(reduced.matches?26:scene.ms));
      if(reduced.matches)scene.p=1;
      if(!received&&scene.p>.88)receive();
      draw();
      raf=requestAnimationFrame(tick);
    }
    tick(performance.now());
  }
  function resetAim() {
    if(pointer!==null&&$('rows').hasPointerCapture(pointer))$('rows').releasePointerCapture(pointer);
    hover=key=suggest=-1;pointer=null;reverse=hintReverse=false;
  }
  function show(s) {
    cancelAnimationFrame(raf);
    resetAim();
    scene=null; state=s;
    if(s.board.length/s.w!==h||w!==s.w) {
      w=s.w;h=s.board.length/w;
      rows=Array.from({length:h},(_,r)=>{
        const button=document.createElement('button');
        button.addEventListener('focus',()=>{if(!scene&&pointer===null){key=r;preview();draw();}});
        button.addEventListener('blur',()=>{key=-1;preview();draw();});
        button.addEventListener('click',e=>{if(e.detail===0)actions.push(r);});
        return button;
      });
      $('rows').replaceChildren(...rows);
      resize();
    }
    // The row buttons stay mounted throughout a push. Keep the next
    // preview, arrow navigation and confirmation on the focused row.
    key=rows.indexOf(document.activeElement);
    rack();draw();
  }
  function hit(e) {
    const box=canvas.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return -1;
    return Math.max(0,Math.min(h-1,Math.floor((e.clientY-box.top-oy)/u)));
  }
  function fromRight(e) {
    if(!state.seed)return false;
    const box=canvas.getBoundingClientRect();
    if(pointer===null)return e.clientX-box.left>=ox+w*u;
    return rightInlet||e.clientX<startX-Math.max(16,.45*u);
  }
  function aim(r,left=false) {
    if(hover!==r||key!==-1||left!==reverse) {
      reverse=left;
      key=-1; hover=r;preview();draw();
    }
  }
  const target=$('rows');
  target.addEventListener('pointerdown',e=>{
    if(e.button!==0||scene||pointer!==null||!actions.canPlay())return;
    e.preventDefault();
    if(target.contains(document.activeElement))document.activeElement.blur();
    startX=e.clientX;rightInlet=fromRight(e);
    pointer=e.pointerId;target.setPointerCapture(pointer);aim(hit(e),rightInlet);
  });
  target.addEventListener('pointermove',e=>{
    if(!scene&&(pointer===e.pointerId||pointer===null&&e.pointerType==='mouse'))aim(hit(e),fromRight(e));
  });
  target.addEventListener('pointerleave',()=>{if(pointer===null&&!scene)aim(-1);});
  target.addEventListener('pointerup',e=>{
    if(pointer!==e.pointerId)return;
    const row=hit(e),left=fromRight(e);
    pointer=null;aim(-1);if(row>=0)actions.push(row,left);
  });
  for(const type of ['pointercancel','lostpointercapture'])target.addEventListener(type,e=>{
    if(pointer===e.pointerId){pointer=null;aim(-1);}
  });
  new ResizeObserver(resize).observe($('field'));
  window.addEventListener('resize',resize);
  return {show,animate,refresh(){rack();resize();},
    suggest(row){key=hover=-1;suggest=row%5;hintReverse=row>=5;preview();draw();},
    cycle(d){rows[key<0?(d>0?0:h-1):(key+d+h)%h].focus();},
    submit(left=backward()){actions.push(active()>=0?active():0,left);}};
};
