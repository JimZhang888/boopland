# 纸偶杂耍 · 2026-12-16 升级验收

基于 `d956085` 的工作区改动，入口 [index.html](./index.html)。旧大厅分 78.3，旧四维记录指出内容变化集中。此处只列观察，统一复评和大厅登记由集成人完成。名称、路径、封面 [cover-art-v2.webp](./cover-art-v2.webp) 与卡色 `#fdeed8` 沿用。新版八语简介在 [upgrade-entry.json](./upgrade-entry.json)，其中基础 description 也用于大厅 zh-CN。未动公共文件，未部署。

## 前后变化及复现

原版从一只花球开始，左右点按，接到第 4、12 次各加一球，连击递增，三次漏接结束。现在“自由演出 → 经典三球”保留这个流程和原计分。左右翻页可选混合杂耍，先加飘落的丝巾，再加会回返的飞环。两组分别记录最高分和最长连击。面向喜欢短局动作、双手协调练习的玩家。分幕挑战可任选、重试或按顺序演完，设计为每幕约十几秒。练习不限失误，不改正式纪录。

- 圈外线预告落点，实线亮起后点舞台同侧、下方左右手或 ← →。圈心双线代表正中。提前最多 130 ms 可接，圈内窗口为 320–430 ms。按下先占住这一件道具，松手平抛，按住约 175 ms 也会自动抛出。每根手指独立认领，取消后清除按压态。
- 接时上滑或按同侧 ↥，键盘左 A 右 D。高抛延长滞空，飞环由回原手改为换手。双折线标出上次高抛的道具。虚线与飞行使用同一轨迹函数。新球、再抛及掉落重发都预查同手已安排的接取窗口，有冲突时延长新轨迹。同手前一个窗口结束到下一个亮圈至少留 230 ms。
- 接到指定数量时检查花样。通关得一星，零漏和至少六成正中各加一星。经典以外的额外分为正中 +2、飞环换手 +2、左右相隔不超过 0.3 秒的双接 +5、同件先高再平 +4。双接后两只普通球在第五幕会重新对齐。练习可选停球、0.7 倍、原速，同一幕可练到熟悉再切回挑战。
- 暂停或 Esc 可继续、重开、换节目。自由演出和练习可从暂停主动谢幕。离开页面或长帧超过 350 ms 会暂停，恢复时不追赶后台时间。页面只保存成绩，不跨刷新续接半局。原存储键 `boopland.paper-juggler.best.v1` 继续读取并保留最高分，新档 `boopland.paper-juggler.shows.v2` 分开保存节目纪录和星数。
- 复用原纸偶、花球、关节袖口及纸色，新增手绘 SVG 飞环、丝巾、旋转、手腕下压回弹、随落点倾身、抛接提示和星章。开场摆动与星章动画响应减少动态效果。加载器登记五项外部脚本并等待角色和球图，沿用共享统计、语言与返回。无音乐。

## 浏览器正常界面实测

Windows 11 Pro，本机 Chrome 158.0.8127.108，无头浏览器，Playwright Core，随机 127.0.0.1 端口。以下是浏览器自动化和模拟触控，无真人或实体手机样本。测试目录位于 [本机证据目录](../../../.qa/upgrade17/paper-juggler/)，脚本在该目录用 Node 24 运行，通用启动见 [base.cjs](../../../.qa/upgrade17/paper-juggler/base.cjs)。页面脚本与存档未注入通关状态。

[show.cjs](../../../.qa/upgrade17/paper-juggler/show.cjs) 从新上下文开始，根据可见按键双线和掌心最近的 SVG 道具选择正常鼠标或键盘操作，未读引擎对象、改时钟或改档。用时 107.393 秒含截图与刷新，全部通过并重新读出八幕星章。最终一轮 23/24 星，第七幕有一次漏接。[逐接日志](../../../.qa/upgrade17/paper-juggler/final-show.log) · [开场](../../../.qa/upgrade17/paper-juggler/desktop.png) · [第七幕](../../../.qa/upgrade17/paper-juggler/live-7-2.png) · [压轴](../../../.qa/upgrade17/paper-juggler/live-8-7.png) · [结算](../../../.qa/upgrade17/paper-juggler/result-8.png)

| 幕 | 复现策略 | 该轮结果 |
|---|---|---|
| 花球开场 | 左右轮换 6 接 | 33 分，6 连 |
| 摘星 | 8 次高抛，目标 3 次 | 52 分，8 连 |
| 回旋环 | 高抛 9 次换手，目标 3 次 | 81 分，9 连 |
| 丝巾与球 | 看圈心用方向键，12 接至少正中 4 次 | 107 分，12 连 |
| 镜中双影 | 左右快速点按，平抛同步 | 132 分，6 组双接 |
| 一高一低 | 分别记住球与丝巾上次的高度，下次反过来 | 200 分，8 组高低 |
| 三色换手 | 只有飞环用 A/D，其他用方向键 | 211 分，最长 17 连，6 次换手 |
| 压轴连舞 | 三件道具各自交替高低，24 接 | 434 分，12 组高低，24 正中 |

[触控脚本](../../../.qa/upgrade17/paper-juggler/touch.cjs) 和 [日志](../../../.qa/upgrade17/paper-juggler/final-touch.log) 覆盖新档、390×844 暂停后转 844×390、横屏首接、回竖屏点舞台、帮助、过关、漏三次、重试、4 次上滑和 4 次轻触、两种触点顺序共 6 组双接，以及停球等待和触点取消。耗时 47.316 秒。复测修复了最后一次舞台触摸透传到结算菜单的问题。[转屏](../../../.qa/upgrade17/paper-juggler/touch-rotate.png) · [双接](../../../.qa/upgrade17/paper-juggler/touch-pair-ready.png) · [触屏结算](../../../.qa/upgrade17/paper-juggler/touch-win.png) · [漏接](../../../.qa/upgrade17/paper-juggler/touch-lose.png)

[自由演出脚本](../../../.qa/upgrade17/paper-juggler/free.cjs) 从新档鼠标失败和重试开始，两组各 24 连后放手到自然结束，经典 300 分、混合 305 分，刷新分别保留。共 53.746 秒。各局前 17.5 秒另用只读 requestAnimationFrame 采样，经典 2501、混合 2511 个间隔，中位均约 6.9 ms，P95 均约 7.1 ms，最大分别 34.9、48.7 ms。包括截图开销，帧回调间隔不能直接代表绘制耗时。[日志](../../../.qa/upgrade17/paper-juggler/free.log) · [混合演出](../../../.qa/upgrade17/paper-juggler/mixed-20.png)

## 模拟、注入与边界

- [引擎测试](./engine.test.cjs) 使用 `node --test games/paper-juggler/engine.test.cjs`。保留全部 5 个旧用例并新增 5 个，10/10 通过。15、24、30、60、90、120、144 Hz 固定步长各解 8 幕，56 次均三星。种子 7731 的 5 组混合练习共 30000 步，包括失误重发，逐步断言同手窗口间隔。另测重复占用、过早点按、换手、高低连抛和只平抛未完成目标。[日志](../../../.qa/upgrade17/paper-juggler/engine.log)
- [浏览器限帧脚本](../../../.qa/upgrade17/paper-juggler/cadence.cjs) 注入回调节流，使用真实墙钟，前 1.15 秒观察球位置更新约 15.1、30.0、60.1、119.9 次/秒。第五幕每档都用键盘完成 12 连、6 组双接，正中次数有差异。[日志](../../../.qa/upgrade17/paper-juggler/cadence.log)
- [布局脚本](../../../.qa/upgrade17/paper-juggler/matrix.cjs) 用 DOM 点击和共享语言 API 轮换八语，检查开场、各节目、练习、自由、演出、帮助、暂停、重试和返回链接。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 共 72 组，未检测到页面溢出或按钮中心被挡。最小开场舞台高 123 px，游玩 156 px。[明细](../../../.qa/upgrade17/paper-juggler/matrix.json) · [日志](../../../.qa/upgrade17/paper-juggler/matrix.log) · [法语](../../../.qa/upgrade17/paper-juggler/matrix-320-fr.png) · [德语](../../../.qa/upgrade17/paper-juggler/matrix-568-de.png)
- [边界脚本](../../../.qa/upgrade17/paper-juggler/edges.cjs) 模拟减少动态效果、键盘长按、注入 blur 暂停，检查两种小屏八语结算，并通过 DOM 按钮快速重启暂停 100 次，剩一套舞台和角色。[日志](../../../.qa/upgrade17/paper-juggler/edges.log) · [中文结算](../../../.qa/upgrade17/paper-juggler/final-zh-CN-320.png) · [法语结算](../../../.qa/upgrade17/paper-juggler/final-fr-568.png)
- [生命周期脚本](../../../.qa/upgrade17/paper-juggler/lifecycle.cjs) 通过 file 打开日文版并实际接球、返回。HTTP 注入旧分 676 与坏 JSON 后，经典仍为 676，连击另记 1。非法字段回退，模拟存储拒绝能在当前页面保持 1 分纪录。第二页通过共享 API 改德语后首局连击仍在。大厅按中文搜索，分别延迟入口和角色图，观察 0% 与 92% 时取消。拦截球图后显示失败，解除拦截、重试、开局返回，搜索保留，大厅文档请求一次，随后前进后退通过。[日志](../../../.qa/upgrade17/paper-juggler/lifecycle.log) · [大厅](../../../.qa/upgrade17/paper-juggler/lobby.png) · [慢加载](../../../.qa/upgrade17/paper-juggler/slow-jester.webp.png) · [失败重试](../../../.qa/upgrade17/paper-juggler/retry.png)

## 九维观察及限制

| 维度 | 观察和边界 |
|---|---|
| D1 核心 | [飞环与组合](../../../.qa/upgrade17/paper-juggler/final-show.log) 改变落手和飞行时间。仍是左右两区的时机玩法，无自由瞄准。 |
| D2 手感 | [双指、上滑、重试](../../../.qa/upgrade17/paper-juggler/final-touch.log) 能独立识别。上滑需在认领后的短窗口内完成，慢滑可用独立高抛键替代。 |
| D3 引导 | [帮助](../../../.qa/upgrade17/paper-juggler/touch-help.png) 与逐幕短提示说明动作。多件道具的高低顺序仍需跟踪，未做真人首次理解研究。 |
| D4 平衡 | [引擎求解](../../../.qa/upgrade17/paper-juggler/engine.log) 与 [正常过关](../../../.qa/upgrade17/paper-juggler/final-show.log) 支持可解性。随机压力只用一个固定种子，未测人群通关率。 |
| D5 流程 | [自由局自然结束](../../../.qa/upgrade17/paper-juggler/free.log)、重试与八幕完成通过。短局离页不保存半局。 |
| D6 深度 | [第八幕](../../../.qa/upgrade17/paper-juggler/result-8.png) 综合了道具、正中与高低，另有双自由纪录。八幕固定编排，无长期随机关卡。 |
| D7 美术 | [纸偶演出](../../../.qa/upgrade17/paper-juggler/mixed-20.png) 有袖臂、手腕和躯干联动。沿用原图笑脸，表情固定，三件道具在空中偶有短暂交叠。 |
| D9 稳定 | [帧采样](../../../.qa/upgrade17/paper-juggler/free.log) 和 [故障恢复](../../../.qa/upgrade17/paper-juggler/lifecycle.log) 仅覆盖本次环境。未做长时间内存剖析、低端机、线上统计或 15 秒超时实测。 |
| D10 适配 | [布局明细](../../../.qa/upgrade17/paper-juggler/matrix.json) 与 [双指](../../../.qa/upgrade17/paper-juggler/final-touch.log) 覆盖九视口八语。中英文核对主要语义，其余六语核对覆盖与布局，未请母语校审。短屏帮助面板可内滚。未测实体手机、iOS Safari、其他浏览器、真实异形屏安全区、系统级放大与读屏。 |

测试过程中修复了纸纹资源相对地址和触摸结束透传。早期以选择器轮询等待短暂亮圈会错过时机，主流程改按帧观察可见提示。QA 目录中的 `show.log`、`touch.log` 是早期轮次，以上以 `final-show.log`、`final-touch.log` 为准。复测时可用同目录的 `node show.cjs`、`node touch.cjs` 等，Chrome 与 playwright-core 的本机路径见 base.cjs。真实时间自动化受并发负载影响，星数与帧间隔可能波动。
