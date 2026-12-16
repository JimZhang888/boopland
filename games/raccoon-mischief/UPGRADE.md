# 捣蛋浣熊 · 河埠与印坊

2026-12-16，基线 `1c78f0c`，本目录未提交改动。面向喜欢轻松潜行、观察居民和试验物件组合的单人玩家。进度可分段保存。没有自评或变更公共清单。合并时取 [upgrade-entry.json](upgrade-entry.json) 中的简介，保留现有名称、路径、封面 `cover-art-v2.webp` 及色值 `#feefd9`。

## 玩家可见的变化

旧版在三个街区有六位邻居、20 件物品、18 个任务。现在共五个街区、23 件物品、30 个任务。原野餐聚会与前十八项仍可自由触发。旧档保留原记录，新增两页为空白。原角色图集与封面原样保留。新增场景用 Canvas 分层绘制水道、桨轮、码头、印台、风扇和画墙。墨色、纸品、载货航线、泡沫、访客对白都随行动变化。沿用纸张质感，去掉无交互的边缘围景。没有添加音轨。

- 原来每个街区只列本页目标。现在可在手记中翻页，点任务名追踪并前往对应街区。两级提示可折叠。「找物」按当前位置列出物件，点图标可带路并在空手时拾取，居民手里的物品须待其放下。修正居民去原处找已移走物件时可能停住、运送途中被叫声打断的情况。
- 点地面或用方向键、WASD、触屏摇杆移动。点物件自动走近，E 或按钮拿放，抱物拖动松手也能放下。落点环、动作按钮使用相同吸附判定。脚印、路线、警觉圈和局部对话提供即时反馈。空格或叫唤按钮可引人、压印、吹干、邀客或发船。
- 每日挑战按本机日期轮换 14 组三项目标。挑战场景独立，优先比较被抓次数，再比游戏用时。可重试、暂停退出并回到原手记。仅保存当日最佳，刷新后未完成挑战要重来。
- 原键 `boopland-raccoon-v3` 内部升级到版本 4。损坏的核心记录回退新档。新旧两版共用该键，旧版本网页不保证能读回新版。以 pagehide、定期保存和暂停保存处理离场，拒绝存储时提示并继续。全局语言、统计和返回保持共用，加载器声明 8 个启动脚本，并等待必要图集解码。

## 复现路线

1. 早市把拖鞋带到右边花篮。交换果蔬和花摊的招牌，把苹果放在花摊，叫米娜来查看。引奥托离岗可连叫两次，或带走他的东西让他追。卷心菜压铃座。再从花篮取回苹果，与面包放到野餐布。
2. 花园里给稻草人戴帽，让园丁拖鞋泡水，叫阿蕨来拿回。把浇水壶放茶桌引伊沃。用木箱压喷头踏板，在水边叫唤。
3. 洗衣巷把红袜放进洗衣盆、肥皂放喷泉。花摊招牌放投递屋引皮普，草帽放晾衣绳，包裹放洗衣盆，原地叫露露。铃铛、花和丝带放在聚会圆台，旁边叫唤。
4. 河埠第 19–22 项。木箱、卷心菜或在池边或喷泉装过水的壶都能开闸。把纸船、肥皂和包裹放在左船台，叫一声。四秒后到右岸，留下泡沫并引来皮普和露露，船与货物都能取回。
5. 印坊第 25–30 项。红袜或苹果提供红色，蓝墨水或装水的壶提供蓝色。把两色材料、明信片和船放印台，在旁叫唤。紫爪印画片放风扇旁叫唤，也可带去洗衣巷晾衣绳直接晾干。拿干画片和彩船到画墙再叫，米娜、伊沃来看展。
6. 河埠第 23–24 项。把干画片、紫船和丝带或雨伞放回船台再叫。到岸后手记满 30 项，结算后继续探索。重开整本手记需在暂停菜单二次确认。「整理本区」保留手记记录，会把本区及归属本区的物品归位。

## 实测依据与限制

Windows，本机无头 Chrome 158.0.8127.108，Node 24.15.0，使用指定 playwright-core、随机回环端口、单浏览器单页顺序运行。所有记录在 [本地验收目录](D:/boopland/.qa/upgrade88/raccoon-mischief/)。运行 [replay.ps1](D:/boopland/.qa/upgrade88/raccoon-mischief/replay.ps1) 依次复测。入口与测试脚本均可直接查阅。[运行文件摘要](D:/boopland/.qa/upgrade88/raccoon-mischief/build-manifest.json) 对应最终版。历史 evidence 中的截图与报告不计为此次通过。

### 普通输入与正常进度

- [鼠标日志](D:/boopland/.qa/upgrade88/raccoon-mischief/browser-full-log.json) 由 [browser-full.cjs](browser-full.cjs) 在 file 下从新档用鼠标走到 30/30，被抓 1 次。脚本总计 240.774 秒，含等待、截图、暂停、刷新、返回和重进。[聚会](D:/boopland/.qa/upgrade88/raccoon-mischief/18-picnic-gathering.png) · [展览](D:/boopland/.qa/upgrade88/raccoon-mischief/gallery-visitors.png) · [结算](D:/boopland/.qa/upgrade88/raccoon-mischief/30-complete.png)。
- [触控日志](D:/boopland/.qa/upgrade88/raccoon-mischief/touch.json) 用 [touch.cjs](D:/boopland/.qa/upgrade88/raccoon-mischief/touch.cjs) 在 HTTP 新档走到 30/30，被抓 2 次，走找物、壶开闸、苹果与水配色、晾衣绳和雨伞路线，随后整本重开、完成挑战、重试、退出。全段 231.149 秒。首轮仅设置 CDP 设备参数，实际画布截图为 1280×720，按大屏模拟触摸记录。复测脚本已显式指定该尺寸。两条通关路线均通过只读快照规划和断言，未写进度或加速游戏，均为浏览器自动化。
- [手机触控日志](D:/boopland/.qa/upgrade88/raccoon-mischief/phone.json) 修正 Playwright 视口并断言实际尺寸后，新档 390×844，实际完成 9 项、被抓找回、套印、航行中暂停、转 844×390 继续、重开及当日挑战。全段 113.985 秒。[开局](D:/boopland/.qa/upgrade88/raccoon-mischief/phone-intro.png) · [泡沫航行](D:/boopland/.qa/upgrade88/raccoon-mischief/phone-boat.png) · [印台](D:/boopland/.qa/upgrade88/raccoon-mischief/phone-prints.png) · [每日结算](D:/boopland/.qa/upgrade88/raccoon-mischief/phone-medal.png)。[手机脚本](D:/boopland/.qa/upgrade88/raccoon-mischief/phone.cjs) 首轮叫人前误点近处包裹又拾起，改为放下后原地叫唤，复测通过。两个触控脚本仅在抽到 2026-12-16 同组三项时演示挑战通关，其他日期只检查进出。
- [输入与旧档](D:/boopland/.qa/upgrade88/raccoon-mischief/controls-log.json) 覆盖抓回、拖放、键盘、旧聚会档整理。[九视口八语](D:/boopland/.qa/upgrade88/raccoon-mischief/adaptation-log.json) 覆盖 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，72 组均检查实际宽高、页面溢出、按钮边界、纸面手记、动态拿放、语言和链接。每语先独立加载，后续尺寸通过界面重开。额外印坊提示、找物、每日面板布局通过 DOM 点击补查。320 摇杆向右移动约 93 个世界单位。词典每语 240 键。[公共语言切换](D:/boopland/.qa/upgrade88/raccoon-mischief/language-state-log.json) 时暂停中的完整快照不变。
- [大厅实测](D:/boopland/.qa/upgrade88/raccoon-mischief/lobby.json) 搜索后进入，分别延迟入口和角色图集，进度 0% 和 85% 取消。故意阻断物件图集，点击重试再进入。验证游戏内返回、再次进入恢复印坊、浏览器后退前进、弹层返回和 HTTP 日语独立返回。清单请求 1 次，搜索词保留，结果页滚动位置为 0。未测非零滚动和集成人合并后的卡片。

### 引擎、夹具与故障注入

- [动作求解](D:/boopland/.qa/upgrade88/raccoon-mischief/engine-log.json) 合法动作 30/30，模拟 212.13 秒。[两条新街区路线](D:/boopland/.qa/upgrade88/raccoon-mischief/river.json) 包括未开闸拒绝、船上恢复与整理、旧档续完。[稳健性](D:/boopland/.qa/upgrade88/raccoon-mischief/engine-robust-log.json) 随机种子 179，450 条寻路及恢复。[额外验证](D:/boopland/.qa/upgrade88/raccoon-mischief/checkpoints.json) 含 23 件物品逐一跨街丢放并整理、14 类坏档、3 万帧混合操作与 266 次存取、连续 14 个日期的轮换检查。
- [恢复与采样](D:/boopland/.qa/upgrade88/raccoon-mischief/recovery-log.json) 旧版满档夹具恢复为 18/30，聚会六人仍在。拒绝 localStorage 后可移动并保留法语链接。坏 JSON、错误居民路径安全回退。Playwright 默认模拟焦点，首轮冻结无生命周期事件。原生 Chrome 单页 CDP 单独重测，确实收到 visibilitychange、blur、freeze、resume，1.2 秒中游戏时间变化为 0；关闭后再由 Playwright 跑其余用例。六人聚会旧档下禁用 GPU，连续 30.01 秒采集 1800 个 RAF 间隔，中位与 P95 均约 16.7 ms。仅代表此机测试环境。
- 两次全流程后进一步优化设施点选、物件反馈时机、标签避让、入场位置、纸船跟随与材质。[最终补测](D:/boopland/.qa/upgrade88/raccoon-mischief/polish.json) 以正常指针检查德语短屏追踪、找铃和标签，另注入航行中夹具检查访客分开入场。[铃座](D:/boopland/.qa/upgrade88/raccoon-mischief/final-bell-320.png) · [到岸](D:/boopland/.qa/upgrade88/raccoon-mischief/final-pier.png)。最后一次标签位移调整后未再从头重复两套 30 项浏览器长流程。

## 九维观察，供统一复评

| 维度 | 已看到的效果与边界 |
| --- | --- |
| D1 玩法 | 追逐和引开可互换，纸船载货会同时影响抵岸事件。部分早期目标仍是单物件摆放。 |
| D2 操作 | 点击寻路、带路、摇杆、拖放和键盘可并用。密集落点容易重拾最近一件，找物可精确选择。 |
| D3 引导 | 可追踪单项并看两级提示。高级配方使用箭头，仍需理解叫唤触发设施。 |
| D4 公平 | 被抓只退回路边，完成记录保留。NPC 反应与站位影响等待时间，未做大样本难度调优。 |
| D5 流程 | 全部任务、旧档续玩、结局、挑战和返回均有实测。挑战中途退出不会续局。 |
| D6 持续性 | 可换材料与运输顺序，挑战轮换固定 14 组。仅当天一组在浏览器完整挑战通关。 |
| D7 美术 | 保留手绘角色，新增工作台与船运状态。矢量设施的纹理密度仍低于原角色图集。 |
| D9 运行 | 见恢复与采样日志。未测数小时运行、低端机功耗、真实外网或线上统计接收。 |
| D10 适配 | 八语结构、动态文案与尺寸均测。中英重点读校，其余六语未做母语审校。手机为模拟，未测实体机、Safari、Firefox、多标签同步或完整读屏操作。 |

D8 按统一规则排除。目录以外仅向指定 QA 路径写入。未提交、未部署，公共清单与排名由集成人负责。
