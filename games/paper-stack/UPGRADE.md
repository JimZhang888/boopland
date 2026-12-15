# 《叠叠高》改造与验收

2026-12-16，基线 `700f28e`，工作区未提交。面向碎片时间的单指反应游戏，蓝图目标为十几到几十秒一局，另有无尽。旧榜 82.8，旧评提到局内决策单一。本文只提供验证依据，评分和大厅登记由集成人处理。

## 玩家能感受到的变化

- 继续在两个方向交替走块，切掉没叠住的部分，三连完美补宽。新加的水平尺把两轴投影统一成左右移动，倒三角指向当前落点。深绿线在正中，金色 ◆ 偏在一侧。可以多等一趟，不限时间。
- 每组三层的第二、三层有金票。选中线保宽、累积连击，选金票会切边、断连，换一票和一卷胶带。胶带初始 2、上限 3，三连也能补一卷。花一卷补边，每边最多补 36，或让本层半速、放宽完美区。不花胶带达标会留下金星。
- 三组限层蓝图各有三个目标组合。邮局以匀速为主，偶尔在中心减速，灯塔快慢交替，钟楼以六层为一组变速。无尽保留原最高高度，另存最佳连击和单局最多票。蓝图按图保存最高层与完成标记，重玩不降级。
- 从原封面的糖色木纸层、浅木侧面和虚线缝边延伸到实机。建筑有独立配色与窗格。安全帽小雀跟随方向转身，完美时眯眼，落空时拍翅。切片沿切边飞出、翻转下落，三连有金屑和文字反馈。选图与结算采用单独绘制的建筑小稿。
- 不改 `cover-art-v2.webp`、`#fcf1de`、路径和名字。原音效函数与封面已比对基线，[文件摘要](../../../.qa/upgrade45/paper-stack/build.json)在验收目录。新文案见 [upgrade-entry.json](./upgrade-entry.json)。未修改公共文件、提交、部署或写入评分。

## 操作复现

1. 从大厅搜“叠叠高”，或直接开 [index.html](./index.html)。桌面点左边罗马数字，手机点上方图名切换。在游戏中打开选图会暂停，选同图保留本局，换图回到新图待机。
2. 点击画面、按钮或按空格 / Enter 开始。先取邮局 Ⅰ，每层让倒三角靠近中线时点一下。完工后可选下一张或重试。若刚出块就点，整块会掉下，结算可直接重开。
3. 邮局 Ⅱ 需要一票。第二层取 ◆，第三层用 R 补边或 S 半速，再试全程不用胶带。一直取中线，到第八层会因零票未达标。P 或 Esc 暂停，继续不会顺便落块。问号打开说明。
4. 刷新后回到无尽待机。原 `boopland-stack-best` 继续读写，`boopland-stack-sound` 原样沿用，独立键 `boopland-stack-plans-v1` 存分图纪录。无尽新旧两处取较大有效值。损坏字段按字段回退，禁用存储仍能本页游玩。短局不跨刷新续局。

## 实测证据

Windows 11 Pro，i7-13700KF，Node 24.15.0，Chrome 158.0.8127.108 无头、静音。使用指定的本机 playwright-core，回环地址随机端口，各项顺序运行，同一时刻只用一浏览器一页面。截图和日志位于 [验收目录](../../../.qa/upgrade45/paper-stack/)。日志中的 ms 包括自动化准备和浏览器开关时间。

### 正常 UI，自动化鼠标与触控模拟

[play.cjs](../../../.qa/upgrade45/paper-stack/play.cjs) 从单独新上下文开始，读取可见画布上的指针像素决定点按时刻，使用真实 rAF 和 Playwright 鼠标或触屏事件，无改时钟、改关卡、改分数。两路均完成邮局 Ⅰ、暂停转屏、继续、金星结算、故意落空、重开。无尽选择偏落，再补边和半速，胶带从 2 到 0，随后取票回到 1。刷新仍为无尽 2 层、图册 1/9。[逐次输入](../../../.qa/upgrade45/paper-stack/play.json) · [触屏新档](../../../.qa/upgrade45/paper-stack/touch-new.png) · [连击](../../../.qa/upgrade45/paper-stack/touch-live.png) · [触屏完工](../../../.qa/upgrade45/paper-stack/touch-win.png) · [桌面取票](../../../.qa/upgrade45/paper-stack/mouse-ticket.png) · [失手](../../../.qa/upgrade45/paper-stack/mouse-miss.png)。

[campaign.cjs](../../../.qa/upgrade45/paper-stack/campaign.cjs) 另用一个新档。读取公开关卡表制定路线，按画面指针发鼠标点击。九图按顺序选图进入，每图一次，合计 96 层，不花胶带。优先在第 2、5、8、11 层按需取票，其余追中线。刷新验证 9/9 和九枚金星。[完整轨迹及目标](../../../.qa/upgrade45/paper-stack/campaign.json) · [邮局中段](../../../.qa/upgrade45/paper-stack/campaign-live3.png) · [灯塔中段](../../../.qa/upgrade45/paper-stack/campaign-live5.png) · [钟楼中段](../../../.qa/upgrade45/paper-stack/campaign-live9.png) · [最终图册](../../../.qa/upgrade45/paper-stack/campaign-saved.png)。此轮在极窄块金票边界修正前跑完，路线未进入该宽度区间。修正后另复跑全图引擎求解和鼠标、模拟触控首图。

| 蓝图 | 层限 | 本次完工时的目标结果 |
|---|---:|---|
| 云朵邮局 Ⅰ | 6 | 6 层 |
| 云朵邮局 Ⅱ | 8 | 金票 1/1 |
| 云朵邮局 Ⅲ | 10 | 金票 3/3，短边 88/65 |
| 潮汐灯塔 Ⅰ | 8 | 短边 160/110 |
| 潮汐灯塔 Ⅱ | 11 | 完美 11/3，短边 160/105 |
| 潮汐灯塔 Ⅲ | 14 | 金票 3/3，短边 113/92 |
| 发条钟楼 Ⅰ | 10 | 连击 10/2 |
| 发条钟楼 Ⅱ | 13 | 连击 8/3，金票 2/2 |
| 发条钟楼 Ⅲ | 16 | 完美 11/7，金票 4/4 |

### 引擎、浏览器注入与集成

- [Node 日志](../../../.qa/upgrade45/paper-stack/tests.log) 共 18 项。保留原两轴、相切、窄块、500 层、连击、八语、资源、事件与存储拒绝测试，修复旧检查把加载器查询参数当作文件名的问题，补齐模拟 DOM。新增 30/60/120 Hz 各九图按帧求解、错误目标、两路线、补边重定位、十万层和极窄金票带。十万层高度 2400000，最多保留 512 块，只向画布提交最近 36 块。
- [stress.cjs](../../../.qa/upgrade45/paper-stack/stress.cjs) 主动注入本地存储和引擎状态。旧纪录 87 在写入新结构后保留。坏 JSON、NaN、越界标记和超大值回退，拒绝存储仍记 1 层，重开保留，刷新归零。德语切换保持层数。CDP frozen/active 在本机无头环境未发可见性事件，另模拟 hidden 与 visibilitychange 后验证自动暂停。[压力记录](../../../.qa/upgrade45/paper-stack/stress.json) · [暂停](../../../.qa/upgrade45/paper-stack/stress-paused.png) · [双轴 0.002](../../../.qa/upgrade45/paper-stack/stress-sliver.png) · [修补](../../../.qa/upgrade45/paper-stack/stress-patch.png) · [减弱动效下零票失败](../../../.qa/upgrade45/paper-stack/stress-goal-fail.png)。
- [十万层场景](../../../.qa/upgrade45/paper-stack/stress-long.png) 在 1280×720 先注入完成十万次对齐的引擎，再保留活动块往返，以浏览器 requestAnimationFrame 时间戳连续采样 15 秒。记录 2144 次回调，平均 142.92 次/秒，间隔中位数 6.9 ms，P95 为 7.1 ms，最大 27.7 ms。数字反映本机该场景的回调间隔，不能表示实体手机帧率，也未模拟十万次 DOM 输入与落盘。
- [matrix.cjs](../../../.qa/upgrade45/paper-stack/matrix.cjs) 调用共享语言接口，检查 zh-CN、en、ja、ko、fr、de、es、pt-BR 与 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 全组合。待机、运行、暂停、落空四态共 288 组，检测边界、文字、重叠、语言与返回参数。另测小竖屏和短横屏的说明及选图 32 次。法语短横屏高度标签挤压已修复。[矩阵](../../../.qa/upgrade45/paper-stack/matrix.json) · [法语小竖屏](../../../.qa/upgrade45/paper-stack/matrix-playing-fr.png) · [德语短横屏](../../../.qa/upgrade45/paper-stack/matrix-playing-de.png) · [选图](../../../.qa/upgrade45/paper-stack/dialog-choose-320-de.png)。
- [integration.cjs](../../../.qa/upgrade45/paper-stack/integration.cjs) 实测独立 file 西语键盘落块与返回、独立 HTTP 日语返回、大厅中文搜索唯一入口、拦停入口与游戏脚本时取消、阻断一次 game.js 后重试成功、框架内暂停和返回、后退前进、独立加载中返回。加载进度分别观察到 0% 和 68%。日志中的 ERR_FAILED 为主动阻断。纸纹相对路径首轮 404 已改正。[日志](../../../.qa/upgrade45/paper-stack/integration.json) · [独立文件](../../../.qa/upgrade45/paper-stack/file.png) · [加载中](../../../.qa/upgrade45/paper-stack/script-wait.png) · [重试](../../../.qa/upgrade45/paper-stack/failed.png) · [框架内](../../../.qa/upgrade45/paper-stack/embedded.png)。

## 九维观察和局限

| 维度 | 有证据的表现 | 边界 |
|---|---|---|
| D1 核心趣味 | 同一层中心保宽或切边换票，影响后续连击与补救。[两路](../../../.qa/upgrade45/paper-stack/play.json) | 无尽不要求收票，纯冲高度可一直选中心。 |
| D2 操作 | 按下画布立即判定，落块后 0.2 秒锁输入。键盘重复、触控、失手和重试见 [测试](../../../.qa/upgrade45/paper-stack/tests.log)。 | 连点不会缓存到下一层，未测真机触控延迟。 |
| D3 引导 | 尺上中心和金票各有图形，限层缺项直接显示。[目标失败](../../../.qa/upgrade45/paper-stack/stress-goal-fail.png) | 宽度取整、胶带上限等细则在问号里，未做新手研究。 |
| D4 公平 | [27 组定帧解](../../../.qa/upgrade45/paper-stack/tests.log) 和 [九图实玩](../../../.qa/upgrade45/paper-stack/campaign.json) 都能不用道具过关。 | 像素自动化能精确追中线，不能由此推断玩家胜率。 |
| D5 流程 | 从新档到全图金星、刷新、旧档、加载失败重试、退出返回均留痕。 | 刷新仅保留图册和成绩，未保存半局。 |
| D6 持续价值 | 各图组合短边、票、完美和连击，另有无尽三项纪录。[图册](../../../.qa/upgrade45/paper-stack/campaign-saved.png) | 九图固定，熟悉后可背取票顺序。 |
| D7 美术 | [待机](../../../.qa/upgrade45/paper-stack/start.png)、[短横屏](../../../.qa/upgrade45/paper-stack/short.png)、[完工](../../../.qa/upgrade45/paper-stack/touch-win.png) 延续封面材料和视角。 | 极窄实体可能小于一像素，须看尺与数值。 |
| D9 稳定性 | [十万层及坏档](../../../.qa/upgrade45/paper-stack/stress.json) 通过，渲染成本按可见层数限制。 | 仅桌面 Chrome，未评估低端机发热和持续耗电。 |
| D10 适配与语言 | [矩阵](../../../.qa/upgrade45/paper-stack/matrix.json) 未发现页面溢出及主要控件相交。 | 中英语义复核，另六语做文本覆盖、关键状态和布局检查，未请母语审校。长说明内滚动。 |

未测实体手机、其他浏览器、真实跨标签切换和多标签并发写入、系统大字体、读屏、实际部署与线上统计。保留原音效开关，未开启、播放或做听感测试。未进行玩家留存或主观评分调查。

## 复跑

在同一台机器上依次执行，验收脚本会覆写本游戏验收目录中的同名日志及截图。浏览器脚本共用 [run.cjs](../../../.qa/upgrade45/paper-stack/run.cjs)，只在本地回环端口临时提供静态服务。全图鼠标路线依赖实际调度，重跑时点击误差和单局结果可能不同。

```powershell
Set-Location D:/boopland/boopland
node --test games/paper-stack/engine.test.cjs games/paper-stack/runtime.test.cjs
Set-Location D:/boopland/.qa/upgrade45/paper-stack
node run.cjs preview
node run.cjs play
node run.cjs campaign
node run.cjs matrix
node run.cjs stress
node run.cjs integration
```
