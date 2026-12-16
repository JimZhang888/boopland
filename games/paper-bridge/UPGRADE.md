# 纸桥工程师 · 54 页工程笔记

2026-12-16，基线 `1c78f0c`，游戏目录内未提交改动。[文件校验值](../../../.qa/upgrade88/paper-bridge/checksums.json)对应本轮验收。产品面向愿意尝试结构与预算取舍的休闲解谜玩家。每页可分次搭建，试车可暂停或加速。大厅旧分 86.8，历史描述只提六关。实际接手版本已有 30 关。此次不另行打分，交由主会话统一复测。

## 内容和操作

- 原 30 关的材料、风、载荷、关卡次序、自由搭建与预算挑战均保留。新增四章 24 关，共 162 颗主线星。点关名选页，数字按钮跳到对应章。完整清单见 [README](README.md)。
- 第 31–36 关的折纸峡切去部分工作区域。即使两端都在空白处，穿过斜纹的构件也会被拒绝。第 33 关试试左跨上桁架、右跨下桁架。第 37–42 关的包裹港把货箱固定在桥面上，桥面变形仍须承受货重。第 43–48 关的偏载冰湾改变前后轮受力比例。第 49–54 关的晚霞群岛要求综合使用分跨、支撑与悬索。第 54 关要带着 8 吨吊重承受 7、9、11、13 吨四轮邮车，后轮与前轮分担 68% 和 32%。
- 日历打开本地日期的镜像关，风与轴荷另调。24 种变体按天轮换，星数和图纸独立。换日后刷新或重进每日关会换题，不会中断进行中的试车。仅保留当日页。
- 仍可点两次连线、拖动、整笔自动分段、移动节点、擦除、键盘操作。端点优先吸附，触摸时用放大镜显示落点。Ctrl+Z 撤销，Ctrl+Y 或 Ctrl+Shift+Z 重做。每页每模式保留最近 20 步，另有 A、B 两个蓝图槽，首次覆盖再点确认。可复制另一模式的设计，预算和材料仍需合规。自动蓝图留存本版实际通车过的最低花费作品。旧档只有历史最低值时无法推回当时的设计。
- 保留 120 Hz 约束求解、逐轮损伤和断裂。试车从 1× 可逐级调到 16×。双箭头向内为压，向外为拉，向下标轮载和货重。结算按轮列峰值，在原图圈出首断或峰值构件。断裂同时取决于累计损伤和伸长，峰值为平滑比值。模型用于虚构解谜。
- 从第一关左岸圆环一笔拖至右岸，直接试车会失败。在结算页选择分步修桥，按铅笔提示逐件操作或点「做这一步」，补齐 11 根木构件后再试。引导按已验证方案增删，可随时退出，每一步能撤销。使用引导仍可得星。自创方案只要通过实际载荷即可。
- 用蓝图把上述自由作品复制到预算模式，给第二个桥面节点正上方加一根两格长的多余木条。通车花费 1,416，得两星。点「试算减掉一根支撑」，接受省 72 的方案后再试，花费 1,344，得三星。试算对最多四根低受力支撑逐一做完整复测，检查断裂数不增加。最低花费指个人记录，未穷举全局最优。
- 沿用原车、河岸、工具与手册插画，增加小狗司机、铅笔、切口、承重点、货箱和断裂动画。去掉与判断无关的草地远景。大厅路径、`cover-featured.webp`、`#fcf0de` 原样保留。大厅八语简介候选见 [upgrade-entry.json](upgrade-entry.json)。未改公共文件，未加音频、构建步骤或外部请求。

## 可复验范围

本机 Windows 10.0.26300，Chrome 158.0.8127.108 无头模式，Node 24.15.0，时区 Asia/Shanghai。使用指定的 playwright-core，浏览器脚本均使用 [common.cjs](../../../.qa/upgrade88/paper-bridge/common.cjs) 在 127.0.0.1 随机端口只读提供静态文件，每次单浏览器单页。脚本使用固定本机路径。按下列顺序分别运行，截图会写回证据目录。

```powershell
Set-Location D:/boopland/boopland/games/paper-bridge
$q = 'D:/boopland/.qa/upgrade88/paper-bridge'
node --test engine.test.cjs
node "$q/solve.cjs"
node "$q/main.cjs"
node "$q/touch.cjs"
node "$q/layout.cjs"
node "$q/edges.cjs"
node "$q/freight.cjs"
```

| 证据类型 | 方法与观察 |
| --- | --- |
| 引擎与静态校验 | [91 项通过](../../../.qa/upgrade88/paper-bridge/unit.log)。保留旧测试，关数断言改为 54，旧阵风阈值仍测原第 30 关。新增镜像、禁区、分步修复、诊断和受力对照。对照试验比各构件峰值，某处加重未必改变全桥最大值。 |
| 全量求解 | [脚本](../../../.qa/upgrade88/paper-bridge/solve.cjs)、[逐关数据](../../../.qa/upgrade88/paper-bridge/solutions.json)、[日志](../../../.qa/upgrade88/paper-bridge/solve.log)。54 主线及 2026-12-01 至 24 的 24 种每日配置，合计 201 轮，其中主线 141 轮。全部合法、连通、无断裂、三星。只保留桥面，78 组均失败。 |
| 普通界面鼠标自动化 | [脚本](../../../.qa/upgrade88/paper-bridge/main.cjs)从空档在 1280×720 逐关操作。用引擎参考解计算鼠标坐标，在画布实际拖动、点材料与下一关。读取存档作断言，未注入通关状态。首关包括试败、恢复蓝图及撤销重做。连续 54 关获得 162 星，刷新后当天每日关用界面分步操作单独获得三星。[第一轮记录](../../../.qa/upgrade88/paper-bridge/main.log)耗时 217.95 秒，包括截图与 16× 加速，不能推算玩家耗时。 |
| 模拟触控 | [脚本](../../../.qa/upgrade88/paper-bridge/touch.cjs)、[结果](../../../.qa/upgrade88/paper-bridge/touch.log)。另一空档，CDP 触控拖动、取消、撤销刷新重做、试败、暂停旋转、分步修复、移点、擦除、通车、复制蓝图、减材、再通车和清空后撤销。 |
| 注入布局与语言 | [脚本](../../../.qa/upgrade88/paper-bridge/layout.cjs)、[504 组明细](../../../.qa/upgrade88/paper-bridge/layout.json)、[汇总](../../../.qa/upgrade88/paper-bridge/layout.log)。预置第 54 关双模式设计，调用共享语言接口，测预算建造、暂停、结果、自由建造、蓝图、选关、手册。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 与 zh-CN、en、ja、ko、fr、de、es、pt-BR 全组合。未检出页面溢出、受测按钮重叠、语言丢失或占位符残留。长弹层可内滚。 |
| 存档与集成 | [脚本](../../../.qa/upgrade88/paper-bridge/edges.cjs)、[日志](../../../.qa/upgrade88/paper-bridge/edges.log)。模拟 v1 非网格旧图、第 30 关三星与历史、旧日期、损坏字段、无效 JSON 以及禁用存储。另测键盘，合成 blur 和 visibilitychange，HTTP 与 file 直开返回，大厅搜索后在入口和脚本加载中取消，正常框架返回与浏览器前后退，保留搜索且未重取清单。一次故意中断翻译脚本验证重试。正常用例未捕获页面异常或 HTTP 错误。 |

[第二轮新档全流程](../../../.qa/upgrade88/paper-bridge/final-main.log)用时 218.926 秒，再次通过主线与每日关。随后仅移动被竖撑挡住的货箱图示，并让预算模式全通结算显示实得总星数。最终用[补查脚本](../../../.qa/upgrade88/paper-bridge/freight.cjs)预置 53 关三星和吊重方案，复测 42、38、53、54 关及总星数显示。见[结果](../../../.qa/upgrade88/paper-bridge/freight.log)、[货箱](../../../.qa/upgrade88/paper-bridge/freight42.png)和[全星结算](../../../.qa/upgrade88/paper-bridge/all-stars.png)。此补查不计入新档通关。

## 九维观察与局限

| 维度 | 实测与边界 |
| --- | --- |
| D1 玩法 | [无支撑首断](../../../.qa/upgrade88/paper-bridge/failure.png)与[同跨度通车](../../../.qa/upgrade88/paper-bridge/win1.png)结果不同。参考坐标已知，未做盲测。 |
| D2 操作 | [触控放大镜](../../../.qa/upgrade88/paper-bridge/touch-preview.png)、[修桥引导](../../../.qa/upgrade88/paper-bridge/touch-guide.png)和可逆操作有实测。长跨度在小屏的相邻格仍紧凑。 |
| D3 说明 | [结算图](../../../.qa/upgrade88/paper-bridge/result-3-de.png)定位首断或峰值，逐轮显示最大比例。首断未必是唯一根因。 |
| D4 公平 | [逐关方案](../../../.qa/upgrade88/paper-bridge/solutions.json)证明可解。新章从较轻载荷引入新规则，难度并非逐关递增。未统计人类首通率。 |
| D5 流程 | [主线](../../../.qa/upgrade88/paper-bridge/complete.png)、[每日](../../../.qa/upgrade88/paper-bridge/daily-win.png)、[旧档与返回](../../../.qa/upgrade88/paper-bridge/edges.log)。刷新恢复设计，不续播试车。 |
| D6 复玩 | [蓝图](../../../.qa/upgrade88/paper-bridge/plans.png)和[试算省 72](../../../.qa/upgrade88/paper-bridge/saving.png)可复现。每日 24 种循环，未实测长期留存。 |
| D7 美术 | [开场](../../../.qa/upgrade88/paper-bridge/start.png)、[群岛地形](../../../.qa/upgrade88/paper-bridge/build-5-zh-CN.png)、[试载](../../../.qa/upgrade88/paper-bridge/stress54.png)、[通车](../../../.qa/upgrade88/paper-bridge/touch-win.png)。缩小时货箱数字和受力方向比桌面难辨。 |
| D9 稳定 | [连续流程](../../../.qa/upgrade88/paper-bridge/main.log)、[存储拒绝](../../../.qa/upgrade88/paper-bridge/storage.png)及[重试](../../../.qa/upgrade88/paper-bridge/retry.png)。未做低端硬件帧率、长期存储满额或多标签竞争写入测试。 |
| D10 适配 | [布局](../../../.qa/upgrade88/paper-bridge/layout.json)、[横屏暂停](../../../.qa/upgrade88/paper-bridge/touch-hold.png)、[韩文文件直开](../../../.qa/upgrade88/paper-bridge/file.png)。中文、英文核对主要语义，其余六语核对词条、参数和布局，未做母语审校。未测实体手机、Safari、辅助读屏、真实后台切换及线上统计。 |

本轮无音频工作。全部验收为程序化测试和截图审阅，未组织真人试玩，未提交、部署或更新大厅评分。
