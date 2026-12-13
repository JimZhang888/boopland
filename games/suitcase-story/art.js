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
    const start = edges.keys().next().value; let key = start, path = 'M' + start;
    for (let i=0; i < edges.size; i++) { const next=edges.get(key); if(!next) break; path+='L'+next.join(','); key=next.join(','); if(key===start) break; }
    return path+'Z';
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
      <g transform="scale(64)" stroke-linejoin="round">
        <path d="${border}" transform="translate(0 .025)" fill="#9c764d" stroke="#856745" stroke-width=".035"/>
        <path class="piece-outline" d="${border}" fill="${palette[piece.color]}" stroke="#80603f" stroke-width=".027"/>
        <path d="${border}" fill="none" stroke="#fff4d3" stroke-width=".055" stroke-dasharray=".065 .055" opacity=".8" pointer-events="none"/>
      </g>
      <image href="./keepsakes/${keepsake}.webp" x="${ix}" y="${iy}" width="${iconSize}" height="${iconSize}" />
    </svg>`;
  }
  function scene(index) {
    return `<image href="./trip-${index}.webp" width="140" height="90" preserveAspectRatio="xMidYMid slice"/>`;
  }
  root.SuitcaseArt = { piece, scene, palette };
})(window);
