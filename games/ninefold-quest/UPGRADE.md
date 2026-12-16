# 九宫格探险 · 迷雾篇升级与验收

2026-12-16，会话 08，基线 `1c78f0c` 加当前工作区。只改 `games/ninefold-quest`，未提交、部署或修改公共文件。大厅原记录 87 分，保留游戏名、别名、路径、策略分类、`cover-art-v2.webp` 和 `#fdeed6`。中文及七种译文建议见 [upgrade-entry.json](upgrade-entry.json)。本记录供集成人按 [v2.2](../../docs/game-rating-rules.md) 独立复核，无自评分。

## 玩起来变了什么

目标是给喜欢短局推理、资源规划的玩家一段可中断的五层旅程。设计预期约 5 至 12 分钟，未做人工计时。入口直接落在可玩的棋盘，默认观星师。底栏「职业与新局」可以换职业、改十进制地图种子、随机地图或选经典。更换前告知存档覆盖，可取消。

- **读雾。** 经典可免费翻完七格。远征先点格看候选，实线圈当前位置，虚线标出同符号的另一格。两格各藏一个图案，翻开其中一个即可排除另一个。盲翻魔物、荆棘会额外损失 2 生命。每次拨雾用 1 灯火，无灯改用 4 生命。未完成事件仍可回访。
- **带什么过关。** 观星师每层可免费识别一对。采药师装两瓶、喝药回灯。守灯人多一甲，击败魔物回灯。营地每层一次，休息与添灯二选一。灯火上限 8，跨层保留。攻击、护甲、药水与金币继续继承。
- **构筑。** 第一、三层各挑一件遗物。长明芯让休息兼顾添灯，配三棱镜可维持减伤门槛。潮汐贝按持有药水加攻击，喝药时可能掉攻击。琥珀奖励寻宝，可配按余额加甲的金鳞。回音铃给额外蓄力机会。属性和战前生命损失随资源实时重算。
- **分路。** 保留五处地点及天气。四次岔路，共 16 条路线。双泉谷多一处泉、无荆棘，入层加 5 灯火，完成 4 格解封。摘星塔多一只魔物、无商人，入层加 4 灯火，需 5 格且守卫更强。每多完成一格，守卫生命下降 4。多探索会挤占下一层的灯火。
- **收束。** 第五层胜利可「归家」，保留至少 5 灯火和 2 瓶药水可选「引路」，打通至少 3 座星塔可选「绘星」。行囊记录到达过的结局、路线与遗物。复盘可用滑杆或按钮逐步回看棋盘、选择、属性和资源，结算后能同职业同种重试。共用原最佳成绩，沿用原计分。
- **美术与操作。** 沿用纸质棋砖、原插图与封面。新增猫头鹰的职业帽饰、眨眼侧头挥翅、失利姿态及手绘遗物、分路、结局印记。数字浮动反馈损益，潜在致命选择会再次确认。支持减少动画。短标签保留完整读屏名称。1–9 选格，H 喝药，P 暂停，Esc 退回。无计时、无新增音频。

## 复现

1. 直接打开 [入口](index.html) 或通过大厅搜「迷雾篇」。点「职业与新局」，选观星师、种子 8。1 和 4 同标，分别隐藏魔物与商人。先点 1 → 观星 → 拨雾，剩 30 生命、4 灯火。同种新局点 1 直接拨雾，剩 28 生命、4 灯火。7 是已辨明宝箱。点守卫可查还差几格。
2. 主动寻找宝箱、泉、奇遇、商人或荆棘，向商人换攻击，泉水装瓶，战前补血，把蓄力留给守卫。升级偏护甲，取潮汐贝和金鳞。路线「塔、塔、谷、塔」可绘星，采药师四次入谷可引路。想复现失败可用种子 8，依次盲开 1、8 并普通迎战，3 接受，6 冒险，放弃补给，普通挑战守卫并确认。
3. 在事件中按 P 再按数字，关闭暂停后刷新，检查事件和资源。结算点「行囊·复盘」，滑到第一步再逐步前进，关闭后点「同种重试」。旧版本 1 存档继续使用原引擎规则和随机状态，原档未记初始种子或选择，无法逆向复盘。新开经典也支持复盘。新版本 2 按种子、职业和操作重建并比对存档。存储拒绝时提示，本页可玩。

## 证据与重跑

Windows 11 Pro，Node 24.15.0，系统 Chrome 158.0.8127.108 无头、静音，使用指定 playwright-core、随机回环端口，单浏览器单页顺序执行。下述 [QA 目录](../../../.qa/upgrade88/ninefold-quest/) 在代码仓外，链接面向本机工作区。浏览器与触控均为自动化，未招募真人。每个浏览器脚本使用 [base.cjs](../../../.qa/upgrade88/ninefold-quest/base.cjs)，重跑请依次执行。

```powershell
Set-Location D:/boopland/boopland/games/ninefold-quest
node --test engine.test.cjs
Set-Location D:/boopland/.qa/upgrade88/ninefold-quest
node coverage.cjs
node matrix.cjs
node play.cjs
node edge.cjs
```

### 正常 UI

[脚本](../../../.qa/upgrade88/ninefold-quest/play.cjs) 通过点击或模拟轻触开新局。决策只读已显示的图案、候选、文字与按钮，用脚本化优先级策略，结算后读取存档作为比对。未注入关卡、修改数值或在页面调用规则引擎通关。[逐局操作和结果](../../../.qa/upgrade88/ninefold-quest/play.json) 与 [日志](../../../.qa/upgrade88/ninefold-quest/play.log) 可复查。下表为游戏内积分。

| 输入 | 起点与分路 | 结果 | 余生命 | 游戏积分 |
| --- | --- | --- | ---: | ---: |
| 鼠标 | 观星师 8，塔塔谷塔 | [绘星](../../../.qa/upgrade88/ninefold-quest/scout-end.png) | 18 | 1291 |
| 模拟触控 | 采药师 8，谷谷谷谷 | [引路](../../../.qa/upgrade88/ninefold-quest/herbalist-end.png) | 26 | 1263 |
| 鼠标 | 守灯人 10，谷塔谷谷 | [归家](../../../.qa/upgrade88/ninefold-quest/keeper-end.png) | 25 | 1303 |
| 模拟触控 | 经典 8 | [五层通关](../../../.qa/upgrade88/ninefold-quest/classic-end.png) | 14 | 1217 |
| 两种输入各一局 | 观星师 8，不补给、普通迎战 | [首层失利](../../../.qa/upgrade88/ninefold-quest/lost.png) | 0 | 79 |

六局均点同种重试并核对初始状态，胜利局检查复盘上一步、回到开头、下一步。另含取消重开、非法种子、暂停、横竖切换、战斗与升级刷新。

### 引擎求解与注入

- [引擎测试](engine.test.cjs) 保留旧 11 项，新增 5 项，[16 项通过](../../../.qa/upgrade88/ninefold-quest/engine.log)。含原版 200 种子完整策略、成对推断、黑暗代价、六遗物、存档及三结局。部分单元测试刻意构造属性或阶段，不能当作正常通关。
- [coverage.cjs](../../../.qa/upgrade88/ninefold-quest/coverage.cjs) 用 [solve.cjs](../../../.qa/upgrade88/ninefold-quest/solve.cjs) 从普通初值求解，允许读取隐藏格。种子 8、三职业各 16 条路径全部完成五层，每个命令校验读档，见 [48 份路径](../../../.qa/upgrade88/ninefold-quest/routes.json)。另对 0–119 种子、三职业、三路线、三种升级方案跑 3240 局，[结果](../../../.qa/upgrade88/ninefold-quest/coverage.log) 反映策略差异，不能推算玩家胜率。
- [matrix.cjs](../../../.qa/upgrade88/ninefold-quest/matrix.cjs) 注入引擎正常动作生成的 16 个存档状态，调用公共语言接口切换中英日韩法德西葡，检查布局与动态内容。视口 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。共 1152 组，[日志](../../../.qa/upgrade88/ninefold-quest/matrix.log) 和 [明细](../../../.qa/upgrade88/ninefold-quest/matrix.json) 记录主界面越界、遮挡、按钮中心命中、标签截断、返回语言和触区。最终无脚本检出的异常，主控件最小宽、高均 44 CSS 像素。弹窗可内部滚动，不在 1152 组中。
- [edge.cjs](../../../.qa/upgrade88/ninefold-quest/edge.cjs) 读取基线原代码生成第二层商人待选档，接续购买后刷新，与旧引擎逐字段核对，最佳 1398 保留。另注入 8 种损坏记录、拒绝访问 localStorage、延迟入口与引擎、样式表单次 503。覆盖键盘、减少动态效果、导航离开后恢复、文件日语直开操作并返回、独立慢加载返回、大厅搜索、两阶段取消、失败重试、进局返回、浏览器后退前进。大厅文档仅加载一次，筛选保留。[日志](../../../.qa/upgrade88/ninefold-quest/edge.log) 中 503 为预期注入。

## 九维观察与边界

| 维度 | 证据和局限 |
| --- | --- |
| D1 核心玩法 | 种子 8 在 [1 号雾格](../../../.qa/upgrade88/ninefold-quest/pair.png) 花一次观星可 [辨明商人](../../../.qa/upgrade88/ninefold-quest/scan.png) 并规避 2 点损失，也能保留观星给后续格。第一张未知牌仍有概率取舍。 |
| D2 操作反馈 | [伤害预告](../../../.qa/upgrade88/ninefold-quest/scout-boss.png) 与 [致命确认](../../../.qa/upgrade88/ninefold-quest/confirm.png) 支持先补给或取消。初测发现快速连续触控被双击过滤，已移除该过滤并复跑六局。确认过的开格和选择无法撤销。 |
| D3 信息表达 | [初局](../../../.qa/upgrade88/ninefold-quest/start.png)、[帮助](../../../.qa/upgrade88/ninefold-quest/help.png) 和按格预览逐步展开规则。短屏收起上一条手记和部分说明，完整规则与天气需打开帮助。开发者了解规则，未做陌生玩家独立理解测试。 |
| D4 平衡 | [求解分布](../../../.qa/upgrade88/ninefold-quest/coverage.log) 中，观星师四塔路线的攻击、琥珀、三棱镜方案 120 局有 29 局止于第五层，守灯人同方案均通过。偏护甲、潮汐贝、金鳞的保守策略在抽样中很稳，谷路容易囤药。未穷举所有种子或做长期真人平衡测试。 |
| D5 完成度 | 三结局和经典均已走通，覆盖 [暂停](../../../.qa/upgrade88/ninefold-quest/paused.png)、[旧档](../../../.qa/upgrade88/ninefold-quest/v1.png)、[失败重试](../../../.qa/upgrade88/ninefold-quest/loader-fail.png)。只保留当前一局，重开后不能调回旧局，旧版本 1 缺少复盘记录。 |
| D6 深度 | [职业](../../../.qa/upgrade88/ninefold-quest/jobs.png)、[遗物](../../../.qa/upgrade88/ninefold-quest/scout-relic.png)、[分路](../../../.qa/upgrade88/ninefold-quest/route.png) 和 [逐步复盘](../../../.qa/upgrade88/ninefold-quest/scout-review.png) 让同一地图可走不同策略。路线复用两种分支，故事结局为短篇收束。 |
| D7 美术 | 从 [开场](../../../.qa/upgrade88/ninefold-quest/start-random.png)、[实机](../../../.qa/upgrade88/ninefold-quest/portrait.png) 到 [结局](../../../.qa/upgrade88/ninefold-quest/scout-end.png) 保留原画和棋砖。新向导和印记为手绘 SVG，比原水彩贴图更偏平涂。实机检查为浏览器截图，所有语言组合未逐张人工审图。 |
| D9 稳定性 | [六局 UI 日志](../../../.qa/upgrade88/ninefold-quest/play.log) 的连续脚本用时 55.513 秒，含界面自动等待、截图、刷新。另 [布局脚本](../../../.qa/upgrade88/ninefold-quest/matrix.log) 进程计时 68.899 秒，[异常脚本](../../../.qa/upgrade88/ninefold-quest/edge.log) 10.598 秒。无非预期 HTTP 错误或页面异常。未做 FPS、内存、长时间后台或多标签竞争测试。 |
| D10 适配与语言 | [横屏](../../../.qa/upgrade88/ninefold-quest/landscape.png)、[德语短横](../../../.qa/upgrade88/ninefold-quest/matrix-relic1-de.png)、[法语窄竖](../../../.qa/upgrade88/ninefold-quest/matrix-route-fr.png)、[日语平板](../../../.qa/upgrade88/ninefold-quest/matrix-ending-ja.png) 均保留棋盘和主操作。初测手记触区、长名称和章节换行问题已修正。中文实走，英文检查核心词义，其余六语以键、参数、显示和布局核验为主，未做母语校对。未测实体手机、软键盘、真实刘海安全区、屏幕阅读器、辅助字号、Safari、Firefox 或生产统计。 |

声音按用户要求排除，无试听。大厅筛选往返使用工作区当前登记，集成人合并新简介后的字体子集、排名及生产环境另行验收。
