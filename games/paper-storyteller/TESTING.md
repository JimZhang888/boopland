# 实际验证记录

验证日期：2026-12-09，Asia/Shanghai。浏览器为本机 Chrome 158.0.8127.108，独立无头浏览器配置与隔离上下文，使用随机空闲回环端口。所有临时文件和证据均位于本游戏目录；测试结束清理临时浏览器配置。没有复用用户浏览器或其他会话的端口。

## 已通过

| 检查 | 实际结果 | 证据 |
| --- | --- | --- |
| 因果规则 | 161 项断言；18 关通过合法放置动作构造解；18 个填满的合法反例被拒绝；18 个等价解被接受 | `evidence/rules-results.json` |
| 浏览器逐关通关 | 18/18，真实指针选择漫画格，原生 select 的 change 交互填写场景和人物，检查完成弹层及收藏状态 | `evidence/browser-results.json` |
| 浏览器逐关反例 | 18/18，所有格子合法且填满，但目标不成立，均显示未完成且不给收藏章 | `evidence/edge-results.json` |
| 鼠标与键盘 | 真实 CDP 鼠标事件、原生选择菜单的 Home/方向键/Enter 完成第一题；方向键选格、Ctrl+Z、Esc 通过 | `browser-results.json`、`edge-results.json` |
| 触控 | 真实 CDP touchStart/touchEnd 执行重置、撤销、预演与离线通关 | `browser-results.json`、`edge-results.json` |
| 所有建议视口 | 9/9 无页面横纵溢出；主要控件均在视口内 | `browser-results.json`、`viewport-*.png` |
| 八语言布局 | 8 语言 × 3 尺寸共 24 组通过；帮助、返回语言、动态重绘均检查 | `browser-results.json` |
| 全篇长译文布局 | 德语/法语/葡语 × 18 关 × 2 小屏共 108 组，无页面溢出或主控件出界 | `edge-results.json` |
| 弹层主操作 | 568×320、320×568、1280×720 下预演下一格、结算重新编排和下一篇均在屏内且中心点命中对应按钮 | `modal-results.json`、`*-controls-*.png` |
| 本地与 HTTP | file 与随机回环 HTTP 均加载和操作成功，游戏无脚本/资源错误；file 实际返回大厅并保留语言 | `browser-results.json` |
| 离线 | 浏览器置为 offline 后 file 页面重新加载，触控完成第一题 | `edge-results.json`、`offline-touch-completion.png` |
| 存档 | 刷新恢复摆放、全部收藏与提示；损坏 JSON、非法索引/场景/角色、存储抛出 SecurityError 均安全处理 | `browser-results.json`、`rules-results.json` |
| 后台暂停 | 真实激活另一测试标签页后，原页 `document.hidden=true` 且预演恢复为“播放”按钮 | `sync-results.json` |
| 语言同步 | 两个同源测试标签页真实 localStorage 事件同步语言，原页摆放不丢失，刷新保留语言 | `sync-results.json` |
| 主要状态 | 空白、编排、预演、自动播放/暂停、目标、三级提示、成功、失败、收藏、重置/撤销 | 对应测试与截图 |

视口为浏览器实际 CSS 像素：320×568、360×640、390×844、568×320、844×390、768×1024、1024×768、1280×720、1920×1080。

已人工查看截图：四个必测尺寸、德语小竖屏、德语预演、长提示、收藏、离线结算、短横屏预演和结算。末题在小手机显示紧凑的八格总览；点击逐格预演可查看放大的画面、叙述与完整状态。长规则、八条目标和收藏册使用弹层内部滚动，页面本身不需要滚动。短横屏结果和预演的主按钮固定可见。

`offline-touch-completion.png` 是固定操作栏调整前的离线通过截图；最终短横屏结算布局以较新的 `ending-controls-568.png` 为准，调整后经过真实命中测试。旧截图保留作为离线运行证据。

## 复现

从本目录运行：

```powershell
node rules.test.cjs
node browser-test.cjs
node edge-test.cjs
node modal-test.cjs
node sync-test.cjs
```

规则测试只需 Node。浏览器测试使用 Node 自带 HTTP、WebSocket/管道能力和 Windows 已安装的 `C:/Program Files/Google/Chrome/Application/chrome.exe`，不需要 npm 包。若浏览器安装位置不同，修改仅测试用的 `browser-harness.cjs` 中的路径。网络受限的执行沙箱可能需要允许本机回环访问；游戏自身不依赖这些测试工具。

全部十八关的浏览器填格不是声称手工逐次按键：除第一关专门验证原生键盘菜单外，逐关遍历使用真实指针点击漫画格，并对原生 select 派发 change 事件。独立的规则测试通过公开合法放置函数验证规则；两类证据分别保留，没有直接修改游戏内部胜利状态。

## 未验证或待集成

- 未使用物理手机，触控是 Chrome 的实际触摸事件与设备尺寸模拟；未测 Safari、Firefox、iOS WebView、屏幕阅读器和系统高倍文字缩放。
- 公共大厅尚未登记本游戏，因此大厅卡片、搜索和从卡片进入的验收留给主会话；直接返回大厅及语言保留已实际通过。
- 未部署，不声称线上 Analytics 已收到访问；公共统计脚本按要求引入，本地跳过运行。
- 翻译已做字典完整性、动态界面与长文案布局验证，未经过八种语言的母语人工审校。
