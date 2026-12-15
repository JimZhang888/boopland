# 晴雨花铺 · 四季经营验收

2026-12-16，基线 `700f28e`，游戏目录未提交工作树。定位为可分次游玩的轻策略经营，单周 7 天，全程 28 天，支持鼠标、触控和原生按钮键盘操作。旧表四维口径为 82.8，本次不自行设分。声音按 v2.2 排除。保留大厅 `cover-art-v2.webp` 和 `#fdf0de`，只交付 [八语简介](upgrade-entry.json)，未改公共登记、部署或音乐。

## 经营变化

原作在周日结清一周，四种固定花束能按库存优先级收款。现在春季的 ¥36 本金、晴雨日程、五种花价、原配方、原价、先到期先用和七日收支图均可重现。保留手动 ± 逐枝买花、零进货、选择预订或散客先做、提前打烊。新增如下选择。

| 每周 | 双目标 | 需要留意 |
|---|---|---|
| 春 | 现金净增 ¥70，交付 8 束 | 花朝节散客增加。每天可进三种花，额外第四种要靠昨日库存或推车。 |
| 夏 | 净增 ¥145，6 束心意花 | 晴天买的雏菊、康乃馨少保鲜一天。新增湖光、野餐。 |
| 秋 | 净增 ¥220，枯萎成本不超过 ¥8 | 散客接受任意配花不扣价，可用灯火等订单消化余货。 |
| 冬 | 净增 ¥235，10 束心意花 | 预订礼束多一枝雏菊、多收 ¥4。初雪订单可达四个品种。 |

- 主花固定，末枝任选。◆ 原配、♥ 偏爱加 ¥4，其他默认减 ¥3。点票上的行备一束，自动先计算存货。减号解除整单备货标记，保留手工数量。开门才知道实际客流，配花可在收款前重选。承接多单时先按备货顺序选花，可切换订单和改配。可成交却提前打烊时需确认。
- 达标获得一件常驻工具。冰水桶延长新花寿命，推车放宽品种上限，电话显示实到人数，丝带把偏爱加价提至 ¥6。花材按原批次和成本跨周，净增按本周开门现金重新计算。损耗展示原始成本，不二次扣款。
- 点季节条看双目标、次日配方和价格。达标且零枯萎、交付率至少 85% 可得一星。四星优先触发四季金奖，其次全年 55 颗心触发街坊最爱，其他通关为长街小店。年鉴印记可跨重开保留。
- 暂停可重回当天早晨、重试本周或从春季重开，周结未达标可直接重试本周。自动存档键 `boopland-weather-florist` 用合法操作重建账本，附带购物草稿和当前选花。基线没有持久化经营档，额外兼容它的原始引擎状态对象。旧版共享语言和游玩历史仍由公共脚本负责。
- 复用原店主、花摊和五种花的纸绘素材。按订单实时组合花束与新画的包花纸，工具绘为四件独立物品。收款时花束移交、店主轻点头，支持减少动态效果。短竖屏保留店主小像，腾出操作空间。

## 复验方法

直接打开 [入口](index.html) 或经静态 HTTP 大厅搜索“晴雨花铺”。游戏没有构建依赖。证据仅在本机 [专属验收目录](../../../.qa/upgrade45/weather-florist/) 中，从当前游戏目录执行以下 PowerShell 命令，浏览器按顺序启动并关闭。

```powershell
$q = 'D:/boopland/.qa/upgrade45/weather-florist'
node --test engine.test.cjs
node "$q/verify.cjs"
node "$q/play.cjs"
node "$q/third.cjs"
node "$q/matrix.cjs"
node "$q/edge.cjs"
```

验收用 Windows 10.0.26300、Node 24.15.0、本机 Chrome 158.0.8127.108 无头模式，[公共测试夹具](../../../.qa/upgrade45/weather-florist/base.cjs) 调用指定 playwright-core，回环随机端口。每次仅一个浏览器、一页，静音。时间为自动化运行实测，不代表玩家通关时长。

### 普通界面操作

1. 第一天点预订和散客的原配各一次，再买一枝鸢尾。尝试增加玫瑰触发第四种限制。刷新，开门后选散客、换鸢尾、尝试提前打烊并取消，收两单。第二天只买一枝鸢尾后打烊，核对 ¥3 枯萎损耗。暂停回到当日，再重试本周。
2. 连续七天零进货，打烊，周结查看未达标原因，再重试。两条路线随后都从春一空档经营 28 天。鼠标按已知固定日程做足客流，依次选推车、电话、丝带。模拟触控按区间下限，依次选丝带、推车、冰水桶。每次换周、旋转、重载和结局都通过界面操作。自动化会读取存档核对结果，不写入进度。
3. [逐日操作表](../../../.qa/upgrade45/weather-florist/days.json) 的 season、day 从 0 起，a、b 分别表示预订、散客选心意或原配，n、m 为两种票点击次数。脚本提前用 [求解器](../../../.qa/upgrade45/weather-florist/strategies.cjs) 选出动作，在浏览器只做真实坐标输入。这是有解路线，未做陌生玩家盲测。

| 界面路线 | 春夏秋冬净增 | 年末现金 | 结局 |
|---|---|---:|---|
| 鼠标 1280×720 | 229、315、361、390 | ¥1331 | 四季金奖 |
| 模拟触控 390×844 | 183、208、345、329 | ¥1101 | 街坊最爱 |
| 独立模拟触控 360×640 英文 | 119、185、242、268 | ¥850 | 长街小店 |

[操作脚本](../../../.qa/upgrade45/weather-florist/play.cjs) · [操作日志](../../../.qa/upgrade45/weather-florist/play.log) · [开局](../../../.qa/upgrade45/weather-florist/mouse-begin.png) · [冬季进货](../../../.qa/upgrade45/weather-florist/touch-buy3.png) · [配花](../../../.qa/upgrade45/weather-florist/mouse-festival3.png) · [失败](../../../.qa/upgrade45/weather-florist/touch-failed.png) · [扩建](../../../.qa/upgrade45/weather-florist/touch-tools0.png) · [年鉴](../../../.qa/upgrade45/weather-florist/touch-final.png)

### 引擎与注入边界

- [引擎测试](engine.test.cjs) 保留全部五项原断言，新增四项，共 [9/9](../../../.qa/upgrade45/weather-florist/engine.log)。含旧七日固定交易的 ¥139 终值、损耗 ¥6、先到期先用、跨周余花、拒绝重复兑现与非法操作。
- [独立校验](../../../.qa/upgrade45/weather-florist/verify.cjs) 使用种子 8475，基线源码 [legacy.cjs](../../../.qa/upgrade45/weather-florist/legacy.cjs) 生成 3,300 个状态，逐个比对迁移后现金、库存数量、日期及阶段。另 400 个七日局逐天验证收支和花材守恒、枯萎原价，终局与全程回放深比对。[日志](../../../.qa/upgrade45/weather-florist/verify.log)。
- [24 种工具顺序](../../../.qa/upgrade45/weather-florist/routes.json) 的预估下限策略均可完成。取得电话后按实数买。相同推车、电话、丝带顺序下，原配路线在夏天有 ¥173 净增却因零心意失败，只接预订在秋天净增 ¥212 差 ¥8。另以丝带、推车、冰水桶只接心意预订，全年 53 颗心，见 [独立界面脚本](../../../.qa/upgrade45/weather-florist/third.cjs) 与 [长街小店](../../../.qa/upgrade45/weather-florist/reserve-ending.png)。没有穷举所有采购单或证明全局最优。
- [浏览器边界脚本](../../../.qa/upgrade45/weather-florist/edge.cjs) 注入原引擎营业中快照、破损 JSON、非法收款序列和禁止访问 localStorage，分别验证续卖、重开或临时营业。另用合成 visibilitychange 验证切后台暂停。独立 file 日语开店成交返回，HTTP 德语独立返回，大厅搜索、入口请求和引擎请求分别挂起后取消，正式进入后返回并前进后退，故意返回一次 503 再点击重载。见 [边界日志](../../../.qa/upgrade45/weather-florist/edge.log)、[旧状态](../../../.qa/upgrade45/weather-florist/legacy.png)、[存储拒绝](../../../.qa/upgrade45/weather-florist/denied.png)、[加载中](../../../.qa/upgrade45/weather-florist/lobby-script.png)、[故障重试](../../../.qa/upgrade45/weather-florist/loader-fail.png)。

### 屏幕、语言和覆盖范围

[矩阵脚本](../../../.qa/upgrade45/weather-florist/matrix.cjs) 通过初始化脚本注入可回放的操作记录，使用共享语言接口切换语言，开启减少动态效果。10 个截面包括开局、春季周结、秋冬进货、冬季缺花、枯萎、目标失败、正常配花、日结和通关周结。每个截面交叉覆盖 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080 和 zh-CN、en、ja、ko、fr、de、es、pt-BR。720 组检测未报页面和主要容器溢出、可用按钮中心被遮挡、裸翻译键或返回链接语言错误。另查帮助、暂停、目标、库存、扩建和年鉴弹窗边界。[检测日志](../../../.qa/upgrade45/weather-florist/matrix.log) · [逐组数据](../../../.qa/upgrade45/weather-florist/matrix.json) · [短横缺花](../../../.qa/upgrade45/weather-florist/short-3-fr.png) · [小屏失败](../../../.qa/upgrade45/weather-florist/miss-0-de.png)。

修复过冬季四枝配方挤出按钮、法语周结占行、平板票据错列和多结局重载顺序问题。最后一处仅涉及印记数组读入顺序，在两次通关和重新开始后复核集合及顺序。矩阵与异常测试在该顺序修正之前完成，未将其视作多结局测试。

## 九维观察与限制

| 维度 | 实测依据与边界 |
|---|---|
| D1 核心决策 | 第一天若两束均用原配，收入 ¥30，减进货 ¥16 净增 ¥14。两单都按喜好需要三种花材，收入 ¥38，成本 ¥20，净增 ¥18。参见 [日表](../../../.qa/upgrade45/weather-florist/days.json)。三类上限不紧时选偏爱通常有利。 |
| D2 操作反馈 | [普通流程](../../../.qa/upgrade45/weather-florist/play.log) 含加减、改配、换单、提前关店取消、实收核对。连续成交会自动选下一张能完成的单。触控模拟未覆盖实体多点或误触手势。 |
| D3 引导 | [目标卡](../../../.qa/upgrade45/weather-florist/touch-goals.png) 可追查周目标、明日需求和成本，缺货提示支持换花。首次进入的符号理解依赖图形和手记，未验证新手学习时间。 |
| D4 难度 | [路线](../../../.qa/upgrade45/weather-florist/routes.json) 验证每种工具顺序都存在可行解。票价和客流固定，掌握日程后可减少不确定性。未以测试样本推断真人胜率。 |
| D5 流程 | 三种结局均从界面达成。周失败、回到今早、跨周重试、重载可恢复。参见 [失败](../../../.qa/upgrade45/weather-florist/mouse-failed.png) 与 [预订路线](../../../.qa/upgrade45/weather-florist/third.log)。没有云同步。 |
| D6 持续体验 | 28 天、8 种主配方、个人偏爱与四件工具，跨年可保留印记。[结局收集](../../../.qa/upgrade45/weather-florist/touch-final.png)。重开复用固定日程，未测长期留存。 |
| D7 美术 | [平板](../../../.qa/upgrade45/weather-florist/mouse-rotate.png)、[扩建](../../../.qa/upgrade45/weather-florist/mouse-tools0.png)、[年鉴](../../../.qa/upgrade45/weather-florist/mouse-final.png) 核对道具、角色和花束。店主原画手中花束固定，台面与交付动画展示实际搭配。 |
| D9 稳定性 | [同页双通关](../../../.qa/upgrade45/weather-florist/play.log) 646 次输入用时 18.475 秒，[单独英文新档](../../../.qa/upgrade45/weather-florist/third.log) 197 次模拟轻触用时 13.313 秒。均未捕获脚本错误或资源错误。未做长期驻留、帧率、内存、浏览器崩溃恢复或真实后台挂起测量。 |
| D10 适配 | [九视口与八语](../../../.qa/upgrade45/weather-florist/matrix.json) 及 [旋转中途](../../../.qa/upgrade45/weather-florist/touch-rotate.png) 保持进度。八语各 111 键和占位符一致。中英文按完整流程核对，法德抽看长文本，其余主要核查字典和布局。短横屏部分触区不足 44px，长说明和窄屏弹窗内部允许滚动。 |

未实测实体手机、Safari / Firefox、屏幕阅读器、系统放大字体、异形安全区、跨标签页抢写、真实线上统计、15 秒慢网超时或正式部署。大厅集成复测待主会话统一进行。
