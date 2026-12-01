'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const risks={
 'night-guestbook':[
  'Check all ten nights and at least forty visitor combinations; observations and checks must actually expose enough information to decide each visitor, within the available check budget.',
  'Independently compare visible clue combinations with identity rules, including contradictory or incomplete evidence; inspect whether a purported solution reads hidden identities instead of clues.',
  'Check check-cost deduction, bed limits, repeated admit/decline actions, cross-night consequences, all ending conditions and deterministic save restoration.'
 ],
 'rescue-dispatch':[
  'A volunteer cannot be allocated to overlapping jobs; required skills, travel time, deadlines and duration must all affect success through the same commands used by the UI.',
  'Independently replay completion ordering at equal timestamps, fatigue/recovery and recruitment/upgrade costs; reject late dispatch, duplicate claims and already-busy volunteers.',
  'Demonstrate all eight days and final joint event with legal squad actions, without injecting skills, resources, elapsed time or completion flags.'
 ],
 'stack-village':[
  'Verify at least thirty-five card types and twenty functional recipes; input/output multiplicity, person/tool retention and product appearance must agree with an independent resource ledger.',
  'An instance may belong to only one stack/job; split, merge, invalid target, duplicate command, pause and saved in-progress jobs cannot duplicate cards or advance twice.',
  'Replay twelve days with legal stack commands including food/population, exploration, raids, main ending and post-ending free play; direct addition of cards or win flags is not a full-run witness.'
 ],
 'sky-traffic':[
  'Independently check swept aircraft/aircraft, aircraft/no-fly-area and runway interactions, including crossing between frames, simultaneous arrivals and shared runway reservations.',
  'Verify maximum turning rate, speed limits, zero-length/repeated waypoints, waypoint passage and path editing while paused; fixed-step playback must be frame-rate stable.',
  'Demonstrate six shifts through real route commands and simulation ticks; teleporting aircraft to touchdown or suppressing collision does not prove playability.'
 ],
 'card-shop-notebook':[
  'Inventory, displayed stock, sealed packs, opened cards and money need an independent ledger; sales, returns, card selling, repeated pack opening and day settlement must be atomic/idempotent.',
  'Validate all forty-eight distinct collectible cards and reachable card pool, deterministic opening RNG, demand response to price/trend/preferences and facility effects.',
  'Complete fourteen days and both business/collection objectives using legal purchases and operations; test zero-cash recovery, unavailable stock, interrupted sale/day and corrupt saves.'
 ],
 'deep-dig-notebook':[
  'Digging must require reachable adjacent terrain, sufficient energy and storage; every ore/relic may be obtained at most once, including after save/reload and repeat clicks.',
  'Independently verify excavated-path reachability, ladder/rope rescue, empty battery/full bag handling, upgrade costs and sale ledger without invented sellable items.',
  'Reach four depth regions, at least twelve stage objectives and the ending through the actual move/dig/return/sell/upgrade command path; inspect whether author proofs teleport or pre-clear terrain.'
 ],
 'paper-beast-lineage':[
  'Check four-unit occupancy, path costs, line-of-sight/range, action points, turn handoff, dead units and enemy-intent resolution independently from the production validator.',
  'Verify at least twelve traits and sixteen working skills; parent identity, legal inheritance bounds and seeded outcome must affect subsequent-generation combat, with no duplicate creature deployment.',
  'Complete three generations of four battles including bosses through legal actions; inspect test witnesses for adjusted HP/stats, removed enemies or forced generation advances.'
 ],
 'relic-cabinet':[
  'Verify at least thirty distinct relics and twenty-four cases across six days; independently enumerate all candidates from stated requests and inspect unique solutions or explicitly allowed alternatives.',
  'Visible art, tool observations, reference-book properties and solutions must agree; hints may not introduce facts unavailable to the user or contradict valid alternatives.',
  'Replay inspect/read/notebook/submit/correct-error/advance through all cases and ending; saved progress, partial observations and malformed items must restore safely.'
 ],
 'paper-blast-path':[
  'Use an independent geometric oracle for blast occlusion/contact and inspect fixed-step impulse, projectile/body collision and repeated explosion application.',
  'Replay at least twenty room solutions using only allowed directional/bomb controls from actual entry/checkpoint states; injected coordinates, removed obstacles or direct room-index changes do not establish reachability.',
  'Verify three bomb interactions, checkpoint/death reset, collectible uniqueness, world-room connectivity, final arrival and saved mid-physics states without softlocks.'
 ],
 'seat-harmony':[
  'Independently solve all thirty-two or more levels across four scenes using visible person preferences and seat topology; do not call the author solver to establish satisfiability.',
  'Compare independently computed adjacency/distance/window/aisle/noise/smell/friend-table constraints with actual scoring and visible feedback, including edge/corner seats and empty seats.',
  'Replay full legal placement, swap and undo commands; hints must remain valid in partial states, one person/seat occupancy stays unique, and stars/completion/save data cannot be claimed repeatedly.'
 ]
};
const existingPath=path.join(__dirname,'rule-review-b.json');
const existing=fs.existsSync(existingPath)?JSON.parse(fs.readFileSync(existingPath,'utf8')):null;
const report={
 scope:'Independent read-only rule review for games 11–20 of trending-20-2026-12',
 startedAt:existing?.startedAt||new Date().toISOString(),updatedAt:new Date().toISOString(),
 status:'awaiting_completed_deliveries',
 policy:{productionWrites:false,publicFileWrites:false,threadMessages:false,deliveryGate:'delivery.json must declare complete/completed before final defects or pass decisions',authorTests:'Read critically; a direct win-state injection is a boundary fixture, not evidence of a legal complete run.',completionEvidence:'Use independent rule expectations and paths through the same commands available from UI. Record synthetic boundary fixtures separately.',snapshot:'Record hashes of audited source files; changed files require focused re-review.'},
 games:plan.games.filter(g=>g.number>=11).map(g=>({number:g.number,slug:g.slug,title:g.title,status:'pending_delivery',spec:g,risks:risks[g.slug],independentChecks:[],findings:[],limitations:[],...(existing?.games?.find(x=>x.slug===g.slug)||{})})),
 summary:{games:10,completedReviews:0,pending:10,confirmedBugs:0}
};
fs.writeFileSync(existingPath,JSON.stringify(report,null,2));
let md='# 第 11–20 款独立规则审查\n\n只读生产代码；未完成交付统一标记为 pending，不将半成品记作最终缺陷。规则证明优先使用独立预期及 UI 可达的合法命令路径。直接注入胜利、补资源、删除敌人、跳关等只能算边界夹具。\n\n';
for(const g of report.games)md+=`## ${g.number}. ${g.title} (${g.slug})\n\n状态：${g.status}\n\n`+g.risks.map(x=>'- '+x).join('\n')+'\n\n';
fs.writeFileSync(path.join(__dirname,'rule-review-b.md'),md);
console.log(JSON.stringify({report:existingPath,games:report.games.length,status:report.status}));
