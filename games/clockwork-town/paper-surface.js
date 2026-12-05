/* One tactile paper material, cut into live SVG shapes. All assets are local. */
(function(root){
  'use strict';
  let serial=0;
  const texture='./assets/embossed-paper.png';
  // Paper weights share the same upper-left light, but each has its own relief,
  // thickness and distance from the sheet below. Shared by all six chapters.
  const stocks={
    sky:{source:'cotton',scale:240,grain:.14,depth:0,shadow:[0,0,0,0]},
    distant:{source:'emboss',scale:245,grain:.32,depth:.35,shadow:[.5,1,.7,.13]},
    cotton:{source:'cotton',scale:235,grain:.24,depth:.35,shadow:[.5,1.3,.8,.15]},
    wall:{source:'emboss',scale:285,grain:.48,depth:.8,shadow:[1,2.4,1.4,.2]},
    card:{source:'emboss',scale:335,grain:.82,depth:1.9,shadow:[1.8,3.5,1.8,.27]},
    recess:{source:'emboss',scale:295,grain:.43,depth:.35,shadow:[.4,.7,.5,.1]},
    note:{source:'cotton',scale:265,grain:.21,depth:.3,shadow:[1.6,3.5,2.1,.23]},
    hero:{source:'emboss',scale:270,grain:.72,depth:1.1,shadow:[1.5,3,1.5,.29]},
    fabric:{source:'cotton',scale:175,grain:.36,depth:.6,shadow:[.8,2,1,.2]}
  };
  function stockDefs(prefix,embossTexture){
    const patterns=Object.entries(stocks).map(([name,stock])=>[0,29,73,137].map((angle,i)=>`<pattern id="${prefix}${name}-fiber${i?'-'+i:''}" width="${stock.scale}" height="${stock.scale}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><image href="${stock.source==='cotton'?texture:embossTexture}" width="${stock.scale}" height="${stock.scale}" preserveAspectRatio="none" ${stock.source==='emboss'?`filter="url(#${prefix}relief)"`:''}/></pattern>`).join('')).join('');
    const shadows=Object.entries(stocks).map(([name,{shadow:[dx,dy,blur,opacity]}])=>`<filter id="${prefix}lift-${name}" x="-25%" y="-25%" width="155%" height="165%" color-interpolation-filters="sRGB"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${blur}" flood-color="#66563e" flood-opacity="${opacity}"/></filter>`).join('');
    // The highlight exists only on edges facing the light, not around the silhouette.
    const edge=`<filter id="${prefix}edge-light" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx=".55" dy=".7" result="shift"/><feComposite in="SourceAlpha" in2="shift" operator="out" result="rim"/><feFlood flood-color="#fff7df" flood-opacity=".56" result="light"/><feComposite in="light" in2="rim" operator="in" result="litEdge"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="litEdge"/></feMerge></filter>`;
    return patterns+shadows+edge;
  }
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
  function defs(prefix='paper-',options={}){
    const size=options.scale||520,source=options.texture||texture;
    const patterns=(options.emboss?[0,29,73,137]:[0]).map((angle,i)=>`<pattern id="${prefix}fiber${i?'-'+i:''}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><image href="${source}" width="${size}" height="${size}" preserveAspectRatio="none" ${options.emboss?`filter="url(#${prefix}relief)"`:''}/></pattern>`).join('');
    const relief=options.emboss?`<filter id="${prefix}relief" color-interpolation-filters="sRGB"><feComponentTransfer>${['R','G','B'].map(c=>`<feFunc${c} type="linear" slope="2.1" intercept="-.68"/>`).join('')}</feComponentTransfer></filter>`:'';
    return `<defs>${relief}${patterns}${options.materials?stockDefs(prefix,source):''}<filter id="${prefix}lift" x="-25%" y="-25%" width="155%" height="165%" color-interpolation-filters="sRGB"><feDropShadow dx="1.5" dy="${options.emboss?4.5:4}" stdDeviation="${options.emboss?2.5:2.2}" flood-color="#66583d" flood-opacity="${options.emboss ? .31 : .28}"/></filter><filter id="${prefix}inset" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="1.4" stdDeviation=".7" flood-color="#fff5dc" flood-opacity=".85"/></filter></defs>`;
  }
  function cut(markup,prefix='paper-',options={}){
    let piece=0;
    return markup.replace(/<(path|rect|circle|ellipse|polygon)\b([^<>]*?)\/>/g,(whole,tag,attributes)=>{
      const fill=attributes.match(/\bfill="(#[a-f\d]{6})"/i);
      if(!fill||/\bopacity="0?\./.test(attributes))return whole;
      const radius=attributes.match(/\br="([\d.]+)"/),tiny=radius&&Number(radius[1])<5;
      const requestedStock=attributes.match(/\bdata-paper="([a-z]+)"/)?.[1]||options.stock||'card';
      const stockName=stocks[requestedStock]?requestedStock:'card',stock=options.materials?stocks[stockName]:null;
      const color=palette[fill[1].toLowerCase()]||fill[1];
      let base=attributes.replace(fill[0],`fill="${color}"`).replace(/\sfilter="[^"]*"/g,'');
      if(tiny)return `<${tag}${base}/>`;
      // Surface detail is clipped by the same vector outline, so it never covers
      // nearby targets or text. Small movements retain the exact interaction geometry.
      const variant=options.emboss||stock?(piece++%4):0;
      const grain=base.replace(/\bfill="[^"]*"/,`fill="url(#${prefix}${stock?stockName+'-':''}fiber${variant?'-'+variant:''})"`).replace(/\sstroke(?:-width|-opacity|-dasharray)?="[^"]*"/g,'');
      let thickness='';
      if(options.emboss||stock){
        // A real paper edge below each cutout, separate from its soft cast shadow.
        const shade='#'+color.slice(1).match(/../g).map(c=>Math.round(parseInt(c,16)*.78).toString(16).padStart(2,'0')).join('');
        const edge=base.replace(/\bfill="[^"]*"/,`fill="${shade}"`).replace(/\sstroke(?:-width|-opacity|-dasharray)?="[^"]*"/g,'');
        const depth=stock?stock.depth:1.6;
        if(depth)thickness=`<g transform="translate(${depth*.44} ${depth})"><${tag}${edge} stroke="none"/></g>`;
        base=base.replace(/\sstroke(?:-width|-opacity|-dasharray)?="[^"]*"/g,'')+(stock?' stroke="none"':' stroke="#fff2d7" stroke-opacity=".6" stroke-width=".9"');
      }
      if(!options.keepStroke)base=base.replace(/\bstroke="#[a-f\d]{6}"/i,'stroke="#f8efd8" stroke-opacity=".65"');
      const blend=stock?(stock.source==='emboss'?'soft-light':'multiply'):(options.emboss?'soft-light':'multiply');
      const face=`<${tag}${base}/><${tag}${grain} stroke="none" opacity="${stock?stock.grain:(options.grain??.66)}" style="mix-blend-mode:${blend}"/>`;
      return `<g class="paper-cut" ${stock?`data-stock="${stockName}"`:''} filter="url(#${prefix}lift${stock?'-'+stockName:''})">${thickness}${stock&&stock.depth?`<g filter="url(#${prefix}edge-light)">${face}</g>`:face}</g>`;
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
