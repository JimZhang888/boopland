# 圈地小画家 · 30 页版验收记录

2026-12-16，基线 `1c78f0c`，当前工作区未提交。历史大厅分 86.3，本文只提供复测依据，评分与登记由主会话统一完成。游戏沿用 [入口](index.html)、[定稿封面](cover-art-v2.webp) 和纸色 `#fdedd2`，新简介见 [upgrade-entry.json](upgrade-entry.json)。未改公共文件、封面、音乐或其他游戏。原目录 verification 中的截图属于旧版。

## 这版怎样玩

- 原来 12 页的页名、目标、墨团数量和基础速度保留。现在有 30 张手排纸面，目标仍为 70%–80%。第 1 页从下边中点出发，先点虚线拐角，再点左边绿框。第一个花心在拐角下方。铅笔接回绿色后，所有含墨团的连通块都保持空白。
- 第 2 页开始要绕开斜纹胶带，第 4 页开始可在绿色纸条上收笔。前者挡住双方，后者挡墨团、让铅笔通过，都从分母扣除。第 7 页起蓝色波纹把墨团降至基础速度的 42%，第 13 页起橙色箭纹会加速到 138%。第 19–30 页组合两种纸面，穿插岛、窄口、长桥。可从封面“选页与回放”直接进任一页练习，不覆盖主线。
- 单圈新增至少 3% 才能叠连圈，最多 4 连。小圈和碰线会断连。每格 1 分，每个花心 250 分，损笔扣 100 分，最低 0 分。第 2、3、4 连分别额外计入这笔格数的 50%、100%、150%，向下取整。按 F 或点方向盘中心雪花可消耗连圈，定住墨团 2 秒加当前连圈数。收花心另加 4 秒，合计上限 12 秒。静止的墨团仍不可碰。过关、全花、至少三连各记一星，优先保留高星，其次高分。
- 保留方向键、WASD、空格准备、P 或 Esc 暂停、R 重画、按住或点按方向盘。手指可以按住方向盘滑向下一方向，或在画布点按、拖动。未准备时点绿地会沿可达的安全区走，点空白直接落笔。长轴先行，虚线预览目标，下一次点按可改向。贴近安全区一格时松手可接回。拖动和方向盘会挡住直接折回上一格的误触，绕一圈撞到旧线仍损笔。键盘单独反按保留原有自撞规则。重画需确认。
- 每日页按本机日期从第 7–30 页选择固定地形、目标和种子。重试复用同一种子。选页栏第 6 栏保留最近 7 个通关日，点三角可回放。回放按 60 Hz 模拟步重放输入，支持暂停、1/2/4 倍速及退出。主线、每日页分别续局，练习只留最佳结果。旧档使用原键 `boopland-ink-territory-v1`，原局保留空白地形和全部未闭线，翻页或重画后才进入新地形。每日与收藏分用 `-day`、`-album` 后缀。旧版没有录制过的步骤无法补录。
- 继续使用原纸张、墨团、铅笔和花园画稿。花园只在已填色区域显现。画布另绘斜线胶带、缝线绿桥、波纹、箭纹、花心、冰圈、行进提示、连圈反馈和收线碎屑。开场用原图示范转角闭合，结算显示实际完成画面。

## 可复验材料

在 Windows 11 Pro、Node 24.15.0、本机无头 Chrome 158.0.8127.108 下串行执行。Playwright 使用指定的 playwright-core，测试服务仅监听 127.0.0.1 随机端口。旧脚本单独使用同一 Chrome 的 CDP。每次只开一个无头浏览器和一页。以下路径按当前工作区从游戏目录引用，证据保留在 [独立 QA 目录](../../../.qa/upgrade88/ink-territory/)。

```powershell
Set-Location D:/boopland/boopland/games/ink-territory
$q = 'D:/boopland/.qa/upgrade88/ink-territory'
$env:INK_OUT = "$q/legacy"
node --test engine.test.cjs content.test.cjs
node browser-check.cjs
node "$q/solver.cjs"
node "$q/verify.cjs"
node "$q/play.cjs"
node "$q/gesture.cjs"
node "$q/matrix.cjs"
node "$q/integration.cjs"
node "$q/advanced.cjs"
```

### 浏览器正常操作与模拟触控

- [play.cjs](../../../.qa/upgrade88/ink-territory/play.cjs) 和 [首轮记录](../../../.qa/upgrade88/ink-territory/play-first.json) 使用不同来源分别建立鼠标、触控新档。每局先走“上、上、左、下、右”重复自撞四次，耗尽笔后重试。首轮鼠标 4 圈填 1248 格，触控 5 圈填 1334 格，均从第 1 页打到结算，验证回放终点、退出后原档一致、翻至第 2 页和从收藏再回放。脚本在暂停时读档计算路线，输入用实际点击或模拟触控，没有改局面、种子和游戏时钟。后续复跑的随机路线见 [最新日志](../../../.qa/upgrade88/ink-territory/play.json)。这是自动化操作，不能据此推断普通玩家速度。
- [单指日志](../../../.qa/upgrade88/ink-territory/gesture.json) 中，390×844 一次连续拖动从 (24,39) 转两次至 (18,38)，松开吸附到 (18,39)，实收 35 格。方向盘连续滑动转向、反向保护、未闭线横竖切换均保留状态。
- [九视口八语](../../../.qa/upgrade88/ink-territory/matrix.json) 对每门语言在 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 检查第 30 页、准备操作、暂停、重画，另在两种最小屏检查帮助。共 72 组，核对页面无溢出、关键按钮和画布边界、触区、标题、页名、提示、返回参数，另实测每日页重载和主档隔离。首轮发现平板重画键高 32 px，已增至至少 44 px 并通过复跑。
- [大厅和加载](../../../.qa/upgrade88/ink-territory/integration.json) 验证搜索、入口及引擎加载中各取消一次、局中返回、后退重新进入及前进回大厅、保留搜索、日文独立入口慢加载与返回、法文 file 返回。故意阻断一次 engine.js 后点重试成功。大厅截图保留的是主会话合并前的旧简介。

### 引擎与注入边界

- [Node 33 项](../../../.qa/upgrade88/ink-territory/node.txt) 包含 600 个独立并查集对照局、30,000 步随机移动、版本与异常档、纸面与奖励。旧 [CDP 40 项](../../../.qa/upgrade88/ink-territory/legacy/browser-results.json) 含注入末步胜败、终页、旧输入、触控、暂停、语言切换、拒绝存储等。首轮曾报未定位的本地资源读取失败，补充失败 URL 记录后复跑通过。Playwright 另外监听请求失败、HTTP 错误和脚本异常。
- [完整求解路径](../../../.qa/upgrade88/ink-territory/solutions.json) 以 20261216 为首关种子，通过引擎 next 连续打完 30 页，再求解当日第 10 页，每格走 3 个 60 Hz 模拟步。[独立复核](../../../.qa/upgrade88/ink-territory/verified.json) 对全部 274 次闭合逐格做并查集对照，逐圈检查存档往返。每张初始纸面空白区连通，花心可达。每页 150 个种子共 4,500 个出生样本，墨团距起笔点至少 11.58 格，相互间距大于 4 格。
- [迁移与异常注入](../../../.qa/upgrade88/ink-territory/integration.cjs) 用 git show 读取基线原引擎生成第 10 页旧档，保留 9 条完成记录和 6 格未闭线。测试 4 份无效档与写满异常。每日页测试用 [advanced.cjs](../../../.qa/upgrade88/ink-territory/advanced.cjs) 注入求解器得到的最后一步之前的合法状态和实际命令，键盘完成，回放记录逐步重算后整个状态一致，浏览器端验证暂停、变速、终点与收藏。第 15、30 页通过正常选页进入，未将注入或引擎通关计作真人完整通关。
- [连续运行](../../../.qa/upgrade88/ink-territory/advanced.json) 在第 30 页活动状态静置 60.0 秒，页面 requestAnimationFrame 记录 7,545 个正间隔，P50 为 8.0 ms，P95 为 8.2 ms，最大 40.1 ms。另做 8 次重画及合成 blur 事件。该数据反映本机调度，未测低端手机 GPU 和长时间热降频。


## 九维观察与边界

| 维度 | 实测与局限 |
| --- | --- |
| D1 核心 | [同局分支](../../../.qa/upgrade88/ink-territory/verified.json) 用种子 375 固定墨团位置，两次圈地均得 506 格。保留连圈得到 913 分、4 秒冻结，消耗连圈得到 756 分、7 秒冻结。此对照隔离了计分差异，未比较真人决策。 |
| D2 操作 | [手势](../../../.qa/upgrade88/ink-territory/gesture.json) 验证滑键转角、反向容错和吸附。画布拖动按方格转折，急转时实际轨迹会跟随最近目标，触点移速过快可能略过中间意图。 |
| D3 引导 | [开场](../../../.qa/upgrade88/ink-territory/touch-welcome.png)、[首次落笔](../../../.qa/upgrade88/ink-territory/legacy/play-320x568.png)、[损笔](../../../.qa/upgrade88/ink-territory/touch-lost.png) 有动态示例、虚线与具体原因。精确分值公式在本文，游戏内只提示奖励原则。未做无经验玩家观察。 |
| D4 公平 | [全册实算](../../../.qa/upgrade88/ink-territory/verified.json) 保留含墨团的所有区域，实测可达。求解器会预演候选路线，无损成绩不代表真人难度，也不能证明所有随机种子可无损三星。 |
| D5 流程 | [实际通关](../../../.qa/upgrade88/ink-territory/touch-won.png)、[续画和返回](../../../.qa/upgrade88/ink-territory/integration.json)、[终册夹具](../../../.qa/upgrade88/ink-territory/legacy/complete-desktop.png) 覆盖主流程节点。完整 30 页连续通关只在引擎完成。 |
| D6 持续性 | [每日档案](../../../.qa/upgrade88/ink-territory/daily-archive.png) 与 [回放](../../../.qa/upgrade88/ink-territory/daily-replay.png) 支持刷星与复盘。每日页复用 24 种后段地形，限本机。超长录像在 7,000 条命令或 216,000 步后从新快照继续，收藏超过约 200 万字符会优先保留成绩，部分回放会退出收藏。 |
| D7 美术 | 对照 [大厅原封面](../../../.qa/upgrade88/ink-territory/lobby.png)、[圈地中](../../../.qa/upgrade88/ink-territory/mouse-line.png)、[后段布局](../../../.qa/upgrade88/ink-territory/matrix-zh-CN-1280.png)，沿用铅笔与墨团，叠加材质及形状提示。最短横屏墨团外轮廓会大于实际碰撞核心，局部靠近时可能相叠。 |
| D9 稳定 | [测试报告](../../../.qa/upgrade88/ink-territory/advanced.json) 和 [旧脚本](../../../.qa/upgrade88/ink-territory/legacy/browser-results.json) 记录恢复、拒绝存储及连续运行。拒绝存储时只保留内存内的本次体验。未验证多标签同时写档冲突、iOS 后台回收或整本长时运行。 |
| D10 设备与语言 | [德语短横](../../../.qa/upgrade88/ink-territory/matrix-de-568.png)、[法语小竖](../../../.qa/upgrade88/ink-territory/matrix-fr-320.png)、[全部组合](../../../.qa/upgrade88/ink-territory/matrix.json) 覆盖八语静态与动态键、布局、返回参数。中英文做了语义复核，其他六语只做键、占位符与布局核对，未做母语审校。未测实体手机、安全区刘海、纯读屏、极端文字缩放、Safari 或 Firefox。 |

未部署，未验证线上统计。大厅新文案、排序、字体子集和正式评分由主会话整合。
