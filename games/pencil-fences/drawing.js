'use strict';
function fieldDrawing(board, callbacks) {
  const ns='http://www.w3.org/2000/svg', step=76;
  let current, cursor, cellNodes, edgeNodes, postNodes, drag, hover;
  function svg(tag, attrs, parent) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }
  function xy(edge) {
    return [edge.col + (edge.horizontal ? .5 : 0), edge.row + (edge.horizontal ? 0 : .5)];
  }
  const palettes = [
    ['#e0e5bf','#f5dfae','#dce3b8','#fbe8ba'],
    ['#e3e9d8','#eadfbf','#e0e8d7','#eae7cd'],
    ['#e8e4c7','#e7dfc5','#e0e7cd','#eee2cd'],
    ['#eee1ba','#e5e4c8','#efdfb9','#e6e6cc'],
    ['#dce5d0','#e7e7cb','#dbe6d7','#e1e4c3'],
    ['#dfe5c9','#e8e0c3','#e1e7d2','#ece3c6']
  ];
  function buildMap(map) {
    const { grid, theme } = map;
    current = FenceMaps.findIndex(m=>m.theme===theme)/6;
    cursor=0;
    const width = grid.width * step, height = grid.height * step;
    board.replaceChildren();
    board.setAttribute('viewBox', [-25,-25,width+48,height+48].join(' '));
    const land = svg('g', { 'aria-hidden': true }, board);
    svg('rect', { x:-3, y:-1, width:width+6, height:height+6, rx:3, fill:'#b8af94', opacity:.5 }, land);
    svg('rect', { x:-4, y:-4, width:width+8, height:height+8, rx:3, fill:'#fff7df',stroke:'#c5b691'}, land);
    cellNodes = grid.cells.map(({row, col, clue}, i) => {
      const x = col * step, y = row * step, cx = x + step/2, cy = y + step/2;
      const shade = (row + col + current + 2*(row%2)) % 4;
      svg('rect', { x,y,width:step,height:step,fill:palettes[current][shade] },land);
      svg('rect', { x,y,width:step,height:step,fill: (i+current)%3 ? 'url(#stubble)' : 'url(#furrow)' },land);
      // A shallow lip on the soil lets the numbered plots read as one bed.
      svg('path',{d:'M'+(x+3)+' '+(y+step-3)+'v-70h70',stroke:'#fff9da','stroke-width':2.2,opacity:.63,fill:'none'},land);
      svg('path',{d:'M'+(x+4)+' '+(y+step-3)+'h69v-69',stroke:'#ae7441','stroke-width':2.5,opacity:.17,fill:'none'},land);
      const wash = svg('rect',{x:x+2,y:y+2,width:72,height:72,rx:4,class:'wash'},land);
      if (clue === null) {
        // Small crop sketches are confined to unnumbered plots.
        svg('image', { href:theme+'.webp', x:cx-21, y:cy-22, width:42, height:42, opacity:.96, transform:'rotate('+ ((row+col)%2 ? -7 : 4) +' '+cx+' '+cy+')' },land);
        return {wash};
      }
      const tick = svg('path',{d:'M'+(cx+14)+' '+(cy+17)+'l3 3 6-8',stroke:'#5c723c','stroke-width':2.4,'stroke-linecap':'round',fill:'none'},land);
      const circle = svg('ellipse', { cx,cy:cy+1,rx:21,ry:23,fill:'none',stroke:'#a05f48','stroke-width':1.8,'stroke-dasharray':'6 2',visibility:'hidden' },land);
      const number = svg('text', { x:cx,y:cy,class:'plot-num' },land);
      number.textContent = clue;
      return { wash, circle, number, tick };
    });
    for (let col=0; col<grid.width; col++) {
      svg('text',{ x:(col+.5)*step, y:-15, class:'plot-letter' }, land).textContent = String.fromCharCode(65+col);
    }
    for (let row=0; row<grid.height; row++) {
      svg('text',{ x:-15, y:(row+.5)*step, class:'plot-letter' }, land).textContent = row+1;
    }
    const gaps = svg('g', { 'aria-hidden':true, fill:'none', stroke:'#958766', 'stroke-width':1.45, 'stroke-dasharray':'3 4.8','stroke-linecap':'round' }, board);
    const edges = svg('g', {}, board);
    edgeNodes = grid.edges.map((edge, id) => {
      const { horizontal, col, row } = edge, x=col*step, y=row*step;
      const transform='translate('+x+' '+y+')'+(horizontal ? '' : ' rotate(90)');
      svg('path',{ d:'M0 0H76',transform },gaps);
      const group=svg('g',{ class:'edge-button', role:'button', tabindex:id===cursor?0:-1, 'data-edge':id, transform },edges);
      svg('path',{ d:'M9 0h58',class:'edge-focus' },group);
      const ink=svg('g',{ fill:'none', 'stroke-linecap':'round', 'pointer-events':'none' },group);
      svg('path',{d:'M1 2Q41 3 75 2',stroke:'#865729',opacity:.25,'stroke-width':9},ink);
      svg('path',{d:'M1 .1Q41 .5 75 .2',stroke:'currentColor','stroke-width':8.4},ink);
      svg('path',{d:'M1 0Q22 -.5 39 .1T75 0',class:'core','stroke-width':6},ink);
      svg('path',{d:'M7 -1.6q15 .6 23 0m5 .1 19-.3m6 .3h9',stroke:'#fff3b6','stroke-width':1.15,opacity:.86},ink);
      svg('path',{d:'M11 -3v6m54-6v6',stroke:'#ffedbe','stroke-width':1.6},ink);
      const cross=svg('path',{ d:'m33 -6 10.3 11.4m-.6-12.1L32.6 5.8', fill:'none', stroke:'#a2503c','stroke-width':2.8,'stroke-linecap':'round' },group);
      svg('path',{ d:'M1 0 26 -25H50L75 0 50 25H26Z',class:'hit' },group);
      const nearby = grid.cells.filter(cell => cell.edges.includes(id) && cell.clue !== null).map(cell=>cell.clue).join(', ') || '–';
      return { group, ink, cross, nearby };
    });
    const pins = svg('g',{ 'aria-hidden':true,'pointer-events':'none' },board);
    postNodes = grid.vertices.map((_,v) => {
      const x = v % (grid.width+1)*step, y = Math.floor(v/(grid.width+1))*step;

      const ring=svg('circle',{cx:x,cy:y,r:10,fill:'#ffe5b6',stroke:'#a54c35','stroke-width':2.5},pins);
      svg('circle',{cx:x-.4,cy:y+1.6,r:6.1,fill:'#996337',opacity:.24},pins);
      svg('circle',{cx:x,cy:y,r:5.8,fill:'url(#pin)',stroke:'#935629','stroke-width':.85},pins);
      svg('path',{d:'M'+(x-3.4)+' '+(y-.4)+'q1-3 4-3',stroke:'#fff5b9','stroke-width':1,fill:'none'},pins);
      return ring;
    });
  }
  const { t, get, write, preview } = callbacks;
  function paint(state, suggestion, refresh=false, proof=null) {
    const {grid,marks,trial}=proof || get();
    const rule = suggestion?.rule;
    cellNodes.forEach(({wash,circle,number,tick},i)=>{
      const cell=grid.cells[i];
      const inside=state.solved && grid.cells.slice(i-cell.col,i+1).filter(c=>marks[c.edges[3]]===1).length%2;
      const style=drag?.plots?.includes(i)?drag.blocked?'blocked':'patch':rule?.cell===i?'look':inside?'inside':'';
      if (wash.last!==style) { wash.setAttribute('class','wash '+style); wash.last=style; }
      if (!number) return;
      const bad=state.badCells.has(i), ok=cell.edges.filter(e=>marks[e]===1).length===cell.clue;
      const mood=bad?'problem':ok?'matched':'';
      if (number.last!==mood) {
        number.setAttribute('class','plot-num '+mood);
        circle.setAttribute('visibility',bad?'visible':'hidden');
        tick.setAttribute('visibility',ok?'visible':'hidden');
        number.last=mood;
      }
    });
    edgeNodes.forEach(({group,ink,cross,nearby},id)=>{
      const edge=grid.edges[id], mark=marks[id], bad=state.badEdges.has(id);
      const cls='edge-button'+(bad?' bad':'')+(trial && mark!==+trial.base[id]?' test':'')+
        (id===suggestion?.id?' suggest':'');
      if (cls!==group.last) { group.setAttribute('class',cls); group.last=cls; }
      if (mark===group.mark && !refresh) return;
      group.mark=mark;
      ink.setAttribute('visibility',mark===1?'visible':'hidden');
      cross.setAttribute('visibility',mark===2?'visible':'hidden');
      group.setAttribute('aria-label',t('edge',{dir:t(edge.horizontal?'horizontal':'vertical'),r:edge.row+1,c:edge.col+1,state:t(['blank','fence','cross'][mark]),clues:nearby}));
    });
    postNodes.forEach((node,id)=>{
      const show=state.badVertices.has(id)||rule?.vertex===id;
      if (show!==node.last) {
        node.setAttribute('visibility',show?'visible':'hidden');
        node.last=show;
      }
    });
  }
  function select(id,focus=false) {
    edgeNodes[cursor].group.tabIndex=-1;
    cursor=id;
    edgeNodes[id].group.tabIndex=0;
    if (focus) edgeNodes[id].group.focus({preventScroll:true});
  }
  function plot(id) {
    const {edges,width,height}=get().grid, {row,col}=edges[id];
    return Math.min(row,height-1)*width+Math.min(col,width-1);
  }
  function move(key) {
    if (callbacks.tool()===3) {
      const {width,height,cells}=get().grid, {col,row}=cells[plot(cursor)];
      const x=col+Number(key==='ArrowRight')-Number(key==='ArrowLeft');
      const y=row+Number(key==='ArrowDown')-Number(key==='ArrowUp');
      if (x>=0 && y>=0 && x<width && y<height) select(cells[y*width+x].edges[0],true);
      return;
    }
    const {edges}=get().grid, [x,y]=xy(edges[cursor]);
    const dy=key==='ArrowDown'?.5:key==='ArrowUp'?-.5:0, dx=key==='ArrowRight'?1:-1;
    let best=cursor, distance=Infinity;
    edges.forEach((e,i)=>{
      const [cx,cy]=xy(e);
      if (cy!==y+dy || (!dy && (cx-x)*dx<=0)) return;
      if (Math.abs(cx-x)<distance) { distance=Math.abs(cx-x); best=i; }
    });
    select(best,true);
  }
  function point(e) {
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());
    return [p.x/step,p.y/step];
  }
  // Nearest segment, but never guess between two directions at a post
  // or treat a tap on a clue as a fence.
  function hit([x,y]) {
    const {width:w,height:h}=get().grid;
    const a=Math.round(x), b=Math.round(y), dx=Math.abs(x-a), dy=Math.abs(y-b);
    if (a<0||b<0||a>w||b>h) return {};
    if (Math.hypot(dx,dy)<.19) return {post:[a,b]};
    if (Math.abs(dx-dy)<.045 || Math.min(dx,dy)>.34) return {};
    if (dx>dy && x>0 && x<w) return {id:b*w+Math.floor(x)};
    if (dy>dx && y>0 && y<h) return {id:w*(h+1)+Math.floor(y)*(w+1)+a};
    return {};
  }
  function light(id) {
    if (hover!=null) edgeNodes[hover]?.group.removeAttribute('data-lit');
    hover=id;
    if (id!=null) edgeNodes[id].group.setAttribute('data-lit','');
  }
  function cancel() {
    if (drag) {
      get().marks=drag.before;
      drag=null;
      preview();
    }
    light();
  }
  function pass(id, post) {
    const {marks}=get(), {path,before,value}=drag;
    // Going straight back over the most recent segment peels it off.
    if (path.at(-1)?.id===id) {
      drag.anchor=path.pop().from;
      marks[id]=before[id];
    } else {
      if (path.some(item=>item.id===id)) return false;
      if (path.length && value && marks[id] && marks[id]!==value) return false;
      if (path.length && !value && drag.erase && marks[id]!==drag.erase) return false;
      path.push({id,from:drag.anchor});
      marks[id]=value;
      drag.anchor=post;
    }
    light(id);
    return true;
  }
  function plotAt([x,y]) {
    const {width,height}=get().grid;
    return x>=0 && y>=0 && x<width && y<height?Math.floor(y)*width+Math.floor(x):-1;
  }
  function spread(point) {
    const {plots,before}=drag, field=get(), {grid}=field;
    const target=grid.cells[plotAt(point)];
    if (!target) return;
    // Fill dropped pointer samples along rows or columns. Do not
    // guess a turn from a diagonal jump or a graze along a grid line.
    const [x,y]=point;
    if (Math.abs(x-target.col-.5)>.4 || Math.abs(y-target.row-.5)>.4) return;
    const last=grid.cells[plots.at(-1)];
    const dx=target.col-last.col,dy=target.row-last.row;
    if (!!dx===!!dy) return;
    const step=Math.sign(dx)+Math.sign(dy)*grid.width;
    for (let i=0;i<Math.abs(dx+dy);i++) {
      const n=plots.at(-1)+step;
      if (plots.at(-2)===n) plots.pop();
      else plots.push(n);
    }
    const next=PencilFences.flipPlots(grid,before,plots);
    drag.blocked=!next;
    field.marks=next || before.slice();
    preview();
  }
  function extend(p,ending=false) {
    if (drag.plots) { spread(p); return; }
    const {grid}=get();
    const [x,y]=p;
    if (!drag.anchor) {
      const e=grid.edges[drag.id];
      const along=e.horizontal?x-drag.start[0]:y-drag.start[1];
      const across=e.horizontal?y-drag.start[1]:x-drag.start[0];
      if (Math.abs(along)<.15 || Math.abs(along)<Math.abs(across)*.7) return;
      const a=[e.col,e.row], b=[e.col+Number(e.horizontal),e.row+Number(!e.horizontal)];
      drag.anchor=along>0?a:b;
      pass(drag.id,along>0?b:a);
    }
    for (let i=0;i<8;i++) {
      const [a,b]=drag.anchor, dx=x-a, dy=y-b;
      const horizontal=Math.abs(dx)>Math.abs(dy);
      const travel=horizontal?dx:dy;
      const threshold=ending && drag.path.length && i===0?.45:.56;
      if (Math.abs(travel)<threshold || Math.abs(horizontal?dy:dx)>.39) break;
      const c=a+(horizontal?Math.sign(dx):0), r=b+(horizontal?0:Math.sign(dy));
      if (c<0 || c>grid.width || r<0 || r>grid.height) break;
      const id=horizontal?b*grid.width+Math.min(a,c):grid.width*(grid.height+1)+Math.min(b,r)*(grid.width+1)+a;
      if (!pass(id,[c,r])) break;
    }
  }
  board.addEventListener('pointerdown',e=>{
    if (drag || !e.isPrimary) return;
    if (callbacks.locked() || ![0,2].includes(e.button)) return;
    const start=point(e), {id,post}=hit(start);
    if (e.button===0 && callbacks.tool()===3) {
      const cell=plotAt(start);
      if (cell<0) return;
      e.preventDefault();
      board.setPointerCapture(e.pointerId);
      callbacks.start(); light();
      const field=get(), before=field.marks.slice();
      const next=PencilFences.flipPlots(field.grid,before,[cell]);
      drag={pointer:e.pointerId,before,plots:[cell],blocked:!next,path:[]};
      field.marks=next || before.slice();
      preview();
      return;
    }
    if (id==null && !post) return;
    e.preventDefault();
    board.setPointerCapture(e.pointerId);
    callbacks.start();
    const before=get().marks.slice(), tool=e.button===2?2:callbacks.tool();
    drag={id,anchor:post,start,pointer:e.pointerId,tool,before,path:[],value:before[id]===tool?0:tool,erase:before[id]===tool?tool:0};
    light(id);
  });
  board.addEventListener('pointermove',e=>{
    if (!drag) { if (e.pointerType==='mouse') light(hit(point(e)).id); return; }
    if (drag.pointer!==e.pointerId) return;
    const n=drag.path.length;
    const samples=e.getCoalescedEvents?.();
    if (samples?.length) for (const sample of samples) extend(point(sample));
    extend(point(e));
    if (n!==drag.path.length) preview();
  });
  board.addEventListener('pointerup',e=>{
    if (!drag || drag.pointer!==e.pointerId) return;
    const end=point(e);
    extend(end,true);
    const {before,start,id,path,value,anchor,plots,blocked}=drag;
    drag=null;
    light();
    if (plots) {
      select(get().grid.cells[plots.at(-1)].edges[0]);
      write(before);
      if (blocked) callbacks.blocked();
      return;
    }
    if (id!=null && !anchor && Math.hypot(end[0]-start[0],end[1]-start[1])<.32) {
      get().marks[id]=value;
      select(id);
    } else if (path.length) select(path.at(-1).id);
    write(before);
  });
  board.addEventListener('pointerleave',()=>{ if(!drag) light(); });
  for (const event of ['pointercancel','lostpointercapture']) board.addEventListener(event,e=>{
    if (drag?.pointer===e.pointerId && (event==='pointercancel'||e.target===board)) cancel();
  });
  board.addEventListener('contextmenu',e=>e.preventDefault());
  board.addEventListener('focusin',e=>{
    const group=e.target.closest('[data-edge]');
    if (group) select(Number(group.dataset.edge));
  });
  board.addEventListener('click',e=>{
    const group=e.target.closest('[data-edge]');
    if (group && e.detail===0 && !drag && !callbacks.locked()) callbacks.tap(Number(group.dataset.edge));
  });
  board.addEventListener('keydown',e=>{
    if (drag || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.startsWith('Arrow')) {e.preventDefault();move(e.key);}
    if ([' ','Enter'].includes(e.key)) {
      e.preventDefault();
      if (!e.repeat && !callbacks.locked()) callbacks.tap(cursor);
    }
  });
  window.addEventListener('blur',cancel);
  window.addEventListener('resize',cancel);
  return {buildMap,paint,cancel,select,plot,get dragging(){return !!drag;}};
}
