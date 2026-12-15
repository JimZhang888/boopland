# 一页侦探 · 夜展手记

2026-12-16，基线 `700f28e` 的工作区修改。适合喜欢日常推理、希望分段阅读的玩家。无倒计时，以点按为主。原大厅按四维历史口径登记 81.3，主要短板为解完三案后变化有限。本次未自行评分、未改公共清单或封面，未提交和部署。

## 可以直接复现的变化

- [首案](../../../.qa/upgrade45/one-page-detective/first.png)仍是雨夜来信。三张原现场图、九人头像、老案编号、两组矛盾和排序答案均保留。补齐来信全程单人经手的相机信息、画廊开馆连续画面和清洁工具使用记录，避免仅由 14:10 推断 14:00。大厅继续使用 `cover-art-v2.webp` 与 `#fbeedc`，建议合并文案见 [upgrade-entry.json](upgrade-entry.json)。
- 打开[案卷夹](../../../.qa/upgrade45/one-page-detective/all.png)，可直接挑选十二案，查看搜证数、结案标记和无提示无误判星印。第四至十二案以第一封请柬和最后一盏展灯串起夜展。操作[物证台](../../../.qa/upgrade45/one-page-detective/desk.png)上的六张卡片，先在手记里[并排读证词与记录](../../../.qa/upgrade45/one-page-detective/case12-match.png)。只有同一件事的时刻确实矛盾才成立。答错会区分事件不符和校准后吻合。
- 找齐两处矛盾后，用[推理链](../../../.qa/upgrade45/one-page-detective/stitched.png)挑两件当日相关证物，提交一个中间推论。选错组合、推论、人物、顺序分别反馈，保留选择。对照三条设备记录排出时间线，结案显示[人物、推论、经过与余韵](../../../.qa/upgrade45/one-page-detective/end-11-touch.png)。从第二阶段退出再打开，已核实的证据链会保留。
- 提示按缺失物证、证词、推理链、时间线分段。点「再想一步」才展开下一层。给操作方法、校时规则或要重读的证人，避免直接给出经手人、完整配对或答案顺序。[提示示例](../../../.qa/upgrade45/one-page-detective/hint-6.png)。
- 随机案单独占一个槽位。种子决定题型、记录、证词、误差、物证位置、名单及选项。换案排除当前题型，已经调查的未结案卷需确认覆盖。重查同一个随机案不重复累计随机结案数。随机模式复用九个故事场合，并非无限新剧情。
- 原存储键不变，原有三案按原位置校验，新增推论、星印、随机案与计数。旧档已结案不会凭空补星。暂停按钮、页面隐藏或冻结处理、自动保存和拒存提示均已接入。新入口仍加载共享语言、统计和加载器，启动脚本为 8 项。没有声音或音乐改动。

## 固定解的复查路径

下表含答案。先收齐六件物证，再选证词和记录指出两处矛盾。夜展案用现场数字对应下表的两件物证，选出中间结论，按实际时间升序。首三案按因果排序。原案是图文证据，新增案以记录为准，默认个人印记、票号、车轮与值班簿按当日登记使用。

| 案 | 锁定经手人的依据 | 校时或因果 |
|---|---|---|
| 01 雨夜的来信 | 19:07 拍到许舟，连续经手记录排除换手 | 打湿、晾干、入抽屉 |
| 02 歪掉的画 | 阿禾独自在场，刷子与画框留下相符痕迹 | 洒水、清理、碰歪 |
| 03 消失的月光花 | 小满签名的搬运单、门锁时间与轮印 | 报警、运出、放入阴棚 |
| 04 镜里的邮戳 | 3＋5，镜像倒读成 ▲◆●，林岚 | 开门、投信、熄灯 |
| 05 没有署名的星 | 4＋6，袖章同时有 ▲ 和 ■ 的是阿禾 | 天窗、合影、挂星 |
| 06 轻了一只盆 | 2＋4，230 − 45 = 185 g，苏青 | 移苗、停泵、落帘 |
| 07 少一格的底片 | 1＋4，孔位互补为 ○●○●○，莫末 | 取片、亮招牌、预热完毕 |
| 08 迟到的影子 | 6＋3，16:19 落在季白的投影灯班次 | 售罄、合帘、移灯 |
| 09 轮印的尽头 | 1＋3，480 cm 除以四圈得 120 cm，周远 | 装车、开风扇、开门 |
| 10 反向的座次 | 2＋3，正面③对应背面①，许舟 | 收牌、熄火、送茶 |
| 11 未打孔的票 | 5＋1，剔除两张入场票后余 #91-1，唐糖 | 放映结束、关门、取旗 |
| 12 午夜接力 | 5＋3，23:31 至 23:45 交班三次回到①，小满 | 闭馆、熄灯、末班车 |

例如第 12 案，用物证 1 反驳小满的 23:40，物证 5 反驳周远的 23:47。苏青报的末班车 23:50 与慢四分钟的记录吻合。先拿昨日存根验证会失败，换成当日交接簿再核对。提交错误人物和错误时间线后仍可原地改正。

## 验证与复跑

环境为 Windows 11 Pro，本机 Chrome 158.0.8127.108 无头模式，Node 24.15.0，指定 playwright-core。以下脚本按顺序独立运行。共用的 [base.cjs](../../../.qa/upgrade45/one-page-detective/base.cjs) 只启动一个 Chrome 和一个页面，HTTP 绑定回环地址随机端口，静音。浏览器脚本位于 [QA 目录](../../../.qa/upgrade45/one-page-detective/)。

```powershell
Set-Location D:/boopland/boopland
node games/one-page-detective/verify.cjs
Set-Location D:/boopland/.qa/upgrade45/one-page-detective
node play.cjs
node look.cjs
node matrix.cjs
node integration.cjs
```

1. **正常 UI 自动操作**　[play.cjs](../../../.qa/upgrade45/one-page-detective/play.cjs) 与 [日志](../../../.qa/upgrade45/one-page-detective/play.log)。同一页连续 37.009 秒，脚本计数 513 次 click/tap，另有键盘切页和 Escape。桌面从新档顺序解完[十二案](../../../.qa/upgrade45/one-page-detective/complete.png)，完成随机案 144219313，换案、取消、确认、重查首案。另以 localhost 独立源[新档触控](../../../.qa/upgrade45/one-page-detective/fresh-phone.png)，竖屏解首案、横屏重试首案、小屏解第十二案、横屏解随机案 3776301134。测了错配、错推、选错人和排序、手动暂停、刷新延续、重查不清其他案。脚本用本地题库计算操作路线，页面只读存档用于断言，不向游戏注入答案或进度。耗时是自动化时长。随机数每次运行会变化。
2. **引擎**　[verify.cjs](verify.cjs) 与 [日志](../../../.qa/upgrade45/one-page-detective/engine.log)。保留旧测的全配对、重复搜证、重复矛盾、排序边界、坏档、语言参数、入口和大厅项。12 案加随机槽共 234 组证词配对、450 组证据推论、234 组人物与顺序。另抽样 4,500 个种子，从英文显示记录解析钟差，交叉核对八语的记录、证词、名册和时间线，按九种规则独立筛出唯一人选。每题型都观察到 18 种人物与顺序组合。取其中 450 案再做组合穷举，含固定案和随机槽累计 8,334 组比对、20,700 组推论、8,334 组重建。每案只接受两组矛盾、一种有效推论组合（夜展案）和一种最终结论。有限抽样不等于遍历全部 32 位种子，旧案语义依靠上表人工核对。
3. **布局与语言**　[matrix.cjs](../../../.qa/upgrade45/one-page-detective/matrix.cjs) 用共享语言接口和 DOM 点击运行 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，与 zh-CN、en、ja、ko、fr、de、es、pt-BR 交叉。每组测老案、案卷夹、夜展、比对、错误、提示、矛盾、推理链、重建、结案、暂停。共 [792 个状态](../../../.qa/upgrade45/one-page-detective/matrix.json)，[外框越界、文案占位、语言链接、热点中心等检查零异常](../../../.qa/upgrade45/one-page-detective/matrix.log)。长手记与弹窗内部可滚动，最短手记可视区 94px。另用 [look.cjs](../../../.qa/upgrade45/one-page-detective/look.cjs) 检视[手机比对](../../../.qa/upgrade45/one-page-detective/small.png)和[横屏比对](../../../.qa/upgrade45/one-page-detective/landscape.png)。中文、英文复核核心语义，其他六语检查结构、数值与版面并抽看部分界面，未由母语人员逐句复审。
4. **集成与异常注入**　[integration.cjs](../../../.qa/upgrade45/one-page-detective/integration.cjs) 和 [日志](../../../.qa/upgrade45/one-page-detective/integration.log)。注入 [v1 已结案及半途进度](../../../.qa/upgrade45/one-page-detective/migration.png)、坏 JSON、错类型、重复 ID、越界和伪结案。模拟拒绝存储后[显示临时保存](../../../.qa/upgrade45/one-page-detective/denied.png)，完成首案并返回。模拟语言 storage 事件和冻结事件，保留状态。CDP 冻结恢复命令前后存档相同，记录到的原生生命周期事件为空，冻结弹窗由另行派发的 freeze 事件验证。实测 [file 日语独开](../../../.qa/upgrade45/one-page-detective/file.png)、HTTP 德语独开及返回、独开慢载返回、[样式失败重试](../../../.qa/upgrade45/one-page-detective/retry.png)、[中文搜索](../../../.qa/upgrade45/one-page-detective/lobby.png)、入口 0% 和[脚本 73% 取消](../../../.qa/upgrade45/one-page-detective/lobby-script.png)、正常页内返回、前进后退。筛选保留，框架往返新增大厅文档请求 0 次。正常流程未记录脚本或 HTTP 资源错误。

## 九维观察与局限

| 维度 | 已观察及边界 |
|---|---|
| D1 核心玩法 | [互补票根](../../../.qa/upgrade45/one-page-detective/stitched.png)需先排除昨日记录再推孔位。证词部分依然采用固定的三选二结构。 |
| D2 操作反馈 | [对照显示](../../../.qa/upgrade45/one-page-detective/compare.png)、撤下选择、错误保留及重排可重试。短屏部分控件小于 44px。 |
| D3 引导 | [分层提示](../../../.qa/upgrade45/one-page-detective/hint-6.png)与校时说明可随时查看，复杂题仍要求阅读。没有陌生玩家可用性访谈。 |
| D4 公平性 | [引擎样本](../../../.qa/upgrade45/one-page-detective/engine.log)和上表验证闭合解。允许试错，不限制穷举。实际玩家难度曲线未知。 |
| D5 完成度 | [完整主线](../../../.qa/upgrade45/one-page-detective/complete.png)、随机案和续档已走通。随机进度仅保存当前一案。 |
| D6 深度 | 九类证物推断和[随机重抽](../../../.qa/upgrade45/one-page-detective/play.log)改变事实与答案。随机故事框架和人物会重现。 |
| D7 美术 | [原现场](../../../.qa/upgrade45/one-page-detective/first.png)与[手绘物证台](../../../.qa/upgrade45/one-page-detective/desk.png)沿用纸色、角色及器物。新案是桌面特写，未新增九幅全景图。 |
| D9 稳定性 | [连续实测](../../../.qa/upgrade45/one-page-detective/play.log)与[异常恢复](../../../.qa/upgrade45/one-page-detective/integration.log)通过，未做数小时驻留、内存曲线或真实慢网测试。 |
| D10 适配 | [德语小屏](../../../.qa/upgrade45/one-page-detective/layout-de-320.png)和[法语横屏](../../../.qa/upgrade45/one-page-detective/layout-fr-568.png)可操作。未测实体触屏、Safari、Firefox、屏幕阅读器、多标签真实联动、系统大字号或刘海安全区。 |

统计脚本保持原引用，回环与文件协议跳过上报，未部署验证线上统计。未测试大厅合入新简介后的排版、评分或翻页跨页滚动。声音依项目要求排除。

