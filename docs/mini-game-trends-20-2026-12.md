# 20 款流行玩法扩充记录

开发开始：2026-12-01。最终验收：2026-12-02。仓库：D:\boopland\boopland。验收状态：已通过。

## 分类统计

| 分类 | 本批之前 | 本批新增 | 当前登记 |
| --- | ---: | ---: | ---: |
| 休闲 | 21 | 1 | 22 |
| 益智 | 32 | 1 | 33 |
| 解谜 | 15 | 4 | 19 |
| 动作 | 21 | 4 | 25 |
| 策略 | 21 | 10 | 31 |
| 棋牌 | 19 | 0 | 19 |
| 合计 | 129 | 20 | 149 |

## 选择与差异

主要参考 2025–2026 年热门作品，辅以近期仍有持续评价与内容的成熟玩法。不是 20 款最新销量榜；以官方商店描述与近期评价作为流行度线索，优先玩法差异。参考机制、原创主题/美术/关卡、全部离线单人。

时长为完整流程设计目标，不是实测保证；不靠强制等待凑时长，失败局可能更短。

参考链接为官方商店页面，查询日期为 2026-12-01。旧作的近期活跃度仅作为选型线索，未将全部参考作称为当月榜单或新发售游戏。已避开项目现有的 Shapez 式流水线、Dorfromantik 式六角田园、通用割草和农场种植。

| 游戏 | 分类 | 目标分钟 | 玩法参考 | 交付 |
| --- | --- | --- | --- | --- |
| [墨牌工坊](../games/ink-poker/index.html) | 策略 | 20–45 | [Balatro](https://store.steampowered.com/app/2379780/) | 已登记 |
| [纸塔牌途](../games/paper-spire/index.html) | 策略 | 25–50 | [Slay the Spire 2](https://store.steampowered.com/app/2868840/) | 已登记 |
| [背包远征](../games/backpack-frontier/index.html) | 策略 | 20–40 | [Backpack Battles](https://store.steampowered.com/app/2427700/) | 已登记 |
| [符号奇匣](../games/charm-reels/index.html) | 策略 | 20–35 | [CloverPit](https://store.steampowered.com/app/3314790/) | 已登记 |
| [钉阵旅人](../games/peg-expedition/index.html) | 策略 | 20–40 | [Peglin](https://store.steampowered.com/app/1296610/) | 已登记 |
| [弹球小堡](../games/ricochet-delvers/index.html) | 动作 | 20–35 | [BALL x PIT](https://store.steampowered.com/app/2062430/) | 已登记 |
| [夜班回收队](../games/salvage-shift/index.html) | 动作 | 20–40 | [R.E.P.O.](https://store.steampowered.com/app/3241660/) | 已登记 |
| [攀峰手记](../games/summit-journal/index.html) | 动作 | 20–40 | [PEAK](https://store.steampowered.com/app/3527290/) | 已登记 |
| [移门庄园](../games/room-drafts/index.html) | 解谜 | 25–50 | [Blue Prince](https://store.steampowered.com/app/1569580/) | 已登记 |
| [异样回廊](../games/corridor-anomalies/index.html) | 解谜 | 15–30 | [The Exit 8](https://store.steampowered.com/app/2653790/) | 已登记 |
| [夜访登记簿](../games/night-guestbook/index.html) | 解谜 | 20–40 | [No, I'm not a Human](https://store.steampowered.com/app/3180070/) | 已登记 |
| [街区调度局](../games/rescue-dispatch/index.html) | 策略 | 20–40 | [Dispatch](https://store.steampowered.com/app/2592160/) | 已登记 |
| [卡片聚落](../games/stack-village/index.html) | 策略 | 25–45 | [Stacklands](https://store.steampowered.com/app/1948280/) | 已登记 |
| [云港指挥台](../games/sky-traffic/index.html) | 策略 | 20–40 | [Mini Airways](https://store.steampowered.com/app/2289650/) | 已登记 |
| [街角卡牌店](../games/card-shop-notebook/index.html) | 策略 | 25–45 | [TCG Card Shop Simulator](https://store.steampowered.com/app/3070070/) | 已登记 |
| [地底手记](../games/deep-dig-notebook/index.html) | 休闲 | 20–40 | [A Game About Digging A Hole](https://store.steampowered.com/app/3244220/) | 已登记 |
| [纸兽家谱](../games/paper-beast-lineage/index.html) | 策略 | 25–50 | [Mewgenics](https://store.steampowered.com/app/686060/) | 已登记 |
| [奇物鉴定室](../games/relic-cabinet/index.html) | 解谜 | 20–40 | [Strange Antiquities](https://store.steampowered.com/app/2885870/) | 已登记 |
| [爆米花小径](../games/paper-blast-path/index.html) | 动作 | 20–35 | [Öoo](https://store.steampowered.com/app/2721890/) | 已登记 |
| [邻座小心愿](../games/seat-harmony/index.html) | 益智 | 20–35 | [Is This Seat Taken?](https://store.steampowered.com/app/3035120/) | 已登记 |

## 20 个开发会话

每个会话只负责独立游戏目录，主会话负责公共清单、字体与集成验收。用户明确要求新开 20 个会话；本批已创建 20 个，对应关系见 [threads.json](../.artifacts/trending-20-2026-12/threads.json)。

## 玩法自动测试

独立汇总执行 40 个测试文件，731/731 项通过，失败 0。包含规则边界、合法通关/多回合模拟、存档及异常数据验证；具体覆盖以各游戏 README 和测试文件为准。

另执行 3 份独立浏览器脚本（背包远征、夜班回收队、街区调度局），3 份正常退出。它们的场景数独立记录，不混入上述 Node 测试计数。

规则审查分为第 1–10 款与第 11–20 款，记录可复现的问题、修复和复验，避免把仅修改内部状态的测试当成合法通关证据。

独立审查记录 13 处问题，已复验修复 13 处。问题集中于人为构造的语义异常存档或非法 ID 输入：包含数组 ID、继承键和额外字段覆盖。未将这些反例描述为正常游玩必然出现的故障。

独立证据包含 2,598,960 手五张扑克牌的牌型枚举、弹球碰撞解析对照、真实物理步进、多章节合法动作流程与恢复后状态一致性。具体方法、覆盖范围及作者策略复用情况分别见 [A 组审查](../.artifacts/trending-20-2026-12/rule-review-a.md)、[B 组审查](../.artifacts/trending-20-2026-12/rule-review-b.md) 和 [辅助审查](../.artifacts/trending-20-2026-12/review-support.md)。

## 浏览器与小屏检查

大厅完成 40 次 file/HTTP 进入与返回验证；8 种语言检索记录。

独立浏览器验收通过 20 款、120 组场景，其中 120 组包含真实点击、触控或持续移动后的玩法结果断言；另做 480 次横竖屏检查。页面错误 0，资源加载失败 0，未解决候选问题 0。截图已人工复核，证据见 [浏览器验收](../.artifacts/trending-20-2026-12/ux-acceptance.json)。

浏览器另完成 100 次基础损坏存档恢复检查；更深入的语义异常档复现由规则审查单独记录。

独立检查 320×568、568×320、1280×720，覆盖首次说明界面与开始后的交互。滚动区域中的次要选项与始终可达的主操作分别核验。

## 插画封面检查

本批 20 款封面资源检查，20 次 SVG 解析渲染，80 次大厅 file/HTTP、桌面/移动端实际图片解码与显示检查。

![20 款新游戏插画](../.artifacts/trending-20-2026-12/covers/all-20-covers.png)

## 多语言与字体检查

捕获 20 款八语言词典；错误 0，未捕获 0。

大厅字体仅补入源字体支持的新文案字符，并保留原有字形。原有 129 款的清单和游戏资源另做哈希对比。

## 验收证据

- [本批规则和测试汇总](../.artifacts/trending-20-2026-12/expansion-results.json)
- [语言检查](../.artifacts/trending-20-2026-12/locale-results.json)
- [大厅往返检查](../.artifacts/trending-20-2026-12/lobby-results.json)
- [封面检查](../.artifacts/trending-20-2026-12/covers/verification.json)
- [最终验收](../.artifacts/trending-20-2026-12/final-acceptance.json)

自动测试并不等于穷尽所有操作，也不代表真人完整游玩时长已测量。所有游戏都在本地项目中，未自动提交或发布。

## 并行工作保留

本批期间，独立会话同时修改了口袋停车场与管线工坊的关卡内容。这些改动原样保留；本报告的新增游戏测试汇总仅计算本批 20 款，不将其他会话的测试结果重复计入。详情见 [并行工作记录](../.artifacts/trending-20-2026-12/concurrent-work.json)。
