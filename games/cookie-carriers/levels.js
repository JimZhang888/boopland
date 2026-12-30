/* R/G = starting ants, o = home, # = stone, * = berry, ~ = icing,
   ^ > v < = butter, U = berry in a narrow gate. First flag = alternate pivots. */
(function (root) {
  'use strict';
  const maps=[
    // First steps
    [0,"..o.","..o.",".RG."],
    [0,".oo.","....",".G..","#R.."],
    [0,"##.oo","#....",".....","RG..."],
    [0,".....","...R.","...G.",".oo##"],
    [0,"#..R.","...G.",".....","o.#..","o.#.."],
    [0,"#...#","R....","G..oo","#...."],
    [0,"o...G.","o...R.","..#...","###..."],
    [0,"o.....","o.....","..#..#","#..G..","##.R.."],
    // Relay
    [1,".....","oo...","...G.","...R#"],
    [1,"###.o","....o",".....","RG..."],
    [1,"oo..#",".....","...G.","..#R."],
    [1,"#....","....o","..#.o",".....",".RG.."],
    [1,"......","....GR","oo...#","....##"],
    [1,"G....","R....","##...","....o","..#.o"],
    [1,"..#...","......","oo...#","..#...","..#.GR"],
    [1,"#.....","#.....","#.....","oo....","...#RG"],
    // Strawberries
    [0,"....","..o.","G.o.","R.*#"],
    [0,"#..oo",".....",".*..*","RG#.#"],
    [0,"*R...",".G..o","....o","..*##"],
    [0,"....*",".....","#o*..",".o..#","RG..#"],
    [1,".....",".*...","...GR","#....","#oo.."],
    [0,"..#..*","...oo.","G..**.","R.#..."],
    [1,"......","...*..","......","o.#.R*","o.##G."],
    [0,"###.*.","......","o..GR.","o....*","#...*."],
    // Icing
    [0,"#...#","o...R","o.~.G","....."],
    [0,"#*.RG",".~.~.","..o..","..o.."],
    [0,".....","*....","G~..#","R.oo#"],
    [0,".....",".....","o....","o~~.*",".*GR#"],
    [1,".....",".G...",".Roo#",".....","*~#.."],
    [0,"#.o.#","..o..",".~..*","..~RG",".*..#"],
    [0,".*~o..","..~o..","..~..#","...R..","..#G.*"],
    [1,".o.*..",".o..*.","...#~.","...R~.","..#G.."],
    // Butter
    [0,"o...","o.<.","...G","#..R"],
    [0,"....R","..<.G","oo#..","..#.."],
    [0,"oo...","R....","G....","#.>*#"],
    [0,".....","RG...",">o..#",".o.>*","....."],
    [1,"...v.","RG..o","*.#.o",".....","....."],
    [0,"*.#G.#","...R..","^oo<..","....*."],
    [0,"#.R..",".*G..","....#","o.~.*","o.>.."],
    [0,".>....","GR.voo","#.....","*....#","...*.#"],
    // Wafer gates
    [0,"R.U.#","G....",".o...",".o..."],
    [0,"#....","#..U.",".....","RGoo."],
    [0,"ooGR.",".....",".U..*","...##"],
    [0,".oo.#",".....",".*G..","..R..","#..~U"],
    [0,"..#..",".GR..","o...U","o....","U.#.."],
    [0,"U.##..",".o#.R.",".o..G.","*.*..."],
    [0,"#..U..",".....R","*....G","..>...","#..oo."],
    [0,"#.U.~U","#..GR.",".o#...",".o.*..","......"],
    // Picnic
    [1,"..*.#",".....","#*...","G~o..","R.o.."],
    [0,"#oo.*","..~..","..#..","U..^.",".GR.."],
    [0,"#..R..","*.<G..","..#*..","......",".*.>oo"],
    [1,"#..o<.","...o.*","...G..","*..R..","...#.."],
    [0,"#...*.","#U~...","..~...","..G...","ooR*.#"],
    [1,"....o~","*R.*o.",".G.#..","....*.","#....."],
    [0,".o.U..",".o..*.","..#G.*",".^.R.U",".....#"],
    [0,"..oo..",".R>*.*",".G.#U.","...~U.","#....."],
    // ! is a low briar. Sweep its berry with a corner, never land on it.
    [0,"....","....","..R.","ooG!"],
    [0,"R...","Goo*","...!",".#.."],
    [0,".....","#!...","...oo","!RG.."],
    [0,"....#","oo~R.","!..G.",".....","*...."],
    [1,".....",".....",".....","!...o","RG*!o"],
    [0,"...#.",".RG..",".>.!.","oo..*","....."],
    [0,"*o...",".o.~.","..!.!",".RG..",".#.#."],
    [1,"#.>~!",".o...",".o.R*","...G.","..!.."]
  ];
  const build=([relay,...rows])=>root.CookieEngine.board(rows,!!relay);
  // Extra orders change both the carry and the fruit route. Sample a fresh
  // start on a known tray, then keep only reachable mid-length puzzles.
  function surprise(previous) {
    const pick=a=>a[Math.floor(Math.random()*a.length)];
    const {index,turn,solve}=root.CookieEngine;
    for (let i=0;i<36;i++) {
      const [relay,...rows]=pick(maps.slice(3,48));
      const w=rows[0].length, h=rows.length, g=rows.join('').replace(/[RG*]/g,'.').split('');
      const blank=()=>g.flatMap((c,i)=>c==='.'?[i]:[]);
      const a=pick(blank()), x=a%w, y=Math.floor(a/w);
      const b=pick([[x-1,y],[x+1,y],[x,y-1],[x,y+1]].map(([u,v])=>index({w,h},u,v)).filter(z=>g[z]==='.'));
      if (b===undefined) continue;
      g[a]='R';g[b]='G';g[pick(blank())]='*';
      if (!g.includes('U') && Math.random()<0.5) g[pick(blank())]='*';
      const map=[relay,...rows.map((r,j)=>g.slice(j*w,j*w+w).join(''))];
      const l=build(map);
      if (l.tiles===previous || [0,1,2,3].filter(k=>turn(l,l.start,k).state).length<2) continue;
      const path=solve(l);
      if (path && path.length>=7 && path.length<=18) return map;
    }
    return pick(maps.slice(16,40).filter(m=>m.slice(1).join('')!==previous));
  }
  root.CookieBook={maps,build,surprise};
})(window);
