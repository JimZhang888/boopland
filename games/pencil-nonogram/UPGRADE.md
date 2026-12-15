# 铅笔数织 · 升级与复验记录

2026-12-16，独立会话 08。基线 `700f28e`，本目录工作树未提交。历史大厅 84.5，旧评指出固定图案的复玩变化有限。本记录按 v2.2 的九个维度提供证据，统一复评和大厅登记由主会话负责。本次未改公共文件。保留入口、游戏名、定稿封面 `cover-art-v2.webp`、底色 `#fdf2e1` 和原静音体验。

## 玩什么

- 喜欢数织或像素画的玩家可以随时挑题。预期小图数分钟，大图可分多次完成。没有倒计时、生命或强制解锁。自动化用时不能推算真人解题时长。
- 原三章 12 页逐格保留，追加野餐篮子 8 页、出发去远方 12 页、自然手记 16 页。共 4 道 5×5、4 道 8×8、12 道 10×10、12 道 12×12 和 16 道 15×15。原单色图鉴升级成分区彩铅图。小猫的视线跟着落点走，拖动时探头，完成时抬爪。暂停沿用原来的睡猫插图。
- 每日独立的 11×11 窗花由 366 个预选图样按本地日期轮换。最近七天可补玩，另存最近 732 天打开过的日历页。每日与自绘题独立于 48 幅主图鉴。
- 旧版提示直接改一格，现可先试排，再看推理依据，最后自选是否应用。无错笔时提示只取相容排列的共同结论，不再用目标图补推理缺口。已有错笔时提示明确说明在对照答案纠错。检查不扣次数，打开提示即计数。
- v1 键和题目 ID 保持不变。每题分别保存笔迹、计时、提示、历史和收藏。重画保留收藏与配色，最佳纪录先比提示再比用时。内存撤销最多 200 笔，刷新恢复最近 40 笔。配额不足时优先保留图和题目，尝试舍弃撤销缓存。完全拒绝存储时提示仅限本次。

## 操作复现

1. [打开游戏](index.html)。第一页点行首的「1 1」，比较六种可能。横拖第 3 行填满五格。长按约 420 毫秒临时切换填色和画叉。横竖锁定，回拖可收短，扫过其他类型标记会保留它们。单点可覆盖，Esc 或触控取消会回滚本笔。
2. 第 1 列填上前四格，点已划掉的 4，剩余空格自动画叉。试错后用检查、提示、撤销、重做。按计时器暂停。键盘用方向键、空格、X、Enter、Delete、Ctrl/⌘ Z 和 Shift 配合重做。
3. 选第 48 页。提示展示第 7 行长度 13 的三种放法及共同格。点放大镜，拖动数字移动视野，拖填到边缘可继续滚动。点减号还原。
4. 在结算或图鉴里选一幅已完成的画，换色后重新打开。画室支持十色、五种尺寸各一张草稿、镜像、撤销、重做、重置和本地 720×720 PNG 导出。5×5 只画左上角两个对角格，试玩禁用。重置、开镜像，在第 1 行画前两格、第 3 行画前三格，试玩即启用。重新编辑后新图从空盘试玩。

## 验证环境与证据

Windows 10.0.26300，Node 24.15.0，本机 Chrome 158.0.8127.108 无头模式，Playwright Core，单浏览器单页顺序运行，回环随机端口的 /demo/ 子路径与 file 链接。证据在工作区的 [独立 QA 目录](../../../.qa/upgrade45/pencil-nonogram/)，随工作区查看。以下命令在 Windows 项目根运行。

```powershell
$qa = 'D:/boopland/.qa/upgrade45/pencil-nonogram'
node --test games/pencil-nonogram/engine.test.cjs
node "$qa/audit.cjs"
node "$qa/verify.cjs"
node "$qa/run.cjs" play
node "$qa/run.cjs" layout
node "$qa/run.cjs" flow
node "$qa/run.cjs" all
node "$qa/run.cjs" edge
```

- **引擎与独立复算**　[单测日志](../../../.qa/upgrade45/pencil-nonogram/unit.log) 50/50，含逐页唯一解和逐格提示完成、每日周期及多解草稿。大图先传播剪枝再做原行搜索。[独立验证器](../../../.qa/upgrade45/pencil-nonogram/verify.cjs) 不引用游戏引擎，从原始像素用正则重建线索，枚举每条线全部位串，再按行列交集收缩、必要时分支计数。[414 题明细](../../../.qa/upgrade45/pencil-nonogram/unique.json) 均为唯一解，互不重复，实际分支数为 0。自由画室仅放行行列传播能完全解出的草稿。
- **正常 UI 的自动输入**　[play.json](../../../.qa/upgrade45/pencil-nonogram/play.json) 从空档使用 Chrome 鼠标完成第 1、24、48 页，并重画首题。模拟触控从另一空档完成首题、重画、当天窗花及自绘题。脚本按已知图案决定坐标，不写入棋盘。覆盖单笔撤销、键盘、错误修复、暂停、长按、触控取消、横竖切换、7 段平移、换色和 [PNG 导出](../../../.qa/upgrade45/pencil-nonogram/my-cat.png)。
- **程序化按钮激活**　[all.json](../../../.qa/upgrade45/pencil-nonogram/all.json) 逐图按答案调用格子按钮的 DOM click，累计 3,859 次，经真实结算和下一页，刷新仍为 48/48。全收集结算另查 72 组语言与视口。此项与鼠标和触控实玩分开。
- **布局与本地化**　[矩阵](../../../.qa/upgrade45/pencil-nonogram/matrix.json) 取第 1、5、9、32、48 页，九视口 × 八语 × 五种尺寸共 360 组，未见页面溢出或主要按钮中心被遮挡。大图上另查帮助、画室、选页、图鉴、提示、暂停、每日题和重画弹层。窗口依次为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。经共享 API 切换 zh-CN、en、ja、ko、fr、de、es 和 pt-BR。[静态审计](../../../.qa/upgrade45/pencil-nonogram/audit.log) 检查每语 162 个键、占位符、六个启动脚本和单份统计。另比对基线 12 图的解、颜色、名称键与 ID，八个旧素材逐字节相同。
- **模拟异常与加载**　[flow.json](../../../.qa/upgrade45/pencil-nonogram/flow.json) 注入 v1 存档、坏 JSON、非法格子、损坏图鉴及拒绝访问。覆盖 file 直开操作返回、慢启动退出、故意制造一次 game.js HTTP 503 后点击重试、大厅搜索与入口等待、脚本等待、开局后三阶段返回，保留查询和语言，并测试浏览器后退前进。除该预期 503 外各轮均要求无 HTTP 错误、无页面异常。
- **恢复和边界**　[edge.json](../../../.qa/upgrade45/pencil-nonogram/edge.json) 测试减少动态效果、实际导航离开 2.15 秒再后退、注入隐藏状态 2.55 秒、注入次日日期、配额异常、放大时拖满 15 格后整笔撤销及五尺寸草稿刷新。导航前后时间均为 00:02，模拟隐藏前后均为 00:01。尝试使用 Chrome 生命周期冻结命令时，前台页面未收到隐藏或冻结事件，计时仍在走，故没有将该命令算作真实后台验证。
- **连续运行**　全册轮从启动浏览器起 53.539 秒，含 48 页通关及最后一页连续重开 80 次。每次重开后用 performance.now 测量一轮格子按钮激活、撤销、重做的同步 JS 总耗时，中位 2.4 ms，P95 3.1 ms，最大 4.4 ms。仅反映此机器该轮执行，未计绘制和输入等待。鼠标与触控轮 31.032 秒，布局轮 11.332 秒，往返轮 4.681 秒，额外边界轮 11.841 秒，分别记录。

## 九维观察与局限

| 维度 | 具体表现与证据 | 边界 |
| --- | --- | --- |
| D1 核心 | [同一行六种排法](../../../.qa/upgrade45/pencil-nonogram/compare.png)可先比较，也可先解交叉列，再点划掉的数字排除空格。 | 单线比较不会推演后续连锁结论，仍需自己交叉验证。 |
| D2 操作 | [拖动与排除](../../../.qa/upgrade45/pencil-nonogram/playing.png)、[放大平移](../../../.qa/upgrade45/pencil-nonogram/panned.png)、[边缘拖满一行](../../../.qa/upgrade45/pencil-nonogram/edge.png)与撤销均经过浏览器输入。 | 题板锁定第一条拖动轴，转角需抬手。自由画室允许斜线。 |
| D3 引导 | [首题引导](../../../.qa/upgrade45/pencil-nonogram/start.png)、[错误标记](../../../.qa/upgrade45/pencil-nonogram/mistake.png)、[共同格提示](../../../.qa/upgrade45/pencil-nonogram/logic.png)分别呈现目标、问题和推理。 | 行列排法很多时需要滚动。错笔纠正明确参考答案，未给出完整反证。 |
| D4 公平 | [独立复算](../../../.qa/upgrade45/pencil-nonogram/unique.json)中第 1、32、48 题分别经过 4、19、15 轮候选收缩（含收敛检查）。 | 章节间有回落，传播轮数不能等同玩家体感。未经玩家难度调查。 |
| D5 完整 | [结算](../../../.qa/upgrade45/pencil-nonogram/result.png)、[整册](../../../.qa/upgrade45/pencil-nonogram/complete.png)、[旧档](../../../.qa/upgrade45/pencil-nonogram/migrated.png)、[拒绝存储](../../../.qa/upgrade45/pencil-nonogram/denied.png)都已跑通。 | 无失败淘汰，实际覆盖错笔和主动重画。进度限当前浏览器。 |
| D6 持续 | [每日窗花](../../../.qa/upgrade45/pencil-nonogram/daily-win.png)、[换色](../../../.qa/upgrade45/pencil-nonogram/color.png)、[未能逻辑解出](../../../.qa/upgrade45/pencil-nonogram/draft-rejected.png)与[可试玩草稿](../../../.qa/upgrade45/pencil-nonogram/draft.png)构成解题以外的创作路径。 | 366 日后图样轮换，每尺寸一稿。未穷举任意自绘题，部分唯一但需要分支推理的作品只能导出。 |
| D7 美术 | [大厅封面](../../../.qa/upgrade45/pencil-nonogram/lobby.png)、[暂停](../../../.qa/upgrade45/pencil-nonogram/pause.png)、[鹿](../../../.qa/upgrade45/pencil-nonogram/stag-win.png)和[彩铅图册](../../../.qa/upgrade45/pencil-nonogram/all-36.png)沿用暖白纸面与排线。 | 矮窗收起小猫以保棋盘。小图优先保证剪影，窗花为抽象几何图。 |
| D9 稳定 | [全程日志](../../../.qa/upgrade45/pencil-nonogram/all.json)、[加载失败](../../../.qa/upgrade45/pencil-nonogram/failure.png)、[异常与返回](../../../.qa/upgrade45/pencil-nonogram/flow.json)及[版本摘要](../../../.qa/upgrade45/pencil-nonogram/sha256.json)可复查。 | 未做长时间内存剖析、实体手机持续运行、多标签同时编辑存档或线上统计验证。 |
| D10 适配 | [最小竖屏](../../../.qa/upgrade45/pencil-nonogram/layout-320.png)、[短横屏](../../../.qa/upgrade45/pencil-nonogram/layout-568.png)、[平板](../../../.qa/upgrade45/pencil-nonogram/layout-768.png)、[触控结算](../../../.qa/upgrade45/pencil-nonogram/touch-win.png)及[矩阵](../../../.qa/upgrade45/pencil-nonogram/layout.json)可复查。 | 整盘最小 12 px 格，建议放大到至少 38 px 操作。中文和英文复核核心语义，另六语做键值、动态显示和布局检查，未做母语审校。未测实体触屏、Safari、Firefox、读屏器和系统字体放大。 |

## 复测中已修正的问题

- 320×568 长译名导致后期棋盘压缩，行数字相叠。压缩页头，调整线索间距，360 组主棋盘复测未复现。
- 拖动线索时捕获从子按钮转到框架可能提前结束平移，快速划动后的原生手势也曾吞掉下一次触控。仅在自绘和棋盘相关区域抑制原生滑动，忽略捕获转移产生的子元素失焦事件。最终 7 段移动得到 140×105 像素偏移，放大还原和后续操作正常。
- 暂停时将当前用时立即写回，免得定期保存的秒数落后于画面。模拟旧档改为离开后再注入，以免 pagehide 写回当前页覆盖测试数据。

旧评分只作为历史背景，本文不自行评分。新大厅八语简介见 [upgrade-entry.json](upgrade-entry.json)。
