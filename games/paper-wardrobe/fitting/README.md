# 固定人台制版

[master.svg](master.svg) 是 1024 × 1536 的无衣人台。肩肘、手腕和脚踝的轮廓根据 [成年插画模特](study.png) 绘制。游戏沿用原有头部、发型与肤色，短袖露出的手臂从模特图单独提取。制版文件只用于开发，游戏离线打开时读取 wear-art.js 和 wear/ 下按需加载的图层。

| 试穿原画 | 独立图层 |
| --- | --- |
| [整套裙装](lookA.png) | roseBlouse、sagePleats、maryJanes |
| [配饰近景](lookB.png) | roundSpecs、rubyHeart、goldCuff、petalWatch |
| [连衣裙套装](lookC.png) | blueDress、ankleBoots、beret |
| [星蓝](navyCrop.png)、[雏菊](mintCrop.png)、[樱桃](peachCrop.png) | navyCrop、mintCrop、peachCrop |

三件短运动背心使用同一份 4:3 人台近景 torso.png。将出图的 240、632 和 1000 行对应到游戏画布的 146、196 和 238 行，分别控制肩线、袖窿和下围。三款共用同一套尺寸，衣柜图和人物身高保持原样。

## 生成下一组

1. 在游戏目录运行下面的参考图脚本。它会输出人台全身图、同一人台的局部放大图和一张衣柜款式板。两个离线脚本都需要 Node.js 和 sharp。
2. 将人台图作为内置 ImageGen 的第一张参考图，款式板放在第二张。[提示词](../art-prompts.md) 末尾给出示例。保留试穿原图和未遮挡的身体定位点。配饰可单独试戴，以便链条、表带和镜片内部保留透明区域。
3. 在 [cuts.cjs](cuts.cjs) 新增原画和单品记录。填写原图像素尺寸、可见轮廓的检查行和各件单品的裁切范围 `[左, 上, 右, 下]`。用原图坐标描出需要隔开的相邻衣物及人台开口，路径采用奇偶填充。短袖件标记 `sleeve: 'short'`，高领或蝴蝶结领标记 `neck: 'closed'`。塞入腰带的上衣用 `tuck` 指定向下延展的原图像素数。配饰登记佩戴位置，金属细线可选 `key: 'metal'`。
4. 检查轮廓。全身图的中线为 503，手腕高度为 700。每条检查行记录纵坐标、最左和最右非白像素边界，偏差超过 6 个原图像素时脚本停止。若新款遮住检查行，改用仍能看到人台的部位检查。全身图共用分段比例，配饰跟随头发、眼睛、颈部或手腕。
5. 运行切图脚本更新图集，保留其他款式和所有衣柜图。无参数时只校验重建结果。检查短袖与手臂、上衣与不同下装、鞋口与深色袜、项链与领饰，再核对手机和桌面的试穿、收藏及导出。

```sh
node fitting/reference.cjs samples roseBlouse sagePleats maryJanes
node fitting/reference.cjs samples navyCrop mintCrop peachCrop
node fitting/build.cjs --write
node fitting/build.cjs
node verify.cjs
node browser.test.cjs
```

切图需要为每张试穿原画标注轮廓。当前已登记上述 13 件，其他单品继续读取原有穿着图。新袖型或新类别需要在 art.js 中补充对应的遮挡和佩戴规则。
