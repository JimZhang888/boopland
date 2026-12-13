(() => {
  'use strict';

  const source = type => 'assets/gear/' + type + '.webp';
  function icon(type) {
    return '<img class="item-icon" src="' + source(type) + '" width="152" height="152" alt="" draggable="false">';
  }

  // Both backpacks share the same 48-unit grid. Keep the handle outside its hit area.
  function satchel(id) {
    const rim = 'M20 3 Q102 2 158 3 L290 3 Q310 3 310 22 L309.5 242 Q310 261 290 261 L22 261 Q2 261 2 242 L2.5 22 Q2 3 20 3Z';
    const handle = 'M117 7 Q118 -11 131 -11 H181 Q193 -11 195 7';
    return `<defs>
      <linearGradient id="${id}-leather" x2="0" y2="1">
        <stop stop-color="#f4c47d"/><stop offset=".5" stop-color="#dea264"/><stop offset="1" stop-color="#c6864c"/>
      </linearGradient>
      <linearGradient id="${id}-lining" x2=".22" y2="1">
        <stop stop-color="#efdbb4"/><stop offset=".52" stop-color="#f9edce"/><stop offset="1" stop-color="#efd9b3"/>
      </linearGradient>
      <pattern id="${id}-weave" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 1h5m-5 2.6h5M1.5 0v5M4 0v5" stroke="#845633" stroke-width=".4" opacity=".08"/>
        <path d="M0 2h5M3 0v5" stroke="white" stroke-width=".5" opacity=".16"/>
      </pattern>
    </defs>
    <g fill="none" stroke-linecap="round">
      <path d="${handle}" stroke="#99683c" stroke-width="12"/>
      <path d="${handle}" stroke="url(#${id}-leather)" stroke-width="10"/>
      <path d="${handle}" stroke="#fff3c9" stroke-width="1.3" stroke-dasharray="2 2.8"/>
      <path d="${rim}" fill="#a06d43" transform="translate(0 1.6)" stroke="#8a613d"/>
      <path d="${rim}" fill="url(#${id}-leather)" stroke="#996b41"/>
      <path d="${rim}" fill="url(#${id}-weave)"/>
      <rect x="5.5" y="6" width="301" height="252" rx="15" stroke="#ac7641" stroke-width=".7"/>
      <rect x="7" y="7.2" width="298" height="249" rx="14" stroke="#fff3cc" stroke-dasharray="2.3 2.6" stroke-width="1.25"/>
      <rect x="11" y="11" width="290" height="242" rx="9" fill="url(#${id}-lining)" stroke="#a17044" stroke-width="1.45"/>
      <rect x="12" y="12" width="288" height="240" rx="8" fill="url(#${id}-weave)"/>
      ${[11,301].flatMap(x=>[11,253].map(y=>`<g transform="translate(${x} ${y})">
        <circle r="2.7" fill="#d19b47" stroke="#966331" stroke-width=".8"/>
        <path d="M-1.5 0q.3-1.5 1.7-1.5" stroke="#fff6cc"/></g>`)).join('')}
    </g>`;
  }

  // Follow the exposed edges clockwise. Rounding one continuous contour preserves
  // the empty corners of L, T and bow shapes when a neighbouring piece fits there.
  function outline(cells) {
    const edges = new Map();
    for (const [x,y] of cells) {
      const corners = [[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
      corners.forEach((a,i)=>{
        const b = corners[(i+1)%4];
        if (!edges.delete(b+'-'+a)) edges.set(a+'-'+b, [a,b]);
      });
    }
    const next = new Map([...edges.values()].map(([a,b])=>[String(a),b]));
    let v = edges.values().next().value[0];
    const points = Array.from({length:edges.size},()=>v=next.get(String(v)));
    let path = '';
    points.forEach(([x,y],i)=>{
      const [ax,ay] = points[(i+points.length-1)%points.length], [bx,by] = points[(i+1)%points.length];
      const dx=x-ax, dy=y-ay, ex=bx-x, ey=by-y;
      if (dx===ex && dy===ey) return;
      const cx=12+x*48-1.6*(dy+ey), cy=12+y*48+1.6*(dx+ex);
      path += `${path?'L':'M'}${cx-dx*5} ${cy-dy*5} Q${cx} ${cy} ${cx+ex*5} ${cy+ey*5}`;
    });
    return path+'Z';
  }

  // Rotate diagonal drawings into the long axis of their pockets. Bows use the
  // uninterrupted column, keeping the cell inside their curve available.
  const fitted = {
    knife:[-25,60], flintblade:[-25,60], staff:[-32,88], emberstaff:[-36,87],
    spear:[-39,89], bow:[144,76], windbow:[144,80], hammer:[-27,75,6,-3], trailmaul:[-30,75,4,-3]
  };
  function piece(item,cells,color,id) {
    const xs=cells.map(c=>c[0]), ys=cells.map(c=>c[1]);
    const w=Math.max(...xs)-Math.min(...xs)+1, h=Math.max(...ys)-Math.min(...ys)+1;
    const midX=(Math.min(...xs)+Math.max(...xs))/2, midY=(Math.min(...ys)+Math.max(...ys))/2;
    const dist=([x,y])=>Math.abs(x-midX)+Math.abs(y-midY);
    const [x,y]=w*h===cells.length || cells.length===4?[midX,midY]:cells.reduce((a,b)=>dist(a)<=dist(b)?a:b);
    const cx=36+x*48, cy=36+y*48, path=outline(cells);
    const [angle,size,dx=0,dy=0]=fitted[item.type] || [0,w*h===4 && cells.length===4?86:42];
    const turn=fitted[item.type]?90*item.rot:0;
    return `<path d="${path}" fill="${color}" class="piece-base"/>
      <path d="${path}" fill="url(#${id}-weave)" class="piece-edge"/>
      <image class="pocket-art" href="${source(item.type)}" x="${cx-size/2}" y="${cy-size/2}" width="${size}" height="${size}" transform="rotate(${turn} ${cx} ${cy}) translate(${dx} ${dy}) rotate(${angle} ${cx} ${cy})" pointer-events="none"/>`;
  }

  window.FrontierArt = { source, icon, satchel, piece };
})();
