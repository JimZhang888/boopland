# 角隅拼棋 · 2026-12-16 升级验收

基于 `1c78f0c` 的本地未提交工作区，保留大厅路径、标题、`cover-art-v2.webp` 和纸色 `#fdedd0`。新简介在 [upgrade-entry.json](upgrade-entry.json)，由主会话合并并复评。旧大厅 v1 基础 87.5，传统棋类调整后 85.5。本文不另行设分。历史 README 和 test-artifacts 反映旧版。

## 玩法和复现

- 原有 14×14 棋盘、每方 21 块共 89 格、两个星位、单局及三局轮换先手、面积计分、自动跳过、悔棋、键盘和存档保留。首块盖自己的星，随后同色只角接。对手可以贴边。双方都无步时余格少者胜。三局总分相同比累计余格。
- 新对弈可选方格纸、曲水、石庭、信笺。后三种增加 12、20、24 个中心对称的禁入格，可从缩略图预判通道。方格纸完全保留原版地形。保留木桌与绿蓝拼板材质，新增原创铅笔角色、角接图例、手绘障碍和选块转动。没有音频改动。
- 选块后点绿色实心圆，反复点同一角尝试不同摆法。拖动可精确定位，旋转和镜像以当前实心定位点为轴。橙色标出接角，叉号标出重叠或贴边。斜线块暂无合法步。「换落点」枚举该块所有合法位置和方向，预览须确认才落子。棋盘聚焦后方向键定位，R/F 变换，方括号换块，H 提示，Enter 或空格落子，U 撤销。
- 「可达格」统计剩余拼板下一手能覆盖的格子并集，点按显示浅绿范围。「活角」统计其中可作连接点的格子。箭头比较预览前后，尚未计对手回应。复盘可换局、拖进度、前后单步或跳到己方可达格降幅最大的一手。斜线标出失去的空格。该指标可能在终局最大，不能据此判定失误。
- 轻松档偏随机，标准档偏大块、中心和延展，进阶档从候选中再比较双方可达格、能用的块和角，双方选择均少时限节点做完整搜索。超出预算回退启发式。原规则下无新增特权。
- 从新对弈或上栏打开「残局课」。12 题均由正常对局历史重放，蓝方已无步，目标为绿色还能补的最大面积。第 3 课先放 Y5 只得 5 格。终局点查看棋盘、撤销，换 Z4 再接 P5 得 9 格。「提示」只预览最优下一步，已无达标路径时提示回退。课程与对局分别保存，可切换、重试、逐手回看。
- `boopland-corner-polyomino-v1` 增加可选 map，缺失按方格纸重放。课程键另加 `-lessons`，每题独立重放并校验通关记录。暂停、打开弹窗、复盘和页面隐藏都停止 AI 调度。关闭弹窗或恢复可见后继续。禁用存储可在当前页面游玩。

## 本地复验

Windows 11 专业版，Node 24.15.0，本机无头 Google Chrome 158.0.8127.108。自动化使用同一时间一个浏览器、单页顺序操作。以下证据在工作区专用目录，未纳入游戏运行依赖。UI 重跑的新局使用当时种子，结果可变化。

```powershell
Set-Location D:/boopland/boopland/games/corner-polyomino
$qa = 'D:/boopland/.qa/upgrade88/corner-polyomino'
$env:CORNER_ARTIFACTS = "$qa/legacy"
node --test engine.test.js
node browser.test.cjs
node "$qa/run.cjs"
node "$qa/extra.cjs"
node "$qa/compare.cjs"
```

- **正常界面操作**　[Playwright 脚本](../../../.qa/upgrade88/corner-polyomino/run.cjs) 使用指定 playwright-core 和随机回环端口。[主报告](../../../.qa/upgrade88/corner-polyomino/report.json) 记录本次 61949 端口、连续 29.176 秒、完整走子、语言和布局。鼠标从新档在曲水标准档先下 I1，交替使用默认预览和换落点，无提示，种子 2062946697，23 手，余格 58 / 19。清空本轮隔离测试源后，模拟触控从新档在信笺轻松档选 F5、旋转镜像，后续使用提示，种子 2062955628，23 手，余格 18 / 64。两局均正常终局、核对复盘峰值跳转并重开。另用触控通过提示和确认逐课完成 12 题，共 38 手，覆盖失败、重试、旋屏、课中刷新、切回原对局和终局撤销。没有注入通关状态。
- **原测试与补查**　[file 入口 18 项](../../../.qa/upgrade88/corner-polyomino/legacy/browser-report.json) 包含三局进阶对弈，用提示及落子控件走完，验证各局先手、复盘切换和撤销。旧脚本的部分下拉框选择、立即撤销和局面注入使用 CDP 脚本。新增 [补充检查](../../../.qa/upgrade88/corner-polyomino/extra.cjs) 和 [报告](../../../.qa/upgrade88/corner-polyomino/extra.json) 包含重复点角、第三课两种选择、八语言下 320×568 与 568×320 的设置、课程、复盘和结果，共 64 组界面检查。
- **引擎**　[27 项通过](../../../.qa/upgrade88/corner-polyomino/engine.txt)。保留旧 24 项。新增地图对称性、非法数据、三档 × 四图 × 双先手共 24 局，抽样独立枚举合法步与可达格，逐个跳过核对无步。12 题全部用另一套全盘扫描和递归求最大面积，与引擎解及目标逐题比对。报告首两行含各局结果和完整解。另有 [对照脚本](../../../.qa/upgrade88/corner-polyomino/compare.cjs) 与 [24 局结果](../../../.qa/upgrade88/corner-polyomino/compare.json)。
- **注入和故障模拟**　旧档由合规的两手 v1 数据构造。移除 map 后续局，余格 88 / 87，保存补回 map=0，撤销回开局。另测损坏主档、坏课程、存储拒读和写入抛错。模拟 visibilitychange 期间等待 780 ms 无 AI 回复，恢复后走一步。主报告还包括大厅搜索、入口和脚本分别延迟时返回、开局后返回、前进后退、独立 HTTP 日文返回。强制主脚本一次 503 测重试，故障单列，其余脚本及资源错误为零。见 [慢加载](../../../.qa/upgrade88/corner-polyomino/slow.png)、[重试](../../../.qa/upgrade88/corner-polyomino/retry.png)。

## 九维观察与限制

| 维度 | 实测与边界 |
| --- | --- |
| D1 核心 | 第 3 课同一位置，先摆大块和先搭桥相差 4 格。[失败局面](../../../.qa/upgrade88/corner-polyomino/fr-result-dialog-568.png)与补充报告可复验。仅覆盖这类选择，无真实玩家偏好数据。 |
| D2 操作 | [同一角换摆法](../../../.qa/upgrade88/corner-polyomino/snap.png)、[非法预览](../../../.qa/upgrade88/corner-polyomino/invalid.png)、撤销和旋转均检查。短横屏单格约 13 CSS 像素，可用换落点按钮绕开精确点格。 |
| D3 引导 | [开局](../../../.qa/upgrade88/corner-polyomino/start-touch.png)、[课程卡](../../../.qa/upgrade88/corner-polyomino/courses.png)、[范围](../../../.qa/upgrade88/corner-polyomino/space.png)分别说明目标、战术和后果。短屏收起部分说明，详细规则需点问号。 |
| D4 公平 | [引擎交叉验证](../../../.qa/upgrade88/corner-polyomino/engine.txt)覆盖全部题的目标。方格纸固定四种子各交换先手，以标准档为对照，轻松、标准、进阶各 8 局分别得 1、5、7 分。样本小，不能代表长期胜率或证明地图绝对均衡。 |
| D5 流程 | [单局结算](../../../.qa/upgrade88/corner-polyomino/mouse-end.png)、[课程收束](../../../.qa/upgrade88/corner-polyomino/complete.png)、[三局复盘](../../../.qa/upgrade88/corner-polyomino/legacy/series-review.png)及两套存档均验过。新对局会替换旧手记，不提供云同步。 |
| D6 深度 | [信笺实战](../../../.qa/upgrade88/corner-polyomino/touch-play.png)与[曲水复盘](../../../.qa/upgrade88/corner-polyomino/mouse-review.png)体现通道和角的取舍。12 题可重复练习，固定题库，均为蓝方已停手的单方残局。 |
| D7 美术 | [桌面](../../../.qa/upgrade88/corner-polyomino/zh-CN-1280.png)、[小屏](../../../.qa/upgrade88/corner-polyomino/zh-CN-320.png)和[课程](../../../.qa/upgrade88/corner-polyomino/lesson9.png)沿用实物纸纹、木桌和拼板。纸纹在本地样式中用显式相对路径。铅笔角色主要以摆动提示回合，小屏文字与棋格优先。 |
| D9 稳定性 | 见主报告和 [Node 计时](../../../.qa/upgrade88/corner-polyomino/compare.json)。进阶 127 次决策中位 11.47 ms，P95 36.56 ms，最大 208.15 ms。进阶搜索在主线程，忙时可能短暂停顿。未做低端实体机长时间压力、内存泄漏或帧率测量。 |
| D10 适配 | 9 视口 × 8 语言的 72 组进行中检查无页面溢出或按钮中心遮挡。[短横屏结算](../../../.qa/upgrade88/corner-polyomino/fr-result-dialog-568.png)保留操作区。小屏长说明和课程列表允许弹窗内滚动，部分按钮小于 44 px。中英语义已核，日、韩、法、德、西、巴葡做文案覆盖、占位符与布局检查，未经母语审校。 |

CSS 视口为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。验收期间修复了短屏动线、托盘自动排布遮住换落点、纸纹解析路径及旧测试换页竞态。使用键鼠事件、Chrome 模拟触控与截图检查，未由实体手机或独立新手实玩。未测 Safari、Firefox、读屏、放大字体、真实后台切换、多标签存档冲突、线上统计入库和部署。D8 不计。
