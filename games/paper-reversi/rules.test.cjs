const test = require('node:test');
const assert = require('node:assert/strict');
const { BLACK, WHITE, captures, opening, resolveTurn, play, count, chooseMove } = require('./rules');

const boardFrom = rows => Int8Array.from(rows.join(''), token => ({ B: BLACK, W: WHITE, '.': 0 })[token]);

test('standard opening, illegal click and edge boundaries', () => {
  const state = opening();
  assert.deepEqual(state.moves.map(m => m.square), [19, 26, 37, 44]);
  assert.equal(play(state, 0), state);
  assert.equal(play(state, 27), state);
  const edge = new Int8Array(64);
  edge[8] = WHITE;
  edge[9] = BLACK;
  assert.deepEqual(captures(edge, BLACK, 7), []);
  assert.deepEqual(count(play(state, 19).board), { black: 4, white: 1 });
  assert.deepEqual(count(state.board), { black: 2, white: 2 });
});

test('one move flips all eight rays, including two discs on each ray', () => {
  const board = new Int8Array(64);
  for (const step of [-9, -8, -7, -1, 1, 7, 8, 9]) {
    board[27 + step] = board[27 + 2 * step] = WHITE;
    board[27 + 3 * step] = BLACK;
  }
  const state = resolveTurn(board, BLACK);
  assert.equal(captures(board, BLACK, 27).length, 16);
  const next = play(state, 27);
  assert.deepEqual(count(next.board), { black: 25, white: 0 });
  assert.equal(next.turn, 0);
});

test('when black must pass, white keeps the turn with exactly two options', () => {
  const board = boardFrom(['WWWWWWWW','WBBBBBBB','WWBBWWBB','WWBWBWB.','WWWBBWBB','WWBWBWBW','WBBBWBBB','W.BBBBB.']);
  const next = play(resolveTurn(board, WHITE), 31);
  assert.equal(next.passed, BLACK);
  assert.equal(next.turn, WHITE);
  assert.deepEqual(next.moves.map(m => m.square), [57, 63]);
});

test('when white must pass, black can immediately place the final disc', () => {
  const board = boardFrom(['BBWWWWW.','WWWWWWWW','WBWWWBWW','WBWBBWBW','WWBBBBBB','WWBWBWBW','WWWBBBWW','.WWWBWWW']);
  const next = play(resolveTurn(board, BLACK), 7);
  assert.equal(next.passed, WHITE);
  assert.equal(next.turn, BLACK);
  assert.deepEqual(next.moves.map(m => m.square), [56]);
  assert.equal(play(next, 56).turn, 0);
});

test('two blocked sides end the game with one empty square and both colours present', () => {
  const board = boardFrom(['.BBBBBBB','WBBWWWWW','WBBBWBBB','WBWWBWBB','WBWWWWBB','WBWWWWBB','WWWWWW.B','WBBBBBBB']);
  const next = play(resolveTurn(board, BLACK), 54);
  assert.equal(next.board[0], 0);
  assert.equal(next.turn, 0);
  assert.equal(chooseMove(next, 'advanced'), null);
  assert.deepEqual(count(next.board), { black: 37, white: 26 });
});

test('beginner samples legal moves; advanced claims the available corner', () => {
  const openingState = opening();
  for (const [i, move] of openingState.moves.entries()) {
    assert.equal(chooseMove(openingState, 'easy', () => (i + 0.5) / 4), move.square);
  }
  const board = boardFrom(['WBB.WWW.','.BB.WBB.','WBBWB...','B.WBWWW.','.WBWWW..','WBWWWWW.','B.WW..W.','..WWW.WB']);
  const state = resolveTurn(board, WHITE);
  assert.ok(state.moves.length > 1);
  assert.ok([0, 7, 56, 63].includes(chooseMove(state, 'advanced', () => 0)));
});

test('advanced avoids H7 beside the unclaimed H8 corner despite the same capture', () => {
  const board = boardFrom(['........','......B.','.B.B.BB.','..BWBW..','...BWWW.','.....WB.','........','........']);
  const state = resolveTurn(board, WHITE);
  const chosen = chooseMove(state, 'advanced', () => 0);
  assert.equal(board[63], 0);
  assert.equal(captures(board, WHITE, 55).length, 1);
  assert.equal(captures(board, WHITE, chosen).length, 1);
  assert.ok(![54, 55, 62].includes(chosen));
});

test('advanced limits the reply when D2 and F4 both flip one disc', () => {
  const board = boardFrom(['........','........','..WB....','...WB...','...BB...','....B...','........','........']);
  const state = resolveTurn(board, WHITE);
  assert.equal(captures(board, WHITE, 11).length, 1);
  assert.equal(captures(board, WHITE, 29).length, 1);
  assert.equal(play(state, 11).moves.length, 4);
  assert.equal(play(state, 29).moves.length, 6);
  assert.equal(chooseMove(state, 'advanced', () => 0), 11);
});

test('twenty seeded complete games advance one empty square per move and terminate', () => {
  let seed = 41;
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  for (let game = 0; game < 20; game++) {
    let state = opening(), occupied = 4;
    while (state.turn) {
      const square = chooseMove(state, state.turn === WHITE ? 'advanced' : 'easy', random);
      assert.ok(state.moves.some(move => move.square === square));
      state = play(state, square);
      const { black, white } = count(state.board);
      assert.equal(black + white, ++occupied);
      assert.ok(occupied <= 64);
    }
    assert.equal(resolveTurn(state.board, BLACK).turn, 0);
    assert.equal(resolveTurn(state.board, WHITE).turn, 0);
  }
});

const R = require('./rules');
const B = require('./book');

// Deliberately independent move generation and exhaustive search. Fixed
// perspective, no alpha-beta, no reuse of production flips or pass handling.
function reference(b, p) {
  const children = new Map();
  for(let i=0;i<64;i++){
    if(b[i]) continue;
    const next=b.slice();
    for(let y=-1;y<=1;y++) for(let x=-1;x<=1;x++){
      if(!x&&!y) continue;
      let row=Math.floor(i/8)+y, col=i%8+x, stack=[];
      while(row>=0 && col>=0 && row<8 && col<8){
        const n=8*row+col;
        if(b[n]===-p) stack.push(n);
        else {
          if(b[n]===p&&stack.length) {
            next[i]=p;
            for(const f of stack)next[f]=p;
          }
          break;
        }
        row+=y;col+=x;
      }
    }
    if(next[i])children.set(i,next);
  }
  return children;
}
function brute(board,side,p,pass=false){
  const next=reference(board,side);
  if(!next.size)return pass?board.reduce((s,v)=>s+v*p,0):brute(board,-side,p,true);
  const values=Array.from(next.values(),child=>brute(child,-side,p));
  return side===p?Math.max(...values):Math.min(...values);
}
test('all lesson and tour starts reconstruct from legal lines, both colours match the reference',()=>{
  let positions=0;
  for(const opt of [...B.lessons,...B.tour]){
    const path=Array.from(opt.line.matchAll(/([A-H])([1-8])/g),m=>'ABCDEFGH'.indexOf(m[1])+8*(Number(m[2])-1));
    const states=B.replay(opening(),path);
    for(const state of states) {
      positions++;
      const ref=reference(state.board,state.turn);
      assert.deepEqual(state.moves.map(m=>m.square),[...ref.keys()]);
      for(const [square,b] of ref) assert.deepEqual(play(state,square).board,b);
    }
    assert.deepEqual(states.at(-1),opt.start);
  }
  console.log({positions});
});
test('twelve lessons, unique goals, exhaustive margins and opponent replies',()=>{
  B.lessons.forEach((opt,i)=>{
    const s=opt.start;
    const list=R.analyze(s);
    const solutions=list.filter(m=>opt.goal?opt.goal(m):m.value>=opt.target);
    assert.equal(solutions.length,1);
    assert.equal(B.coord(solutions[0].square),['E6','F5','A1','F5','G6','C8','C5','G5','A3','H1','A6','C8'][i]);
    if(opt.goal) {
      for(const m of list) assert.equal(B.finished(opt,[s,play(s,m.square)]),m===solutions[0]);
    }else{
      const ref=reference(s.board,s.turn);
      for(const m of list)assert.equal(m.value,brute(ref.get(m.square),-s.turn,s.turn));
      const states=[s];
      while(states.at(-1).turn)states.push(play(states.at(-1),chooseMove(states.at(-1),'expert',()=>0)));
      assert.equal(B.finished(opt,states),true);
      assert.equal(R.margin(states.at(-1).board,s.turn),solutions[0].value);
    }
  });
});
test('last ten exact at tour finale, both signs, pass chains and no board mutation',()=>{
  let s=B.tour.at(-1).start;
  while(R.empties(s.board)>10)s=play(s,chooseMove(s,'expert',()=>0));
  const before=s.board.slice(), ref=reference(before,s.turn);
  for(const m of R.exactMoves(s)){
    assert.equal(m.value,brute(ref.get(m.square),-s.turn,s.turn));
  }
  assert.deepEqual(s.board,before);
  assert.throws(()=>R.exactMoves(opening()),RangeError);
});
test('tour can be finished, replay leaves main line intact and error scan finds exact loss',()=>{
  for(const opt of B.tour){
    const states=[opt.start];
    while(states.at(-1).turn){
      const s=states.at(-1);
      states.push(play(s,chooseMove(s,s.turn===opt.side?'expert':opt.level,()=>0)));
    }
    assert.ok(R.margin(states.at(-1).board,opt.side)>=0);
  }
  const start=B.lessons[10].start;
  const line=[63],states=B.replay(start,line);
  const wrong=R.mistakes(states,line,-1)[0];
  assert.equal(wrong.loss,10);
  assert.equal(wrong.best.square,40);
  assert.equal(B.replay(start,[40])[1].board[63],0);
  assert.equal(states[1].board[63],-1);
});
test('connection of saved lines, rejection of forged moves, invalid versions and corrupt progress',()=>{
  const old=B.restore(null);
  assert.deepEqual(B.restore({v:33,lines:{solo:[19]}}),old);
  const data=B.restore({v:1,mode:'tour',stage:3,level:'wrong',lines:{solo:[19,18],local:[0],tour1:'abc',lesson0:[44,27]},awards:{tour1:64,lesson2:-4,lesson3:1}});
  assert.deepEqual(data.lines,{solo:[19,18]});
  assert.equal(data.stage,0);
  assert.equal(data.level,'easy');
  assert.deepEqual(data.awards,{lesson3:1});
});
