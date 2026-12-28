const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const S=require('./session.js');
const pos=E.fromFEN;
const list=s=>E.legalMoves(s).map(E.uci);
const sequence=(g,moves)=>{for(const move of moves.split(' '))assert.ok(g.move(move),move);return g;};

test('Initial position independent published perft counts, depths 1–4',()=>{
  const s=pos(E.START);
  for(const [depth,n] of [[1,20],[2,400],[3,8902],[4,197281]])assert.equal(E.perft(s,depth),n);
});
test('Kiwipete castling, pins and captures: perft 48, 2039, 97862',()=>{
  const s=pos('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
  for(const [d,n] of [[1,48],[2,2039],[3,97862]])assert.equal(E.perft(s,d),n);
});
test('Rook/pawn endgame perft exposes en-passant and discovered checks',()=>{
  const s=pos('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1');
  for(const [d,n] of [[1,14],[2,191],[3,2812],[4,43238]])assert.equal(E.perft(s,d),n);
});
test('Promotion/castling tactical perft regression',()=>{
  const s=pos('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1');
  for(const [d,n] of [[1,6],[2,264],[3,9467]])assert.equal(E.perft(s,d),n);
});
test('Both white castlings relocate rook and clear rights; undo restores exact state',()=>{
  for(const [u,king,rook] of [['e1g1','g1','f1'],['e1c1','c1','d1']]) {
    const g=new E.Game('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'),before=E.toFEN(g.state);
    assert.ok(g.move(u));assert.equal(g.state.board[E.index(king)],'K');assert.equal(g.state.board[E.index(rook)],'R');assert.equal(g.state.castling,'kq');
    g.undo();assert.equal(E.toFEN(g.state),before);
  }
});
test('Both black castlings and queenside attacked b-file exception',()=>{
  for(const u of ['e8g8','e8c8'])assert.ok(new E.Game('r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1').move(u));
  assert.ok(list(pos('4k3/8/8/8/8/8/1r6/R3K3 w Q - 0 1')).includes('e1c1'));
});
test('Castling is forbidden while checked, through check, onto check, or with b-file obstruction',()=>{
  for(const fen of ['4kr2/8/8/8/8/8/8/4K2R w K - 0 1','4k1r1/8/8/8/8/8/8/4K2R w K - 0 1','k3r3/8/8/8/8/8/8/4K2R w K - 0 1'])assert.ok(!list(pos(fen)).includes('e1g1'));
  assert.ok(!list(pos('4k3/8/8/8/8/8/8/RN2K3 w Q - 0 1')).includes('e1c1'));
});
test('Rook movement and capture irrevocably remove the corresponding castling right',()=>{
  const g=new E.Game('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  sequence(g,'h1h2 h8h7 h2h1 h7h8');assert.equal(g.state.castling,'Qq');
  const h=new E.Game('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');assert.ok(h.move('a1a8'));assert.equal(h.state.castling,'Kk');
});
test('White and black en-passant remove the bypassed pawn and reset the counter',()=>{
  for(const [fen,move,captured,piece] of [['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2','e5d6','d5','P'],['4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 2','e4d3','d4','p']]){
    const g=new E.Game(fen);assert.ok(g.move(move));assert.equal(g.state.board[E.index(captured)],null);assert.equal(g.state.board[E.index(move.slice(2,4))],piece);assert.equal(g.state.halfmove,0);assert.equal(g.state.ep,-1);
  }
});
test('En-passant expires after one ply and cannot expose a rook line against own king',()=>{
  const s=pos('4k3/8/8/r4pPK/8/8/8/8 w - f6 0 2');assert.ok(!list(s).includes('g5f6'));
  const g=new E.Game('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');sequence(g,'e1f1 e8f8');assert.ok(!list(g.state).includes('e5d6'));
});
test('Pinned en-passant rights do not change repetition key; legal en-passant does',()=>{
  const pinned=pos('4k3/8/8/r4pPK/8/8/8/8 w - f6 0 2');assert.equal(E.positionKey(pinned),E.positionKey({...pinned,ep:-1}));
  const legal=pos('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');assert.notEqual(E.positionKey(legal),E.positionKey({...legal,ep:-1}));
});
test('All four promotions and capture-promotions are explicit; missing choice is illegal',()=>{
  for(const p of ['q','r','b','n']) {
    const g=new E.Game('1r2k3/P7/8/8/8/8/8/4K3 w - - 0 1');assert.ok(g.move('a7b8'+p));assert.equal(g.state.board[1],p.toUpperCase());
    const h=new E.Game('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');assert.ok(h.move('a7a8'+p));
    const b=new E.Game('4k3/8/8/8/8/8/p7/4K3 b - - 0 1');assert.ok(b.move('a2a1'+p));
  }
  assert.equal(new E.Game('4k3/P7/8/8/8/8/8/4K3 w - - 0 1').move('a7a8'),null);
});
test('Pinned pieces, adjacent kings, and protected capture preserve king safety',()=>{
  const s=pos('4r1k1/8/8/8/8/8/4R3/4K3 w - - 0 1');assert.ok(!list(s).includes('e2d2'));assert.ok(list(s).includes('e2e8'));
  const k=pos('8/8/8/8/4k3/8/4K3/8 w - - 0 1');assert.ok(!list(k).includes('e2e3'));
  assert.throws(()=>pos('8/8/8/8/8/4k3/4K3/8 w - - 0 1'));
});
test('Fools mate: loss, SAN, no further play, undo and restart',()=>{
  const g=sequence(new E.Game(),'f2f3 e7e5 g2g4 d8h4');assert.deepEqual(g.status(),{over:true,reason:'checkmate',winner:'b',check:true});assert.equal(g.history.at(-1).san,'Qh4#');
  assert.equal(g.move('a2a3'),null);g.undo();assert.equal(g.status().over,false);assert.ok(g.move('d8h4'));g.reset();assert.equal(E.toFEN(g.state),E.START);assert.equal(g.keys.length,1);
});
test('Scholars mate: white win',()=>{
  const g=sequence(new E.Game(),'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7');assert.equal(g.status().winner,'w');assert.equal(g.status().reason,'checkmate');
});
test('Stalemate differs from checkmate',()=>{
  const s=pos('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1');assert.equal(E.outcome(s).reason,'stalemate');assert.equal(E.inCheck(s),false);
});
test('Threefold counts side, rights and usable en-passant; undo removes occurrence',()=>{
  const g=sequence(new E.Game(),'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8');assert.equal(g.status().reason,'repetition');g.undo();assert.equal(g.status().over,false);
  const s=pos(E.START);assert.notEqual(E.positionKey(s),E.positionKey({...s,turn:'b'}));assert.notEqual(E.positionKey(s),E.positionKey({...s,castling:''}));
});
test('50 moves means 100 halfmoves; pawn/capture resets, mate has priority',()=>{
  const g=new E.Game('4k3/8/8/8/8/8/R7/4K3 w - - 99 60');assert.equal(g.status().over,false);assert.ok(g.move('a2a3'));assert.equal(g.status().reason,'fifty');
  const p=new E.Game('4k3/8/8/8/8/8/P7/4K3 w - - 99 60');assert.ok(p.move('a2a3'));assert.equal(p.state.halfmove,0);assert.equal(p.status().over,false);
  const c=new E.Game('4k3/8/8/8/8/r7/R7/4K3 w - - 99 60');assert.ok(c.move('a2a3'));assert.equal(c.state.halfmove,0);
  assert.equal(E.outcome(pos('7k/6Q1/5K2/8/8/8/8/8 b - - 100 70')).reason,'checkmate');
});
test('Dead basic endings: lone kings, minor, same-color bishops; not two knights or opposite bishops',()=>{
  for(const fen of ['4k3/8/8/8/8/8/8/4K3 w - - 0 1','4k3/8/8/8/8/8/8/2B1K3 w - - 0 1','4k3/8/8/8/8/8/8/2N1K3 w - - 0 1','4kb2/8/8/8/8/8/8/2B1K3 w - - 0 1'])assert.equal(E.outcome(pos(fen)).reason,'material');
  for(const fen of ['4k3/8/8/8/8/8/8/1NN1K3 w - - 0 1','2b1k3/8/8/8/8/8/8/2B1K3 w - - 0 1'])assert.equal(E.insufficient(pos(fen)),false);
});
test('Both AIs return legal moves, deterministic with seed and find mate in one',()=>{
  for(const level of ['easy','hard']) {
    const g=new E.Game();const m=E.chooseMove(g,level,{seed:42});assert.ok(list(g.state).includes(E.uci(m)));assert.deepEqual(E.chooseMove(g,level,{seed:42}),m);
    const mate=new E.Game('7k/8/5KQ1/8/8/8/8/8 w - - 0 1'),best=E.chooseMove(mate,level,{seed:17});assert.ok(mate.move(best));assert.equal(mate.status().winner,'w');
    assert.equal(E.chooseMove(mate,level),null);
  }
});
test('Seeded random legal games preserve FEN, king safety, replay and undo invariants',()=>{
  let seed=0xc0ffee;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
  for(let trial=0;trial<12;trial++) {
    const g=new E.Game();
    for(let ply=0;ply<100&&!g.status().over;ply++) {
      const before=E.toFEN(g.state),keys=g.keys.slice(),moves=g.moves(),m=moves[rng()%moves.length],side=g.state.turn;
      assert.ok(g.move(m));assert.equal(E.inCheck(g.state,side),false);assert.equal(E.toFEN(pos(E.toFEN(g.state))),E.toFEN(g.state));
      if(ply%13===0){const after=E.toFEN(g.state);g.undo();assert.equal(E.toFEN(g.state),before);assert.deepEqual(g.keys,keys);assert.ok(g.move(m));assert.equal(E.toFEN(g.state),after);}
    }
    const restored=E.Game.restore(JSON.stringify(g.serialize()));assert.equal(E.toFEN(restored.state),E.toFEN(g.state));assert.deepEqual(restored.status(),g.status());assert.deepEqual(restored.keys,g.keys);
  }
});
test('Save replay preserves special moves and promotion choice',()=>{
  for(const [fen,moves] of [['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2','e5d6'],['r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1','e1c1 e8g8'],['4k3/P7/8/8/8/8/8/4K3 w - - 0 1','a7a8n']]) {
    const g=sequence(new E.Game(fen),moves);assert.equal(E.toFEN(E.Game.restore(g.serialize()).state),E.toFEN(g.state));
  }
});
test('Malformed FEN and corrupted/illegal saved moves are rejected',()=>{
  for(const fen of ['','8/8/8/8/8/8/8/8 w - - 0 1','4k3/8/8/8/8/8/8/4K3 w K - 0 1','4k3/8/8/8/8/8/8/4K3 w - d6 0 1'])assert.throws(()=>pos(fen));
  for(const data of ['{',{},null,{version:1,initial:E.START,moves:['e2e5']},{version:1,initial:E.START,moves:[null]}])assert.throws(()=>E.Game.restore(data));
});
test('Match undo handles pending AI, completed reply, and black opening boundary',()=>{
  const m=new S.Match();assert.equal(m.undo(),false);m.move('e2e4');assert.ok(m.undo());assert.equal(m.game.history.length,0);
  sequence(m.game,'e2e4 e7e5');assert.ok(m.undo());assert.equal(m.game.history.length,0);
  const b=new S.Match('hard','b');b.move('e2e4');assert.equal(b.canUndo(),false);sequence(b.game,'e7e5 g1f3');assert.ok(b.undo());assert.equal(b.game.history.length,1);assert.equal(b.game.state.turn,'b');
});
test('Three-round match alternates sides, scores once, resumes and ends cleanly',()=>{
  const m=new S.Match();sequence(m.game,'f2f3 e7e5 g2g4 d8h4');assert.deepEqual(m.scores(),{human:0,computer:1});assert.ok(m.next());assert.equal(m.human,'b');
  assert.equal(m.next(),false);assert.ok(m.resign());assert.ok(m.undo());assert.equal(m.status().over,false);m.resign();assert.ok(m.next());assert.equal(m.human,'w');
  sequence(m.game,'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7');assert.deepEqual(m.scores(),{human:1,computer:2});assert.equal(m.next(),false);
  const restored=S.Match.restore(JSON.stringify(m.serialize()));assert.equal(restored.round,3);assert.deepEqual(restored.scores(),m.scores());assert.equal(restored.status().winner,'w');assert.ok(restored.undo());assert.equal(restored.status().over,false);
});
test('Disabled storage, corrupt saves and invalid match metadata leave a playable fresh game',()=>{
  const blocked={getItem(){throw new Error('Storage denied');},setItem(){throw new Error('Storage denied');}};
  const loaded=S.load(blocked);assert.equal(loaded.message,'unavailable');assert.equal(S.save(blocked,loaded.match),false);assert.ok(loaded.match.move('e2e4'));
  assert.equal(S.load({getItem:()=>'{broken'}).message,'corrupt');
  for(const patch of [{level:'impossible'},{firstSide:'x'},{archive:[{game:new E.Game().serialize(),resigned:false}]},{resigned:'yes'},{game:{version:1,initial:'garbage',moves:[]}}])assert.throws(()=>S.Match.restore({...new S.Match().serialize(),...patch}));
  let value;const mem={getItem:()=>value,setItem:(k,v)=>value=v};const m=new S.Match();m.move('d2d4');assert.ok(S.save(mem,m));assert.equal(S.load(mem).message,'restored');assert.equal(S.load(mem).match.game.history.length,1);
});
test('Eight locale dictionaries have identical keys, placeholders and translated game rules',()=>{
  const messages=require('./translations.js'),keys=Object.keys(messages.en).sort(),tokens=s=>(s.match(/\{\w+\}/g)||[]).sort();
  assert.deepEqual(Object.keys(messages).sort(),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  for(const [locale,entries] of Object.entries(messages)){
    assert.deepEqual(Object.keys(entries).sort(),keys,locale);
    for(const key of keys){assert.ok(typeof entries[key]==='string'&&entries[key].trim().length>0,locale+key);assert.deepEqual(tokens(entries[key]),tokens(messages.en[key]),locale+key);}
    assert.ok(entries.helpDraw.includes('50'),locale+' has the fifty-move rule');
    if(locale!=='en'){assert.notEqual(entries.helpDraw,messages.en.helpDraw);assert.notEqual(entries.helpSpecial,messages.en.helpSpecial);}
  }
});
test('King movement removes both rights even after returning home',()=>{
  const g=new E.Game('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');sequence(g,'e1e2 e8e7 e2e1 e7e8');assert.equal(g.state.castling,'');assert.ok(!g.moves().some(m=>m.castle));
});
test('A king cannot capture a defended piece or move into pawn or knight attacks',()=>{
  for(const [fen,forbidden] of [['4k3/8/8/8/8/4r3/4r3/4K3 w - - 0 1','e1e2'],['4k3/8/8/8/8/3p4/8/4K3 w - - 0 1','e1e2'],['4k3/8/8/8/5n2/8/8/4K3 w - - 0 1','e1e2']])assert.ok(!list(pos(fen)).includes(forbidden));
});
test('An en-passant capture can be the legal answer to pawn check',()=>{
  const g=new E.Game('4k3/8/8/3pP3/4K3/8/8/8 w - d6 0 2');assert.equal(E.inCheck(g.state),true);assert.ok(g.move('e5d6'));assert.equal(E.inCheck(g.state,'w'),false);
});
test('Seeded computer-vs-computer sample always supplies legal moves and survives resume',()=>{
  const g=new E.Game();
  for(let ply=0;ply<50&&!g.status().over;ply++){
    const side=g.state.turn,chosen=E.chooseMove(g,ply%2?'hard':'easy',{seed:0xabc+ply,maxNodes:3000});assert.ok(chosen);assert.ok(g.move(chosen));assert.equal(E.inCheck(g.state,side),false);
  }
  assert.equal(E.toFEN(E.Game.restore(g.serialize()).state),E.toFEN(g.state));
});
