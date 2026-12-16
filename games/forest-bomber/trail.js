/* One action per beat. The forecast and the resolver share the same wave graph. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.FlowerTrail=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  // Space = outside, # = rock, + = crate, ~ = pond, o = relay,
  // * = bud, v = reversible bud, S = fox, E = home.
  const maps=[
    [1,5,'startBud',[
      '  ... ',
      ' .S.* ',
      ' ....E',
      '  ... ']],
    [1,7,'pair',[
      '  .*   ',
      '  ...  ',
      ' S...* ',
      ' ...#.E',
      '  ...  ']],
    [2,14,'box',[
      ' ...   . ',
      ' .#*# #. ',
      ' S..+..*E',
      ' ...# ...',
      '  ..   . ']],
    [1,7,'relay',[
      '     *  ',
      ' ... .  ',
      ' .S..o.*',
      ' .#.....',
      '  ..  E ']],
    [1,12,'relay',[
      '   *    ',
      '   .  *.',
      ' .So..o.',
      ' ..#  . ',
      ' ...  E ',
      '  ..    ']],
    [2,15,'pond',[
      ' ...    . ',
      ' .S.~..*. ',
      ' ...  #..E',
      '  .*  ... ',
      '      ..  ']],
    [2,20,'pond',[
      '       *.  ',
      '  ...  ..  ',
      '  *..~.o..E',
      '  .#.  .#  ',
      '  S..  ..  ',
      '   .   *   ']],
    [2,15,'moon',[
      '  ..*..  ',
      '  .#.#.  ',
      ' S..v...E',
      '  .#.#.  ',
      '  ..*..  ']],
    [2,19,'moon',[
      ' .*.   .E',
      '  .#  .#.',
      ' S.o.~.v.',
      '  ..  ...',
      '  v   .v.']],
    [3,33,'box',[
      '  ..*    .. ',
      '  .#.    .E ',
      ' S..+..~.o.*',
      '  ..#.#  .  ',
      '    .*.. .  ',
      '     .      ']],
    [4,26,'moon',[
      '  .*    .. ',
      '  ..  .*.  ',
      ' S.o.~.o.. ',
      ' ...  .#.  ',
      '  v   .+..E',
      '       .#  ',
      '       v   ']],
    [4,28,'finale',[
      '  ..*   .v.  ',
      '  .#.   ...  ',
      ' S..o.~.o..* ',
      '  .#.   .#.  ',
      '  v.v   .+.. ',
      '        .#..E',
      '         .*  ']]
  ];
  const offsets=[-1,1,1,-1];
  function create(id){
    const [stock,par,lesson,raw]=maps[id];
    const margin=Math.min(...raw.map(r=>r.search(/\S/)));
    const rows=raw.map(r=>r.slice(margin).trimEnd());
    const width=Math.max(...rows.map(r=>r.length))+2,height=rows.length+2;
    const grid=[...['',...rows,''].map(r=>(' '+r).padEnd(width)).join('')];
    const fox=grid.indexOf('S');
    grid[fox]='.';
    return {id,width,height,grid,fox,stock,par,lesson,fruit:-1,left:0,steps:0,chain:0,mode:'running'};
  }
  function advance(s,k,d){return k+offsets[d]*(d%2?1:s.width);}
  const walkable=(s,k)=>'.=E*vBV'.includes(s.grid[k]);
  const plantable=s=>s.stock>0&&s.left===0&&'.='.includes(s.grid[s.fox]);
  const opened=s=>!s.grid.some(c=>c==='*'||c==='v');
  function forecast(s){
    if(!s.left&&!plantable(s))return null;
    const source=s.left?s.fruit:s.fox;
    const hits=new Set([source]), depth=new Map([[source,0]]), segments=[];
    for(const [origin,tier] of depth){
      for(let d=0;d<4;d++){
        let end=origin;
        for(let i=0;i<(tier?3:2);i++){
          const k=advance(s,end,d), c=s.grid[k];
          if(c===' '||c==='#')break;
          hits.add(k);end=k;
          if(c==='o'&&!depth.has(k))depth.set(k,tier+1);
          if('o+~'.includes(c))break;
        }
        if(end!==origin)segments.push([origin,end,tier]);
      }
    }
    return {hits,depth,segments};
  }
  const changes={'+':'.','~':'=',o:'.','*':'B',v:'V',V:'v'};
  function step(s,action){
    if(s.mode!=='running'||!Number.isInteger(action)||action<0||action>4)return null;
    const n={...s,steps:s.steps+1,wave:null};
    if(action===4&&!s.left){
      if(!plantable(s))return null;
      n.stock--;n.fruit=s.fox;n.left=3;
    }else{
      if(action!==4){
        n.fox=advance(s,s.fox,action);
        if(!walkable(s,n.fox)||n.fox===s.fruit)return null;
      }
      if(n.left&&!--n.left){
        const wave=n.wave=forecast(s);
        n.grid=s.grid.slice();
        for(const k of wave.hits)n.grid[k]=changes[s.grid[k]]||s.grid[k];
        n.chain=Math.max(s.chain,wave.depth.size);
        n.fruit=-1;
        if(wave.hits.has(n.fox))n.mode='caught';
        else if(!n.stock&&!opened(n))n.mode='empty';
      }
    }
    if(n.mode==='running'&&!n.left&&opened(n)&&n.grid[n.fox]==='E')n.mode='won';
    return n;
  }
  function play(id,code){
    if(!maps[id]||!Number.isInteger(id)||typeof code!=='string'||!/^[0-4]{0,1024}$/.test(code))return null;
    const path=[create(id)];
    for(const c of code){
      const next=step(path.at(-1),+c);
      if(!next)return null;
      path.push(next);
    }
    return path;
  }

  // Search from the current position, including partially spent countdowns.
  function hint(start){
    const q=[[start,null]],seen=new Set();
    for(let i=0;i<q.length;i++){
      const [s,first]=q[i];
      if(s.mode==='won')return first;
      if(s.mode!=='running')continue;
      const key=[s.fox,s.fruit,s.left,s.stock,s.grid.join('')].join(':');
      if(seen.has(key))continue;
      seen.add(key);
      for(const a of [4,0,1,2,3]){
        const n=step(s,a);
        if(n)q.push([n,first??a]);
      }
    }
    return -1;
  }
  return {hint,maps,create,advance,walkable,plantable,opened,forecast,step,play};
});
