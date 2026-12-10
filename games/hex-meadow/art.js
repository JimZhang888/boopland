/* Original pencil-and-gouache miniatures. Geometry is shared with the rules. */
(function (root) {
  'use strict';
  const R = 58, Y = .79;
  const vertices = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * R, Math.sin(i * Math.PI / 3) * R * Y]);
  const point = p => p.map(n => n.toFixed(2)).join(',');
  const hex = vertices.map(point).join(' ');
  const colors = { m: '#dce3bc', f: '#abc39b', v: '#e9ddbd', w: '#91bec2' };
  const position = (q, r) => [R * 1.5 * q, Math.sqrt(3) * R * Y * (r + q / 2)];
  function tree(x, y, s = 1, shade = 0) {
    const leaf = ['#7f9d76', '#a0b186', '#628a79', '#8aa584'][shade % 4];
    const crown = shade % 3 === 1
      ? '<path d="M-4-10c-14 0-13-13-7-15-4-10 5-16 11-11 8-7 17 4 12 10 9 10-1 19-8 16Z"/>'
      : '<path d="m-12-9 7-11-4 1 7-12-2 1 5-10 6 12-3-1 8 12-4-1 7 10-10 2Z"/>';
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="3" cx="3" rx="12" ry="3.8" fill="#536c58" opacity=".13"/><path d="M0 3 1-27" stroke="#74735a" stroke-width="2"/><g fill="${leaf}" stroke="#58735e" stroke-width=".85" stroke-linejoin="round">${crown}</g><path d="m1-29 0 21m-6-11 6 5 5-5m-9-6 4 4" fill="none" stroke="#dbe3b5" stroke-width=".75" opacity=".65"/><path d="m-8-9 6 2 10-2" fill="none" stroke="#55795f" stroke-width=".65"/></g>`;
  }
  function house(x, y, s = 1, shade = 0) {
    const roof = ['#b78870', '#a47769', '#bc9778'][shade % 3];
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="3" cy="5" rx="18" ry="4" fill="#73694f" opacity=".12"/><path d="m-13-10 13-7 15 8v15L1 12-13 5Z" fill="#f9efd6" stroke="#8b816b" stroke-width=".8"/><path d="M1-6 15-9V6L1 12Z" fill="#e2d5b4"/><path d="m-17-11 11-15 17 1 8 15-18 5Z" fill="${roof}" stroke="#826c5d" stroke-width="1"/><path d="m-6-25 7 20m-12-11 25-3m-23 8 25-3" fill="none" stroke="#ead5b5" stroke-width=".7" opacity=".6"/><path d="M6 9V0l5-2v9" fill="#737b65" stroke="#8b816b" stroke-width=".7"/><path d="m-9-6 5 2v5l-5-2Z" fill="#8eafb0" stroke="#8b816b" stroke-width=".7"/><path d="m-7-5 0 4m-2-2 5 2" stroke="#eee7d1" stroke-width=".5"/><path d="m9-21 0-9 4 1v11" fill="#e2d5b4" stroke="#8b816b" stroke-width=".7"/><path d="m8-30 6 1" stroke="#826c5d"/><path d="m-12 6 5 2m3 1 3 1" stroke="#b6aa8c"/><path d="m-11 2 0-2m2 3V0" stroke="#82916b"/><circle cx="-11" cy="-1" r="1.4" fill="#c69b83"/></g>`;
  }
  function windmill(x,y,s=1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="4" rx="14" ry="4" fill="#8a8265" opacity=".12"/><path d="m-9 4 3-30h10L9 4Z" fill="#eee5cc" stroke="#8c8870"/><path d="m-9-25 9-10 8 10Z" fill="#af8b72" stroke="#8c7864"/><path d="M-2 4V-3h4v7" fill="#888d73"/><g stroke="#8b826b" fill="#e8d9b6" stroke-width=".8"><path d="m0-21-15-14-4 5 19 9 15 14 4-5Zm0 0 14-15-5-4-9 19-14 15 5 4Z"/></g><circle cy="-21" r="2" fill="#8e8166"/></g>`;
  }
  function sheep(x,y,s=1) { return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 2v3m6-3v3" stroke="#8a8a74" stroke-width="1.1"/><path d="M-5 0q-1-4 3-4 3-3 5 0 5 0 3 4-1 4-6 3-5 1-5-3Z" fill="#faf7e6" stroke="#a3a78d" stroke-width=".7"/><ellipse cx="6" cy="1" rx="2" ry="2.6" fill="#8b8a75"/></g>`; }
  function fence(x,y) { return `<path d="m${x} ${y} 24 8m-24-12v9m8-7v10m8-7v10m8-7v9" fill="none" stroke="#a59672" stroke-width="1.2" stroke-linecap="round"/>`; }
  function art(tile) {
    const seed = Math.abs(tile.variant || 0);
    let out = `<polygon points="${hex}" transform="translate(1 8)" fill="#64755b" opacity=".09"/><polygon points="${hex}" transform="translate(0 5)" fill="#c5c9a6" stroke="#97a181" stroke-width=".8"/><polygon points="${hex}" fill="${colors.m}"/>`;
    tile.edges.forEach((edge, i) => {
      if (edge === 'm' || edge === 'w') return;
      out += `<path d="M-2 2 Q${point(vertices[i].map(n=>n*.4))} ${point(vertices[i])}L${point(vertices[(i+1)%6])}Q${point(vertices[(i+1)%6].map(n=>n*.35))} -2 2Z" fill="${colors[edge]}"/>`;
    });
    out += `<polygon points="${hex}" fill="url(#terrain-grain)"/><path d="M-53 1-27-36 26-36" fill="none" stroke="#f2f0d3" stroke-width="1.2" opacity=".6"/>`;
    for (let j=0;j<9;j++) {
      const x = ((seed*(j+3)*13+j*19)%78)-39, y = ((seed*(j+8)*7+j*11)%44)-22;
      out += `<path d="m${x} ${y} 1-3 2 3m2-1 2-2" fill="none" stroke="#9ca77a" stroke-width=".65" opacity=".7"/>`;
    }
    if (tile.edges.includes('w')) {
      const paths = tile.edges.map((e,i)=> {
        if(e!=='w')return '';const a=vertices[i],b=vertices[(i+1)%6],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
        return `M${x} ${y}Q${x*.45} ${y*.4+4} 0 0`;
      }).join(' ');
      out += `<path d="${paths}" fill="none" stroke="#ece2c2" stroke-width="22"/><path d="${paths}" fill="none" stroke="#7eaaa9" stroke-width="17"/><path d="${paths}" fill="none" stroke="#a5c9c6" stroke-width="13"/><path class="water-glint" d="${paths}" fill="none" stroke="#e1eadd" stroke-width="1.1" stroke-dasharray="7 13"/><path d="M-9 1h8m5 4h9m-4-8h5" stroke="#e4eddf" stroke-width="1"/>`;
      out += tree(-30,6,.68,seed)+`<g stroke="#8b9f76" stroke-width="1" fill="none"><path d="M23 13v-8m3 9 2-6m-8 4-2-5"/><path d="M22 4h2m3 3h2" stroke="#ac9472" stroke-width="2"/></g><ellipse cx="-18" cy="18" rx="3.5" ry="1.8" fill="#b4b89c"/>`;
      if(seed%3===0)out += '<path d="m-7-13 18 20m-21-17 18 20" stroke="#b19c75" stroke-width="4"/><path d="m-9-12 18 20m-20-18 18 20" stroke="#e9d6b0" stroke-width="1"/><path d="m-9-16 18 20m-25-13 18 20" stroke="#837d60" stroke-width="1.3"/>';
      else out += '<g transform="translate(8 -4) rotate(20)"><path d="m-6 0 12 0-3 4h-5Z" fill="#ad9071" stroke="#7f816b" stroke-width=".7"/><path d="M0-7v8m0-8 4 6H0" fill="#f4ebd3" stroke="#8d947c" stroke-width=".6"/></g>';
    } else {
      const items=[];
      tile.edges.forEach((edge,i)=>{
        const angle=(i+.5)*Math.PI/3,x=Math.cos(angle)*30,y=Math.sin(angle)*24;
        if(edge==='f')items.push({y,svg:tree(x.toFixed(1),y.toFixed(1),.74+(i%2)*.13,i+seed)});
        if(edge==='v'&&i%2===0)items.push({y,svg:house(x.toFixed(1),y.toFixed(1),.67,i+seed)});
        if(edge==='v'){const a=vertices[i],b=vertices[(i+1)%6];out+=`<path d="M${(a[0]+b[0])/2} ${(a[1]+b[1])/2}Q8 8 0 2" stroke="#f3ead1" stroke-width="5" fill="none"/>`;}
      });
      if(tile.type==='forest') {
        items.push({y:3,svg:tree(-1,3,1.06,seed+2)});
        out += '<path d="m-7 22 10 3" stroke="#967f60" stroke-width="4" stroke-linecap="round"/><path d="m-8 20 10 3" stroke="#c4ad85" stroke-width="1"/><path d="M18 19v3m4-5v3" stroke="#e8dcc0"/><path d="M15 19q3-6 6 0m-2-2q3-5 5 0" fill="#bf9781"/>';
      }
      if(tile.type==='village') {
        items.push({y:5,svg:house(-2,5,.96,seed)});
        items.push({y:21,svg:tree(-26,21,.57,1)});
        out+=fence(10,22)+'<path d="m24-16 0 6m-3-3h6" stroke="#8b9879"/><circle cx="24" cy="-17" r="2" fill="#c49d7d"/>';
      }
      if(tile.type==='meadow') {
        out+='<path d="m-19-15 29-5 20 24-29 11-20-12Z" fill="#dfce93" stroke="#b8ae7f" stroke-width=".8"/><path d="m-16-12 19 22m-13-24 19 22M-3-15 18 7M4-16 24 4" stroke="#b8a36b" stroke-width="1.4"/><path d="m-12-13 19 21m-12-22 19 21" stroke="#f4e6b5" stroke-width="1"/>';
        items.push({y:7,svg:seed%3===0?windmill(-21,7,.9):tree(-27,8,.8,1)});
        items.push({y:22,svg:sheep(11,22,.8)+sheep(23,18,.7)});
        out+=fence(-17,24);
      }
      items.sort((a,b)=>a.y-b.y).forEach(item=>{out+=item.svg;});
    }
    out += `<polygon points="${hex}" fill="none" stroke="#8e9d7d" stroke-width=".85" stroke-linejoin="round"/><path d="M-29 40 0 40m30-3 19-24" fill="none" stroke="#eef0d2" stroke-width=".7" opacity=".7"/>`;
    return out;
  }
  const defs='<pattern id="terrain-grain" width="13" height="11" patternUnits="userSpaceOnUse"><path d="m1 4 3-1m4 5 2-1m0-5 1-1" stroke="#748161" stroke-width=".45" opacity=".23"/><circle cx="4" cy="8" r=".5" fill="#f9f5db" opacity=".7"/></pattern>';
  function preview(tile){return `<svg viewBox="-65 -67 130 122" aria-hidden="true"><defs>${defs}</defs>${art(tile)}</svg>`;}
  function postcard(cells,title,subtitle) {
    const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
    const points=cells.map(c=>position(c.q,c.r)),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const left=Math.min(...xs)-65,right=Math.max(...xs)+65,top=Math.min(...ys)-78,bottom=Math.max(...ys)+60;
    const scale=Math.min(1020/(right-left),610/(bottom-top),2.2),cx=(left+right)/2,cy=(top+bottom)/2;
    const landscape=[...cells].sort((a,b)=>position(a.q,a.r)[1]-position(b.q,b.r)[1]).map(cell=>`<g transform="translate(${position(cell.q,cell.r).join(' ')})">${art(cell)}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><defs>${defs}</defs><rect width="1200" height="900" fill="#f5f3eb"/><rect x="26" y="26" width="1148" height="848" rx="8" fill="#fffdf4" stroke="#c7ccb7"/><rect x="40" y="40" width="1120" height="820" fill="url(#terrain-grain)" opacity=".4"/><path d="M65 118H1135M65 780H1135" stroke="#d8dccd"/><g font-family="KaiTi,STKaiti,Georgia,serif" fill="#4c6048" text-anchor="middle"><text x="600" y="88" font-size="34">${escape(title)}</text><text x="600" y="822" font-size="20">${escape(subtitle)}</text></g><g transform="translate(${600-cx*scale} ${448-cy*scale}) scale(${scale})">${landscape}</g><text x="600" y="852" text-anchor="middle" font-family="Georgia,serif" letter-spacing="4" font-size="10" fill="#8c967f">BOOPLAND · HEX MEADOW</text></svg>`;
  }
  const api={R,Y,vertices,hex,colors,position,art,defs,preview,tree,house,windmill,postcard};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HexArt=api;
})(typeof window!=='undefined'?window:globalThis);
