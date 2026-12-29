(()=>{
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const messages=Object.fromEntries(langs.map(lang=>[lang,{}]));
  const rows=`
title|六面勇者|Six-Faced Hero|六面の勇者|여섯 면의 용사|Héros à six faces|Würfelheld|Héroe de seis caras|Herói de seis faces|Dũng sĩ sáu mặt|Altı yüzlü kahraman|Pahlawan Enam Sisi|六面勇者|Герой с шестью гранями|Eroe a sei facce
mode0|远征|Quest|遠征|원정|Quête|Reise|Aventura|Jornada|Viễn chinh|Sefer|Ekspedisi|遠征|Экспедиция|Spedizione
mode1|每日|Daily|今日の旅|일일|Défi du jour|Tagesreise|Diaria|Diária|Hằng ngày|Günlük|Harian|每日|На сегодня|Giornaliera
mode2|无尽|Endless|無限|무한|Infini|Endlos|Sin fin|Infinita|Vô tận|Sonsuz|Tanpa batas|無盡|Без конца|Infinito
modes|换模式|Modes|モード|모드|Modes|Modi|Modos|Modos|Chế độ|Modlar|Mode|換模式|Режимы|Modalità
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|關閉|Закрыть|Chiudi
new|新旅程|New run|新たな旅|새 여정|Nouveau départ|Neue Reise|Nuevo viaje|Nova jornada|Hành trình mới|Yeni yolculuk|Perjalanan baru|新旅程|Новый поход|Nuovo viaggio
warn|将替换本局进度。|Replaces this run.|今の旅を上書きします。|현재 여정을 덮어씁니다.|Remplace la partie en cours.|Ersetzt die aktuelle Reise.|Reemplaza la partida actual.|Substitui a partida atual.|Tiến độ ván này sẽ bị thay thế.|Bu oyundaki ilerlemen değiştirilecek.|Progres permainan ini akan diganti.|將替換本局進度。|Прогресс этого похода будет заменён.|I progressi di questa partita saranno sostituiti.
seed|种子|Seed|シード|시드|Graine|Startwert|Semilla|Semente|Mã ván|Oyun kodu|Kode|種子|Код|Codice
best|最高|Best|最高|최고|Record|Rekord|Récord|Recorde|Kỷ lục|Rekor|Terbaik|最高|Рекорд|Record
again|同种重试|Retry seed|同じ旅に再挑戦|같은 시드로 재도전|Même graine|Erneut spielen|Misma semilla|Mesma semente|Thử lại cùng mã|Aynı kodla dene|Ulangi kode ini|同種重試|Повторить поход|Riprova stessa partita
start|出发|Start|出発|출발|Partir|Los|Empezar|Começar|Bắt đầu|Başla|Mulai|出發|Начать|Inizia
turn|第 {n} 回合|Turn {n}|{n}ターン目|{n}턴|Tour {n}|Zug {n}|Turno {n}|Turno {n}|Lượt {n}|{n}. tur|Giliran {n}|第 {n} 回合|Ход {n}|Turno {n}
step|第 {n} 站|Stop {n}|第{n}戦|{n}번째 전투|Étape {n}|Etappe {n}|Etapa {n}|Etapa {n}|Chặng {n}|{n}. etap|Tahap {n}|第 {n} 站|Этап {n}|Tappa {n}
hero|栗耳|Hazel|ヘーゼル|헤이즐|Noisette|Hasel|Avellana|Avelã|Tai Dẻ|Kestane|Kastanya|慄耳|Каштанчик|Castagna
foe0|圆帽菇|Button cap|マルタケ|단추버섯|Agaric|Knopfpilz|Seta botón|Cogumelo|Nấm mũ tròn|Yuvarlak mantar|Jamur bulat|圓帽菇|Круглый гриб|Fungo tondo
foe1|卷角羊|Cloud ram|雲ヒツジ|구름양|Bélier|Wolkenbock|Carnero|Carneiro|Cừu sừng cong|Kıvrık boynuz|Domba bertanduk|卷角羊|Баран|Ariete ricciolo
foe2|梅子蝠|Plum bat|スモモコウモリ|자두박쥐|Roussette|Pflaumenflug|Murciélago|Morcego|Dơi mận|Erik yarasası|Kelelawar plum|梅子蝠|Сливовая мышь|Pipistrello prugna
foe3|刺栗|Burr|イガグリ|가시밤|Boguin|Stachel|Erizo|Ouriço|Dẻ gai|Dikenli kestane|Kastanya duri|刺慄|Колючий каштан|Riccio spinoso
foe4|露灵|Dew wisp|しずく霊|이슬 요정|Esprit d’eau|Taufeen|Espíritu|Espírito|Tinh linh sương|Çiy perisi|Roh embun|露靈|Дух росы|Spirito di rugiada
foe5|灯蛾|Lantern moth|灯りガ|등불나방|Phalène|Lichtfalter|Polilla|Mariposa|Bướm đèn|Fener güvesi|Ngengat lentera|燈蛾|Мотылёк-фонарик|Falena lanterna
foe6|伞菇王|King cap|キノコ王|버섯왕|Roi bolet|Pilzkönig|Rey seta|Rei fungo|Vua nấm|Mantar kralı|Raja Jamur|傘菇王|Грибной король|Re fungo
foe7|夜翼侯|Nightwing|夜の侯爵|밤의 날개|Aile de nuit|Nachtflügel|Ala nocturna|Asa da noite|Hầu tước cánh đêm|Gece kanadı|Tuan sayap malam|夜翼侯|Лорд ночных крыльев|Il signore della notte
foe8|霜之主|Frost lord|霜の主|서리 군주|Seigneur du gel|Frostfürst|Rey de hielo|Rei do gelo|Chúa băng giá|Ayaz lordu|Penguasa es|霜之主|Повелитель мороза|Signore del gelo
intent0|挥击|Strike|一撃|일격|Frappe|Schlag|Golpe|Golpe|Tấn công|Darbe|Pukul|揮擊|Удар|Colpo
intent1|架盾|Guard|盾|방어|Garde|Deckung|Guardia|Defesa|Giương khiên|Kalkan|Pasang perisai|架盾|Защита|Alza scudo
intent2|重击|Smash|強打|강타|Fracas|Hieb|Aplastar|Esmagar|Đòn nặng|Ağır darbe|Pukulan berat|重擊|Сильный удар|Colpo forte
intent3|穿盾|Pierce|盾無効|관통|Perce|Durchstoß|Perfora|Perfura|Xuyên khiên|Kalkanı del|Tembus perisai|穿盾|Пробой щита|Perfora scudo
intent4|反伤 4|Thorns 4|反撃 4|반사 4|Épines 4|Dornen 4|Espinas 4|Espinhos 4|Phản 4|4 yansıt|Pantulkan 4|反傷 4|Отдача 4|Riflette 4
intent5|禁疗|No heal|回復不可|회복 불가|Sans soin|Heilsperre|Sin cura|Sem cura|Cấm hồi máu|İyileşme yok|Blokir pemulihan|禁療|Нет исцеления|Nessuna cura
intent6|少掷 1|−1 reroll|振り直し −1|다시 굴리기 −1|−1 relance|−1 Wurf|−1 tirada|−1 rolagem|−1 lần gieo lại|−1 tekrar atış|−1 kocok ulang|少擲 1|−1 переброс|−1 rilancio
now|敌意|Foe|敵の手|적 행동|Ennemi|Gegner|Rival|Inimigo|Địch định|Düşman planı|Niat lawan|敵意|План врага|Mossa nemica
then|下回|Next|次|다음|Puis|Dann|Luego|Depois|Lượt sau|Sonraki tur|Berikut|下回|Затем|Prossima
elite|精英|Elite|強敵|정예|Élite|Elite|Élite|Elite|Elite|Elit|Elite|精英|Элитный|L'élite
boss|首领|Boss|ボス|보스|Boss|Boss|Jefe|Chefe|Trùm|Patron|Bos|首領|Босс|Capo
easy|小径|Trail|小道|오솔길|Sentier|Pfad|Senda|Trilha|Đường mòn|Patika|Setapak|小徑|Тропа|Sentiero
attack|攻击|Hit|攻撃|공격|Attaque|Angriff|Ataque|Ataque|Đánh|Vur|Serang|攻擊|Атака|Attacco
block|护盾|Block|防御|방어|Armure|Block|Bloqueo|Bloqueio|Khiên|Kalkan|Perisai|護盾|Щит|Scudo
heal|治疗|Heal|回復|회복|Soin|Heilung|Cura|Cura|Hồi phục|İyileştir|Sembuh|治療|Исцеление|Cura
damage|伤害|Damage|ダメージ|피해|Dégâts|Schaden|Daño|Dano|Sát thương|Hasar|Kerusakan|傷害|Урон|Danni
taken|受伤|Loss|被害|받는 피해|Perte|Verlust|Pérdida|Perda|Mất máu|Alınan hasar|Terluka|受傷|Потери|Danni subiti
hp|生命|HP|体力|체력|PV|LP|PV|PV|HP|HP|HP|生命|HP|HP
peak|最高伤害|Top hit|最大ダメージ|최대 피해|Meilleur coup|Bester Treffer|Golpe máximo|Maior golpe|Sát thương cao nhất|En yüksek hasar|Kerusakan maksimum|最高傷害|Макс. урон|Danno massimo
total|胜场|Wins|勝利|승리|Victoires|Siege|Victorias|Vitórias|Chiến thắng|Zaferler|Menang|勝場|Победы|Vittorie
rounds|回合|Turns|ターン|턴|Tours|Züge|Turnos|Turnos|Lượt|Tur|Giliran|回合|Ходы|Turni
combo1|三同|Trio|同じ3個|셋 일치|Brelan|Drilling|Trío|Trinca|Bộ ba|Üçlü|Tiga sama|三同|Тройка|Tris
combo2|一对|Pair|ペア|한 쌍|Paire|Paar|Par|Par|Cặp|Çift|Sepasang|一對|Пара|Coppia
combo3|三异|Mix|別々|모두 다름|Varié|Mix|Mezcla|Misto|Ba mặt khác|Üç farklı|Tiga berbeda|三異|Три разных|Tre diversi
roll|重掷|Reroll|振り直す|다시 굴리기|Relancer|Neu würfeln|Relanzar|Rolar|Gieo lại|Yeniden at|Kocok lagi|重擲|Переброс|Rilancia
play|出招|Strike|戦う|공격|Frapper|Angreifen|Atacar|Atacar|Ra đòn|Saldır|Serang|出招|Атака|Attacca
kill|终结|Finish|とどめ|마무리|Achever|Besiegen|Rematar|Finalizar|Hoàn tất|Bitir|Selesai|終結|Завершить|Fine
danger|致命|Lethal|危険|치명타|Fatal|Tödlich|Letal|Letal|Chí mạng|Ölümcül|Mematikan|致命|Смертельно|Letale
hold|保留|Hold|キープ|고정|Garder|Halten|Guardar|Guardar|Giữ|Tut|Tahan|保留|Оставить|Tieni
held|已留|Held|固定|고정됨|Gardé|Fixiert|Fijo|Fixo|Đã giữ|Tutuldu|Ditahan|已留|Выбран|Tenuto
hint|点骰保留，重掷其余。出招会用上三枚。|Tap to hold, reroll the rest. Strike with all three.|タップで固定し、残りを振り直す。3個で攻撃。|눌러서 고정하고 나머지를 굴려요. 셋 다 사용해요.|Gardez d’un geste, relancez le reste. Les trois comptent.|Antippen hält Würfel. Der Rest wird neu gewürfelt. Alle zählen.|Toca para guardar y relanza el resto. Cuentan los tres.|Toque para guardar e role os demais. Os três contam.|Chạm để giữ xúc xắc, gieo lại số còn lại. Ra đòn dùng cả ba.|Zara dokunup tut, kalanları yeniden at. Saldırıda üçü de kullanılır.|Ketuk dadu untuk menahan, kocok ulang sisanya. Serangan memakai ketiganya.|點骰保留，重擲其餘。出招會用上三枚。|Коснись кубика, чтобы оставить его, а остальные перебрось. В атаку идут все три.|Tocca i dadi da tenere e rilancia gli altri. L’attacco usa tutti e tre.
locked|再点一枚解除保留，或直接出招。|Tap again to release or strike now.|再度タップで解除、または攻撃。|다시 눌러 해제하거나 공격하세요.|Retouchez pour libérer ou frappez.|Zum Lösen erneut tippen oder angreifen.|Toca para soltar o ataca ya.|Toque para soltar ou ataque já.|Chạm lại một viên để bỏ giữ hoặc ra đòn.|Bir zara tekrar dokunup bırak veya saldır.|Ketuk lagi satu dadu untuk melepas atau langsung serang.|再點一枚解除保留，或直接出招。|Коснись кубика ещё раз для снятия выбора или атакуй.|Tocca di nuovo un dado per liberarlo o attacca.
empty|重掷用完，三骰一起出招。|Out of rerolls. Strike with all three.|振り直し終了。3個で攻撃。|더 굴릴 수 없어요. 공격하세요.|Plus de relance. Frappez avec les trois dés.|Keine Würfe mehr. Jetzt angreifen.|Sin tiradas. Ataca con los tres.|Sem rolagens. Ataque com os três.|Hết lượt gieo lại. Ra đòn bằng cả ba viên.|Tekrar atış bitti. Üç zarla saldır.|Tak ada kocok ulang lagi. Serang dengan ketiga dadu.|重擲用完，三骰一起出招。|Перебросов нет. Атакуй всеми тремя кубиками.|Niente più rilanci. Attacca con tutti e tre i dadi.
safe|先手击败，免受反击|Finish first to avoid the counter|先に倒すと反撃なし|먼저 처치하면 피해 없음|Victoire sans riposte|Sieg ohne Gegenschlag|Victoria sin réplica|Vitória sem revide|Hạ địch trước để tránh phản công|Önce yenersen karşı saldırı gelmez|Kalahkan dulu agar musuh tak membalas|先手擊敗，免受反擊|Победи до ответного удара|Sconfiggi il nemico prima che contrattacchi
face0|剑|Sword|剣|검|Épée|Klinge|Espada|Espada|Kiếm|Kılıç|Pedang|劍|Меч|Spada
face1|盾|Shield|盾|방패|Écu|Schild|Escudo|Escudo|Khiên|Kalkan|Perisai|盾|Щит|Scudo
face2|汲血|Drain|吸血|흡혈|Drain|Entzug|Drenaje|Dreno|Hút máu|Can emme|Serap nyawa|汲血|Вампиризм|Assorbi vita
face3|连刃|Flurry|連刃|연격|Rafale|Wirbel|Ráfaga|Rajada|Liên trảm|Seri darbe|Tebasan|連刃|Шквал|Raffica
face4|草药|Herb|薬草|약초|Herbe|Kraut|Hierba|Erva|Thảo dược|Şifalı ot|Herba|草藥|Травы|Erbe
face5|风|Gust|風|바람|Vent|Wind|Viento|Vento|Gió|Rüzgâr|Angin|風|Ветер|Vento
drain|吸取|Drain|吸収|흡수|Vol de vie|Raub|Robar|Drenar|Hút máu|Can em|Serap|吸取|Поглощение|Assorbi
extra3|每个剑、汲血、连刃另加 2 攻，含自身。|+2 per sword, drain or flurry, including this die.|剣・吸血・連刃1個につき攻撃+2。自身も含む。|검, 흡혈, 연격마다 공격 +2. 자신 포함.|+2 par épée, drain ou rafale, ce dé inclus.|+2 je Klinge, Entzug oder Wirbel, auch für sich.|+2 por espada, drenaje o ráfaga, incluida esta.|+2 por espada, dreno ou rajada, incluindo esta.|Mỗi mặt kiếm, hút máu hoặc liên trảm thêm 2 công, tính cả mặt này.|Bu yüz dâhil her kılıç, can emme ve seri darbe için +2 saldırı.|+2 serangan per pedang, serap nyawa, atau tebasan, termasuk sisi ini.|每個劍、汲血、連刃另加 2 攻，含自身。|+2 к атаке за каждый меч, вампиризм и шквал, включая эту грань.|+2 attacco per ogni spada, assorbimento o raffica, compresa questa faccia.
extra5|每次重掷加 2 攻，最多 4。下回多掷一次，不叠加。|+2 per reroll (max +4). One extra reroll next turn, once.|振り直しごとに攻撃+2（最大4）。次の振り直し+1、重複なし。|다시 굴릴 때마다 공격 +2 (최대 4). 다음 턴 굴림 +1, 중복 불가.|+2 par relance (max. 4). Une relance de plus au tour suivant, non cumulable.|+2 je Neuwurf (max. 4). Nächste Runde +1 Wurf, einmalig.|+2 por tirada extra (máx. 4). Una tirada más el próximo turno, sin acumular.|+2 por nova rolagem (máx. 4). Uma rolagem extra no próximo turno, sem acumular.|Mỗi lần gieo lại +2 công, tối đa +4. Lượt sau thêm 1 lần gieo lại, không cộng dồn.|Her tekrar atış +2 saldırı, en çok +4. Sonraki tur 1 ek atış verir, birikmez.|+2 serangan tiap kocok ulang, maksimal +4. Tambahan 1 kali kocok ulang giliran depan, tidak menumpuk.|每次重擲加 2 攻，最多 4。下回多擲一次，不疊加。|За переброс +2 к атаке, до +4. Ещё 1 переброс на следующий ход, не суммируется.|+2 attacco per rilancio, fino a +4. Un rilancio in più al prossimo turno, non cumulabile.
`;
const more=`
cond4|未重掷|No reroll|振り直しなし|첫 굴림|Sans relance|Ohne Neuwurf|Sin relanzar|Sem rerrolar|Chưa gieo lại|Tekrar atmadan|Tanpa kocok ulang|未重擲|Без перебросов|Senza rilanci
cond5|每次重掷|Per reroll|振り直すたび|다시 굴릴 때마다|Par relance|Je Neuwurf|Por tirada extra|Por nova rolagem|Mỗi lần gieo lại|Her tekrar atış|Tiap kocok ulang|每次重擲|За переброс|Per rilancio
cond6|一对或三同|Pair or trio|ペアか同じ3個|둘 이상 일치|Paire ou brelan|Paar oder Drilling|Par o trío|Par ou trinca|Đôi hoặc bộ ba|İkili veya üçlü|Pasangan atau trio|一對或三同|Пара или трио|Coppia o tris
cond7|三异|All different|全て別|모두 다름|Tous différents|Alle verschieden|Todos distintos|Todos diferentes|Tất cả đều khác nhau|Hepsi farklı|Semua berbeda|三異|Все разные|Tutti diversi
cond8|生命 ≤ 20|HP ≤ 20|体力 ≤ 20|체력 ≤ 20|PV ≤ 20|LP ≤ 20|PV ≤ 20|PV ≤ 20|HP ≤ 20|HP ≤ 20|HP ≤ 20|生命 ≤ 20|HP ≤ 20|HP ≤ 20
cond9|敌攻 ≥ 10|Foe hit ≥ 10|敵の攻撃 ≥ 10|적 공격 ≥ 10|Attaque adverse ≥ 10|Feindangriff ≥ 10|Ataque rival ≥ 10|Ataque inimigo ≥ 10|Công địch ≥ 10|Düşman saldırısı ≥ 10|Serangan lawan ≥ 10|敵攻 ≥ 10|Атака врага ≥ 10|Attacco nemico ≥ 10
cond10|第 3 回合起|Turn 3 onward|3ターン目から|3턴부터|Dès le tour 3|Ab Zug 3|Desde el turno 3|Do turno 3 em diante|Từ lượt 3|3. turdan itibaren|Mulai giliran 3|第 3 回合起|С 3-го хода|Dal turno 3
cond11|第一回合|First turn|初ターン|첫 턴|Premier tour|Erster Zug|Primer turno|Primeiro turno|Lượt đầu tiên|İlk tur|Giliran pertama|第一回合|Первый ход|Primo turno
cond12|重掷 ≥ 2|Rerolls ≥ 2|振り直し ≥ 2|다시 굴리기 ≥ 2|Relances ≥ 2|Neuwürfe ≥ 2|Tiradas extra ≥ 2|Novas rolagens ≥ 2|Gieo lại ≥ 2|Tekrar atış ≥ 2|Kocok ulang ≥ 2|重擲 ≥ 2|Перебросы ≥ 2|Rilanci ≥ 2
r0|磨刀石|Whetstone|砥石|숫돌|Pierre à aiguiser|Wetzstein|Afilador|Amolador|Đá mài|Bileği taşı|Batu asah|磨刀石|Точило|Cote
r1|铁扣|Buckle|留め具|버클|Boucle|Schnalle|Hebilla|Fivela|Khóa sắt|Demir toka|Gesper besi|鐵釦|Пряжка|Fibbia
r2|蜜瓶|Honey|蜂蜜|꿀병|Miel|Honig|Miel|Mel|Bình mật|Bal şişesi|Botol madu|蜜瓶|Банка мёда|Vasetto di miele
r3|晨钟|Dawn bell|朝の鐘|새벽 종|Cloche|Glocke|Campana|Sino|Chuông bình minh|Şafak çanları|Lonceng pagi|晨鐘|Колокол рассвета|Campana dell'alba
r4|羽毛|Feather|羽根|깃털|Plume|Feder|Pluma|Pena|Lông vũ|Tüy|Bulu|羽毛|Перо|Piuma
r5|彩石|Opal|オパール|오팔|Opale|Opal|Ópalo|Opala|Đá màu|Renkli taş|Batu warna|彩石|Опал|Opale
won|战斗胜利|Battle won|勝利|전투 승리|Victoire|Sieg|Victoria|Vitória|Chiến thắng|Savaş kazanıldı|Pertempuran dimenangi|戰鬥勝利|Битва выиграна|Battaglia vinta
win|远征凯旋|Quest complete|遠征成功|원정 성공|Quête réussie|Ziel erreicht|Misión cumplida|Missão cumprida|Viễn chinh thắng lợi|Sefer kazanıldı|Ekspedisi berhasil|遠征凱旋|Поход завершён победой|Spedizione vinta
loss|旅程结束|Journey’s end|旅の終わり|여정 종료|Fin du voyage|Reiseende|Fin del viaje|Fim da jornada|Cuối hành trình|Yolculuğun sonu|Akhir perjalanan|旅程結束|Конец путешествия|Fine del viaggio
reward|选一枚骰面放入背包|Pick one face to pack|面を1つ選んで入手|가방에 넣을 면 하나 선택|Choisissez une face à emporter|Wähle eine Seite für den Beutel|Elige una cara para la bolsa|Escolha uma face para a bolsa|Chọn một mặt xúc xắc cho vào túi|Çantana bir zar yüzü seç|Pilih satu sisi dadu untuk tas|選一枚骰面放入揹包|Выбери грань кубика для сумки|Scegli una faccia da mettere nel sacchetto
get|选一件遗物，立即生效|Pick a permanent relic|遺物を1つ選ぶ|유물 하나 선택|Choisissez une relique|Wähle ein Relikt|Elige una reliquia|Escolha uma relíquia|Chọn một di vật có hiệu lực ngay|Hemen etkinleşen bir eser seç|Pilih relik yang langsung aktif|選一件遺物，立即生效|Выбери реликвию. Эффект сразу|Scegli una reliquia subito attiva
skip|放弃奖励|Skip|見送る|건너뛰기|Passer|Verzichten|Omitir|Pular|Bỏ qua|Geç|Lewati|放棄獎勵|Пропустить|Salta
forge|换装|Refit|付け替え|교체|Atelier|Umbau|Taller|Oficina|Đổi mặt|Yüz değiştir|Atur dadu|換裝|Замена|Cambia facce
swap|交换|Swap|交換|교환|Échanger|Tauschen|Cambiar|Trocar|Đổi|Değiştir|Tukar|交換|Обмен|Scambia
gear|当前六面|Fitted faces|装備中の6面|장착한 면|Faces équipées|Aktive Seiten|Caras equipadas|Faces equipadas|6 mặt hiện tại|Mevcut 6 yüz|6 sisi aktif|當前六面|Текущие 6 граней|6 facce attuali
bag|背包|Pouch|袋|가방|Sac|Beutel|Bolsa|Bolsa|Túi|Çanta|Tas|揹包|Сумка|Sacchetto
suggest|任选一面与背包交换。三枚骰子同步。|Swap any face with your pouch. All three dice change.|袋の面と自由に交換。3個に同じ面がつく。|가방과 자유롭게 교체하세요. 주사위 셋에 모두 적용돼요.|Échangez avec le sac. Les trois dés changent.|Tausche mit dem Beutel. Alle drei Würfel ändern sich.|Intercambia con la bolsa. Cambian los tres dados.|Troque com a bolsa. Os três dados mudam.|Chọn một mặt để đổi với mặt trong túi. Cả ba xúc xắc đều thay đổi.|Bir yüzü çantandakilerden biriyle değiştir. Üç zar da aynı anda değişir.|Tukar satu sisi dengan sisi di tas. Ketiga dadu berubah bersamaan.|任選一面與揹包交換。三枚骰子同步。|Замени любую грань на грань из сумки. Изменятся все три кубика.|Scambia una faccia con una nel sacchetto. Tutti e tre i dadi cambiano insieme.
routes|选下一站|Next stop|次へ|다음 전투|Prochaine étape|Nächste Etappe|Próxima etapa|Próxima etapa|Chặng tiếp|Sonraki etap|Tahap berikut|選下一站|Следующий этап|Prossima tappa
choose|选择路线|Choose a path|道を選ぶ|경로 선택|Choisir la voie|Weg wählen|Elegir ruta|Escolher rota|Chọn đường|Bir yol seçin|Pilih sebuah jalur|選擇路線|Выберите путь|Scegli un percorso
edit|返回换装|Back to refit|装備に戻る|교체로 돌아가기|Retour à l’atelier|Zurück zum Umbau|Volver al taller|Voltar à oficina|Quay lại đổi mặt|Yüzlere dön|Kembali atur dadu|返回換裝|К замене граней|Torna alle facce
rest|战后|After battle|戦闘後|전투 후|Après combat|Nach dem Kampf|Tras luchar|Após a luta|Sau trận chiến|Savaştan sonra|Setelah pertempuran|戰後|После битвы|Dopo la battaglia
relic|遗物|Relics|遺物|유물|Reliques|Relikte|Reliquias|Relíquias|Di vật|Eser|Relik|遺物|Реликвии|Reliquie
faces|骰面|Faces|面|면|Faces|Seiten|Caras|Faces|Mặt xúc xắc|Zar yüzleri|Sisi dadu|骰面|Грани|Facce
book|图鉴|Codex|図鑑|도감|Codex|Lexikon|Códice|Códice|Sổ tay|Rehber|Panduan|圖鑑|Справочник|Manuale
log|战报|Journal|記録|기록|Journal|Bericht|Diario|Diário|Nhật ký|Günlük|Jurnal|戰報|Журнал|Registro
rules|玩法|Guide|遊び方|도움말|Règles|Regeln|Reglas|Regras|Hướng dẫn|Kılavuz|Panduan|玩法|Правила|Guida
none|暂无|None yet|まだありません|아직 없음|Rien encore|Noch leer|Aún nada|Ainda vazio|Chưa có|Henüz yok|Belum ada|暫無|Пока нет|Nessuno ancora
sound|音效|Sound|効果音|소리|Son|Ton|Sonido|Som|Âm thanh|Ses|Suara|音效|Звук|Audio
nosave|无法保存，本次仅临时游玩|Storage unavailable. Progress is temporary.|保存不可。今回のみ遊べます。|저장 불가. 임시 게임입니다.|Sauvegarde indisponible.|Speichern nicht möglich.|No se puede guardar.|Não é possível salvar.|Không thể lưu. Tiến bộ là tạm thời.|Kayıt yapılamıyor. İlerleme geçicidir.|Tidak dapat menyimpan. Kemajuan adalah sementara.|無法儲存，本次僅臨時遊玩|Не удалось сохранить. Прогресс является временным.|Salvataggio non disponibile. Il progresso è temporaneo.
help1|击败九站敌人。每回合自动掷三枚骰子，点骰保留，再点松开。重掷只换未保留的骰子。出招时三枚全部结算。|Win nine battles. Three dice roll automatically each turn. Tap to hold or release a die. Reroll changes only free dice. Strike uses all three.|全9戦に勝とう。毎ターン3個を自動で振る。タップで固定・解除。固定以外を振り直し、3個で戦う。|아홉 번 승리하세요. 매 턴 자동으로 셋을 굴려요. 눌러서 고정하거나 풀고 나머지만 다시 굴려요. 셋 다 사용해요.|Gagnez neuf combats. Les trois dés roulent à chaque tour. Touchez pour garder ou libérer. Seuls les dés libres sont relancés, tous comptent.|Gewinne neun Kämpfe. Drei Würfel fallen automatisch. Tippe zum Halten und Lösen. Nur freie Würfel rollen erneut. Alle drei zählen.|Gana nueve combates. Cada turno se tiran tres dados. Toca para guardar o soltar y relanza los libres. Cuentan los tres.|Vença nove batalhas. Três dados rolam a cada turno. Toque para guardar ou soltar e role os livres. Os três contam.|Đánh bại chín chặng. Mỗi lượt tự gieo ba viên. Chạm để giữ, chạm lại để bỏ giữ. Chỉ gieo lại viên chưa giữ. Ra đòn dùng cả ba.|Dokuz etabı geç. Her tur üç zar atılır. Tutmak için dokun, bırakmak için tekrar dokun. Yalnız serbest zarlar yeniden atılır. Saldırıda üçü de sayılır.|Kalahkan lawan di sembilan tahap. Tiga dadu dikocok otomatis tiap giliran. Ketuk untuk menahan, ketuk lagi untuk melepas. Hanya dadu bebas dikocok ulang. Ketiganya dipakai saat menyerang.|擊敗九站敵人。每回合自動擲三枚骰子，點骰保留，再點鬆開。重擲只換未保留的骰子。出招時三枚全部結算。|Победи врагов на девяти этапах. Каждый ход выпадают три кубика. Нажми, чтобы оставить, повтори для отмены. Перебрасываются свободные кубики. При атаке учитываются все три.|Supera nove tappe. A ogni turno si lanciano tre dadi. Tocca per tenerne uno e di nuovo per liberarlo. Rilanci solo i dadi liberi. L’attacco usa tutti e tre.
help2|同图标为同类。先攻击、吸血（不超过伤害）和治疗，合计最多回 5 点。再扣敌方反击，盾仅当回合有效。第 5 回合起敌怒每回合加 6，重击等按比例放大。|Match by icon. You hit first. Drain cannot exceed damage. Drain and healing restore up to 5 total. Block lasts one turn. From turn 5, enemy power rises by 6 each turn before move multipliers.|同じ絵で揃える。先に攻撃。吸血はダメージまで、回復と合わせて最大5。盾は毎回消える。5ターン目から敵の基礎攻撃が毎回6上がる。|아이콘으로 조합해요. 먼저 공격하고 흡혈은 피해 이하, 회복과 합쳐 최대 5예요. 방어는 한 턴만 유지돼요. 5턴부터 적 기본 공격이 매 턴 6 올라요.|Associez les symboles. Vous frappez en premier. Drain limité aux dégâts, soins et drain limités à 5 au total. Armure pour un tour. Dès le tour 5, la force de base ennemie gagne 6 par tour.|Gleiche Symbole zählen. Du triffst zuerst. Entzug bis zum Schaden, mit Heilung zusammen höchstens 5. Block gilt einen Zug. Ab Zug 5 steigt die Grundstärke des Gegners pro Zug um 6.|Combina símbolos. Golpeas primero. El drenaje no supera el daño. Con la cura suma hasta 5. El bloqueo dura un turno. Desde el turno 5, el poder base enemigo sube 6 por turno.|Combine símbolos. Você ataca primeiro. O dreno não supera o dano. Com cura, recupera até 5. O bloqueio dura um turno. Do turno 5 em diante, o poder básico inimigo sobe 6 por turno.|Biểu tượng giống nhau cùng loại. Tấn công, hút máu không quá sát thương và chữa trị trước, hồi tối đa 5. Sau đó địch phản công. Khiên chỉ có hiệu lực lượt này. Từ lượt 5, địch tăng 6 sức mạnh mỗi lượt, đòn nặng tăng theo.|Aynı simgeler aynı türdür. Önce saldırı, hasarı aşmayan can emme ve iyileşme uygulanır. En fazla 5 can yenilenir. Sonra rakip karşılık verir. Kalkan yalnız bu tur geçerli. 5. turdan itibaren düşman gücü tur başına 6 artar.|Ikon sama berarti jenis sama. Serangan, serap nyawa hingga batas kerusakan dan penyembuhan berlaku dahulu, pulih maksimal 5. Lalu musuh membalas. Perisai hanya satu giliran. Mulai giliran 5, kekuatan musuh naik 6 tiap giliran.|同圖示為同類。先攻擊、吸血（不超過傷害）和治療，合計最多回 5 點。再扣敵方反擊，盾僅當回合有效。第 5 回合起敵怒每回合加 6，重擊等按比例放大。|Одинаковые значки — один тип. Сначала атака, вампиризм в пределах урона и лечение, всего до 5 здоровья. Затем ответ врага. Щит на один ход. С пятого хода сила врага растёт на 6 за ход и усиливает тяжёлые удары.|Le icone uguali sono dello stesso tipo. Prima attacco, assorbimento fino al danno e cura, recuperando al massimo 5. Poi il contrattacco. Lo scudo dura un turno. Dal quinto turno la forza nemica sale di 6 a turno.
help3|每个遗物在掷出对应图标并满足条件时触发，每回合至多一次，持续本局。精英与首领额外掉落遗物。每日按 UTC 日期固定种子，无尽直到倒下。|Each relic lasts this run and triggers once per turn with its icon and condition. Elites and bosses grant relics. Daily seeds use UTC. Endless ends on defeat.|遺物は旅の間有効。同じ絵と条件が揃うと毎ターン1回発動。強敵とボスから入手。日替わりはUTC基準。無限は敗北まで。|유물은 이번 여정 동안 아이콘과 조건이 맞으면 턴당 한 번 발동해요. 정예와 보스가 줘요. 일일 시드는 UTC 기준, 무한은 패배까지예요.|Les reliques des élites et boss durent une partie. Activez chacune une fois par tour avec son symbole et sa condition. Défi quotidien en UTC. Infini jusqu’à la défaite.|Relikte von Eliten und Bossen gelten für diese Reise. Mit Symbol und Bedingung lösen sie einmal je Zug aus. Tagesreise nach UTC. Endlos bis zur Niederlage.|Las reliquias de élites y jefes duran una partida. Se activan una vez por turno con su símbolo y condición. Semilla diaria según UTC. Sin fin hasta perder.|Relíquias de elites e chefes duram uma partida. Cada uma ativa uma vez por turno com símbolo e condição. Semente diária em UTC. Modo infinito até perder.|Mỗi di vật chỉ có hiệu lực trong ván này. Khi gieo ra biểu tượng tương ứng và đủ điều kiện, di vật kích hoạt tối đa một lần mỗi lượt. Quái tinh anh và trùm cho thêm di vật. Ván ngày dùng mã theo ngày UTC. Chơi vô tận đến khi thua.|Eserler bu oyun boyunca sürer. İlgili simge gelir ve koşul sağlanırsa tur başına en çok bir kez etkinleşir. Elitler ve patronlar ek eser verir. Günlük kod UTC tarihine göre sabitlenir. Sonsuz mod yenilince biter.|Relik berlaku selama permainan ini. Jika ikon yang cocok muncul dan syarat terpenuhi, tiap relik aktif maksimal sekali per giliran. Elite dan bos memberi relik tambahan. Kode harian mengikuti tanggal UTC. Mode tanpa akhir berhenti saat kalah.|每個遺物在擲出對應圖示並滿足條件時觸發，每回合至多一次，持續本局。精英與首領額外掉落遺物。每日按 UTC 日期固定種子，無盡直到倒下。|Реликвии действуют до конца похода. При нужном значке и выполненном условии каждая срабатывает не чаще раза за ход. Элитные враги и боссы дают ещё и реликвии. Код дня зависит от даты UTC. Бесконечный режим идёт до поражения.|Le reliquie durano per la partita. Se esce l’icona giusta e la condizione è rispettata, ciascuna si attiva al massimo una volta per turno. Nemici élite e boss danno reliquie extra. Il codice giornaliero segue la data UTC. La modalità infinita termina alla sconfitta.
lossTip|查看最后一回合，换种保留方式再试。|Check your last turn and try holding different dice.|最後のターンを見て違う目を残そう。|마지막 턴을 보고 다르게 고정해 보세요.|Revoyez le dernier tour et gardez d’autres dés.|Prüfe den letzten Zug und halte andere Würfel.|Revisa tu último turno y guarda otros dados.|Confira o último turno e guarde outros dados.|Xem lại lượt cuối và thử giữ các viên xúc xắc khác.|Son turunuzu kontrol edin ve farklı zarlar tutmaya çalışın.|Periksa putaran terakhirmu dan coba pegang dadu yang berbeda.|檢視最後一回合，換種保留方式再試。|Проверьте свой последний ход и попробуйте держать различные кости.|Controlla il tuo ultimo turno e prova a tenere dadi diversi.
loadout|装备|Kit|装備|장비|Équipement|Ausrüstung|Equipo|Equipamento|Trang bị|Eşya|Perlengkapan|裝備|Комплект|Attrezzatura
`;
  for(const row of (rows+more).trim().split(/\r?\n/).filter(Boolean)){
    const [key,...texts]=row.split('|');
    if(texts.length!==14||texts.some(v=>!v))throw Error(key);
    langs.forEach((lang,i)=>messages[lang][key]=texts[i]);
  }
  BooplandI18n.register('six-face-hero',messages);
})();
