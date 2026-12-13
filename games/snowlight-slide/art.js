(function(root){
  'use strict';
  const folder = 'assets/winter/';
  const files = { penguin:'chick', seed:'star', home:'cabin', pine:'pines' };
  function use(id,x,y,w,h=w,extra=''){
    return `<image href="${folder}${files[id] || id}.webp" x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
  }

  const defs = `<defs>
    <radialGradient id="glow">
      <stop stop-color="#fff7b1"/><stop offset=".55" stop-color="#ffe59a" stop-opacity=".72"/>
      <stop offset="1" stop-color="#ffde86" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="shadow">
      <stop stop-color="#456575" stop-opacity=".34"/><stop offset="1" stop-color="#456575" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="pond"><rect x="68" y="70" width="544" height="544" rx="19"/></clipPath>
  </defs>`;

  function scenery(n){
    let lines='';
    for(let i=1;i<n;i++){
      const offset=i*544/n, x=68+offset, y=70+offset;
      lines+=`M${x} 70q-1 130 0 272t0 272M68 ${y}q133 1 272 0t272 0`;
    }
    return `<g aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
      <path fill="#a5b9bc" opacity=".52" transform="translate(-1 5)" d="M50 107Q46 53 101 56L577 54Q634 48 629 113L630 579Q635 633 579 630L104 632Q42 635 50 572Z"/>
      <path fill="#fffdf7" stroke="#b7c5c6" stroke-width="1.3" d="M49 119Q43 69 76 61Q98 45 162 56Q223 50 294 55Q373 50 422 54Q500 47 562 54Q625 43 628 100Q633 166 629 226L630 432Q627 502 631 564Q639 625 591 627Q557 636 490 629Q413 636 340 629Q279 636 190 629Q138 636 96 630Q42 628 50 571Q45 496 51 423Q47 340 50 284Q46 211 49 119Z"/>
      <g clip-path="url(#pond)">
        <rect x="68" y="70" width="544" height="544" fill="#d4e9ed"/>
        ${use('ice',68,70,544,544,'opacity=".78"')}
        <path d="${lines}" fill="none" stroke="#fff" opacity=".65" stroke-width="1.6" transform="translate(1 1)"/>
        <path d="${lines}" fill="none" stroke="#688f9f" opacity=".52" stroke-width="1.15"/>
        <rect x="69" y="71" width="542" height="542" rx="18" stroke="#fff" stroke-width="6" opacity=".55" fill="none"/>
      </g>
      <rect x="68" y="70" width="544" height="544" rx="19" fill="none" stroke="#7fa5b1" stroke-width="1.6"/>
      <path d="M112 61q35-5 72-1m7 0 12 1m213 0q35-4 62-2M58 163q-3 14-2 32m3 284q-2 38-1 53M621 210q2 37 0 60m-1 121v31M106 621q26 4 53 1m185 2 61-2m86 1 18-1" fill="none" stroke="#c2d4da" stroke-width="1.5"/>
      ${use('pine',36,38,58,55)}
      ${use('berries',592,46,50,40)}
      ${use('berries',37,597,52,43)}
      <g transform="translate(680 0) scale(-1 1)">${use('pine',36,582,58,55)}</g>
    </g>`;
  }

  function piece(type,x,y,c){
    if(type==='seed') return `<circle cx="${x}" cy="${y}" r="${c*.47}" fill="url(#glow)"/>
      ${use('seed',x-c*.34,y-c*.4,c*.68,c*.74)}`;
    const size=c*({home:.88,rock:.81,snow:.88,cave:.89})[type];
    return `<ellipse cx="${x}" cy="${y+c*.27}" rx="${size*.57}" ry="${c*.13}" fill="url(#shadow)"/>
      ${use(type,x-size/2,y-size/2,size)}`;
  }

  function vignette(won=false){
    return `<path d="M8 106Q47 88 84 97Q122 78 158 92Q242 78 312 105Q291 124 215 119Q170 135 93 118Q17 120 8 106" fill="#dee9ec"/>
      <path d="M12 105Q67 85 121 101Q234 79 307 105Q210 100 164 115Q58 116 12 105" fill="#fcfdff"/>
      ${use('pine',202,12,98,94)}
      ${use('pine',34,46,57,54)}
      <circle cx="183" cy="74" r="66" fill="url(#glow)"/>
      ${use('home',148,21,98,90)}
      ${use('berries',242,77,45,36)}
      <path d="M32 110Q67 122 106 108T162 102" stroke="#91a3ab" fill="none" stroke-dasharray="2 7" stroke-width="3" stroke-linecap="round"/>
      ${won ? use('penguin',91,38,88,87) : use('seed',85,22,58,69)}
      <path d="M59 29v10m-5-5h10m200-22v8m-4-4h8m-112-6v8m-4-4h8" stroke="#d59a46" stroke-width="1.6" stroke-linecap="round"/>`;
  }

  root.SnowArt={defs,use,scenery,piece,vignette};
})(typeof window==='object'?window:globalThis);
