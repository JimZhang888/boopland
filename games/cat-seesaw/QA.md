# 别让小猫掉下去 · 开发与验收

2026-12-15，Codex 独立开发会话 04。基于工作区起点 `614136e` 新增未提交目录 `games/cat-seesaw/`。休闲、单指、随时可停。直接打开 [index.html](index.html) 可玩。[登记对象](catalog-entry.json) 留给集成人，未写公共文件、分数、排位或发布。

## 玩法

- 默认进入无尽。吊篮下方的影子是当前落点。按住画面左右拖动，松手放下，也可直接点位置。移出画布再松手可取消。转身会改变猫的重心，点击放下使用当前预览。桌面支持方向键，按住 Shift 微调，画布聚焦时用空格或回车放下。Esc 暂停。
- 9 只猫重 1.5 至 4.6 kg。猫咪在一排木板上挤位，圆点标重心，箭头标邻座挪动方向。瞄准时显示预计倾角，放下后变为实时倾角。危险时有文字预警。越重、离支点越远，力矩越大。木板有回弹，坡度过大猫会滑走。支撑线过板边才算掉落。
- 无尽每放稳一只得 10 分，落在板端附近另得 5 分，连续稳在 3° 内依次加 5、10、15 分，单次连击奖励上限 15。每轮清空换板，连击在新板重算。后段支点偏移、板簧变软、摩擦下降、队列变长。每轮生成时先回放一条可行路线，若失败则尝试重置支点、缩短队列。重试沿用本局种子，从模式菜单重进可换种子。
- 点左上模式名可以任选 12 个挑战。关内星形预示当前放法还可能得到的最高星数，关卡菜单显示历史最好。放完得一星，最后站稳时在 6° 以内得两星，所有站稳时刻都在 10° 内且最后在 2° 内得三星。判定看每步稳定角度，摆动过程不扣星。图鉴记录亲手放稳过的猫，不计开场乘客。
- 本地键 `boopland:cat-seesaw:1` 保存最高分、每关星数、图鉴、无尽轮次和当前板的落点序列。每只站稳后更新。刷新会回放最后一个稳定检查点，放下途中回到本手前。切换玩法会重开。禁用存储仍能在本页玩，弹层给出提醒。无音乐和音效。

## 实测与复跑

Windows 10.0.26300，Chrome 158.0.8127.108，无头浏览器，Node 24.15.0，Playwright Core。开发者已知操作规则。鼠标、键盘、触摸均由脚本驱动真实浏览器事件，触摸为 Chrome 模拟，未宣称真人盲测或实体机测试。无尽和挑战路线由脚本选点，未改页面物理、得分、时钟或关卡状态。注入样本单列。

本机 [测试目录](../../../.qa/cat-seesaw/) 在站点外。PowerShell 切到 `D:/boopland/.qa/cat-seesaw/` 后按以下顺序用 Node 重跑。共用 [base.cjs](../../../.qa/cat-seesaw/base.cjs) 引用相邻 `../p4art/node_modules/playwright-core` 与本机 Chrome。各脚本可单独运行，campaign 读取 solve 生成的 routes.json。脚本会覆盖同名证据，随机开局记录以原始日志为准。运行游戏本身不需要 Node。

```powershell
node solve.cjs
node stress.cjs
node verify.cjs
node flow.cjs
node campaign.cjs
node endless.cjs
node robust.cjs
node matrix.cjs
node late.cjs
node http.cjs
node lobby.cjs
```

| 覆盖 | 观察和原始记录 |
| --- | --- |
| 真实浏览器交互 | [脚本](../../../.qa/cat-seesaw/flow.cjs) · [日志](../../../.qa/cat-seesaw/flow.log)。390×844 模拟触摸，1280×720 鼠标。拖动取消、落子、半途暂停 1.25 秒、恢复、入册、落下中刷新、失败重试、再次滑落、键盘微调和 file 大厅往返均通过。挑战 8 在 568×320 触摸后转到 320×568，刷新恢复 1/5。[开局](../../../.qa/cat-seesaw/touch-start.png) · [警告](../../../.qa/cat-seesaw/touch-warning.png) · [下落](../../../.qa/cat-seesaw/touch-drop.png) · [暂停](../../../.qa/cat-seesaw/touch-paused.png) · [倾斜](../../../.qa/cat-seesaw/touch-slip.png) · [挤出](../../../.qa/cat-seesaw/touch-loss.png) · [恢复](../../../.qa/cat-seesaw/portrait-restored.png) |
| 挑战全流程 | [求解脚本](../../../.qa/cat-seesaw/solve.cjs) · [每步猫号、位置、朝向、步数、角度和最终排布](../../../.qa/cat-seesaw/routes.json)。[浏览器回放](../../../.qa/cat-seesaw/campaign.cjs) · [最终日志](../../../.qa/cat-seesaw/final-campaign.log)。两份空档从第 1 关连续点下一关至 12，鼠标和模拟触摸各 12/12 三星，图鉴各 9/9，共 167.090 秒。鼠标途中改为 1024×768，触摸分 390×844、568×320、320×568 三段。[第一关](../../../.qa/cat-seesaw/check-mouse1.png) · [中段](../../../.qa/cat-seesaw/touch-middle.png) · [最后一关](../../../.qa/cat-seesaw/touch-final.png) · [末关结算](../../../.qa/cat-seesaw/check-touch12.png) · [图鉴](../../../.qa/cat-seesaw/touch-album.png) |
| 无尽长局 | [鼠标脚本](../../../.qa/cat-seesaw/endless.cjs) · [日志](../../../.qa/cat-seesaw/endless.log) · [逐轮动作及帧间隔](../../../.qa/cat-seesaw/endless.json)。种子 2849079375，15 轮 66 只共 1435 分，刷新再故意选险位失败，重试回到第一轮且保留纪录。全程 107.099 秒。刷新前 105.433 秒采集 15127 个 requestAnimationFrame 间隔，中位 6.9 ms，P95 7 ms，超过 100 ms 一次。含自动化等待、截图、其他测试并行，不代表手机帧率。[第 14 轮](../../../.qa/cat-seesaw/long.png) · [终局](../../../.qa/cat-seesaw/long-loss.png) |
| 引擎压力 | [脚本](../../../.qa/cat-seesaw/stress.cjs) · [日志](../../../.qa/cat-seesaw/stress.log)。3500 局混合边界输入重复两遍，汇总一致。每遍 9013 次放置、1014446 个物理步，最慢一次 266 步。2347 次掉落全都符合越界条件且事先预警，无漏报或误报。接触最大数值重叠约 0.00467 设计像素。75 个静置状态各追加 7200 步，序列化状态不变。另一个贪心选点算法在 1000 轮中有 3 次失败，日志 bad 保存了对应配置，不能把这一策略成功率当作玩家胜率或断言无解。 |
| 长期稳定性 | [独立核算](../../../.qa/cat-seesaw/verify.cjs) · [结果](../../../.qa/cat-seesaw/verify.log)。与无尽实玩同种子另行模拟 1000 轮，4787 次放置，536328 步，104960 分。逐步检查支撑点未出界、落定角与质量力矩核算一致、静止速度为零、重复输入无效。前 15 轮累计与浏览器一致。这里的 1000 轮为 Node 逻辑模拟。 |
| 设备与多语言 | [矩阵脚本](../../../.qa/cat-seesaw/matrix.cjs) · [汇总](../../../.qa/cat-seesaw/matrix.log) · [逐项文案和尺寸检查](../../../.qa/cat-seesaw/matrix.json)。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，八语言各查无尽开局、游玩、暂停、帮助、图鉴、选择、挑战、失败、胜利和预警，共 720 项。没有检测到页面溢出、控件越界、主要区域重叠或语言切换重置。长说明、图鉴、模式选择可在弹层内滚动，结算无需滚动。[法语帮助](../../../.qa/cat-seesaw/matrix-help320.png) · [德语横屏](../../../.qa/cat-seesaw/matrix-aim568.png) · [法语胜利](../../../.qa/cat-seesaw/matrix-won320.png) |
| 异常和注入 | [脚本](../../../.qa/cat-seesaw/robust.cjs) · [日志](../../../.qa/cat-seesaw/robust.log)。12 个无效存档、禁用存储、注入 hidden/visibilitychange、减少动效、连续重试 30 次、同时双触点加连续点击。仅记录一次合法放置，未捕获页面错误。[禁用存储](../../../.qa/cat-seesaw/storage.png)。[大数注入](../../../.qa/cat-seesaw/late.cjs) · [日志](../../../.qa/cat-seesaw/late.log)，第 1001 轮与六位数得分另查 4 个手机视口 × 八语言。[320 宽](../../../.qa/cat-seesaw/late320.png) · [568 宽](../../../.qa/cat-seesaw/late568.png) |
| HTTP 与加载 | [HTTP 脚本](../../../.qa/cat-seesaw/http.cjs) · [日志](../../../.qa/cat-seesaw/http.log)。回环地址 /static/ 子目录，568×320 触摸。双标签八语言同步、暂停恢复、失败重试、挑战三星和弹层返回 pt-BR，无缺失请求或脚本异常。[帮助底部](../../../.qa/cat-seesaw/http-help.png) · [结算](../../../.qa/cat-seesaw/http-result.png)。[大厅脚本](../../../.qa/cat-seesaw/lobby.cjs) · [日志](../../../.qa/cat-seesaw/lobby.log)。在测试服务器内存中的清单副本临时插入本作，入口、art.js 等待时分别取消和游玩后原地返回，大厅下载次数保持 1。单页阻塞 game.js 显示 [68%](../../../.qa/cat-seesaw/slow.png)，拦截猫图请求触发[失败重试](../../../.qa/cat-seesaw/failure.png)，恢复后返回保留 de。日志中的两次取消和图片请求失败是有意制造。加载器计 5 个启动脚本，等待图集解码与初始化，统计脚本一次。 |
| 封面 | [独立封面](cover-play.webp) 640×427，按底部 12 行中位数登记 #feefd6。首轮 390 宽两端贴边，最终导出多留纸边。[1440 桌面](../../../.qa/cat-seesaw/lobby1440.png) · [390 手机](../../../.qa/cat-seesaw/lobby390.png) · [320 手机](../../../.qa/cat-seesaw/lobby320.png)。卡片覆盖区实测约 308×187、174×138、139×85，最窄中文全名换行压缩了图片区域，两个动作端仍可见。 |

## 修复复测与九维观察

- **D1 核心玩法**　同一开局可选择轻放、靠边加分或先挤开邻座。[首关对照](../../../.qa/cat-seesaw/verify.log) 中向右 120 单位稳定至约 −0.56°，向左 120 单位会滑落。精确预警降低初学挫败，也使只求过关的前几局较容易。
- **D2 操作与反馈**　[瞄准](../../../.qa/cat-seesaw/mouse-aim.png)时可翻身调重心，箭头提示挤动。拖出取消，摆动中锁定重复放置。短屏标签移到侧面，避免盖住高处落点。窄屏微调仍比键盘困难。
- **D3 引导**　首屏动作提示、危险文案、碰撞方向和失败原因都可见。[帮助](../../../.qa/cat-seesaw/touch-help.png)补充星级与加分条件。修复角度接近门槛时四舍五入造成的错觉，显示向上取一位小数。没有做新玩家独立理解度调查。
- **D4 平衡与公平**　[全部挑战都有三星轨迹](../../../.qa/cat-seesaw/routes.json)。初版单猫摩擦在紧密接触时曾慢滑超过 1000 步，改为接触组共享较低抓地阈值，分离时分别计算，加入起滑初速度。初版静态预估会漏掉回摆引发的滑落，现用相同固定步长试放。压力复测最长 266 步。猫按脚下宽度和重心做单排接触，耳朵和尾巴无独立碰撞。
- **D5 流程**　[挑战通关记录](../../../.qa/cat-seesaw/final-campaign.log)覆盖前中后段、选关、星数、图鉴、返回无尽。存档只恢复已站稳的位置，刷新丢弃尚未完成的那一手。
- **D6 持续体验**　[后段排布](../../../.qa/cat-seesaw/long.png)需要给下一只腾空间，支点、队列、抓地和惯量不同，连击与板端奖励有取舍。无尽第 11 轮起参数难度封顶，后续变化主要来自组合。图鉴集齐后无额外变体。
- **D7 画风**　[猫图集](cats.webp)搭配手绘画布木纹、麻绳、爪印铆钉、压缩回弹、紧张汗滴与过关爱心。表情以九只猫本身的不同神态和反应笔触为主，眼口没有独立骨骼。已对照定稿和小猫抓娃娃实机检查[桌面](../../../.qa/cat-seesaw/open1280.png)、[竖屏](../../../.qa/cat-seesaw/open390.png)及[短横屏](../../../.qa/cat-seesaw/open568.png)。
- **D9 稳定性**　120 Hz 物理步独立于渲染，静止时锁定平衡，切出暂停。[体重牌回归日志](../../../.qa/cat-seesaw/regression-weight.log)记录短屏改版漏传质量导致初始化失败，已传入完整猫数据并重跑全关、长局、设备矩阵和 HTTP。纸纹改用公共资源明确路径。没有验证低端设备的持续负载。
- **D10 适配与语言**　[37 行词典及参数检查](../../../.qa/cat-seesaw/verify.log)，zh-CN、en、ja、ko、fr、de、es、pt-BR 均做过界面、动态内容、语言事件和返回检查。重点语义复核中文和英文，其余未获母语审校。键盘可放置，未用读屏软件通关。

D8 按要求排除。没有实体手机、Safari、Firefox、系统回收进程、真实线上统计或长期玩家留存数据。大厅真实登记、搜索、字体子集和线上回归留给集成人。

## 美术来源

内置 imagegen 生成透明猫图集和独立封面。封面使用首轮实机截图作为动作与道具参考。原始 [PNG 图集](../../../.qa/cat-seesaw/cats.png)、[封面原稿](../../../.qa/cat-seesaw/cover.png) 与[格式导出脚本](../../../.qa/cat-seesaw/export.cjs)保留在本机测试目录。运行只用本目录的 WebP。

<details><summary>图集完整提示</summary>

Use case: illustration-story. Game sprite atlas. A SQUARE transparent PNG cutout sheet. Exactly 9 separate original adorable baby kittens in a perfectly even invisible 3 by 3 grid. One complete, isolated kitten centered within each square cell, a FULL GAP between all figures on all sides. Strictly transparent empty space, no floor, no shadows, no lines, no accessories in the background, no text, no stickers or white borders. High-quality airy Japanese picture book illustration. Soft warm sepia finely varied colored-pencil outlines with delicate shading, rich light watercolor pigments, fine short directional fluffy tufts. Chubby big heads, tiny paws, tiny pink noses and cheeks, simple dark shiny round bead eyes, expressive mouths. Each must read as a cute friendly compact ball of fur even at miniature size. Grounded, seen level from the front or slight three-quarter view, feet flat on an invisible horizontal plank, full bodies, tails tucked near body. 
Top row left to right: round golden ginger striped tabby kitten ivory bib sage green neckerchief seated smiling; blue gray striped kitten with white paws and sunflower yellow scarf crouching low looking left a little worried with tiny o mouth; tiny white fluffy kitten sitting with delighted closed smiling eyes, red bow tie and pink paw pads.
Middle row: a very wide sleepy orange and charcoal spotted white calico loaf curled to sleep with head on the right; slim tall tuxedo black and white kitten standing up holding both paws up with surprised eyes and pink pad paws; chocolate point cream Siamese blue eyed wearing a rose collar with little brass bell sitting and tilting its head.
Bottom row: pudgy caramel brown tabby sprawled on its back belly up all paws up happy laugh; pale smoke gray longhair sitting like royalty with a blue bowtie and grumpy eyes; extra chubby pale apricot fluffy Persian kitten with a little strawberry red kerchief, broad round seated body and bashful expression. All nine totally separate, regular grid.

</details>

<details><summary>封面完整提示</summary>

Use case: illustration-story. Paint a new, polished landscape 3:2 game cover, no text anywhere. Reference image is gameplay for the exact character designs, mood, plank and fulcrum. Redraw as an intimate close-up picture book illustration: only two kittens on a small wooden seesaw, tipping down a bit on the left. NO UI, NO tray, no ropes, no weight label, no ghost copy or arrows, no scenery. A worried small blue gray striped kitten with a little golden yellow scarf, white front paws, and tiny round o mouth is crouched planted low on the LOWER LEFT end, looking toward center. One laughing fluffy ginger and white tabby kitten in a sage green kerchief facing slightly left is coming down to land on the raised RIGHT end, its two front paws reaching for the board, feet just an inch above it, a few tiny pencil action strokes indicating landing. Strong visible gap between the two kittens. A honey-colored wooden plank slopes GENTLY upwards toward right. Tiny salmon red end caps. A low triangular sage green fulcrum with a gold round bolt bearing a tiny brown paw print. Warm soft short contact shadow. Full composition centered, including both kittens' ears and feet, whole plank and base inside central 74% width and 76% height for safe cropping. Large expressive kittens almost as tall as half the width of the seesaw. Both kittens and the fulcrum are clearly individually legible. Charming warm fine ochre colored pencil contours of varying weight with gentle natural fur detail in a few directional tufts. Luminous handpainted soft watercolor shading, round pink cheeks, tiny whiskers, dark eyes on the gray kitten and smiling closed eyes on the ginger. Clean pale warm ivory paper background #fcf2df with very subtle paper texture. No border, no typography, no symbols beyond paw on bolt, no confetti, no other objects.

</details>
