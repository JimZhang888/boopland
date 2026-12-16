# 小岛连桥 · 2026-12-16 升级验收

范围为 `games/pencil-bridges/`，基线 1c78f0c 上的共享工作区，未提交。沿用当前大厅的名称、路径、`cover-art-v2.webp` 与 `#fdefd9`。旧四维历史榜单 87 分，九维留给集成人复测。本次仅在 [upgrade-entry.json](./upgrade-entry.json) 给出待合并的八语简介，未修改公共文件或发布。

面向喜欢不限时数桥的玩家。短局可只解一张，长局可保存不同航图。预期每张几分钟到十几分钟，未做人群计时。实测为 Windows 10.0.26300、Node 24.15.0、本机无头 Chrome 158.0.8127.108、Asia/Shanghai，鼠标和模拟触摸由 Playwright 或 CDP 驱动。下文时间都是自动化用时。

## 改了什么，如何复现

1. 原 24 关保留顺序、岛坐标、数字和答案。[原数据快照](../../../.qa/upgrade88/pencil-bridges/baseline.json) 与本版前 24 项 JSON 一致。新增 60 张主线，图册共 14 章。第 25–30 关筛选交叉候选，第 31–36 关解图为树，第 43–48 关至少有三个独立环，第 79–84 关筛选需深搜且有多条断连分支的局面。试试第 42、84 关的局部数字与全图连通取舍。
2. [首局](../../../.qa/upgrade88/pencil-bridges/start.png) 从 A 向 B [拖线](../../../.qa/upgrade88/pencil-bridges/drag.png)，对准长边过 54% 可吸附。线中数字预览松手后的桥数。点桥切换 [单桥](../../../.qa/upgrade88/pencil-bridges/single.png)、[双桥](../../../.qa/upgrade88/pencil-bridges/double.png)、拆除。超过数字或交叉会拒绝，右键或橡皮擦减一，Esc 取消。点时钟[暂停](../../../.qa/upgrade88/pencil-bridges/pause.png)。
3. 第 42 关点提示，先看 [D 岛](../../../.qa/upgrade88/pencil-bridges/clue1.png)，点看推理显示 [D 缺 5，其余方向最多添 4，C–D 至少一座](../../../.qa/upgrade88/pencil-bridges/clue2.png)。再点代画才落笔并计次。旧纠错优先和撤销保留。新逻辑用剩余容量、可行图割边、反设封岛及唯一解排除，给下界时不一次填出终值。
4. 开启 [连通分析](../../../.qa/upgrade88/pencil-bridges/analysis.png)，角标显示剩余桥数，叹号标出局部困境。点岛看组内岛数与可对外连接的段数。棕色表示当前图割边，蓝绿色表示有绕路，橙色虚线标出可行图中的必经边。选中一组时只画该组出口，蓝绿虚线表示其他局部候选。自动警报只覆盖连通分裂及容量不足，不替玩家排除全部错误。
5. [结算](../../../.qa/upgrade88/pencil-bridges/win.png) 或任一有历史的局面点 [复盘](../../../.qa/upgrade88/pencil-bridges/review.png)，可拖动、逐步或自动播放，显示桥数变动与关键段数量。只读回放来自最近至多 2,000 步尚未撤销的局面。已撤销的分支及重开前的对局不存入回放。
6. [每日一题](../../../.qa/upgrade88/pencil-bridges/daily.png) 使用与主线不同的 42 题，按本地日期轮换，每 42 天循环。切图不覆盖主线，跨午夜保留当前局，重进日题才换题。只存最近一局日题及最近 366 个完成日期。
7. 设计器选择数字 3，放在 5×5 四角并检验，出现 [多解分歧岛对](../../../.qa/upgrade88/pencil-bridges/multiple.png)。把一角改成 2 会提示奇数和，四角均改成 2 则为 [唯一解](../../../.qa/upgrade88/pencil-bridges/unique.png)。试玩时上边画双桥会 [封死两岛](../../../.qa/upgrade88/pencil-bridges/stranded.png)，纠错可退回单桥，四边单桥获胜。支持一个自动保存草稿和最近一次有效试玩。搜索超过 12,000 个节点报告无法判定，绝不据此宣布唯一解。

## 证据与复验

本机证据目录 [D:/boopland/.qa/upgrade88/pencil-bridges](../../../.qa/upgrade88/pencil-bridges/) 独立于游戏包。用以下 PowerShell 依次运行。Chrome 测试每次一个无头实例、单页、HTTP 随机本地端口。脚本依赖本机路径及指定的 playwright-core，游戏运行不依赖它们。

```powershell
Set-Location D:/boopland/boopland/games/pencil-bridges
$qa = 'D:/boopland/.qa/upgrade88/pencil-bridges'
$env:BRIDGES_ARTIFACTS = "$qa/legacy"
node --test tests/engine.test.cjs
node --test tests/browser.test.cjs
foreach ($mode in 'play','touch','quick','audit','life') { node "$qa/verify.cjs" $mode }
```

| 验证方式 | 实测结果与证据 |
| --- | --- |
| 引擎与独立求解 | [103 项通过](../../../.qa/upgrade88/pencil-bridges/engine.log)。[独立求解器](tests/independent-solver.cjs) 仅接收岛屿，自建可见边、交叉约束和连通遍历，搜索至第二解或穷尽。主线 84 与日题 42 共 126 题均恰有一个解且逐边匹配，另用游戏设计器的独立算法互验。[逐题结果](../../../.qa/upgrade88/pencil-bridges/unique-proof.json) 与 [生成日志](../../../.qa/upgrade88/pencil-bridges/generation.log)。另核对 2,187 种分配、8,400 次混合操作、500 张随机小设计和所有解图逐边删除后的连通性。 |
| 分层教学引擎 | 逐题从空盘到完成，2,546 次容量推理、71 次割边、187 次反设封岛、213 次唯一解排除。核对每步不超过唯一解，反设封岛额外重算反例。 |
| 既有 CDP 浏览器测试 | [16 项通过，无跳过](../../../.qa/upgrade88/pencil-bridges/browser.log)，含 file、HTTP 子目录、键盘、点按、触控、交叉拦截、坏档及存储拒绝。通过页面内脚本点击三层提示、触控下一关完成 84 关和最终撤销，此项有脚本辅助。 |
| Playwright 正常输入 | [脚本](../../../.qa/upgrade88/pencil-bridges/verify.cjs) 从新档点开始，鼠标拖线、切换、撤销、暂停、刷新、重开、首次胜利、回放，再重开第一关连续完成全部 84 关。[play.json](../../../.qa/upgrade88/pencil-bridges/play.json) 记录 85 次胜利，连续主线 2,383 笔，103.334 秒，整段 111.734 秒。依据独立求解器选路，通过真实页面坐标输入，无写档跳关、代画或直接调用游戏改盘。此轮在结算触控补丁前运行，补丁后复跑了 84 关 CDP 流程。见 [中段](../../../.qa/upgrade88/pencil-bridges/chart-42.png)、[后段](../../../.qa/upgrade88/pencil-bridges/chart-84.png)、[全通](../../../.qa/upgrade88/pencil-bridges/final.png)。 |
| 模拟触控 | [touch.json](../../../.qa/upgrade88/pencil-bridges/touch.json) 新档从 [竖屏拖桥](../../../.qa/upgrade88/pencil-bridges/touch-drag.png) 切至 [横屏](../../../.qa/upgrade88/pencil-bridges/rotated.png)，重试完成两次首关、[第 42 关](../../../.qa/upgrade88/pencil-bridges/mobile-mid.png)、[第 84 关](../../../.qa/upgrade88/pencil-bridges/touch-end.png)、当日日题及自制题。另测封岛纠错、重开、草稿清空和撤销。 |
| 触控缺陷与修复 | 快速拖完首关后立即点结算关闭，Chrome 有时发出 touchend 而无 click。[修复前 4/12 未关闭](../../../.qa/upgrade88/pencil-bridges/quick-before.json)。改为只对在同一结算按钮上按下并释放、移动不超过 12 像素的单指轻触主动处理并阻止重复合成点击。[复测首次关闭成功 12/12](../../../.qa/upgrade88/pencil-bridges/quick.json)。目录内 failure-* 截图属于早期排查，见对应最终 JSON。 |
| 布局及语言 | [audit.json](../../../.qa/upgrade88/pencil-bridges/audit.json) 第 84 关带动态提示，320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 逐一组合中英日韩法德西葡巴八语，72 组页面无溢出、按钮与岛屿在视口内，返回链接带语言。两种最小屏另做 64 组设计、帮助、图册、暂停弹窗边界检查。见 [德语竖屏](../../../.qa/upgrade88/pencil-bridges/de320.png)、[短横屏设计](../../../.qa/upgrade88/pencil-bridges/de568editor.png)。中英语义重点校读，其余六语检查字典、占位、布局和部分截图，未做母语审校。 |
| 大厅、异常与注入 | 同一 audit 在本地 HTTP 入口、主脚本分别延迟，观察 [0%](../../../.qa/upgrade88/pencil-bridges/loading-index.html.png)、[68%](../../../.qa/upgrade88/pencil-bridges/loading-game.js.png) 并取消，搜索仍保留。注入一次主脚本 503 后 [重试](../../../.qa/upgrade88/pencil-bridges/retry.png)，另测框架返回、浏览器前进后退和 file 法语及独立 HTTP 返回。注入模拟 24 关 v1 存档续玩第 24 关，核对完成标记、用时和撤销。非法附加数据、损坏 JSON、[拒绝存储](../../../.qa/upgrade88/pencil-bridges/denied.png) 可继续玩。回环地址按公共规则跳过实际统计。 |
| 生命周期 | [life.json](../../../.qa/upgrade88/pencil-bridges/life.json) 固定日期跨日测试、Esc 取消拖动、末关连续 10 次重开拖线撤销。无头冻结未观察到可见性事件，改为注入 hidden/visible 并派发 visibilitychange，3.2 秒内时钟不变。正常 UI 暂停另测 1.5 秒。未等同实际设备切后台。 |

## 九维复测边界

| 维度 | 优点和局限 |
| --- | --- |
| D1 玩法 | 自制四角 2 展示局部满足与全局连通的冲突。仍是经典数桥规则，未做真人趣味研究。 |
| D2 操作 | 拖线预览、近岸吸附与撤销可复验。触控实测为 Chrome 模拟，密图点桥面比拖岛要求更准。 |
| D3 引导 | 三层提示可中途自行作答。深搜排除只解释结论，未展示完整分支树。 |
| D4 公平 | 所有内置题独立证唯一。筛题依据拓扑及搜索分支，未验证真人难度单调增长。 |
| D5 流程 | 主线全过，日题和设计闭环。只保留一个草稿及一个试玩进度。 |
| D6 持续体验 | 多章结构差异、设计和回放可供练习。日题有限循环，复盘没有历史分支。 |
| D7 美术 | 保留原岛屿纹理与纸色，新增手绘领航海鸥、笔尖动作、木桥铆钉与拖线反馈。短窗收起角色和侧栏说明。未做正式用户视觉偏好测试。 |
| D9 稳定 | 上述浏览器记录无未处理页面异常，长流程及坏档覆盖见表。未做数小时压力、存储配额耗尽或线上统计验收。 |
| D10 适配 | 72 组尺寸语言与键盘通过，短横窗可见岛直径约 28px，个别控件低于 44px。未实测实体手机、Safari、Firefox、读屏、放大字体或多标签同步。 |

声音按项目要求排除。没有新增、播放或改编音乐。
