# 沙滩城堡 · 第四辑 09

开发验收日期 2026-12-16。版本 1.0，开发起点 13e98809bfa7ad4eb19cfd03239237920e6338e2，目录新增未提交。[入口](index.html) · [建议登记对象](catalog-entry.json) · [运行文件 SHA-256](../../../.qa/sandcastle-bay/hashes.txt) · [证据目录](../../../.qa/sandcastle-bay/)

策略类，面向想在一两分钟内试验筑墙、引流的玩家。纯静态相对路径，file 与 HTTP 可玩。采用公共加载器、八语、返回和统计脚本，无音乐。大厅的正式登记、字库、统一评分和海报由集成会话负责。

## 复现玩法

1. 直接进入第一关。选沙墙，沿虚线从第 4 列第 6 行拖到第 8 列第 6 行。以下行列从 1 起算，最上方海面也算一行。点眼睛看峰值水深、可能倒塌的墙和预计剩余耐久。可以直接修改，再点眼睛重算。
2. 点「迎浪」。蓝箭头表示入水口。旗底三格进水超过浅水阈值会持续减耐久。浪退后能看到水迹、失守缺口、沉积的沙堆和墙上余高条。第二波不再补墙可带约 98 点耐久通关。若两波都空场，第一波剩约 40，第二波失败。
3. 一次拖动算一次撤销。点墙加一层，墙高超过 1.2 后不可再堆。挖沟在空地回收一份筑墙用沙，铲除建筑不返资源。斜纹软沙只能挖。两格范围内的塔降低冲刷，贝壳、石块、湿沙三选一分别侧重抗蚀、综合防护与加高。塔在本波开头确定作用范围，倒塌后下一波失效。每次非终局退潮补墙、铲子各一份，贝壳和湿沙交替补充。
4. 关卡按钮可任选 24 个挑战，分关存档。失败后可清除本波操作重试，也能清空全关。分数为剩余耐久乘 10 四舍五入，加每波 100 分，再加最多 240 分的节用奖励，每次有效建造或挖掘扣 8 分，奖励最低 0。赢后记录各关最佳。
5. 自由沙盘在关卡弹窗底部。用料和耐久不限，点波次按钮换入水口和 0.65、1、1.35 倍强度。沙盘可无限试浪，无胜负排行榜。1–6 选工具，Tab 聚焦棋盘后方向键定位，Enter 或空格施工，Z 撤销，P 预演，Esc 暂停或关闭。正常一波 4.5 秒，3 倍约 1.5 秒。
6. 本地键 `boopland:sandcastle-bay:v1`。每波底图、本波手势和播放步数分开保存，刷新重演至记录的位置并暂停。完成施工、开始或结束一波、暂停、切关、pagehide 等时机写入，不承诺浏览器进程崩溃时保留最后一帧。沙盘单波超过 300 组动作会合并底图并清空撤销栈。校验失败回到新局，存储禁用时仅本页可玩。file 与 HTTP 的存储来源不同。

### 第 24 关的可复验路线

[plans.json](../../../.qa/sandcastle-bay/plans.json) 中第 24 项的 steps 每行是一波。每个二元组为格号和工具号，格号从左上角 0 开始逐行递增，每行 11 格。工具 0 至 5 依次为墙、铲、塔、贝壳、石块、湿沙。

| 波 | 按顺序施工 | 浪退后显示耐久 |
| --- | --- | --- |
| 1 | 49 塔，48 和 50 筑墙，48 加石，50 加贝，80 筑墙，71 和 70 挖沟，50 和 80 加高 | 94 |
| 2 | 84 筑墙，72 挖沟，48 加高 | 90 |
| 3 | 70 挖沟，50 和 84 加高 | 82 |
| 4 | 71 挖沟 | 80 |
| 5 | 72 挖沟 | 78 |
| 6 | 69 挖沟 | 74 |

实测 1423 分。界面生命向上取整，计分使用未取整耐久。[末关预演](../../../.qa/sandcastle-bay/mouse-forecast.png) · [触屏结算](../../../.qa/sandcastle-bay/touch-win24.png)

## 测试方法与结果

本机 Windows，Node 24.15.0，Playwright Core 1.66.0，本机无头 Chrome 158.0.8127.108。脚本通过 [util.cjs](../../../.qa/sandcastle-bay/util.cjs) 使用本机 Chrome 和 `../p4art/node_modules`，仅在回环地址监听随机端口。浏览器自动操作由脚本执行，无真人试玩或实体手机测试。

| 范围 | 方法和结果 |
| --- | --- |
| 正常 UI 全关 | [all.cjs](../../../.qa/sandcastle-bay/all.cjs) 各连续跑 24 关。先不建造至失败，点结算重建，然后按预先求得的布局逐格选工具施工，点迎浪直至获胜并进入下一关。[HTTP 鼠标 1280×720](../../../.qa/sandcastle-bay/mouse.json) 和 [file 触摸 390×844](../../../.qa/sandcastle-bay/touch.json) 逐关生命、得分相同。每种输入 87 波通关、69 波失败路线，24 胜 24 负。无改存档、时钟或内部状态。最终版用 [final.cjs](../../../.qa/sandcastle-bay/final.cjs) 分段重跑，逐项对比 [鼠标结果](../../../.qa/sandcastle-bay/mouse-final.json) 和 [触摸结果](../../../.qa/sandcastle-bay/touch-final.json)，全部一致。 |
| 交互与恢复 | [demo.cjs](../../../.qa/sandcastle-bay/demo.cjs) 正常鼠标拖五格、撤销、六工具、预演、暂停刷新恢复、沙盘换向与强度、换关、重建、只重试失败波、刷新最佳、结算返回，读档旁证。实测截图包括 [施工](../../../.qa/sandcastle-bay/built.png)、[分流](../../../.qa/sandcastle-bay/impact.png)、[退潮](../../../.qa/sandcastle-bay/ebb.png)、[沙盘](../../../.qa/sandcastle-bay/sandbox.png)。重试后以 797 分获胜。 |
| 输入与布局 | [matrix.cjs](../../../.qa/sandcastle-bay/matrix.cjs) 对 zh-CN、en、ja、ko、fr、de、es、pt-BR 各测 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。检查标题语言、链接传参、页面滚动、棋盘比例、工具提示、预演、手册、关卡、暂停和重建对话框。[72 组](../../../.qa/sandcastle-bay/matrix.json) 自动检查异常 0。另用 [results.cjs](../../../.qa/sandcastle-bay/results.cjs) 逐语正常触摸完成首关胜负，复查 320×568 与 568×320 的 [32 组结算](../../../.qa/sandcastle-bay/results.json)，按钮和弹窗外框均在视口内。手册和短屏弹窗内容可内部滚动。[小竖屏](../../../.qa/sandcastle-bay/view320.png) · [短横屏](../../../.qa/sandcastle-bay/view568.png) · [平板](../../../.qa/sandcastle-bay/view768.png) · [桌面](../../../.qa/sandcastle-bay/view1280.png) |
| 分支与故障注入 | [branches.cjs](../../../.qa/sandcastle-bay/branches.cjs) 用 CDP 触摸事件拖动，验证撤销及旗格拒绝施工，竖转横后开浪，横转竖暂停，刷新恢复第 80 步。另页调用公共语言 API 切法语，状态保留。注入四份破损数据、禁用 localStorage 均可开局。键盘在减少动态效果下能筑墙撤销、建塔和预演。[分支日志](../../../.qa/sandcastle-bay/branches.json) · [旋转](../../../.qa/sandcastle-bay/turn.png) · [存储受限](../../../.qa/sandcastle-bay/no-storage.png) |
| 大厅与加载 | [lobby.cjs](../../../.qa/sandcastle-bay/lobby.cjs) 只在浏览器拦截 gamelist.js 响应临时置首，未写公共文件。中文搜索进入，分别挂起入口、挂起旗图、正常开局后返回，搜索保留，前进后退，清单请求合计一次。德语注入图片加载失败后重试返回，法语慢加载中返回，日语 file 返回。[记录](../../../.qa/sandcastle-bay/lobby.json) · [失败](../../../.qa/sandcastle-bay/loader-failed.png) · [慢加载](../../../.qa/sandcastle-bay/slow.png)。实际排序、线上统计及部署未测。 |
| 逻辑模拟 | [physics.cjs](../../../.qa/sandcastle-bay/physics.cjs) 通过 Node 加载同一引擎，逐关重演和空场对照，再用固定种子 42123 连跑 1,200 波沙盘。总计 244,080 步，26,295 次施工检查，19,203 次拒绝操作均无状态变化。逐步检查水深、载沙、沙床、墙高与资源范围。水量、水沙系统中的沙量、冲刷搬运差的最大绝对误差分别为 2.08×10⁻¹² 以内、1.14×10⁻¹³ 以内、9.06×10⁻¹⁴ 以内。[逐关日志](../../../.qa/sandcastle-bay/physics.json) |
| 连续运行 | [stability.cjs](../../../.qa/sandcastle-bay/stability.cjs) 浏览器 78.572 秒，沙盘换向连跑 35 波并重建 10 次。[日志](../../../.qa/sandcastle-bay/stability.json)。无头模式下 CDP frozen 和新标签未产生实际隐藏事件。另用 [visibility.cjs](../../../.qa/sandcastle-bay/visibility.cjs) 注入 hidden 与 visibilitychange 验证暂停，第 48 步保持后正常进入第二波，[事件记录](../../../.qa/sandcastle-bay/visibility.json)。未实测实体设备锁屏。 |
| 帧间隔 | [perf.cjs](../../../.qa/sandcastle-bay/perf.cjs) 第 24 关正常施工后监测首波 requestAnimationFrame，1280×720 和 390×844 分别约 4.507 和 4.500 秒，两者 P95 间隔 7.0 ms。[数据](../../../.qa/sandcastle-bay/perf.json)。这是主机浏览器回调间隔，水体固定 40 步/秒，不代表手机帧率。 |

## v2.2 九维证据及不足

| 维度 | 观察与边界 |
| --- | --- |
| D1 核心 | [对照模拟](../../../.qa/sandcastle-bay/compare.json) 第 11 关，先在第 6 行筑横墙，后续不补，残余 7.48。往旗边移一行遇到软沙，第三波失守。第 18 关简易墙第一波仅余 15.3，比空场 28.66 更差。布局确实可将水导向旗座。 |
| D2 手感 | [五格拖动](../../../.qa/sandcastle-bay/branches.json) 支持跳格插值和整笔撤销。短横屏格宽约 24px，精细点选仍需留心。零间隔 CDP 瞬移拖动后立刻旋屏曾出现 pointerup 无 click，分段正常节奏重测通过，未证实真机表现。 |
| D3 引导 | [开局虚线](../../../.qa/sandcastle-bay/view1280.png)、[预演峰值](../../../.qa/sandcastle-bay/project.png)、[说明](../../../.qa/sandcastle-bay/zh-CN-help.png) 提供目标与建造反馈。预演用整波最大水深，无法单靠颜色判断各处峰值出现顺序。 |
| D4 难度 | [24 关解法](../../../.qa/sandcastle-bay/plans.json) 与空场对照均复验。前段多种布局能满耐久通过，后段软沙限制和侧浪提高要求。解法由程序筛选，不代表新手难度或全局最优。 |
| D5 流程 | [失败](../../../.qa/sandcastle-bay/mouse-lost.png)、[重试脚本](../../../.qa/sandcastle-bay/demo.cjs)、[最终胜利](../../../.qa/sandcastle-bay/mouse-win24.png) 覆盖重试、重建和最佳。关卡全开放，单关只有一个当前布局，未做多存档槽。 |
| D6 深度 | [沙盘](../../../.qa/sandcastle-bay/sandbox-ebb.png) 能自选入水口和强度，侵蚀、冲积与补给决定后续建设。固定潮序适合复盘，重复攻略后存在一排墙配后沟的常用方案。 |
| D7 美术 | 内置 imagegen 原创透明封面和九格图集，[原始提示词](../../../.qa/sandcastle-bay/art.md) · [原封面](../../../.qa/sandcastle-bay/cover.png) · [图集](../../../.qa/sandcastle-bay/sheet.png) · [导出脚本](../../../.qa/sandcastle-bay/art.cjs)。[640px 透明封面](cover-play.webp) 底部留透明，登记色 #fcf2df。[桌面 308px](../../../.qa/sandcastle-bay/lobby-1440.png)、[手机 174px](../../../.qa/sandcastle-bay/lobby-390.png)、[139px](../../../.qa/sandcastle-bay/lobby-320.png) 与首屏定稿并排，浪、蟹、壳与红旗完整。小屏下塔身加固件较小。 |
| D9 性能与可靠性 | [守恒](../../../.qa/sandcastle-bay/physics.json) 与 [连续操作](../../../.qa/sandcastle-bay/stability.json) 未见数值发散。采用 11×9 邻格惯性流量模型，显式计入入流、渗流及开放边界排水，泥沙随通量搬运并沉积或流出。守恒仅针对每波模拟过程，手工施工与拆除另算。没有做真实海岸水动力学标定。 |
| D10 适配 | [布局记录](../../../.qa/sandcastle-bay/matrix.json) 与 [键盘预演](../../../.qa/sandcastle-bay/keyboard.png) 验证一屏、键盘和多语言。非母语人工校对、读屏器、超大字体、iOS Safari、真实 Android 与线上环境均待验证。 |

声音按要求排除。此处只交九维证据，统一评分由主会话处理。

## 复跑

```powershell
Set-Location D:/boopland/.qa/sandcastle-bay
node plan.cjs
node physics.cjs
node compare.cjs
node all.cjs
node all.cjs touch
node final.cjs
node matrix.cjs
node demo.cjs
node branches.cjs
node lobby.cjs
node perf.cjs
node stability.cjs
node visibility.cjs
node results.cjs
```
