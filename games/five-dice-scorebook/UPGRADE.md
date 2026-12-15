# 五骰记分簿 · 升级与验收

2026-12-16，基线 `700f28e`，会话 13，本地未提交。策略骰子，适合喜欢短局、算概率和复盘的玩家。目标体验为八轮自由局或 2–4 轮残局。鼠标、触控和键盘均可操作。沿用原名、路径、封面 `cover-art-v2.webp` 与大厅色值 `#fdf1de`。历史大厅分 84，此处不重新评分。大厅文案见 [upgrade-entry.json](./upgrade-entry.json)，由集成人合并。未改公共文件、封面、音乐或统计行为。

## 变化与操作

原版只提供自由局、八栏预览、留骰、二次重掷、主动填零和本机最高。保留全部计分规则，新增下列选项。

- **直接掷骰**。点骰子留住，再点放开。重掷按钮写明将动几枚，全留时可一键放开。点栏位先预览点数与总分，主动放弃正分要再次确认。已填栏可直接看该轮。按 1–5 留放、R 投掷、C 比较、P 暂停。自由局以 150 分为参照，八栏填完即结算。
- **比一比**。列出现在记入各栏的分数、预计整局总分、所选留法再掷一次各栏得正分的概率。可套用留法，仍由玩家决定重掷或记分。整局估算在 252 种无序手牌、210 种可重掷留骰集合和 255 种非空余栏集合上递推，按排列数加权。假定未来公平独立、后续按最高期望策略行动。种子模式也不窥看后续点数。
- **玩法模式 → 赤狐或夜枭**。赤狐只最大化本轮期望，夜枭考虑余栏。两边共用同一轮、同一掷、同一位置的点数，留骰不会挪动其他列。对手每步只能依据自己当前骰面、空栏、可用次数决策，玩家落笔后对方才亮分。点对手或复盘可查双方逐轮明细。
- **残局**。共 12 道，所有启用栏都须得正分，达到目标即通过，达到上限得星。可跨轮分配总重掷预算，最后六题指定收尾栏。看骰序可查每轮每列、按当前留法预演下一掷、请求一步提示。第 1 题首掷 34653，先填小顺 30，再掷出 63464，只留第 5 枚，重掷得 43464，四点 12，合计 42。若首轮先选四点，次轮小顺填零，未达标，可原题重试。
- **种子挑战**。输入 `INK-26` 或选择本地日期。相同代码按轮、掷、列复现，跳过重掷也不改变后续轮。自由局和两位对手的随机局用浏览器 `crypto.getRandomValues` 拒绝采样 252–255，缺失接口才回退 `Math.random`。可复验模式用 FNV-1a 混合种子、Mulberry32 生成骰序。
- **复盘**。可切换轮次，逐掷看点数、当次沿用的骰子、落笔和累计分。展开重掷比较，可对照每掷实际选择和建议。普通八轮结算后展开换栏复算，固定八手最终骰面，事后重新分配栏位，显示每栏差异。原成绩不变。
- **续局**。自由局最高沿用 `boopland-five-dice-scorebook-best`，旧版没有进行中存档。新增 `boopland-five-dice-scorebook-v2`，按动作重放校验，保存当前局、最近六局、残局星标和最近 24 个种子的个人最好成绩。换局会要求确认覆盖进行中的进度。存储拒绝时仅本页有效，暂停页有提示。

## 实测与复验

Windows 11 专业版 10.0.26300，Node v24.15.0，本机 Chrome 158.0.8127.108 无头模式，指定 playwright-core，静音、单浏览器、单页、随机回环端口。耗时为脚本墙钟时间，含等待与截图。QA 位于 [本地证据目录](../../../.qa/upgrade45/five-dice-scorebook/)，工作区外的证据需在原机查看。下面命令串行执行。

```powershell
Set-Location D:/boopland/boopland/games/five-dice-scorebook
node --test scorebook.test.cjs
Set-Location D:/boopland/.qa/upgrade45/five-dice-scorebook
node solve.cjs
node study.cjs
node ui.cjs mouse
node ui.cjs touch
node ui.cjs puzzles
node advisor.cjs
node duels.cjs
node recovery.cjs
node layout.cjs
node states.cjs
```

### 正常界面操作

- [鼠标](../../../.qa/upgrade45/five-dice-scorebook/mouse.log) 44.057 秒。新档打开帮助、掷骰、全留再放开、暂停、刷新、比较、取消主动零分、三掷、八轮 78 分、复盘、重开。两种电脑各完成一局，87 比 123、63 比 129，复查刷新和再次开局。主动填零确认后锁定一栏。另有同种子两条不同选择路线。
- [触控模拟](../../../.qa/upgrade45/five-dice-scorebook/touch.log) 10.992 秒。新档点触完成自由局 42 分，从 390×844 切至 568×320 再到 320×568，含刷新、暂停、重开、首题失败重试至 42 分。见 [转屏](../../../.qa/upgrade45/five-dice-scorebook/rotate.png)、[零分确认](../../../.qa/upgrade45/five-dice-scorebook/touch-zero.png)、[过关](../../../.qa/upgrade45/five-dice-scorebook/touch-clear.png)。
- [全题操作](../../../.qa/upgrade45/five-dice-scorebook/puzzles.log) 52.91 秒。正常点击，解法由独立搜索预先算出，无改档。先失败重试，再依次达成 42、34、47、70、68、47、84、83、98、80、133、145 分，刷新检查 12 个满星。见 [第 12 题预演](../../../.qa/upgrade45/five-dice-scorebook/forecast-11-long.png)、[结算](../../../.qa/upgrade45/five-dice-scorebook/all-clear.png)。
- [英文建议路线](../../../.qa/upgrade45/five-dice-scorebook/advisor.log) 12.969 秒。输入 `INK-26`，首掷 34653。保留前四枚冲大顺的预计总分 152.5，直接小顺 147.9，全重掷 148.9。逐次点击建议及确认，最终 161 分，重试首手仍为 34653。相同代码下，鼠标脚本优先低分不重掷得 17 分，优先保留高点、取当下高分得 75 分。三种路径仅作选择影响示例。

### 引擎、注入与边界

- [14 项引擎测试](../../../.qa/upgrade45/five-dice-scorebook/engine.log) 全过，包含原有 7 项。独立规则对照 7,776 个有序手牌的 62,208 个得分，枚举一手的 31 种可重掷留法检验概率及一步最优，另比对解析期望、40,320 种复盘分配、64 组同骰序电脑的决策与重放。两策略 512 轮中 315 轮取栏不同。
- [独立残局搜索](../../../.qa/upgrade45/five-dice-scorebook/solutions.log) 复用发骰和已核对的计分，独立枚举各轮所有留法路径，再按栏位排列与总预算搜索上限，输出 [逐步解](../../../.qa/upgrade45/five-dice-scorebook/plans.json)。掩码最低位对应第 1 枚。
- [策略抽样与八语词典](../../../.qa/upgrade45/five-dice-scorebook/study.log)。固定 `RACE-0` 至 `RACE-511`，赤狐均分 140.98，夜枭 152.43，夜枭胜 339、平 19，333 局至少 150。整局理论最优期望约 152.13。100 个词条 × 8 语言的键与占位符一致。
- [恢复与加载](../../../.qa/upgrade45/five-dice-scorebook/recovery.log)。实开 file 及 HTTP，日语返回、中文搜索进入、入口与主脚本延迟时分别取消、正常进入后续局、返回保留搜索、后退前进。服务器延迟主脚本时观测 [70%](../../../.qa/upgrade45/five-dice-scorebook/loading.png)，注入一次 [HTTP 503](../../../.qa/upgrade45/five-dice-scorebook/load-failure.png) 后点击重试成功。注入旧最高 172、破损 JSON、越界骰面、无效历史、非法最高分、拒绝存储。模拟隐藏事件，验证暂停和恢复，双击防连掷，存储被拒仍可完成全局并重开。测试中发现隐藏时重复保存会覆盖外部刚写入的数据，现改为操作后即保存，切出只暂停。
- [正常游玩矩阵](../../../.qa/upgrade45/five-dice-scorebook/layout.log) 从已掷且已留骰局面经公共 API 切换语言，72 组检查页面边界、中心点命中、状态和返回语言。[状态矩阵](../../../.qa/upgrade45/five-dice-scorebook/states.log) 注入六种可重放局面，432 组检查对战、残局、种子、全留等状态和适用的比较、暂停、模式、帮助、落笔或复盘弹层，脚本用 DOM 点击。两组失败数均为 0。视口为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。语言为 zh-CN、en、ja、ko、fr、de、es、pt-BR。

- [对战对照](../../../.qa/upgrade45/five-dice-scorebook/duels.log)。正常界面从新档进入夜枭对战，逐步采纳建议，双方 145 分平局。只读核对八轮骰面、每掷留法、每轮落栏与分数完全相同。另给赤狐对战注入 `INK-26` 的共用骰序，然后从投掷到结算走正常按钮，玩家 161、赤狐 154。见 [平局](../../../.qa/upgrade45/five-dice-scorebook/owl-optimal.png) 和 [固定骰序胜出](../../../.qa/upgrade45/five-dice-scorebook/fox-optimal.png)。

## 九维观察和局限

| 维度 | 可核查的变化 | 仍有边界 |
| --- | --- | --- |
| D1 玩法 | [同手小顺与冲大顺](../../../.qa/upgrade45/five-dice-scorebook/advisor.png) 有可比较的即时与后续价值 | 掷骰依然有运气成分，建议未针对胜率或达标概率优化 |
| D2 操作 | [已留骰](../../../.qa/upgrade45/five-dice-scorebook/play.png) 同时有勾与边框，重掷标枚数，预览后确认，主动放弃正分另确认 | 连续 220 毫秒内的第二次投掷会忽略，落笔无撤销 |
| D3 引导 | [模式页](../../../.qa/upgrade45/five-dice-scorebook/mouse-modes.png) 介绍个性，残局可按需看一手提示，零分能对照别栏 | 320 宽和最短横屏收起行内规则，点选后可看；概率说明在比较页下方 |
| D4 公平 | [同序样本](../../../.qa/upgrade45/five-dice-scorebook/study.log) 和 [逐掷核对](../../../.qa/upgrade45/five-dice-scorebook/duels.log)，残局上限均可达 | 抽样无法证明长期平衡，夜枭与建议同策略，始终跟随可平局，客户端存档没有防作弊 |
| D5 流程 | [恢复](../../../.qa/upgrade45/five-dice-scorebook/recovery.log)、[完成](../../../.qa/upgrade45/five-dice-scorebook/seed-win.png)、[失败](../../../.qa/upgrade45/five-dice-scorebook/failed.png) 和重试均已走通 | 同源只保留一个当前局，多标签同时游玩可能互相覆盖；禁用存储时刷新丢进度 |
| D6 深度 | [逐掷对照](../../../.qa/upgrade45/five-dice-scorebook/mouse-holds.png)、[换栏复算 78 → 94](../../../.qa/upgrade45/five-dice-scorebook/mouse-order.png) 和 12 道公开骰序题 | 复算只优化已出现的最终手牌，未推演其他重掷历史；无联网排名或真人联机 |
| D7 美术 | [开局](../../../.qa/upgrade45/five-dice-scorebook/start.png)、[实玩](../../../.qa/upgrade45/five-dice-scorebook/zh-CN-390.png)、[双角色](../../../.qa/upgrade45/five-dice-scorebook/touch-modes.png)、[结算](../../../.qa/upgrade45/five-dice-scorebook/mouse-result.png)。沿用木盘、亚麻、象牙骰与圈装纸本，新增持铅笔的狐狸和猫头鹰、落笔动作与印章 | 小屏角色尺寸收敛，动作为局部反馈；未换封面，未做全厅封面对比 |
| D9 稳定 | [鼠标脚本](../../../.qa/upgrade45/five-dice-scorebook/mouse.log) 和 [连续闯关](../../../.qa/upgrade45/five-dice-scorebook/puzzles.log) 均单页运行，脚本捕获页面错误。Node 冷算完整期望表一次约 174 毫秒，后续复用 | 并行工作环境会影响时间；首次计算同步执行，未测低端机帧耗、长时内存和断电写入 |
| D10 适配 | [小竖屏](../../../.qa/upgrade45/five-dice-scorebook/pt-BR-320.png)、[短横屏](../../../.qa/upgrade45/five-dice-scorebook/pt-BR-568.png)、[平板](../../../.qa/upgrade45/five-dice-scorebook/zh-CN-768.png)、[桌面](../../../.qa/upgrade45/five-dice-scorebook/zh-CN-1920.png)。中英文实玩并核对主要文案，其余六语检查词条、布局和动态覆盖 | 无母语审校或真人盲测。弹层可内滚，极小屏个别次按钮不足 44 像素。未测实体手机、软键盘、放大文字、屏幕阅读器、多标签语言同步、Safari 和 Firefox |

仅为自动化操作、引擎验证与截图审阅。未测线上统计入库、部署环境、15 秒超时分支或系统真实后台冻结，未做音乐及听音测试。公共清单合并和统一复评分由主会话完成。

