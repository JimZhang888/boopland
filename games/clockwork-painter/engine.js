/* A strip runs once per turn of the spring. Each sheet reads the very same strip. */
(function (root) {
  'use strict';
  const dx=[1,0,-1,0], dy=[0,1,0,-1], point=(x,y)=>x+','+y;
  const edge=(x,y,u,v)=>[point(x,y),point(u,v)].sort().join('/');
  // Targets are independent of the player's instruction language. Capitals are
  // coral, lowercase is jade. A | breaks the pencil line at the two doorways.
  // A semicolon starts the second pen's route. Reflections are drawn on the
  // same page, but only the original pen activates mechanisms.
  function sheet(path, {stars=[], gears=[], gate=null, facing=0,ice=[],pools=[],mirror=false,partner=null}={}) {
    let x=0, y=0;
    const target=new Map(), marks=new Set(stars.map(p=>point(...p)));
    const turns=new Map(gears.map(([a,b,d=1])=>[point(a,b),d]));
    const doors=new Map(), xs=[0], ys=[0];
    const tiles=list=>new Set(list.map(p=>point(...p)));
    function addEdge(x,y,u,v,ink){
      const key=edge(x,y,u,v);
      if(target.has(key)&&target.get(key).ink!==ink)throw Error('Ink conflict '+path);
      target.set(key,{x,y,u,v,ink,key});
    }
    for (const ch of path) {
      if(ch===';'){
        [x,y]=partner;
      } else if (ch==='|') {
        doors.set(point(x,y),gate);
        doors.set(point(...gate),[x,y]);
        [x,y]=gate;
      } else {
        const dir='ESWN'.indexOf(ch.toUpperCase());
        if(dir<0)throw Error(path);
        const u=x+dx[dir], v=y+dy[dir];
        const ink=Number(ch===ch.toLowerCase());
        addEdge(x,y,u,v,ink);
        if(mirror)addEdge(-x,y,-u,v,ink);
        x=u; y=v;
      }
      xs.push(x);ys.push(y);if(mirror)xs.push(-x);
    }
    const box=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
    return {target,marks,turns,doors,box,facing,ice:tiles(ice),pools:tiles(pools),mirror,partner};
  }

  const levels=[];
  function add(solution,repeats,boards,opts={}) {
    levels.push({solution,repeats,boards,limit:solution.length,tools:'FLR',seed:'',initial:2,...opts});
  }
  add('FFR',4,[sheet('EESSWWNN')],{initial:4,seed:'FF',art:'post'});
  add('FLFR',3,[sheet('ENENEN')],{initial:2,limit:5});
  add('FLF',3,[sheet('EENWWS',{gears:[[1,0],[2,0,-1]]})],{art:'car'});
  add('FFRFL',3,[sheet('EES|EESEES',{gate:[-1,2]})],{limit:6});
  add('FFCR',4,[sheet('EEssWWnn')],{tools:'FLRC',limit:5,art:'photo'});
  add('Fr',7,[
    sheet('EESSSWW',{stars:[[2,0],[2,3]]}),
    sheet('ESSWWWW',{stars:[[1,0],[1,2]]}),
    sheet('EEESWWW',{stars:[[3,0],[3,1]]})
  ],{tools:'FLRlr',seed:'FR',initial:7,limit:3});
  add('FrFL',5,[
    sheet('ESESESEENN',{stars:[[1,0],[2,1],[3,2]]}),
    sheet('EENENNWNWW',{stars:[[2,-1],[2,-3]]})
  ],{tools:'FLRlr',limit:5});
  add('FFFLFR',4,[sheet('EESESSWSWWNWNNEN',{gears:[[2,0],[3,3],[0,4],[-1,1]]})],{art:'spin'});
  add('FCFL',3,[sheet('E|enNWw',{gate:[4,0]})],{tools:'FLRC',limit:5});
  add('FFRF',8,[sheet('EESWWNNNESSWWWNEESSSWNNE',{gears:[[2,1],[1,-2],[-2,-1],[-1,2]]})],{art:'mill',limit:8});
  add('FlFC',5,[
    sheet('ENnnNWwwWS',{stars:[[1,0],[1,-4],[-3,-4]]}),
    sheet('EEenNNnwWW',{stars:[[3,0],[3,-4]]}),
    sheet('ENnwWWwsSS',{stars:[[1,0],[1,-2],[-3,-2]]})
  ],{tools:'FLRlrC',limit:5});
  add('FFrCFCL',4,[
    sheet('EEsEEeNNnWWn',{stars:[[2,0],[3,-2]]}),
    sheet('EEeNNeNWnWWw',{stars:[[3,-2],[3,-3]],gears:[[4,-3,-1]]}),
    sheet('EEsE|EsEEeNNn',{stars:[[2,0],[1,3]],gate:[0,3]})
  ],{tools:'FLRlrC',limit:8,art:'lights'});

  const atlas=typeof module!=='undefined'&&module.exports?require('./atlas.js'):root.PainterAtlas;
  if(!atlas)return; // The loader offers a retry if the chapter file failed to load.
  for(const [solution,repeats,tools,limit,boards,opts] of atlas){
    add(solution,repeats,boards.map(([path,features])=>sheet(path,features)),{tools,limit,...opts});
  }
  const chapterSize=15;
  function runSheet(board,code,n) {
    let x=0,y=0,dir=board.facing,ink=0,issue='',active=0;
    let other=board.partner&&{x:board.partner[0],y:board.partner[1],dir:board.partner[2],ink:1};
    const drawn=new Set(), frames=[];
    function frame(pos,round,stroke=null,event='',strokes=[]) {
      frames.push({x,y,dir,ink,pos,round,stroke,event,issue,hits:drawn.size,active,other,strokes});
    }
    frame(-1,0);
    for(let round=1;round<=n&&!issue;round++){
      for(let pos=0;pos<code.length;pos++){
        const k=code[pos];
        let stroke=null, event='';
        const strokes=[];
        if(k==='F'){
          // One command may traverse several ice tiles, but still takes one slot.
          do{
            const u=x+dx[dir],v=y+dy[dir],key=edge(x,y,u,v);
            const goal=board.target.get(key);
            stroke={x,y,u,v,key,ink};
            if(!goal) issue='stray';
            else if(goal.ink!==ink) issue='tint';
            if(issue)break;
            strokes.push(stroke);drawn.add(key);
            if(board.mirror){
              const reflected=edge(-x,y,-u,v);
              drawn.add(reflected);
              strokes.push({x:-x,y,u:-u,v,key:reflected,ink});
            }
            x=u;y=v;
            const here=point(x,y);
            if(board.ice.has(here)){event='slide';continue;}
            if(board.doors.has(here)){
              [x,y]=board.doors.get(here);event='gate';
            } else if(board.turns.has(here)){
              dir=(dir+board.turns.get(here)+4)%4;event='gear';
            } else if(board.pools.has(here)){
              ink=1-ink;event='pool';
            }
            break;
          }while(true);
        } else if(k==='C') ink=1-ink;
        else if(k==='S'){
          const previous={x,y,dir,ink};
          ({x,y,dir,ink}=other);other=previous;active=1-active;event='swap';
        }
        else {
          const test=k==='l'||k==='r';
          if(!test||board.marks.has(point(x,y))) {
            dir=(dir+(k.toUpperCase()==='L'?3:1))%4;
            if(test)event='star';
          } else event='skip';
        }
        frame(pos,round,stroke,event,strokes);
        if(issue)break;
      }
    }
    if(!issue&&drawn.size<board.target.size)issue='short';
    return {frames,issue,ok:!issue};
  }
  const inventory=code=>[...code].sort().join('');
  function reorder(level,index) {
    // Introduce the puzzle with rotations, then mix the strip. Try several
    // arrangements so later pages cannot all be solved by the same shift.
    const text=level.solution;
    let seed=text,initial=level.repeats;
    if(index>=chapterSize){
      let state=index+1, best=0;
      for(let pass=0;pass<6;pass++){
        const strip=[...text];
        for(let i=strip.length-1;i>0;i--){
          state=(Math.imul(state,1664525)+1013904223)>>>0;
          const j=Math.floor(state/4294967296*(i+1));
          [strip[i],strip[j]]=[strip[j],strip[i]];
        }
        const distance=strip.filter((c,i)=>c!==text[i]).length;
        if(distance>best && !run(level,strip.join(''),initial).ok){
          seed=strip.join('');best=distance;
        }
      }
    }
    if(seed===text)for(let i=0;i<text.length-1;i++){
      const at=1+(index+i)%(text.length-1);
      seed=text.slice(at)+text.slice(0,at);
      if(!run(level,seed,initial).ok)break;
    }
    // A cyclic star turn can also work at the front. Make the loop count
    // part of the puzzle in that case.
    if(run(level,seed,initial).ok)initial=1;
    return {...level,seed,initial,limit:text.length,inventory:inventory(text)};
  }
  function swapSlots(text,a,b) {
    if(!Number.isInteger(a)||!Number.isInteger(b)||!text[a]||!text[b])return text;
    const strip=[...text];
    [strip[a],strip[b]]=[strip[b],strip[a]];
    return strip.join('');
  }
  function valid(level,code,n){
    return typeof code==='string'&&code.length<=level.limit&&[...code].every(c=>level.tools.includes(c))
      &&(!level.inventory||level.inventory===inventory(code))
      &&Number.isInteger(n)&&n>=1&&n<=9;
  }
  function run(level,code,n){
    if(!valid(level,code,n))throw Error('Invalid strip');
    const sheets=level.boards.map(b=>runSheet(b,code,n));
    return {sheets,ok:sheets.every(s=>s.ok),last:Math.max(...sheets.map(s=>s.frames.length))-1};
  }
  // Only recommend a repair if it works on *every* sheet. Keep the answer hidden.
  function repair(level,code,n){
    for(let m=1;m<=9;m++){
      if(m!==n&&run(level,code,m).ok)return {rounds:true,n:m};
    }
    if(level.inventory)return null;
    const slots=[];
    for(let i=0;i<code.length;i++){
      for(const k of level.tools){
        if(k===code[i])continue;
        const next=code.slice(0,i)+k+code.slice(i+1);
        if(run(level,next,n).ok){slots.push(i);break;}
      }
    }
    return slots.length===1?{pos:slots[0]}:null;
  }
  const api={levels,run,valid,repair,chapterSize,sheet,reorder,swapSlots};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.ClockworkBook=api;
})(globalThis);
