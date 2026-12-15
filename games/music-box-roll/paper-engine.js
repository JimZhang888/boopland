// A square piece of paper. Bit y*6+x is the cut-out at (x,y).
// No connection to the roll player or its data.
(() => {
  'use strict';
  const cells = Array.from({length:36}, (_,i)=>i);
  const bit = i => 1n << BigInt(i);
  const has = (n,i) => !!(n & bit(i));
  const count = n => n.toString(2).replaceAll('0','').length;
  const inside = (x,y) => x>=0 && x<6 && y>=0 && y<6;
  const patterns = {
    h:[[-1,0],[1,0]], v:[[0,-1],[0,1]],
    a:[[1,0],[0,1]], b:[[-1,0],[0,1]], c:[[-1,0],[0,-1]], d:[[1,0],[0,-1]],
    p:[[-1,0],[1,0],[0,-1],[0,1]], x:[[-1,-1],[1,1],[1,-1],[-1,1]],
    l:[[-1,-1],[1,1]], r:[[-1,1],[1,-1]], o:[[1,0],[0,1],[1,1]]
  };
  for(const offsets of Object.values(patterns)) offsets.unshift([0,0]);
  // Each chapter adds a new constraint. Pictures read left to right, top to bottom.
  const cards = [
    ['bird','h',2,'...... ...#.. .###.. ..###. ...#.. ......'],
    ['bird','hv',3,'..#... ..#... .####. ..##.. ..##.. .####.'],
    ['bird','hv',4,'..#... .###.. ##.##. .###.. ..#... ..###.'],
    ['bird','hvp',5,'.#..#. ###### ###### .####. ..##.. ......'],
    ['rain','ab',3,'..#... .###.. #####. ..#... ..#... .##...'],
    ['rain','abcd',4,'...#.. ..##.. .####. .####. ..##.. ......'],
    ['rain','ado',5,'.#..#. .#..#. ###### #.##.# .####. ..##..'],
    ['rain','olr',6,'..##.. .#..#. #.##.# #.##.# .#..#. ..##..'],
    ['boat','hva',4,'..#... ..##.. ..###. ###### .####. ......',[0,5,31,34]],
    ['boat','bcp',5,'.....# ....## ...##. ..##.. .##... ##....',[2,7,21,34]],
    ['boat','xho',5,'..##.. .####. ##..## .####. ..##.. .#..#.',[1,16,19,29]],
    ['boat','abcd',6,'...#.. ..###. .#.#.# #..#.. ###### .####.',[0,4,14,22,30]],
    ['stars','hv',3,'..##.. .####. ##..## #....# ##..## .####.',[],true],
    ['stars','pab',4,'#....# ##..## .####. ..##.. .####. #....#',[],true],
    ['stars','olr',5,'#....# .#..#. ..##.. .####. #.##.# ..##..',[6,11,31,34],true],
    ['stars','xcdo',6,'..##.. #.##.# ###### .####. .#..#. ##..##',[1,4,24,29],true]
  ];
  function stamp(card,shape,at) {
    let mask=0n;
    for(const [dx,dy] of patterns[shape]) {
      const x = at%6+dx, y = Math.floor(at/6)+dy;
      if(!inside(x,y)) return {error:'edge'};
      mask ^= bit(y*6+x);
      if(card.mirror) mask ^= bit(y*6+5-x);
    }
    if(!mask) return {error:'cancelled'};
    if(mask & card.pins) return {error:'pinned'};
    return {mask};
  }
  function choices(card) {
    const moves = new Map();
    for(const shape of card.shapes) for(const at of cells) {
      const {mask}=stamp(card,shape,at);
      if(mask && !moves.has(mask)) moves.set(mask,{shape,at,mask});
    }
    return [...moves.values()];
  }
  // A stamp is its own inverse. All stamps commute so a shortest solution uses
  // each mask at most once. Join two sets of up to three unordered stamps.
  function solve(card,delta,budget) {
    if(!delta) return [];
    if(!budget) return null;
    const moves=choices(card), seen=new Map([[0n,[]]]);
    let layer=[[0n,[]]];
    for(let depth=1;depth<=Math.ceil(budget/2);depth++) {
      const next=[];
      let best=null;
      for(const [mask,path] of layer) {
        for(let i=(path.at(-1)??-1)+1;i<moves.length;i++) {
          const n=mask^moves[i].mask;
          if(seen.has(n)) continue;
          const other=seen.get(delta^n), ids=[...path,i];
          if(other && other.length+depth<=budget) {
            if(other.length<depth) return [...ids,...other].map(k=>moves[k]);
            best=[...ids,...other];
          }
          seen.set(n,ids);
          next.push([n,ids]);
        }
      }
      if(best) return best.map(k=>moves[k]);
      layer=next;
    }
    return null;
  }
  const starts = ['8000200','480010104','4011280','8011000','180003204','c004000',
    '100800092','100004000','e204200','212100','800b0440','1042000',
    '30000030c','84c000021','2100000c','12012000'];
  const levels=cards.map(([art,shapes,par,image,pinList=[],mirror=false],index)=>{
    const target=[...image.replaceAll(' ','')].reduce((m,c,i)=>c==='#'?m|bit(i):m,0n);
    const pins=pinList.reduce((m,i)=>m|bit(i),0n);
    return {art,shapes,par,target,pins,mirror,index,start:BigInt("0x"+starts[index])};
  });
  window.PaperPuzzle={levels,stamp,choices,solve,patterns,bit,has,count,cells,inside};
})();

