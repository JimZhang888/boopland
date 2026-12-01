# 第 11–20 款独立规则审查

{"games":10,"completedReviews":10,"pending":0,"reviewing":0,"confirmedBugs":4,"verifiedFixedBugs":4,"unresolvedBugs":0,"limitations":10}

## 11. 夜访登记簿 (night-guestbook)

状态：passed

- 1,502 independent assertions; four ten-night campaigns resolve all 50 visitors from publicGuest observations and paid checks only, without reading private identity/fault fields for decisions. Legal command replay preserves complete saves.
- Independent warmth, trust, gift and carried-check arithmetic; duplicate checks/admission, irreversible decisions, malformed saves; lower-admission legal routes reach shelter/quiet and careless admission reaches closed, in addition to the best ending.

缺陷/发现：

- {"id":"night-save-array-command-id","severity":"P2","impact":"A checksummed command log with method [ask] restores, spends one check, but the public word remains unread because array identity never equals the UI string. Plan arrays also persist.","fix":"Require typeof action.plan/method === string before Object.hasOwn, including canonical replay. Reject malformed saved commands rather than coercing their keys.","confirmed":true,"resolution":"verified_fixed","scope":"Malformed locally constructed save only; not observed from normal UI play","reproCommand":"node .artifacts/trending-20-2026-12/independent-save-boundaries-b.cjs","examples":[{"name":"start plan [\"balanced\"]","effect":"Malformed ID remains in accepted save","file":"save-boundary-repros/night-guestbook-0.json"},{"name":"start plan [[\"balanced\"]]","effect":"Malformed ID remains in accepted save","file":"save-boundary-repros/night-guestbook-1.json"},{"name":"inspection method [\"ask\"]","effect":{"checks":6,"publicWord":null,"publicChecked":[["ask"]],"expected":"invalid save rejected; alternatively correctly recorded ask reveals a word"},"file":"save-boundary-repros/night-guestbook-2.json"},{"name":"inspection method [[\"ask\"]]","effect":{"checks":6,"publicWord":null,"publicChecked":[[["ask"]]],"expected":"invalid save rejected; alternatively correctly recorded ask reveals a word"},"file":"save-boundary-repros/night-guestbook-3.json"}],"sourceEngineSha256":"e457e7480d935ded79b8a854a280e3f5d83486ccc8c1e3b96f1fe158f5decf93","fixVerification":{"verifiedAt":"2026-12-01T15:24:30.651Z","engineSha256":"c32215d3ddaa170c00ef08f79be4c13e7c0d91aebac77cb77207b5dfeee5c615","originalRepros":[{"name":"start plan [\"balanced\"]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\night-guestbook-0.json","rejected":true},{"name":"start plan [[\"balanced\"]]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\night-guestbook-1.json","rejected":true},{"name":"inspection method [\"ask\"]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\night-guestbook-2.json","rejected":true},{"name":"inspection method [[\"ask\"]]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\night-guestbook-3.json","rejected":true}],"exactReproChecks":11,"normalFlowAssertions":1502,"exactReproCommand":"node .artifacts/trending-20-2026-12/verify-original-save-repros-b.cjs","normalFlowCommand":"node .artifacts/trending-20-2026-12/independent-night-guestbook.cjs"}}

限制：Independent reviewer audited the full UI witness and bindings, but did not rerun this game’s Chrome campaign.

## 12. 街区调度局 (rescue-dispatch)

状态：passed

- 46,711 independent assertions. Separately calculated squad totals, trait bonuses, fatigue penalties, outbound/return times, deadlines, effort, dependency and success chance agree on available team subsets. Independent scheduler completes 3 seeds across all 8 days and the final coordination event.
- Funds income/spending, busy assignment exclusivity, fatigue bounds and exact save round trips verified after actions. Genuine partial-skill missions preserve results across mid-flight restore; duplicate tokens/stale revisions rejected; passive neglect reaches a legal terminal loss.

限制：Independent reviewer did not independently rerun the full Chrome campaign; the complete UI witness and bindings were source audited.

## 13. 卡片聚落 (stack-village)

状态：passed

- 226,603 independent assertions. All 33 recipes assembled through legal stack moves from explicitly synthetic input fixtures, verifying held inputs, exact completion, worker identity, save/resume and healing. Three complete twelve-day campaigns use only normal stack/timing commands, finish with four villagers, twelve fed nights and twelve objectives, then unlock day13 free mode.
- Independent instance uniqueness, reserved-job multisets, per-tick production quantity ledgers and night meal consumption monitored over 4,320 simulated seconds; no direct resources, day or victory changes in campaign witnesses.

缺陷/发现：

- {"id":"stack-save-array-card-type","severity":"P2","impact":"A card with type [meadow] restores but is invisible to ordinary count(state, meadow), causing inconsistent inventory/recipe interpretation.","fix":"Require each card.type to be a primitive string before TYPES own-key lookup; use the same boundary guard for any similarly saved recipe IDs.","confirmed":true,"resolution":"verified_fixed","scope":"Malformed locally constructed save only; not observed from normal UI play","reproCommand":"node .artifacts/trending-20-2026-12/independent-save-boundaries-b.cjs","examples":[{"name":"card type [\"meadow\"]","effect":{"storedType":["meadow"],"normalMeadowCount":0,"expectedMeadowCount":1},"file":"save-boundary-repros/stack-village-4.json"},{"name":"card type [[\"meadow\"]]","effect":{"storedType":[["meadow"]],"normalMeadowCount":0,"expectedMeadowCount":1},"file":"save-boundary-repros/stack-village-5.json"}],"sourceEngineSha256":"8884a49ce767ac28c60fd054123847c24caee275680b88b6acefeb1c115bd1b7","fixVerification":{"verifiedAt":"2026-12-01T15:24:30.660Z","engineSha256":"00a4168082628a242e38064a64a11cf15d3bfa90060bd09a69bb072eccf37fa5","originalRepros":[{"name":"card type [\"meadow\"]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\stack-village-4.json","rejected":true},{"name":"card type [[\"meadow\"]]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\stack-village-5.json","rejected":true}],"exactReproChecks":3,"normalFlowAssertions":226603,"exactReproCommand":"node .artifacts/trending-20-2026-12/verify-original-save-repros-b.cjs","normalFlowCommand":"node .artifacts/trending-20-2026-12/independent-stack-village.cjs"}}

限制：Full campaign uses source-audited author policy plus independent resource/occupancy oracles. Synthetic recipe fixtures are separate from legal full-run evidence.

## 14. 云港指挥台 (sky-traffic)

状态：passed

- 849,199 independent assertions. Two separately implemented serial dispatch policies complete six shifts / 78 aircraft each (seeds 314159 and 17), with repeated mid-flight saves, finite position/speed and per-step yaw/acceleration limits. No aircraft, fuel, handled count or victory injection.
- 2,000 random simultaneous-motion cases and 2,000 line/obstacle cases checked against independent numerical minimization. Crossing fixture, aircraft count conservation, safe paused reload, duplicate IDs, corrupt saves and pause freeze verified.

缺陷/发现：

- {"id":"sky-save-array-aircraft-type","severity":"P3","impact":"Aircraft type [swift] survives deserialization. Motion currently remains finite because lookup coerces the array, but the documented strict type contract is violated and string-based render/selection can disagree.","fix":"Require typeof p.type === string before Object.hasOwn(TYPES,p.type). Keep finite numeric checks.","confirmed":true,"resolution":"verified_fixed","scope":"Malformed locally constructed save only; not observed from normal UI play","reproCommand":"node .artifacts/trending-20-2026-12/independent-save-boundaries-b.cjs","examples":[{"name":"aircraft type [\"swift\"]","effect":{"type":["swift"],"finite":true},"file":"save-boundary-repros/sky-traffic-6.json"},{"name":"aircraft type [[\"swift\"]]","effect":{"type":[["swift"]],"finite":true},"file":"save-boundary-repros/sky-traffic-7.json"}],"sourceEngineSha256":"1171aa8fa5bcc7532b7e6dfa7cf8d709ca008940284ed94c736ce86a8a30088a","fixVerification":{"verifiedAt":"2026-12-01T15:24:51.311Z","engineSha256":"b1c4396ac97aa1421b4e759b35acc8b726f960480633449337e2453179a5d805","originalRepros":[{"name":"aircraft type [\"swift\"]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\sky-traffic-6.json","rejected":true},{"name":"aircraft type [[\"swift\"]]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\sky-traffic-7.json","rejected":true}],"exactReproChecks":3,"normalFlowAssertions":849199,"exactReproCommand":"node .artifacts/trending-20-2026-12/verify-original-save-repros-b.cjs","normalFlowCommand":"node .artifacts/trending-20-2026-12/independent-sky-traffic.cjs"}}

限制：Independent full campaign is an engine control simulation; actual browser flight witness was source audited, not independently replayed for all 78 flights.

## 15. 街角卡牌店 (card-shop-notebook)

状态：passed

- 48,145 independent assertions. Four full 14-day campaigns cover business/collection goals across seeds 1 and 20261201; independent cash, pack, card, shelf and ink ledgers checked after every transaction and save round trip. Recorded commands replay deterministically.
- Selected objectives independently recomputed; a solvent business-only album campaign correctly fails its goal, and legal customer skipping exhausts two aid allowances before explicit bankruptcy. Invalid transactions atomic; price/preference/trend demand formula and corruption fallback checked.

限制：Independent full campaign uses public engine commands. Full browser campaign was source audited and uses DOM click events; it is not described as independent physical pointer completion.

## 16. 地底手记 (deep-dig-notebook)

状态：passed

- Independent weighted excavation planner completed seeds 1642026 and 17, all four depths and 12 goals, using only adjacent step/dig, return/cell, purchases and rescue commands. 7,965 assertions independently reconcile ore instances, excavated tiles, money, upgrades, energy/capacity, saves and corrupt saves.
- No teleporting, ore grants, edited terrain or direct progression/ending assignment. Full-map knowledge is used by the verification planner; gameplay journal reveals relic locations.

限制：Independent reviewer audited browser command binding and existing browser witness, but did not independently rerun this game’s complete Chrome campaign.

## 17. 纸兽家谱 (paper-beast-lineage)

状态：passed

- 89,279 assertions around three legal twelve-battle campaigns (seeds 1, 17, 20261201), with exact save restoration after every accepted public action. Each earns three generations and a twelve-individual ancestry.
- Independent Bellman-Ford weighted-path oracle and segment/square line-of-sight oracle validate moves and skill legality; AP deductions, unit occupancy, HP/shield bounds, all pairing previews, gene mutation bounds, inherited skill provenance, illegal actions, loss/retry and corruption tested.

缺陷/发现：

- {"id":"beast-save-array-skill-id","severity":"P2","impact":"A camp archive skill [sunrise] passes restore. A normal startBattle then produces a state which cannot restore because cloning changes array identity; UI string skill selection also cannot identify it.","fix":"Require every saved skill ID to be a primitive string before own-key lookup, in archive, active unit skills, and pending rewards. Keep provenance and uniqueness validation.","confirmed":true,"resolution":"verified_fixed","scope":"Malformed locally constructed save only; not observed from normal UI play","reproCommand":"node .artifacts/trending-20-2026-12/independent-save-boundaries-b.cjs","examples":[{"name":"string identifier [\"sunrise\"]","effect":{"storedSkill":["sunrise"],"normalUISelectionRecognized":false,"saveStillValid":false},"file":"save-boundary-repros/paper-beast-lineage-8.json"},{"name":"string identifier [[\"sunrise\"]]","effect":{"storedSkill":[["sunrise"]],"normalUISelectionRecognized":false,"saveStillValid":false},"file":"save-boundary-repros/paper-beast-lineage-9.json"}],"sourceEngineSha256":"afdc8e910d1122f56f02f734f92fa8842d48262688fee70a4c9835865867d9c5","fixVerification":{"verifiedAt":"2026-12-01T15:24:51.318Z","engineSha256":"14f38e292a6a6df64cb20b80105f60f8bb9ed8e36468b91a7c0bbf1b469922cf","originalRepros":[{"name":"string identifier [\"sunrise\"]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\paper-beast-lineage-8.json","rejected":true},{"name":"string identifier [[\"sunrise\"]]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\save-boundary-repros\\paper-beast-lineage-9.json","rejected":true}],"exactReproChecks":3,"normalFlowAssertions":89279,"exactReproCommand":"node .artifacts/trending-20-2026-12/verify-original-save-repros-b.cjs","normalFlowCommand":"node .artifacts/trending-20-2026-12/independent-paper-beast-lineage.cjs"}}

限制：Full-campaign action policy is author supplied; reviewer independently verifies rules/actions and source-audits the policy rather than presenting it as a separately invented strategy. Independent full Chrome campaign not rerun.

## 18. 奇物鉴定室 (relic-cabinet)

状态：passed

- 317 independent assertions; all 24 cases have one solution by independent attribute predicate evaluation over all 30 relics and earlier legal archives. Every solution occurs in its six-item tray; complete inspect/identify/submit/next workflow reaches both endings.
- Full observed attribute signatures distinguish catalogue items; duplicate receipt cannot duplicate archive; wrong labels reduce trust without advancing, six errors lose and retry retains evidence/cumulative mistakes. Save/invalid-data checks and reidentifying an archived object then reloading pass.

限制：Independent reviewer uses tool-revealable data directly to compute candidate expectations; full 24-case Chrome campaign was source-audited, not independently rerun.

## 19. 爆米花小径 (paper-blast-path)

状态：passed

- 186,454 independent assertions over 37,218 fixed input steps. Two complete 24-room routes earn all 74 required seals; the optional route physically collects all 24 stamps. Zero deaths, room-by-room save/restore, real exit-triggered completion.
- Independent solid-overlap and progress-ID checks on every step, finite position/speed checks, ray/cone boundaries, locked-room rejection, checkpoint reset, pause freeze and malformed/unearned save rejection.

限制：Complete-route controller and route metadata are author supplied and source audited; reviewer adds independent geometry/state checks. Independent complete 24-room browser input run not performed.

## 20. 邻座小心愿 (seat-harmony)

状态：passed

- Independent MRV constraint solver, with a separate Manhattan/noise/scent/table evaluator, finds solutions for all 32 authored puzzles. Last 8 have exactly one solution. 7,240 assertions cover the consecutive legal-command campaign, 3,200 partial-board rule comparisons, swaps/undo/invalid commands, exact saves and corrupted saves.
- Separate real Chrome run clicked guest and seat controls for all 32 puzzles using independent solutions; 254 assertions, four reload checkpoints, 96 earned stars, zero page errors; no injected game state. Result: independent-seat-harmony-browser-results.json.

限制：Chrome tested by independent reviewer; other browsers and actual human completion time are outside scope.

## 附加：两款辅助规则审查

{"reportFile":"review-support.json","markdownFile":"review-support.md","scope":["room-drafts","summit-journal"],"summary":{"reviewed":2,"pending":0,"failed":0,"checks":14569,"confirmedHistoricalBugs":2,"verifiedFixedBugs":2,"unresolvedBugs":0},"productionWrites":false}

## 验证数量口径

{"framework":"Standalone node:assert scripts, not node:test case counts","engineAssertions":1463415,"independentPhysicalChromeAssertions":254,"originalReproRechecks":{"games":6,"passed":6,"pending":0,"failed":0,"checks":37}}
