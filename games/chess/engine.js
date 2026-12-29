/* Paper Chess — pure rules and deterministic search. No DOM, storage, or timers. */
(function (root, factory) {
  const api = factory();
  api.workerSource = () => `const E=(${factory.toString()})();self.onmessage=e=>{try{const g=E.Game.restore(e.data.game);const m=E.chooseMove(g,e.data.level,{seed:e.data.seed});self.postMessage({move:m?E.uci(m):null});}catch(error){self.postMessage({error:String(error)});}};`;
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PaperChess = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const KNIGHT = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const DIAG = [[-1,-1],[-1,1],[1,-1],[1,1]];
  const STRAIGHT = [[-1,0],[1,0],[0,-1],[0,1]];
  const KING = DIAG.concat(STRAIGHT);
  const VALUES = {p:100,n:320,b:335,r:500,q:900,k:0};
  const other = c => c === 'w' ? 'b' : 'w';
  const color = p => !p ? null : p === p.toUpperCase() ? 'w' : 'b';
  const square = i => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  const index = s => typeof s === 'string' && /^[a-h][1-8]$/.test(s) ? (8 - Number(s[1])) * 8 + s.charCodeAt(0) - 97 : -1;
  const copy = s => ({...s, board:s.board.slice()});
  function attacked(s, target, by) {
    const r = target >> 3, f = target & 7;
    const pawnRow = r + (by === 'w' ? 1 : -1), pawn = by === 'w' ? 'P' : 'p';
    for (const df of [-1,1]) if (pawnRow >= 0 && pawnRow < 8 && f+df >= 0 && f+df < 8 && s.board[pawnRow*8+f+df] === pawn) return true;
    for (const [dr,df] of KNIGHT) {
      const y=r+dr,x=f+df;
      if(y>=0&&y<8&&x>=0&&x<8) {const p=s.board[y*8+x]; if(color(p)===by&&p.toLowerCase()==='n') return true;}
    }
    for (const [dr,df] of KING) {
      let y=r+dr,x=f+df,d=1;
      while(y>=0&&y<8&&x>=0&&x<8) {
        const p=s.board[y*8+x];
        if(p) {
          if(color(p)===by) {
            const t=p.toLowerCase();
            if(t==='q'||(dr&&df?t==='b':t==='r')||(d===1&&t==='k')) return true;
          }
          break;
        }
        y+=dr;x+=df;d++;
      }
    }
    return false;
  }
  function inCheck(s, side=s.turn) {
    const k=s.board.indexOf(side==='w'?'K':'k');
    return k<0 || attacked(s,k,other(side));
  }
  function fromFEN(fen) {
    if(typeof fen!=='string'||fen.length>160) throw new Error('Invalid FEN');
    const parts=fen.trim().split(/\s+/);
    if(parts.length!==6) throw new Error('Invalid FEN fields');
    const [layout,turn,rights,ep,half,full]=parts, rows=layout.split('/'),board=[];
    if(rows.length!==8||!['w','b'].includes(turn)||!(/^(K?Q?k?q?|-)$/.test(rights))||rights==='') throw new Error('Invalid FEN');
    for(const row of rows) {
      let n=0;
      for(const c of row) {
        if(/[1-8]/.test(c)) {board.push(...Array(Number(c)).fill(null)); n+=Number(c);}
        else if(/[prnbqkPRNBQK]/.test(c)) {board.push(c);n++;}
        else throw new Error('Invalid piece');
      }
      if(n!==8) throw new Error('Invalid row');
    }
    if(!/^\d+$/.test(half)||!/^\d+$/.test(full)) throw new Error('Invalid counters');
    const s={board,turn,castling:rights==='-'?'':rights,ep:ep==='-'?-1:index(ep),halfmove:Number(half),fullmove:Number(full)};
    if(!Number.isSafeInteger(s.halfmove)||!Number.isSafeInteger(s.fullmove)||s.halfmove<0||s.fullmove<1) throw new Error('Invalid counters');
    if(board.filter(p=>p==='K').length!==1||board.filter(p=>p==='k').length!==1||board.slice(0,8).concat(board.slice(56)).some(p=>p&&p.toLowerCase()==='p')) throw new Error('Invalid kings or pawns');
    for(const [right,k,r] of [['K',60,63],['Q',60,56],['k',4,7],['q',4,0]]) {
      if(s.castling.includes(right)&&(board[k]!== (k===60?'K':'k')||board[r]!== (k===60?'R':'r'))) throw new Error('Invalid castling rights');
    }
    if(ep!=='-') {
      const expectedRow=turn==='w'?2:5, behind=s.ep+(turn==='w'?8:-8), origin=s.ep+(turn==='w'?-8:8);
      if(s.ep<0||(s.ep>>3)!==expectedRow||board[s.ep]||board[behind]!== (turn==='w'?'p':'P')||board[origin]||s.halfmove!==0) throw new Error('Invalid en passant');
    }
    if(inCheck(s,other(turn))) throw new Error('Non-moving king is in check');
    return s;
  }
  function toFEN(s) {
    const rows=[];
    for(let r=0;r<8;r++) {
      let row='',empty=0;
      for(let f=0;f<8;f++) {const p=s.board[r*8+f]; if(p){if(empty)row+=empty;empty=0;row+=p;}else empty++;}
      if(empty)row+=empty; rows.push(row);
    }
    return `${rows.join('/')} ${s.turn} ${s.castling||'-'} ${s.ep<0?'-':square(s.ep)} ${s.halfmove} ${s.fullmove}`;
  }
  function pseudoMoves(s) {
    const out=[],side=s.turn,enemy=other(side);
    function add(from,to,extra={}) {
      if(color(s.board[to])===side||s.board[to]?.toLowerCase()==='k') return;
      const p=s.board[from];
      if(p.toLowerCase()==='p'&&((to>>3)===0||(to>>3)===7)) for(const promotion of ['q','r','b','n']) out.push({from,to,promotion,...extra});
      else out.push({from,to,...extra});
    }
    for(let from=0;from<64;from++) {
      const p=s.board[from];if(color(p)!==side)continue;
      const type=p.toLowerCase(),r=from>>3,f=from&7;
      if(type==='p') {
        const dr=side==='w'?-1:1, y=r+dr;
        if(y<0||y>7)continue;
        if(!s.board[y*8+f]) {
          add(from,y*8+f);
          if(r===(side==='w'?6:1)&&!s.board[(r+2*dr)*8+f])add(from,(r+2*dr)*8+f,{double:true});
        }
        for(const df of [-1,1])if(f+df>=0&&f+df<8) {
          const to=y*8+f+df;
          if(color(s.board[to])===enemy)add(from,to);
          else if(to===s.ep&&!s.board[to]&&s.board[r*8+f+df]===(side==='w'?'p':'P'))add(from,to,{ep:true});
        }
      } else if(type==='n'||type==='k') {
        for(const [dr,df] of type==='n'?KNIGHT:KING) {
          const y=r+dr,x=f+df;if(y>=0&&y<8&&x>=0&&x<8)add(from,y*8+x);
        }
        if(type==='k'&&!inCheck(s)) {
          const home=side==='w'?60:4;
          if(from===home)for(const kingside of [true,false]) {
            const right=side==='w'?(kingside?'K':'Q'):(kingside?'k':'q'), dir=kingside?1:-1,rook=home+(kingside?3:-4);
            if(!s.castling.includes(right)||s.board[rook]!== (side==='w'?'R':'r'))continue;
            const gaps=kingside?[1,2]:[-1,-2,-3];
            if(gaps.some(d=>s.board[home+d]))continue;
            // Check transit after vacating the king's original square.
            const transit=copy(s);transit.board[home]=null;transit.board[home+dir]=p;
            if(!attacked(transit,home+dir,enemy))add(from,home+2*dir,{castle:kingside?'K':'Q'});
          }
        }
      } else {
        const dirs=type==='b'?DIAG:type==='r'?STRAIGHT:KING;
        for(const [dr,df] of dirs) {
          let y=r+dr,x=f+df;
          while(y>=0&&y<8&&x>=0&&x<8) {const to=y*8+x;add(from,to);if(s.board[to])break;y+=dr;x+=df;}
        }
      }
    }
    return out;
  }
  function apply(s,m) {
    const n=copy(s),p=s.board[m.from],t=p.toLowerCase(),capture=s.board[m.to];
    n.board[m.from]=null;n.board[m.to]=m.promotion?(s.turn==='w'?m.promotion.toUpperCase():m.promotion):p;
    if(m.ep)n.board[m.to+(s.turn==='w'?8:-8)]=null;
    if(m.castle) {
      const rookFrom=m.from+(m.castle==='K'?3:-4), rookTo=m.from+(m.castle==='K'?1:-1);
      n.board[rookTo]=n.board[rookFrom];n.board[rookFrom]=null;
    }
    if(t==='k')n.castling=n.castling.replace(s.turn==='w'?/[KQ]/g:/[kq]/g,'');
    for(const [sq,right] of [[0,'q'],[7,'k'],[56,'Q'],[63,'K']])if(m.from===sq||m.to===sq)n.castling=n.castling.replace(right,'');
    n.ep=m.double?(m.from+m.to)/2:-1;
    n.halfmove=t==='p'||capture||m.ep?0:s.halfmove+1;
    n.fullmove=s.fullmove+(s.turn==='b'?1:0);n.turn=other(s.turn);
    return n;
  }
  function legalMoves(s) {return pseudoMoves(s).filter(m=>!inCheck(apply(s,m),s.turn));}
  function uci(m) {return square(m.from)+square(m.to)+(m.promotion||'');}
  function positionKey(s) {
    // An unusable en-passant square is not a different repetition position.
    const ep=s.ep>=0&&legalMoves(s).some(m=>m.ep)?square(s.ep):'-';
    return `${s.board.map(p=>p||'.').join('')}:${s.turn}:${s.castling}:${ep}`;
  }
  function insufficient(s) {
    const men=s.board.map((p,i)=>({p,i})).filter(x=>x.p&&x.p.toLowerCase()!=='k');
    if(men.length===0)return true;
    if(men.length===1&&['n','b'].includes(men[0].p.toLowerCase()))return true;
    if(men.every(x=>x.p.toLowerCase()==='b')) {
      const colors=new Set(men.map(x=>((x.i>>3)+(x.i&7))%2));return colors.size===1;
    }
    return false;
  }
  function outcome(s,keys=[],moves) {
    moves=moves||legalMoves(s);const check=inCheck(s);
    if(!moves.length)return check?{over:true,reason:'checkmate',winner:other(s.turn),check}:{over:true,reason:'stalemate',winner:null,check};
    if(insufficient(s))return {over:true,reason:'material',winner:null,check};
    if(s.halfmove>=100)return {over:true,reason:'fifty',winner:null,check};
    const key=positionKey(s);
    if(keys.filter(k=>k===key).length>=3)return {over:true,reason:'repetition',winner:null,check};
    return {over:false,reason:null,winner:null,check};
  }
  function notation(s,m,next,moves) {
    let text;
    if(m.castle)text=m.castle==='K'?'O-O':'O-O-O';
    else {
      const type=s.board[m.from].toLowerCase(),capture=Boolean(s.board[m.to]||m.ep);
      text=type==='p'?(capture?square(m.from)[0]:''):type.toUpperCase();
      if(type!=='p') {
        const rivals=moves.filter(x=>x.to===m.to&&x.from!==m.from&&s.board[x.from]===s.board[m.from]);
        if(rivals.length)text+=rivals.every(x=>(x.from&7)!==(m.from&7))?square(m.from)[0]:rivals.every(x=>(x.from>>3)!==(m.from>>3))?square(m.from)[1]:square(m.from);
      }
      text+=(capture?'x':'')+square(m.to)+(m.promotion?'='+m.promotion.toUpperCase():'');
    }
    if(inCheck(next))text+=legalMoves(next).length?'+':'#';
    return text;
  }
  class Game {
    constructor(fen=START) {this.initial=fen;this.state=fromFEN(fen);this.history=[];this.keys=[positionKey(this.state)];}
    moves() {return legalMoves(this.state);}
    status() {return outcome(this.state,this.keys);}
    move(input) {
      if(this.status().over)return null;
      const moves=this.moves(),key=typeof input==='string'?input:uci(input),m=moves.find(x=>uci(x)===key);
      if(!m)return null;
      const next=apply(this.state,m),record={state:this.state,move:m,uci:uci(m),san:notation(this.state,m,next,moves)};
      this.history.push(record);this.state=next;this.keys.push(positionKey(next));return record;
    }
    undo() {const record=this.history.pop();if(!record)return null;this.state=record.state;this.keys.pop();return record;}
    reset(fen=START) {const fresh=new Game(fen);Object.assign(this,fresh);return this;}
    serialize() {return {version:1,initial:this.initial,moves:this.history.map(x=>x.uci)};}
    static restore(data) {
      if(typeof data==='string') {if(data.length>150000)throw new Error('Save too large');data=JSON.parse(data);}
      if(!data||data.version!==1||typeof data.initial!=='string'||!Array.isArray(data.moves)||data.moves.length>3000)throw new Error('Invalid save');
      const game=new Game(data.initial);
      for(const move of data.moves)if(typeof move!=='string'||!game.move(move))throw new Error('Illegal saved move');
      return game;
    }
  }
  function perft(s,depth) {
    if(depth===0)return 1;
    const moves=legalMoves(s);if(depth===1)return moves.length;
    return moves.reduce((n,m)=>n+perft(apply(s,m),depth-1),0);
  }
  function evaluate(s) {
    let score=0;
    for(let i=0;i<64;i++)if(s.board[i]) {
      const p=s.board[i],type=p.toLowerCase(),r=i>>3,f=i&7,c=color(p),advance=c==='w'?6-r:r-1,center=7-(Math.abs(3.5-r)+Math.abs(3.5-f));
      let value=VALUES[type];
      if(type==='p')value+=advance*9+Math.min(f,7-f)*3;
      if(type==='n'||type==='b')value+=center*9;
      if(type==='k')value+=s.fullmove<18?((c==='w'?r:7-r)===7?15:0)-center*4:center*6;
      score+=(c===s.turn?1:-1)*value;
    }
    return score;
  }
  // Six one-move studies, including castling, en passant and underpromotion.
  const studies=Object.freeze([
    '6k1/5ppp/8/8/8/8/4R3/6K1 w - - 0 1',
    '6k1/8/8/6q1/8/5b2/5PPP/5RK1 b - - 0 1',
    '6k1/8/8/8/4n3/8/6PP/6RK b - - 0 1',
    '8/8/8/8/4p1p1/4pkp1/8/2N1K2R w K - 0 1',
    '8/4N3/7p/R2pP2k/7p/4N3/8/K7 w - d6 0 1',
    '8/1P6/kBK5/8/8/8/8/8 w - - 0 1'
  ]);
  function review(s,keys=[]) {
    const moves=legalMoves(s), result=outcome(s,keys,moves);
    // The search's static board heuristic in pawns, always from White's side.
    const balance=result.over?null:(s.turn==='w'?1:-1)*evaluate(s)/100;
    return {moves:result.over?[]:moves, result, balance};
  }
  function chooseMove(game,level='easy',options={}) {
    const state=game instanceof Game?game.state:game,keys=game instanceof Game?game.keys.slice():[positionKey(state)];
    if(outcome(state,keys).over)return null;
    let seed=(options.seed??0x5eeda11)>>>0,nodes=0,stopped=false;
    const maxNodes=options.maxNodes??(level==='hard'?18000:2200),maxDepth=options.depth??(level==='hard'?3:2);
    const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
    const rank=(s,m)=> (s.board[m.to]?VALUES[s.board[m.to].toLowerCase()]*10-VALUES[s.board[m.from].toLowerCase()]:m.ep?950:0)+(m.promotion?VALUES[m.promotion]*10:0)+(m.castle?40:0);
    function search(s,depth,alpha,beta,ply,trail,q=2) {
      if(++nodes>maxNodes){stopped=true;return evaluate(s);}
      const moves=legalMoves(s);
      if(!moves.length)return inCheck(s)?-100000+ply:0;
      if(s.halfmove>=100||insufficient(s)||trail.filter(k=>k===trail[trail.length-1]).length>=3)return 0;
      const check=inCheck(s);
      if(depth<=0) {
        const stand=evaluate(s);
        if(q<=0)return stand;
        if(!check){if(stand>=beta)return stand;alpha=Math.max(alpha,stand);}
        const tactical=check?moves:moves.filter(m=>s.board[m.to]||m.ep||m.promotion);
        if(!tactical.length)return stand;
        for(const m of tactical.sort((a,b)=>rank(s,b)-rank(s,a))) {
          const next=apply(s,m),score=-search(next,0,-beta,-alpha,ply+1,trail.concat(positionKey(next)),q-1);
          if(stopped)return alpha;
          if(score>=beta)return score;alpha=Math.max(alpha,score);
        }
        return alpha;
      }
      for(const m of moves.sort((a,b)=>rank(s,b)-rank(s,a))) {
        const next=apply(s,m),score=-search(next,depth-1,-beta,-alpha,ply+1,trail.concat(positionKey(next)),q);
        if(stopped)return alpha;
        if(score>=beta)return score;alpha=Math.max(alpha,score);
      }
      return alpha;
    }
    const root=legalMoves(state).map(m=>({m,tie:random(),rank:rank(state,m)})).sort((a,b)=>b.rank-a.rank||a.tie-b.tie);
    let best=root[0].m;
    for(let depth=1;depth<=maxDepth;depth++) {
      let current=null,bestScore=-Infinity,alpha=-Infinity;
      for(const entry of root) {
        const next=apply(state,entry.m),score=-search(next,depth-1,-Infinity,-alpha,1,keys.concat(positionKey(next)),level==='hard'?2:0);
        if(stopped)break;
        const adjusted=score+(level==='easy'&&Math.abs(score)<90000?(entry.tie-.5)*35:0);
        if(adjusted>bestScore){bestScore=adjusted;current=entry.m;}
        // Easy's stylistic jitter must not tighten exact-score alpha bounds.
        if(level==='hard')alpha=Math.max(alpha,score);
      }
      if(!stopped&&current)best=current;else break;
      root.sort((a,b)=>Number(uci(b.m)===uci(best))-Number(uci(a.m)===uci(best))||b.rank-a.rank||a.tie-b.tie);
    }
    return best;
  }
  return {START,Game,fromFEN,toFEN,legalMoves,apply,inCheck,attacked,color,other,square,index,uci,positionKey,insufficient,outcome,perft,studies,review,chooseMove};
});
