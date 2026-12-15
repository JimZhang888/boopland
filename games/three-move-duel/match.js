(function(root) {
  'use strict';
  const E=typeof module==='object'?require('./engine.js'):root.BridgeDuel;
  if(!E) return; // A missing engine is handled by the shared loader.
  // Positions are zero based. All puzzles last exactly one round.
  const lessons=[
    [-1,1,3,'113',2],
    [-1,0,1,'333',1],
    [-1,1,3,'211',2],
    [-1,0,2,'133',2],
    [-1,2,3,'122',2],
    [-1,0,1,'311',2],
    [0,1,3,'223',1],
    [1,3,4,'431',2],
    [0,4,5,'343',1],
    [2,0,1,'322',1],
    [1,1,3,'313',1,'rivalStar'],
    [0,2,5,'312',1,'dash']
  ].map(([ring,player,rival,code,target,special],i)=>{
    const board={...(ring<0?E.initial():E.cup(ring)),player,rival};
    if (special==='rivalStar') board.rivalStar=true;
    return {board,locked:Object.freeze(E.decode(code)),target,special,style:E.STYLES[i%4]};
  });
  function passed(lesson,log) {
    const b=log.at(-1).board;
    return b.playerHP===3 && 3-b.rivalHP>=lesson.target &&
      (lesson.special!=='dash'||log.some(x=>x.playerResult==='dash'));
  }
  function solutions(index) {
    const lesson=lessons[index];
    return E.scripts.filter(s=>passed(lesson,E.play(lesson.board,s,lesson.locked)));
  }
  function start(mode='classic',index=0,seed=0,clean=true) {
    return {mode,index,seed,clean,rounds:[],draft:''};
  }
  // Rebuild exclusively from validated inputs. Never restore HP, AI or results from storage.
  const moves=code=>typeof code==='string' && /^[1-4]{0,3}$/.test(code);
  const count=n=>Number.isSafeInteger(n) && n>=0 && n<=1000000;
  function restore(raw) {
    const {mode,index,seed,clean,rounds,draft,review}=raw;
    const limit={classic:3,cup:4,practice:lessons.length};
    if(!Object.hasOwn(limit,mode)||typeof mode!=='string'||!count(index)||index>=limit[mode]||
      !count(seed)||typeof clean!=='boolean'||!Array.isArray(rounds)||rounds.length>(mode==='practice'?1:6)||
      !rounds.every(s=>moves(s)&&s.length===3)||!moves(draft)) throw Error('invalid match');
    const lesson=mode==='practice'?lessons[index]:null;
    let board=lesson?.board || (mode==='cup'?E.cup(index):E.initial());
    const style=lesson?.style||E.STYLES[index];
    const history=[];
    let locked, outcome=null;
    for(let r=0;r<=rounds.length;r++) {
      locked=lesson?.locked||E.planRival(style,board,r?E.decode(rounds[r-1]):[],seed);
      if (r===rounds.length) break;
      const queue=E.decode(rounds[r]);
      const log=E.play(board,queue,locked);
      history.push({board,queue,locked,log});
      board=log.at(-1).board;
      outcome=lesson?(passed(lesson,log)?'solved':'retry'):E.verdict(board,log.length);
      if(outcome||review&&r===rounds.length-1) {
        if(draft||r!==rounds.length-1) throw Error('invalid finish');
        break;
      }
      board={...board,round:board.round+1};
    }
    const match={mode,index,seed,clean,rounds,draft,review:!!review&&!!rounds.length};
    const phase=outcome?'end':match.review?'review':'plan';
    return {match,style,lesson,history,board,locked,outcome,phase};
  }
  function stats(raw={}) {
    const s={};
    for (const name of ['wins','losses','draws','streak','best','cups','perfect','solved','series'])
      s[name]=count(raw?.[name])?raw[name]:0;
    s.streak=Math.min(s.streak,s.wins);
    s.best=Math.max(s.streak,Math.min(s.best,s.wins));
    s.cups=Math.min(s.cups,Math.floor(s.wins/4));
    s.perfect=Math.min(s.cups,s.perfect);
    s.solved&=(1<<lessons.length)-1;
    return s;
  }
  function award(s,m,outcome) {
    const next={...s};
    if(m.mode==='practice') {
      if(outcome==='solved') next.solved|=1<<m.index;
    } else if(outcome==='win') {
      next.wins++;
      next.best=Math.max(++next.streak,next.best);
      if(m.mode==='cup' && m.index===3) {
        next.cups++;
        if(m.clean) next.perfect++;
      }
    } else if(outcome==='loss'||outcome==='draw') {
      next[outcome==='loss'?'losses':'draws']++;
      next.streak=0;
    }
    return next;
  }
  const api={lessons,solutions,passed,start,restore,stats,award};
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.DuelMatch=api;
})(globalThis);
