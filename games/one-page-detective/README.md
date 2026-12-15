# 一页侦探

打开 [index.html](index.html) 即可游玩。支持 file 和 HTTP，无构建步骤或远程数据。游戏名、封面和大厅色值延续原版。新增文案由集成人从 [upgrade-entry.json](upgrade-entry.json) 合入大厅。

## 玩法

1. 点击六个编号或物件搜证，绿色编号表示已收录。点证人后选择物证，两者会在手记里相邻显示。用「指出矛盾」记录两组直接冲突。点 × 撤下证人。
2. 前三案保留现场插图和原解。第四案起进入夜展，比较的是证人记住的标准时和设备记录。快钟要减，慢钟要加。三份证词中一份时间正确。
3. 夜展案收齐证物并找出两处矛盾后，用「推理链」选两件物证，指出能推出的标记、时间区间或数值。再点同一件可以取消，选第三件会换下最先选的物证。
4. 选出经手人，用上下箭头排序，提交后回看经过。允许重复尝试，无倒计时。未使用提示且没有误判可获得星印。
5. 案卷夹可任意切换十二宗主线案。随机案独立存档，换案会替换这一份随机案，未结案且已有调查时先确认。原案重查只重置当前进度，包括对应的星印。

鼠标、触控、Tab 和 Enter / Space 都可操作。手记标签支持左右方向键及 Home / End，弹窗可用 Escape 退出。短屏或长译文允许手记和弹窗内部滚动。暂停用顶部 Ⅱ，浏览器隐藏或冻结时保存进行中的调查。

## 文件

- [cases.js](cases.js)、[case-translations.js](case-translations.js) 保存前三案的八语故事。
- [festival.js](festival.js) 补充旧案证据，生成夜展案、随机案和八语证词。固定案种子与随机案种子分开处理。
- [engine.js](engine.js) 验证搜证、矛盾、推论、排序与存档。[game.js](game.js) 控制手记、案卷夹、提示和结案。
- [art.js](art.js) 绘制现场标记、证人和展品。[style.css](style.css) 负责布局和动效。[translations.js](translations.js) 对接全站八语。
- 持续使用原键 `boopland-one-page-detective-v1`，新增字段保存为 version 2。拒绝存储时可在当前页继续。

运行 `node games/one-page-detective/verify.cjs` 检查规则、唯一解、随机样本、序列化、语言及资源。实测环境、浏览器脚本与证据见 [UPGRADE.md](UPGRADE.md)。
