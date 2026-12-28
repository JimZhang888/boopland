(()=>{
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const messages=Object.fromEntries(langs.map(lang=>[lang,{}]));
  const rows=`
title|六面勇者|Six-Faced Hero|六面の勇者|여섯 면의 용사|Héros à six faces|Würfelheld|Héroe de seis caras|Herói de seis faces|Dũng sĩ sáu mặt|Altı yüzlü kahraman|Pahlawan Enam Sisi|六面勇者|Герой с шестью гранями|Eroe a sei facce
mode0|远征|Quest|遠征|원정|Quête|Reise|Aventura|Jornada|Tìm kiếm|Keşif|Ekspedisi|遠征|Квест|Spedizione
mode1|每日|Daily|今日の旅|일일|Défi du jour|Tagesreise|Diaria|Diária|Hằng ngày|Günlük|Harian|每日|На сегодня|Giornaliera
mode2|无尽|Endless|無限|무한|Infini|Endlos|Sin fin|Infinita|Vô tận|Sonsuz|Tanpa batas|無盡|Без конца|Infinito
modes|换模式|Modes|モード|모드|Modes|Modi|Modos|Modos|Chế độ|Modlar|Mode|換模式|Режимы|Modalità
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|關閉|Закрыть|Chiudi
new|新旅程|New run|新たな旅|새 여정|Nouveau départ|Neue Reise|Nuevo viaje|Nova jornada|Chạy mới|Yeni yürütme|Jalankan Baru|新旅程|Новый пробег|Nuova corsa
warn|将替换本局进度。|Replaces this run.|今の旅を上書きします。|현재 여정을 덮어씁니다.|Remplace la partie en cours.|Ersetzt die aktuelle Reise.|Reemplaza la partida actual.|Substitui a partida atual.|Thay thế cho đường chạy này.|Bu koşu yerine geçer.|Menggantikan jalan ini.|將替換本局進度。|Заменяет этот запуск.|Sostituisce questa esecuzione.
seed|种子|Seed|シード|시드|Graine|Startwert|Semilla|Semente|Hạt giống|Tohum|Benih|種子|Семена|Semi
best|最高|Best|最高|최고|Record|Rekord|Récord|Recorde|Kỷ lục|Rekor|Terbaik|最高|Рекорд|Record
again|同种重试|Retry seed|同じ旅に再挑戦|같은 시드로 재도전|Même graine|Erneut spielen|Misma semilla|Mesma semente|Thử lại|Yeniden Dene|Coba lagi seed|同種重試|Повторная попытка|Riprovare il seme
start|出发|Start|出発|출발|Partir|Los|Empezar|Começar|Bắt đầu|Başla|Mulai|出發|Начать|Inizia
turn|第 {n} 回合|Turn {n}|{n}ターン目|{n}턴|Tour {n}|Zug {n}|Turno {n}|Turno {n}|Đổi {n}|{n}. tur|Langkah {n}|第 {n} 回合|Поворот {n}|Turno {n}
step|第 {n} 站|Stop {n}|第{n}戦|{n}번째 전투|Étape {n}|Etappe {n}|Etapa {n}|Etapa {n}|Dừng lại {n}|Dur {n}|Berhenti {n}|第 {n} 站|Стоп {n}|Fermata {n}
hero|栗耳|Hazel|ヘーゼル|헤이즐|Noisette|Hasel|Avellana|Avelã|Được rồi, được rồi|Kestane|Chestnut|慄耳|Хейзел|Orecchie di castagno
foe0|圆帽菇|Button cap|マルタケ|단추버섯|Agaric|Knopfpilz|Seta botón|Cogumelo|Nút|Düğme kapağı|Tombol|圓帽菇|Кнопочный колпачок|Tappo del bottone
foe1|卷角羊|Cloud ram|雲ヒツジ|구름양|Bélier|Wolkenbock|Carnero|Carneiro|Mây|Bulut ram|Domba bertanduk|卷角羊|Облачный барс|Nuvola ram
foe2|梅子蝠|Plum bat|スモモコウモリ|자두박쥐|Roussette|Pflaumenflug|Murciélago|Morcego|Một trái nho|Bir meyva|Plum|梅子蝠|Летучая мышь|Una prugna
foe3|刺栗|Burr|イガグリ|가시밤|Boguin|Stachel|Erizo|Ouriço|Bỏ qua|Çok sinir bozucu|Menggigil|刺慄|Бурр|Burr
foe4|露灵|Dew wisp|しずく霊|이슬 요정|Esprit d’eau|Taufeen|Espíritu|Espírito|Sương mù|Dumanlı bulut|Loring|露靈|Роса|Rugiada
foe5|灯蛾|Lantern moth|灯りガ|등불나방|Phalène|Lichtfalter|Polilla|Mariposa|Bướm đèn|Fener kelebeği|Lalat Lantern|燈蛾|Лампадная моль|Lanterna di farfalla
foe6|伞菇王|King cap|キノコ王|버섯왕|Roi bolet|Pilzkönig|Rey seta|Rei fungo|Vua nấm|Kral şapkası|Raja Jamur|傘菇王|Королевская шапка|Cappello del re
foe7|夜翼侯|Nightwing|夜の侯爵|밤의 날개|Aile de nuit|Nachtflügel|Ala nocturna|Asa da noite|Ngài Hoàng đế|Gece Kuşu|Nightwing|夜翼侯|Ночной крейсер|Il signore della notte
foe8|霜之主|Frost lord|霜の主|서리 군주|Seigneur du gel|Frostfürst|Rey de hielo|Rei do gelo|Chúa Sương|Dondurma Lordu|Frost|霜之主|Морозов|Signore del gelo
intent0|挥击|Strike|一撃|일격|Frappe|Schlag|Golpe|Golpe|Tấn công|Grev|Lemparkan|揮擊|Забастовка|Sciopero
intent1|架盾|Guard|盾|방어|Garde|Deckung|Guardia|Defesa|Cảnh sát|Muhafız|Iron Armor|架盾|Гарда|Guardia
intent2|重击|Smash|強打|강타|Fracas|Hieb|Aplastar|Esmagar|Đánh nát|Tekrar vurun|Tembak keras|重擊|Смешивание|Colpo forte
intent3|穿盾|Pierce|盾無効|관통|Perce|Durchstoß|Perfora|Perfura|Đánh xuyên qua khiên|Kalkan|Penembusan perisai|穿盾|Пирс|Attraverso lo scudo
intent4|反伤 4|Thorns 4|反撃 4|반사 4|Épines 4|Dornen 4|Espinas 4|Espinhos 4|Đánh trả 4|Dikenler 4|Kembali ke 4|反傷 4|Шляпы 4|Spine 4
intent5|禁疗|No heal|回復不可|회복 불가|Sans soin|Heilsperre|Sin cura|Sem cura|Không chữa lành|İyileşme yok|Tidak sembuh|禁療|Нет исцеления|Nessuna cura
intent6|少掷 1|−1 reroll|振り直し −1|다시 굴리기 −1|−1 relance|−1 Wurf|−1 tirada|−1 rolagem|1 lặp lại|-1 tekrarla|-1 reroll|少擲 1|-1 пересчет|−1 riavvolgimento
now|敌意|Foe|敵の手|적 행동|Ennemi|Gegner|Rival|Inimigo|Kẻ thù|Düşman|Musuh|敵意|Фой|Nemico
then|下回|Next|次|다음|Puis|Dann|Luego|Depois|Tiếp|İleri|Lanjut|下回|Далее|Avanti
elite|精英|Elite|強敵|정예|Élite|Elite|Élite|Elite|Elite|Elit|Elite|精英|Элитный|L'élite
boss|首领|Boss|ボス|보스|Boss|Boss|Jefe|Chefe|Sếp|Patron|Bos|首領|Босс|Capo
easy|小径|Trail|小道|오솔길|Sentier|Pfad|Senda|Trilha|Đường đi|İz|Jejak|小徑|Трейл|Sentiero
attack|攻击|Hit|攻撃|공격|Attaque|Angriff|Ataque|Ataque|Đánh|Vur|Serang|攻擊|Хит|Colpo
block|护盾|Block|防御|방어|Armure|Block|Bloqueo|Bloqueio|Khóa|Blok|Blok|護盾|Блок|Blocco
heal|治疗|Heal|回復|회복|Soin|Heilung|Cura|Cura|Hồi phục|İyileştir|Sembuh|治療|Исцеление|Cura
damage|伤害|Damage|ダメージ|피해|Dégâts|Schaden|Daño|Dano|Thất bại|Hasar|Kerusakan|傷害|Ущерб|Danni
taken|受伤|Loss|被害|받는 피해|Perte|Verlust|Pérdida|Perda|Hơi mất mát|Kaybetti|Kehilangan|受傷|Потеря|Perdita
hp|生命|HP|体力|체력|PV|LP|PV|PV|HP|HP|HP|生命|HP|HP
peak|最高伤害|Top hit|最大ダメージ|최대 피해|Meilleur coup|Bester Treffer|Golpe máximo|Maior golpe|Đánh trúng nhất|En iyi vuruş|Kerusakan maksimum|最高傷害|Топ-хит|Danno massimo
total|胜场|Wins|勝利|승리|Victoires|Siege|Victorias|Vitórias|Chiến thắng|Kazandı|Menang|勝場|Победы|Vince
rounds|回合|Turns|ターン|턴|Tours|Züge|Turnos|Turnos|Đổi|Dönüşümler|Putaran|回合|Повороты|Turni
combo1|三同|Trio|同じ3個|셋 일치|Brelan|Drilling|Trío|Trinca|Ba|Üçlü|Tiga Jembatan|三同|Трио|Trio
combo2|一对|Pair|ペア|한 쌍|Paire|Paar|Par|Par|Cặp|Çift|Sama saja|一對|Пары|Coppia
combo3|三异|Mix|別々|모두 다름|Varié|Mix|Mezcla|Misto|Trộn|Karıştır|Tinta|三異|Смешанные|Miscela
roll|重掷|Reroll|振り直す|다시 굴리기|Relancer|Neu würfeln|Relanzar|Rolar|Đánh dấu|Yeniden|Ulangi|重擲|Пересчёт|Rielenco
play|出招|Strike|戦う|공격|Frapper|Angreifen|Atacar|Atacar|Tấn công|Grev|Lemparkan|出招|Забастовка|Sciopero
kill|终结|Finish|とどめ|마무리|Achever|Besiegen|Rematar|Finalizar|Hoàn tất|Bitir|Selesai|終結|Завершить|Fine
danger|致命|Lethal|危険|치명타|Fatal|Tödlich|Letal|Letal|Đáng chết|Ölümcül|Mematikan|致命|Летал|Letale
hold|保留|Hold|キープ|고정|Garder|Halten|Guardar|Guardar|Giữ|Tut|Tahan|保留|Держи|Tieni
held|已留|Held|固定|고정됨|Gardé|Fixiert|Fijo|Fixo|Chờ|Durdur|Ditahan|已留|Задержан|In attesa
hint|点骰保留，重掷其余。出招会用上三枚。|Tap to hold, reroll the rest. Strike with all three.|タップで固定し、残りを振り直す。3個で攻撃。|눌러서 고정하고 나머지를 굴려요. 셋 다 사용해요.|Gardez d’un geste, relancez le reste. Les trois comptent.|Antippen hält Würfel. Der Rest wird neu gewürfelt. Alle zählen.|Toca para guardar y relanza el resto. Cuentan los tres.|Toque para guardar e role os demais. Os três contam.|Nhấn để giữ, cuộn lại phần còn lại. Đánh với cả ba.|Tutunmak için dokun, gerisini tekrar döndür. Üçünü de vur.|Tekan untuk menahan, putar kembali sisanya. Serang dengan ketiganya.|點骰保留，重擲其餘。出招會用上三枚。|Нажмите, чтобы удержать, перевернуть остальное. Удар всеми тремя.|Toccare per tenere premuto, riavvolgere il resto. Colpisci con tutti e tre.
locked|再点一枚解除保留，或直接出招。|Tap again to release or strike now.|再度タップで解除、または攻撃。|다시 눌러 해제하거나 공격하세요.|Retouchez pour libérer ou frappez.|Zum Lösen erneut tippen oder angreifen.|Toca para soltar o ataca ya.|Toque para soltar ou ataque já.|Nhấn lại để thả hay tấn công ngay.|Şimdi bırakmak veya vurmak için tekrar dokun.|Tekan lagi untuk melepaskan atau menyerang sekarang.|再點一枚解除保留，或直接出招。|Нажмите еще раз, чтобы освободить или ударить сейчас.|Toccare di nuovo per rilasciare o colpire ora.
empty|重掷用完，三骰一起出招。|Out of rerolls. Strike with all three.|振り直し終了。3個で攻撃。|더 굴릴 수 없어요. 공격하세요.|Plus de relance. Frappez avec les trois dés.|Keine Würfe mehr. Jetzt angreifen.|Sin tiradas. Ataca con los tres.|Sem rolagens. Ataque com os três.|Không còn rút nữa. Đánh với cả ba.|Geri dönmemiz gerekiyor. Üçünü de vur.|Kehabisan reroll. Serang dengan ketiganya.|重擲用完，三骰一起出招。|Нет перезарядки. Удар всеми тремя.|Senza rilanci. Colpisci con tutti e tre.
safe|先手击败，免受反击|Finish first to avoid the counter|先に倒すと反撃なし|먼저 처치하면 피해 없음|Victoire sans riposte|Sieg ohne Gegenschlag|Victoria sin réplica|Vitória sem revide|Kết thúc trước để tránh máy tính|Hesaplayıcıyı geçmek için önce bitirin|Selesai dulu untuk menghindari counter|先手擊敗，免受反擊|Закончить первым, чтобы избежать счетчика|Finire prima per evitare il contatore
face0|剑|Sword|剣|검|Épée|Klinge|Espada|Espada|Kiếm|Kılıç|Pedang|劍|Меч|Spada
face1|盾|Shield|盾|방패|Écu|Schild|Escudo|Escudo|Khiên|Kalkan|Perisai|盾|Щит|Scudo
face2|汲血|Drain|吸血|흡혈|Drain|Entzug|Drenaje|Dreno|Đổ nước|Dışarı|Ambil|汲血|Дренаж|Scarico
face3|连刃|Flurry|連刃|연격|Rafale|Wirbel|Ráfaga|Rajada|Sóng|Fırtına|Blade|連刃|Флурри|Lame
face4|草药|Herb|薬草|약초|Herbe|Kraut|Hierba|Erva|Hình ảnh|Harf|Lambang|草藥|Герб|Erbe
face5|风|Gust|風|바람|Vent|Wind|Viento|Vento|Tính chất|Tadı|Rasa|風|Густ|Gusto
drain|吸取|Drain|吸収|흡수|Vol de vie|Raub|Robar|Drenar|Đổ nước|Dışarı|Ambil|吸取|Дренаж|Scarico
extra3|每个剑、汲血、连刃另加 2 攻，含自身。|+2 per sword, drain or flurry, including this die.|剣・吸血・連刃1個につき攻撃+2。自身も含む。|검, 흡혈, 연격마다 공격 +2. 자신 포함.|+2 par épée, drain ou rafale, ce dé inclus.|+2 je Klinge, Entzug oder Wirbel, auch für sich.|+2 por espada, drenaje o ráfaga, incluida esta.|+2 por espada, dreno ou rajada, incluindo esta.|+2 cho mỗi thanh kiếm, drain hay flurry, bao gồm cả cái này.|Bu oyun da dahil olmak üzere kılıç, drenaj veya fırtına için +2.|+2 per pedang, drain atau flurry, termasuk adonan ini.|每個劍、汲血、連刃另加 2 攻，含自身。|+2 за меч, дренаж или взрыв, включая эту кость.|+2 per spada, drenaggio o raffica, incluso questo dado.
extra5|每次重掷加 2 攻，最多 4。下回多掷一次，不叠加。|+2 per reroll (max +4). One extra reroll next turn, once.|振り直しごとに攻撃+2（最大4）。次の振り直し+1、重複なし。|다시 굴릴 때마다 공격 +2 (최대 4). 다음 턴 굴림 +1, 중복 불가.|+2 par relance (max. 4). Une relance de plus au tour suivant, non cumulable.|+2 je Neuwurf (max. 4). Nächste Runde +1 Wurf, einmalig.|+2 por tirada extra (máx. 4). Una tirada más el próximo turno, sin acumular.|+2 por nova rolagem (máx. 4). Uma rolagem extra no próximo turno, sem acumular.|+2 mỗi lần quay lại (max +4). Một lần nữa, một lần nữa.|+2 her tekrarlamada (maks +4). Bir tur sonra bir ekstra tekrar at.|+2 per reroll (maksimal +4). Satu reroll tambahan putaran berikutnya, sekali.|每次重擲加 2 攻，最多 4。下回多擲一次，不疊加。|+2 за перекатку (макс. +4). Один дополнительный перекат в следующем туре, один раз.|+2 per rilancio (max +4). Un rilancio extra nel prossimo turno, una volta.
`;
const more=`
cond4|未重掷|No reroll|振り直しなし|첫 굴림|Sans relance|Ohne Neuwurf|Sin relanzar|Sem rerrolar|Không đẩy lại|Yeniden oynatma yok|Tidak ada reroll|未重擲|Нет пересчета|Nessun riavvolgimento
cond5|每次重掷|Per reroll|振り直すたび|다시 굴릴 때마다|Par relance|Je Neuwurf|Por tirada extra|Por nova rolagem|Từ|Reroll başına|Per roll|每次重擲|За пересчет|Per ogni lancio
cond6|一对或三同|Pair or trio|ペアか同じ3個|둘 이상 일치|Paire ou brelan|Paar oder Drilling|Par o trío|Par ou trinca|Cặp hoặc ba|İkili veya üçlü|Pasangan atau trio|一對或三同|Пара или трио|Coppia o trio
cond7|三异|All different|全て別|모두 다름|Tous différents|Alle verschieden|Todos distintos|Todos diferentes|Tất cả đều khác nhau|Hepsi farklı|Semua berbeda|三異|Все разные|Tutti diversi
cond8|生命 ≤ 20|HP ≤ 20|体力 ≤ 20|체력 ≤ 20|PV ≤ 20|LP ≤ 20|PV ≤ 20|PV ≤ 20|Tuổi thọ ≤ 20|Yaşam ≤ 20|Life ≤ 20|生命 ≤ 20|НС ≤ 20|Vita ≤ 20
cond9|敌攻 ≥ 10|Foe hit ≥ 10|敵の攻撃 ≥ 10|적 공격 ≥ 10|Attaque adverse ≥ 10|Feindangriff ≥ 10|Ataque rival ≥ 10|Ataque inimigo ≥ 10|Kẻ thù bị bắn ≥ 10|Düşman vurdu ≥ 10|Musuh tertembak ≥ 10|敵攻 ≥ 10|Поражение противника ≥ 10|Colpo nemico ≥ 10
cond10|第 3 回合起|Turn 3 onward|3ターン目から|3턴부터|Dès le tour 3|Ab Zug 3|Desde el turno 3|Do turno 3 em diante|Quay 3 vòng về phía trước|3. dönüşte ileri|Belok 3 ke depan|第 3 回合起|Поворот 3 вперед|Girare 3 in avanti
cond11|第一回合|First turn|初ターン|첫 턴|Premier tour|Erster Zug|Primer turno|Primeiro turno|Lượt đầu tiên|İlk tur|Turn pertama|第一回合|Первый поворот|Primo turno
cond12|重掷 ≥ 2|Rerolls ≥ 2|振り直し ≥ 2|다시 굴리기 ≥ 2|Relances ≥ 2|Neuwürfe ≥ 2|Tiradas extra ≥ 2|Novas rolagens ≥ 2|Lấy lại ≥ 2|Yeniden Yükleme ≥ 2|Lempar ≥ 2|重擲 ≥ 2|Перепроверки ≥ 2|Riavvolgimenti ≥ 2
r0|磨刀石|Whetstone|砥石|숫돌|Pierre à aiguiser|Wetzstein|Afilador|Amolador|Đá mài|Aşındırma taşları|Batu giling|磨刀石|Уитстон|Pietra di macinazione
r1|铁扣|Buckle|留め具|버클|Boucle|Schnalle|Hebilla|Fivela|Đóng|Kapat|Kancing|鐵釦|Пряжка|Fibbia
r2|蜜瓶|Honey|蜂蜜|꿀병|Miel|Honig|Miel|Mel|Cưng ơi|Tatlım|Sayang|蜜瓶|Мед|Miele
r3|晨钟|Dawn bell|朝の鐘|새벽 종|Cloche|Glocke|Campana|Sino|Chuông bình minh|Şafak çanları|Lonceng pagi|晨鐘|Колокол рассвета|Campana dell'alba
r4|羽毛|Feather|羽根|깃털|Plume|Feder|Pluma|Pena|Bọ lông|Tüy|Bulu|羽毛|Перо|Piuma
r5|彩石|Opal|オパール|오팔|Opale|Opal|Ópalo|Opala|Đá màu|Taş|Batu|彩石|Опал|Opale
won|战斗胜利|Battle won|勝利|전투 승리|Victoire|Sieg|Victoria|Vitória|Chiến thắng|Savaş kazanıldı|Pertempuran menang|戰鬥勝利|Битва выиграна|Battaglia vinta
win|远征凯旋|Quest complete|遠征成功|원정 성공|Quête réussie|Ziel erreicht|Misión cumplida|Missão cumprida|Cuộc thử thách hoàn thành|Görev tamamlandı|Pencarian selesai|遠征凱旋|Квест завершен|Quest completata
loss|旅程结束|Journey’s end|旅の終わり|여정 종료|Fin du voyage|Reiseende|Fin del viaje|Fim da jornada|Cuối hành trình|Yolculuğun sonu|Akhir perjalanan|旅程結束|Конец путешествия|Fine del viaggio
reward|选一枚骰面放入背包|Pick one face to pack|面を1つ選んで入手|가방에 넣을 면 하나 선택|Choisissez une face à emporter|Wähle eine Seite für den Beutel|Elige una cara para la bolsa|Escolha uma face para a bolsa|Chọn một mặt để đóng gói|Paketlemek için bir yüz seç|Pilih satu wajah untuk dimasukkan|選一枚骰面放入揹包|Выберите одно лицо для упаковки|Scegli un volto da mettere in valigia
get|选一件遗物，立即生效|Pick a permanent relic|遺物を1つ選ぶ|유물 하나 선택|Choisissez une relique|Wähle ein Relikt|Elige una reliquia|Escolha uma relíquia|Chọn một di vật vĩnh cửu|Kalıcı bir eser seç|Pilih relik permanen|選一件遺物，立即生效|Выберите постоянную реликвию|Scegli una reliquia permanente
skip|放弃奖励|Skip|見送る|건너뛰기|Passer|Verzichten|Omitir|Pular|Bỏ qua|Geç|Lewati|放棄獎勵|Пропустить|Salta
forge|换装|Refit|付け替え|교체|Atelier|Umbau|Taller|Oficina|Độ ổn định|Değiş|Ganti pakaian|換裝|Рефит|Riparazione
swap|交换|Swap|交換|교환|Échanger|Tauschen|Cambiar|Trocar|Đổi|Değiştir|Tukar|交換|Обмен|Scambia
gear|当前六面|Fitted faces|装備中の6面|장착한 면|Faces équipées|Aktive Seiten|Caras equipadas|Faces equipadas|Mặt được trang bị|Yüzleri dümdüz|Muka yang cocok|當前六面|Надетая лица|Facce montate
bag|背包|Pouch|袋|가방|Sac|Beutel|Bolsa|Bolsa|Túi|Çanta|Tas|揹包|Сумка|Sacchetto
suggest|任选一面与背包交换。三枚骰子同步。|Swap any face with your pouch. All three dice change.|袋の面と自由に交換。3個に同じ面がつく。|가방과 자유롭게 교체하세요. 주사위 셋에 모두 적용돼요.|Échangez avec le sac. Les trois dés changent.|Tausche mit dem Beutel. Alle drei Würfel ändern sich.|Intercambia con la bolsa. Cambian los tres dados.|Troque com a bolsa. Os três dados mudam.|Đổi mặt với túi của anh. Cả ba cái xếp đổi.|Çantanı her yüze çevirebilirsin. Üç zarın hepsi değişir.|Tukar wajah apapun dengan tasmu. Semua tiga dadu berubah.|任選一面與揹包交換。三枚骰子同步。|Обменять любое лицо с вашего мешка. Все три кости меняются.|Scambia qualsiasi faccia con il tuo sacchetto. Tutti e tre i dadi cambiano.
routes|选下一站|Next stop|次へ|다음 전투|Prochaine étape|Nächste Etappe|Próxima etapa|Próxima etapa|Điểm dừng tiếp theo|Bir sonraki durakta|Berhenti berikutnya|選下一站|Следующая остановка|La prossima fermata
choose|选择路线|Choose a path|道を選ぶ|경로 선택|Choisir la voie|Weg wählen|Elegir ruta|Escolher rota|Chọn đường dẫn|Bir yol seçin|Pilih sebuah jalur|選擇路線|Выберите путь|Scegli un percorso
edit|返回换装|Back to refit|装備に戻る|교체로 돌아가기|Retour à l’atelier|Zurück zum Umbau|Volver al taller|Voltar à oficina|Quay lại chỗ cũ|Geri dönüp takın|Kembali ke refit|返回換裝|Вернуться к рефит|Torna a refit
rest|战后|After battle|戦闘後|전투 후|Après combat|Nach dem Kampf|Tras luchar|Após a luta|Sau trận chiến|Savaştan sonra|Setelah pertempuran|戰後|После битвы|Dopo la battaglia
relic|遗物|Relics|遺物|유물|Reliques|Relikte|Reliquias|Relíquias|Đồ cổ|Relikviye|Relik|遺物|Реликвии|Reliquie
faces|骰面|Faces|面|면|Faces|Seiten|Caras|Faces|Mặt|Yüzler|Wajah|骰面|Лица|Facce
book|图鉴|Codex|図鑑|도감|Codex|Lexikon|Códice|Códice|Bản ghi|Kodeks|Grafik|圖鑑|Кодекс|Codice
log|战报|Journal|記録|기록|Journal|Bericht|Diario|Diário|Nhật ký|Günlük|Jurnal|戰報|Журнал|Giornale
rules|玩法|Guide|遊び方|도움말|Règles|Regeln|Reglas|Regras|Hướng dẫn|Kılavuz|Panduan|玩法|Правила|Guida
none|暂无|None yet|まだありません|아직 없음|Rien encore|Noch leer|Aún nada|Ainda vazio|Chưa có|Henüz yok|Belum ada|暫無|Пока нет|Nessuno ancora
sound|音效|Sound|効果音|소리|Son|Ton|Sonido|Som|Âm thanh|Ses|Suara|音效|Звук|Audio
nosave|无法保存，本次仅临时游玩|Storage unavailable. Progress is temporary.|保存不可。今回のみ遊べます。|저장 불가. 임시 게임입니다.|Sauvegarde indisponible.|Speichern nicht möglich.|No se puede guardar.|Não é possível salvar.|Không thể lưu. Tiến bộ là tạm thời.|Kayıt yapılamıyor. İlerleme geçicidir.|Tidak dapat menyimpan. Kemajuan adalah sementara.|無法儲存，本次僅臨時遊玩|Не удалось сохранить. Прогресс является временным.|Salvataggio non disponibile. Il progresso è temporaneo.
help1|击败九站敌人。每回合自动掷三枚骰子，点骰保留，再点松开。重掷只换未保留的骰子。出招时三枚全部结算。|Win nine battles. Three dice roll automatically each turn. Tap to hold or release a die. Reroll changes only free dice. Strike uses all three.|全9戦に勝とう。毎ターン3個を自動で振る。タップで固定・解除。固定以外を振り直し、3個で戦う。|아홉 번 승리하세요. 매 턴 자동으로 셋을 굴려요. 눌러서 고정하거나 풀고 나머지만 다시 굴려요. 셋 다 사용해요.|Gagnez neuf combats. Les trois dés roulent à chaque tour. Touchez pour garder ou libérer. Seuls les dés libres sont relancés, tous comptent.|Gewinne neun Kämpfe. Drei Würfel fallen automatisch. Tippe zum Halten und Lösen. Nur freie Würfel rollen erneut. Alle drei zählen.|Gana nueve combates. Cada turno se tiran tres dados. Toca para guardar o soltar y relanza los libres. Cuentan los tres.|Vença nove batalhas. Três dados rolam a cada turno. Toque para guardar ou soltar e role os livres. Os três contam.|Chiến thắng chín trận. Ba con xếp tự động lăn mỗi lượt. Nhấn để giữ hoặc thả một miếng đĩa. Reroll chỉ thay đổi các con xếp tự do. Strike dùng cả ba.|Dokuz savaş kazan. Her turda otomatik olarak üç zarlar atılmaktadır. Zarı tutmak veya bırakmak için dokun. Yeniden atma sadece ücretsiz zarı değiştirir. Strike üçü de kullanıyor.|Menang sembilan pertempuran. Tiga dadu diputar secara otomatis setiap putaran. Tekan untuk menahan atau melepaskan dadu. Reroll hanya mengubah dadu gratis. Strike menggunakan ketiganya.|擊敗九站敵人。每回合自動擲三枚骰子，點骰保留，再點鬆開。重擲只換未保留的骰子。出招時三枚全部結算。|Выиграйте девять сражений. Три кости автоматически бросаются каждый ход. Нажмите, чтобы удержать или отпустить кость. Переброска изменяет только бесплатные кости. Страйк использует все три.|Vinci nove battaglie. Tre dadi rotolano automaticamente ogni turno. Toccare per tenere o rilasciare un dado. Reroll cambia solo dadi gratuiti. Strike usa tutti e tre.
help2|同图标为同类。先攻击、吸血（不超过伤害）和治疗，合计最多回 5 点。再扣敌方反击，盾仅当回合有效。第 5 回合起敌怒每回合加 6，重击等按比例放大。|Match by icon. You hit first. Drain cannot exceed damage. Drain and healing restore up to 5 total. Block lasts one turn. From turn 5, enemy power rises by 6 each turn before move multipliers.|同じ絵で揃える。先に攻撃。吸血はダメージまで、回復と合わせて最大5。盾は毎回消える。5ターン目から敵の基礎攻撃が毎回6上がる。|아이콘으로 조합해요. 먼저 공격하고 흡혈은 피해 이하, 회복과 합쳐 최대 5예요. 방어는 한 턴만 유지돼요. 5턴부터 적 기본 공격이 매 턴 6 올라요.|Associez les symboles. Vous frappez en premier. Drain limité aux dégâts, soins et drain limités à 5 au total. Armure pour un tour. Dès le tour 5, la force de base ennemie gagne 6 par tour.|Gleiche Symbole zählen. Du triffst zuerst. Entzug bis zum Schaden, mit Heilung zusammen höchstens 5. Block gilt einen Zug. Ab Zug 5 steigt die Grundstärke des Gegners pro Zug um 6.|Combina símbolos. Golpeas primero. El drenaje no supera el daño. Con la cura suma hasta 5. El bloqueo dura un turno. Desde el turno 5, el poder base enemigo sube 6 por turno.|Combine símbolos. Você ataca primeiro. O dreno não supera o dano. Com cura, recupera até 5. O bloqueio dura um turno. Do turno 5 em diante, o poder básico inimigo sobe 6 por turno.|Trùng với biểu tượng. Anh đánh trước đi. Đường ống không thể vượt quá hư hại. Đổ nước và chữa lành phục hồi đến 5. Block kéo dài 1 lượt. Từ vòng 5, sức mạnh của kẻ thù tăng 6 mỗi vòng trước khi tăng thêm số lượng di chuyển.|İkon ile eşle. Önce sen vur. Drain zararı aşmaz. Drain ve iyileştirme toplam 5'e kadar geri döndürür. Blok bir tur sürer. 5. turdan itibaren, düşman gücü hareket çarpıcılarından önce her turda 6'ya yükselir.|Sesuai dengan ikon. Kau yang pertama. Drain tidak bisa melebihi kerusakan. Drain dan penyembuhan memulihkan hingga 5 total. Blok berlangsung satu putaran. Dari putaran 5, kekuatan musuh meningkat 6 setiap putaran sebelum multiplier bergerak.|同圖示為同類。先攻擊、吸血（不超過傷害）和治療，合計最多回 5 點。再扣敵方反擊，盾僅當回合有效。第 5 回合起敵怒每回合加 6，重擊等按比例放大。|Соответствие по значку. Ты ударил первым. Дренаж не может превышать повреждения. Дренаж и исцеление восстанавливают до 5 единиц здоровья. Блок длится один ход. Начиная с 5 хода, сила противника увеличивается на 6 в каждый ход до умножения на перемещение.|Corrispondenza per icona. Colpisci per primo. Il drenaggio non può superare il danno. Drenaggio e guarigione ripristinano fino a 5 in totale. Il blocco dura un turno. Dal turno 5, la potenza nemica aumenta di 6 a turno prima dei moltiplicatori di mossa.
help3|每个遗物在掷出对应图标并满足条件时触发，每回合至多一次，持续本局。精英与首领额外掉落遗物。每日按 UTC 日期固定种子，无尽直到倒下。|Each relic lasts this run and triggers once per turn with its icon and condition. Elites and bosses grant relics. Daily seeds use UTC. Endless ends on defeat.|遺物は旅の間有効。同じ絵と条件が揃うと毎ターン1回発動。強敵とボスから入手。日替わりはUTC基準。無限は敗北まで。|유물은 이번 여정 동안 아이콘과 조건이 맞으면 턴당 한 번 발동해요. 정예와 보스가 줘요. 일일 시드는 UTC 기준, 무한은 패배까지예요.|Les reliques des élites et boss durent une partie. Activez chacune une fois par tour avec son symbole et sa condition. Défi quotidien en UTC. Infini jusqu’à la défaite.|Relikte von Eliten und Bossen gelten für diese Reise. Mit Symbol und Bedingung lösen sie einmal je Zug aus. Tagesreise nach UTC. Endlos bis zur Niederlage.|Las reliquias de élites y jefes duran una partida. Se activan una vez por turno con su símbolo y condición. Semilla diaria según UTC. Sin fin hasta perder.|Relíquias de elites e chefes duram uma partida. Cada uma ativa uma vez por turno com símbolo e condição. Semente diária em UTC. Modo infinito até perder.|Mỗi di vật kéo dài trong vòng này và kích hoạt một lần mỗi lượt với biểu tượng và điều kiện của nó. Các quý tộc và các sếp trao tặng di vật. Hạt giống hàng ngày sử dụng UTC. Không có kết thúc khi thua.|Her relik bu süreyi sürdürür ve tur başına bir kez ikon ve koşuluyla tetikler. Elitler ve patronlar eserleri bağışlar. Günlük tohum UTC kullanır. Sonsuzluk yenilgiyle biter.|Setiap relik berlangsung ini berjalan dan memicu sekali per putaran dengan ikon dan kondisinya. Elite dan bos memberikan relik. Benih harian menggunakan UTC. Tak berakhir berakhir pada kekalahan.|每個遺物在擲出對應圖示並滿足條件時觸發，每回合至多一次，持續本局。精英與首領額外掉落遺物。每日按 UTC 日期固定種子，無盡直到倒下。|Каждый реликвий длится этот пробег и запускается один раз в ход с его значком и состоянием. Элиты и боссы дарят реликвии. Ежедневные семена используют UTC. Бесконечность заканчивается поражением.|Ogni reliquia dura questa corsa e si innesca una volta per turno con la sua icona e condizione. Le élite e i boss concedono reliquie. I semi giornalieri usano UTC. L'infinito finisce nella sconfitta.
lossTip|查看最后一回合，换种保留方式再试。|Check your last turn and try holding different dice.|最後のターンを見て違う目を残そう。|마지막 턴을 보고 다르게 고정해 보세요.|Revoyez le dernier tour et gardez d’autres dés.|Prüfe den letzten Zug und halte andere Würfel.|Revisa tu último turno y guarda otros dados.|Confira o último turno e guarde outros dados.|Kiểm tra vòng cuối cùng của bạn và thử giữ các con số khác nhau.|Son turunuzu kontrol edin ve farklı zarlar tutmaya çalışın.|Periksa putaran terakhirmu dan coba pegang dadu yang berbeda.|檢視最後一回合，換種保留方式再試。|Проверьте свой последний ход и попробуйте держать различные кости.|Controlla il tuo ultimo turno e prova a tenere dadi diversi.
loadout|装备|Kit|装備|장비|Équipement|Ausrüstung|Equipo|Equipamento|Đi đi|Eşya|Perlengkapan|裝備|Комплект|Attrezzatura
`;
  for(const row of (rows+more).trim().split(/\r?\n/).filter(Boolean)){
    const [key,...texts]=row.split('|');
    if(texts.length!==14||texts.some(v=>!v))throw Error(key);
    langs.forEach((lang,i)=>messages[lang][key]=texts[i]);
  }
  BooplandI18n.register('six-face-hero',messages);
})();
