# 七巧山河 · 升级与验收

2026-12-16，独立会话 09。基线 `d956085`，本次为工作区未提交版本。原大厅 78.8 属历史四维分，指出精细拖动和固定题目的局限。本次按九维规则记录证据，留给主会话独立复测、评分和登记。适合喜欢空间推理和拼贴创作的玩家。每景可以短玩或分次完成，没有计时压力。未采集真人解题时长。

## 从原八景到三卷

- 湖山卷保留原来八景及键名，首两景有两条、一条参考线。村居卷加入听雨猫、炊烟舍、春粉蝶、元宵灯、追风犬、曲颈鹅、初开莲和山风车。远游卷加入望江塔、赶路人、逐浪鲸、落秋叶、暖茶壶、铜钥匙、纸鸢和方寸印。新景均手排七块，可在[整册构形](../../../.qa/upgrade17/tangram-landscapes/sheet.png)对照。图谱按卷翻页，全部可直接选。
- 保留彩纸、刻纹、山形题签、剪影覆盖条和撤销。各块方向随纸纹旋转。状态旁的围巾鸟随提示和吸附动作回应，触屏拖动有对侧局部放大镜。拼好后按实拼七块展开小景，为鱼、兔、猫等补上眼睛和神态，为亭、塔补窗棂，按题材加水纹、萤光或落叶。山水只出现在结算插画。可减少动态效果，无音乐。
- 旧版允许覆盖率 98.6% 且重叠不超过 0.8% 时结算。现在靠落点吸附消化手抖，判定单独计算。每块必须在目标区内，七块两两分离或相接，用交点分条及截面并集积分核验覆盖、越界和重叠，数值容差为 1e-8。判定不检索答案白名单。方向、翻面和顶点对齐枚举仅供磁吸、提示使用。优先选择能留住最多已拼纸片的完整解，不能保证枚举任意连续位置的全部解。
- 按每块的几何顶点去重收藏拆法，交换同形块不重复记。自创作品上限 24 幅，每景已收拼法最多保留 24 种。普通局和自由草稿、当前九步挑战、每景最佳步数与收藏存在 `tangram-landscapes:studio-v2`。继续读取和写入原来的 `tangram-landscapes:atlas` 数组。原版只存完成记录，无法还原当时的具体摆法。禁用存储时在内存游玩并提示。
- [升级登记文案](upgrade-entry.json)含基础中文和七种译文。目录旧登记副本已对齐定稿封面和色值。公共清单未动，主会话合并时也需更新 `locales["zh-CN"].description`。游戏名称、路径、封面 `cover-art-v2.webp` 及 `#fdecd5` 保持大厅值，封面基线及工作区 Git 对象均为 `fb1e75eb8005a852fbb9d8e220055113666dc36f`。入口加载器计 6 个脚本，含新插画脚本，撤销已内置，旧 quality.js 无需加载。保留共享统计与八语，无构建依赖。

## 操作复现

1. 打开 [index.html](index.html)。将绿色大三角拖到左峰虚线，靠近正确朝向和位置会显示勾。也能先选纸片再点空位，或从空位拖动已选纸片。弧箭头每次旋转 45°，仅平行四边形可翻面。十字按钮展开四方向 1 像素微调，◎ 重新吸附。键盘 Tab 选板、方向键微调、Shift 加速、Q/E 转动、F 翻面、Z 撤销、Esc 取消拖动。红色虚线与状态行区分重叠和出界。
2. 普通模式连按提示，依次给出区域、方向轮廓、代放一块。若目标处被占，代放会将冲突片退回托盘，可撤销。湖心亭右柱用两个小三角沿不同对角线拼，结算点“已收拼法”可以翻阅。刷新后可从书签图标查看。首两景重玩仍有参考线。
3. 奖杯进入九步挑战。托盘内调整免费，落板、取回及在目标区域移动、微调、旋转或翻面各耗一步。关闭提示、参考线和撤销，隐藏收藏拼法。把第一块放错再转八次可复现失败，重试后先在托盘调好方向，七次放准可赢。普通草稿独立保存。
4. 铅笔进入自由拼图。在方格内拼好七块，不得重叠，可分离。点收藏后可选开始拼图，用自己的轮廓重新解题。书签内可翻看、编辑和删除作品，删除需确认。自由草稿自动存，编辑已有作品再保存会另存一幅。暂停键或有落子后页面隐藏可暂停，返回箭头回大厅。

## 实测记录

本机 Windows 11 Pro，Chrome 158.0.8127.108 无头模式，Node 24.15.0，Playwright Core 来自 `D:/boopland/.qa/p4art/node_modules/playwright-core`。各脚本经 [base.cjs](../../../.qa/upgrade17/tangram-landscapes/base.cjs) 启动独立回环随机端口。按下表在本机运行 `node 脚本路径`。证据保留在项目外 [QA 目录](../../../.qa/upgrade17/tangram-landscapes/)，不会随游戏发布。日志中的秒数包含自动化和并行工作负载，不代表玩家速度或帧率。

| 类型 | 结果与证据 |
| --- | --- |
| 规则引擎 | [geometry.test.cjs](geometry.test.cjs) 和 [日志](../../../.qa/upgrade17/tangram-landscapes/geometry.log)。24 组标准七块，周长与边界对面积质心的二阶矩组合全部不同，可排除刚性平移、转动和镜像重复。搜索得到 102 种顶点对齐拼法，逐一验证。840 个错位样本均拒绝。保留原互换、整叠、兔耳翻面、亭柱异解、近点对齐测试，旧 0.001 平移样例改为未吸附失败、吸附后通过。 |
| 浏览器正常输入，鼠标与键盘 | [play.cjs](../../../.qa/upgrade17/tangram-landscapes/play.cjs) · [日志](../../../.qa/upgrade17/tangram-landscapes/play.log)。1280×720 中文新档，读取 SVG 变换定位，答案由题目坐标预计算，仅通过实际点击、拖放和按键执行，不写局面、不用提示。从第一关逐景点下一景到 24/24，含交换大块及亭柱异解、重玩和刷新。连续 69.112 秒。 |
| 浏览器模拟触摸 | [touch.cjs](../../../.qa/upgrade17/tangram-landscapes/touch.cjs) · [日志](../../../.qa/upgrade17/tangram-landscapes/touch.log)。新档 320×568，CDP 触摸拖动及页面轻触，实测取消、微调、放大镜、首景完成重玩、九步失败再七步成功。兔子进度到 25% 暂停，转至 568×320 刷新续玩、翻面完成。自由区空白拒存、拼图保存、作品出题通关、刷新编辑和删除。使用预计算目标，无状态写入。 |
| 收藏、跨页及八语结算 | [archive.cjs](../../../.qa/upgrade17/tangram-landscapes/archive.cjs) · [日志](../../../.qa/upgrade17/tangram-landscapes/archive.log)。换色不重复、换对角线记两解、刷新回看、挑战隐藏，点空位移动、键盘取消、微调再吸附。调用共享语言 API 检查双页同步，模拟减少动态效果。检查 8 × 100 个词典键与占位符，320×568 逐语通过三段提示完成首景并重玩。 |
| 布局与文案 | [matrix.cjs](../../../.qa/upgrade17/tangram-landscapes/matrix.cjs) · [日志](../../../.qa/upgrade17/tangram-landscapes/matrix.log) · [明细](../../../.qa/upgrade17/tangram-landscapes/matrix.json)。320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080，逐一跑 zh-CN、en、ja、ko、fr、de、es、pt-BR。开局、二级提示、卷二、卷三、帮助和挑战说明共 432 组，未发现脚本检查的页面溢出、纸片裁切、按钮横向溢出或未替换键。核对各返回链接的语言参数。长说明可在弹层内滚动。 |
| 异常注入与真实导航 | [resilience.cjs](../../../.qa/upgrade17/tangram-landscapes/resilience.cjs) · [日志](../../../.qa/upgrade17/tangram-landscapes/resilience.log)。注入旧八景、混杂键、坏 JSON 分别得到 8、1、0 景。注入拒绝存储后照常完成重试，模拟 document.hidden 触发暂停。普通及挑战刷新恢复。file 日文直开提示返回、HTTP 德文脚本请求失败后重试返回。大厅搜索进入，阻塞入口及脚本分别在 0%、70% 取消，正常游玩返回、后退前进保留搜索，大厅文档共请求一次。 |
| 压力与注入 | [stress.cjs](../../../.qa/upgrade17/tangram-landscapes/stress.cjs) · [日志](../../../.qa/upgrade17/tangram-landscapes/stress.log)。引擎 714 次单块错位拒绝与吸附恢复。另以 DOM click 注入连续提示完成全册，再重摆 80 次，复核仍有七块、24 卡，刷新可见 24 景收藏。此部分单独列出，不计作手动通关。 |

验收中修复纸纹相对路径 404、SVG 放大镜显隐、拖动后首次触摸按钮被吞、离页时陈旧记录覆盖存档以及刷新后共享翻译覆盖动态步数。QA 中带 `-error` 的截图是修复前或测试脚本调试留档，最终结果看上表各日志。

## 九维复核边界

| 项 | 可核查表现与局限 |
| --- | --- |
| D1 核心 | [湖心亭另一解](../../../.qa/upgrade17/tangram-landscapes/alternate-win.png)和[回看两解](../../../.qa/upgrade17/tangram-landscapes/two-ways.png)。同轮廓可改内部切分，部分点接题的块形线索很明显。 |
| D2 手感 | [触控放大镜](../../../.qa/upgrade17/tangram-landscapes/lens.png)、[微调与取消记录](../../../.qa/upgrade17/tangram-landscapes/archive.log)。密集位置仍可能先选中上层块，未验证真机指腹遮挡。 |
| D3 引导 | [首景](../../../.qa/upgrade17/tangram-landscapes/desktop.png)、[小屏提示](../../../.qa/upgrade17/tangram-landscapes/zh-CN-0.png)。按需三段提示，手机工具以图标为主，未进行无经验玩家盲测。 |
| D4 公平 | [挑战失败](../../../.qa/upgrade17/tangram-landscapes/lost.png)、[七步成功](../../../.qa/upgrade17/tangram-landscapes/challenge-win.png)、[几何验证](../../../.qa/upgrade17/tangram-landscapes/geometry.log)。九步提供两次额外调整，尚无群体难度数据，卷内难度不严格单调。 |
| D5 流程 | [全册结算](../../../.qa/upgrade17/tangram-landscapes/seal-win.png)、[旧档](../../../.qa/upgrade17/tangram-landscapes/legacy.png)、[暂存提示](../../../.qa/upgrade17/tangram-landscapes/denied.png)。自创题作品可重开，正在解的自创题不跨刷新续局。 |
| D6 深度 | [自由作品](../../../.qa/upgrade17/tangram-landscapes/free-complete.png)、[作品再解](../../../.qa/upgrade17/tangram-landscapes/custom-win.png)、[拆法档案](../../../.qa/upgrade17/tangram-landscapes/print-archive.png)。仅本机、无云端同步，不支持多标签同时编辑合并。 |
| D7 美术 | [猫](../../../.qa/upgrade17/tangram-landscapes/cat-win.png)、[灯](../../../.qa/upgrade17/tangram-landscapes/lantern-win.png)、[兔](../../../.qa/upgrade17/tangram-landscapes/rabbit-landscape-win.png)。使用原纸片配色与程序绘制的细节，三类气氛共用舞台，部分形象偏抽象。 |
| D9 稳定 | [全册](../../../.qa/upgrade17/tangram-landscapes/play.log)、[压力](../../../.qa/upgrade17/tangram-landscapes/stress.log)、[加载重试](../../../.qa/upgrade17/tangram-landscapes/failed.png)。未测长期内存、低端真机帧时间、线上统计、15 秒慢网超时及真实后台进程回收。 |
| D10 适配 | [德语短横屏](../../../.qa/upgrade17/tangram-landscapes/de-3.png)、[法语结算](../../../.qa/upgrade17/tangram-landscapes/win-fr.png)、[葡语结算](../../../.qa/upgrade17/tangram-landscapes/win-pt-BR.png)。中英文核对核心语义，其他语言检查键、动态文本和布局，未做母语审校。未测 Safari、Firefox、真机安全区、屏幕阅读器或系统大字。 |

本轮没有实体设备或真人手工通关。主会话仍需合并大厅文案后检查共享字体子集和最终大厅展示。
