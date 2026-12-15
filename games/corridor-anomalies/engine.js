(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CorridorEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const REQUIRED = 20;
  const STREAK = 6;
  const CHAPTERS = ['post', 'glass', 'tide', 'paper'];
  const FEATURES = [
    ['clockLeft', 'missingSlot', 'invertedBird', 'floatingParcel', 'stripedUmbrella', 'openBox', 'ceilingTracks', 'doubleHandle'],
    ['eyeFlower', 'doubleSpout', 'dryVine', 'invertedPot', 'pondFish', 'nightWindow', 'mushroomCactus', 'floatingBench'],
    ['boneFish', 'strayBubbles', 'invertedAnchor', 'giantShell', 'southCompass', 'invertedWave', 'floorPuddle', 'snakeRope'],
    ['paperSnail', 'tiltedArt', 'risingThread', 'watchingBust', 'giantScissors', 'starLantern', 'inkSpill', 'floatingStool']
  ];
  const REGIONS = [
    [[255,84],[145,289],[738,140],[240,380],[765,303],[113,370],[442,62],[424,262]],
    [[127,275],[725,382],[253,166],[706,96],[450,427],[437,183],[237,365],[655,337]],
    [[150,238],[239,339],[264,149],[730,369],[440,125],[723,166],[446,427],[640,375]],
    [[161,280],[739,163],[755,309],[258,233],[372,368],[443,75],[464,438],[591,372]]
  ];
  const ANOMALIES = FEATURES.flatMap((list, chapter) => list.map((feature, index) => Object.freeze({
    id: CHAPTERS[chapter] + '-' + (index + 1), chapter, feature, region: REGIONS[chapter][index]
  })));
  const BY_ID = Object.fromEntries(ANOMALIES.map(a => [a.id, a]));
  function scene(chapter, id = null) {
    if (!Number.isInteger(chapter) || chapter < 0 || chapter > 3) throw new Error('Invalid chapter');
    if (id !== null && (!BY_ID[id] || BY_ID[id].chapter !== chapter)) throw new Error('Invalid anomaly');
    const result = { chapter };
    for (const feature of FEATURES[chapter]) result[feature] = false;
    if (id !== null) result[BY_ID[id].feature] = true;
    return result;
  }
  function random(state) {
    // Mulberry32: the generator cursor is part of the deterministic replay.
    state.rng = (state.rng + 0x6d2b79f5) >>> 0;
    let t = state.rng;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function deck(state) {
    const result = ANOMALIES.filter(a => a.chapter === state.chapter).map(a => a.id).concat(Array(8).fill(null));
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random(state) * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function create(seed = 1) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) seed = 1;
    return { version: VERSION, seed, rng: seed, chapter: 0, phase: 'baseline', current: null,
      deck: [], correct: 0, streak: 0, rounds: 0, mistakes: 0, totalRounds: 0,
      journal: [], completed: [], last: null, actions: [] };
  }
  function deal(state) {
    if (!state.deck.length) state.deck = deck(state);
    state.current = state.deck.shift();
    state.phase = 'decision';
    state.last = null;
  }
  function expected(state) {
    if (state.phase !== 'decision') return null;
    return state.current === null ? 'forward' : 'back';
  }
  function step(original, action) {
    return apply({ ...original, actions: original.actions.slice(), deck: original.deck.slice(), completed: original.completed.slice(), journal: original.journal.slice() }, action);
  }
  function apply(state, action) {

    if (action === 'begin' && state.phase === 'baseline') {
      deal(state);
    } else if ((action === 'forward' || action === 'back') && state.phase === 'decision') {
      const correct = action === expected(state);
      state.rounds++;
      state.totalRounds++;
      if (correct) { state.correct++; state.streak++; }
      else { state.streak = 0; state.mistakes++; }
      if (state.current !== null && !state.journal.includes(state.current)) state.journal.push(state.current);
      const cleared = state.correct >= REQUIRED && state.streak >= STREAK;
      state.last = { correct, anomaly: state.current, choice: action, cleared };
      state.phase = 'feedback';
      if (cleared) state.completed.push({ chapter: state.chapter, rounds: state.rounds, mistakes: state.rounds - state.correct });
    } else if (action === 'next' && state.phase === 'feedback') {
      if (state.last.cleared) {
        if (state.chapter === 3) { state.phase = 'victory'; state.current = null; }
        else {
          state.chapter++;
          state.phase = 'baseline';
          state.current = null;
          state.deck = [];
          state.correct = 0;
          state.rounds = 0;
          state.streak = 0;
          state.last = null;
        }
      } else deal(state);
    } else throw new Error('Action unavailable');
    state.actions.push(action);
    return state;
  }
  function save(state) {
    return JSON.stringify({ version: VERSION, seed: state.seed, actions: state.actions });
  }
  function restore(raw, fallbackSeed = 1, onMistake) {
    if (!raw) return { state: create(fallbackSeed), recovered: false, corrupt: false };
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== VERSION || !Number.isInteger(parsed.seed) || parsed.seed < 0 || parsed.seed > 0xffffffff || !Array.isArray(parsed.actions) || parsed.actions.length > 500000) throw new Error('Invalid save');
      let state = create(parsed.seed);
      for (const action of parsed.actions) {
        apply(state, action);
        if (state.phase === 'feedback' && !state.last.correct) onMistake?.(state);
      }
      return { state, recovered: true, corrupt: false };
    } catch { return { state: create(fallbackSeed), recovered: false, corrupt: true }; }
  }
  function view(state) {
    const observing = state.phase === 'decision' || state.phase === 'feedback';
    return {
      chapter: state.chapter, phase: state.phase, correct: state.correct, streak: state.streak,
      rounds: state.rounds, totalRounds: state.totalRounds, mistakes: state.mistakes,
      journal: [...state.journal], unlocked: Math.min(4, state.completed.length + 1),
      completed: state.completed.map(c => ({ ...c })),
      scene: scene(state.chapter, observing ? state.current : null),
      // No answer, identifier, or feedback is exposed before a decision.
      feedback: state.phase === 'feedback' ? { ...state.last } : null
    };
  }
  return Object.freeze({ VERSION, REQUIRED, STREAK, CHAPTERS, ANOMALIES, FEATURES, scene, create, step, expected, save, restore, view });
});
