# 第 393 款《篮筐接力》验收记录

2026-12-26。本地正式静态版，入口为 [index.html](index.html)。本目录另附 [清单单对象](catalog-entry.json) 和 [大厅封面](cover.webp)。不需要打包或后端。测试脚本、首稿、截图在本机仓库外的 `D:/boopland/.qa/prod396/rebound-hoop/`。

## 操作与内容

- 在指定的《第382至396款精选试玩》页面用 Chrome 打开 `#393`，仅操作默认新推荐。已完成第一局 2 星与进阶局 4 星，两局都在收齐后再接一次。页面没有独立挑战局。正式版的引擎、关卡、交互与美术独立制作。
- 点“发球”前就能拖动。按住球场左右拖动或点按定位，键盘可用左右方向键或 A、D，轻按微调、长按移动。画布聚焦时空格发球或暂停，Esc 暂停或继续。左上箭头回大厅，点关卡号选关。
- 橙色虚线给出当前球路。让实心落点落在筐口三段之一，箭头和绿色虚线预演下一跳。移到筐外时显示红点。中段竖直弹起，边线自动向内，条纹墙发生反射。淡星预告后续目标，同时亮起的双星可以一跳连收。最后一次稳接不消耗跳数。
- 24 关共 162 颗金星。第 1–6 关练变向、直上与回球，第 7–12 关组合长短跳和高低弧，第 13–18 关加入条纹墙和折返，第 19–24 关把双星、跨场转移和反弹串在一起。标准路线共 145 跳，外加每关的收尾接球。后段筐口变窄、低弧更快。
- 选关可切换镜像和双人轮接。双人每接一次交换操作权，P1 用 A、D，P2 用左右方向键，也可轮流触拖。普通关每局可救球一次，回到最近仍有足够跳数过关的来球。每跳收星且不用救球可得金章。连胜赛每两胜提升路线组，随机换线和镜像，逐步加速，每场只留一跳余量，禁用救球。
- 本地保存关卡、奖章、最高连胜、球路、当前进度和选项。暂停或离开后再打开会先停住，继续前有缓冲倒计时。普通入口与 `?random=1` 分离，随机入口由公共加载器从前 12 关选取，只用本次页面的临时进度。

## 验证与修正

| 轮次 | 发现 | 调整与复测 |
| --- | --- | --- |
| 1 · 规则与轨迹 | 初期连续目标可能在一条球路上被意外串收，部分反向起跳的星位太近。 | 只给同组双星开放连续判定。重排路线和起跳高度，预览、得分与落地共用同一条参数曲线。正反两向逐关搜索均可按标准跳数完成。 |
| 2 · 浏览器操作与画面 | 帮助图曾把绘图上下文当成图片，落点被筐口遮住，默认直线不易看出变线。 | 修复示意图，抬高落点，首关从右段接球的站位开始。复看开场、回球、双星、暂停、帮助、通关与失败截图。完成鼠标和触控链路。 |
| 3 · 小屏和语言 | 短横屏双人模式的德语提示会碰到发球按钮，单看页面滚动高度发现不了。 | 缩短提示、分开回厅与标题的占位，将轮次标记移出横屏操作列。用文本与按钮实际边界复测九种视口、八语和弹窗。 |
| 4 · 预判与补救 | 部分起跳得分后会擦过下一颗待激活的星。连续空跳后若只退一球，可能仍不够跳数。 | 调整标准线，复查标准通关路径无下一颗普通星被提前穿越。偏线时延后点亮会交叉的预告目标。按可达性搜索回退点。第 2 关故意耗尽余跳后救球并过关。第 3 关收齐 4 星后故意漏接，正确判负，救球后完成。 |
| 5 · 最终回归 | 大厅已由集成会话登记，早期测试用的临时清单注入已无必要。 | 移除测试脚本中的清单注入，按现有大厅原始响应复跑。用浏览器从第 1 关顺次打到第 24 关，全金章，末关 9 跳 13 星，结算可进连胜赛。复测连胜八场、镜像、双人、后台切换及存档。 |

## 证据范围

**规则模拟。** 用 Node 载入同一份 `court.js`，不经 UI。广度优先搜索 24 关及其镜像，逐帧比较预演与实际发射对象。15、30、60、90、120、144 Hz 共 288 条通关回放，247,494 次时间推进。检查 2,160 个筐口边缘和三分线判定、1,171,260 个轨迹采样点。1,620 种落点与目标进度组合均存在后续路线。标准通关路线上 460 个改接其他可用分段的选择都可在本关剩余跳数内补救。每版每关扫描 101 个固定筐位及 31 × 31 种交替筐位，没有靠固定站位或机械往复过关。上述为离散搜索，未推断所有人类操作都可补救。

**浏览器。** 用本机 Playwright Core 和独立无头 Chrome 159.0.8154.113，覆盖 file 和 127.0.0.1 随机端口。首关另用未改时钟的连续鼠标拖动完成。全关连续通关、模拟触控、镜像和连胜回归使用可控时钟配合浏览器输入事件。第 21 关以 Chrome 触摸事件完成 12 星。第 23 关在减少动态效果下用六种模拟帧间隔各跑一局，均收齐 13 星并稳接。键盘双人实测 P2 回合忽略 P1 键，方向键接球可通关。可控时钟与模拟帧间隔用于确定性复测，不代表实体屏幕性能。

**视口。** 实测 CSS 像素 320 × 568、360 × 640、390 × 844、568 × 320、844 × 390、768 × 1024、1024 × 768、1280 × 720、1920 × 1080。逐一切换简中、英文、日文、韩文、法文、德文、西文、巴西葡文。检查开场、选关、帮助、暂停、双人开场、胜利、漏接、余跳耗尽。页面无横纵滚动，主体和主要按钮同屏。短横屏的选关列表与长说明可在弹窗内部滚动，返回与主要操作单独保留。390 × 844 游玩中转 844 × 390 自动暂停并保留本球。

**存档和加载。** Chrome 实测切换标签失焦暂停，恢复后仍需主动继续。额外模拟 hidden / visible 事件检查停表。暂停刷新可按接球历史重建，跨标签切换语言不重置。损坏存储和禁用存储均可开局。保留普通镜像第 16 关进度，随机入口通关后刷新重抽，跳过的关卡未记完成，回普通入口进度相同。慢加载可见进度，模拟超过 15 秒后可点重新加载。故意阻断小狗素材触发失败提示，重试可进入。

**大厅与美术。** 对照街角咖啡店 G 版、首页 12 张桌面和手机定稿、猫咪推箱子及滑行邮差。实机确认后，复用游戏的角色、球星贴图和筐网绘制代码，重新构图表现右段接球弹向金星。封面 640 × 450 WebP，下缘 13 行 RGB 中位数为 `#fcf2df`。与定稿并排查看，实测大厅裁切约 308 × 187、174 × 138、139 × 104，动作和金星完整，纸底衔接正常。集成后的实际大厅按 393、中文名、反应挑战、双人同屏均能找到。入口请求阶段 0%、必要图加载 85%、启动后均可回大厅，保留搜索，清单仅请求一次。前进、后退、德语独立入口带语言回厅均复测。

**未测范围。** 没有实体手机、平板、实体高刷屏、实体双人同玩或 Safari、Firefox 真机验证。模拟触控、浏览器时钟与页面生命周期没有覆盖操作系统杀进程、移动端真实安全区和所有后台冻结策略。未做公网部署、真实弱网或设备扬声器试听。公共清单与字体由集成会话维护，本会话未编辑、提交或发布公共文件。

## 美术素材与生成记录

内置 image_gen 生成一张透明素材图，按独立图元导出 [pup.webp](pup.webp)、[ball.webp](ball.webp)、[star.webp](star.webp)。原始透明图和封面大稿在仓库外测试目录的 `team.png` 与 `master.png`。篮筐、篮网、指示箭头、球场、动效和手绘纸纹由本作 Canvas 代码绘制。使用的完整生成提示如下。

> Use case: illustration-story. Create a clean transparent PNG game sprite sheet of exactly three separate items for an original hand-illustrated basketball game, landscape 3:2. A transparent background, no shadow, no base, no stickers or borders. Use delicate warm umber colored pencil outlines with light and dark weight, soft sunny thin watercolor washes and subtle grain. Meticulously finished, warm, charming, simple bold shapes that read when tiny, like a Japanese children's book. Left half, centered at x=25%, a single full-body chibi golden retriever puppy player in a teal sleeveless basketball jersey with cream piping and one little cream star, cream forehead sweatband with a thin orange stripe, tiny retro orange roller skates. Short, big head, two floppy ears flying out sideways. Adorable focused expression, shiny dot eyes glancing UP, small open eager smile, blush, both arms raised symmetrically either side with front paws reaching up ABOVE THE HEAD at EXACTLY THE SAME HEIGHT, palms upward and well apart, carrying the weight of an invisible big object above, no object actually in paws. Knees bent, feet spread in a skating stance. Front view facing camera, slight lean. Leave a gap between head and height of paw tips. Puppy fits entirely within left half. Upper right quadrant, centered at x=75%, y=25%, ONLY ONE isolated perfect circular orange basketball with curved dark brown basketball seams, soft lemon rim light, pebbled texture, no face or marks. Lower right quadrant, centered at x=75%, y=75%, ONLY ONE isolated sunny gold five-point star with gently rounded points, buttery light glints and soft deep ochre edges, no face, no outline ring or other marks. Keep all three totally separate with ample empty space around each, each sprite fully visible. NO text or numerals, no grid, no labels, no other objects.

## 集成后复测

保护普通局音效、奖章和最佳连胜。再次用浏览器连续跑过 24 关，核对下一轮入口。

普通存档通过 [game-progress.js](../../assets/game-progress.js) 防止旧页面在后台或退出时写回过期快照。沿用原存档键和格式，随机开局仍使用临时存储。当前入口的启动脚本计数为 6。大厅已统一登记，见[本批评分](../../docs/game-rating-reports/collection-396.md)。

Windows 无头 Chrome 另测中、德两种语言各 23 个视口的首屏与转屏、Esc 暂停与恢复、两个普通标签页先后关闭及 4 种损坏存档的启动与帮助。触控由浏览器模拟，未使用实体手机。

## 第三轮体验复测

系统取消触摸或意外失去拖动控制时暂停，恢复时保留倒计时。正常松手继续接球。额外测试中断后再次拖动，24 关逐关回放通过。

Windows Chrome 模拟安全区。首屏检查 8 种尺寸与中、德、法、巴西葡萄牙语。用测试存档进入后段关卡，另查德、日、英、巴西葡萄牙语的 4 种尺寸与帮助窗口。长按 Esc 只暂停一次，松开再按可关闭。触控及安全边距为浏览器模拟，未在实体手机验证。
