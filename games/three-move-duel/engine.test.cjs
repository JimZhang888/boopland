'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('./engine.js');
const board = (player,rival,extra={}) => ({ ...E.initial(),player,rival,...extra });

test('five spaces × both moves: positions stay ordered, results are symmetric, input is immutable',()=>{
  for(let p=0;p<4;p++) for(let r=p+1;r<5;r++)
    for(const a of E.MOVES) for(const b of E.MOVES) {
      const before=Object.freeze(board(p,r));
      const x=E.resolveBeat(before,a,b), y=E.resolveBeat(board(4-r,4-p),b,a);
      assert.ok(x.board.player>=0 && x.board.player<x.board.rival && x.board.rival<=4);
      assert.deepEqual([x.board.player,x.board.rival],[4-y.board.rival,4-y.board.player]);
      assert.deepEqual([x.playerResult,x.rivalResult],[y.rivalResult,y.playerResult]);
      const adjacent=x.board.rival-x.board.player===1;
      assert.equal(x.board.playerHP,3-Number(adjacent && b==='thrust' && a!=='guard'));
      assert.equal(x.board.rivalHP,3-Number(adjacent && a==='thrust' && b!=='guard'));
    }
});
test('same destination, crossing, occupied square, following and edges',()=>{
  for(const [p,r,a,b,after] of [
    [1,3,'advance','advance',[1,3]], [1,2,'advance','advance',[1,2]],
    [1,2,'advance','guard',[1,2]], [1,2,'advance','retreat',[2,3]],
    [0,4,'retreat','retreat',[0,4]]]) {
    const result=E.resolveBeat(board(p,r),a,b);
    assert.deepEqual([result.board.player,result.board.rival],after);
  }
});
test('distance is checked after movement, guards and retreats work, a trapped retreat takes damage',()=>{
  assert.equal(E.resolveBeat(board(1,3),'thrust','advance').playerResult,'hit');
  assert.equal(E.resolveBeat(board(1,3),'thrust','guard').playerResult,'miss');
  assert.equal(E.resolveBeat(board(1,2),'thrust','retreat').playerResult,'miss');
  assert.equal(E.resolveBeat(board(1,2),'thrust','guard').rivalResult,'block');
  assert.equal(E.resolveBeat(board(1,2),'thrust','guard').playerResult,'parried');
  assert.equal(E.resolveBeat(board(3,4),'thrust','retreat').playerResult,'hit');
});
test('double hits, instant KO, double KO and sixth-round decisions',()=>{
  const result=E.resolveBeat(board(1,2,{playerHP:1,rivalHP:1}),'thrust','thrust');
  assert.deepEqual([result.playerResult,result.rivalResult],['hit','hit']);
  assert.deepEqual([result.board.playerHP,result.board.rivalHP],[0,0]);
  assert.equal(E.verdict(result.board,1),'draw');
  assert.equal(E.verdict(board(1,2,{rivalHP:0}),1),'win');
  assert.equal(E.verdict(board(1,2,{playerHP:0}),2),'loss');
  for(const [p,r,w] of [[1,1,'draw'],[3,2,'win'],[1,3,'loss']]){
    const final=board(1,2,{round:6,playerHP:p,rivalHP:r});
    assert.equal(E.verdict(final,2),null);
    assert.equal(E.verdict(final,3),w);
  }
});
test('a successful parry gives either fighter one beat to interrupt a thrust, even across rounds',()=>{
  for (const side of ['player','rival']) {
    const playerParries=side==='player';
    const parry=E.resolveBeat(board(1,2,{playerHP:1,rivalHP:1}),
      playerParries?'guard':'thrust',playerParries?'thrust':'guard');
    assert.equal(parry.board.initiative,side);
    const reply=E.resolveBeat({...parry.board,round:2},'thrust','thrust');
    assert.equal(reply[side+'Result'],'riposte');
    assert.equal(reply[playerParries?'rivalResult':'playerResult'],'interrupted');
    assert.equal(reply.board[side+'HP'],1);
    assert.equal(reply.board.initiative,null);
    assert.equal(E.verdict(reply.board,1),playerParries?'win':'loss');
  }
});
test('a riposte can be parried or dodged, and an unused opening expires',()=>{
  const poised=E.resolveBeat(board(1,2),'guard','thrust').board;
  const returned=E.resolveBeat(poised,'thrust','guard');
  assert.equal(returned.playerResult,'parried');
  assert.equal(returned.board.rivalHP,3);
  assert.equal(returned.board.initiative,'rival');
  const dodged=E.resolveBeat(poised,'thrust','retreat');
  assert.equal(dodged.playerResult,'miss');
  assert.equal(dodged.board.initiative,null);
  const expired=E.resolveBeat(poised,'guard','guard').board;
  assert.equal(expired.initiative,null);
  const trade=E.resolveBeat(expired,'thrust','thrust');
  assert.deepEqual([trade.playerResult,trade.rivalResult],['hit','hit']);
  assert.equal(E.resolveBeat(board(1,3),'guard','thrust').board.initiative,null);
});
const scripts=E.MOVES.flatMap(a=>E.MOVES.flatMap(b=>E.MOVES.map(c=>[a,b,c])));
test('all 64 player drafts face the same precommitted script for each style and public snapshot',()=>{
  for(const rival of E.RIVALS){
    let variesWithHistory=false;
    for(let p=0;p<4;p++) for(let r=p+1;r<5;r++) {
      const state=Object.freeze(board(p,r)), baseline=E.planRival(rival,state,[]);
      for(const last of scripts) {
        const sealed=E.planRival(rival,state,last);
        assert.equal(sealed.length,3);
        assert.ok(Object.isFrozen(sealed));
        assert.ok(sealed.every(x=>E.MOVES.includes(x)));
        if(String(baseline)!==String(sealed)) variesWithHistory=true;
        // Resolve every possible draft with the same pre-round history.
        for(const draft of scripts){
          let cur=state;
          for(let i=0;i<3;i++){
            const beat=E.resolveBeat(cur,draft[i],sealed[i]);
            assert.equal(beat.rivalMove,sealed[i]);
            cur=beat.board;
            if(E.verdict(cur,i+1)) break;
          }
        }
        assert.deepEqual(E.planRival(rival,state,last),sealed);
      }
    }
    assert.ok(variesWithHistory);
  }
  assert.deepEqual(E.RIVALS.map(x=>E.planRival(x,E.initial())[0]),['advance','guard','retreat']);
});
function playDuel(style, rounds) {
  let state=E.initial(), previous=[];
  for (const moves of rounds) {
    const opponent=E.planRival(style,state,previous);
    for (let i=0;i<3;i++) {
      state=E.resolveBeat(state,moves[i],opponent[i]).board;
      const outcome=E.verdict(state,i+1);
      if (outcome) return outcome;
    }
    state={...state,round:state.round+1};
    previous=moves;
  }
  return null;
}
test('every rival defeats repeated triple thrusts from a fresh duel',()=>{
  const spam=Array(E.MAX_ROUNDS).fill(['thrust','thrust','thrust']);
  for (const style of E.RIVALS) assert.equal(playDuel(style,spam),'loss',style);
});
test('each rival can be beaten by mixing moves from the starting board',()=>{
  const replays = {
    pine: [['thrust','retreat','guard'],['thrust','guard','thrust']],
    rain: [['guard','thrust','retreat'],['advance','thrust','thrust']],
    swallow: [['advance','thrust','guard'],['retreat','thrust','advance'],['thrust','thrust','guard']]
  };
  for (const style of E.RIVALS) assert.equal(playDuel(style,replays[style]),'win',style);
});
test('integration record and all fourteen dictionaries match, including substitution fields',()=>{
  const manifest=require('./lobby-entry.json');
  const root=path.join(__dirname,'../..');
  let messages;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'translations.js'),'utf8'),
    { window:{BooplandI18n:{register(scope,m){assert.equal(scope,'bridgeDuel');messages=m;}}} });
  assert.equal(manifest.order,69); assert.equal(manifest.category,'策略');
  for(const loc of [manifest.path,manifest.cover]) assert.ok(fs.existsSync(path.join(root,loc)));
  const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
  for(const lang of locales) {
    assert.equal(manifest.locales[lang].title,messages[lang].title);
    assert.ok(manifest.locales[lang].description);
    for(const [key,english] of Object.entries(messages.en)){
      assert.ok(messages[lang][key],lang+' '+key);
      assert.deepEqual((messages[lang][key].match(/\{\w+\}/g)||[]).sort(),(english.match(/\{\w+\}/g)||[]).sort());
    }
  }
});


const M=require('./match.js');
test('seven spaces: all flags, moves, positions, rings and priorities remain symmetric',()=>{
  const flip=s=>s==='player'?'rival':s==='rival'?'player':null;
  const mirror=b=>({...b,player:6-b.rival,rival:6-b.player,playerHP:b.rivalHP,rivalHP:b.playerHP,
    initiative:flip(b.initiative),playerDash:b.rivalDash,rivalDash:b.playerDash,
    playerStar:b.rivalStar,rivalStar:b.playerStar});
  let cases=0;
  for(let ring=0;ring<4;ring++) for(let p=0;p<6;p++) for(let r=p+1;r<7;r++)
    for(const initiative of [null,'player','rival']) for(let mask=0;mask<16;mask++){
      const state=Object.freeze({...E.cup(ring),player:p,rival:r,initiative,playerHP:2,
        playerStar:!!(mask&1),rivalStar:!!(mask&2),playerDash:!!(mask&4),rivalDash:!!(mask&8)});
      for(const a of E.MOVES)for(const b of E.MOVES) {
        const left=E.resolveBeat(state,a,b),right=E.resolveBeat(mirror(state),b,a);
        assert.deepEqual(left.board,mirror(right.board));
        assert.ok(left.board.player>=0&&left.board.player<left.board.rival&&left.board.rival<=6);
        assert.equal(left.playerResult,right.rivalResult);assert.equal(left.rivalResult,right.playerResult);
        cases++;
      }
    }
  assert.equal(cases,64512);
});
test('landing, leap, priority and expiration survive round boundaries',()=>{
  const base={...E.cup(0),player:4,rival:5};
  const first=E.resolveBeat(base,'retreat','guard');
  assert.ok(first.board.playerStar&&first.board.playerDash);
  const next={...first.board,round:2};
  const score=E.resolveBeat(next,'thrust','thrust');
  assert.equal(score.playerResult,'spark');assert.equal(score.rivalResult,'miss');
  assert.equal(score.board.rivalHP,2);assert.ok(!score.board.playerStar&&!score.board.playerDash);
  const block=E.resolveBeat(next,'thrust','guard');
  assert.equal(block.board.initiative,'rival');
  const jump=E.resolveBeat(next,'advance','retreat');
  assert.equal(jump.playerResult,'dash');assert.equal(jump.board.player,5);
  assert.equal(E.resolveBeat(next,'advance','guard').playerResult,'clash');
  assert.deepEqual(E.stars({...E.cup(3),round:2}),[1,3,5]);
  assert.deepEqual(E.stars({...E.cup(3),round:3}),[2,4]);
});
test('practice exhausts all scripts and never changes duel streaks',()=>{
  const targets=[['332','334'],['434','443'],['133'],['343'],['313'],['433'],['113'],['233'],['423'],['413'],['434'],['213']];
  let stats=M.stats({streak:3,wins:3});
  assert.equal(M.lessons.length,targets.length);
  targets.forEach((solutions,i)=>{
    assert.deepEqual(M.solutions(i).map(E.encode),solutions);
    for(const moves of scripts) {
      const match={...M.start('practice',i),rounds:[E.encode(moves)],review:true};
      const s=M.restore(match);
      assert.equal(s.outcome,solutions.includes(E.encode(moves))?'solved':'retry');
      stats=M.award(stats,s.match,s.outcome);
    }
  });
  assert.equal(stats.streak,3);
  assert.equal(stats.solved,4095);
});
test('all cup rounds seal first, then accept 64 different drafts and replay deterministically',()=>{
  const routes=[['341','211','143','114','142','112'],['131','123','212','221','121','143'],
    ['133','211','221','134','121','212'],['212','121','432','321','231','212']];
  let stats=M.stats();
  routes.forEach((route,index)=>{
    let board=E.cup(index),previous=[];
    const replay=M.restore({...M.start('cup',index,1),rounds:route,review:true});
    for(let r=0;r<route.length;r++) {
      const locked=E.planRival(E.STYLES[index],board,previous,1);
      assert.ok(Object.isFrozen(locked));
      for(const moves of scripts) {
        const log=E.play(board,moves,locked);
        log.forEach((beat,i)=>assert.equal(beat.rivalMove,locked[i]));
      }
      assert.deepEqual(locked,replay.history[r].locked);
      previous=E.decode(route[r]);
      const log=E.play(board,previous,locked);
      assert.deepEqual(log,replay.history[r].log);
      board={...log.at(-1).board,round:r+2};
    }
    assert.equal(replay.outcome,'win');
    stats=M.award(stats,replay.match,replay.outcome);
  });
  assert.equal(stats.cups,1);assert.equal(stats.perfect,1);assert.equal(stats.streak,4);
  const draw=M.award(stats,M.start(),'draw');
  assert.equal(draw.streak,0);assert.equal(draw.best,4);assert.equal(draw.draws,1);
  assert.equal(M.award(stats,M.start(),'loss').streak,0);
  assert.equal(M.award(draw,M.start('cup',3,1,false),'win').perfect,1);
});
test('invalid state is rejected before play and no stored HP or script can override a match',()=>{
  for(const bad of [{rounds:['345']},{rounds:['324','343','444']},{mode:'__proto__'},{draft:32},
    {rounds:['333'],review:true,draft:'1'},{index:-1},{mode:'practice',index:12},{seed:NaN}])
    assert.throws(()=>M.restore({...M.start(),...bad}));
  const s=M.restore({...M.start(),rivalHP:0,locked:['guard','guard','guard']});
  assert.equal(s.board.rivalHP,3);assert.equal(E.encode(s.locked),'143');
});

test('forecast is exactly the visible opener’s 16 continuations and never touches the draft',()=>{
  const state=Object.freeze(E.initial());
  for(const draft of E.scripts)for(const opener of E.MOVES){
    const choices=E.variants(state,draft,opener);
    assert.equal(choices.length,16);
    assert.equal(new Set(choices.map(c=>E.encode(c.moves))).size,16);
    choices.forEach((item,i)=>{
      assert.equal(item.moves[0],opener);
      if(i)assert.ok(item.margin>=choices[i-1].margin);
    });
  }
  assert.ok(E.variants(state,E.decode('324'),'advance').every(x=>x.margin===1));
  const variants=E.variants(state,E.decode('333'),'advance');
  assert.ok(variants.at(-1).margin>variants[0].margin);
});
test('upgrade entry matches the fourteen-language local proposal and preserves lobby art',()=>{
  const proposal=require('./upgrade-entry.json'), manifest=require('./lobby-entry.json');
  assert.equal(proposal.description,manifest.description);
  assert.equal(manifest.color,'#fdf2df');
  assert.equal(manifest.cover,'./games/three-move-duel/cover-art-v2.webp');
  assert.equal(Object.keys(proposal.locales).length,13);
  for(const lang of Object.keys(proposal.locales))assert.equal(proposal.locales[lang].description,manifest.locales[lang].description);
});
