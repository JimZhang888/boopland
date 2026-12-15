(function (root) {
  'use strict';
  const palette = ['#badad1','#f3bf95','#d5dfa8','#abcdde','#f3ce81','#e3a9a0','#c2d99e','#f1c2a2'];
  const keepsakes = new Set([
    'camera', 'shirt', 'jacket', 'pouch', 'sandals', 'boots', 'journal', 'shell', 'glasses',
    'towel', 'scarf', 'bottle', 'hat', 'leaf', 'souvenir', 'passport', 'gloves'
  ]);
  function outline(cells) {
    const occupied = new Set(cells.map(p => p.join(','))), edges = new Map();
    for (const [x,y] of cells) {
      if (!occupied.has([x,y-1].join(','))) edges.set(x+','+y,[x+1,y]);
      if (!occupied.has([x+1,y].join(','))) edges.set((x+1)+','+y,[x+1,y+1]);
      if (!occupied.has([x,y+1].join(','))) edges.set((x+1)+','+(y+1),[x,y+1]);
      if (!occupied.has([x-1,y].join(','))) edges.set(x+','+(y+1),[x,y]);
    }
    const start = edges.keys().next().value; let key = start;const path=[];
    for (let i=0; i < edges.size; i++) { const next=edges.get(key); if(!next) break; path.push(next); key=next.join(','); if(key===start) break; }
    const near=([x,y],[a,b])=>[x+(a-x)*.145,y+(b-y)*.145].join(',');
    return path.map((p,i)=> (i?'L':'M')+near(p,path[(i+path.length-1)%path.length])+'Q'+p.join(',')+' '+near(p,path[(i+1)%path.length])).join('')+'Z';
  }
  function iconBox(cells) {
    const occupied = new Set(cells.map(p=>p.join(','))), bounds = root.SuitcaseEngine.size(cells);
    let best = null;
    for (const [x,y] of cells) for(let w=1;w<=bounds.w-x;w++) for(let h=1;h<=bounds.h-y;h++) {
      let valid=true; for(let dx=0;dx<w;dx++) for(let dy=0;dy<h;dy++) if(!occupied.has((x+dx)+','+(y+dy))) valid=false;
      const score=Math.min(w,h)*10+w*h-Math.abs(x+w/2-bounds.w/2)*.2-Math.abs(y+h/2-bounds.h/2)*.2;
      if(valid&&(!best||score>best.score)) best={x,y,w,h,score};
    }
    return best;
  }
  function piece(piece, rotation=0) {
    const cells=root.SuitcaseEngine.rotate(piece.cells,rotation), bounds=root.SuitcaseEngine.size(cells), box=iconBox(cells);
    const iconSize=Math.min(box.w,box.h)*58, ix=(box.x+box.w/2)*64-iconSize/2, iy=(box.y+box.h/2)*64-iconSize/2;
    const keepsake = keepsakes.has(piece.kind) ? piece.kind : 'souvenir';
    // Stitch only the outside seam of a patch, including its concave corners.
    const border = outline(cells);
    return `<svg aria-hidden="true" viewBox="-3 -3 ${bounds.w*64+6} ${bounds.h*64+6}" xmlns="http://www.w3.org/2000/svg">
      <g transform="scale(64)" stroke="none" stroke-linejoin="round">
        <path d="${border}" transform="translate(0 .025)" fill="#9c764d" stroke="#856745" stroke-width=".035"/>
        <path class="piece-outline" d="${border}" fill="${palette[piece.color]}" stroke="#80603f" stroke-width=".039"/>
        <path d="${border}" fill="none" stroke="#fff4d3" stroke-width=".047" stroke-dasharray=".065 .055" opacity=".8" pointer-events="none"/>
      </g>
      <image href="./keepsakes/${keepsake}.webp" x="${ix}" y="${iy}" width="${iconSize}" height="${iconSize}" stroke="none" />
    </svg>`;
  }

  // A travelling swallow balances on the handle. Eye and wing follow play.
  const bird=`<svg viewBox="0 0 100 87" xmlns="http://www.w3.org/2000/svg" stroke="#635545" stroke-width="1.8" fill="none">
    <ellipse cx="49" cy="79" rx="26" ry="3" fill="#62432d" opacity=".15" stroke="none"/>
    <path d="M38 66l-1 12-5 1m5-1 4 2M55 65l-1 12-4 3m4-3 5 2" stroke-linecap="round" stroke-width="2.6"/>
    <path d="M59 51q17 7 36-1l-13 12 12 6q-20 3-35-5" fill="#668392"/>
    <path d="M21 39C11 15 34 4 49 11c19 7 16 27 24 41-4 16-19 23-35 19C24 68 15 55 21 39Z" fill="#fff5d9"/>
    <path d="M21 40C11 15 34 4 49 11c18 6 16 28 24 41L51 56Q46 14 21 40" fill="#7393a1"/>
    <path d="M24 20q11-11 24-5M51 19l5 6M67 46l3 5" stroke="#d0ded6" stroke-width="1.6"/>
    <path d="M25 32L11 38 25 41Z" fill="#e2a249"/>
    <path d="M27 57q4 11 19 11M31 57l3 4" stroke="#e7c99a" stroke-width="2.5"/>
    <ellipse cx="38" cy="39" rx="6" ry="3.2" stroke="none" fill="#f5b196"/>
    <g class="eye"><ellipse cx="34" cy="32" rx="3" ry="4" fill="#443a33" stroke="none"/><circle cx="33" cy="31" r="1" fill="white" stroke="none"/></g>
    <path d="M20 43q17 5 38-6l5 6q-16 12-43 7Z" fill="#d67750"/>
    <path d="M58 38q7 0 9 5l13 2-4 4 4 6q-15-2-22-12Z" fill="#ed9564"/>
    <path d="M32 47l-1 3m7-4v3m6-4 1 3" stroke="#ffe9bd"/>
    <g class="wing"><path d="M47 53q6-15 19-7l16 10Q51 73 47 53Z" fill="#5d8090"/>
    <path d="M53 50q5-6 13 0m-8 4 9 2m-6 2 5 1" stroke="#adc5c4"/></g>
  </svg>`;
  function badge(level,id){
    const rank=level.order.indexOf(id),w=level.wrap;
    if(rank>=0)return String(rank+1);
    return id===w?.glass?'◇':id===w?.pad?'♥':id===w?.hard?'■':'';
  }
  function tag(level,piece,rotation=0,board=false){
    const symbol=badge(level,piece.id);if(!symbol)return '';
    const [x,y]=root.SuitcaseEngine.rotate(piece.cells,rotation)[0];
    return `<i aria-hidden="true" class="pin" data-mark="${symbol}" style="${board?'left:calc('+x+' * var(--cell) + 1px);top:calc('+y+' * var(--cell) + 1px)':''}">${symbol}</i>`;
  }
  function snapshot(level,layout){
    const engine=root.SuitcaseEngine;
    return `<div class="mini" aria-hidden="true" style="aspect-ratio:${level.width}/${level.height}">${level.pieces.map(p=>{
      const a=layout[p.id],b=engine.size(engine.rotate(p.cells,a.rotation));
      return `<span style="left:${100*a.x/level.width}%;top:${100*a.y/level.height}%;width:${100*b.w/level.width}%;height:${100*b.h/level.height}%">${piece(p,a.rotation)}</span>`;
    }).join('')}</div>`;
  }
  const stopper=`<svg viewBox="0 0 50 50"><path d="M6 5Q24 2 44 6Q48 27 44 44Q25 47 6 44Q3 26 6 5Z" fill="#ae896a" stroke="#775231"/><path d="M8 8H42V42H8Z" stroke="#ffdea6" stroke-dasharray="3 4" fill="none"/><rect x="17" y="10" width="16" height="30" rx="8" fill="#686358" stroke="#624c3b"/><path d="M20 18h9m-9 5h9m-9 5h9m-9 5h9" stroke="#bbafa0" /></svg>`;
  root.SuitcaseArt={piece,bird,tag,badge,snapshot,stopper,palette};
})(window);
