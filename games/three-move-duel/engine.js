/* A turn takes only the public position and the previous three moves. */
(function (root) {
  'use strict';
  const MOVES = Object.freeze(['advance','retreat','thrust','guard']);
  const RIVALS = Object.freeze(['pine','rain','swallow']);
  const STYLES = [...RIVALS,'fox'];
  const MAX_ROUNDS = 6;
  const initial = () => ({ player:1,rival:3,playerHP:3,rivalHP:3,initiative:null,round:1 });
  const rings = [[3],[2,4],[1,3,5],[2,4]];
  const stars = board => board.ring === 3 && board.round%2===0 ? [1,3,5] : rings[board.ring] || [];
  const size = board => board.ring===undefined ? 5 : 7;
  const cup = ring => ({ ...initial(),ring,player: ring===1?1:2,rival:ring===1?5:4 });
  const range = (board,side) => 1 + Number(!!board[side+'Star']);
  const distance = b => b.rival-b.player;
  const scripts = MOVES.flatMap(a=>MOVES.flatMap(b=>MOVES.map(c=>Object.freeze([a,b,c]))));
  const decode = code => [...code].map(c=>MOVES[Number(c)-1]);
  const encode = moves => moves.map(m=>MOVES.indexOf(m)+1).join('');

  function resolveBeat(board, playerMove, rivalMove) {
    const step = (side,move) => move==='advance' ? board[side+'Dash']?2:1 : move==='retreat'?-1:0;
    let player=Math.max(0,board.player+step('player',playerMove));
    let rival=Math.min(size(board)-1,board.rival-step('rival',rivalMove));
    const clash=player>=rival;
    if (clash) { player=board.player; rival=board.rival; }
    const gap=rival-player;
    function result(side,move,other,otherSide,cell) {
      const faced=other==='thrust' && gap<=range(board,otherSide);
      if (move==='thrust') {
        if (gap>range(board,side)) return 'miss';
        if (other==='guard') return 'parried';
        if (board.initiative===side) return 'riposte';
        if (board.initiative && faced) return 'interrupted';
        return gap===2?'spark':'hit';
      }
      if (move==='guard') return faced?'block':'ready';
      if (clash) return 'clash';
      const delta=Math.abs(board[side]-cell);
      return delta===2?'dash':delta?'step':'edge';
    }
    const playerResult=result('player',playerMove,rivalMove,'rival',player);
    const rivalResult=result('rival',rivalMove,playerMove,'player',rival);
    const initiative=playerResult==='block'?'player':rivalResult==='block'?'rival':null;
    const point=r=>Number(r==='hit'||r==='riposte'||r==='spark');
    const next={ ...board,player,rival,initiative,
      playerHP:board.playerHP-point(rivalResult), rivalHP:board.rivalHP-point(playerResult) };
    if (size(board)===7) {
      for (const side of ['player','rival']) {
        const moved=next[side]!==board[side];
        next[side+'Dash']=moved && (side==='player'?playerMove:rivalMove)==='retreat';
        next[side+'Star']=moved && stars(board).includes(next[side]);
      }
    }
    return {board:next,playerMove,rivalMove,playerResult,rivalResult};
  }

  function verdict(board, completedBeats) {
    if (board.playerHP>0 && board.rivalHP>0 && (board.round<MAX_ROUNDS || completedBeats<3)) return null;
    return board.playerHP===board.rivalHP?'draw':board.playerHP>board.rivalHP?'win':'loss';
  }

  function play(board, draft, sealed) {
    const log=[];
    for (let i=0;i<draft.length;i++) {
      const beat=resolveBeat(board,draft[i],sealed[i]);
      log.push(beat);
      board=beat.board;
      if (verdict(board,i+1)) break;
    }
    return log;
  }

  // All continuations consistent with the visible opening. No AI weights or secret moves.
  function variants(board,draft,opener) {
    return scripts.filter(m=>m[0]===opener).map(moves=>{
      const end=play(board,draft,moves).at(-1).board;
      return {moves,margin:end.playerHP-end.rivalHP};
    }).sort((a,b)=>a.margin-b.margin);
  }

  // Preserve the original five-tile rivals and repeatable challenge routes.
  function planRival(style, board, previousPlayer = [], seed=0) {
    if (size(board)===7) return planCup(style,board,previousPlayer,seed);
    let forecast = board;
    const script = [];
    for (let beat = 0; beat < 3; beat++) {
      const expected = previousPlayer[beat] || 'thrust';
      const distance = forecast.rival - forecast.player;
      let move;
      if (distance === 1 && expected === 'thrust') {
        move = forecast.initiative === 'rival' ? 'thrust' : 'guard';
      } else if (style === 'pine') {
        move = distance > 1 ? 'advance' : 'thrust';
        if (distance === 2 && expected === 'advance' && beat > 0) move = 'thrust';
      } else if (style === 'rain') {
        if (beat === 0 && distance <= 2) move = 'guard';
        else if (distance <= 1 || (distance === 2 && expected === 'advance')) move = 'thrust';
        else move = 'advance';
      } else {
        if (beat === 0 && distance <= 2 && forecast.rival < 4) move = 'retreat';
        else if (distance === 1 || (distance === 2 && expected === 'advance')) move = 'thrust';
        else move = 'advance';
      }
      script.push(move);
      forecast = resolveBeat(forecast, expected, move).board;
    }
    return Object.freeze(script);
  }

  // A public-history model. Repeated play is weighted but never assumed.
  // The four personalities value space, guards, retreats and worst cases differently.
  function planCup(style, board, previous, seed) {
    const index=STYLES.indexOf(style);
    const options=[];
    const history=scripts.map(moves=>{
      let weight=1;
      for(let i=0;i<3;i++) {
        if(moves[i]===previous[i]) weight*=index===3?2.2:1.7;
        if(moves[i]==='thrust') weight*=1.45;
        if(moves[i]==='advance' && distance(board)>2) weight*=1.65;
      }
      return {moves,weight};
    });
    for (const script of scripts) {
      // Each entrant demonstrates their signature on arrival. Even when defending,
      // leave a readable change of tempo instead of repeating an idle three-beat loop.
      if (board.round===1 && index<3 && script[0]!==['advance','guard','retreat'][index]) continue;
      if (script.every(move=>move===script[0])) continue;
      let total=0, mass=0, worst=Infinity;
      for(const {moves,weight} of history) {
        const log=play(board,moves,script), b=log.at(-1).board;
        const gained=board.playerHP-b.playerHP, lost=board.rivalHP-b.rivalHP;
        let value=gained*(index===0?15:11)-lost*(index===1?16:12);
        if (verdict(b,log.length)) value+=Math.sign(b.rivalHP-b.playerHP)*23;
        if(distance(board)>2 && b.rival>=board.rival && board.rivalHP<=board.playerHP) value-=3;
        value+=(board.rival-b.rival)*(index===0?2:0.65);
        value+=(Number(b.rivalStar)-Number(b.playerStar))*3;
        value+=(Number(b.initiative==='rival')-Number(b.initiative==='player'))*3;
        for (const beat of log) {
          if (beat.rivalResult==='edge'||beat.rivalResult==='miss') value-=1;
          if (beat.rivalResult==='block') value+=index===1?7:2;
          if (index===2 && beat.rivalMove==='retreat' && beat.playerResult==='miss') value+=8;
          if (index===2 && beat.rivalResult==='dash') value+=4;
        }
        total+=value*weight;
        mass+=weight;
        worst=Math.min(worst,value);
      }
      options.push({script,score:total/mass+worst*(index===3?.19:.025)});
    }
    options.sort((a,b)=>b.score-a.score);
    const group=options.slice(0,index===3?4:6).filter(o=>o.score>options[0].score-3.5);
    const pick=((seed*7+board.round*11+index+Number(encode(previous)))%group.length);
    return group[pick].script;
  }
  // Two sealed scripts, one response. Each branch works with many responses,
  // but just one three-beat plan deals damage without taking any on both.
  const twins = [
    [-1,2,3,"122","311"],
    [-1,3,4,"134","412"],
    [-1,2,3,"131","212"],
    [-1,0,1,"113","311"],
    [-1,3,4,"231","414"],
    [-1,3,4,"131","312"],
    [-1,3,4,"242","314"],
    [0,1,2,"211","313"],
    [0,1,2,"143","211"],
    [0,1,2,"133","321"],
    [1,3,5,"123","221"],
    [1,3,4,"143","311"],
    [1,3,4,"124","222"],
    [1,3,5,"113","421"],
    [1,3,4,"222","331"],
    [1,3,5,"141","413"],
    [2,1,3,"131","412"],
    [2,3,4,"143","311"]
  ];
  function challenge(index,draft) {
    const [ring,player,rival,...seals]=twins[index];
    const start={...(ring<0?initial():cup(ring)),player,rival};
    const branches=seals.map(seal=>{
      const moves=decode(seal);
      const beat=play(start,draft,moves).at(-1);
      const board=beat?.board||start;
      return {moves,board,beat,pass:board.playerHP===3&&board.rivalHP<3};
    });
    return {branches,solved:draft.length===3&&branches.every(b=>b.pass)};
  }
  const api = Object.freeze({ twins,challenge,MOVES,RIVALS,STYLES,MAX_ROUNDS,initial,resolveBeat,verdict,planRival,
    cup,stars,size,play,variants,scripts,decode,encode });
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.BridgeDuel=api;
})(globalThis);
