# 弹弓快递 · 二十四站邮路

2026-12-16，基于 `700f28e` 的本地未提交版本。游戏目录为 `games/slingshot-post/`。面向喜欢短局、观察、试投与调弧线的玩家。原历史榜单分 84.5，短板集中在八站后缺少新的路线选择。本次只交付实现与证据，评分、大厅登记交由集成人。原登记封面 `cover-art-v2.webp` 和色值 `#fdf2df` 保留。[八语简介](upgrade-entry.json) 可直接合并到原记录。

## 玩家能看到的变化

| 范围 | 关卡与取舍 |
| --- | --- |
| 01–08 乡间邮路 | 原八站的入口、次序、初始角度力度、风、绿板、按钮、升降门和移动邮箱保留。新增每站不同的羽印位置。例如首站 42°、78% 可直接送达，55°、78% 可碰羽印再送达。 |
| 09–12 气流 | 上升越墙、过墙后下沉、顺风中穿逆流、上下交替。局部风在色带范围内按停留时间作用，入风的速度会改变结果。 |
| 13–16 时刻 | 轨道横移、定时开口、椭圆移动叠升降门、反弹后赶开口。时条显示运行相位，表盘与红色闭口横杠显示可收件时段。 |
| 17–24 连锁 | 顺序按钮、开闸联动风机、斜板接按钮、两块不同的板、碰按钮后 0.85 秒内送达、变向风接第二钮、反弹进风柱再过门、末站双按钮与绿板接定时移动邮箱。 |
| 跨站 | 最佳邮票与羽印分开记录，3 次机会分别得 3、2、1 枚，集齐共 72 枚。每站还可碰一枚羽印并在同一投送达，集齐共 24 枚。解锁只需送达。 |

纸面去掉远景与装饰性草丛，保留地面刻度、轨道、闸门、时钟和气流等玩法线索。沿用原包裹、投递架插画和邮箱，增加随包裹转动目光、送达挥翅的邮差鸟与手记印章。预测、实投、慢放均调用同一个 1/120 秒步进器。尺下信封提示终点横向位置，淡线、叉号和最近点连线还原上一投。失败提示区分高、低、距离不足、漏板、漏按钮、撞墙、撞升降门、闭口和超时。

## 操作复现

1. 打开 [index.html](index.html)，从左侧包裹向左下拉，或从画面中部做较长的精细拖动。也可用滑条与寄出按钮。画布聚焦时方向键微调、空格寄出、P 暂停、Esc 取消拖动、R 重开。
2. 首站低力度连投三次，查看失败和重试。重新开始后调 55°、78% 寄出，观察羽印、签收和下一站。复盘可暂停与拖动时间轴，不计入正式投次。刷新后回执可重看本站最近一次正式成功投递。
3. 第 14 站切到练习，角度 54°、力度 79%，起投时刻 0 秒可以送达。再用同样角度力度从 1.44 秒起投，抵达时已闭口。练习冻结起投相位、提供完整预判、次数不限、不改成绩。回邮路后正式投次和机关进度保留。正式局机关随时间推进。
4. 第 20 站 36°、42% 可连碰两块绿板。第 21 站 26°、97% 可在闸门期限内送达。第 24 站练习时刻 0 秒用 15°、64% 可完成 ①、绿板、② 和投递。全部站点示例在 [引擎测试](engine.test.cjs)。
5. 沿用 `boopland-slingshot-post-v1`。旧档按连续通关推导下一站，已完成的八站会开放第九站。新增字段为羽印和最近一次正式成功投递的参数，不保存整段轨迹。回执展示前按当前引擎重算并确认成功。[德语回执](../../../.qa/upgrade45/slingshot-post/de-receipt.png) · [末站回执](../../../.qa/upgrade45/slingshot-post/touch-receipt.png)损坏 JSON 以初始状态恢复，拒绝存储时仅保留页内进度。中途飞行、未完成投次、练习与失败复盘不跨刷新恢复。

## 验收方法

本机 Windows 10.0.26300、Chrome 158.0.8127.108 无头、Node 24.15.0，使用指定 Playwright Core 和随机回环端口。单浏览器、单页面、静音顺序执行。UI 测试使用浏览器自动化，模拟触控通过 CDP 输入事件发出。没有安排人工盲玩或实体设备试玩。

- **引擎**　[19 项测试](../../../.qa/upgrade45/slingshot-post/engine.log) 保留原八站搜索、移动机关四相位、薄门碰撞、暂停与不同帧率、无效输入、投次、存档、字典和登记检查。原路径检查把版本参数当成文件名，现按路径检查。新增全站羽印、复盘一致、时机、接力顺序、练习隔离、回执与迁移。另用 [求解脚本](../../../.qa/upgrade45/slingshot-post/solve.cjs) 枚举整数角度 5–65、力度 32–100，14 个静态站各测一个相位，10 个动态站各测十个相位。排除采样轨迹高过画布顶部 32 单位安全线的解，得到 [24,569 组送达，其中 6,767 组含羽印](../../../.qa/upgrade45/slingshot-post/solver.log)。第 21 站有 54 组送达，其中 30 组含羽印。24 站各自都有含羽印和不含羽印的方案。该搜索仅覆盖采样范围，数量不等于玩家成功率。
- **正常 UI**　[鼠标](../../../.qa/upgrade45/slingshot-post/mouse-final.log) 和 [模拟触控](../../../.qa/upgrade45/slingshot-post/touch-final.log) 均从无本站存档开始，首站暂停、三次失误、复盘、失败重试，再逐站拖动。脚本使用引擎预先求得的手势参数，依据可见时条等待，通过普通投递和下一站按钮推进，不写存档、不改游戏状态或时间。桌面 1280×720，模拟触控 390×844。最终两轮自动化分别用时 90.459 秒、78.629 秒，含失败、重试、截图与刷新检查。两种输入均已全程送达、取得 72 枚邮票和 24 枚羽印，日志均无脚本异常。按手势精度使用从包裹直接拉动或从画面中部长拖，另有 568×320 的触控首站投递。[末站实投](../../../.qa/upgrade45/slingshot-post/mouse-final-flight.png) 与 [回执查看](../../../.qa/upgrade45/slingshot-post/mouse-receipt.png)。
- **注入与边界**　[流程记录](../../../.qa/upgrade45/slingshot-post/flows.log) 用预置旧档、坏 JSON、越界记录、拒绝访问存储验证降级，并用预置进度检查练习、拖动时间轴与相同弧线的两种结果。另将这两轮的真实浏览器存档分别注入测试页面，逐站重放 [48 份回执](../../../.qa/upgrade45/slingshot-post/records.log)。检查回放中的角度、力度与关闭后还原的瞄准值，回放前后记录相同。普通界面还检查取消、滑条、空格、暂停中旋转、连续重开和刷新，失焦事件为脚本模拟。[补充检查](../../../.qa/upgrade45/slingshot-post/edges.log) 验证触控直拉、短横屏长拖、损坏回执与切换语言。无头 Chrome 在前台执行 CDP 冻结和恢复时没有发出 freeze、resume 或 visibilitychange，不能据此认定真实后台冻结通过。单独派发 freeze 事件时暂停生效。开启减少动态效果，在第 24 站静止练习预览以 requestAnimationFrame 采样 5 秒，记录 718 次回调，最大间隔 21 ms。该样本不代表实机帧率或实投负载。
- **布局与语言**　[布局日志](../../../.qa/upgrade45/slingshot-post/matrix.log) 与 [明细](../../../.qa/upgrade45/slingshot-post/layout.json)。预置到末站，通过共享语言接口切换 zh-CN、en、ja、ko、fr、de、es、pt-BR。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 分别检查准备、暂停、练习、复盘和末站结算，合计 360 组。核对主要元素边界、画布比例、操作区重叠、文案键与返回参数。首测 320×568 英、德、法结算按钮下缘超出，收紧结算留白后重测通过。[小屏德语](../../../.qa/upgrade45/slingshot-post/grid-final-320.png) · [短横屏法语](../../../.qa/upgrade45/slingshot-post/grid-practice-568.png)
- **启动与返回**　[集成记录](../../../.qa/upgrade45/slingshot-post/flows.log) 包括 file 单独打开并投递后返回、HTTP 独立返回、慢加载返回、主脚本模拟 503 再重试成功。大厅按中文搜索，分别延迟入口与场景脚本中途返回，以及开局后返回，检查搜索保持、大厅请求数不增加和浏览器前进后退。[大厅](../../../.qa/upgrade45/slingshot-post/hall.png) · [慢加载](../../../.qa/upgrade45/slingshot-post/loader-slow.png) · [重试](../../../.qa/upgrade45/slingshot-post/loader-fail.png)

## 九维观察与边界

| 维度 | 已观察到的效果和局限 |
| --- | --- |
| D1 核心玩法 | [第 14 站练习](../../../.qa/upgrade45/slingshot-post/phase-control.png) 与 [同角度闭口](../../../.qa/upgrade45/slingshot-post/timed-miss.png) 说明入箱时间能改变结果。固定局面可背熟，脚本有求解先验。 |
| D2 操作反馈 | [失败轨迹](../../../.qa/upgrade45/slingshot-post/mouse-miss.png) 与 [末站飞行](../../../.qa/upgrade45/slingshot-post/touch-final-flight.png) 可定位偏差。手机从包裹直接拖动的物理距离较短，精调可从中间长拖或用滑条。 |
| D3 引导 | [首次界面](../../../.qa/upgrade45/slingshot-post/touch-new.png) 给出方向与目标，[说明](../../../.qa/upgrade45/slingshot-post/help.png) 可查进阶手势。中部精调和时间轴需要主动探索，未做陌生玩家理解度调查。 |
| D4 平衡 | 24 站均能用正常手势送达并集印。第 21 站窗口较紧，采样通过无法代表所有人或所有时刻。 |
| D5 流程 | [失败](../../../.qa/upgrade45/slingshot-post/touch-lost.png)、[最终签收](../../../.qa/upgrade45/slingshot-post/touch-result24.png)、[选站](../../../.qa/upgrade45/slingshot-post/mouse-route.png) 可连续复现。仅保存站点和完成记录。 |
| D6 持续价值 | [双跳](../../../.qa/upgrade45/slingshot-post/mouse-stop20.png)、[末站连锁](../../../.qa/upgrade45/slingshot-post/mouse-stop24.png) 可借练习和回执反复比较。邮路固定，回执每站仅留最近一次成功。 |
| D7 美术 | [桌面首站](../../../.qa/upgrade45/slingshot-post/mouse-new.png) 延续纸底、器物与包裹，动态邮差兼作投递反馈。窄屏缩小画布后羽印与时钟细节较小。 |
| D9 稳定性 | 检查连续投递、重启、回执、降级和模拟加载故障。并行测试机器存在负载变化，无长时内存、低端机或线上统计实测。 |
| D10 适配与语言 | 共享八语和模拟横竖屏有覆盖。中文与英文核对主要操作语义，其余语言检查键、占位、布局和部分截图，未做母语审校、读屏、真机安全区或跨浏览器测试。 |

[最后一次合并复测](../../../.qa/upgrade45/slingshot-post/final-pass.log) 覆盖 360 组布局、旧档与异常档、练习、暂停、24 次连续重开、加载和返回。回执读数修正另经 48 份回放专项测试。

按项目要求不评价声音。原音效按钮与合成函数保留，测试未开启音效，未新增或播放音乐。未提交、未部署，未改公共文件。

## 本机复验

在本游戏目录以 PowerShell 执行。脚本与截图保存在本机验收目录，运行游戏本身无需这些文件。

```powershell
$qa = 'D:/boopland/.qa/upgrade45/slingshot-post'
node --test engine.test.cjs
node "$qa/solve.cjs"
$env:METHOD = 'mouse'
node "$qa/run.cjs" campaign > "$qa/mouse-final.log"
$env:METHOD = 'touch'
node "$qa/run.cjs" campaign > "$qa/touch-final.log"
node "$qa/run.cjs" records
node "$qa/run.cjs" matrix
node "$qa/run.cjs" lifecycle integration
node "$qa/run.cjs" edges
```

[浏览器驱动](../../../.qa/upgrade45/slingshot-post/run.cjs) · [逐站手势](../../../.qa/upgrade45/slingshot-post/campaign.txt) · [布局](../../../.qa/upgrade45/slingshot-post/matrix.txt) · [流程](../../../.qa/upgrade45/slingshot-post/lifecycle.txt) · [集成](../../../.qa/upgrade45/slingshot-post/integration.txt) · [边界](../../../.qa/upgrade45/slingshot-post/edges.txt) · [回执](../../../.qa/upgrade45/slingshot-post/records.txt)
