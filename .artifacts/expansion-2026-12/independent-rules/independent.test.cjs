const {test,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const C=require('./snapshots/chess.js'),X=require('./snapshots/xiangqi.js'),B=require('./snapshots/backgammon.js'),F=require('./snapshots/freecell.js'),M=require('./snapshots/mahjong-solitaire.js');
const metrics={chess:{positions:0,moveListsCompared:0,legalMovesCompared:0,transitions:0,perftPositions:0},xiangqi:{perftDepth3:null,cannonScreenCases:0,mirrorPositions:0},backgammon:{turnSetsCompared:0,sequencesCompared:0},freecell:{singleCardSearches:0,searchStates:0},mahjong:{deals:0,removedPairs:0,accessChecks:0}};
after(()=>fs.writeFileSync(path.join(__dirname,'metrics.json'),JSON.stringify(metrics,null,2)));

test('International chess matches independent python-chess move lists, attacks, and transitions',()=>{
 const fixtures=JSON.parse(fs.readFileSync(path.join(__dirname,'chess-oracle.json'),'utf8'));
 for(const f of fixtures.cases){
  const state=C.fromFEN(f.fen),moves=C.legalMoves(state),actual=moves.map(C.uci).sort();
  assert.deepEqual(actual,f.moves,`${f.name}: ${f.fen}`);
  assert.equal(C.inCheck(state),f.inCheck,`${f.name}: check`);
  const result=C.outcome(state);
  assert.equal(result.reason==='checkmate',f.checkmate,`${f.name}: checkmate`);
  assert.equal(result.reason==='stalemate',f.stalemate,`${f.name}: stalemate`);
  if(f.transition){const m=moves.find(m=>C.uci(m)===f.transition.move);assert.equal(C.toFEN(C.apply(state,m)),f.transition.fen,`${f.name}: transition`);metrics.chess.transitions++;}
  metrics.chess.positions++;metrics.chess.moveListsCompared++;metrics.chess.legalMovesCompared+=moves.length;
 }
});
test('Independent three-ply chess fixtures cover promotions, castling and horizontal en-passant pin',()=>{
 const fixtures=JSON.parse(fs.readFileSync(path.join(__dirname,'chess-oracle.json'),'utf8'));
 for(const f of fixtures.cases.filter(f=>f.perftDepth)){assert.equal(C.perft(C.fromFEN(f.fen),f.perftDepth),f.perft,`${f.name}: ${f.fen}`);metrics.chess.perftPositions++;}
});

test('Xiangqi initial perft depth three matches independent engine authors: 79666',()=>{
 // Primary engine authors' published counts: https://talkchess.com/viewtopic.php?p=675107
 const count=(state,depth)=>{const moves=X.legalMoves(state);if(depth===1)return moves.length;let total=0;for(const m of moves){const board=state.board.slice();board[m.to]=board[m.from];board[m.from]=null;total+=count(X.stateFromBoard(board,state.turn==='r'?'b':'r'),depth-1);}return total;};
 metrics.xiangqi.perftDepth3=count(X.initial(),3);assert.equal(metrics.xiangqi.perftDepth3,79666);
});
test('Xiangqi cannon screen insertion/removal changes self-check correctly at every interior rank',()=>{
 const can=(s,from,to)=>X.legalMoves(s).some(m=>m.from===X.index(...from)&&m.to===X.index(...to));
 for(let y=3;y<=8;y++){
  const base=[['rK',4,9],['bK',3,0],['bC',4,2]];
  let s=X.position([...base,['rR',5,y]]);
  assert.equal(can(s,[5,y],[4,y]),false,'inserting first screen exposes general');metrics.xiangqi.cannonScreenCases++;
  s=X.position([...base,['rR',4,y]]);
  assert.equal(can(s,[4,y],[5,y]),true,'removing sole screen relieves cannon check');metrics.xiangqi.cannonScreenCases++;
  const other=y===7?6:7;
  s=X.position([...base,['rR',5,y],['rP',4,other]]);
  assert.equal(can(s,[5,y],[4,y]),true,'adding second screen relieves check');metrics.xiangqi.cannonScreenCases++;
  s=X.position([...base,['rR',4,y],['rP',4,other]]);
  assert.equal(can(s,[4,y],[5,y]),false,'removing one of two screens exposes general');metrics.xiangqi.cannonScreenCases++;
 }
});
test('Xiangqi legal moves retain file-reflection and 180-degree color-swap symmetry over a seeded game',()=>{
 let state=X.initial(),seed=0x8271;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 const key=m=>m.from+':'+m.to;
 for(let turn=0;turn<75;turn++){
  const moves=X.legalMoves(state);if(!moves.length)break;
  for(const rotate of [false,true]){
   const remap=i=>rotate?89-i:Math.floor(i/9)*9+8-i%9;
   const board=Array(90).fill(null);
   state.board.forEach((piece,i)=>{if(piece)board[remap(i)]=rotate?(piece[0]==='r'?'b':'r')+piece[1]:piece;});
   const transformed=X.stateFromBoard(board,rotate?(state.turn==='r'?'b':'r'):state.turn);
   assert.deepEqual(X.legalMoves(transformed).map(key).sort(),moves.map(m=>key({from:remap(m.from),to:remap(m.to)})).sort());
   metrics.xiangqi.mirrorPositions++;
  }
  const m=moves[random()%moves.length],board=state.board.slice();board[m.to]=board[m.from];board[m.from]=null;state=X.stateFromBoard(board,state.turn==='r'?'b':'r');
 }
});

// Independent backgammon representation: each player's checkers indexed by
// distance to bearing off (1..24), rather than a signed shared-board array.
function normalized(pos,p){
 const mine=Array(25).fill(0),enemy=Array(25).fill(0);
 for(let i=0;i<24;i++){const d=p===0?i+1:24-i,n=pos.points[i]*(p===0?1:-1);mine[d]=Math.max(0,n);enemy[d]=Math.max(0,-n);}
 return {mine,enemy,bar:pos.bar[p],enemyBar:pos.bar[1-p],off:pos.off[p],enemyOff:pos.off[1-p]};
}
function oracleSingles(s,die){
 const starts=s.bar?[25]:Array.from({length:24},(_,i)=>i+1).filter(i=>s.mine[i]);
 if(s.off===15)return [];
 const allHome=!s.bar&&!s.mine.slice(7).some(Boolean),result=[];
 for(const from of starts){const to=from-die;
  if(to>=1){if(s.enemy[to]<2)result.push({from,to,die});}
  else if(allHome&&(to===0||!s.mine.slice(from+1).some(Boolean)))result.push({from,to:0,die});
 }
 return result;
}
function oracleStep(s,m){
 const next={...s,mine:s.mine.slice(),enemy:s.enemy.slice()};
 if(m.from===25)next.bar--;else next.mine[m.from]--;
 if(m.to===0)next.off++;else{if(next.enemy[m.to]){next.enemy[m.to]=0;next.enemyBar++;}next.mine[m.to]++;}
 return next;
}
function oracleTurns(s,dice){
 const endings=[];
 const search=(current,remaining,prefix)=>{
  let advanced=false;
  for(const die of new Set(remaining))for(const m of oracleSingles(current,die)){
   const rest=remaining.slice();rest.splice(rest.indexOf(die),1);advanced=true;search(oracleStep(current,m),rest,[...prefix,m]);
  }
  if(!advanced)endings.push(prefix);
 };
 search(s,dice,[]);
 const most=Math.max(...endings.map(t=>t.length));let valid=endings.filter(t=>t.length===most);
 if(most===1){const highest=Math.max(...valid.map(t=>t[0].die));valid=valid.filter(t=>t[0].die===highest);}
 return valid;
}
const turnKey=t=>t.map(m=>`${m.from}-${m.to}-${m.die}`).join('|');
function checkBackgammon(pos,p,dice){
 assert.ok(B.validPosition(pos),'test fixture must conserve 15 men per player');
 const expected=oracleTurns(normalized(pos,p),dice);
 const norm=m=>({from:m.from==='bar'?25:p===0?m.from+1:24-m.from,to:m.to==='off'?0:p===0?m.to+1:24-m.to,die:m.die});
 const actual=B.legalTurns(pos,p,dice);
 assert.deepEqual([...new Set(actual.map(t=>turnKey(t.map(norm))))].sort(),[...new Set(expected.map(turnKey))].sort(),JSON.stringify({pos,p,dice}));
 metrics.backgammon.turnSetsCompared++;metrics.backgammon.sequencesCompared+=expected.length;
 for(const turn of actual){let next=pos;for(const m of turn)next=B.applyMove(next,p,m);assert.ok(B.validPosition(next));}
 return actual;
}
test('Backgammon: force higher die, then reject a locally legal move that forfeits the second die',()=>{
 let points=Array(24).fill(0);points[21]=-2;points[18]=-13;
 let pos={points,bar:[1,0],off:[14,0]};
 let turns=checkBackgammon(pos,0,[1,2]);assert.ok(turns.every(t=>t.length===1&&t[0].die===2));
 points=Array(24).fill(0);points[5]=1;points[4]=-2;points[21]=-2;points[18]=-11;
 pos={points,bar:[1,0],off:[13,0]};turns=checkBackgammon(pos,0,[1,2]);
 assert.ok(turns.every(t=>t.length===2&&t[0].die===1&&t[0].from==='bar'));
 const match={...B.createMatch(),position:pos,phase:'roll',player:0},rolled=B.roll(match,1,2);
 assert.equal(B.availableMoves(rolled).some(m=>m.die===2),false);assert.throws(()=>B.play(rolled,{from:'bar',to:22,die:2}));
});
test('Backgammon all two-checker home distributions, both directions and all 21 dice rolls',()=>{
 for(const p of [0,1])for(let a=1;a<=6;a++)for(let b=a;b<=6;b++){
  const points=Array(24).fill(0),sign=p===0?1:-1,toBoard=d=>p===0?d-1:24-d;
  points[toBoard(a)]+=sign;points[toBoard(b)]+=sign;points[toBoard(24)]=-15*sign;
  const pos={points,bar:[0,0],off:p===0?[13,0]:[0,13]};
  for(let first=1;first<=6;first++)for(let second=first;second<=6;second++)checkBackgammon(pos,p,first===second?[first,first,first,first]:[first,second]);
 }
});
test('Backgammon reachable mixed positions and doubles agree with independent full-turn enumeration',()=>{
 let pos=B.initialPosition(),p=0,seed=0x2121;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 for(let n=0;n<100;n++){
  if(pos.off.includes(15)){pos=B.initialPosition();p=0;}
  const a=random()%6+1,b=n%8===0?a:random()%6+1,dice=a===b?[a,a,a,a]:[a,b];
  const turns=checkBackgammon(pos,p,dice),turn=turns[random()%turns.length];
  for(const m of turn)pos=B.applyMove(pos,p,m);
  p=1-p;
 }
});

// Exhaustive direct-supermove decomposition, with no capacity formula. Source
// is not reused as a new buffer: the game's standard automatic-transfer
// contract excludes both source and destination from initially empty buffers.
// An unrestricted manual sequence can sometimes move more; tested separately.
function canTransferBySingles(length,freeCells,buffers,emptyTarget){
 const initial={cols:[Array.from({length},(_,i)=>length-i),emptyTarget?[]:[length+1],...Array.from({length:buffers},()=>[])],cells:Array(freeCells).fill(0)};
 const serial=s=>s.cols.map(c=>c.join(',')).join('|')+';'+s.cells.slice().sort((a,b)=>a-b).join(',');
 const goal=s=>s.cols[1].length===length+(emptyTarget?0:1)&&s.cols[1].slice(-length).every((v,i)=>v===length-i);
 const queue=[initial],seen=new Set([serial(initial)]);
 for(let index=0;index<queue.length;index++){
  const state=queue[index];if(goal(state)){metrics.freecell.searchStates+=queue.length;return true;}
  const sources=[...state.cols.map((c,i)=>c.length&&c.at(-1)!==length+1?{kind:'col',i,card:c.at(-1)}:null),...state.cells.map((c,i)=>c?{kind:'cell',i,card:c}:null)].filter(Boolean);
  for(const src of sources){
   const destinations=[];
   state.cols.forEach((c,i)=>{if(i!==0&&!(src.kind==='col'&&src.i===i)&&(!c.length||c.at(-1)===src.card+1))destinations.push({kind:'col',i});});
   const empty=state.cells.indexOf(0);if(empty>=0&&src.kind!=='cell')destinations.push({kind:'cell',i:empty});
   for(const dst of destinations){
    const next={cols:state.cols.map(c=>c.slice()),cells:state.cells.slice()};
    if(src.kind==='col')next.cols[src.i].pop();else next.cells[src.i]=0;
    if(dst.kind==='col')next.cols[dst.i].push(src.card);else next.cells[dst.i]=src.card;
    const key=serial(next);if(!seen.has(key)){seen.add(key);queue.push(next);}
   }
  }
  assert.ok(queue.length<200000,'independent small-state search budget');
 }
 metrics.freecell.searchStates+=queue.length;return false;
}
function freecellFixture(length,freeCells,buffers,emptyTarget){
 const used=new Set(),make=(r,s)=>{const c=F.card(r,s);used.add(c);return c;};
 const source=Array.from({length},(_,i)=>make(length+2-i,(length-i)%2?1:0));
 const target=emptyTarget?[]:[make(length+3,(length+1)%2?1:0)];
 const board={seed:1,moves:0,columns:[source,target,...Array.from({length:6},()=>[])],cells:Array(4).fill(null),foundations:[0,0,0,0]};
 const rest=Array.from({length:52},(_,i)=>i).filter(c=>!used.has(c));
 for(let i=freeCells;i<4;i++)board.cells[i]=rest.pop();
 for(let i=2+buffers;i<8;i++)board.columns[i].push(rest.pop());
 board.columns[7].unshift(...rest);
 assert.ok(F.validBoard(board));return board;
}
test('FreeCell direct supermoves match independent single-card decomposition on small workspaces',()=>{
 for(const emptyTarget of [false,true])for(let cells=0;cells<=1;cells++)for(let buffers=0;buffers<=1;buffers++)for(let length=1;length<=5;length++){
  const possible=canTransferBySingles(length,cells,buffers,emptyTarget),board=freecellFixture(length,cells,buffers,emptyTarget);
  const move={from:{type:'column',index:0},to:{type:'column',index:1},count:length},actual=F.checkMove(board,move);
  assert.equal(actual.ok,possible,JSON.stringify({length,cells,buffers,emptyTarget}));
  if(actual.ok){const result=F.applyMove(board,move);assert.ok(F.validBoard(result.board));}
  metrics.freecell.singleCardSearches++;
 }
});
test('FreeCell still permits manual rearrangement beyond the standard direct-supermove capacity',()=>{
 let board=freecellFixture(3,0,1,true);
 const move=(from,to,count=1)=>({from:{type:'column',index:from},to:{type:'column',index:to},count});
 assert.equal(F.checkMove(board,move(0,1,3)).ok,false,'empty destination must not count as an initial spare buffer');
 const expected=board.columns[0].slice();
 for(const [from,to] of [[0,1],[0,2],[1,2],[0,1],[2,0],[2,1],[0,1]]){
  const result=F.applyMove(board,move(from,to));assert.ok(result.ok);board=result.board;assert.ok(F.validBoard(board));
 }
 assert.deepEqual(board.columns[1],expected);assert.equal(board.columns[0].length,0);assert.equal(board.columns[2].length,0);
});

// Occupancy-grid geometry, independent from the app's cached rectangle graph.
function freeByGrid(state){
 const removed=new Set(state.removed),occupied=new Set(),tiles=state.tiles.filter(t=>!removed.has(t.id));
 const key=(x,y,z)=>`${x}/${y}/${z}`;
 for(const t of tiles)for(let x=t.x;x<t.x+2;x++)for(let y=t.y;y<t.y+2;y++){const cell=key(x,y,t.z);assert.equal(occupied.has(cell),false,'tiles overlap within a layer');occupied.add(cell);}
 const height=Math.max(0,...tiles.map(t=>t.z));
 return new Set(tiles.filter(t=>{
  for(let z=t.z+1;z<=height;z++)for(let x=t.x;x<t.x+2;x++)for(let y=t.y;y<t.y+2;y++)if(occupied.has(key(x,y,z)))return false;
  const left=[t.y,t.y+1].some(y=>occupied.has(key(t.x-1,y,t.z))),right=[t.y,t.y+1].some(y=>occupied.has(key(t.x+2,y,t.z)));
  return !left||!right;
 }).map(t=>t.id));
}
test('All three Mahjong layouts: 144 inventory, occupancy geometry, certificate and restored victory',()=>{
 for(const layout of ['garden','bridge','stairs'])for(const seed of [0,2,17,42,99,20261201,0x7fffffff,0xffffffff]){
  let state=M.createGame(layout,seed);assert.equal(state.tiles.length,144);assert.equal(state.solution.length,72);
  const counts=new Map();for(const tile of state.tiles)counts.set(tile.face,(counts.get(tile.face)||0)+1);
  assert.equal(counts.size,42);assert.equal([...counts].filter(([face])=>/^flower-|^season-/.test(face)).every(([,n])=>n===1),true);assert.equal([...counts].filter(([face])=>!/^flower-|^season-/.test(face)).every(([,n])=>n===4),true);
  for(const pair of state.solution){
   const free=freeByGrid(state);
   for(const tile of state.tiles){assert.equal(M.access(state,tile.id).free,free.has(tile.id));metrics.mahjong.accessChecks++;}
   assert.ok(pair.every(id=>free.has(id)));const a=state.tiles[pair[0]],b=state.tiles[pair[1]];
   const match=(a.face===b.face)||(/^(flower|season)-/.test(a.face)&&a.face.split('-')[0]===b.face.split('-')[0]);assert.ok(match);
   const next=M.removePair(state,...pair);assert.ok(next.ok);state=next.state;metrics.mahjong.removedPairs++;
  }
  assert.equal(M.status(state),'won');assert.equal(M.remaining(state),0);
  const restored=M.restore(M.snapshot(state));assert.ok(restored);assert.equal(M.status(restored),'won');
  const undone=M.undo(restored);assert.equal(M.remaining(undone),2);assert.equal(M.pairs(undone).length,1);
  metrics.mahjong.deals++;
 }
});
