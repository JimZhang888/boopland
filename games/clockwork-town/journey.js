/* Fourteen authored main-story chapters. Pure rules; no storage, DOM or network. */
(function(root){
  'use strict';
  const rotate=v=>((v<<1)&15)|(v>>3);
  const coupled=(start,turns)=>{const target=start.slice();for(const i of turns){target[i]=(target[i]+1)%4;target[(i+1)%target.length]=(target[(i+1)%target.length]+1)%4;}return {type:'coupled',start,target};};
  const light=(presses)=>{const p={type:'lights',start:Array(9).fill(0),target:Array(9).fill(1)};p.start=p.target.slice();for(const i of presses)p.start=step(p,p.start,[i]);return p;};
  const pipe=(target,offsets,locked=[])=>({type:'pipe',start:target.map((v,i)=>{for(let n=0;n<offsets[i];n++)v=rotate(v);return v;}),locked});
  const levels=[
    {id:'windmill',icon:'gear',high:true,...coupled([0,0,0],[0,1,1,2])},
    {id:'bakery',icon:'crank',...pipe([10,12,6,6,9,5,3,10,10],[1,2,1,2,1,3,1,1,1])},
    {id:'canal',icon:'bridgeKey',type:'water',start:[5,0,3],target:[2,4,2],caps:[5,5,5],edges:[[0,1],[1,2],[2,0]]},
    {id:'music',icon:'mainspring',type:'sequence',start:[],target:[1,0,2,1,3]},
    {id:'lift',icon:'gear',high:true,type:'balance',start:[4,2,3,1],arms:[-2,-1,1,3]},
    {id:'library',icon:'lens',type:'order',start:[3,1,5,2,4],target:[1,2,3,4,5]},
    {id:'observatory',icon:'lens',...light([0,2,4,6])},
    {id:'orchard',icon:'crank',...pipe([12,6,12,5,3,9,3,10,10],[2,1,2,1,0,2,2,1,1],[4])},
    {id:'harbor',icon:'bridgeKey',type:'water',start:[4,0,3,1],target:[1,3,2,2],caps:[4,4,4,4],edges:[[0,1],[1,2],[2,3],[3,0],[2,0]]},
    {id:'atelier',icon:'gear',...coupled([1,3,0,2],[0,2,1,3,2])},
    {id:'cableway',icon:'mainspring',high:true,type:'balance',start:[6,4,5,2,3,1],arms:[-3,-2,-1,1,2,3]},
    {id:'lanterns',icon:'lens',...light([0,1,4,5,8])},
    {id:'postoffice',icon:'bridgeKey',type:'order',start:[5,3,1,4,2],target:[1,2,3,4,5]},
    {id:'heart',icon:'mainspring',phases:[coupled([0,1,2],[0,0,1,2]),light([1,4,7]),{type:'sequence',start:[],target:[0,2,3,1,2,0]}]}
  ];
  const get=id=>levels.find(l=>l.id===id),flag=id=>'restored_'+id,part=id=>'part_'+id;
  const puzzle=(l,run)=>l.phases?l.phases[run?.phase||0]:l;
  const fresh=l=>({taken:false,installed:false,clue:false,phase:0,board:puzzle(l).start.slice(),undo:[],choice:null});
  const run=(s,l=get(s.room))=>s.journey?.[l?.id]||fresh(l);
  function connected(b){
    if(!(b[0]&8)||!(b[8]&2))return false;
    const q=[0],seen=new Set(q);
    for(let n=0;n<q.length;n++)for(const [bit,dx,dy,op] of [[1,0,-1,4],[2,1,0,8],[4,0,1,1],[8,-1,0,2]]){
      const i=q[n];if(!(b[i]&bit)||(i===0&&bit===8)||(i===8&&bit===2))continue;
      const x=i%3+dx,y=Math.floor(i/3)+dy,j=y*3+x;
      if(x<0||x>2||y<0||y>2||!(b[j]&op))return false;
      if(!seen.has(j)){seen.add(j);q.push(j);}
    }
    return seen.has(8);
  }
  const torque=(p,b)=>({left:b.reduce((a,v,i)=>a+v*Math.max(0,-p.arms[i]),0),right:b.reduce((a,v,i)=>a+v*Math.max(0,p.arms[i]),0)});
  function solved(p,b){if(p.type==='pipe')return connected(b);if(p.type==='balance'){const t=torque(p,b);return t.left===t.right;}return b.length===p.target.length&&b.every((v,i)=>v===p.target[i]);}
  function moves(p,b){
    if(p.type==='water')return p.edges.flatMap(([a,z],i)=>b[a]&&b[z]<p.caps[z]?[[i]]:[]);
    if(p.type==='balance')return b.flatMap((_,i)=>b.slice(i+1).map((__,j)=>[i,i+j+1]));
    const n=p.type==='sequence'?4:p.type==='order'?b.length-1:b.length;
    return Array.from({length:n},(_,i)=>[i]).filter(([i])=>!p.locked?.includes(i));
  }
  function step(p,b,move){
    const next=b.slice(),i=move[0];
    if(p.type==='coupled'){next[i]=(next[i]+1)%4;const j=(i+1)%next.length;next[j]=(next[j]+1)%4;}
    if(p.type==='pipe')next[i]=rotate(next[i]);
    if(p.type==='water'){const [a,z]=p.edges[i];next[a]--;next[z]++;}
    if(p.type==='balance')[next[i],next[move[1]]]=[next[move[1]],next[i]];
    if(p.type==='order')[next[i],next[i+1]]=[next[i+1],next[i]];
    if(p.type==='lights')for(let j=0;j<9;j++)if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1)next[j]=1-next[j];
    if(p.type==='sequence'){next.push(i);if(next.length===p.target.length&&!solved(p,next))return [];}
    return next;
  }
  function route(p,b){
    if(solved(p,b))return [];
    if(p.type==='sequence'){
      const prefix=b.every((v,i)=>v===p.target[i]);
      return prefix?p.target.slice(b.length).map(i=>[i]):[...Array.from({length:p.target.length-b.length},()=>[0]),...p.target.map(i=>[i])];
    }
    if(p.type==='pipe'){
      let best=null;const board=b.slice(),path=[];
      function search(i){if(best&&path.length>=best.length)return;if(i===9){if(connected(board))best=path.slice();return;}
        const original=board[i];let v=original,count=0;
        do{board[i]=v;search(i+1);if(p.locked?.includes(i))break;path.push([i]);count++;v=rotate(v);}while(v!==original);
        path.length-=p.locked?.includes(i)?0:count;board[i]=original;
      }search(0);return best;
    }
    const queue=[b],seen=new Map([[b.join(','),null]]),via=new Map();let end;
    for(let q=0;q<queue.length&&!end;q++)for(const m of moves(p,queue[q])){const next=step(p,queue[q],m),key=next.join(',');if(seen.has(key))continue;seen.set(key,queue[q].join(','));via.set(key,m);if(solved(p,next)){end=key;break;}queue.push(next);}
    if(!end)return null;const result=[];while(seen.get(end)!==null){result.unshift(via.get(end));end=seen.get(end);}return result;
  }
  function stage(s){const l=get(s.room);if(s.flags.journeyFinished)return 'done';if(!l)return 'beyond';const r=run(s,l);return s.flags[flag(l.id)]?'jExit':!r.taken?'jFind':!r.installed?'jInstall':'jSolve';}
  function apply(s,a){
    const l=get(s.room);if(!l)return null;
    const handled=['journeyMove','journeyUndo','journeyReset'].includes(a.type)||a.type==='interact'&&['jPart','jMachine','jClue','jExit'].includes(a.id);
    if(!handled)return null;
    const r=run(s,l),p=puzzle(l,r),done=!!s.flags[flag(l.id)];let changed=false,message='',modal='',sound='tap';
    if(a.type==='interact'){
      if(a.id==='jPart'){
        if(r.taken)message='nothingElse';else if(l.high&&!s.tall)message='tooHigh';else{r.taken=true;s.items.push(part(l.id));changed=true;message='jPartFound';sound='pick';}
      }
      if(a.id==='jClue'){r.clue=true;changed=true;modal='journeyClue';message='jClueFound';}
      if(a.id==='jMachine'){
        if(done){modal='journeyDone';message='jRestored';}
        else if(!r.taken){modal='journeyNeed';message='jNeedPart';}
        else if(!r.installed){if(s.selected===part(l.id)&&s.items.includes(part(l.id))){r.installed=true;s.items=s.items.filter(i=>i!==part(l.id));s.selected=null;changed=true;modal='journeyPuzzle';message='jInstalled';}else{modal='journeyNeed';message='jPartReady';}}
        else{modal='journeyPuzzle';message='jSolvePrompt';}
      }
      if(a.id==='jExit'){message=done?'jRestored':'pathClosed';modal=done?'journeyDone':'';}
    }else if(r.installed&&!done){
      if(a.type==='journeyUndo'&&r.undo.length){r.board=r.undo.pop();r.choice=null;changed=true;message='undoDone';}
      if(a.type==='journeyReset'){if(r.board.join(',')!==p.start.join(',')){r.undo.push(r.board.slice());r.board=p.start.slice();changed=true;}if(r.choice!==null){r.choice=null;changed=true;}message='puzzleResetDone';}
      if(a.type==='journeyMove'&&Number.isInteger(a.index)){
        let move=[a.index];
        if(p.type==='balance'&&a.index>=0&&a.index<r.board.length){if(r.choice===null){r.choice=a.index;changed=true;move=null;}else{move=[r.choice,a.index].sort((x,y)=>x-y);r.choice=null;changed=true;}}
        if(move&&moves(p,r.board).some(m=>m.length===move.length&&m.every((v,i)=>v===move[i]))){r.undo.push(r.board.slice());r.board=step(p,r.board,move);changed=true;message=p.type==='sequence'&&!r.board.length?'signalWrong':'jSolvePrompt';
          if(solved(p,r.board)){sound='success';if(l.phases&&r.phase<l.phases.length-1){r.phase++;r.board=puzzle(l,r).start.slice();r.undo=[];message='jNextPhase';modal='journeyPuzzle';}else{s.flags[flag(l.id)]=true;message='jRestored';modal='journeyDone';if(l.id==='heart'){s.flags.journeyFinished=true;message='journeyDone';modal='win';sound='win';}}}
        }
      }
    }
    if(changed)(s.journey ||= {})[l.id]=r;
    return {changed,message,modal,sound};
  }
  const api={levels,get,flag,part,puzzle,fresh,run,connected,torque,solved,moves,step,route,stage,apply};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ClockworkJourney=api;
})(typeof window!=='undefined'?window:globalThis);
