exec((__import__('pathlib').Path(__file__).parent/'edit.py').read_text(encoding='utf-8').split('# Variable,')[0])
p='games/mirror-lighthouse/translations.js'
s=read(p).replace('/ 06','/ 10')
for a,b in {'六幅海图已点亮':'全部海图已点亮','All six charts lit':'All charts lit','해도 여섯 장 완료':'모든 해도 완료','Six cartes éclairées':'Toutes les cartes éclairées','Alle sechs Karten gelöst':'Alle Karten gelöst','Seis cartas iluminadas':'Todas las cartas iluminadas'}.items():s=s.replace(a,b)
# Portuguese uses the same original phrase as Spanish.
cut=s.index('"pt-BR"');s=s[:cut]+s[cut:].replace('Todas las cartas iluminadas','Todas as cartas iluminadas')
write(p,s)
p='games/fold-cat/words.js';s=read(p)
for a,b in {'六页小路，都走过了':'十页小路，都走过了','Six little journeys home':'Ten little journeys home','六つの旅が終わりました':'十の旅が終わりました','여섯 번의 귀갓길':'열 번의 귀갓길','Six chemins vers la maison':'Dix chemins vers la maison','Sechs kleine Heimwege':'Zehn kleine Heimwege','Seis caminos a casa':'Diez caminos a casa','Seis caminhos para casa':'Dez caminhos para casa'}.items():s=s.replace(a,b)
write(p,s)
p='games/fold-cat/README.md';write(p,read(p).replace('六页地图逐步引入','十页地图逐步引入').replace('六页','十页'))
patch('games/peg-solitaire/index.html','01 / 05','01 / 08')
