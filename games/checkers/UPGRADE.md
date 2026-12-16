# 纸上西洋跳棋 · 2026-12-16 升级验收

会话 18，Codex。基线为 1c78f0c，验收对象为本目录未提交的工作区版本。旧大厅 86.3 分，历史四项基础分 88.3，传统牌棋扣 2。本报告只交付证据，评分和大厅登记由主会话统一处理。保留 [入口](index.html)、定稿 [cover-art-v2.webp](cover-art-v2.webp) 和 #fdefd9，八语简介见 [upgrade-entry.json](upgrade-entry.json)。未改公共资源、音乐和大厅文件。

## 这次改了什么

- 保留英式 8×8 规则、自由单局、三局手记赛、原来的逐落点输入、键盘、悔棋、重开和续局。全局有吃必吃，可任选合法分支，普通子只能前进，升王即换手。重复局面要求同一方行棋，连续 80 个半回合无吃子且无普通子移动也判和。
- 以前电脑一次提交整条路线，现在逐跳显示、逐跳保存。虚线标出可动子和待吃子，暖金色落点与皇冠格区分普通落子与升王。手绘开局示意、轨迹和皇冠配合原有木框、水彩格、陶土及乌木棋子。减少动态效果时跳过移动动画。
- 练习仍保留随机选择，棋友常规深度三层，高手从五层改为七层，八子以内最多九层，后两档延伸计算强制交换。迭代加深保留最后完整一层，节点预算分别为 3500 和 19500。残局估值鼓励优势方接近对手。
- 12 课从连续跳吃、回环、封锁到让子和接应。另有 60 个独立每日题，按本地日历日期轮换，旧题续局保留原日期。黑方限 1 至 4 手，连跳算一手。题目专用搜索检查全部合法防守，红方优先反驳失误，否则尽量拖长。黑方已无法保证限手取胜时题目结束，仍可回退重试。无提示、无回退得 ★，辅助完成记 ✓，同题保留较好记录。
- 新增同机双人和三局杯赛。A、B 每局交换执色，按人计胜 1、和 ½，三局打满。杯赛可复盘，禁提示、悔棋和从棋谱重走。视角用 ⇅ 手动翻转，棋子和坐标保持正向。
- 复盘可拖动进度条或逐手查看，显示路径、吃子、加冕和下一手强制跳吃。可在允许的位置查看建议路线，确认重走后才截断后续棋谱。人机对弈限己方回合重走。只回看当前局已完成的手，上一页保留成绩。
- 复用 boopland-checkers-v1，通过重放验证存档。起始题号、日期及用过辅助的标记按需保存，成绩另存 boopland-checkers-v1-book。保持原来的单份活动棋局，新建会覆盖它，菜单提供提示。存储不可用时仍可在内存中玩。

## 操作复现

1. [开始页](../../../.qa/upgrade88/checkers/welcome.png) 选「残局课」第 1 题。试点 a3，不能绕过吃子。点 c3、e5，刷新继续，再点 g7。[连跳中途](../../../.qa/upgrade88/checkers/chain.png)。
2. 第 2 题 b4 → d6 → f8，见 [升王落点](../../../.qa/upgrade88/checkers/crown-step.png) 和 [结束](../../../.qa/upgrade88/checkers/crown-end.png)。第 3 题 c3 → e5 → g3 → e1 → c3，在 g3 旋屏并翻转，观察 [回环与王](../../../.qa/upgrade88/checkers/touch-loop.png)。
3. 第 4 题先试 e5 → c7，红方可令黑方无法在两手内获胜，见 [失败说明](../../../.qa/upgrade88/checkers/mistake.png)。再试 e7 → c5，红方 a5 → b4 后走 c5 → a3。第 5 题走 d2 → e3，红王 g1 → f2 后跳回 g1，h2 被堵即胜。
4. 第 12 题完成后进 [复盘](../../../.qa/upgrade88/checkers/review.png)，回到第 4 手比较 [建议 g1 → f2](../../../.qa/upgrade88/checkers/coach.png)。选择「从此重走」，先取消再确认。选每日题，观察 [提示](../../../.qa/upgrade88/checkers/daily-hint.png) 与 [结算](../../../.qa/upgrade88/checkers/daily-win.png)。
5. 在「对弈」选「双人杯赛」，根据 [三局路线](../../../.qa/upgrade88/checkers/routes.json) 轮流落子。编号以 a8 为 0，向右递增，h1 为 63。检查 [第二局 A 执红](../../../.qa/upgrade88/checkers/cup1.png) 和 [最终积分](../../../.qa/upgrade88/checkers/cup2.png)。

## 实测与证据

Windows 11 Pro，Chrome 158.0.8127.108，无头单页顺序执行，Node 24.15.0。界面操作由脚本驱动，包含鼠标、键盘和模拟触控。HTTP 服务使用回环随机端口及 /preview/ 子目录。测试材料在工作区的 [独立 QA 目录](../../../.qa/upgrade88/checkers/)，随本机工作区保留，未打进游戏。

| 范围 | 实测记录与边界 |
| --- | --- |
| 正常 UI | [Playwright 脚本](../../../.qa/upgrade88/checkers/verify.cjs) 与 [日志](../../../.qa/upgrade88/checkers/browser.json)。全程 83.781 秒，含等待、截图和布局检查。新档鼠标连跳、刷新续跳、重开，模拟触控完成回环、错误分支及重试。12 课和 12 月 16 日每日题均按界面完成。[课表](../../../.qa/upgrade88/checkers/lessons-complete.png)。脚本用预定路线或读取存档交给引擎选子，再逐格点击，无写档通关。 |
| 完整对局 | 双人杯三局分别走 31、30、33 个半回合，A 执黑、红、黑各胜一次，3 比 0。练习单局种子 1736115711，黑方由高手搜索辅助选择，37 个半回合吃光红子并再开一局，[终局](../../../.qa/upgrade88/checkers/single-finish.png)。此局操作耗时记录从开局第一轮回复后计，不能代表人类用时。 |
| 界面矩阵 | HTTP 的第 12 课游玩、结算、复盘和 [file 检查](../../../.qa/upgrade88/checkers/boundary.json) 的初始菜单、课表、杯赛各 9×8，共 432 组。检查外框、关键控件可见、语言传递和未替换键，HTTP 另查页面溢出、棋盘与面板相交，最小棋盘宽 216 CSS 像素。内部菜单允许滚动。尺寸为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。语言为 zh-CN、en、ja、ko、fr、de、es、pt-BR。每语 131 个键，中文及英文重点读屏核对，其他语言以结构、布局和抽看为主。 |
| 原测试与扩展 | [41 项通过](../../../.qa/upgrade88/checkers/regression.log)，零跳过，含父测试。[CDP 报告](../../../.qa/upgrade88/checkers/browser-report.json)。保留坐标 Map 对照、600 个稀疏局面、20 场随机对局、键盘、旧档和中途悔棋。资源测试修复版本参数处理，检查加载脚本数。胜负和、三局手记最终计分及部分连跳由合法记录注入，未把它们计为从头对局。 |
| 独立求解与搜索 | [独立校验脚本](../../../.qa/upgrade88/checkers/independent.cjs) 复用旧测试里的独立坐标走法枚举，另写局面推进及限深胜负递归。72 题互异、全部可解且不能再少一手，60 道每日题限定内均仅一个获胜首着。70 题有多种合法首着，同一局面三档共享种子 1800+n，选中限手胜着分别 34、59、70 次。[逐题线路](../../../.qa/upgrade88/checkers/independent.json)。另验双方先行的三次重复、80 手和棋和 550 个种子开局前至多 45 手。 |
| 迁移 | [基线对照](../../../.qa/upgrade88/checkers/compat.cjs) 从 Git 取 1c78f0c 的原引擎，生成 9 个三局赛和 9 个单局样本。365 次恢复比较重放、盘面和预览，其中 66 次连跳中途、36 次终局均一致。起始局面深度 1 至 5 的叶节点为 7、49、302、1469、7361。[结果](../../../.qa/upgrade88/checkers/compat.json)。 |
| 异常与暂停 | 菜单暂停 800 毫秒后仍停在第一手，继续才回复。另在 [边界脚本](../../../.qa/upgrade88/checkers/boundary.cjs) 顺序重开并立即悔棋 12 次，注入坏题号及写入拒绝，仍能 [完成并继续](../../../.qa/upgrade88/checkers/no-write.png)。旧测试另注入坏 JSON 和 localStorage 访问拒绝。单页无头 [冻结试验](../../../.qa/upgrade88/checkers/cdp-no-events.json) 没有收到 freeze 或 visibilitychange，AI 仍行动。另注入 hidden 与 visibilitychange 才验证暂停与恢复，未验证真实标签页切出。 |
| 加载和返回 | 独立 file 与 HTTP、搜索进大厅框架、[入口延迟](../../../.qa/upgrade88/checkers/loading-index.html.png) 和 [脚本延迟](../../../.qa/upgrade88/checkers/loading-engine.js.png) 中返回、故意中断 game.js 后 [重试](../../../.qa/upgrade88/checkers/load-retry.png)、开局返回、筛选保留和浏览器前进后退通过。无非预期 HTTP 错误或页面异常。未测正式站统计上报、15 秒超时、非首页滚动位置恢复。 |

## 九维观察与局限

| 维度 | 观察与局限 |
| --- | --- |
| D1 玩法 | 第 4 课同一局面两种合法跳吃产生不同限手结果。标准局仍是传统英式规则。 |
| D2 操作 | 连跳可锁子、翻转后继续和中途续档。最窄屏棋格低于 44 像素，仍需精确点按。 |
| D3 引导 | 棋盘皇冠与课题文字同步，错着能复盘并看建议。没有逐分支自然语言解说。 |
| D4 平衡 | 独立求解验证限手防守与三档首着表现。战术题样本偏重短线，不能推导长局胜率。 |
| D5 流程 | 结算、重试、翻页、续档可达。活动棋局单槽，进入下一页不能回放前页。 |
| D6 延续 | 12 课、60 题轮转和换色杯赛提供多条路线。每日题会重复，没有联网排行。 |
| D7 美术 | [常规棋盘](../../../.qa/upgrade88/checkers/desktop-zh.png) 与 [小屏菜单](../../../.qa/upgrade88/checkers/setup-small-de.png) 延用实物棋子和定稿配色。开场插图在短横屏收起。 |
| D9 稳定性 | 上述连续运行和旧档验证通过。基线对照脚本在 Node 上抽测 11 次高手搜索耗时 0.09 至 186.21 毫秒，结果受并发负载影响。同步搜索可能短暂停顿，未做低端机帧时或长时内存测试。 |
| D10 适配 | 覆盖九视口八语言和减少动态效果。无 iOS、Android 真机、Safari、Firefox、真实读屏器、多标签同步或逐语言母语审校。 |

声音按项目要求不评。无真人试玩时长、长期平衡或留存数据。三局手记仅通过规则和注入式结算检查，完整三局界面实战为双人杯。

## 复验命令

在 D:/boopland/boopland 下依次执行，需保留本机 QA 目录、Chrome、指定 Playwright Core 及基线提交。重跑会更新日志和截图，日期及对局随机种子可能变化。

~~~powershell
$env:CHECKERS_QA = 'D:/boopland/.qa/upgrade88/checkers'
node --test --test-concurrency=1 games/checkers/engine.test.cjs games/checkers/content.test.cjs games/checkers/browser.test.cjs
node "$env:CHECKERS_QA/compat.cjs"
node "$env:CHECKERS_QA/independent.cjs"
node "$env:CHECKERS_QA/verify.cjs"
node "$env:CHECKERS_QA/boundary.cjs"
~~~

