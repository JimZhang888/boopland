# 纸上象棋美术素材

本次美术重构使用内置 imagegen 生成一张透明素材图。四个区域分别裁切并转码为 WebP，保留透明通道。棋字、走法与状态由游戏实时绘制。

| 本地文件 | 用途 |
| --- | --- |
| [scholar.webp](scholar.webp) | 执黑的电脑棋手 |
| [tabby.webp](tabby.webp) | 执红的玩家 |
| [black.webp](black.webp) | 墨圈木棋子 |
| [red.webp](red.webp) | 朱圈木棋子 |
| [huiwen.woff2](huiwen.woff2) | 汇文明朝体的标题、状态与棋字子集。原字体及许可见[项目字体说明](../../assets/fonts/HUIWEN-MINCHO-LICENSE.txt) |

## 生成提示词

```text
Create one square transparent 2-by-2 game sprite atlas for a charming Chinese chess game. Four separate isolated cutouts, one perfectly centered in each quadrant, with clear transparent gutters. No dividers, no frames, no lettering. Refined Chinese children's book illustration, delicate varied warm brown graphite outlines, soft luminous watercolor and colored pencil on subtly textured cream paper, restrained warm muted colors, matte, handcrafted and highly legible as small UI icons, no 3D rendering.
TOP LEFT centered at (25%,25%): cropped bust portrait of a charming intelligent fluffy charcoal-grey tuxedo cat, white muzzle and brows, warm amber eyes, in a muted dark teal traditional Chinese scholar's robe with cream trim, small dark Song scholar hat, one paw against cheek in thought, facing slightly RIGHT. 
TOP RIGHT centered at (75%,25%): matching bust portrait of a cute confident orange tabby with white cheeks and chest, in a vermilion Chinese scholar robe with pale trim, ears visible with a little red tied topknot, facing slightly LEFT. Both friendly round expressive faces, clear silhouettes, softly rounded bottom of bust, keep them isolated on transparency. No furniture.
BOTTOM LEFT centered at (25%,75%): single perfectly circular blank pale honey maple wood xiangqi game piece seen directly from overhead, carved thin double concentric rim line inked charcoal, large empty creamy flat face with very faint wood grain awaiting typography, a short visible rounded golden wooden sidewall at bottom only, like a flat disk. 
BOTTOM RIGHT centered at (75%,75%): identical single perfectly circular wooden disk except inked vermilion RED double concentric rim. Identical dimensions, perfect circles, directly overhead. The inner thin colored ring is very close to outer edge, leaving center 80% completely BLANK. No graphic, no characters or numbers on the two pieces whatsoever. No cast shadows or glow. 
Each sprite fits entirely within its quadrant with 8% padding. Outside shapes is transparent.
```
