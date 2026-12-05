/* One tactile paper material, cut into live SVG shapes. All assets are local. */
(function(root){
  'use strict';
  let serial=0;
  const texture='./assets/embossed-paper.png';
  const palette={
    '#fffdf5':'#f5ead3','#f8f6eb':'#fff1d7','#e8e7d7':'#dfd3b7','#e8e6d2':'#e8d7b6',
    '#e4e2cc':'#d9c9a9','#dce2cf':'#b7c7af','#e2e5d3':'#b3c19b','#dfe4d1':'#b5c39e',
    '#dbe2cc':'#b4c39c','#e0e6d3':'#bdc99e','#e7eddf':'#c0d3c3','#e2dfca':'#d5c4a5',
    '#d1d9c1':'#87a081','#e4e6d4':'#b7c79f','#c6d1b3':'#a5b47f','#b9c4aa':'#96a77c',
    '#edf0df':'#f4ecd7','#a5b6bd':'#83a7b1','#c4d0b5':'#a3b590','#cbd3bb':'#a0b18e',
    '#b8c9b4':'#90afa0','#c9dcd5':'#91b6ba','#a9c9c4':'#75a7ae','#b8c9b8':'#9bb4a1',
    '#c1cdb3':'#91a783','#d5ddc6':'#b7c49d','#d1d8bd':'#c2b58f','#bac6a7':'#93a47d',
    '#d6dec5':'#b3c497','#c7b58d':'#c2a073','#cbb28c':'#c6a17a','#c4b692':'#bc9a72',
    '#d6c69f':'#d4b686','#c7d1ad':'#9eaf7f','#bf8d78':'#bf8266','#b2c2aa':'#a7b18b'
  };
  function defs(prefix='paper-'){
    return `<defs><pattern id="${prefix}fiber" width="520" height="520" patternUnits="userSpaceOnUse"><image href="${texture}" width="520" height="520" preserveAspectRatio="none"/></pattern><filter id="${prefix}lift" x="-25%" y="-25%" width="155%" height="165%" color-interpolation-filters="sRGB"><feDropShadow dx="1.5" dy="4" stdDeviation="2.2" flood-color="#66583d" flood-opacity=".28"/></filter><filter id="${prefix}inset" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="1.4" stdDeviation=".7" flood-color="#fff5dc" flood-opacity=".85"/></filter></defs>`;
  }
  function cut(markup,prefix='paper-'){
    return markup.replace(/<(path|rect|circle|ellipse|polygon)\b([^<>]*?)\/>/g,(whole,tag,attributes)=>{
      const fill=attributes.match(/\bfill="(#[a-f\d]{6})"/i);
      if(!fill||/\bopacity="0?\./.test(attributes))return whole;
      const radius=attributes.match(/\br="([\d.]+)"/),tiny=radius&&Number(radius[1])<5;
      const color=palette[fill[1].toLowerCase()]||fill[1];
      let base=attributes.replace(fill[0],`fill="${color}"`).replace(/\sfilter="[^"]*"/g,'');
      if(tiny)return `<${tag}${base}/>`;
      // Surface detail is clipped by the same vector outline, so it never covers
      // nearby targets or text. Small movements retain the exact interaction geometry.
      const grain=base.replace(/\bfill="[^"]*"/,`fill="url(#${prefix}fiber)"`).replace(/\sstroke(?:-width|-opacity|-dasharray)?="[^"]*"/g,'');
      base=base.replace(/\bstroke="#[a-f\d]{6}"/i,'stroke="#f8efd8" stroke-opacity=".65"');
      return `<g class="paper-cut" filter="url(#${prefix}lift)"><${tag}${base}/><${tag}${grain} stroke="none" opacity=".66" style="mix-blend-mode:multiply"/></g>`;
    });
  }
  function svg(markup,viewBox,classes=''){
    const prefix=`cut-${++serial}-`;
    return `<svg class="paper-illustration ${classes}" viewBox="${viewBox}" fill="none" stroke-width="1.5" aria-hidden="true">${defs(prefix)}${cut(markup,prefix)}</svg>`;
  }
  function decorate(markup){
    const prefix=`cut-${++serial}-`;
    return markup.replace(/(<svg\b[^>]*>)([\s\S]*)(<\/svg>)$/,(_,open,body,close)=>open+defs(prefix)+cut(body,prefix)+close);
  }
  function pipe(mask){
    const prefix=`cut-${++serial}-`,d=[[1,50,0],[2,100,50],[4,50,100],[8,0,50]].filter(([bit])=>mask&bit).map(([,x,y])=>`M50 50L${x} ${y}`).join(' ');
    return `<svg class="paper-illustration paper-pipe" viewBox="0 0 100 100" aria-hidden="true">${defs(prefix)}<g filter="url(#${prefix}lift)" fill="none"><path d="${d}" stroke="#788d64" stroke-width="25"/><path d="${d}" stroke="#bed09f" stroke-width="19"/><path d="${d}" stroke="url(#${prefix}fiber)" stroke-width="19" opacity=".64" style="mix-blend-mode:multiply"/></g>${cut('<circle cx="50" cy="50" r="9" fill="#d8c59b" stroke="#f8edd7"/><circle cx="50" cy="50" r="3" fill="#85956d"/>',prefix)}</svg>`;
  }
  function backdrop(){
    return `<g class="paper-diorama" pointer-events="none">${cut('<path d="M46 543V184Q50 79 193 78H799Q945 80 950 184V544Q723 597 488 583 234 598 46 543Z" fill="#dfd3b7"/><path d="M61 531V190Q64 96 196 94H796Q929 97 934 190V531Q710 582 488 569 248 583 61 531Z" fill="#f6ead2"/><path d="M80 511V196Q82 115 201 112H791Q913 115 914 196V511Q693 561 490 551 266 565 80 511Z" fill="#ced8cc"/>')}<path d="M90 496Q239 402 394 468 533 385 688 457 802 400 912 499V548H90Z" fill="#aabda0"/><path d="M80 511Q284 457 479 508 699 451 918 514V557H80Z" fill="#c0caa5"/></g>`;
  }
  const api={texture,defs,cut,svg,decorate,pipe,backdrop};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ClockworkPaper=api;
})(typeof window!=='undefined'?window:globalThis);
