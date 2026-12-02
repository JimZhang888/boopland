# 独立规则审查 A：第 1–10 款

更新：2026-12-02T13:51:54.926Z。状态：complete。已完成 10/10，未解决缺陷 0。

## 通过条目与当前版本

| 游戏 | 独立审查状态 | 本次覆盖 | 当前 revision |
| --- | --- | --- | --- |
| ink-poker | complete-fixed-and-retested | 2,598,960 手独立牌型枚举；9 计分夹具；24 挑战、30 出牌；16 坏档和 23 非法交易复验 | a9f8d459c87c |
| paper-spire | complete-fixed-and-retested | 480 伤害/防御对照；24 节点、3 首领、273 合法操作；24 坏档/原子失败；旧档兼容 | 70fb3db3bd5b |
| backpack-frontier | complete-fixed-and-retested | 120 旋转、20,160 放置、12,800 星格、6 配方、40 战斗；3×16 轮；原 2 条 Chrome 故障复验 | f908857884e6 |
| charm-reels | complete-fixed-and-retested | 7 手算计分；10,800 权重抽取；12 次完整通关、9,344 操作；8 坏档拒绝 | 55c85bcd38ad |
| peg-expedition | complete-fixed-and-retested | 120 伤害与 7 解析物理对照；94 次发射、24 节点、18 战斗；94 途中续算 | a3127ef40918 |
| ricochet-delvers | complete-no-major-findings | 2,000 碰撞、576 合成、112 伤害；132,704 步进、20 波和 4 首领；66 续档/暂停 | 091fad8af207 |
| salvage-shift | complete-fixed-and-retested | 15 地图、420 货物可达；27,103 连续步进、96 拾取、23 交付；五夜通关和 124 次保存检查 | f94dc1f0077d |
| summit-journal | complete-fixed-and-retested-by-support | B 组辅助：20 路段、280 次攀移；11,898 断言；5 原始坏档拒绝、3 种包救援续玩 | 5248291d0642 |
| room-drafts | complete-fixed-and-retested-by-support | B 组辅助：三章完整 110 操作；2,671 断言；三机关独立唯一解；4 原始坏档拒绝 | 5a6aac4bb3ee |
| corridor-anomalies | complete-no-major-findings | 32 异常实际 SVG/Chrome 渲染并逐图目视；24×80 合法判断、保存与重复命令检查 | 2263468df4b1 |

计数是各自命名的断言、组合、操作或模拟步数，不能相加当成 node:test 用例数。最终统一作者回归由主会话运行。

## 已确认问题与复验

### A-CR-01 · charm-reels · P2 · resolved

恢复校验接受零机会但无力结算的存档，导致本局不能继续

位置：games/charm-reels/engine.js:154,162

需要语义不一致但 checksum 正确的封装；随机字节损坏会被 checksum 拦截。正常操作未观察到此状态。
1. `const s=E.newGame('CORRUPT-WALLET'); s.spins=0; s.earned=160; s.ink=0;`
2. `const restored=E.restore(E.serialize(s)); // accepted, E.valid(restored) === true`
3. `E.reduce(restored,{type:'spin'}) === restored; E.reduce(restored,{type:'close'}) === restored;`

修复复验：{"revision":"55c85bcd38ad","retestedAt":"2026-12-01T15:16:08.016Z","bothExactReproductionsRejected":true,"malformedCasesRejected":8,"legalCampaignsStillWon":12,"evidence":"charm-reels-rules-a.json"}
证据：

### A-CR-02 · charm-reels · P3 · resolved

存档符号 ID 未校验字符串类型，嵌套数组可绕过合法 ID 校验

位置：games/charm-reels/engine.js:155,158

需要正确 checksum 的语义坏数据；不是正常玩法可触发的收益漏洞。
1. `const s=E.newGame('CORRUPT-ID'); s.pool[0]=['seed'];`
2. `E.restore(E.serialize(s)) !== null; // nested array accepted as a symbol ID`

修复复验：{"revision":"55c85bcd38ad","retestedAt":"2026-12-01T15:16:08.016Z","bothExactReproductionsRejected":true,"malformedCasesRejected":8,"legalCampaignsStillWon":12,"evidence":"charm-reels-rules-a.json"}
证据：

### A-BF-01 · backpack-frontier · P2 · resolved

继承自 Object 原型的物品名通过存档校验，导致商品详情报错或金币 NaN

位置：games/backpack-frontier/engine.js:validateItems / validate / buy / sell; app.js:shapePreview

这是语义坏存档恢复问题，未发现正常游戏生成这些 ID。该游戏存档无 checksum，单字段非法值应安全回退。
1. `const s=E.newGame('CORRUPT'); s.shop[0].type='toString'; E.restore(JSON.stringify(s),99).recovered === false;`
2. `把 JSON 写入 boopland-backpack-frontier-v1，重载后开始并点第一件商品：Cannot read properties of undefined (reading 'map')。`
3. `另一夹具：s.items.push({uid:s.nextId++,type:'toString',x:null,y:null,rot:0}); 恢复后选中该暂存物品并出售，gold=NaN。`

修复复验：{"revision":"f908857884e6","retestedAt":"2026-12-01T15:24:57.739Z","bothExactReproductionsRejected":true,"realBrowserRecoveryPassed":true,"evidence":["backpack-corruption-a.json","backpack-rules-a.json"]}
证据：backpack-corruption-a.json、backpack-corrupt-offer-a.png、backpack-corrupt-stash-a.png

### A-IP-01 · ink-poker · P2 · resolved

继承键邮戳 ID 通过存档校验，购买或出售后金币 NaN

位置：games/ink-poker/engine.js: validate / buyStamp / sell / editCard

需要 checksum 正确但语义非法的存档，未发现正常玩法产生这种 ID。
1. `Legally reach shop with play(bestHand). Mutate s.shop.offers[0].id='toString'; a correctly checksummed old save was accepted and buyStamp(s,0) set money=NaN.`
2. `Mutate s.stamps[0]='toString'; old deserialize accepted it and sell(s,'toString') set money=NaN.`

修复复验：{"revision":"a9f8d459c87c","retestedAt":"2026-12-01T15:29:25.566Z","originalTwoReproductionsRejected":true,"rejectedSemanticSaves":16,"atomicInvalidTransactions":23,"evidence":"ink-poker-rules-a.json"}
证据：ink-poker-corruption-a.json

### A-PS-01 · paper-spire · P2 · resolved

原型继承卡牌 ID 可恢复，正常出牌抛错且先污染能量

位置：games/paper-spire/engine.js: validate deck/reward/shop cards / play

正确 checksum 的语义坏存档复现；正常流程未观察到继承键卡牌。
1. `const s=E.createGame('CORRUPT-CARD'); E.dispatch(s,{type:'enter',lane:E.legalNodes(s)[0].lane});`
2. `const uid=s.battle.hand[0]; s.deck.find(c=>c.uid===uid).id='toString'; const t=E.restore(E.serialize(s)); // accepted`
3. `E.dispatch(t,{type:'play',uid,target:0}); // throws; t.player.energy is NaN`

修复复验：{"revision":"70fb3db3bd5b","retestedAt":"2026-12-01T15:30:26.181Z","originalReproductionRejected":true,"malformedSaveCasesRejected":24,"invalidActionsAtomic":24,"legacyCompatible":true,"evidence":"paper-spire-rules-a.json"}
证据：paper-spire-corruption-a.json

### A-SS-01 · salvage-shift · P2 · resolved

恢复时无白名单复制货物字段，坏档可覆盖种子生成的类型、重量和价值

位置：games/salvage-shift/engine.js:261,268

仅在构造语义坏存档时复现，正常保存数据不会包含 type/weight/value 三个额外字段。合法五夜流程正常通过。
1. `const raw=JSON.parse(E.serialize(E.create(9127))); raw.items[0].status='loaded';`
2. `分别设置 raw.items[0].type=-1、weight=-100、value=1e9；E.restore(JSON.stringify(raw)) 均接受。`
3. `对 type 夹具 start + hitCargo(120) 抛 fragile 错误；对 weight 夹具 E.weight=-100；对 value 夹具 start + interact 后 delivered=1e9。`

修复复验：{"revision":"f94dc1f0077d","verifiedAt":"2026-12-02T13:51:54.926Z","originalThreeBadFieldsNeutralized":true,"nestedExtraFieldsIgnored":7,"legacySaveAnd120ContinuationStepsIdentical":true,"normalFiveNightsPassed":true,"evidence":["salvage-corruption-a.json","salvage-rules-a.json"]}
证据：salvage-corruption-a.json、salvage-rules-a.json

### room-save-inherited-or-array-room-id · room-drafts · P2 · resolved

Correct-checksum saved pending room IDs toString, constructor or __proto__ restored; choosing that offer through the normal command made steps and keys NaN. An array room ID also passed restoration.

位置：games/room-drafts/engine.js

Constructed malformed local save; not observed during legitimate UI play

修复复验：{"slug":"room-drafts","status":"passed","engineSha256":"517da0b8e5de7983de045bfc5970b8911f8150e4d3e963e16448f2065fe2f3c5","deliveryStatus":"complete","checks":5,"cases":[{"name":"pending.cards[0].type \"toString\"","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\room-drafts-0.json","rejected":true},{"name":"pending.cards[0].type \"constructor\"","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\room-drafts-1.json","rejected":true},{"name":"pending.cards[0].type \"__proto__\"","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\room-drafts-2.json","rejected":true},{"name":"pending.cards[0].type [\"pantry\"]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\room-drafts-3.json","rejected":true}],"verifiedAt":"2026-12-01T15:28:20.280Z"}
证据：review-support.json、support-save-repros/room-drafts-0.json、support-save-repros/room-drafts-1.json、support-save-repros/room-drafts-2.json、support-save-repros/room-drafts-3.json

### summit-save-array-checkpoint-pack · summit-journal · P3 · resolved

Array and nested-array checkpoint pack IDs passed load and remained non-string after a normal rescue. No NaN or normal-UI generation of this state was observed.

位置：games/summit-journal/engine.js

Constructed malformed local save; not observed during legitimate UI play

修复复验：{"slug":"summit-journal","status":"passed","engineSha256":"6c87af357380f6f2808ea5822fd43b1a7e194485aff7b2a2cf38f707225d104a","deliveryStatus":"complete","checks":12,"cases":[{"name":"checkpoint.pack \"toString\"","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\summit-journal-4.json","rejected":true},{"name":"checkpoint.pack \"constructor\"","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\summit-journal-5.json","rejected":true},{"name":"checkpoint.pack \"__proto__\"","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\summit-journal-6.json","rejected":true},{"name":"checkpoint.pack [\"balanced\"]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\summit-journal-7.json","rejected":true},{"name":"checkpoint.pack [[\"balanced\"]]","file":"D:\\boopland\\boopland\\.artifacts\\trending-20-2026-12\\support-save-repros\\summit-journal-8.json","rejected":true}],"verifiedAt":"2026-12-01T15:28:20.296Z"}
证据：review-support.json、support-save-repros/summit-journal-7.json、support-save-repros/summit-journal-8.json

### A-PE-01 · peg-expedition · P3 · resolved

购买类型使用原型链 in 判断，非法命令能污染金币，已购买字段允许嵌套数组

位置：games/peg-expedition/engine.js: buy / valid shop.bought

低严重度防御入口问题。UI 仅传固定合法购买类型，没有发现普通玩家通过未修改界面触发 NaN 的路径；完整 24 节点流程正常。
1. `在 valid 的 shop 夹具中 E.buy(s,'toString') 返回 true；Number.isFinite(s.gold) 为 false。`
2. `把 shop.bought 改成 [['heal']] 后，E.restore(E.serialize(s)) 接受并保留数组元素。`

修复复验：{"revision":"a3127ef40918","verifiedAt":"2026-12-02T13:51:54.926Z","originalBothReproductionsFixed":true,"rejectedSemanticBoughtSaves":9,"invalidBuyCommandsAtomic":9,"validLegacyShopAndHealRestorePassed":true,"unchangedCoreFunctions":["newRun","routeOptions","chooseRoute","orbFor","orbPower","launch","hitPeg","shotDamage","advance","intent","takeReward","rest","leaveShop","eventChoice"],"changedCoreFunctions":[],"freshFullCampaign":true,"evidence":["peg-shop-hardening-retest-a.json","peg-rules-a.json"]}
证据：peg-shop-hardening-a.json

## 范围与限制

游戏生产代码全程只读。独立脚本、原始反例和来源快照位于本批 artifacts。针对正式 complete 交付冻结快照；currentSources 保存当前每个源文件 SHA-256，rulesSourceMatches 明确规则引擎是否仍匹配复核版本。

正常流程全部通过真实公开规则操作。复用作者规划策略的项目已明确注明，并对实际状态变更、资源与阶段边界独立监控；边界夹具的人工状态不用于证明通关。有限流程和边界检查无法穷尽所有可能问题；未测量真人游玩时长。
