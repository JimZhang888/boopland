# 街区调度局 · 续周版

2026-12-16，基线 `1c78f0c` 上的工作区改造。目标玩家是喜欢短回合排班、搭配技能和经营志愿小队的玩家。保留首段 8 日、可自由停下思考的设计。沿用初版 20–40 分钟的首段设计目标，实际真人时长未测。原大厅四维记录为 86.3，九维评价交集成者复测。本页不设分。

[直接游玩](./index.html) · [建议大厅简介](./upgrade-entry.json) · [首段原有规则](./README.md)。游戏名、路径、定稿封面 `cover-art-v2.webp`、纸色 `#feefd7` 沿用工作区清单。未改公共文件、音乐或其他游戏。下文的 `Q` 指本机 [独立验收目录](D:/boopland/.qa/upgrade88/rescue-dispatch/)，不作为运行依赖。

## 上手和复现

1. 选「开始值班」。第 1 天 08:00 点①，选阿芽或点「配队预估」选用阿芽，三项需求全部达标可见 100%。派出后点②，还可以同时派柏森。每次前进 15 分钟，或点 » 跳至按钮显示的时间。阿芽在 08:45 完成，09:00 归队。完成与可再次出勤有时间差。
2. 在出勤前进入「排班」。常规班沿用初版窗口，错峰把②③后移两格并延后⑥开放。早市把前三项截止提前一格、各多奖 2 物资，④⑤早开两格，⑥各项技能需求提高 1。首次派出或推进后锁班。点一行可比较不同人数的技能、体力、完成和归队预估。预估按每组独立等待恢复计算，不会替玩家预约或消耗随机数。尚未完成的前置以空菱形提示，须先完成，再按实际队员重新评估。
3. 「小队」保留招募、训练、车棚、长椅。队员累计参与 3 次成功任务可免费选岗，9 次晋阶，同岗取最高加成。独当一面强化单人全技能，搭档强化恰好两人，领班减少三人及以上全队体力消耗，转岗需 5 物资。首日全单示例见 [触控记录](D:/boopland/.qa/upgrade88/rescue-dispatch/touch.log)。选早市，先建长椅并分别派前三位去①②③，补足物资建车棚，阿芽与小鹭做④，给柏森训练两次照护后独做⑤，等返程和体力恢复再三人完成⑥。
4. 第 8 天仍需前三项全部成功、至少 3 人完成⑥、信任达到 40。获胜可结束，或从「下一周」选择慢递信局或玩具工坊。第 14 天完成⑥且信任达到 50，再选择灯笼游园会或手偶剧团，第 21 天收官门槛为⑥成功且信任达到 65。信任归零照旧提前失败。
5. 续周两类接力分别串起③④⑥或②⑤⑥，后续任务必须从每项前置各带至少一名原队员。每周终点⑥还要求另一支线成功和至少四人。昨日⑥成功会降低今日⑥主技能要求。慢递信局让第三周⑥单程减少一格，玩具工坊让工作减少一格。注意当天的截止、远途、体力、专长和人数变化。
6. 第 9–21 天每天早晨可选择在「排班」投入 40 物资办共建日。全单成功且当天指定队员先参加①至⑤任一任务、再参加⑥，收获一枚该队员的纪念章。预算不足或不参加仍可完成战役。
7. 在「手记」点日期看每单的队员、出发至归队时间、概率、收益与失败缺口。点暂停键或 Esc 可查看目标、切换模式、确认重排今天。重排回退当日花费、派遣、成长和随机状态。↻ 经确认重开当前模式。点击时间以外的按钮不会推动任务。
8. 在开场、暂停或「排班」进入「每日值班」。按本地日期生成单日题，开场四人、18 物资，至少 5 单成功且包含⑥，再满足当日单人、双人、结余、提前完成、满体力或轮换人数条件。切回主线可续玩。刷新默认打开主线，切到每日可续当天的档。跨日后重新进入每日会生成新题。

## 存档与运行

保留主线键 `boopland-rescue-dispatch-v1`，每日另用后缀 `-daily`。新版包内版本 2，核验校验和、任务参数、人员互斥、阶段、班表、前置、复盘与晨间快照。旧档保留队员训练、资源、当天占用、历史摘要和随机进度。旧版未记录以往各单的参与人，故只按当日仍可查的成功任务补记岗位经验，以前的日期只能看摘要。旧版进行中档缺当日晨间快照，当天不能重排或换班，次日恢复。损坏档回到新档并提示，拒绝存储时仅在页面内保留。

静态相对链接、八语共享设置、公共加载器 4 项脚本和地图图像、统计及返回链接保留。原有地图、街景和人物素材配合原创内联矢量项目徽章、岗位图标、手记和路线上移动的队员头像。短横屏将预估移至地图下方，小屏可横滑队员行，管理和复盘等可在面板内滚动。尊重减少动画设置。

## 验收记录

环境为 Windows，Node.js 24.15.0，本机 Chrome 158.0.8127.108，无头单浏览器，Playwright Core，页面顺序执行。游戏输入测试读取公开状态并用离线引擎选策略，实际派遣、招募、选岗、换班、重试都通过可见控件进行。自动化时长只用于复测，和自然游玩时长分开。

| 类别 | 实测 | 证据 |
| --- | --- | --- |
| 正常界面，模拟触控 | 新档种子 20261201，390×844，首日横转 844×390 后回竖屏并刷新。早市、玩具工坊、手偶剧团，126/126，信任 100，物资 114，共建 13/13。复盘、重排第 21 天、重开，901 次点按，脚本累计 9.8 秒 | [轨迹](D:/boopland/.qa/upgrade88/rescue-dispatch/touch.json) · [开场](D:/boopland/.qa/upgrade88/rescue-dispatch/touch-start.png) · [派遣](D:/boopland/.qa/upgrade88/rescue-dispatch/touch-away.png) · [通关](D:/boopland/.qa/upgrade88/rescue-dispatch/touch-result-21.png) |
| 正常界面，鼠标 | 同种子，1280×720，错峰、慢递信局、灯笼游园会，125/126，信任 100，物资 62，共建 10/13。重排和重开，899 次点击，脚本累计 7.0 秒 | [轨迹](D:/boopland/.qa/upgrade88/rescue-dispatch/mouse.json) · [班表](D:/boopland/.qa/upgrade88/rescue-dispatch/mouse-plan-15.png) · [结算](D:/boopland/.qa/upgrade88/rescue-dispatch/mouse-result-21.png) |
| 正常界面，鼠标每日 | 20261216 结余题，完成 5 单含⑥，结余 34，门槛 27。重排后放空至失败，再重排并推进，主线和每日分开恢复 | [轨迹](D:/boopland/.qa/upgrade88/rescue-dispatch/daily.json) · [失败](D:/boopland/.qa/upgrade88/rescue-dispatch/daily-daily-loss.png) |
| 原回归 | 保留 214 次策略操作走完常规八日，47/48，信任 100。file 与随机端口 HTTP、六人、八语切换、触控、读档、重开。额外注入损坏字符串和拒绝存储，后者仍能推进至真实失败 | [原脚本](./browser-check.cjs) · [日志](D:/boopland/.qa/upgrade88/rescue-dispatch/legacy.log) |
| 引擎与内容 | 24/24 测试，含原 32 种子和 100 次风险读档。4 条跨周组合 × 3 班全通，4 个早市解均 126/126。12 月每日 31 题全通，6 题全单。迁移复核 263 次，覆盖 8 日和 5 阶段，旧胜档可续第 9 天 | [测试](D:/boopland/.qa/upgrade88/rescue-dispatch/node.log) · [求解](D:/boopland/.qa/upgrade88/rescue-dispatch/solver.json) · [迁移](D:/boopland/.qa/upgrade88/rescue-dispatch/migration.log) |
| 布局注入 | 引擎合法动作生成存档后注入。第 15 天六人调度及暂停 72 组；第 8 天准备、第 21 天开场与获胜 216 组，遍历 6 张任务、预估、管理和复盘等。无检测到的页面溢出、脚本错误或缺键 | [六人](D:/boopland/.qa/upgrade88/rescue-dispatch/layout.json) · [后期](D:/boopland/.qa/upgrade88/rescue-dispatch/matrix.json) · [德语短横屏](D:/boopland/.qa/upgrade88/rescue-dispatch/matrix-prep568.png) |
| 集成与故障注入 | v1 出勤中迁移、Esc、合成 visibilitychange、脚本故意中断后重试、慢加载、独立返回、中文大厅搜索进入及取消、iframe 返回、前进后退保留筛选、独立德语加载中返回。预期请求中断单列 | [脚本](D:/boopland/.qa/upgrade88/rescue-dispatch/run.cjs) · [日志](D:/boopland/.qa/upgrade88/rescue-dispatch/integration.json) · [慢加载](D:/boopland/.qa/upgrade88/rescue-dispatch/integration-slow.png) |

八语为 zh-CN、en、ja、ko、fr、de、es、pt-BR，共 227 键。九视口为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。初测修正了短横屏按钮压住页脚、file 切换语言时图标引用、320 宽结算头像溢出，以及反馈状态引用错误，复测结果见上表。

## 九维观察与边界

| 维度 | 观察和限制 |
| --- | --- |
| D1 玩法 | [跨周两选一](D:/boopland/.qa/upgrade88/rescue-dispatch/touch-branches-8.png)改变前置站点、接棒人和下一周成本。两条路线仍共用六个站点。 |
| D2 反馈 | [预估](D:/boopland/.qa/upgrade88/rescue-dispatch/touch-compare.png)可直接选人，派出仍需确认。跳时只按事件和理论最晚出发点停，不替选定队伍保留时间。 |
| D3 引导 | [首日复盘](D:/boopland/.qa/upgrade88/rescue-dispatch/touch-result-1.png)提示选岗，[手记](D:/boopland/.qa/upgrade88/rescue-dispatch/touch-review-9.png)可回看搭配。未做陌生玩家可用性访谈。 |
| D4 公平 | [求解日志](D:/boopland/.qa/upgrade88/rescue-dispatch/solve.log)证明存在稳定通关方案，早市熟练路线收益高。未穷举最优策略或测玩家胜率。 |
| D5 完整度 | [鼠标全程](D:/boopland/.qa/upgrade88/rescue-dispatch/mouse.log)覆盖开局、续周、收官及重新开始。旧档以前的逐单数据无法还原。 |
| D6 深度 | [共建日](D:/boopland/.qa/upgrade88/rescue-dispatch/touch-pledge.png)使后期预算与返程继续相关。六类每日条件循环，完全培养后常规单难度偏低。 |
| D7 美术 | [岗位](D:/boopland/.qa/upgrade88/rescue-dispatch/mouse-choose-role.png)和[项目](D:/boopland/.qa/upgrade88/rescue-dispatch/mouse-branches-14.png)融入人物纸卡，移动使用离散回合头像和路线。未逐帧绘制人物动作。 |
| D9 稳定 | [触控](D:/boopland/.qa/upgrade88/rescue-dispatch/touch.json)、[鼠标](D:/boopland/.qa/upgrade88/rescue-dispatch/mouse.json)记录浏览器版本、逐日累计秒数及错误。未做长时间内存、持续帧率、生产统计或多标签并发写档测试。 |
| D10 适配 | [小屏结算](D:/boopland/.qa/upgrade88/rescue-dispatch/matrix-won320.png)与九视口八语矩阵通过。中文实际走完新流程，英文和德语抽看，其他语言检查覆盖、占位、布局及切换。未做母语审校、实体手机、Safari、Firefox 或辅助技术完整验收。 |

## 顺序复验

在本机 PowerShell 执行。脚本路径采用委托指定的现有 Chrome 和 Playwright Core。先跑求解脚本生成布局档与每日策略。每日浏览器脚本按机器本地日期取题，跨月应更新求解日期范围。[引擎求解](D:/boopland/.qa/upgrade88/rescue-dispatch/solve.cjs)、[迁移](D:/boopland/.qa/upgrade88/rescue-dispatch/migration.cjs)、[界面](D:/boopland/.qa/upgrade88/rescue-dispatch/run.cjs)、[布局](D:/boopland/.qa/upgrade88/rescue-dispatch/layout.cjs)和[后期矩阵](D:/boopland/.qa/upgrade88/rescue-dispatch/matrix.cjs)在 Q。控制台输出可另存日志。

```powershell
Set-Location D:/boopland/boopland/games/rescue-dispatch
node --test engine.test.cjs content.test.cjs
node browser-check.cjs
Set-Location D:/boopland/.qa/upgrade88/rescue-dispatch
node solve.cjs
node migration.cjs
node run.cjs touch
node run.cjs mouse
node run.cjs daily
node run.cjs integration
node layout.cjs
node matrix.cjs
```
