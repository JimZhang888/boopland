# 蚂蚁王国 · 交付与实测

2026-12-15，Codex 本机开发与验收。仓库基线 `1f078f6`，本目录新增内容未提交。策略类，目标体验为一局几分钟的单指蚁巢经营。按 v2.2 记录观察，正式评分交集成人，未填榜单分。入口 [index.html](index.html)，登记数据 [catalog-entry.json](catalog-entry.json)。无音乐，无外部数据、字体或构建依赖。

## 上手

1. 点绿箭头下的铲子。第一间巢室奖励 6 粮，推荐粮仓起手。地图开局静止，建造、挖路、调工、标食源、播放或变速可启动。点天气看全程预报。
2. 点「＋」花 4 粮挖一格。也能直接点远处的麦穗、豌豆、水滴、琥珀或土点，虚线预览最省粮的路线，再点终点确认。可先逐格挖出自己想走的路。开通的上下左右邻格自动相连，岩石不可穿越。
3. 用左右箭头在采集和育幼间调人。幼蚁长满需要 6 粮，另留 2 粮，满巢后育幼蚁自动加入采集。点粮食、工蚁或蚁后查看收支、回程距离与改建选项。改建按新室造价付粮，超出新容量时禁止。
4. 粮仓增加 45 库容且可就近卸货。育婴室增加 5 个位置并提升育幼速度。菌圃提供地下食源，水滴处生长翻倍。每个食源的小数字是一份份可搬的食物，麦穗、草莓、豌豆、菌分别值 3、3、5、3 粮。运到蚁后或最近的粮仓才入账。点已通食源优先采集，绿点沿回程移动，再点取消。每天首次标记，全群行走加速 65% 持续 8 秒。
5. 连通两处食源并养到 7 只，选「大颚工蚁」「菌农」或「巧手保育」。琥珀需运 4 趟回蚁后，每收齐一块，行走速度增加 9%，奖励 12 粮，受库容限制。最多两只工蚁同时参与。点旗帜可更换追踪路线，任一达标都可过关。
6. 一天 24 秒，雨天出入口变慢但菌类长得更快，酷暑草莓枯萎，霜冻时地表停采且消耗增加。连续断粮 10 秒或最后一天结束仍未达标即失败。右上角支持暂停规划、1× / 2× / 4×、手册和重新选地。再次打开自动恢复并暂停。结算可重试、换图，胜利还可直接进入下一张地图。

| 地图 | 天数 | 琥珀 | 均衡之巢 | 大家族 | 丰收之巢 |
| --- | ---: | ---: | --- | --- | --- |
| 麦穗坡 | 7 | 1 | 11 蚁 / 81 粮 | 15 蚁 / 40 粮 | 8 蚁 / 118 粮 |
| 雨石滩 | 7 | 2 | 11 蚁 / 86 粮 | 16 蚁 / 43 粮 | 8 蚁 / 128 粮 |
| 初霜谷 | 6 | 2 | 11 蚁 / 89 粮 | 17 蚁 / 45 粮 | 8 蚁 / 134 粮 |

每图固定岩石、泉眼、琥珀和天气顺序，无随机种子。每图及每图的各条路线单独保留最快游戏时间。存档键为 `boopland:ant-burrow:v1` 和同名加 `:backup`，行动后、运行约每 1.5 秒及离开页面时保存。文件打开和 HTTP 的存储由浏览器按来源隔离。

## 实测记录

Windows x64 10.0.26300，本机 Google Chrome 158.0.8127.108 无头模式，Node Playwright。桌面用鼠标点击，手机用 `hasTouch`、`isMobile` 与 tap。证据放在 [本机 QA 目录](../../../.qa/ant-burrow/)，相对链接限当前工作区。独立测试进程使用临时浏览器上下文。浏览器流程操作正常按钮，读取页面和存档做断言，未改游戏时钟或注入通关局面。决策由脚本执行，时长不代表真人首次游玩。

| 实测 | 路线与结果 | 本机记录 |
| --- | --- | --- |
| 麦穗坡，桌面中文 | 粮仓、麦田旁育婴室、大颚、开右侧入口。11 蚁、81 粮、1 块琥珀，均衡胜利，游戏 76.63 秒 | [开局](../../../.qa/ant-burrow/jaw0start.png) · [日志](../../../.qa/ant-burrow/jaw0.log) · [结算](../../../.qa/ant-burrow/jaw0result.png) |
| 麦穗坡，英文触摸 | 两间粮仓、早期菌圃、菌农。游戏约 13.30 秒时暂停刷新，核对整局状态相等。8 蚁、119 粮，丰收胜利，122.96 秒 | [暂停](../../../.qa/ant-burrow/farm0pause.png) · [日志](../../../.qa/ant-burrow/farm0.log) · [结算](../../../.qa/ant-burrow/farm0result.png) |
| 雨石滩，桌面中文 | 双育婴室、菌圃、巧手保育，绕岩拿两块琥珀。16 蚁、44 粮，大家族胜利，72.96 秒 | [分支](../../../.qa/ant-burrow/family1perk.png) · [日志](../../../.qa/ant-burrow/family1.log) · [结算](../../../.qa/ant-burrow/family1result.png) |
| 初霜谷，英文触摸 | 早期测试纯地表路线第三天断粮。调整为先菌圃再育婴，运回两块琥珀，11 蚁、89 粮，97.70 秒均衡胜利 | [前次断粮](../../../.qa/ant-burrow/jaw2.log) · [路线预览](../../../.qa/ant-burrow/hybrid2route18.png) · [日志](../../../.qa/ant-burrow/hybrid2.log) · [结算](../../../.qa/ant-burrow/hybrid2result.png) |
| 麦穗坡，英文触摸 | 工蚁全转育幼且连续挖路，约 30.33 秒断粮失败。点击重试恢复 4 蚁、26 粮 | [失败](../../../.qa/ant-burrow/fail0result.png) · [重试](../../../.qa/ant-burrow/fail0retry.png) |
| 麦穗坡，桌面中文 | 取消育幼，建仓种菌。有粮但缺工蚁和琥珀，入冬失败。修正终局计时进位后单独复测 | [日志](../../../.qa/ant-burrow/winter.log) · [结算](../../../.qa/ant-burrow/late0result.png) |

- [六局输入脚本](../../../.qa/ant-burrow/play.cjs) 和 [整批日志](../../../.qa/ant-burrow/full.log) 记录了 4× 游玩和实际用时。本轮六局均点了重试并断言回到待开局。整批之后将最后一帧时间上限锁定在天数乘 24 秒，超时局看单独复测。
- [布局脚本](../../../.qa/ant-burrow/matrix.cjs) 和 [104 组记录](../../../.qa/ant-burrow/matrix.json) 覆盖 zh-CN、en、ja、ko、fr、de、es、pt-BR，各测 320×568、360×640、375×667、390×844、568×320、667×375、844×390、720×540、768×1024、900×600、1024×768、1280×720、1920×1080。每种语言用触摸建仓、开路、设气味、调人、换跟踪路线、读预报、开关手册、升阶选特长、返回大厅再后退续玩。检查文档宽高、有效按钮中心命中和可访问名称、手册横向溢出、地址语言、恢复暂停，共 104 组，异常 0。检查 [德语小屏](../../../.qa/ant-burrow/de-stage2.png)、[法语横屏](../../../.qa/ant-burrow/fr-run568.png)、[日语特长](../../../.qa/ant-burrow/ja-perk.png) 等截图。中英文核读主要语义，其他六语检查结构、插值、动态显示和布局，未做母语审校。
- [恢复记录](../../../.qa/ant-burrow/saves.log) 覆盖改建、运行中通过公共 API 换八语且状态不变、主存档截断用备份、双坏回新局、拒绝存储后继续玩和连续重开 8 次。真导航离开再返回保持暂停，另用合成 visibilitychange 检查隐藏与恢复。无头环境另开标签页和 CDP 冻结没有可靠触发原生隐藏事件，未据此认定真实系统切后台通过。
- [大厅实测](../../../.qa/ant-burrow/lobby.log) 使用本机回环 HTTP 服务与集成人写入的清单。中文搜索命中，分别延迟入口和画图脚本，在 0% 与 56% 取消，拦截引擎返回 503 后重试，恢复正常后建仓退出，再入显示 21/91 且暂停。前进后退可达，保留搜索词，大厅 HTML 请求 1 次。直接 file 打开和八语返回也已测试。统计脚本按约定引入，未触发线上统计。
- [性能记录](../../../.qa/ant-burrow/perf.log) 为一次 1280×720、DPR 1、1× 的独立桌面采样。选特长后 36.623 秒，工蚁从 7 增到 12，5263 个 requestAnimationFrame 间隔，中位 6.9 ms、P95 为 7 ms、最长 41.7 ms，页面错误 0。该样本在最后加气味路径绿点及调整终局提示前采集，反映该浏览器调度，不外推真机帧率。
- [引擎压力测试](../../../.qa/ant-burrow/verify.log) 用种子 541 做 120 局规则模拟、253911 个时间步、942 次建造或改建。检查了每图所有非岩点可达、移动边连通、序列化恢复与结算，另核对八语各 114 条文案变量和目录译名。模拟只作补充。

## 按 v2.2 的观察

| 维度 | 优点、限制与改进 |
| --- | --- |
| D1 核心玩法 | 同一张霜冻地图，集中地表和先种菌的结果不同。开琥珀会抢占运输工蚁，不能只看即时收益。后期局部路线仍可能趋同。 |
| D2 反馈 | 远挖先预览、搬回才跳数、标记路线能跟到卸货点。短横屏个别节点触区高 36 px，主分工按钮 44 px。多人同时进洞时载货图案会有短时重叠，可继续优化分道。 |
| D3 引导 | 静止开局箭头指向可点铲子，缺粮、满巢和天气有按需提示。操作脚本由开发者编写，未验证新手能否自行发现旗帜内的替代目标。 |
| D4 平衡 | 三图可通，两种失败可解释，预报公开。已测路线有限，初霜谷的大家族和丰收仍需更多策略样本。 |
| D5 流程 | 从建巢到三种胜利、两种失败、重试、刷新续玩均有记录。单存档，不支持多局并存。 |
| D6 持续体验 | 三图地形与天气不同，三条养成路线可追逐各自最快纪录。固定局面利于优化，长期变化有限。可优先增加有不同供给约束的新地图。 |
| D7 美术 | 剖面和图标沿用纸纹、赭色铅笔边与植物色，巢室与搬运物在实机和封面对应。短屏工蚁细节较小。 |
| D9 稳定性 | 具备存储降级、缓存地形、页面离开保存和脚本失败重试。性能仅采单机 Chrome，未测长期低端机负载。 |
| D10 适配 | 八语横竖切换、触摸、鼠标、名称及回链已查。修正了 320 宽德语标题撑页。未测实体手机、系统读屏、极端文字放大、Safari、Firefox、真实刘海安全区、线上统计和线上弱网。 |

D8 按规则排除。没有真人留存、盲测或跨浏览器数据，未自行给出正式综合分。

## 封面

[独立封面](cover-play.webp) 取材于工蚁运草莓回粮仓的实机动作。先检查实机，再用内置 imagegen 生成原画，按比例导出 640×427 WebP。纸色取下缘 13 像素各通道中位数 `#fdefd4`。对照大厅卡片时仅在测试服务器响应中临时把本条放到首页，与已定稿封面并排，未写入公共文件或指定正式排位。[1440 宽](../../../.qa/ant-burrow/lobby1440.png) · [390 宽](../../../.qa/ant-burrow/lobby390.png) · [320 宽](../../../.qa/ant-burrow/lobby320.png) 均保留草莓、工蚁和粮仓，窄屏留白更少。

<details>
<summary>内置 imagegen 的最终封面提示词</summary>

Create a polished, print-quality horizontal 3:2 cover illustration for a gentle hand-illustrated indie ant colony game. One very clear action, instantly legible even at 150px. On plain light warm ivory paper (hex fcf2df), a single utterly charming small worker ANT in profile on the left eagerly carries one bright red wild strawberry with its green calyx and a few pale yellow seeds, raised proudly above its back, walking towards a lower, smaller, open golden wicker granary basket on the RIGHT, the basket already contains a few warm golden grains of wheat. The worker ant is the star. Strict insect anatomy, cinnamon chestnut brown, three plump rounded sections with a large cocoa brown abdomen on the left, small thorax, large rounded friendly reddish brown head facing right, dot black eye, blush, gentle tiny smile, two curved antennae, three pairs of little bent legs from the thorax including the raised pair that supports the fruit. Keep contours clear with open gaps. No clothes, no crown. Energetic stride. Nest floor suggested ONLY by a short soft ochre pencil shadow directly under feet and basket and two tiny crumbs. No scenery. Group both subjects as one neat vignette, centered with warm blank paper all around, artwork spanning central 72 percent width and about 62 percent height only. Art direction: refined Japanese children's storybook spot illustration, beautifully delicate colored pencil outlines in warm gray brown with subtle varying weight and direction, carefully layered soft translucent watercolor, light paper grain, matte finish, slightly desaturated warm palette, clean readable silhouettes, soft tiny highlights on the berry, finely drawn weaving, precise and tender. Minimalism, negative space, legibility at miniature size. No text, signs, UI, logos, frames, speech bubbles, arrows, borders, extra animals or plants, no strong gradient, no black outlines, no 3D.

</details>
