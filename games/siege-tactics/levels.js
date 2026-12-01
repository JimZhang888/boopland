(function (root, factory) {
  'use strict';
  const levels = factory();
  if (typeof module === 'object' && module.exports) module.exports = levels;
  else root.SiegeLevels = levels;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  // Original 9 × 7 maps. Terrain: . meadow, f forest, h hill, ~ river, = bridge, # rock.
  const maps = [
    ['.........','...f.f...','.........','..f...f..','.........','...f.f...','.........'],
    ['....~....','..f.~.f..','....=....','....~....','....=....','..f.~.f..','....~....'],
    ['.........','...hh....','..f..f...','...##....','..f..f...','....hh...','.........'],
    ['.........','..f...f..','...h.h...','.........','...h.h...','..f...f..','.........'],
    ['....#....','..f.#.f..','.........','..h...h..','.........','..f.#.f..','....#....'],
    ['..~...~..','..=.f.=..','..~...~..','..=...=..','..~...~..','..=.f.=..','..~...~..'],
    ['.........','.f.h.h.f.','..f...f..','....h....','..f...f..','.f.h.h.f.','.........'],
    ['...#.#...','..f...f..','.........','..h.#.h..','.........','..f...f..','...#.#...'],
    ['....~....','..f.=.h..','....~....','....=....','....~....','..h.=.f..','....~....'],
    ['.........','..h.f.h..','...#.#...','.........','...#.#...','..h.f.h..','.........'],
    ['..f...f..','....h....','..~.=.~..','..=...=..','..~.=.~..','....h....','..f...f..'],
    ['....#....','..f...f..','...h.h...','.........','...h.h...','..f...f..','....#....']
  ];
  const missions = ['assault','assault','assault','control','defend','assault','control','assault','defend','control','assault','control'];
  const roster = [
    ['i','i'], ['i','i','t'], ['i','t','a'], ['i','i','t'],
    ['i','i','t','a'], ['i','i','t','a'], ['i','i','t','a'], ['i','t','t','a'],
    ['i','i','t','a'], ['i','i','t','t','a'], ['i','i','t','a','a'], ['i','i','t','t','a','a']
  ];
  const opposition = [
    ['i','i'], ['i','i','t'], ['i','t','a'], ['i','i','t'],
    ['i','i','t','a'], ['i','i','t','a'], ['i','i','t','t'], ['i','i','t','a'],
    ['i','i','t','t','a'], ['i','i','t','t','a'], ['i','i','t','t','a'], ['i','i','t','t','a','a']
  ];
  const startP = [[0,3],[1,4],[1,2],[0,5],[0,1],[1,6]];
  const startA = [[8,3],[7,2],[7,4],[8,1],[8,5],[7,0]];
  return maps.map((rows, id) => ({
    id, width: 9, height: 7, rows,
    mission: missions[id], limit: [12,14,14,14,7,16,16,16,9,18,18,20][id],
    need: missions[id] === 'control' ? (id === 11 ? 3 : 2) : 0,
    hold: 2,
    sites: [{x:0,y:3,owner:'p',hq:'p'},{x:8,y:3,owner:'a',hq:'a'},
      ...([[4,2],[4,4],...(id >= 6 ? [[4,3]] : [])].map(([x,y])=>({x,y,owner:null,hq:null})))],
    units: [...roster[id].map((type,n)=>({id:'p'+n,side:'p',type,x:startP[n][0],y:startP[n][1]})),
      ...opposition[id].map((type,n)=>({id:'a'+n,side:'a',type,x:startA[n][0],y:startA[n][1]}))]
  })).map(level => {
    // Roads under authored deployments and objective tiles keep every starting tile traversable.
    const grid = level.rows.map(row=>row.split(''));
    [...level.sites,...level.units].forEach(({x,y})=> { if ('~#'.includes(grid[y][x])) grid[y][x]='='; });
    level.rows=grid.map(row=>row.join(''));
    return level;
  });
});
