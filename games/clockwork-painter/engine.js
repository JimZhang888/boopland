/* The editor, hint previews, level authoring and verification share one bounded VM. */
(function (root) {
  'use strict';
  const MAX = 120, BUDGET = 512;
  const open = t => '23456789?M'.includes(t);
  const cost = s => s.replaceAll(']', '').length;
  const key = (x,y) => x+','+y;
  const vec = [[1,0],[0,1],[-1,0],[0,-1]];
  function pairs(src) {
    const stack=[], links={};
    if (typeof src !== 'string' || src.length > MAX || /[^FLRUDabcSM2-9?\]]/.test(src)) return null;
    for (let i=0;i<src.length;i++) {
      if (open(src[i])) stack.push(i);
      if (src[i]===']') {
        if (!stack.length) return null;
        let j=stack.pop();
        links[i]=j; links[j]=i;
      }
    }
    return stack.length ? null : links;
  }
  const bot = (x=0,y=0,d=0,c='a') => ({x,y,d,c,down:true});
  function simulate(level,src) {
    const links=pairs(src), stack=[], {stars,target,box}=level;
    let bots=level.start.map(b=>({...b})), active=0, pc=0, error='', ink=new Map(), trace=[];
    const frame=(idx,stroke=null,pass=null)=>{
      trace.push({idx,active,bots:bots.map(b=>({...b})),stroke,pass,
        loop:stack.map(l=>l.n+'/'+l.total).join(' · ')});
    };
    frame(-1);
    if (!links || (!level.duo && src.includes('S'))) error='syntax';
    while (!error && pc<src.length) {
      if (trace.length>BUDGET) { error='budget'; break; }
      let idx=pc, t=src[pc++], b=bots[active], stroke=null, pass=null;
      if(t===']') {
        const l=stack.at(-1);
        if (l && l.from===links[idx]) {
          if (++l.n<=l.total) {
            pc=l.from+1;
            if (l.origin) {
              active=l.active;
              bots=l.origin;
            }
          }
          else stack.pop();
        }
      } else if (t==='?') {
        pass=stars.has(key(b.x,b.y));
        if (!pass) pc=links[idx]+1;
      } else if (t==='M') {
        stack.push({from:idx,n:1,total:2,active,origin:bots.map(b=>({...b}))});
      } else if (open(t)) stack.push({from:idx,n:1,total:Number(t)});
      else if (t==='L'||t==='R') {
        const reflected=stack.filter(l=>l.origin && l.n===2).length%2;
        b.d=(b.d+((t==='L')!==!!reflected?3:1))%4;
      }
      else if (t==='U'||t==='D') b.down=t==='D';
      else if (t==='S') active=1-active;
      else if (t==='F') {
        const [dx,dy]=vec[b.d], x=b.x+dx, y=b.y+dy;
        if (box && (x<box[0] || y<box[1] || x>box[2] || y>box[3])) error='edge';
        else {
          if (b.down) {
            let id=[key(b.x,b.y),key(x,y)].sort().join('/');
            stroke={id,x:b.x,y:b.y,X:x,Y:y,c:b.c,idx,step:trace.length};
            ink.set(id,stroke);
          }
          b.x=x;b.y=y;
        }
      } else b.c=t;
      frame(idx,stroke,pass);
    }
    const wrong=[...ink.values()].filter(e=>target && target.get(e.id)?.c!==e.c);
    const hits=ink.size-wrong.length;
    const issue=wrong.sort((a,b)=>a.step-b.step)[0];
    const reason=error || (issue ? (target.has(issue.id)?'color':'extra') :
                    (target && hits<target.size?'missing':(!ink.size?'empty':'')));
    return {trace,ink,hits,issue,reason,error,ok:!reason};
  }

  const levels=[];
  function design(src,{start=[bot()],marks=[],seed='',title=''}={}) {
    const stars=new Set(marks.map(p=>key(...p)));
    const level={start,stars,seed,src,duo:start.length===2,ref:cost(src),title};
    const result=simulate(level,src);
    if (!result.ok) throw Error(src+' '+result.reason);
    const pts=result.trace.flatMap(f=>f.bots).concat(marks.map(([x,y])=>({x,y})));
    const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
    const axis=v=>{
      let a=Math.min(...v), b=Math.max(...v);
      const pad=1;
      return [a-pad,b+pad];
    };
    const [left,right]=axis(xs),[top,bottom]=axis(ys);
    return {...level,box:[left,top,right,bottom],target:result.ink};
  }
  const add=(s,opt)=>levels.push(design(s,opt));
  const series=list=>list.forEach(s=>add(s));

  // Quarter-turns. The first square is just one stroke short.
  add('FRFRFRF',{seed:'FRFRFR'});
  series(['FF','FRF','FLFF','FFRFRFF','FRFLF','FFLFRFF','FFRFFRFFRF','FFLFFLFFLFF','FFRFLFRFF']);
  // Repeated steps, then repeated sections and nested squares.
  add('5F]',{seed:'5]'});
  series(['4FFR]','3FRFL]','2FFRFR]','3FFLFFR]','4FFRFLF]','2FFRFLFRFR]','4FFRFFLFR]','3FRFLFLFR]','4F2FR]L]']);
  // Lifting the pencil lets the same route break into separate strokes.
  add('FUFDF',{seed:'F'});
  series(['3FUFD]','FFRUFDRFF','4FFUFDL]','2FRUFDFL]','3FFRUFLD]','4FFRUFDRFL]','2FFRUFDRFFLUFLD]','3FRFRFRFURUFD]','4FFLUFRDFR]']);
  // Every color is also a shape. Later strokes overwrite earlier strokes.
  add('FFbFF',{seed:'FF'});
  series(['FRbFRcF','2aFFRbFFR]','3aFbFcF]','4aFRbFLcFR]','2aFFRbFLcFFRFR]',
          '3aFFLbFURFDR]','4aFRbFRcFL]','4aFFRbFFLcFR]','3aFFRbFLcFLbFR]']);

  // Only a star under the active robot enables a conditional.
  add('6F?b]]',{marks:[[3,0]],seed:'6F?]]'});
  add('7F?R]]',{marks:[[2,0],[2,3]]});
  add('9F?L]]',{marks:[[2,0],[2,-3],[-1,-3]]});
  add('8F?bFR]]',{marks:[[1,0],[2,2],[0,3]]});
  add('7F?U]FD]',{marks:[[1,0],[5,0],[11,0]]});
  add('9aF?bFR]F]',{marks:[[3,0],[4,4],[1,5]]});
  add('8F?RcFLLFaR]]',{marks:[[1,0],[3,0],[4,0],[7,0]]});
  add('4FF?b]FR]',{marks:[[2,3],[0,1],[3,2]]});
  add('4aFF?LbFRFRFR]R]',{marks:[[2,0],[0,2]]});
  add('4aFFF?LbFLLFFLLFR]R]',{marks:[[3,0],[3,3],[0,0]]});

  // Reflect one half from the original pose. Both halves meet on the vertical axis.
  function outline(title,half,c='a') {
    let heading=3, src=(c==='a'?'':c)+'M';
    for (const move of half) {
      let next='rdlu'.indexOf(move);
      src+=['','R','RR','L'][(next-heading+4)%4]+'F';
      heading=next;
    }
    src=src.replace(/F{4,9}/g,m=>m.length+'F]');
    add(src+']',{title,start:[bot(0,0,3)],seed:title==='heart'?'MLF]':''});
  }
  outline('heart','lulldlddrdrdrdr');
  outline('owl','lluldddddrdrr','c');
  outline('cat','lulddlddrrr');
  outline('bunny','luuulldddldddrdrrr','b');
  outline('chick','ldldlddrdrdr','c');
  outline('crab','lluldlulddrrdldrdrrr');
  outline('butterfly','lullldddrdlddrrurur','b');
  outline('turtle','lddlldlddrdlddrrurdr','b');
  add('4aFLbFRFRFLaFR]',{title:'flower'});
  add('4aFFLbFLFcFRFFRFFRF]',{title:'bloom'});

  // Two independent heads share paper, each with its own ink, direction and pen.
  function duo(s,x,y,d=2,opt={}) {
    add(s,{start:[bot(),bot(x,y,d,'b')],...opt});
  }
  duo('FFSFF',2,1,2,{seed:'FF'});
  duo('6FS]',6,1);
  duo('2FFRS]',2,3);
  duo('4FFRS]',4,2);
  duo('4FRFLS]',5,2);
  duo('4FFRFS]',3,3);
  duo('3aFFSbFFRSL]',0,3);
  duo('2FFUFDRSFFLUFDS]',5,3);
  duo('4FFRSFFLS]',0,1,0);
  duo('8F?R]S]',2,2,2,{marks:[[2,0],[0,2]]});
  duo('8F?R]S]',4,3,2,{marks:[[2,0],[2,3]]});
  duo('4FFRSFFRFLFS]',4,4);
  duo('6F?cFL]S]',3,3,2,{marks:[[2,0],[1,3]]});
  duo('4FFRUFDSFFLUFDS]',0,1,0);
  duo('4aFFRScFLbFFRS]',3,3);
  duo('8F?LcFLLFR]S]',0,3,0,{marks:[[1,0],[3,3],[2,0],[2,3],[4,0]]});
  duo('4FFRFFLFRSFRFFLFRS]',5,4);
  duo('4aFF?LbFRFRFR]RS]',3,3,2,{marks:[[2,0],[1,3],[0,2],[3,1]]});
  duo('4aFLbFRFRFLaFRScFFRS]',-3,0);
  duo('4aFLbFRFRFLaFRScFRS]',1,1,0,{title:'bloom'});

  function daily(date) {
    // A distinct patterned ribbon generated from local calendar day.
    let n=Number(date.replaceAll('-',''))|0;
    const rand=m=>{ n=(Math.imul(1664525,n)+1013904223)>>>0; return (n>>>8)%m; };
    const len=6+rand(4), marks=[], d=rand(4), [dx,dy]=vec[d];
    for(let i=1;i<=len;i++) if(rand(2)) marks.push([i*dx,i*dy]);
    if(!marks.length) marks.push([2*dx,2*dy]);
    const branch=['LbFRFRFR','RcFLLFaR','LbFFLLFFL','RbFFLLFcFL','LcFLLFFLLFR'][rand(5)];
    return design(len+'aF?'+branch+']]',{marks,start:[bot(0,0,d)]});
  }
  function blank() {
    return {start:[bot(-2,0),bot(2,0,2,'b')],box:[-6,-6,6,6],duo:true,
      stars:new Set(['0,0','3,3','3,-3','-3,3','-3,-3']),seed:''};
  }
  const api={levels,simulate,open,cost,pairs,MAX,BUDGET,daily,blank,vec};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.Painter=api;
})(globalThis);
