'use strict';
// Optional deterministic play experiments. From the project root run
// node tests/first-page-balance.cjs
const E = require('../games/animal-match/engine');
const assert = require('node:assert/strict');

function matchRound(level, seed, guided) {
  const random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  const create = () => E.create(random).map(type => ({type}));
  const tile = () => ({type:Math.floor(random() * E.TYPES)});
  const goal = Math.min(10800,E.target(level));
  let board = create(), task = E.picnic(level), score = 0, stars = 0;
  for (let move = 0; move < 26; move++) {
    let options = E.moves(board);
    if (!options.length) {
      board = E.shuffle(board, random) || create();
      options = E.moves(board);
    }
    const swap = guided ? E.suggest(board,task,level >= 3).pair : options[Math.floor(random()*options.length)];
    board = E.swapped(board,...swap);
    for (let chain = 0; ; chain++) {
      assert.ok(chain < 100, 'unexpected cascade length');
      const {hits,prize} = E.wave(board,chain ? [] : swap);
      if (!hits.length) break;
      task = E.advanceGoal(task,board,hits);
      score += E.points(hits.length,chain+1);
      hits.forEach(i => board[i]=null);
      if (level >= 3 && prize) board[prize.index]={type:prize.type,special:prize.special};
      board = E.collapse(board,tile).board;
      if (!E.left(task) && score >= goal) stars = Math.max(stars,move < 24 ? 3 : 2);
    }
  }
  return [score >= goal, !E.left(task), stars === 3];
}

function matchTrials() {
  const sums = Array(6).fill(0);
  console.log('Level, task, random (pass / task / 3 stars), guided (pass / task / 3 stars)');
  for (let level = 2; level <= 16; level++) {
    const count = Array(6).fill(0);
    for (let seed = 1; seed <= 100; seed++) {
      const flags = matchRound(level,seed,false).concat(matchRound(level,seed,true));
      flags.forEach((f,i) => count[i]+=Number(f));
    }
    console.log(level,E.picnic(level).type,...count);
    count.forEach((n,i) => sums[i]+=n);
  }
  console.log('Totals',...sums);
}

function formationTrials() {
  const {Game} = require('../games/maxtd/engine');
  const towers = ['rifle','rocket','disruptor','sniper','rocket'];
  for (const sites of [
    [[3,5],[6,7],[9,5],[11,7],[14,5]],
    [[4,7],[7,5],[9,7],[10,5],[15,7]]
  ]) {
    const g = new Game();
    g.autoWaves=false;
    g.tactical=true;
    const before = g.money;
    sites.forEach(([x,y],i) => g.place(towers[i],x,y));
    const spent = before-g.money;
    g.wave=5;
    g.startWave();
    for (let i=0; i<30000 && g.status==='wave'; i++) g.update(1/60);
    console.log('Isolated tactical wave 6, spent / lives / kills',spent,g.lives,g.kills);
  }
}

function freightTrials() {
  const C = require('../games/caravan-trader/engine');
  // Compare one full purchase at current bids, before travel events or price changes.
  for (const seed of [1,4]) {
    let start = C.create({seed});
    const order = start.orders[0];
    start.city=order.city;
    start.visited[start.city]=true;
    start.delivered=2;
    start.cargo[order.good]=order.qty;
    start=C.act(start,{type:'deliver',id:order.id}).state;
    function best(type) {
      const state=C.act(start,{type}).state;
      let gain=-Infinity;
      for (let good=0; good<C.GOODS.length; good++) {
        const qty=C.maxTrade(state,good,'buy');
        const loaded=C.act(state,{type:'buy',good,qty}).state;
        for (let to=0; to<C.CITIES.length; to++) {
          if (to===state.city || (state.relay && state.relay.city!==to)) continue;
          if (C.route(loaded,to,'normal').fee>loaded.cash) continue;
          const diff=C.estimate(loaded,to,'normal')+C.wealth(loaded)-C.wealth(start);
          gain=Math.max(gain,diff);
        }
      }
      return gain;
    }
    console.log('Seed / regular / direct relay',seed,best('decline'),best('relay'));
  }
}

formationTrials();
freightTrials();
matchTrials();
