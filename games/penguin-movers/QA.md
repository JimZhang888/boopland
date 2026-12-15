# 企鹅搬家公司 · 1.0.0 验收

2026-12-16，第四辑第 01 个独立开发会话自测。基线 `13e98809bfa7ad4eb19cfd03239237920e6338e2`，本目录新增文件未提交。[入口](index.html) · [大厅条目](catalog-entry.json) · [运行文件 SHA-256](../../../.qa/penguin-movers/build.txt) · [本地证据目录](../../../.qa/penguin-movers/)

面向喜欢短关空间解谜的玩家，每单设计为几十秒到数分钟。直接进入首单，支持单指、鼠标和键盘。无音乐。按 [v2.2](../../docs/game-rating-rules.md) 留九维证据，不计 D8，不给出榜单分。大厅登记、评分、海报由集成人负责。下文证据链接指向工作区内仓库旁的 `.qa`，不随静态站点部署。

## 玩法与复现

- 触摸家具中部或空地，相对拖动整个队伍。按住两端任一企鹅绕中心画弧旋转。每 45° 附近 5° 有吸附。放下前稍停可刹车。键盘方向键平移，Q/E 每次转 5°，Z 撤销，H 提示，R 重试，Esc 暂停或关闭普通弹层。
- 家具中心离绿毯中心小于 20 个棋盘单位、长轴角差不超过 12° 且能安全贴合就送达。两头可交换。转梯中心松手会顺时针旋转 90° 并开启条纹闸门。蓝色电梯需要对齐朝向，送到出口后再找下一站。冰面按家具中心判断，长板最占空间，钢琴惯性最大。
- 0 次磕碰得三星，1–2 次两星，3–4 次一星，5 次停工，可撤销或重试。持续顶墙计一次，离开并无阻移动满 22 单位后新碰撞可再次计数。提示不减星，显示本层参考路线和转向，偏离后可撤销或自行接回。选关里能重玩已解锁订单。
- 第 1 单从沙发中心竖直向上拖至绿毯，按住约 0.12 秒再松手。第 2 单直接上拖会顶门，拖绿帽企鹅向右下绕中心转 90°，再从家具中部上移穿门，最后横移到右上绿毯。[第 2 单转弧](../../../.qa/penguin-movers/touch-rot2.png) · [顶门](../../../.qa/penguin-movers/branch-blocked.png)
- 第 24 单从竖直转到水平，右移到转梯放下。自动转回竖直后沿通道上移，到冰上的蓝色平台停稳，转成右下斜 45° 上楼。沿斜向右下穿过墙角，移到下方，转平、左移到绿毯，再转成竖直。[起点](../../../.qa/penguin-movers/touch-start24.png) · [上层](../../../.qa/penguin-movers/touch-lift24.png) · [结算](../../../.qa/penguin-movers/touch-won24.png)
- 本地键 `boopland:penguin-movers:1` 保存关号、姿态、转梯与电梯状态、碰撞次数、最近 80 次操作及各单最佳星数。完成后刷新进入下一单，末单完成后刷新可重玩末单。恢复时检查关号、连续星级、姿态数值、边界及实体重叠。坏档可能回到本单起点或第 1 单。存储禁用时当前页面可玩。未做防篡改或云同步，多标签同时游玩时最近写入的局面优先。

## 测试环境与复跑

Windows 11 Pro 10.0.26300，Node 24.15.0，Playwright Core 1.66.0，本机 Chrome 158.0.8127.108 无头模式，脚本通过 [base.cjs](../../../.qa/penguin-movers/base.cjs) 在 127.0.0.1 随机端口起静态服务，用完关闭。脚本读取相邻的 `../p4art/node_modules`，运行游戏本身无需安装。脚本输出可用 `*> 对应文件.log` 留存。

```powershell
Set-Location D:/boopland/.qa/penguin-movers
node proof.cjs
node paths.cjs
node all.cjs mouse
node all.cjs touch
node branches.cjs
node matrix.cjs
node languages.cjs
node late.cjs
node navigation.cjs
node lifecycle.cjs
node lobby.cjs
node stress.cjs
```

### 正常界面输入

[all.cjs](../../../.qa/penguin-movers/all.cjs) 在全新上下文从第 1 单开始。测试者知道关卡路线，脚本读取磁盘上的 [rooms.js](rooms.js) 计算手势，不改页面状态，不写存档，不调用过关函数。按 Canvas 实际位置映射坐标，直线分段拖动、原地沿圆弧分十段转动，松手前停约 119 ms，转梯与电梯后等 520 ms。每单读取界面碰撞次数、结算并点下一单。两轮各 124 次拖动，均为 24/24、0 碰撞、72/72 星，无页面异常。两次通过代表预先设计的可行路线，未做真人盲测，不能推算普通玩家的耗时或难度。

| 模式 | 运行方式 | 记录 |
| --- | --- | --- |
| Playwright 鼠标 | 1280 × 720，HTTP，中文 | [逐关输出](../../../.qa/penguin-movers/mouse.log) · [JSON](../../../.qa/penguin-movers/mouse.json) · [第 20 单](../../../.qa/penguin-movers/mouse-rot20.png) |
| CDP 模拟触摸、按钮 tap | 390 × 844，DPR 2，file，中文 | [逐关输出](../../../.qa/penguin-movers/touch.log) · [JSON](../../../.qa/penguin-movers/touch.json) · [72 星选关](../../../.qa/penguin-movers/touch-levels.png) |

| 单号 | 主要变化 | 两轮分别使用的每单手势数 |
| --- | --- | --- |
| 01–04 | 对位、先转后走、横门、钢琴 | 1、3、5、5 |
| 05–08 | 长板、错位门、斜角通道 | 4、5、4、5 |
| 09–12 | 转梯与闸门、转向后再对位 | 2、5、4、6 |
| 13–16 | 冰面滑行、停稳和窄角 | 4、6、5、5 |
| 17–20 | 对齐电梯、上层路线 | 4、5、7、7 |
| 21–24 | 转梯、冰面、电梯组合 | 7、8、8、9 |

[branches.cjs](../../../.qa/penguin-movers/branches.cjs) 的正常输入段验证提示、刷新、暂停、横竖屏、撤销、失败后撤销与重开，第一单分别碰 3、1、0 次取得 1、2、3 星，第二单单次高速上拖停在 y≈280.08。键盘 E 转动 5°。后段通过另一标签页调用公共语言接口验证存储同步，单独注入坏 JSON、越级星级、穿墙姿态、访问存储抛错，检查回退及无存储下键盘仍可完成第一单。[日志](../../../.qa/penguin-movers/branches.log) · [暂停](../../../.qa/penguin-movers/branch-pause.png) · [踉跄](../../../.qa/penguin-movers/branch-bump.png) · [失败](../../../.qa/penguin-movers/branch-fail.png)

### 逻辑模拟与压力测试

- [physics.js](physics.js) 用旋转矩形表示家具、两个半径 19 的圆表示企鹅。四条分离轴与圆到矩形最近点判断接触，外边界独立处理。平移距离加上外端弧长作为最大位移界，每小段不超过 1.4 个棋盘单位。区间中点扩张半段最大位移用于保守判定，疑似接触递归二分，未能排除时停下。斜移受阻尝试沿单轴滑动。对位和转梯也扫掠检查，电梯只在入口核准、出口无碰撞后换层。
- [proof.cjs](../../../.qa/penguin-movers/proof.cjs) 通过另一套四角包含、线段相交、圆到最近点距离计算复核 48,000 个随机静态姿态，未发现不一致。对 6,278 条被允许的随机运动做 759,638 次采样，未见穿透。另有 4,735 条运动被拦截，未逐条证明拦截必要性。额外检测 0.01 宽薄墙及两端安全但中途撞墙的 180° 转弧。24 条参考路径逐段调用引擎可达。[结果](../../../.qa/penguin-movers/proof.log) · [路线余量采样](../../../.qa/penguin-movers/paths.log)。这些是抽样和复演，未穷举连续空间。
- [stress.cjs](../../../.qa/penguin-movers/stress.cjs) 注入已到第 24 单的存档，再用真实浏览器鼠标反复转长板、触发转梯、上冰面、重试 22 轮。1280 × 720 无头 Chrome 从打开到完成约 22.26 秒，3,139 个页面 requestAnimationFrame 间隔，P50 6.9 ms、P95 7.0 ms、P99 7.1 ms、最大 131.9 ms，有 1 次超过 50 ms，来源未定位。该指标包含等待期，不能直接当作游戏帧率或实体手机性能。第 14 单在冰上竖持沙发向右拖 48 单位，快放后多滑约 7.31 单位撞墙，停 155 ms 后松手不撞。第 5 单高速上拖撞墙，贴墙转 90° 只转约 0.72° 即被拦截。[原始结果](../../../.qa/penguin-movers/stress.log) · [贴墙旋转](../../../.qa/penguin-movers/stress-turn.png)

### 一屏、语言和加载

- [matrix.cjs](../../../.qa/penguin-movers/matrix.cjs) 检查 320 × 568、360 × 640、390 × 844、568 × 320、844 × 390、768 × 1024、1024 × 768、1280 × 720、1920 × 1080，各跑 zh-CN、en、ja、ko、fr、de、es、pt-BR。72 组检查游戏、提示、选关、帮助、暂停及返回地址，使用 DOM 测量和程序点击，启用减少动态效果。没有检测到页面溢出、控件越界或棋盘与说明重叠。帮助正文在短屏内滚动。[完整矩阵](../../../.qa/penguin-movers/matrix.json) · [德语帮助](../../../.qa/penguin-movers/help-de568.png)
- [languages.cjs](../../../.qa/penguin-movers/languages.cjs) 八语模拟触摸取消、首单成功、下一单、五次碰撞失败、重试、提示，记录小竖屏与短横屏共 32 个状态，无越界。[结果](../../../.qa/penguin-movers/languages.json) · [德语结算](../../../.qa/penguin-movers/locale-dewin.png)。[late.cjs](../../../.qa/penguin-movers/late.cjs) 单独注入末单存档复查 16 个长文案布局和八语清单标题，并实点 file 日语返回，均通过。[结果](../../../.qa/penguin-movers/late.log) · [短横屏](../../../.qa/penguin-movers/late-fr568.png)。人工阅读核对以中文、英文为主，其他语言检查覆盖和排版，未做母语审核。
- [lobby.cjs](../../../.qa/penguin-movers/lobby.cjs) 读取集成人已登记的真实大厅，搜索第四辑及单款。通过 Playwright 拦截分别延迟入口和图集约 1450 ms，主动阻断图集验证失败重试。加载中两种返回、开局后返回均保留搜索，至首次完成往返清单只请求 1 次。浏览器后退、前进以及直开法语慢加载返回、失败重试通过。[日志](../../../.qa/penguin-movers/lobby.log) · [素材加载 85%](../../../.qa/penguin-movers/lobby-assets.png) · [故障](../../../.qa/penguin-movers/lobby-fail.png) · [重试](../../../.qa/penguin-movers/lobby-retried.png)。未等待 15 秒超时提示，未验证线上统计，回环和 file 沿用公共统计的本地跳过规则。
- [真实导航记录](../../../.qa/penguin-movers/navigation.log) 显示 pagehide 后的 visibilitychange 进入 hidden、弹出暂停，浏览器返回后恢复到 y=385。无头 Chrome 新标签、最小化与 CDP 请求冻结期间仍报告 visible，未发出对应事件。另用 [lifecycle.cjs](../../../.qa/penguin-movers/lifecycle.cjs) 显式派发 freeze/resume，检查暂停与继续后能移动。[事件日志](../../../.qa/penguin-movers/lifecycle.log)。实体手机切后台、刘海安全区、Safari、Firefox、长时间低端机运行未实测。

## 画面与九维观察

内置 imagegen 生成同一张透明图集，含红帽与绿帽企鹅搬运、踉跄各一组，以及沙发、钢琴、鱼缸和长板。[完整提示词](../../../.qa/penguin-movers/art-prompt.txt) · [原稿](../../../.qa/penguin-movers/sprites.png) · [游戏图集](team.webp)。棋盘、目标毯、关卡设施、位姿和反馈由 Canvas 渲染。使用 [封面导出脚本](../../../.qa/penguin-movers/cover.cjs) 复用实机角色、沙发和目标毯，导出 [640 × 480 透明封面](cover-play.webp)。透明下缘沿用卡片纸色 #fcf2df。[三种裁切与参考图对照](../../../.qa/penguin-movers/compare.png) · [大厅桌面](../../../.qa/penguin-movers/lobby-1440.png) · [手机](../../../.qa/penguin-movers/lobby-390.png) · [小手机](../../../.qa/penguin-movers/lobby-320.png)

| 维度 | 观察与局限 |
| --- | --- |
| D1 核心玩法 | [第二单](../../../.qa/penguin-movers/branch-blocked.png) 能区分硬挤与先转向两种选择。后段要计划上梯前后的朝向，前几单空间较宽。 |
| D2 手感反馈 | [圆弧](../../../.qa/penguin-movers/touch-rot2.png)、角度吸附、朝向框和 [撞击动作](../../../.qa/penguin-movers/branch-bump.png) 对应真实输入。短横屏手指可能挡住端点，留有空地平移。 |
| D3 引导 | [首关](../../../.qa/penguin-movers/touch-start1.png) 只给目标和移动说明，[第二单](../../../.qa/penguin-movers/touch-start2.png) 双弧引导旋转。提示显示预设路线，偏航不实时重算。 |
| D4 公平性 | [两套判定交叉检查](../../../.qa/penguin-movers/proof.log) 和两轮 UI 全三星验证可达性。末单上下边缘余量较小，保守扫掠可能提前少量停下。 |
| D5 流程 | [通关选单](../../../.qa/penguin-movers/touch-levels.png)、[失败与重开](../../../.qa/penguin-movers/branches.log)、刷新和坏档回退齐备。多标签不合并当前摆位。 |
| D6 持续体验 | [冰面](../../../.qa/penguin-movers/touch-start14.png)、[电梯](../../../.qa/penguin-movers/touch-start17.png)、[组合关](../../../.qa/penguin-movers/touch-start24.png) 逐步引入停车和转弯次序。固定关卡，满星后主要价值在探索其他走法。 |
| D7 美术 | [实机](../../../.qa/penguin-movers/mouse-start1.png) 与 [大厅](../../../.qa/penguin-movers/lobby-390.png) 采用同一角色和家具。竖放时企鹅保持站姿，碰撞按圆形轮廓近似，帽檐与脚尖属于插画细节。 |
| D9 性能稳定 | [循环实测](../../../.qa/penguin-movers/stress.log) 未见崩溃，发现单次 131.9 ms 长间隔，未覆盖长时间低端机。 |
| D10 易用性 | [72 组布局](../../../.qa/penguin-movers/matrix.log)、[动态文字](../../../.qa/penguin-movers/languages.json) 与鼠标、模拟触摸全流程通过。小横屏帮助内部滚动，未做读屏器或真实触屏验收。 |

