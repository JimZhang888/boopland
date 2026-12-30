'use strict';
// The frog has already used one visit on its current pad.
// A move consumes the destination; the occupied pad is drawn until take-off.
const Pond = (() => {
  const dirs = [[1,0],[0,1],[-1,0],[0,-1]];
  function start(pattern) {
    const tiles = pattern.replaceAll('/', '');
    return {pattern, w:pattern.indexOf('/'), pos:tiles.indexOf('S'),
      tiles:tiles.replace('S','.'), left:tiles.replace(/[.SFAB]/g,'').length
        + tiles.split('2').length - 1 + Number(tiles.includes('A')) + Number(tiles.includes('B'))};
  }
  function moves({w,pos,tiles,left,pattern,sprung},leap=false) {
    const list = [];
    const forced = '>v<^'.indexOf(pattern.replaceAll('/','')[pos]);
    for (let d=0; d<4; d++) {
      if (forced>=0 && forced!==d) continue;
      const [dx,dy] = dirs[d];
      let skip=leap;
      let x=pos%w+dx, y=Math.floor(pos/w)+dy;
      for (; x>=0 && x<w && y>=0 && y*w<tiles.length; x+=dx,y+=dy) {
        const i=y*w+x;
        if (tiles[i]==='.') continue;
        if (skip) {
          if (sprung || tiles[i]==='F') break;
          skip=false;
          continue;
        }
        if (tiles[i]!=='F' || left===0) list.push(i);
        break;
      }
    }
    return list;
  }
  function jump(state,to,leap=false) {
    let {tiles,left}=state;
    const kind=tiles[to];
    const portal=kind==='A'||kind==='B';
    const pos=portal ? (tiles.indexOf(kind)===to?tiles.lastIndexOf(kind):tiles.indexOf(kind)) : to;
    tiles=portal ? tiles.replaceAll(kind,'.') : tiles.slice(0,to)+(kind==='2'?'o':'.')+tiles.slice(to+1);
    return {...state,...(leap?{sprung:true}:{}),pos,tiles,left:left-(kind==='F'?0:1)};
  }
  function route(state, dead = new Set()) {
    if (!state.tiles.includes('F')) return [];
    const key=state.tiles+state.pos;
    if (dead.has(key)) return null;
    for (const to of moves(state)) {
      const rest=route(jump(state,to),dead);
      if (rest) return [to,...rest];
    }
    dead.add(key);
    return null;
  }
  return {start,moves,jump,route,dirs};
})();
