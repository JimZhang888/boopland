# 深夜煎饼摊 · 五夜经营验收记录

2026-12-16，基线 `700f28e`，工作区未提交改造。入口仍为 [index.html](./index.html)，休闲、双锅计时经营，适合想在几分钟里兼顾火候和收支的玩家。旧榜 83.3，历史评语提到经营跨度较小。本记录给出复测依据，分项和总分留给集成人统一评定。

## 变化与复现

- [开摊页][start] 主入口进入五夜经营。原 120 秒经典局在同页，双锅、五种配料、三席排队、连击、火候、暂停、鼠标触屏、键盘和原有音效开关均保留。定稿封面仍为 `cover-art-v2.webp`，卡色 `#fdf2df`，没有修改公共文件。[八语大厅简介](./upgrade-entry.json) 供集成人合并。
- 在[备料页][plan]按「需求」选数量，家常料 ¥5、精选料 ¥8。每摊一次消耗一份，缺货自动花 ¥11 现补，余料不结转。可以少备、留钱买设备，也能多备以防损耗。每夜至多买一件，热茶延长等候、温控锅延缓过火、回收盒从每夜头两张废饼各收回 ¥5。净赚同时考虑备货、加购、回收。设备单独从本金扣。只有出餐和净赚都达标才推进。
- 首单选锅，摊饼，等锅铲与绿区出现再翻面，点鸡蛋、薄脆，卷好点客人。小票逐项打勾，配料可以再点撤回。第二夜优先交急单，第三夜注意星标客人的两面火候。[第四夜首单][pair]两锅分别放鸡蛋薄脆与鸡蛋生菜，卷好后点一次客人。配对前不会扣任何一张饼，顺序可交换。第五夜混排三类订单。具体目标和按键见 [README](./README.md)。
- 完成全部订单、满足所有特殊要求且无错交、无废饼得金印。五印优先触发「五印摊主」。其他情况以结余 ¥680 为界分为「街角新店」和「街坊的深夜食堂」。结局可重新经营。失败或暂停后重新备料只重置本夜。
- 原最高纪录键 `boopland-midnight-pancake-best-v1` 保持原格式。经营进度使用 `boopland-midnight-pancake-nights-v1`，每 2 秒、暂停及结算时存操作序列，恢复时按 50 ms 步长重放，不直接信任余额与解锁值。刷新后从主入口手动继续。非法输入或不可重放的账本回到新档。存储被拒绝时当前页面仍可玩。

## 实测范围

Windows 10.0.26300 x64 环境，本机 Chrome 158.0.8127.108 无头模式，Node 24.15.0 与指定 playwright-core。所有测试按单浏览器、单页、随机回环端口顺序执行，未开声音。浏览器自动化通过 DOM 读取可见小票对应的配方位、计时状态和命中区域，使用鼠标、模拟触控或键盘发出真实输入。没有独立真人盲玩，作者已了解规则。

| 夜 | 输入 / 购置 | 出餐 | 营业额 | 备料 | 净赚 | 夜末本金 | 游戏内用时 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 鼠标，家常 | 4 | 73 | 20 | 53 | 101 | 23.35 s |
| 2 | 模拟触控，家常、热茶 48 | 6 | 139 | 30 | 109 | 162 | 30.10 s |
| 3 | 鼠标，精选、温控锅 62 | 6 | 191 | 48 | 143 | 243 | 28.20 s |
| 4 | 模拟触控，精选 | 8 | 272 | 80 | 192 | 435 | 44.55 s |
| 5 | 鼠标，精选 | 10 | 394 | 104 | 290 | 725 | 49.85 s |

**正常界面**　[play.cjs][play] 从空白上下文实际开局，不改计时、游戏状态或存档。第二夜暂停旋转、第三夜打开帮助和刷新续玩，各夜首单重复点击交单区，读数不重复增加。[复跑日志][live] 与 [五夜操作记录][record] 对应上表，34 单、39 张饼、5 枚金印、结余 ¥725。[末夜账单][receipt] 可核算 435 + 394 − 104 = 725。[结局][end] 后重新开摊，故意烧糊并等到关门，见 [失败页][loss]，重备后恢复 ¥48 并再次交单。完整脚本墙钟约 248 秒，包括失败等待与重试。首轮同路线结余 ¥733，客人剩余耐心影响小费。首轮曾发现小票纸纹相对地址错误，已修复并复跑。复跑后单独补强了双份精选单的判定，要求两张都完美，另增加翻面锅铲和过火提示。复跑记录两张都完美，最终版矩阵再次重放该记录。

**纯模拟触控对照**　[touch.cjs][touch] 另从新档以 390×844 触控操作。先选超预算设备核对禁用，撤销后故意丢弃五张再完成四单。[第一次][touchloss] 营业额 ¥74，备料 ¥20，补货 ¥55，净赚 −¥1，出餐达标但亏损，重试仍有本金 ¥48。[第二次][touchwin] 无丢弃，营业额同为 ¥74，净赚 ¥54，本金 ¥102，点击进入第二夜。见 [触控日志][touchlog]。

**引擎和静态检查**　在游戏目录运行 `node --test engine.test.cjs integration.test.cjs nights.test.cjs`。[26 项通过][engine]。保留原 17 项，资源检查先剥离版本查询串，动态文案检查展开五夜键名。新增全夜三路线、缺货、烧糊、退款上限、失败回滚、双份原子交单、超时、重复交单、温控锅、错误输入和存档重放。相同的 5 秒翻面在无温控锅时错过完美，使用温控锅可保留完美并获得星标与精选奖励。引擎三条路线都从初始本金出发，标准无损、精选首夜损失一张、多备并购置三件设备分别以 ¥780、¥856、¥581 完成，覆盖三种结局。开店和街坊结局只做引擎求解。

**存档与异常注入**　[edges.cjs][edges]、[日志][edgeslog]。注入旧最高额 860、非法 JSON、超量采购、动作顺序不合法、未知版本、负纪录和空记录，检查回退和兼容。实操双锅一正一反时刷新，恢复配料、选锅、错误交单后改交、重复按键、暂停和经典局切换。主动派发失焦事件验证暂停。通过初始化脚本拒绝 localStorage 读取，西班牙语 320×568 下仍能触控交单并提示仅本页保存。

**布局矩阵**　[matrix.cjs][matrix] 注入实际第四夜账本，结算前重放末夜最后一次交单之前的记录，使用共享语言接口逐次切换，最后一次交单仍点界面。按开场、备料、营业、暂停、结算、结局六状态，交叉九视口和中、英、日、韩、法、德、西、巴葡八语。[432 组结果][grid] 和 [摘要][gridlog] 记录页面滚动、组件溢出、控件中心命中、标题语言、文本占位与返回链接。收敛后检查无告警。布局测试开启减少动态效果，正常流程保留动画。

视口为 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。图例见 [320 德文][small]、[568 德文][wide]、[844 法文][fr]、[桌面营业][desk]、[横屏结算][shortbill]。重点核对中文与英文的操作、结算语义，其余六语检查覆盖、关键数字和布局，未做母语审校。

**加载与返回**　法语 file 直开交单后返回大厅，日语 HTTP 独立页在食材故障重试后返回。中文大厅搜索原名，入口、JS、图片分别延迟，在 0%、50%、97% 取消并保持原搜索，模拟脚本失败后重试进入游戏，开局后返回，测试浏览器前进后退。对应流程大厅 HTML 请求一次。见 [大厅搜索][hall]、[图片加载中][loading]、[失败重试][retry]。加载器统计 6 个外部脚本，等待两锅与食材图片，保留统计脚本。

**经典局**　[classic.cjs][classic] 与 [运行记录][classiclog] 使用英文，从双锅同步摊饼开始，鼠标和键盘连续交两单，模拟触控短横屏再交三单，后续观察流失、三阶段变化与收摊。5 单、5 连击、¥95，6 人离开、0 张废饼。重开金额归零，刷新保留最高额。脚本只在页面加了 requestAnimationFrame 采样，不改时钟。该次墙钟 120580 ms，17080 份回调间隔，中位 6.9 ms、P95 7.1 ms、最大 277.7 ms。含截图与切换视口，存在长帧，回调间隔不等于设备实际渲染帧率。首版脚本在首两单后未等下一位到达就读取空队列，现已改成等待有效小票后再操作并通过完整回合。

## 分项观察与边界

| 维度 | 可复核观察 | 局限 |
| --- | --- | --- |
| D1 核心玩法 | [双份单][pair] 需要同时占两锅，逢急单时有先做哪一单的取舍。经典局仍可随时进入。 | 经营局普通单按熟练度可单锅依次完成。 |
| D2 操作反馈 | [锅铲][turner]、火候星、逐项勾选、顾客表情、配料撤回与重复点击校验。 | 一旦卷好不能拆开，做错的饼只能改交或丢弃。 |
| D3 引导 | [备料页][plan] 给出需求、成本、主题要求，失败对照实际净赚与目标。 | 部分小屏收起客人姓名，详细规则需要打开问号。 |
| D4 公平与难度 | [引擎][engine] 验证两面火候、设备差异、余料成本、重复交单、超时和三条全通路线。 | 没有新手群体数据，三种策略无法证明全面平衡。 |
| D5 完成度 | [正常五夜][live]、[失败][loss]、[刷新和切换][edgeslog] 均有闭环。 | 经典局延续原行为，只记最高营业额，关页不能续锅。 |
| D6 持续体验 | [账本][record] 可复算五夜本金、升级和金印，特殊单逐夜叠加，三种结局。 | 主线订单配方与出场顺序固定，重玩差异来自经营操作和经典随机局。 |
| D7 美术 | [桌面出餐][desk] 和 [双锅][pair] 保留原有食物图、木案板和纸票，新绘人物、锅铲、升级器物和焦斑。 | 小视口五配料仍靠图形识别，卷饼沿用同一成品图，配方细节看食材勾选。 |
| D9 稳定性 | [连续实测][classiclog]、[故障注入][edgeslog]、[重放测试][engine]。 | 未做长时间后台冻结、并发多标签写入、断电或实际磁盘配额测试。极端操作日志超过每夜 4096 项将按异常档回退。 |
| D10 易用性 | [布局结果][grid] 覆盖八语、九视口和状态切换，实测鼠标、键盘、模拟触控及返回传参。 | 短横屏部分辅助标签较小，未测实体手机、原生安全区、屏幕阅读器、系统放大、多标签语种同步、Safari 或 Firefox。 |

音频按要求不参与验收。未做线上统计、生产部署、母语用户研究或大厅改文案后的字体检查。没有更新公共文件或自行评分。

## 独立复验

证据均位于本工作区的 [QA 目录](../../../.qa/upgrade45/midnight-pancake/)。在该目录按下列次序逐条运行。共享 [base.cjs][base] 使用项目目录作为静态根，测试页面单开且串行。`play.cjs` 会生成布局测试用的实际操作记录，先跑完整流程再跑矩阵。因触控时机和帧间隔不同，实测金额可能变化。

```powershell
node play.cjs
node matrix.cjs
node edges.cjs
node classic.cjs
node touch.cjs
```


[start]: ../../../.qa/upgrade45/midnight-pancake/welcome.png
[plan]: ../../../.qa/upgrade45/midnight-pancake/n2-plan.png
[pair]: ../../../.qa/upgrade45/midnight-pancake/n4-1-cook.png
[play]: ../../../.qa/upgrade45/midnight-pancake/play.cjs
[live]: ../../../.qa/upgrade45/midnight-pancake/play.log
[record]: ../../../.qa/upgrade45/midnight-pancake/live5.json
[receipt]: ../../../.qa/upgrade45/midnight-pancake/n5-receipt.png
[end]: ../../../.qa/upgrade45/midnight-pancake/ending.png
[loss]: ../../../.qa/upgrade45/midnight-pancake/failure.png
[engine]: ../../../.qa/upgrade45/midnight-pancake/engine.log
[edges]: ../../../.qa/upgrade45/midnight-pancake/edges.cjs
[edgeslog]: ../../../.qa/upgrade45/midnight-pancake/edges.log
[matrix]: ../../../.qa/upgrade45/midnight-pancake/matrix.cjs
[grid]: ../../../.qa/upgrade45/midnight-pancake/matrix.json
[gridlog]: ../../../.qa/upgrade45/midnight-pancake/matrix.log
[small]: ../../../.qa/upgrade45/midnight-pancake/grid-playing-320-de.png
[wide]: ../../../.qa/upgrade45/midnight-pancake/grid-playing-568-de.png
[fr]: ../../../.qa/upgrade45/midnight-pancake/grid-playing-844-fr.png
[desk]: ../../../.qa/upgrade45/midnight-pancake/grid-playing-1280-zh-CN.png
[shortbill]: ../../../.qa/upgrade45/midnight-pancake/grid-finished-568-de.png
[hall]: ../../../.qa/upgrade45/midnight-pancake/lobby-search.png
[loading]: ../../../.qa/upgrade45/midnight-pancake/loading-egg.png
[retry]: ../../../.qa/upgrade45/midnight-pancake/lobby-retry.png
[classic]: ../../../.qa/upgrade45/midnight-pancake/classic.cjs
[classiclog]: ../../../.qa/upgrade45/midnight-pancake/classic.log
[turner]: ../../../.qa/upgrade45/midnight-pancake/classic-turner.png
[base]: ../../../.qa/upgrade45/midnight-pancake/base.cjs
[touch]: ../../../.qa/upgrade45/midnight-pancake/touch.cjs
[touchlog]: ../../../.qa/upgrade45/midnight-pancake/touch.log
[touchloss]: ../../../.qa/upgrade45/midnight-pancake/touch-loss.png
[touchwin]: ../../../.qa/upgrade45/midnight-pancake/touch-win.png
