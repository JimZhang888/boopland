# 指尖羽毛球 · 交付与验收

2026-12-15 · Codex 第 08 个独立开发会话 · Windows 10.0.26300 · Chrome 158.0.8127.108 无头版 · Node 24.15。开发起点为工作区 HEAD `614136e`，本目录新增，未提交或发布。按 v2.2 留证，不写评分和排位。D8 排除，无音乐和音效。

[打开游戏](index.html) · [清单条目](catalog-entry.json) · [独立封面](cover-play.webp) · [测试目录](../../../.qa/shuttle-rally/)

## 玩法与边界

- 左侧橘猫自动跑位。首次直接进入与栗熊的友谊赛。点高远球或吊球发球，接发时任一球技键启动对方发球。来球旁出现绿圈时点球技，也可以提前按住某个键，往左拖短、往右拖深，松手出拍。时机条深绿处精度最高。键盘用 1、2、3 选球技，按住时左右箭头调落点，Esc 暂停。
- 高远球能拉开纵深，吊球调往网前。扣杀适合高点，低于 1.88 米改挑球。过早挥空有短恢复，擦边时机可能下网或打偏。临近击球点放慢比赛，扣杀来球减速更多。跑动和出拍会消耗头像下的体力条，扣杀消耗较多。每分恢复。
- 虚圈为预计落点，实心圈为拖动瞄点。发球需落在对方短线至底线间，压线有效。回合中可以放过预计出界的来球。每球一分，得分者发球。先到 5 分且领先 2 分获胜，6 平后下一分决胜。
- 顶部奖杯或对手头像打开选赛。练习共九球，按指定球技打进金圈，保存最佳命中数。友谊赛可任选栗熊、绒兔、赤狐和墨团。锦标赛依次挑战四位，输球可重打本轮。改选比赛覆盖当前局。
- 存储键 `boopland:shuttle-rally:1`。判分即保存模式、轮次、比分、发球权、统计和伪随机序列。暂停保留当前飞行，刷新从最近一次已判分的发球点恢复。结算重载仍可进入下一轮，已记冠军不重复累计。无存储时可在当前页完成比赛。
- [引擎](match.js) 沿球场纵轴和高度做二维侧视模拟。固定 120 Hz，重力 9.81 m/s²，阻力加速度为 −0.155 |v|v。按球技和瞄点迭代求初速度，预测和实际飞行共用同一串轨迹。插值判断球心过网高度和触地位置，网高 1.52 米，半场长 6.7 米，短线距网 1.98 米。简化为单人短局，无左右边线、对角轮换或擦网弹跳。对手根据反应、场上位置、体力和来球决定移动和回球，使用同一击球范围、空气阻力和裁判逻辑。

## 可复现验证

脚本、截图、日志都在本机 `D:/boopland/.qa/shuttle-rally/`，从该目录用 Node 运行。复用 `../p4art/node_modules/playwright-core` 和本机 Chrome。无需给游戏安装依赖。普通浏览器局用当时的时间作随机种子，日志记录开局状态，重跑不会固定比分。引擎回归用固定种子。桌面鼠标、键盘及 CDP 触摸均由自动化驱动，未做真人盲测或实体手机测试。

| 项目 | 测量与证据 |
| --- | --- |
| 首次与输入 | 从 [桌面](../../../.qa/shuttle-rally/mousestart.png) 和 [手机](../../../.qa/shuttle-rally/touchstart.png) 打开，按可见文案发球。按住 [拖动瞄准](../../../.qa/shuttle-rally/mouseaim.png)，再松手。自动脚本读取可见提示、比分和时机条百分比，动作走浏览器输入。未改时钟、跑速、对手或分数。作者知道机制，不能代表新用户学习成本。[公共脚本](../../../.qa/shuttle-rally/base.cjs) · [整场脚本](../../../.qa/shuttle-rally/play.cjs) |
| 鼠标 | `node play.cjs` 在 1280×720 先故意不回球 0 比 5，重试到 0 比 0，再从第一轮打完锦标赛。四轮比分 5 比 0、5 比 1、5 比 0、5 比 0，单场约 31、95、51、57 秒，最长回合分别 7、16、19、15 拍。整轮 255.678 秒，含开头的暂停和刷新。刷新后记录 36,454 个 rAF 间隔，中位 6.9 ms，P95 约 7.1 ms，超过 50 ms 为 0，无页面脚本错误。[日志](../../../.qa/shuttle-rally/release-mouse.log) · [失利](../../../.qa/shuttle-rally/mousefailure.png) · [重试](../../../.qa/shuttle-rally/retried.png) · [首轮击球](../../../.qa/shuttle-rally/mousecup0hit.png) · [第二轮](../../../.qa/shuttle-rally/mousecup1.png) · [第三轮](../../../.qa/shuttle-rally/mousecup2.png) · [夺冠](../../../.qa/shuttle-rally/mousecup3.png) |
| 触屏 | `node play.cjs touch` 在 390×844 实测。九球用三种球技各 3 次，拖动变落点，9/9 命中。随后对高手墨团 5 比 0，最长 20 拍。整轮 98.649 秒。页面刷新后记录 13,842 个 rAF 间隔，中位 6.9 ms，P95 约 7.1 ms，超过 50 ms 为 0。此数仅为本机回调间隔。[日志](../../../.qa/shuttle-rally/release-touch.log) · [练习中](../../../.qa/shuttle-rally/touchpracticeserve.png) · [练习结算](../../../.qa/shuttle-rally/touchpractice.png) · [高手结算](../../../.qa/shuttle-rally/touchpro.png) |
| 短横屏 | `node friends.cjs` 在 568×320 以模拟单指拖动三种球技，绒兔一局 5 比 2，38 次出手含 7 次扣杀，赤狐一局 5 比 0，13 次出手含 1 次扣杀。共用时约 128 秒，另观察到低点击球自动挑起。[脚本](../../../.qa/shuttle-rally/friends.cjs) · [记录](../../../.qa/shuttle-rally/friends.log) · [瞄准](../../../.qa/shuttle-rally/strike1.png) · [低点击球](../../../.qa/shuttle-rally/smash1.png) · [绒兔](../../../.qa/shuttle-rally/friendly1end.png) · [赤狐](../../../.qa/shuttle-rally/friendly2end.png) |
| 暂停与恢复 | `node edge.cjs` 从 320×568 触屏发球主动打出界，0 比 1 刷新后对方发球。途中旋转到 568×320，暂停 530 ms 指示器不动，继续、模拟 blur 和 hidden，再次刷新仍精确恢复分前存档。放过四球到 0 比 5，重载结算可重打锦标赛本轮。另试 6 个损坏或异常档、双指取消、键盘 1 和 Esc、重开 17 次、禁用存储及减少动态效果下的下一分。[脚本](../../../.qa/shuttle-rally/edge.cjs) · [日志](../../../.qa/shuttle-rally/release-edge.log) · [出界](../../../.qa/shuttle-rally/out.png) · [恢复](../../../.qa/shuttle-rally/restored.png) · [失利](../../../.qa/shuttle-rally/touchloss.png) · [重试](../../../.qa/shuttle-rally/touchretry.png) · [存储禁用](../../../.qa/shuttle-rally/blocked.png) · [减少动效](../../../.qa/shuttle-rally/reduced-next.png) |
| 版式 | `node matrix.cjs` 检查 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 与八语言组合。开局、选赛、帮助、暂停、判分后发球准备、失利、冠军、练习结束共 576 组，0 项异常。检查视口、触区、主要区域相交、标题、带语言的返回链接和动态提示。后三种结算通过构造存档再加载，单独验证布局。菜单和帮助允许面板内滚动。[脚本](../../../.qa/shuttle-rally/matrix.cjs) · [原始记录](../../../.qa/shuttle-rally/matrix.json) · [日志](../../../.qa/shuttle-rally/release-matrix.log) · [小屏](../../../.qa/shuttle-rally/start320fr.png) · [短屏帮助](../../../.qa/shuttle-rally/help568de.png) · [冠军](../../../.qa/shuttle-rally/champ568de.png) |
| 实时语言 | `node languages.cjs` 检查 65 个键和占位符、清单名称，然后在九种视口分别喂球。球飞行中和可击球时连续切换 zh-CN、en、ja、ko、fr、de、es、pt-BR，144 组动态状态未发现主要区域重叠或越界。每个视口都能继续击中。重点语义检查中文、英文，其余只做覆盖、动态替换和排版核对。[脚本](../../../.qa/shuttle-rally/languages.cjs) · [日志](../../../.qa/shuttle-rally/languages.log) · [原始状态](../../../.qa/shuttle-rally/language-states.json) · [横屏](../../../.qa/shuttle-rally/active568.png) · [竖屏](../../../.qa/shuttle-rally/active390.png) |
| 物理和规则 | `node physics.cjs` 直接调用引擎。2,160 条轨迹覆盖起点、击球高度、球技、精度和目标，检查水平速度单调减小、过网插值、坐标有限、触地停止。另注入 7 条边界轨迹，验证 6.700 与 6.701 米、1.980 与 1.979 米、网高 1.520 与 1.521 米及非发球网前短落点。验证加分至 7 分、非法输入、早挥、低扣改挑和实际短长发球。种子 12345 两遍各 250 场，每遍 1,342,617 步、1,812 分、最长 29 拍，汇总相同。[脚本](../../../.qa/shuttle-rally/physics.cjs) · [日志](../../../.qa/shuttle-rally/release-physics.log) |
| 对手与策略 | `node balance.cjs` 模拟 4 名对手 × 6 种打法 × 25 个种子和 25 次九球练习。种子为 3053 × 1 至 25，策略 0–2 按固定球技回击，3 看对方站位，4 延后 12 步，5 高远和吊球交替。均让出界球落地。最长 57 拍。读数依次是对手、策略、胜场、总得分、玩家出拍数、最长回合、得分原因和对方回球分布。对绒兔连续尝试深扣仅 3/25 胜，交替调动 25/25 胜。高手组策略 3 为 7/25，交替调动 25/25。理想时机下固定打法仍有明显优势，不能由此推断真人胜率。[脚本](../../../.qa/shuttle-rally/balance.cjs) · [日志](../../../.qa/shuttle-rally/release-balance.log) |
| 静态入口和大厅 | file 直开与中文返回已实测。`node lobby.cjs` 用回环 HTTP 子目录，仅在内存清单副本插入本条。进入嵌入页发球返回、入口和美术脚本等待时取消，大厅主文档只请求 1 次。独立页阻塞主脚本显示 68%，故意中断头像请求，点重试后正常加载并返回德语大厅。日志中的 ABORTED 和 FAILED 来自这些操作。公共加载器计 5 项脚本并等待头像解码，统计仅引入一次。[脚本](../../../.qa/shuttle-rally/lobby.cjs) · [日志](../../../.qa/shuttle-rally/release-lobby.log) · [慢加载](../../../.qa/shuttle-rally/slow.png) · [重试](../../../.qa/shuttle-rally/failure.png) |
| 封面 | [封面](cover-play.webp) 为独立 640×427 WebP。下缘 13 行 RGB 中位数 253、239、216，对应 #fdefd8。实际大厅样式约 308×187、174×138、139×104。与定稿同排检查，猫、球拍、飞行方向、球和网带均保留。[桌面](../../../.qa/shuttle-rally/lobby1440.png) · [390](../../../.qa/shuttle-rally/lobby390.png) · [320](../../../.qa/shuttle-rally/lobby320.png) |


## 九维观察和复测

| 维度 | 观察及边界 |
| --- | --- |
| D1 核心玩法 | 三种球路各有作用。离网 3.5 米、高 2.2 米出手的样本里，高远、吊球和扣杀飞行约 1.74、1.11、0.63 个模拟秒。[轨迹](../../../.qa/shuttle-rally/release-physics.log)。自动移动降低入门要求，也少了手动跑位的决策。 |
| D2 手感反馈 | [横向拖动](../../../.qa/shuttle-rally/strike1.png) 有独立瞄点和时机提示。提前一点可缓存，过早会挥空。短横屏右侧拖向底线的空间比桌面紧。 |
| D3 引导 | 发球虚线、点按提示、出界叉号和判分原因便于理解。[帮助](../../../.qa/shuttle-rally/help568de.png) 说明体力和低点处理。未测陌生玩家是否会主动尝试拖动。 |
| D4 平衡 | 早期模拟连续高远超过 120 拍。加入移动和挥拍耗力、连续多拍控球误差、高手对重复打法预判。调低高手对重复高远一律吊球的倾向后重跑，高手组策略 0 可观察到三类回球。[复测](../../../.qa/shuttle-rally/release-balance.log)。理想时机时前后场交替很强，后两轮实际难度和顺序仍需真人样本。 |
| D5 完成度 | 练习、全部友谊对手、四轮晋级与失败重试走通。[流程](../../../.qa/shuttle-rally/release-mouse.log)。同一浏览器仅一份当前比赛，不保留多个并行赛程。 |
| D6 持续体验 | 网前型和快攻型分别要求回位和反应，[短横屏实战](../../../.qa/shuttle-rally/friends.log) 两场节奏差别明显。练习次序固定，长线目标为练习纪录和夺冠次数。 |
| D7 美术 | [实机](../../../.qa/shuttle-rally/mousecup0hit.png) 以手绘头像和独立关节绘制跑动、抬臂、跳起、随挥，拍面跟击球位置。已修正头像相邻残边、底线透视和判分时练习靶提前切换。小屏上球员衣料细节较弱，网宽采用示意透视。 |
| D9 稳定 | 判分即存，去掉离页重复写入，避免覆盖更新的存档。减少动效分支曾可能停在上一分，已在阶段切换时使绘制状态失效并验证 [下一球](../../../.qa/shuttle-rally/reduced-next.png)。无存储时只保留本页，未验证多页同时比赛的同步。 |
| D10 可达与语言 | 初次短屏检查中暂停页多出 12 px。重打和选赛并排，横屏说明分栏，[复测](../../../.qa/shuttle-rally/release-matrix.log) 通过。时机同时用球旁圆环、文字和游标表示。未做读屏通关或全语言母语审校。 |

## 美术与未验项

内置 imagegen 生成 [六个球员头像](heads.webp) 和 [独立大厅图](cover-play.webp)，Chrome 画布转换 WebP。[导出脚本](../../../.qa/shuttle-rally/export.cjs) · [头像原图](../../../.qa/shuttle-rally/heads.png) · [头像完整提示](../../../.qa/shuttle-rally/heads.txt) · [封面原图](../../../.qa/shuttle-rally/cover-play.png) · [封面完整提示](../../../.qa/shuttle-rally/cover.txt)。封面构图取自第一轮击球，笔触和纸色参照 [滑行邮差](../glide-post/cover-featured.webp)。[其余美术与动作](art.js) 用 Canvas 绘制。

未验实体手机、多设备实际帧率、低端机、Safari、Firefox、系统强制回收进程、线上统计和长期平衡。公共清单登记、字体子集、正式排序、搜索和线上验收由集成人处理。测试脚本写在仓库外，不随游戏发布。

