/* 5 × 3. Sign = team (green +1, red -1). 1 mouse, 2 cat, 3 cheese.
   Boards are immutable across plies so the same rules serve play, review & search. */
(function (root) {
  'use strict'
  const cells = Array.from({length:15}, (_,i)=>i)
  const steps = [null,1,2].map(kind => cells.map(i => cells.filter(j => {
    const dx = Math.abs(i%5 - j%5), dy = Math.abs((i/5|0) - (j/5|0))
    return kind === 2 ? dx+dy === 1 : dx === 1 && dy === 1
  }).sort((i,j)=>i%5-j%5 || i-j)))
  const ours = (x,side) => x === side || x === 2*side
  const legal = (piece, target, side) => !target || (piece === 2*side ? target === -side : target === 3)
  function mobile(a, side) {
    for (let i=0; i<15; i++) if (ours(a[i],side)) {
      for (const j of steps[Math.abs(a[i])][i]) if (legal(a[i],a[j],side)) return true
    }
    return false
  }
  const paw = i => i===1 || i===3 || i===11 || i===13
  function moves(a, side, paws=false) {
    const options = []
    for (let i=0; i<15; i++) if (ours(a[i],side)) {
      for (const j of steps[Math.abs(a[i])][i]) {
        if (!legal(a[i],a[j],side)) continue
        const b = a.slice(), hit = a[j]
        b[i] = 0
        b[j] = paws && paw(j) ? a[i] : 3*side-a[i]
        const reason = hit === 3 ? 'cheese' : hit && !b.some(v=>ours(v,-side)) ? 'clear' :
          !mobile(b,-side) ? 'blocked' : ''
        options.push({i,j,b,hit,side,reason})
      }
    }
    return options.sort((a,b)=>Number(!!b.reason)-Number(!!a.reason) || Math.abs(b.hit)-Math.abs(a.hit))
  }
  const cap = 60
  const key = (a,side) => a.reduce((n,v)=>n*6+v+2,Number(side>0))
  function result(m, past, limit=0) {
    if (m.reason) return {winner:m.side,reason:m.reason}
    if (limit && past.length >= 2*limit-1) return {winner:-1, reason:'limit'}
    const k=key(m.b,-m.side)
    if (past.filter(x=>x===k).length >= 2) return {winner:0,reason:'repeat'}
    if (past.length >= cap) return {winner:0,reason:'long'}
    return null
  }
  // Exact puzzle negamax. Positive = a forced win with this many plies to spare + 1.
  // Even a single reversible cycle needs >= 6 plies (roles must also match).
  // Threefold repetition cannot occur inside the puzzle horizon of 9 plies.
  function solve(a, side, depth) {
    const cache = new Map()
    function visit(a, side, d, alpha, beta) {
      const k=key(a,side)*10+d
      if (cache.has(k)) return cache.get(k)
      const floor=alpha
      let best=-Infinity
      for (const m of moves(a,side)) {
        const score = m.reason ? d : d===1 ? 0 : -visit(m.b,-side,d-1,-beta,-alpha)
        if (score>best) best=score
        if (score>=beta) return score
        alpha=Math.max(alpha,score)
        if (best===d) break
      }
      if (best>floor) cache.set(k,best)
      return best
    }
    const ranked=moves(a,side)
    for (const m of ranked) m.score=m.reason ? depth : depth===1 ? 0 : -visit(m.b,-side,depth-1,-Infinity,Infinity)
    return ranked.sort((a,b)=>b.score-a.score)
  }
  function rate(a,side) {
    let score=0
    for (let i=0;i<15;i++) {
      const v=a[i]
      if (!v || v===3) continue
      const player=Math.sign(v), kind=Math.abs(v)
      let value=kind===2 ? 116 : 100
      for (const j of steps[kind][i]) {
        if (a[j]===3 && kind===1) value+=player===side ? 350 : 62
        if (a[j]===-player && kind===2) value+=32
        if (!a[j]) value+=4
      }
      score+=value*side*player
    }
    return score
  }
  function duel(a,side,past,skill,paws=false) {
    const options=moves(a,side,paws)
    if (!options.length || options[0].reason) return options[0]
    const pick=arr=>arr[Math.floor(Math.random()*arr.length)]
    if (skill===0) return pick(options)
    // Iterative deepening with a firm node budget on mobile. Only play a
    // completed iteration. Test threefold and move cap on each branch.
    let nodes=0, best=options[0]
    const cutoff=skill===1 ? 1200 : 24000, history=past.slice()
    function score(m,d,alpha,beta) {
      if (++nodes>cutoff) return 0
      const end=result(m,history)
      if (end) return end.winner ? 10000+d : 0
      if (d===1) return -rate(m.b,-m.side)
      history.push(key(m.b,-m.side))
      let reply=-Infinity
      for (const r of moves(m.b,-m.side,paws)) {
        reply=Math.max(reply,score(r,d-1,-beta,-alpha))
        beta=Math.min(beta,-reply)
        if (alpha>=beta || nodes>cutoff) break
      }
      history.pop()
      return -reply
    }
    for (let d=1;d<=(skill===1?3:8);d++) {
      for (const m of options) m.score=score(m,d,-Infinity,Infinity)
      if (nodes>cutoff) break
      options.sort((a,b)=>b.score-a.score)
      best=pick(options.filter(m=>m.score===options[0].score))
      if (best.score>=10000) break
    }
    return best
  }
  root.FlipRules={paw, ours, moves, result, key, solve, duel, cap}
})(typeof window==='undefined' ? module.exports : window)
