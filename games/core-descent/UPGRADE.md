# 垂直极限 · 地层与矿样

2026-12-16，基于 `700f28e`，本目录未提交改造。旧大厅 82.0，旧评语指出长程变化主要依赖平台组合。这里按 v2.2 记录可观察行为与局限，主会话负责复测、评分及登记。保留 [入口](index.html)、定稿 [cover-art-v2.webp](cover-art-v2.webp)、卡色 `#fcf0db` 与旧音效逻辑。仅提交给集成人的 [八语描述](upgrade-entry.json) 需要并入原记录。

## 前后差异及复现

- 探险仍从地表走下 999 层，按键、方向按钮和拖动都可玩。六格体力、岩板回血、碎板、弹簧、尖刺、传送带、20 层进度、每五层水晶和 100 / 200 / 300 层后的稀疏落差都保留。新机制沿五段展开。浅层学分路，化石层滑轨带人横移，水晶层棱镜中央给盾，热层踩上约 1.05 秒会烫脚，地心风口在空中推人。深处未进入画面的落点用下缘短线预告。
- 首块在左，第 2 层回中，第 3 层第一次分岔。踩矿样得一格冲刺和一次护盾，手记收录对应矿物。双箭头上按 X 或点中央按钮乘竖井，跳过两块平台和上面的奖励。普通冲刺向前约 86 逻辑像素并抑制下坠，每块新板最多一次。水晶、居中三连、棱镜居中可补充。手记五个图案对应五种地层，收集不作为通关门槛。
- 限时固定 32 秒跑 30 层，每六层换地层，四个分岔。无尽每 48 层改变地层及间距，过 999 层仍继续。各模式各有纪录和独立现场。暂停、失焦、离开及每两秒保存快照，恢复后点继续才会走表。探险失败可从最近踩过的岔前平台恢复原路线，也能重开。损坏记录回退，拒写时提示仅当前页面可用。沿用 `boopland-core-best` 与 `boopland-core-sound`。
- 复用原有站立、下坠、弹起矿工图。增加着地压缩、冲刺线、护盾、矿样、水晶切面、滑轨轮、热条及风向图形。帮助页与实机共用平台画法。短横屏把状态和方向键分置左右。静态相对路径，公共加载器计 5 个外部脚本，保留统计及返回。

## 复测环境

本机 Windows 10.0.26300，Chrome 158.0.8127.108 无头模式，Node 24.15.0，Playwright Core 来自 `D:/boopland/.qa/p4art/node_modules/playwright-core`。每次一浏览器一页、回环随机端口、无声。下列本机链接指向 [独立证据目录](../../../.qa/upgrade45/core-descent/)，不会随游戏部署。

```powershell
Set-Location D:/boopland/boopland/games/core-descent
node --test engine.test.cjs
Set-Location D:/boopland/.qa/upgrade45/core-descent
node run.cjs journey mouse cache
node run.cjs sprint mouse shaft
node run.cjs sprint touch cache
node verify.cjs layout lifecycle loader injection slow timer
```

### 正常 UI

[输入脚本](../../../.qa/upgrade45/core-descent/run.cjs) 根据画面可见层号位置和 HUD 操作鼠标或 CDP 触控，不改引擎、存档或时钟。来自自动化控制，不能代表人类成绩。

| 路线 | 观察 | 证据 |
| --- | --- | --- |
| 探险鼠标新档，1280 × 720 | 单局真实经过约 434 秒，游戏计时 427.61 秒，999 层，175 水晶，五种矿样，最长居中 152，未乘竖井。575 和 991 层在弹簧附近两次等待超时后调整鼠标继续，没有读档。到达后点重来回到 000。 | [日志](../../../.qa/upgrade45/core-descent/journey.log) · [逐层观测](../../../.qa/upgrade45/core-descent/journey-mouse-cache.json) · [结算](../../../.qa/upgrade45/core-descent/journey-mouse-cache-finish.png) |
| 限时鼠标新档，1280 × 720 | 四次竖井，16.99 秒，4 颗水晶，零矿样。到达 30 后重试。 | [轨迹](../../../.qa/upgrade45/core-descent/sprint-mouse-shaft.json) · [结算](../../../.qa/upgrade45/core-descent/sprint-mouse-shaft-finish.png) |
| 限时触控新档，390 × 844 | 全走补给，23.43 秒，6 颗水晶，4 种矿样。到达 30 后点按重试。 | [轨迹](../../../.qa/upgrade45/core-descent/sprint-touch-cache.json) · [热层](../../../.qa/upgrade45/core-descent/sprint-touch-cache-20.png) · [结算](../../../.qa/upgrade45/core-descent/sprint-touch-cache-finish.png) |
| 无尽模拟触控及键盘 | 触碰方向键后取消触点，按 A 移出，8 层失败，记录与再次开始正确。 | [结算](../../../.qa/upgrade45/core-descent/endless-over.png) · [记录](../../../.qa/upgrade45/core-descent/lifecycle.log) |

完整路线实跑之后补了画外落点预告、刷新侧栏纪录、SVG 方向键、缺脚本保护和旋转适配。完整路线未因此重跑。无尽还单独修正过间隔从四层回到一层时的横距上限。最终布局和专项验证见下。

### 引擎与故障注入

- [18 项引擎测试](engine.test.cjs) [日志](../../../.qa/upgrade45/core-descent/engine.log)。原 11 项保留，密度断言改为仅计算主路，30 个种子无伤逐块落到 999，均收 199 颗水晶。新求解使用 20、30、60、90、120、144 Hz 和混合步长，两条分路在主线 5 个种子共跑 70 次、限时 14 次、无尽 14 次至至少 1200 层，共 30212 次落板，无伤害也未消耗盾。另测 267 次恢复后与未恢复路径下一步快照一致，包括矿井中途。时间步长模拟不能代表实机帧率。
- [布局脚本](../../../.qa/upgrade45/core-descent/layout.cjs) [结果](../../../.qa/upgrade45/core-descent/layout.json)。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。探险的开始、正常游玩、暂停、帮助、失败结算五态，使用共享接口切换八语，共 360 组。检查滚动、可见边界、画布比例、按钮 44px、返回语言和文本占位，最终零告警。切换视口等待两帧以读到 ResizeObserver 完成后的布局。查过日语方向字符溢出，改为 SVG 后复测。帮助正文允许在弹窗内滚动。
- [存档与生命周期脚本](../../../.qa/upgrade45/core-descent/lifecycle.cjs) [记录](../../../.qa/upgrade45/core-descent/lifecycle.json)。注入旧纪录 867 与音效开关，仅核对开关状态，关闭后试玩。真实输入走到第 2 层，横竖切换、帮助、半空暂停、刷新继续、失败回营、模式独立、连按 X、防粘键均验证。另注入残档、拒绝存储和失焦事件。八语均以 file 打开核对返回参数，韩语实际点击返回，HTTP 独立德语实际返回。本地统计跳过。
- [额外注入脚本](../../../.qa/upgrade45/core-descent/injection.cjs) [结果](../../../.qa/upgrade45/core-descent/injection.log)。第 403 层[画外提示](../../../.qa/upgrade45/core-descent/injected-preview.png)、限时最后半秒、模拟跨页语言事件、12 次暂停重开。此组不计普通通关。
- [大厅脚本](../../../.qa/upgrade45/core-descent/loader.cjs) [日志](../../../.qa/upgrade45/core-descent/loader.log)。用英文名搜索，延迟入口、延迟美术脚本，分别在 0% 和 56% 取消。主动拦截 art.js 导致预期网络失败，公共加载器重试恢复。开局返回、历史后退前进、筛选和语言保留，列表仅请求一次。
- [慢网验证](../../../.qa/upgrade45/core-descent/slow.log) 在日语大厅按日语名搜索，阻塞引擎下载 15 秒以上，44% 显示重试，重试后成功开局并返回。[倒计时实跑](../../../.qa/upgrade45/core-descent/timer.json) 在 1280×720 英语界面有意停留，第 21 层 32.00 秒正常超时并重试。同步用 requestAnimationFrame 采样约 32.01 秒，4600 次回调，平均 143.7 次/秒，帧间隔中位 6.9ms、P95 为 7.1ms、超过 100ms 为 0。仅说明这台电脑本次无头运行的回调间隔，未测 GPU 实际呈现、耗电或手机性能。

## 九维观察与边界

| 维度 | 证据、体验与局限 |
| --- | --- |
| D1 核心玩法 | [同一路线限时对照](../../../.qa/upgrade45/core-descent/mouse.log)与[触控记录](../../../.qa/upgrade45/core-descent/touch.log)展示收集及抄近路的收益差异。两次输入方式不同，不能把秒差全部归因于捷径。 |
| D2 操作 | [失足和恢复](../../../.qa/upgrade45/core-descent/lifecycle.log)覆盖触控取消、冲刺防连发与横竖屏。主线自动控制在两处弹簧需要再调整方向，没有实测实体多指操作。 |
| D3 引导 | [开场](../../../.qa/upgrade45/core-descent/layout-390-zh-CN-ready.png)、[帮助](../../../.qa/upgrade45/core-descent/layout-568-fr-guide.png)、[失败](../../../.qa/upgrade45/core-descent/timer-over.png)可查目标、交互及失败原因。新手能否独立发现居中三连仍需玩家验证。 |
| D4 公平性 | [多帧率求解](../../../.qa/upgrade45/core-descent/engine.log)覆盖常规与分支，验证了无冲刺解。无尽早期发现 1152 到 1153 层横距过远，修正后相同种子 68 已复测；随机种子未穷举。 |
| D5 流程 | [主线](../../../.qa/upgrade45/core-descent/journey.log)、[无尽](../../../.qa/upgrade45/core-descent/endless-over.png)、[限时](../../../.qa/upgrade45/core-descent/sprint-touch-cache-finish.png)均跑到结算。只有探险失足能回营，限时和无尽失败后新开。 |
| D6 持续体验 | [三段实跑](../../../.qa/upgrade45/core-descent/journey-mouse-cache-200.png)、[中段](../../../.qa/upgrade45/core-descent/journey-mouse-cache-403.png)、[后段](../../../.qa/upgrade45/core-descent/journey-mouse-cache-803.png)可见新的落点规则与矿样进度。限时只有一条固定路线，无尽重复组合五类地层，尚无长期留存证据。 |
| D7 美术 | [地心边境](../../../.qa/upgrade45/core-descent/sprint-touch-cache-25.png)与[纸绘手记](../../../.qa/upgrade45/core-descent/journey-mouse-cache-finish.png)采用原角色和程序绘制的图例。短横屏人物较小，为保持有效画面完整收起板下小层号。 |
| D9 稳定性 | [倒计时采样](../../../.qa/upgrade45/core-descent/timer.json)、[存储拒绝](../../../.qa/upgrade45/core-descent/storage-denied.png)及[加载重试](../../../.qa/upgrade45/core-descent/loader.log)见上。存储被禁时刷新不保留进度。未测系统强杀或多标签并发写档。 |
| D10 适配和语言 | [360 组检查](../../../.qa/upgrade45/core-descent/layout.log)及[直接打开](../../../.qa/upgrade45/core-descent/file-pause.png)覆盖共享语言和布局。中文、英文核对了规则与主要语义，其他六语检查覆盖和排版、抽查短句，无母语审校。未覆盖实体手机、Safari、Firefox、真机刘海和屏幕阅读器。 |

D8 按要求排除。未新增音乐，未做听音验收。未改公共脚本、大厅榜单及封面，未部署，未核验线上统计或集成后大厅简介字体覆盖。
