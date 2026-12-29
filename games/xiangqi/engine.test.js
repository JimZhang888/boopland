'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const S = require('./session.js');
const i = E.index;
const has = (s, fx, fy, tx, ty) => E.legalMoves(s).some(m => m.from === i(fx,fy) && m.to === i(tx,ty));
const setup = (entries, turn = 'r') => E.position([['rK',4,9],['bK',3,0],...entries],turn);

// Deliberately destination-based oracle: no engine move-generation helpers.
function referenceReach(board, from, to) {
  const p = board[from], q = board[to];
  if (!p || from === to || (q && q[0] === p[0])) return false;
  const x=from%9, y=Math.floor(from/9), u=to%9, v=Math.floor(to/9);
  const dx=u-x, dy=v-y, ax=Math.abs(dx), ay=Math.abs(dy), side=p[0];
  function middleCount() {
    if (dx && dy) return Infinity;
    let count=0;
    for(let a=x+Math.sign(dx), b=y+Math.sign(dy);a!==u||b!==v;a+=Math.sign(dx),b+=Math.sign(dy)) if(board[b*9+a]) count++;
    return count;
  }
  const homePalace = u>=3&&u<=5&&(side==='r'?v>=7:v<=2);
  switch(p[1]) {
    case 'R': return (dx===0||dy===0)&&middleCount()===0;
    case 'C': return (dx===0||dy===0)&&middleCount()===(q?1:0);
    case 'H': return ((ax===2&&ay===1)&&!board[y*9+x+Math.sign(dx)])||((ax===1&&ay===2)&&!board[(y+Math.sign(dy))*9+x]);
    case 'E': return ax===2&&ay===2&&(side==='r'?v>=5:v<=4)&&!board[((y+v)/2)*9+(x+u)/2];
    case 'A': return ax===1&&ay===1&&homePalace;
    case 'K': return (ax+ay===1&&homePalace)||(dx===0&&q?.[1]==='K'&&middleCount()===0);
    case 'P': return (dx===0&&dy===(side==='r'?-1:1))||(ay===0&&ax===1&&(side==='r'?y<=4:y>=5));
    default: return false;
  }
}
function referenceCheck(board, side) {
  const king=board.indexOf(side+'K');
  return king<0||board.some((p,from)=>p&&p[0]!==side&&referenceReach(board,from,king));
}
function referenceLegal(s) {
  const result=[];
  for(let from=0;from<90;from++) if(s.board[from]?.[0]===s.turn) for(let to=0;to<90;to++) {
    if(s.board[to]?.[1]==='K'||!referenceReach(s.board,from,to)) continue;
    const b=s.board.slice(); b[to]=b[from]; b[from]=null;
    if(!referenceCheck(b,s.turn)) result.push(`${from}:${to}`);
  }
  return result.sort();
}
test('initial position has 32 pieces, red first, and independently known 44 legal moves',()=>{
  const s=E.initial(); assert.equal(s.board.filter(Boolean).length,32); assert.equal(s.turn,'r');
  assert.equal(E.legalMoves(s).length,44); assert.equal(E.status(s).over,false);
});
test('initial depth-two perft is 1920',()=>{
  let nodes=0; const s=E.initial(); for(const m of E.legalMoves(s)) nodes+=E.legalMoves(E.play(s,m)).length;
  assert.equal(nodes,1920);
});
test('rook respects board edge, friendly blockers and first enemy capture',()=>{
  const s=setup([['rR',0,5],['rP',0,3],['bP',3,5],['bH',5,5]]);
  assert(has(s,0,5,0,4)); assert(!has(s,0,5,0,2)); assert(!has(s,0,5,0,3));
  assert(has(s,0,5,3,5)); assert(!has(s,0,5,4,5)); assert(!has(s,0,5,1,4));
});
test('cannon cannot capture with zero screens or land on an empty square beyond a screen',()=>{
  const s=setup([['rC',0,5],['bP',0,2]]);
  assert(!has(s,0,5,0,2)); assert(has(s,0,5,0,3)); assert(!has(s,0,5,0,1));
});
test('cannon captures over exactly one screen, never two, including friendly screens',()=>{
  for(const screen of ['rP','bP']) {
    const s=setup([['rC',0,5],[screen,0,4],['bH',0,2],['bR',0,0]]);
    assert(has(s,0,5,0,2)); assert(!has(s,0,5,0,3)); assert(!has(s,0,5,0,0));
  }
});
test('all eight horse jumps use the correct orthogonal leg',()=>{
  const from=i(4,4), base=Array(90).fill(null); base[from]='rH';
  assert.equal(E.targets(base,from).length,8);
  for(const [lx,ly,blocked] of [[5,4,[[6,3],[6,5]]],[3,4,[[2,3],[2,5]]],[4,3,[[3,2],[5,2]]],[4,5,[[3,6],[5,6]]]]) {
    const b=base.slice();b[i(lx,ly)]='bP'; assert.equal(E.targets(b,from).length,6);
    for(const [x,y] of blocked) assert(!E.targets(b,from).includes(i(x,y)));
  }
});
test('elephant eye blocks both colours and neither colour may cross river',()=>{
  for(const [side,y,targetY,eyeY] of [['r',5,7,6],['b',4,2,3]]) {
    const b=Array(90).fill(null); b[i(4,y)]=side+'E';
    assert(E.targets(b,i(4,y)).every(to=>side==='r'?Math.floor(to/9)>=5:Math.floor(to/9)<=4));
    assert(E.targets(b,i(4,y)).includes(i(6,targetY)));
    b[i(5,eyeY)]='rP';assert(!E.targets(b,i(4,y)).includes(i(6,targetY)));
  }
});
test('advisors stay diagonal inside their own palace',()=>{
  for(const [side,y] of [['r',7],['b',2]]) {
    const b=Array(90).fill(null);b[i(3,y)]=side+'A';
    assert.deepEqual(E.targets(b,i(3,y)),[i(4,side==='r'?8:1)]);
  }
});
test('general takes one orthogonal palace step, never diagonal',()=>{
  for(const [side,y] of [['r',7],['b',2]]) {
    const b=Array(90).fill(null);b[i(3,y)]=side+'K';
    assert.deepEqual(E.targets(b,i(3,y)).sort((a,b)=>a-b),[i(4,y),i(3,side==='r'?8:1)].sort((a,b)=>a-b));
  }
});
test('soldiers move forward, gain sideways only after crossing and never move backward',()=>{
  for(const [side,home,away,step] of [['r',5,4,-1],['b',4,5,1]]) {
    const b=Array(90).fill(null);b[i(4,home)]=side+'P';
    assert.deepEqual(E.targets(b,i(4,home)),[i(4,home+step)]);
    b[i(4,home)]=null;b[i(4,away)]=side+'P';
    assert.deepEqual(E.targets(b,i(4,away)).sort((a,b)=>a-b),[i(4,away+step),i(3,away),i(5,away)].sort((a,b)=>a-b));
  }
});
test('soldier at the last rank can still move sideways, and cannot wrap the edge',()=>{
  const b=Array(90).fill(null); b[0]='rP'; assert.deepEqual(E.targets(b,0),[1]);
  b[0]=null;b[89]='bP';assert.deepEqual(E.targets(b,89),[88]);
});
test('generals facing attack each other; removing their only blocker is illegal',()=>{
  const s=E.position([['rK',4,9],['bK',4,0],['rR',4,5]]);
  assert(!E.inCheck(s.board,'r'));assert(!has(s,4,5,3,5));assert(has(s,4,5,4,4));
  const b=s.board.slice();b[i(4,5)]=null;assert(E.inCheck(b,'r'));assert(E.inCheck(b,'b'));
});
test('a pinned piece cannot expose its own general to a rook',()=>{
  const s=setup([['bR',4,0],['rR',4,6]]);
  assert(!has(s,4,6,3,6));assert(has(s,4,6,4,5));
});
test('moving a cannon screen away is legal, adding a screen against own general is not',()=>{
  const s=setup([['bC',4,0],['rR',3,6]]);
  assert(!E.inCheck(s.board,'r'));assert(!has(s,3,6,4,6));
  const t=setup([['bC',4,0],['rR',4,6]]);assert(E.inCheck(t.board,'r'));assert(has(t,4,6,3,6));
});
test('check must be answered; unrelated moves are rejected without mutating state',()=>{
  const s=setup([['bR',4,0],['rR',0,7]]),before=JSON.stringify(s);
  assert.throws(()=>E.play(s,{from:i(0,7),to:i(0,6)}),/Illegal/);
  assert.equal(JSON.stringify(s),before);assert(has(s,0,7,4,7));
});
test('rook, cannon and pawn lessons each have a real one-move mate',()=>{
  for(const [id,from,to] of [['rook',i(0,1),i(0,0)],['cannon',i(0,3),i(4,3)],['pawns',i(4,2),i(4,1)]]) {
    const s=E.scenario(id);assert(!E.inCheck(s.board,'b'));assert(!E.status(s).over);
    const lesson=S.create(id);
    assert.deepEqual(S.hint(lesson),{from,to});
    assert.equal(lesson.moves.length,0);
    assert.deepEqual(E.status(E.play(s,{from,to})),{over:true,winner:'r',reason:'mate'});
  }
});
test('stalemate is a loss for the side without moves, not a draw',()=>{
  const s=E.position([['rK',4,9],['bK',4,0],['rP',4,5],['rR',3,1],['rR',5,1]],'b');
  assert(!E.inCheck(s.board,'b'));assert.deepEqual(E.status(s),{over:true,winner:'r',reason:'stalemate'});
});
test('black can win by mate; a finished position accepts no further move',()=>{
  const r=E.play(E.scenario('rook'),{from:i(0,1),to:i(0,0)});
  const b=E.stateFromBoard(r.board.slice().reverse().map(p=>p?(p[0]==='r'?'b':'r')+p[1]:null),'r');
  assert.deepEqual(E.status(b),{over:true,winner:'b',reason:'mate'});assert.equal(E.chooseMove(b),null);
  assert.throws(()=>E.play(b,{from:i(4,9),to:i(3,9)}));
});
test('threefold non-checking repetition is a draw',()=>{
  let s=E.initial();
  const cycle=[[i(1,9),i(2,7)],[i(1,0),i(2,2)],[i(2,7),i(1,9)],[i(2,2),i(1,0)]];
  for(let n=0;n<2;n++) for(const [from,to] of cycle) s=E.play(s,{from,to});
  assert.deepEqual(E.status(s),{over:true,winner:null,reason:'repetition'});
});
test('one-sided perpetual check loses at the third repeated position',()=>{
  let s=E.position([['rK',4,9],['rP',4,5],['bK',4,0],['rR',5,1]]);
  const cycle=[[i(5,1),i(4,1)],[i(4,0),i(5,0)],[i(4,1),i(5,1)],[i(5,0),i(4,0)]];
  for(let n=0;n<2;n++)for(const [from,to] of cycle)s=E.play(s,{from,to});
  assert.deepEqual(E.status(s),{over:true,winner:'b',reason:'perpetual'});
});
test('120 quiet plies draw; capture and pawn move reset quiet counter',()=>{
  const s=E.initial();s.halfmove=120;assert.equal(E.status(s).reason,'quiet');
  s.halfmove=119;assert.equal(E.play(s,{from:i(0,6),to:i(0,5)}).halfmove,0);
  const c=setup([['rR',0,5],['bP',0,4]]);c.halfmove=119;
  assert.equal(E.play(c,{from:i(0,5),to:i(0,4)}).halfmove,0);
});
test('geometric oracle checks all 90 origins, both colours and every piece type with seeded blockers',()=>{
  const rand=E.seeded(0x20261201);
  for(const side of ['r','b'])for(const type of ['R','H','C','P','E','A','K'])for(let from=0;from<90;from++) {
    const b=Array(90).fill(null);for(let n=0;n<8;n++)b[Math.floor(rand()*90)]=rand()<0.5?'rP':'bP';
    b[from]=side+type;
    const actual=E.targets(b,from).sort((a,b)=>a-b),expected=[];
    for(let to=0;to<90;to++)if(referenceReach(b,from,to))expected.push(to);
    assert.deepEqual(actual,expected,`${side}${type} from ${from}`);
  }
});
test('seeded random play matches an independent self-check oracle and preserves invariants',()=>{
  const random=E.seeded(0x514e47);
  for(let game=0;game<6;game++) {
    let s=E.initial();
    for(let ply=0;ply<55&&!E.status(s).over;ply++) {
      const moves=E.legalMoves(s);
      assert.deepEqual(moves.map(m=>`${m.from}:${m.to}`).sort(),referenceLegal(s));
      const snapshot=JSON.stringify(s),m=moves[Math.floor(random()*moves.length)],next=E.play(s,m);
      assert.equal(JSON.stringify(s),snapshot);assert(!referenceCheck(next.board,s.turn));
      assert.equal(next.board.filter(p=>p==='rK').length,1);assert.equal(next.board.filter(p=>p==='bK').length,1);
      assert(next.board.filter(Boolean).length<=s.board.filter(Boolean).length);s=next;
    }
  }
});
for(const difficulty of ['easy','strong'])test(`${difficulty} AI returns only legal moves, deterministic for a fixed seed, and finds mate`,()=>{
  let s=E.initial();
  for(let ply=0;ply<8&&!E.status(s).over;ply++) {
    const m=E.chooseMove(s,difficulty,123+ply);assert(m);assert(E.legalMoves(s).some(x=>x.from===m.from&&x.to===m.to));s=E.play(s,m);
  }
  const puzzle=E.scenario('rook'),a=E.chooseMove(puzzle,difficulty,42),b=E.chooseMove(puzzle,difficulty,42);
  assert.deepEqual(a,b);assert.equal(E.status(E.play(puzzle,a)).winner,'r');
});
test('save restoration replays every move, including whose turn and repetition history',()=>{
  let s=S.create();s=S.move(s,{from:i(0,6),to:i(0,5)});s=S.move(s,{from:i(0,3),to:i(0,4)});
  const restored=S.restore(S.serialize(s));assert.deepEqual(restored,s);
});
test('corrupt, unsupported, impossible and oversized saves are rejected',()=>{
  for(const bad of ['',null,'{','null','[]','x'.repeat(150001),JSON.stringify({version:9}),JSON.stringify({version:1,moves:[],previous:[]}),JSON.stringify({version:1,mode:'classic',difficulty:'easy',previous:[],moves:[{from:54,to:45},{from:54,to:44}]})])assert.equal(S.restore(bad),null);
  const valid=JSON.parse(S.serialize(S.create()));
  for(const patch of [{difficulty:'god'},{mode:'unknown'},{previous:['x']},{moves:[{from:NaN,to:1}]},{moves:[{from:-1,to:90}]},{previous:['r']}])assert.equal(S.restore(JSON.stringify({...valid,...patch})),null);
});
test('unavailable storage never prevents play',()=>{
  const denied={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
  assert.equal(S.load(denied,'x'),null);assert.equal(S.save(denied,'x',S.create()),false);
  assert.equal(S.move(S.create(),{from:54,to:45}).moves.length,1);
});
test('undo before and after AI reply returns to the previous human turn',()=>{
  const start=S.create();assert.equal(S.undo(start),start);
  const one=S.move(start,{from:54,to:45});assert.deepEqual(S.undo(one),start);
  const two=S.move(one,{from:27,to:36});assert.deepEqual(S.undo(two),start);
});
test('undo and restart work after victory, and reject replay beyond game over',()=>{
  const start=S.create('rook'),won=S.move(start,{from:9,to:0});
  assert.equal(E.status(S.current(won)).winner,'r');assert.deepEqual(S.undo(won),start);assert.deepEqual(S.restart(won),start);
  const data=JSON.parse(S.serialize(won));data.moves.push({from:4,to:3});assert.equal(S.restore(JSON.stringify(data)),null);
});
test('three-game match progression, scoring, final boundary and restart preserve completed rounds',()=>{
  let s=S.create('match','strong');assert.equal(S.nextRound(s),null);
  const mate=E.play(E.scenario('rook'),{from:9,to:0});
  s={...s,states:[mate]};assert.equal(S.score(s),2);s=S.nextRound(s);assert.deepEqual(s.previous,['r']);
  assert.deepEqual(S.restart(s).previous,['r']);
  s={...s,states:[mate]};s=S.nextRound(s);assert.equal(s.previous.length,2);
  s={...s,states:[mate]};assert.equal(S.score(s),6);assert.equal(S.nextRound(s),null);
  assert.equal(S.restore(S.serialize(S.create('match','easy',['r',null]))).previous.length,2);
});
for(const [file,winner,reason] of [['win','r','mate'],['loss','b','stalemate']])test(`full standard-start ${file} game replays, finishes correctly, and can be undone`,()=>{
  const raw=require('node:fs').readFileSync(require('node:path').join(__dirname,'qa',file+'-fixture.json'),'utf8');
  const session=S.restore(raw);assert(session);assert.deepEqual(E.status(S.current(session)),{over:true,winner,reason});
  assert(!E.status(S.current(S.undo(session))).over);assert.equal(S.current(S.undo(session)).turn,'r');
  assert.equal(S.nextRound(session).previous[0],winner);
});
