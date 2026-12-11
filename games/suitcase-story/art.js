(function (root) {
  'use strict';
  const palette = ['#b7c8bc','#d8b7a5','#c6c8a7','#bbc9d4','#dbcda9','#cdb9c8','#b8c9a6','#ddc1ad'];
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
  function piece(piece, rotation=0, thumbnail=false) {
    const cells=root.SuitcaseEngine.rotate(piece.cells,rotation), bounds=root.SuitcaseEngine.size(cells), box=iconBox(cells);
    const iconSize=Math.min(box.w,box.h)*58, ix=(box.x+box.w/2)*64-iconSize/2, iy=(box.y+box.h/2)*64-iconSize/2;
    const keepsake = keepsakes.has(piece.kind) ? piece.kind : 'souvenir';
    const seams=cells.map(([x,y])=>`<path d="M${x*64+9} ${y*64+6}h15m-18 5v12" opacity=".18"/>`).join('');
    const grain = cells.map(([x,y]) => {
      const px = x * 64, py = y * 64;
      return `<path d="M${px+9} ${py+50}l8 6m-5-11 10 7m24-42 6 5m-3-8 6 5m-13 42 7-3"/>`;
    }).join('');
    return `<svg aria-hidden="true" viewBox="-3 -3 ${bounds.w*64+6} ${bounds.h*64+6}" xmlns="http://www.w3.org/2000/svg"><path class="piece-outline" d="${outline(cells)}" transform="scale(64)" fill="${palette[piece.color]}" stroke="#727d6c" stroke-width=".025" stroke-linejoin="round"/><g fill="none" stroke="#6f7869" stroke-width="1.1">${seams}<g opacity=".33" stroke-linecap="round">${grain}</g></g><image href="./keepsakes/${keepsake}.webp" x="${ix}" y="${iy}" width="${iconSize}" height="${iconSize}" />${thumbnail?'':`<path d="M9 5h17" stroke="#fffef7" opacity=".45" stroke-width="2"/>`}</svg>`;
  }
  const scenes = [
    '<path fill="#e9debc" d="M0 57q44-22 140 3v30H0Z"/><path fill="#a9c5c2" d="M0 41q55 12 140 0v19Q63 45 0 70Z"/><circle cx="104" cy="22" r="10" fill="#dfc68c"/><path d="M70 54v-29l-20 24h39ZM70 25l17 19H70M13 35h18m-8 40h17"/>',
    '<path fill="#c9d3bb" d="m0 68 43-50 43 55 31-34 23 30v21H0Z"/><path fill="#99b09d" d="m20 66 14-29 13 29Zm59 3 15-38 15 38Z"/><path d="M34 66v14m60-11v13M55 78l12-17 13 17Zm12-17v17"/>',
    '<path fill="#d6cfb9" d="M0 70h140v20H0Z"/><path d="m68 10-18 63m18-63 20 63M57 50h24M53 63h32M59 40h17M65 21h7M61 73q8-20 17 0M13 65V43h22v22m65 0V35h23v30M7 73h126"/><path fill="#bdc9bb" d="M14 52h7v8h-7m13-8h6v8h-6m78-8h6v9h-6m10-9h6v9h-6"/>',
    '<path fill="#b7c8ca" d="M0 76 41 14l32 40 24-34 43 57Z"/><path fill="#f8f7ec" d="m25 38 16-24 18 23-12-5-7 7-6-8ZM82 42l15-22 14 19-9-4-4 9-7-8Z"/><path d="M6 78h129m-28-14 6-14 6 14m-6 0v13"/>',
    '<circle cx="107" cy="23" r="12" fill="#dfc48f"/><path fill="#d9c5a6" d="M0 66q30-40 67-16t73 11v29H0Z"/><path fill="#e8d7b8" d="M0 81q62-42 140-1v10H0Z"/><path d="m28 62 18-31 18 31Zm18-31v31m39 6 9-13 13 14"/>',
    '<path fill="#c7cfb6" d="M0 73q65-28 140-5v22H0Z"/><path fill="#c49e8b" d="M48 35h47v7H48Zm5 18h37v6H53Z"/><path d="M58 37v42m27-42v42M45 34q27 7 53 0M16 58l10-20m-5 10 13-1m-12-4-7-6"/><circle cx="24" cy="32" r="13" fill="#e2c5be"/><path d="M6 78h131"/>'
  ];
  root.SuitcaseArt={piece,scene:index=>`<g stroke="#6e7e70" stroke-width="1.4" fill="none">${scenes[index]}</g>`,palette};
})(window);
