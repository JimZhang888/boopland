# 机械钟表铺 · 工作台升级记录

2026-12-16，独立会话 45。基线 `700f28e`，本目录未提交改动。项目定位是给喜欢机械推理的玩家做短局解谜，单张预计几十秒到数分钟，没有倒计时。旧榜 v1 为 80.0，历史短板是六单之后缺少继续推理的内容。本记录提供 v2.2 九维证据，评分及大厅合并由主会话负责。

[直接打开工作台](index.html) · [八语大厅文案](upgrade-entry.json) · [本地验收目录](../../../.qa/upgrade45/clockmakers-bench/) · [环境和文件摘要](../../../.qa/upgrade45/clockmakers-bench/integrity.json)

## 维修内容

- 01–06 保留原顾客、轴距、可用零件、目标和多解判定。接触必须在同一层且两轮节圆半径之和等于轴距。每次外啮合翻转方向，同轴两轮同速。
- 07–12 加入反向动力和上层起步。配对件不能拆开调整，改一侧齿数可能会让下一对卡住。13–18 让长短支路、上下层和并联路径竞争。单条路可通，同时装上两条可能因转向矛盾而锁死。
- 19–24 同时验收主副两针，包括分数圈与停轮要求。25–30 组合支路隔离、换层、分流、回传和不同转速。第 30 单要在六根可调轴上作出选择，红针顺转 3 圈、蓝针逆转 9/7 圈。
- 每日单以设备本地日期为准，从第 7–30 单的轴架选取，按日期变换朝向、层位、动力方向、零件和起始故障。单针架加一项有解的副针要求。每日单与主线分开保存，跨日重新点日历切换。旧的每日进度只保留至替换。
- 旧版只记修好的装配。现读取并复核 `boopland-clockmakers-repairs-v1`，仍在成功时写入解。另用 `boopland-clockmakers-work-v2` 记录上次订单、未完装配、换件次数、辅助标志和金星。撤销栈仅本次打开有效，最多 80 步。重载不续播动画。存储被拒时可在当前页面继续，状态栏提示。
- 延续暖纸、木面、黄铜怀表和原工具插图。分章换表圈，新增手绘小鼠修表师，观察、卡住、成功时改变动作。白色定位点随齿轮转，轴心箭头显示转向，接触点标层位，冲突标叉。原大厅定稿 `cover-art-v2.webp` 和 `#feefd9` 不变。旧 `lobby-entry.json` 是历史草案，合并请只取 `upgrade-entry.json` 的简介。未增改声音、曲目或公共文件。

## 操作复现

选择表面字母或零件盘的轴位按钮，再点零件。双数为下层 / 上层，↑ 单数只在上层。Σ 后列出相邻轴啮合所需齿数之和。左上放大机芯，右下读数打开检视，查看实际接触、层位和走满全程的圈数。下方钥匙逐次上弦 ¼ 圈，到位自动暂停。试转可暂停、继续，倍速 1×、2×、4×。试转结果按精确分数判断。问号看规则，订单按钮随时选单。三次提示依次看故障、定位轴、标出装入或取下的操作。完成不限制尝试，最少换件且没有提示得金星。装入、拆下和撤销各计一次，重试本关重新计数。

1. [首单](../../../.qa/upgrade45/clockmakers-bench/start.png)选 36 齿会[卡住](../../../.qa/upgrade45/clockmakers-bench/jam.png)。撤销，点重试本关，换 32 齿后按[钥匙](../../../.qa/upgrade45/clockmakers-bench/wound.png)。D 转 90°，H 转 −45°。继续试转至[验收](../../../.qa/upgrade45/clockmakers-bench/firstwin.png)。
2. 第 3 单先装 A24，速度相同但方向相反。同时加 B12 和 C18 会出现[支路冲突](../../../.qa/upgrade45/clockmakers-bench/conflict.png)。连点提示三次指向拆除 A，手动取下即可验收。第 5 单原装仅走 [10/11 圈](../../../.qa/upgrade45/clockmakers-bench/ratio.png)，装 A 下24上16 和 H 上32 后达标。
3. 第 19 单不换件试转，红针通过、[蓝针停转](../../../.qa/upgrade45/clockmakers-bench/blue.png)。换 A 下24上16，点钥匙，主副针分别转 90° 和 40°。第 30 单可用 A16/16、B20/24、C20、S28、E12/24、H20。[检视](../../../.qa/upgrade45/clockmakers-bench/inspected.png)后看[双针交付](../../../.qa/upgrade45/clockmakers-bench/touchend.png)和[总进度](../../../.qa/upgrade45/clockmakers-bench/complete.png)。
4. 点日历开[每日单](../../../.qa/upgrade45/clockmakers-bench/daily.png)。重新打开同日保留结果，不占主线完成数。订单列表有当日入口、分章标题、已修复及金星记录。

## 测试方式与证据

Windows 11 Pro x64 10.0.26300，Node v24.15.0，本机 Chrome 158.0.8127.108 无头模式。Playwright Core 使用 `D:/boopland/.qa/p4art/node_modules/playwright-core`。每个脚本只建一个浏览器和一页，顺序运行，静态 HTTP 绑定 127.0.0.1 随机端口，也测 file。所有图片和测试日志在本机独立 QA 目录，不随游戏发布。以仓库根目录为起点复跑：

```powershell
node --test games/clockmakers-bench/mechanism.test.cjs
$qa='D:/boopland/.qa/upgrade45/clockmakers-bench'
foreach ($name in 'integrity','motion','matrix','restore','lobby','play') {
  node "$qa/$name.cjs"
  if ($LASTEXITCODE) { throw $name }
}
```

- **引擎枚举**　[10 项测试](mechanism.test.cjs)保留原 6 项。[结果](../../../.qa/upgrade45/clockmakers-bench/engine.log)共 9,737 种主线装配，61 种通过，4,728 种断路，4,735 种卡死，79 种反向，82 种转速偏差，52 种仅副针不合格。每单均有解。全部 9,676 个未解局面的提示均使到最近解的换件数减一，含 544 次取下。另枚举 2026-12-16 起 96 天共 38,352 种每日装配，165 种通过，逐日有解。对成功装配核对啮合速度、相位及副针。另测奇环和同轴不同速冲突。
- **正常界面自动操作**　[play.cjs](../../../.qa/upgrade45/clockmakers-bench/play.cjs)与[逐单记录](../../../.qa/upgrade45/clockmakers-bench/play.log)使用独立 Node 引擎求出点击序列。新档鼠标从第 1 单顺序完成至第 30 单及当日单，界面按真实动画结算。本次从打开页面至主线完成 51.4 秒，含每日单与后续模拟触控共 77.4 秒。首单测失败、撤销、重试和[暂停](../../../.qa/upgrade45/clockmakers-bench/pause.png)，第二单起使用 4×。清空该测试源后，从新档模拟触控，经[断路](../../../.qa/upgrade45/clockmakers-bench/touchgap.png)、[三级提示](../../../.qa/upgrade45/clockmakers-bench/touchhint.png)、有辅助通过、重试、[旋屏](../../../.qa/upgrade45/clockmakers-bench/rotated.png)和[小屏验收](../../../.qa/upgrade45/clockmakers-bench/tinywin.png)，完成 1、2、3，再从列表跳至 30。点击解法由程序预先计算，不代表人类首次解题时间。
- **运动及压力**　[motion.cjs](../../../.qa/upgrade45/clockmakers-bench/motion.cjs)通过 UI 上弦读取 SVG 变换。首单断路测得 D、H 轮及针角增量 90°、0°、0°。啮合后为 90°、−45°、−45°。第 7 单反转时 D 为 −90°，双层同轴均为 60°，H 和针均为 −25.71429°。第 19 单主副针分别为 90°、40°。再做 25 次末关换件与重开，用时 6.332 秒。[日志](../../../.qa/upgrade45/clockmakers-bench/motion.log)
- **注入验证**　[restore.cjs](../../../.qa/upgrade45/clockmakers-bench/restore.cjs)写入引擎生成的旧格式六解、非法 JSON、错误轴位及越界索引，注入拒绝读写、次日时间和隐藏事件。验证原六解、未完成第七单、只读内存完成两单、键盘激活、语言切换保持局面与暂停继续。[记录](../../../.qa/upgrade45/clockmakers-bench/restore.json) · [存储拒绝](../../../.qa/upgrade45/clockmakers-bench/denied.png)
- **布局与语言**　[matrix.cjs](../../../.qa/upgrade45/clockmakers-bench/matrix.cjs)预置全解存档，在第 30 单已完成状态调用共享语言接口逐一切换 zh-CN、en、ja、ko、fr、de、es、pt-BR。检查页面边界、按钮中心命中、齿轮边界、面板交叠、三种弹窗、返回链接和动态文字。九视口 × 八语共 [72 组合](../../../.qa/upgrade45/clockmakers-bench/matrix.json)。[静态脚本](../../../.qa/upgrade45/clockmakers-bench/integrity.cjs)核对每语种 115 个键与占位符、七份大厅译文和加载器计数。
- **入口与大厅**　[lobby.cjs](../../../.qa/upgrade45/clockmakers-bench/lobby.cjs)在本地拦截启动脚本模拟[加载失败](../../../.qa/upgrade45/clockmakers-bench/failedload.png)，重试成功。大厅搜索后在入口请求、主脚本延迟与进入后分别返回，测后退和前进，独立打开时也测[慢加载返回](../../../.qa/upgrade45/clockmakers-bench/slow.png)。[记录](../../../.qa/upgrade45/clockmakers-bench/lobby.json)含启动 0% 和 70% 的返回、搜索及滚动位置，测试搜索页滚动量为 0。检查统计脚本一次且回环跳过外发。file 测正常与禁存储环境。
- **已修复并复测**　初测发现纸纹资源错址、首帧翻译覆盖齿数和及订单进度标签、844×390 六轴托盘越界，每日停轮负零被严格断言识别。已分别改为明确相对路径、动态内容单独渲染、短横屏收窄轴位键、零值归一。

九视口截图均为 Chrome 模拟，单位 CSS 像素。 [320×568](../../../.qa/upgrade45/clockmakers-bench/matrix320.png) · [360×640](../../../.qa/upgrade45/clockmakers-bench/matrix360.png) · [390×844](../../../.qa/upgrade45/clockmakers-bench/matrix390.png) · [568×320](../../../.qa/upgrade45/clockmakers-bench/matrix568.png) · [844×390](../../../.qa/upgrade45/clockmakers-bench/matrix844.png) · [768×1024](../../../.qa/upgrade45/clockmakers-bench/matrix768.png) · [1024×768](../../../.qa/upgrade45/clockmakers-bench/matrix1024.png) · [1280×720](../../../.qa/upgrade45/clockmakers-bench/matrix1280.png) · [1920×1080](../../../.qa/upgrade45/clockmakers-bench/matrix1920.png)

## 九维观察及边界

|维度|可观察的收益与局限|
|---|---|
|D1 核心|第 3 单一条路反向、两条路卡死，拆除才能修好。前两单以换尺寸熟悉操作，选择较少。|
|D2 手感|钥匙可分段观察，变速不改比值。允许直接点轴或用等价按钮。未测实体触屏误触率。|
|D3 引导|检视和三级提示区分断路、卡死、反向、转速及副针。Σ 和双层标法仍需要看说明，短屏会收起顾客备注。|
|D4 公平|枚举覆盖所有主线装配，最短换件数 1–6。多解包括不妨碍运转的冗余轮，未测真人难度曲线。|
|D5 流程|主线全通、重试、每日单、旧档与未完成装配均已复核。撤销历史不跨刷新保存。|
|D6 深度|双针同时约束、停轮隔离及无提示最少换件有复玩目标。每日单复用 24 种主线轴架，不保证长期无重复。|
|D7 美术|原表壳、工具、表针和手绘小鼠配合反馈。小屏末关较密，可用[局部放大](../../../.qa/upgrade45/clockmakers-bench/touchmacro.png)。|
|D9 运行|连续 UI 流程、25 次重开和异常恢复有记录。未做物理设备帧率、内存长测、并行多标签写档或线上统计验证。|
|D10 适配|九视口八语检查覆盖末单与弹窗。中文和英文检查主要语义，其余六语检查结构与布局，未经母语审校。最短横屏轴位键宽约 27px，未达 44px 建议值。未测真机安全区、系统大字、读屏器、Safari 和 Firefox。|

D8 按要求排除。所有自动化在本机执行，没有外部用户试玩、线上部署或自行评分。
