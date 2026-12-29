(function (root) {
  'use strict';
  // Spatial puzzles. Each letter is an object in one of two pockets.
  // L = leaf, S = star, X = stone, _ = empty. No scheduled events.
  const levels = [
    { cases: { L_:4, _S:4 }, limit:1950, fast:750 },
    { cases: { LX:3, XS:3, X_:1, _X:1, XX:2 }, limit:1750, fast:800 },
    { cases: { L_:2, _S:2, LS:6 }, limit:1800, fast:850 },
    { cases: { XL:2, SX:2, LX:1, XS:1, XX:2, SL:2, LS:2 }, limit:1550, fast:800 },
    // A memory card holds two or three snapshots. Collect the union of
    // symbols, including those which have disappeared in the last snapshot.
    { cases:{ L_XX:1, _SXX:1, XXL_:1, XX_S:1, L__S:2, _SL_:2, XXXX:1, X__X:1 }, limit:1800, fast:900 },
    { cases:{ LXXXXS:1, XSXXLX:1, LXSLXX:1, XLXXLX:1, SXXSXX:1, XXXLXX:1,
       XXXX_S:1, XXLSXX:1, XXSL_S:1, L_XXXL:1, XXXX_X:1, _XXXXX:1 }, limit:1550, fast:800 }
  ];
  levels.forEach(level => {
    level.total = Object.values(level.cases).reduce((a,b) => a+b, 0);
    level.pass = Math.ceil(level.total * .7);
    level.chain = Math.ceil(level.total * .6);
  });
  const answer = card => Number(card.includes('L')) + 2*Number(card.includes('S'));
  const median = values => {
    if (!values.length) return null;
    const a = values.slice().sort((a,b) => a-b);
    return Math.round((a[(a.length-1)>>1] + a[a.length>>1])/2);
  };
  const calibrate = gaps => Math.min(240, Math.max(95, median(gaps) + 80));
  function summarize(level, log) {
    let hits=0, streak=0, chain=0, score=0;
    const times=[], gaps=[], errors={};
    for (const {card, reason, ms, gap} of log) {
      if (reason === 'ok') {
        hits++;
        chain = Math.max(chain, ++streak);
        if (answer(card)) times.push(ms);
        if (gap != null) gaps.push(gap);
        score += 100 + (answer(card) ? Math.max(0, 50 - Math.floor(ms / 25)) : 0);
      } else {
        streak=0;
        errors[reason]=(errors[reason]||0)+1;
      }
    }
    const speed = median(times);
    const stars = hits < level.pass ? 0 : chain < level.chain ? 1 :
      hits === level.total && speed != null && speed <= level.fast ? 3 : 2;
    return { hits, streak, chain, score, speed, stars, gap:median(gaps), errors };
  }

  // State advances only on input and wall-clock observation. Never catch up
  // several trials after a slow frame. Wait for lift before the next trial.
  class Session {
    constructor(index, tolerance, learn=false, focus=[], random=Math.random) {
      this.level = levels[index];
      this.learn = learn;
      this.tolerance = tolerance;
      this.random = random;
      this.pool = focus.length ? [...focus] : Object.entries(this.level.cases)
        .flatMap(([card,count]) => Array(count).fill(card));
      this.total = this.pool.length;
      this.log = [];
      this.next(0);
    }
    next(now) {
      if (!this.pool.length) { this.phase='finish'; return; }
      const choices = this.pool.map((_,i)=>i).filter(i=>this.pool[i] !== this.card || this.log.at(-2)?.card !== this.card);
      const index = choices.length ? choices[Math.floor(this.random()*choices.length)] : 0;
      this.card = this.pool.splice(index,1)[0];
      this.target = answer(this.card);
      this.first = null;
      this.phase = 'wait';
      this.frames=this.card.length/2;
      this.frame=0;
      this.started=now;
      const memory=this.frames>1;
      this.until = now + (memory?1150:450) + Math.floor(this.random()*(memory?250:950));
      if (this.learn && !memory) this.reveal(now);
    }
    flip(now) {
      if (!this.learn || this.phase!=='wait' || this.frames<2) return;
      if (++this.frame===this.frames-1) this.reveal(now);
    }
    get visible() {
      if (this.phase==='done') return this.card;
      if (this.phase==='wait' && this.frames===1) return '__';
      return this.card.slice(this.frame*2,this.frame*2+2);
    }
    reveal(now) {
      this.frame=this.frames-1;
      this.phase='show';
      this.opened=now;
      this.until= this.learn ? Infinity : now + this.level.limit;
    }
    settle(reason, pressed, now, gap=null) {
      this.phase='done';
      this.log.push({card:this.card,reason,pressed,ms:reason==='early'?null:Math.round(now-this.opened),gap});
      this.until=now + (reason==='ok' ? 720 : 1250);
    }
    tick(now, held=false) {
      if (this.phase==='wait' && !this.learn) {
        if (now>=this.until) this.reveal(now);
        else if (this.frames===3 && now-this.started>=(this.until-this.started)/2) this.frame=1;
      }
      else if (this.phase==='show') {
        if (this.first && now>this.first.at+this.tolerance) {
          this.settle('split',this.first.bit,this.first.at+this.tolerance);
        } else if (!this.first && now>this.until) {
          this.settle(this.target ? 'late' : 'ok',0,this.until);
        }
      } else if (this.phase==='done' && !held && !this.learn && now>=this.until) this.next(now);
    }
    press(bit,now) {
      // An unseen stimulus cannot be scored by pressing during a delayed frame.
      if (this.phase==='wait' && this.learn) return;
      if (this.phase==='wait') return this.settle('early',bit,now);
      if (this.phase!=='show') return;
      this.tick(now);
      if (this.phase!=='show') return;
      if (this.first) {
        if (bit===this.first.bit) return;
        if (!bit || bit===3) return this.settle('split',this.first.bit,now);
        return this.settle('ok',3,now,Math.round(now-this.first.at));
      }
      if (bit===this.target) return this.settle('ok',bit,now);
      if (this.target===3 && (bit===1 || bit===2)) {
        this.first={bit,at:now};
        return;
      }
      this.settle(this.target ? 'side':'stone',bit,now);
    }
    release(bit,now) {
      if (this.phase==='show' && this.first?.bit===bit) this.settle('split',bit,now);
    }
    get stats() { return summarize(this.level,this.log); }
  }

  function restore(data) {
    const bounded = (n,lo,hi,fallback=0)=>Number.isInteger(n)&&n>=lo&&n<=hi?n:fallback;
    const index=bounded(data?.index,0,levels.length-1);
    const tolerance=bounded(data?.tolerance,95,240,160);
    const records=levels.map(({cases,total,limit},i)=>{
      const record=data?.records?.[i];
      const log=record?.log;
      const counts={...cases};
      const valid = Array.isArray(log) && log.length===total && log.every(e=>{
        if (typeof e?.card!=='string' || !Object.hasOwn(counts,e.card) || --counts[e.card]<0) return false;
        const mask=answer(e.card);
        return ['ok','side','split','early','late','stone'].includes(e.reason)
          && bounded(e.pressed,0,3,-1)===e.pressed
          && (e.reason==='early'? e.ms===null : bounded(e.ms,0,limit+240,-1)===e.ms)
          && (e.gap===null || bounded(e.gap,0,240,-1)===e.gap)
          && (e.reason!=='ok' || e.pressed===mask);
      });
      return {stars:bounded(record?.stars,0,3), best:bounded(record?.best,0,total*150),
        log:valid?log.map(({card,reason,pressed,ms,gap})=>({card,reason,pressed,ms,gap})):[]};
    });
    return {index,tolerance,records};
  }
  const api={levels,answer,median,calibrate,summarize,Session,restore};
  if (typeof module!=='undefined') module.exports=api;
  else root.BeanDesk=api;
})(globalThis);
