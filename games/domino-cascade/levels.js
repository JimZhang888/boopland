/* Each hand-authored line starts at the red trigger. Digits are fixed headings,
 * a–f are missing pieces. Uppercase = splitter, ~ = loose splitter. The two
 * subpaths follow its left and right blades. A bell ends each terminal line. */
const Workshop = (() => {
  const engine=typeof module==='undefined'?Cascade:require('./mechanics.js');
  const designs=[
    '00a0122',
    '00b1100',
    '011a0b12',
    '001c23c10',
    '0b1a05a12',
    '00b2cd32ba0',

    ['00A','5f0','1b0'],
    ['0abB','0b1','2c3'],
    ['01bB','0a5','23d'],
    ['0b10A','5a01','1c21'],
    ['005faA','50b1','1b2d3'],
    ['0a1B','0f5a','2c1b0'],

    ['00~A','50','10'],
    ['001~B','0b','23'],
    ['00~A','5f0','1b00'],
    ['0b2~C','10f0','32b0'],
    ['01a~A','5a01','12c1'],
    ['00b1~B','05f0','2d32b'],

    ['0aA','5f0',['1bB','0a','23']],
    ['001~B',['0A','5a','1b'],'2d32'],
    ['00~A','50b0',['12~C','1a','32']],
    ['01bB',['0a~A','5f','1b'],'23c10'],
    ['00~A',['50~A','5a','1b'],'1c2d2'],
    ['00~A',['5a~A','5f','1a'],['1b~B','0b2','2d4']]
  ];
  function make(design){
    const fixed=[],solution=[];
    function read(p,line){
      const [run,left,right]=Array.isArray(line)?line:[line];
      let loose=false;
      for(const char of run){
        if(char==='~'){loose=true;continue;}
        const d='012345abcdefABCDEF'.indexOf(char)%6;
        const k=char>='A'&&char<='F'?'fork':fixed.length?'tile':'start';
        const piece={...p,d,k};
        (loose||char>='a'?solution:fixed).push(piece);
        loose=false;
        if(k==='fork'){
          read(engine.next(p,engine.dir(d-1)),left);
          read(engine.next(p,engine.dir(d+1)),right);
          return;
        }
        p=engine.next(p,d);
      }
      fixed.push({...p,d:0,k:'bell'});
    }
    read({x:0,y:0},design);
    const all=fixed.concat(solution);
    const xs=all.map(t=>t.x),ys=all.map(t=>t.y);
    const minX=Math.min(...xs),minY=Math.min(...ys);
    const top=Math.max(...ys),end=Math.max(...xs);
    const margin=Math.max(0,Math.floor((10-end+minX)/4));
    const pad=Math.max(0,Math.floor((6-top+minY)/2));
    const grid=[];
    for(let y=minY-pad;y<=top+pad;y++)
      for(let x=minX-margin*2;x<=end+margin*2;x++)if((x+y)%2===0)grid.push({x,y});
    return {fixed,solution,grid};
  }
  const free={fixed:[],solution:[],grid:[]};
  for(let y=0;y<10;y++)for(let x=y%2;x<=12;x+=2)free.grid.push({x,y});
  const initial=()=>[{x:0,y:4,d:0,k:'start'},{x:12,y:4,d:0,k:'bell'}];
  return {levels:designs.map(make),free,initial};
})();
if(typeof module!=='undefined')module.exports=Workshop;