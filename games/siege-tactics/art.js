/* Small line drawings and the shared 4 × 3 pencil atlas. */
window.SiegeArt = (() => {
  'use strict';
  const paths = {
    back:'M20 12H4m7-7-7 7 7 7',
    map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
    book:'M12 6Q8 3 2 4.5v14Q8 17 12 20q4-3 10-1.5v-14Q16 3 12 6Zm0 0v14M5 9l4 1m-4 3 4 1',
    undo:'M9 5 3 11l6 6M4 11h10q7 0 7 7',
    flag:'M5 21 5.5 3q4-2 8 .5Q17 5 21 3l-1 10q-4 2-8 0t-6.5 0',
    bag:'M9 7V4h6v3M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2ZM12 10.5v6m-3-3h6',
    clock:'M12 3a9 9 0 1 0 .1 0ZM12 7v5l4 2',
    restart:'M4 9a8.5 8.5 0 1 1 1 8M4 3v6h6',
    close:'M6 6l12 12M6 18 18 6',
    lock:'M6 10h12q1 0 1 2v7q0 2-2 2H7q-2 0-2-2v-7q0-2 1-2ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
    next:'M4 12h15m-6-6 6 6-6 6',
    check:'m5 12 5 5L20 6',
    heart:'M12 20Q1 13 3 7q3-6 9 0 6-6 9 0 2 6-9 13Z',
    range:'M12 4a8 8 0 1 0 .1 0ZM12 1v6m0 10v6M1 12h6m10 0h6',
    ammo:'M3 7h18v13H3zM3 11h18M8 7v13m8-13v13M8 7V4h8v3'
  };
  function icon(name) {
    return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
  }
  function sprite(n) {
    return '<i aria-hidden="true" class="sprite" style="background-position:'+
      n%4*100/3+'% '+Math.floor(n/4)*50+'%"></i>';
  }
  function piece(u) {
    if (u.type==='i') return '<img alt="" src="'+(u.side==='p'?'scout':'rival')+'.webp">';
    return '<span class="vehicle '+u.side+'">'+sprite(u.type==='t'?8:9)+'</span>';
  }
  function site(s) {
    if (!s.owner) return '<img alt="" src="flag.webp">';
    return s.hq ? sprite(6) : '<img class="claimed" alt="" src="flag.webp">';
  }
  const tufts = [
    'M9 36l-1-4m4 4 2-6m2 6 2-2',
    'M31 16l-2-3m5 3 1-5m2 5 3-2',
    'M19 30l-1-4m4 4 1-3m5 3h1'
  ];
  function terrain(code,x=0,y=0) {
    if (code==='f') return '<img alt="" src="pines.webp">';
    if (code==='h') return sprite(2);
    if (code==='#') return sprite(7);
    if (code==='=') return sprite(1);
    const seed=(x*47+y*27+x*x*7+y*y*9+x*y*3)%17;
    if (code==='.' && seed>5) return '';
    const d=code==='~'?
      'M6 11q4-3 9 0t9 0m-7 16q5-3 10 0t10 0M6 39q5-3 9 0m18-22q3-2 7 0':
      tufts[seed%3];
    return '<svg aria-hidden="true" viewBox="0 0 48 48"><path d="'+d+'"/></svg>';
  }
  return {icon,sprite,piece,site,terrain};
})();

