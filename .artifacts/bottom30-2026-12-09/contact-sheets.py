from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json
base=Path(__file__).parent
targets=json.loads((base/'targets.json').read_text(encoding='utf-8'))
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',18)
for part in range(2):
 canvas=Image.new('RGB',(1200,1200),'#f4f0e4');draw=ImageDraw.Draw(canvas)
 for i,g in enumerate(targets[part*15:(part+1)*15]):
  x=i%3*400;y=i//3*240
  draw.text((x+8,y+4),g['title'],fill='#344c40',font=font)
  im=Image.open(base/(g['slug']+'-desktop.png')).convert('RGB');im.thumbnail((390,205))
  canvas.paste(im,(x+(400-im.width)//2,y+30))
 canvas.save(base/f'overview-{part+1}.png')
