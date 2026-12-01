'use strict';
// Bounded development search, not the player's hint system. Saves replayable
// witnesses so a full win can be tested without a private UI state hook.
const fs = require('node:fs');
const path = require('node:path');
const E = require('../engine.js');
const key = b => b.foundations.join(',') + '|' + b.cells.filter(c => c !== null).sort((a,b) => a-b).join(',') + '|' + b.columns.map(c => c.join('.')).sort().join('|');
function heuristic(b) {
  let obstruction = 0, broken = 0;
  for (const col of b.columns) {
    for (let i = 0; i < col.length; i++) {
      const r = E.rank(col[i]);
      for (let j = i + 1; j < col.length; j++) if (E.rank(col[j]) > r) obstruction += (14 - r) / 13;
      if (i && !(E.rank(col[i-1]) === r + 1 && E.red(col[i-1]) !== E.red(col[i]))) broken++;
    }
  }
  return (52 - b.foundations.reduce((a,c) => a+c,0)) * 4 + obstruction * 2.5 + broken * 3 + b.cells.filter(c => c !== null).length * 2 - b.columns.filter(c => !c.length).length * 3;
}
class Heap {
  constructor(){this.a=[];}
  push(n){let i=this.a.length;this.a.push(n);while(i){const p=(i-1)>>1;if(this.a[p].score<=n.score)break;this.a[i]=this.a[p];i=p;}this.a[i]=n;}
  pop(){const first=this.a[0],last=this.a.pop();if(this.a.length){let i=0;while(i*2+1<this.a.length){let c=i*2+1;if(c+1<this.a.length&&this.a[c+1].score<this.a[c].score)c++;if(last.score<=this.a[c].score)break;this.a[i]=this.a[c];i=c;}this.a[i]=last;}return first;}
}
function solve(seed) {
  const heap = new Heap(), seen = new Set();
  function normalize(b) { const moves=E.collectMoves(b); for(const m of moves)b=E.applyMove(b,m).board; return {b,moves}; }
  const initial = normalize(E.deal(seed));
  heap.push({b:initial.b, parent:null, moves:initial.moves,depth:0,score:heuristic(initial.b)});seen.add(key(initial.b));
  let expanded=0;
  while(heap.a.length && expanded<180000) {
    const node=heap.pop();expanded++;
    if(E.isWon(node.b)){
      const blocks=[];for(let n=node;n;n=n.parent)blocks.push(n.moves);const moves=blocks.reverse().flat();
      let game=E.newGame(seed);for(const m of moves){const result=E.play(game,m);if(!result.ok)throw Error('invalid witness');game=result.game;}
      if(!E.isWon(game.board)||!E.validBoard(game.board))throw Error('invalid win');
      console.log(`Solved ${seed}: ${moves.length} moves, ${expanded} expanded states`);
      return {seed,expanded,moves};
    }
    if(expanded%10000===0)console.log(`Seed ${seed}: ${expanded} expanded, ${heap.a.length} queued`);
    for(const move of E.listMoves(node.b,true)){
      if(move.to.type==='cell'&&move.to.index!==node.b.cells.indexOf(null))continue;
      if(move.to.type==='column'&&!node.b.columns[move.to.index].length&&move.to.index!==node.b.columns.findIndex(c=>!c.length))continue;
      const child=normalize(E.applyMove(node.b,move).board),k=key(child.b);if(seen.has(k))continue;seen.add(k);
      const depth=node.depth+1;heap.push({b:child.b,parent:node,moves:[move,...child.moves],depth,score:heuristic(child.b)+depth*.08});
    }
  }
  throw Error(`No witness found for ${seed} within ${expanded} states`);
}
const seeds=process.argv.slice(2).map(Number);if(!seeds.length)seeds.push(1,617,2);
const result=seeds.map(solve);
fs.writeFileSync(path.join(__dirname,'solutions.json'),JSON.stringify(result,null,2)+'\n');
