(() => {
  'use strict';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const pads = ['mud', 'gate', 'spring', 'tunnel'];
  const unit = { mud: '+1', gate: '−1', spring: '+2', tunnel: '↓' };
  const tones = {
    tunnel: ['#d8e6fa','#415c96'], mud: ['#ffe0af','#8a522b'], gate: ['#ffd9c8','#a34a38'], spring: ['#ceeadc','#2d6957']
  };
  function pad(c, kind, x, y, w) {
    c.save(); c.translate(x, y); c.scale(w/100, w/100);
    const { shape, line, oval, dot } = Sketch.brushes(c, '#7f593d');
    if (kind === 'tunnel') {
      shape('M-41 0 Q-38 -35 0 -36 Q39 -35 41 0Z','#94b7d9','#4b5d83',2);
      shape('M-28 0 Q-25 -23 0 -25 Q26 -23 28 0Z','#49597e','#4b5d83',2);
      line('M0 -19 L0 -4 M-8 -11 L0 -3 L8 -11','#fff5d6',3.5);
    } else if (kind === 'mud') {
      shape('M-43 2 Q-49 -6 -34 -7 Q-28 -16 -12 -10 Q-6 -19 18 -10 Q31 -12 34 -6 Q48 -5 45 2 Q43 7 -2 5 Q-31 9 -43 2Z','#b67848');
      line('M-37 -2 Q-31 -7 -26 -4 M-16 0 Q-6 -4 4 -3 M19 -6 l8 2','#f8cd8d',2.5);
      oval(-23,-14,6,4,'#cf8d50'); dot(-25,-15,2,1,'#fff0af');
      oval(19,-21,3,4,'#c78950');
    } else if (kind === 'gate') {
      for (const j of [-37, 37]) {
        c.save(); c.translate(j,0);
        shape('M-4 1 L-5 -38 Q-3 -42 4 -39 L5 2Z','#c79866');
        line('M-1 -26 L0 -4','#fce2b8');
        c.restore();
      }
      shape('M-45 -34 Q-7 -36 44 -34 L45 -21 Q0 -23 -45 -20Z','#fff1d3');
      for(let i=-42;i<33;i+=20) shape('M'+i+' -33 l10 0 l7 10 l-10 0Z','#d96f51',null);
      line('M-43 -18 L42 -19','#8b4c35',1);
    } else {
      line('M-29 0 L28 -6 L-28 -12 L28 -18','#527e71',6);
      line('M-29 -1 L28 -7 L-28 -13 L28 -19','#a9d4b3',2);
      shape('M-39 -23 Q-1 -27 39 -23 Q46 -20 39 -14 L-39 -14 Q-46 -18 -39 -23Z','#75b694','#486a59',2.3);
      line('M-34 -21 L25 -21 M-33 -18 l8 0','#ffedb3',2.3);
    }
    c.restore();
  }

  function crown(c, x, y, width) {
    c.save(); c.translate(x, y); c.scale(width / 40, width / 40); c.rotate(-.13);
    const {shape, line, dot, oval, wash} = Sketch.brushes(c, '#965721');
    shape('M-15 1 L-19 -15 L-8 -9 L0 -21 L8 -9 L18 -16 L15 0 Q-1 -2 -15 1Z',wash(0,-12,20,'#fff2a8','#f9b83f','#e7a335'),undefined,1.65);
    shape('M-15 -3 Q-3 -5 15 -4 L15 1 Q0 1 -15 2Z','#ffcf68',undefined,1.3);
    for (const [i,j] of [[-18,-15],[0,-21],[18,-16]]) oval(i,j,2.3,2.3,'#ffd154',undefined,1.2);
    dot(0,-9,2.5,3,'#cb6233');
    line('M-12 -8 l3 2 M-6 -1 L6 -1','#fff9b9',1.4);
    c.restore();
  }

  const padAt = (race, cell) => pads.find(k => race[k] === cell);
  function road(c, race, cell, x, y, w, h, active, target, font) {
    const kind = padAt(race,cell);
    const colors = kind ? tones[kind] : active ? ['#ffe1a1','#754624'] : ['#fffbed','#79654e'];
    const left = x-w*.477, tw = w*.954;
    c.save();
    const tile = new Path2D();
    tile.roundRect(left,y,tw,h, [w*.08, w*.1, w*.07, w*.09].map(r=>Math.min(10,r)));
    c.translate(0,3); c.fillStyle = '#dabd9185'; c.fill(tile); c.translate(0,-3);
    c.fillStyle=target?'#cfe7c2':colors[0];
    c.fill(tile);
    c.strokeStyle=target?'#38735b':kind?colors[1]:active?'#bc8643':'#bea27c';
    c.lineWidth=target?2.6:1.3; c.stroke(tile);
    if(w>42){
      c.setLineDash([3,4]); c.globalAlpha=.55; c.lineWidth=.9;
      c.beginPath(); c.roundRect(left+4,y+4,tw-8,h-8, Math.min(w*.06,7)); c.stroke();
      c.setLineDash([]); c.globalAlpha=1;
    }
    c.textAlign='center'; c.textBaseline='middle';
    c.fillStyle=target?'#285943':colors[1]; c.font='bold '+font+'px Georgia, serif';
    c.fillText(cell,x,y+h*(kind?.36:.5));
    if(kind){
      c.font='bold '+clamp(font*.64,11,18)+'px "Segoe UI", sans-serif';
      c.fillText(unit[kind],x,y+h*(kind==='tunnel'?.77:.72));
      pad(c,kind,x,y,Math.min(w*.9,92));
    }
    c.restore();
  }

  function spots(board) {
    return [0,1,2].map(id=>{
      const x=Rally.locate(board,id);
      return {id,x,z:board[x].indexOf(id)};
    });
  }

  function view(w,h,race,board,turn) {
    const loc = spots(board);
    const left = Math.min(...loc.map(p=>p.x));
    const front = Math.max(...loc.map(p=>p.x));
    const far = Math.max(front + (race.steps[turn] || 0), ...pads.map(k=>race[k]));
    // Fold only long, empty stretches on narrow screens. Keep every runner,
    // pad and potential landing visible, with an explicit gap between numbers.
    const keep = new Set([...loc.map(p=>p.x), ...loc.map(p=>p.x+race.steps[turn]), ...pads.map(k=>race[k])]);
    const folded = new Set(), gaps=[];
    let count=far-left+1;
    if((w-7)/count<32) {
      for(let i=left;i<far;){
        if(keep.has(i)){i++;continue;}
        let end=i+1;
        while(end<far&&!keep.has(end)) end++;
        if(end-i>=3||(end-i>=2&&count>11)) {
          for(let j=i;j<end;j++)folded.add(j);
          count-=end-i-1;
          gaps.push([i,end]);
        }
        i=end;
      }
    }
    count=Math.max(5,count);
    const size = Math.min(165, (w-7)/count);
    const span = Math.max(count, Math.floor((w-5)/size));
    const extra = [...gaps].reduce((a,[i,end])=>a+end-i-1,0);
    const start = Math.max(0,far-span+1-extra,Math.floor((left+front+1-span-extra)/2));
    const first = (w - (span-1)*size)/2 - size*start;
    const at=cell=>{
      let u=cell;
      for(const [lo,hi] of gaps)u-=clamp((cell-lo+1)/(hi-lo+1))*(hi-lo-1);
      return first+size*u;
    };
    const levels = Math.max(...loc.map(p=>p.z))+1;
    const tileH = clamp(h*.185,39,62);
    const above = h-tileH-10;
    const width = Math.min(size*1.065, (above-7)/[0,1.37,1.86,2.29][levels]);
    const y = Math.min(above, (above+width*Math.max(1.35,levels*.635+.36))/2);
    return {size, at, width, y, folded, gaps, start, last:start+span+extra-1};
  }
  const scene = (canvas) => {
    const c = canvas.getContext('2d');
    let hits = [];
    function paint({race,board,turn,move,progress=1,done=false,time=0,preview=-1,celebrate=0}) {
      const w=canvas.clientWidth, h=canvas.clientHeight;
      if (w < 5 || h < 10) return;
      const dpr=clamp(window.devicePixelRatio,1,3);
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
        canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
      }
      c.setTransform(dpr,0,0,dpr,0,0); c.imageSmoothingQuality='high';
      c.clearRect(0,0,w,h);
      const active = move && progress < 1;
      const old = active ? move.before : board;
      const a=view(w,h,race,old,active?turn-1:turn), b=view(w,h,race,board,turn);
      const pan=ease(clamp((progress-.08)/.88));
      const raw=x=>mix(a.at(x),b.at(x),pan);
      const tileH=clamp(h*.185,39,62);
      const leader = Rally.ranking(board)[0];
      const aim = preview>=0 && !active ? preview : -1;
      const tip=aim>=0?Rally.locate(board,aim):-1;
      const next=aim>=0 ? move?.dest : -1;
      const leadCell=Rally.locate(board,leader);
      const oldPos=spots(old), pos=spots(board);
      const phase=active && move.effect ? .57 : .83;
      const leap=clamp((progress-.07)/phase);
      const bounce=clamp((progress-phase-.07)/(1-phase-.07));
      const flying=active && leap<1;
      hits=[];
      for (const p of pos) {
        const start=oldPos[p.id];
        let {x,z,id}=p;
        const moving=active && move.pack.includes(id);
        const via = moving && move.effect && x!==move.dest;
        let spin=0, dy=0, stretch=1;
        let pose=z?'ride':'idle';
        if (moving) {
          const seat=move.pack.indexOf(id);
          const height=move.effect==='tunnel'?seat:seat+(move.before[move.dest]?.length??0);
          const midLevel=via&&move.effect==='gate'?height+.2:height;
          const t=ease(leap);
          let arc=Math.sin(leap*Math.PI);
          if (leap<1) {
            x=mix(start.x,move.dest,t); z=mix(start.z,midLevel,t);
            // Clear any stationary racer on the way, then settle on its head.
            const hurdle=oldPos.some(o=>!move.pack.includes(o.id)&&o.x>start.x&&o.x<move.dest);
            dy=-arc*(hurdle?.94:.45);
            spin=(leap-.58)*.24;
          } else if(via) {
            x=mix(move.dest,x,ease(bounce));z=mix(midLevel,z,ease(bounce));
            arc=Math.sin(bounce*Math.PI);
            dy=-arc*(move.effect==='spring'?.78:.29);
            spin=arc*(move.effect==='gate'?-.27:.15);
          }
          stretch=1-.1*Math.sin(Math.PI*clamp(progress/.1))-.09*Math.sin(bounce*Math.PI);
          pose=seat>0?'ride':(leap>.24 && leap<.77||via&&bounce<.85)?'fly':'run';
        } else if (active && move.effect==='tunnel' && x===move.dest) {
          const rise=clamp(leap*2);
          z=mix(start.z,z,ease(rise)); dy=-.18*Math.sin(Math.PI*rise);
        } else if (id===leader && done) pose='win';
        else if(aim===id) { dy=-.08; pose='fly'; }
        else if(!z&&time>0&&(time+id*1200)%4580<150) pose='blink';
        Object.assign(p,{x,z,up:z*.635-dy,pose,spin,stretch,moving});
      }

      // Constrain the actual in-flight group before drawing. In particular a
      // spring has an intermediate stop that can be outside the final shot.
      const lo=raw(Math.min(...pos.map(p=>p.x))), hi=raw(Math.max(...pos.map(p=>p.x)));
      const base=mix(a.size,b.size,pan);
      const zoom=Math.min(1,(w-7)/(hi-lo+base));
      const size=base*zoom;
      const shift=clamp(0,3+size*.5-lo*zoom,w-3-size*.5-hi*zoom);
      const px=x=>raw(x)*zoom+shift;
      const peak=Math.max(...pos.map(p=>p.up))+(active?.82:.96);
      const natural=mix(a.width,b.width,pan)*zoom;
      const y=Math.min(h-tileH-8,Math.max(mix(a.y,b.y,pan),peak*natural+4));
      const width=Math.min(natural,(y-4)/peak);
      const font=clamp(Math.min(tileH*.53,size*.43),13,29);
      const {line,dot} = Sketch.brushes(c,'#997656');
      for(let i=Math.min(a.start,b.start);i<=Math.max(a.last,b.last);i++){
        const visible=mix(a.folded.has(i)?0:1,b.folded.has(i)?0:1,pan);
        if(visible<.55||px(i)<size*.4||px(i)>w-size*.4)continue;
        c.save(); c.globalAlpha=visible;
        road(c,race,i,px(i),y,size*visible,tileH,!active&&i===leadCell,i===next,font*visible);
        c.restore();
      }
      for(const [lo,hi] of (pan<.5?a:b).gaps){
        const center=px((lo+hi-1)/2);
        for(let j=-1;j<=1;j++)dot(center+j*size*.18,y+tileH/2,1.6,1.6,'#a88a64');
      }
      if(aim>=0 && next>tip){
        const x=px(tip), end=px(next), high=y-width*1.45;
        c.save(); c.setLineDash([4,5]); c.strokeStyle='#417960'; c.lineWidth=2;
        c.beginPath(); c.moveTo(x,y-8);c.quadraticCurveTo((end+x)/2,high,end,y-14);c.stroke();
        c.setLineDash([]);c.translate(end,y-13);
        line('M-7 -4 L0 0 L2 -8','#417960',2.5); c.restore();
      }
      for(const p of pos){
        p.cx=px(p.x); p.y=y-1-p.up*width;
        if(!p.z&&!p.moving)dot(p.cx,y-1,width*.37,width*.044,'#8e603b38');
      }
      if(done && celebrate>0 && celebrate<1){
        c.save(); c.globalAlpha=1-celebrate**3;
        for(let i=0;i<48;i++){
          c.save(); c.translate(px(leadCell)+Math.cos(i*2.39)*celebrate*w*.51,
            y-width*.7-Math.sin(celebrate*Math.PI)*(h*.4+(i%9)*h*.062)+celebrate*h*.43);
          c.rotate(i+celebrate*5); c.fillStyle=['#e6a431','#6b9f84','#cb7353','#b28cab'][i%4];
          c.fillRect(-3,-3,5,8); c.restore();
        } c.restore();
      }
      pos.sort((p,q)=>Number(p.moving)-Number(q.moving)||p.z-q.z);
      for (const p of pos) {
        const {id,cx,pose,spin,stretch}=p;
        if(p.moving && flying && id===move.id){
          c.save(); c.translate(cx-width*.46,p.y-width*.23);c.scale(width/110,width/110);
          line('M-2 -12 Q-18 -12 -26 -9 M-6 -5 L-20 -3 M-4 1 L-10 3','#b98850',1.6);
          c.restore();
        }
        if(p.z&&!p.moving)dot(cx,p.y,width*.23,width*.04,'#77422826');
        Sketch.draw(c,id,pose,cx,p.y,width,spin,stretch);
        hits.push({cx,cy:p.y-width*.37,id,width});
      }
      // The crown changes owners along a short arc, so a late pass on
      // the same space is visible even when no one gains distance.
      const owner=pos.find(p=>p.id===leader);
      const oldOwner=active?pos.find(p=>p.id===Rally.ranking(old)[0]):owner;
      const transfer=owner===oldOwner?1:ease(clamp((progress-.32)/.68));
      const arc=Math.sin(transfer*Math.PI);
      const crownWidth=Math.max(15,width*.32);
      const crownX=mix(oldOwner.cx,owner.cx,transfer)+width*.09;
      const crownY=mix(oldOwner.y,owner.y,transfer)-width*(.73+.5*arc)-2;
      c.save();
      c.globalAlpha=clamp((crownY+3)/(crownWidth*.65));
      crown(c,crownX,Math.max(crownWidth*.65,crownY),crownWidth);
      if(arc>.1){
        c.globalAlpha=arc;
        for(const side of [-1,1]){
          c.save();c.translate(crownX+side*crownWidth*.7,Math.max(8,crownY-crownWidth*.15));
          line('M-3 0L3 0 M0 -4L0 4','#d9932c',1.8);c.restore();
        }
      }
      c.restore();
      if(active && !flying) {
        for(let j=0;j<9;j++){
          const t=bounce, left=j%2?1:-1;
          const color=move.effect==='mud'?'#b37846':'#e8b365';
          dot(px(move.dest)+left*width*(.25+.38*t+(j%4)*.04),y-3-width*Math.sin(t*Math.PI)*(.1+.045*(j%4)),width*.04*(1-t),width*.028*(1-t),color);
        }
        if(move.effect==='gate')pad(c,'gate',px(move.dest),y,Math.min(size*.9,92));
      }

    }
    function hit(ev){
      const r=canvas.getBoundingClientRect();
      const x=ev.clientX-r.left,y=ev.clientY-r.top;
      const dist=p=>(x-p.cx)**2+(y-p.cy)**2;
      return hits.filter(p=>Math.abs(x-p.cx)<Math.max(16,p.width*.43)&&Math.abs(y-p.cy)<Math.max(14,p.width*.355))
        .sort((a,b)=>dist(a)-dist(b))[0]?.id??-1;
    }
    return {paint,hit};
  };
  window.Track={scene,pad,crown,road,pads,unit};
})();