# 拔针救援 · 交付与验收

2026-12-15，Codex 在基线 `1f078f6` 上进行的开发自检。全部文件位于 `games/pin-rescue/`，本游戏未提交。关卡和引擎 SHA-256 前十位分别为 `DCE16E9DE1`、`D2BA665379`。评价参考 v2.2，主会话负责正式集成与评分，本记录不生成榜单分。

## 开始玩

打开 [index.html](index.html) 即可玩。选关按钮显示当前编号。第 1 关直接向左拉出红环，也可点按拉环或杆身。小熊猫下落摘星，跟随箭头走向小屋。

- 按住约 340 毫秒会预览移动轨迹。顺着环内方向拖出确认，原地放开或拖回取消。短按会直接拔针。键盘用 Tab 选针，Enter 或空格拔针，Z 撤销，Esc 关闭帮助或收起提示。
- 每次拔针算一步。液体先结算，液体和小熊猫都优先下落，脚下有支撑才沿箭头横移。上方通路打开时水面托起小熊猫。水与熔岩在相遇格凝成石头。石头能垫脚也能挡路。排水口能带走液体，小熊猫掉进去则失败。拿钥匙会打开所有锁，注意连带放出的熔岩。
- 提示标出下一枚针，再按可切换少步或取星路线，当前无解时可撤销或重来。结算后也可撤销，不扣回已得成就。步数右边是最少步目标。星星需带回家才入册，最少步与星星独立保存。
- 共 24 关，依次解锁。第 24 关通关后可从选关页回玩。无倒计时，帮助、选关打开时暂停演示。无音乐、无音频依赖。
- 存档键 `boopland-pin-rescue-v1`。每步同步保存当前关、拔针序列及每关最短和取星记录。重载用相同规则回放，舍弃无效记录。存储被拒时仍能在本次页面内玩。跨设备或独立来源间不同步。

## 结果与证据

环境为 Windows 10.0.26300，Chrome 158.0.8127.108 无头模式，Node 24.15.0，Playwright Core。下列链接指向本机允许的 [QA 临时目录](../../../.qa/pin-rescue/)，不随静态游戏部署。截图经开发者查看，操作来自浏览器自动化，触摸为模拟输入。两条全程记录均从第 1 关开始，按页面正常流程逐个解锁，未写入通关进度。动作序列由规则求解器预先算出，时长仅用于运行覆盖。

| 项目 | 实测与结果 |
| --- | --- |
| 全星与首局 | [all3.log](../../../.qa/pin-rescue/all3.log) 和 [all.cjs](../../../.qa/pin-rescue/all.cjs)。中文、正常动画，87.3 秒连续完成 24 关并取得 24 星，无捕获脚本或控制台错误。首关反向拖回未计步，向外拖动归家。第 2 关使用 CDP 触摸拖动，后续混用真实鼠标事件和触摸点按。[开始](../../../.qa/pin-rescue/first.png) · [第 18 关](../../../.qa/pin-rescue/before18.png) · [第 24 关实玩](../../../.qa/pin-rescue/state24-2.png) · [完成](../../../.qa/pin-rescue/win24.png) · [收集页](../../../.qa/pin-rescue/final.png) |
| 少步路线 | [fast2.log](../../../.qa/pin-rescue/fast2.log) 和 [fast.cjs](../../../.qa/pin-rescue/fast.cjs)。英文、减少动态效果，逐关用键盘 Enter、鼠标或触摸，24 关最少步全部达成，其中这组路线带回 13 颗星。[成绩](../../../.qa/pin-rescue/par.png) · [长按取消预览](../../../.qa/pin-rescue/hold.png) |
| 失败与重试 | 第 4 关先拔小熊猫下方红针触碰熔岩，撤销，拔水闸形成石墩，刷新后保留一步，重开归零，再按水闸、红针顺序过关。第 24 关额外重开 30 次。修正了失败文字和主按钮悬停对比度，最终样式改动单独复跑第 4 关失败、撤销与通关。[失败](../../../.qa/pin-rescue/fail-final.png) · [凝固](../../../.qa/pin-rescue/rock.png) · [按钮颜色](../../../.qa/pin-rescue/contrast.log) |
| 恢复与稳定性 | [fast2.log](../../../.qa/pin-rescue/fast2.log) 覆盖刷新后撤销、截断 JSON、null、越界关卡、非法序列、存储拒绝、双标签切换到德语。禁存储时仍从第 1 关进入第 2 关。[stability.log](../../../.qa/pin-rescue/stability.log) 用 390×844、DPR 3 模拟移动视口，在第 23 关触发钥匙后发出冻结、恢复、横竖切换，仍能结算。随后连续以触摸完成该复杂关 4 次，19.055 秒中记录 2743 个浏览器 rAF 回调间隔，中位 6.9 ms，P95 为 7 ms。仅为桌面浏览器调度观测，游戏空闲时主动降频。 |
| 一屏与八语言 | [matrix3.log](../../../.qa/pin-rescue/matrix3.log) 和 [matrix.cjs](../../../.qa/pin-rescue/matrix.cjs)。载入测试记录后，对 zh-CN、en、ja、ko、fr、de、es、pt-BR 逐一检查第 24 关布局、标题和带语言返回链接。每种语言都实际触发第 4 关失败与成功，短屏打开帮助和选关。共 144 组边界检查通过。游玩覆盖 320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。弹层内允许滚动。[德语短横屏](../../../.qa/pin-rescue/layoutde568.png) · [法语竖屏](../../../.qa/pin-rescue/layoutfr320.png) · [帮助](../../../.qa/pin-rescue/help.png) |
| 触区 | [pins.log](../../../.qa/pin-rescue/pins.log) 用五种视口逐关检查，每种 122 个初始拉环中心均可命中。320×568 和 568×320 各有 16 个按钮的 DOM 宽度稍小于 44px，最小约 42.4px，指针另以最近环心 22px 半径和杆身辅助命中。390×844、844×390、1280×720 最小 44px。 |
| 离线与加载 | `file://` 全关实测。另用 [http.cjs](../../../.qa/pin-rescue/http.cjs) 起本地回环服务器，仅在内存响应中把本条放到第二张以模拟集成。大厅搜索、0% 入口取消、85% 图集取消、一次图集 404 后重试、从第 2 关返回、后退恢复游戏、前进恢复大厅、独立法语入口返回均验证。首次游戏内返回前后大厅 HTML 共请求一次，搜索保留。[http3.log](../../../.qa/pin-rescue/http3.log) |
| 封面 | [cover.webp](cover.webp) 640×410，约 21 KB。以第 1 关截图为动作依据，独立绘制。下缘 12px 的 RGB 中位数为 252、240、219，清单底色 `#fcf0db`。在大厅实测 308×187、174×138、139×104，主体与目标完整，纸色自然过渡。[桌面](../../../.qa/pin-rescue/lobby1440.png) · [手机](../../../.qa/pin-rescue/lobby390.png) · [小手机](../../../.qa/pin-rescue/lobby320.png) |

## 逐关解法

每个数字是当关从 0 开始的插销编号，与 `[data-pin]` 及 `Levels[i].pins` 一致，拔出其他插销后编号不变。实际玩家可用提示看高亮环。两列各给一条最短可行序列，不声称唯一解。表中 10 关需要为摘星多走几步，第 17 关另有同长度的取星路径。

| 关 | 最少步回家 | 取星回家 | 取星额外步数 |
| --- | --- | --- | ---: |
| 1 | 0 | 0 | 0 |
| 2 | 0 1 | 0 1 | 0 |
| 3 | 0 1 | 0 2 3 | 1 |
| 4 | 1 0 | 1 0 | 0 |
| 5 | 2 1 0 | 2 1 0 | 0 |
| 6 | 0 3 | 0 4 5 1 2 | 3 |
| 7 | 0 1 | 0 1 | 0 |
| 8 | 0 4 | 0 1 2 3 4 | 3 |
| 9 | 0 1 2 3 | 0 1 2 3 | 0 |
| 10 | 0 5 6 | 0 1 3 4 5 | 2 |
| 11 | 0 6 7 8 | 0 1 2 3 4 5 6 | 3 |
| 12 | 0 2 1 3 4 | 0 2 1 3 4 | 0 |
| 13 | 0 1 | 0 1 | 0 |
| 14 | 0 2 4 1 | 0 2 4 1 | 0 |
| 15 | 0 1 2 | 0 1 2 | 0 |
| 16 | 0 3 1 | 0 3 1 | 0 |
| 17 | 0 2 1 3 4 | 0 2 3 4 5 | 0 |
| 18 | 0 1 4 5 2 | 0 1 4 5 2 | 0 |
| 19 | 0 1 2 | 0 2 3 1 4 | 2 |
| 20 | 0 3 1 5 | 0 2 3 1 4 5 6 | 3 |
| 21 | 0 1 2 3 4 5 | 0 1 2 3 4 5 | 0 |
| 22 | 0 3 6 7 8 | 0 1 2 3 6 7 | 1 |
| 23 | 0 3 4 5 | 0 1 2 5 6 3 | 2 |
| 24 | 0 5 6 7 3 | 0 1 2 5 3 6 | 1 |

[引擎遍历](../../../.qa/pin-rescue/audit.cjs) 对每个可达的非终局状态逐一尝试尚未移除的针，包括玩家界面会提前拦截的死局后续。按局面去重，合计 2,962 个非终局状态、11,531 条转换，未发现循环。两目标分别用广度优先搜索，按步数首次命中即为最短。[遍历日志](../../../.qa/pin-rescue/audit.log) · [解法记录](../../../.qa/pin-rescue/answers.json)

## 评分维度观察与改进

| 维度 | 已见优点、限制及建议 |
| --- | --- |
| D1 核心玩法 | 第 8 关可直接横穿，或先下池取星再注水上浮。第 23 关要协调两道锁和石桥。部分早期关只演示单一机关，后续可加入更多同长度分流选择。 |
| D2 操作 | 短按、长按轨迹、拖出与拖回、逐步撤销已验证。连锁演示中不接受下一针，可立即重开或撤销。后续宜观察真人快速连点是否需要更明显的等待提示。 |
| D3 引导 | 首关单环突出，液体和钥匙按关卡给短提示，另有图解。提示直接给下一针，熟手可先用长按自行推演。可再增加只提示物理原因的轻提示。 |
| D4 难度 | 无随机和时间门槛。两种最短解逐关验证。第 11 关组合数上升，第 13 关为钥匙入门回落。需要首玩样本验证坡度。 |
| D5 流程 | 完成、失败、撤销、选关、重开、刷新、退出返回及最终成绩均有对应记录。仅保留一局正在玩的机关，切换关卡后保留已获成绩。 |
| D6 持续体验 | 重力、分流、排水、浮升、凝固、钥匙联动与双目标组合。全部收集后主要价值来自回看其他路线。 |
| D7 美术 | 自绘纸木框、拉环与剖面，透明角色有落下、惊讶和抱星姿态，封面与第一关对应。复杂关在短横屏的箭头和钥匙偏小，建议继续实机核对。 |
| D9 稳定性 | 运行时无第三方包，图集交给公共加载器等待。连续实玩与破损存档覆盖见上。后续优先补低端手机和真实后台休眠长测。 |
| D10 易用性 | 八语言、图形与颜色双重区分、语义化拉环按钮、键盘与减少动态效果均已接入。短屏邻近触区如上，仍需真机手指及读屏验证。 |

D8 按规则排除。未进行真人盲测、实体手机、Safari、Firefox、真实刘海安全区、屏幕阅读器、极端文字缩放或线上统计验证。冻结测试中未观测到 visibilitychange，不能代替真实系统切后台。中英文关键文案已对照语义，其余六种以文案覆盖、动态替换和排版为主，没有母语校对。八语言检查覆盖主要流程，未逐语穷举所有失败原因。正式大厅清单、字体子集、部署与最终评分由集成会话负责。

## 美术来源与复现

使用内置 imagegen。原稿存于本机 Codex 生成目录，导出透明图集 [art.webp](art.webp) 与独立 [cover.webp](cover.webp)。游戏代码绘制场景、液体、轨迹和插销。两次生成提示如下。

```text
One transparent sprite sheet asset, 3:2 landscape. Six isolated hand drawn game sprites in a strict 3 columns × 2 rows regular grid of equal square cells, each sprite centered within its cell with generous transparent margins on every side. Soft watercolor and fine warm brown colored pencil edges with slight grain, exquisite simple Chinese picture book craft. Clear silhouettes, luminous cheerful colors. Top left: an adorable little fluffy red panda cub with rust orange fur, round white cheeks and eyebrows, dark brown paws, striped curled tail and small sage green neckerchief, sitting facing slightly right, curious shiny eyes looking down. Top middle: same red panda in midair jumping to the right with paws spread. Top right: same red panda happily hugging a golden five-point star with eyes closed. Bottom left: miniature cozy cream cottage with teal shingled roof, chimney, round arched honey wooden door with heart cutout and round window, front elevation. Bottom middle: a golden yellow puffy five-point star charm with tiny stitched edge, simple and luminous. Bottom right: same red panda startled, wide eyed, paws to cheeks. No text, no cell frames, no white outline, no background, no cast shadow, nothing touching. True alpha transparency.
```

```text
Draw a separate refined horizontal 3:2 landscape children's picture-book game cover. Image 1 is my actual gameplay screenshot and supplies all subjects and mechanics. Image 2 is solely the rendering style reference, borrow its warm cream #fcf2df paper, delicate brown pencil contour, airy warm watercolor washes, texture and spare composition; do not bring any of its objects or cat into the scene. A cropped close view of the first gameplay move. Exactly one adorable fluffy rust orange red panda cub with white cheeks and eyebrows, brown paws, striped tail and sage neckerchief like image 1, seated above a single horizontal coral red pull-pin, peering curiously down at a small golden stitched star directly underneath it. The pin is a long slim cylindrical wooden dowel with ONE big open round red ring handle on the LEFT end clearly showing it can be pulled left, thin brass collar, and tip passing through a small piece of pale natural wood on the right. Two tiny pencil motion strokes by the ring. The cub will drop onto the star then travel RIGHT to a miniature warm cream cottage with teal shingles, round honey door with heart window and chimney, just below and to the right. Show the cottage and the star resting on one short pale wood ledge, nothing else, no enclosing walls. Keep cub the largest subject, cottage about 65% cub height. Cluster the entire vignette within the middle 74% of the image width, softly grounded with short shadows, ample unbroken clean pale ivory paper margins, balanced simplicity. Hand-drawn with fine variable weight ochre pencil lines, lovely soft fur tufts. NO words, signs, letters, typography, numbers, interface, arrows, dotted paths, buttons, frames, vegetation or scenery.
```

