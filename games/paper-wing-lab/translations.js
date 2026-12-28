(()=>{
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const dict=Object.fromEntries(langs.map(id=>[id,{}]));
  const words={
    title:'纸翼试飞场|Paper Wing Lab|紙飛行機の実験場|종이비행기 실험실|Avions en papier|Papierflieger-Labor|Alas de papel|Asas de papel|Thử cánh giấy|Kâğıt kanat testi|Uji Sayap Kertas|紙翼試飛場|Испытание крыльев|Ali di carta in prova',
    hangar:'机库|Hangar|格納庫|격납고|Hangar|Hangar|Hangar|Hangar|Hàng không|Garaj|Garasi|機庫|Ангар|Garage',
    help:'试飞手册|Flight guide|飛行ガイド|비행 안내|Guide de vol|Flugtipps|Guía de vuelo|Guia de voo|Hướng dẫn bay|Uçuş rehberi|Panduan penerbangan|試飛手冊|Полетный справочник|Guida di volo',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|關閉|Закрыть|Chiudi',
    fold:'折纸|Fold|折る|접기|Plier|Falten|Doblar|Dobrar|Xếp|Katla|Lipat|摺紙|Складка|Piegare',
    next:'下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima|Tiếp|İleri|Lanjut|下一關|Далее|Avanti',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica|Gợi ý|İpucu|Tips|提示|Совет|Aiuto',
    swipe:'向右划出飞机，划得越长越快|Swipe right. Longer throws are faster.|右に長くなぞるほど速く飛ぶ|오른쪽으로 길게 밀수록 빨라요|Glisse à droite. Plus le geste est long, plus ça va vite.|Länger nach rechts wischen für mehr Tempo.|Desliza a la derecha. Más largo, más veloz.|Deslize à direita. Quanto mais longo, mais rápido.|Nhấn phải. Quả bóng dài hơn thì nhanh hơn.|Sağa kaydır. Uzun atışlar daha hızlı.|Seret ke kanan. Lempar lebih lama lebih cepat.|向右劃出飛機，劃得越長越快|Смахните правой. Более длинные броски быстрее.|Scorri verso destra. I lanci più lunghi sono più veloci.',
    tasks:'试飞任务|Flights|課題|비행 과제|Missions|Aufträge|Misiones|Missões|Chuyến bay|Uçuşlar|Penerbangan|試飛任務|Авиарейсы|Voli',
    free:'自由试飞|Free flight|自由飛行|자유 비행|Vol libre|Freiflug|Vuelo libre|Voo livre|Chuyến bay tự do|Özgür uçuşu|Penerbangan bebas|自由試飛|Свободный полёт|Volo libero',
    distance:'距离|Distance|飛距離|거리|Distance|Weite|Distancia|Distância|Khoảng cách|Uzaklık|Jarak|距離|Расстояние|Distanza',
    time:'滞空|Airtime|滞空時間|체공|Durée|Flugzeit|Tiempo|Tempo|Bị kẹt|Havada|Waktu siaran|滯空|Время вещания|Ristagno di aria',
    rings:'穿环|Hoops|輪くぐり|고리|Cerceaux|Ringe|Aros|Aros|Vòng tròn|Çevir|Ring|穿環|Обручи|Cerchi',
    land:'着陆|Land|着陸|착륙|Atterrir|Landung|Aterrizar|Pouso|Nước|Ülke|Negara|著陸|Земля|Paese',
    launch:'投掷|Launch|飛ばす|날리기|Lancer|Werfen|Lanzar|Lançar|Khởi động|Başlat|Lempar|投擲|Запуск|Lancio',
    again:'再飞|Retry|もう一度|다시|Relancer|Nochmal|Repetir|Repetir|Thử lại|Tekrar dene|Coba lagi|再飛|Ещё раз|Riprova',
    pause:'暂停|Pause|一時停止|정지|Pause|Pause|Pausa|Pausar|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa',
    resume:'继续|Resume|再開|계속|Reprendre|Weiter|Seguir|Retomar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi',
    speed:'初速|Speed|初速|초속|Vitesse|Tempo|Velocidad|Velocidade|Tốc độ|Hız|Kecepatan|初速|Скорость|Velocità',
    angle:'仰角|Angle|角度|각도|Angle|Winkel|Ángulo|Ângulo|Đường cong|Açı|Sudut|仰角|Угол|Angolo',
    paper:'纸张|Paper|紙|종이|Papier|Papier|Papel|Papel|Giấy|Kağıt|Kertas|紙張|Бумага|Carta',
    wing:'翼宽|Width|翼幅|폭|Largeur|Breite|Ancho|Largura|Bề rộng|Genişlik|Lebar|翼寬|Ширина|Larghezza',
    tail:'尾翼|Tail|尾翼|꼬리|Queue|Heck|Cola|Cauda|Đuôi|Kuyruk|Ekor|尾翼|Хвост|Coda',
    nose:'机头折数|Folds|先の折り|접은 수|Plis|Falze|Pliegues|Dobras|Gấp|Katla|Lipat|機頭折數|Фолькс|Pieghe',
    clip:'回形针|Clips|クリップ|클립|Trombones|Klammern|Clips|Clipes|Clip|Klip|Klip|回形針|Клипы|Clip',
    thin:'薄纸|Thin|薄紙|얇은 종이|Fin|Dünn|Fino|Fino|Mỏng|İnce|Lembut|薄紙|Тонкий|Sottile',
    ruled:'信纸|Letter|便箋|편지지|Lettre|Brief|Carta|Carta|Thư|Mektup|Surat|信紙|Письмо|Lettera',
    kraft:'牛皮纸|Kraft|クラフト|크라프트|Kraft|Kraft|Kraft|Kraft|Năng lượng|Güç|Tekan|牛皮紙|Крафт|Potenza',
    calm:'静风|Calm|無風|무풍|Calme|Windstill|Calma|Calmaria|Bình tĩnh|Sakin ol|Tenang|靜風|Спокойствие|Calma',
    tailwind:'顺风|Tailwind|追い風|뒷바람|Vent arrière|Rückenwind|A favor|A favor|Gió đằng sau|Rüzgarın Yönü|Angin belakang|順風|Попутный ветер|Vento di coda',
    headwind:'逆风|Headwind|向かい風|맞바람|Vent de face|Gegenwind|En contra|Contra|Gió đối diện|Karşı rüzgar|Angin kencang|逆風|Встречный ветер|Vento contrario',
    rise:'上升气流|Updraft|上昇気流|상승 기류|Ascendance|Aufwind|Ascenso|Ascendente|Gió thổi lên|Yukarıya doğru|Arus naik|上升氣流|Воздушный поток|In salita',
    sink:'下沉气流|Downdraft|下降気流|하강 기류|Descendance|Abwind|Descenso|Descendente|Đổ xuống|Aşağıya doğru|Arus turun|下沉氣流|Нижний расход|Corrente d\'aria in discesa',
    gust:'阵风|Gusts|突風|돌풍|Rafales|Böen|Ráfagas|Rajadas|Gió|Rüzgarlar|Angin|陣風|Порывы ветра|Raffiche',
    ghost:'航迹|Trail|航跡|궤적|Tracé|Spur|Rastro|Rastro|Đường đi|İz|Jejak|航跡|Трейл|Sentiero',
    previous:'上次|Last|前回|이전|Avant|Zuletzt|Anterior|Anterior|Cuối|Son|Akhir|上次|Последний|Ultimo',
    reset:'初始设计|Reset|初期設定|기본값|Réinitialiser|Zurücksetzen|Restablecer|Restaurar|Đặt lại|Sıfırla|Atur ulang|初始設計|Сброс|Azzera',
    save:'保存|Save|保存|저장|Sauver|Sichern|Guardar|Salvar|Lưu|Kaydet|Simpan|儲存|Сохранить|Salva',
    load:'取出|Use|使う|사용|Utiliser|Nutzen|Usar|Usar|Dùng|Kullan|Gunakan|取出|Извлечение|Uso',
    compare:'对照|Compare|比較|비교|Comparer|Vergleich|Comparar|Comparar|So sánh|Karşılaştır|Bandingkan|對照|Сравнить|Confronta',
    replace:'覆盖？|Replace?|上書き？|덮어쓸까요?|Remplacer ?|Ersetzen?|¿Cambiar?|Substituir?|Thay thế?|Yer değiştirmek mi?|Mengganti?|覆蓋？|Заменить?|Sostituire?',
    ok:'确定|OK|決定|확인|OK|OK|Aceptar|OK|OK|OK|OK|確定|OK|OK',
    best:'最佳|Best|最高|최고|Record|Rekord|Récord|Recorde|Kỷ lục|Rekor|Terbaik|最佳|Рекорд|Record',
    short:'飞短了|Too short|届かない|너무 짧아요|Trop court|Zu kurz|Falta distancia|Muito curto|Quá ngắn|Çok kısa|Terlalu pendek|飛短了|Слишком короткий|Troppo corto',
    over:'飞远了|Too far|飛びすぎ|너무 멀어요|Trop loin|Zu weit|Demasiado lejos|Muito longe|Quá xa|Çok uzak|Terlalu jauh|飛遠了|Слишком далеко|Troppo lontano',
    high:'过高|Too high|高すぎ|너무 높아요|Trop haut|Zu hoch|Muy alto|Muito alto|Quá cao|Çok yüksek|Terlalu tinggi|過高|Слишком высокая|Troppo alto',
    low:'过低|Too low|低すぎ|너무 낮아요|Trop bas|Zu niedrig|Muy bajo|Muito baixo|Quá thấp|Çok düşük|Terlalu rendah|過低|Слишком низкий|Troppo basso',
    guide:'换个折法试试。宽翼利于滑翔，尾翼上翘可抬头，机头加折或夹回形针可压低机头。|Try wider wings for a long glide. Raise the tail to pitch up. Folds or clips lower the nose.|翼を広げて滑空。尾翼を上げると上向きに、先を折るかクリップを付けると下向きになるよ。|넓은 날개로 활공하세요. 꼬리를 올리면 기수가 들리고 접거나 클립을 달면 낮아져요.|Les ailes larges favorisent le vol plané. Relève la queue pour cabrer, plie le nez ou ajoute un trombone pour piquer.|Breite Flügel helfen beim Gleiten. Ein hohes Heck hebt die Nase, Falze oder Klammern senken sie.|Las alas anchas ayudan a planear. Levanta la cola para subir el morro. Los pliegues y clips lo bajan.|Asas largas ajudam a planar. Eleve a cauda para subir o nariz. Dobras ou clipes o abaixam.|Thử cánh rộng hơn để bay xa hơn. Đưa đuôi lên để bắn. Gấp hoặc kẹp xuống mũi.|Uzun bir uçuş için daha geniş kanatları dene. Kuyruğu kaldırıp havalan. Katlar veya klipler burnu aşağıya indir.|Coba sayap yang lebih lebar untuk terbang panjang. Angkat ekor untuk meluncur. Lipatan atau klip menurunkan hidung.|換個折法試試。寬翼利於滑翔，尾翼上翹可抬頭，機頭加折或夾回形針可壓低機頭。|Попробуйте более широкие крылья для длительного планирования. Поднять хвост, чтобы подняться. Складки или зажимы опускают нос.|Prova le ali più larghe per un volo più lungo. Sollevare la coda per lanciare in alto. Pieghe o clip abbassano il naso.',
    manual:'右划投掷，长短定初速，方向定仰角。也可调好数值再投掷。点任务栏切换任务或自由试飞。|Swipe right to throw. Length sets speed and direction sets angle. Or tune the sliders and launch. Tap the goal to change missions or fly freely.|右になぞって飛ばそう。長さが速さ、方向が角度。スライダーでも調整可能。目標を押して課題や自由飛行を選ぼう。|오른쪽으로 밀어 던져요. 길이로 속도, 방향으로 각도를 정해요. 슬라이더도 가능해요. 목표를 눌러 과제나 자유 비행을 골라요.|Glisse vers la droite pour lancer. Longueur pour la vitesse, direction pour l’angle. Ou règle les curseurs. Touche le but pour choisir une mission ou le vol libre.|Wische nach rechts. Die Länge bestimmt das Tempo, die Richtung den Winkel. Oder nutze die Regler. Tippe auf das Ziel für Aufgaben oder Freiflug.|Desliza a la derecha. La longitud fija la velocidad y la dirección el ángulo. También puedes usar los controles. Toca el objetivo para elegir misión o vuelo libre.|Deslize para a direita. O comprimento define a velocidade e a direção define o ângulo. Ou use os controles. Toque na meta para escolher missão ou voo livre.|Nhấn phải để ném. Chiều dài xác định tốc độ và hướng xác định góc. Hoặc điều chỉnh và phóng. Nhấn mục tiêu để thay đổi nhiệm vụ hoặc bay tự do.|Atmak için sağa kaydır. Uzunluk hızı belirler ve yön açı belirler. Ya da kaydırıcıları ayarla ve başlat. Görevleri değiştirmek veya özgürce uçarken hedefe dokun.|Seret ke kanan untuk melempar. Panjang menentukan kecepatan dan arah menentukan sudut. Atau atur slider dan mulai. Tap target untuk mengubah misi atau terbang bebas.|右劃投擲，長短定初速，方向定仰角。也可調好數值再投擲。點工作列切換任務或自由試飛。|Перетащить право бросить. Длина определяет скорость, а направление определяет угол. Или настроить ползунки и запустить. Нажмите цель, чтобы изменить миссии или свободно летать.|Scorrere a destra per lanciare. La lunghezza imposta la velocità e la direzione imposta l\'angolo. Oppure sintonizzare i cursori e lanciare. Toccare l\'obiettivo per cambiare missioni o volare liberamente.',
    drag:'上下拖翼尖调宽，点机头折叠。|Drag the wing vertically to resize. Tap the nose to fold.|翼を上下に動かして幅を調整。機首を押して折ろう。|날개를 위아래로 움직여 폭을 조절하고 기수를 눌러 접어요.|Glisse l’aile verticalement pour l’élargir. Touche le nez pour le plier.|Ziehe den Flügel für die Breite hoch oder runter. Tippe zum Falten auf die Nase.|Arrastra el ala en vertical para ajustar el ancho. Toca el morro para doblarlo.|Arraste a asa na vertical para ajustar a largura. Toque no nariz para dobrar.|Kéo cánh thẳng đứng để thay đổi kích thước. Đập mũi để gấp.|Boyut değiştirmek için kanadı dikey olarak çekin. Burnunu katlamak için bas.|Seret sayap secara vertikal untuk mengubah ukuran. Tekan hidung untuk melipat.|上下拖翼尖調寬，點機頭摺疊。|Перетащите крыло по вертикали, чтобы изменить размер. Нажмите нос, чтобы сложить.|Trascinare l\'ala verticalmente per ridimensionare. Toccare il naso per piegare.',
    memory:'保存折法和投掷参数。对照会用当前风况重算所选航迹，显示为棕色虚线。|Save the plane and launch settings. Compare draws a dashed brown trail in the current wind.|設計と投げ方を保存。比較を選ぶと今の風での航跡が茶色の破線で出るよ。|설계와 던지기 설정을 저장해요. 비교하면 현재 바람의 경로가 갈색 점선으로 나와요.|Sauvegarde le modèle et le lancer. Compare pour voir le tracé brun en pointillé avec le vent actuel.|Sichere Entwurf und Wurf. Der Vergleich zeigt die braun gestrichelte Flugbahn im aktuellen Wind.|Guarda el diseño y el lanzamiento. Compara la trayectoria marrón discontinua con el viento actual.|Salve o modelo e o lançamento. Compare a trajetória tracejada marrom com o vento atual.|Lưu máy bay và cài đặt phóng. So sánh vẽ một dấu vết nâu chấm trong gió hiện tại.|Uçağı kaydet ve fırlat. Karşılaştırma, mevcut rüzgarda çizgili kahverengi bir iz çizer.|Simpan pesawat dan peluncuran pengaturan. Perbandingan menarik jejak coklat yang terputus di angin saat ini.|儲存摺法和投擲引數。對照會用當前風況重算所選航跡，顯示為棕色虛線。|Сохранить настройки самолета и запуска. Сравнение рисует пунктирный коричневый след в текущем ветре.|Salvare le impostazioni di aereo e lancio. Compare disegna una scia marrone tratteggiata nel vento corrente.',
    example:'一种三星方案|One three-star setup|星3つの例|별 3개 예시|Un exemple à 3 étoiles|Ein Beispiel für 3 Sterne|Ejemplo de tres estrellas|Exemplo de três estrelas|Một thiết bị ba sao|Bir üç yıldızlı düzenleme|Satu tiga-bintang setup|一種三星方案|Одна трехзвездочная конфигурация|Un set-up a tre stelle',
    precision:'穿过全部圆环，越靠近环心星级越高。|Clear every hoop. Aim for the centers for more stars.|すべての輪を通ろう。中心に近いほど星が増えるよ。|모든 고리를 통과해요. 중심에 가까울수록 별이 늘어요.|Traverse tous les cerceaux. Vise le centre pour gagner des étoiles.|Fliege durch alle Ringe. Je näher an der Mitte, desto mehr Sterne.|Pasa por todos los aros. Cuanto más al centro, más estrellas.|Passe por todos os aros. Quanto mais perto do centro, mais estrelas.|Dọn sạch mọi vòng. Đánh vào trung tâm để có thêm sao.|Her çember temizlensin. Daha fazla yıldız için merkezleri hedefle.|Bersihkan setiap lingkaran. Arahkan ke pusat untuk bintang-bintang lebih banyak.|穿過全部圓環，越靠近環心星級越高。|Очистить все обруч. Цель для центров для большего числа звезд.|Cancella ogni cerchio. Mirare per i centri per più stelle.',
    volatile:'仅本次保留|Session only|今回のみ|이번에만 저장|Session uniquement|Nur diese Sitzung|Solo esta sesión|Só nesta sessão|Chỉ phiên này|Bu oturumda|Hanya sesi ini|僅本次保留|Только сейчас|Solo per ora'
  };
  for(const [key,row] of Object.entries(words)){
    const values=row.split('|');
    if(values.length!==langs.length)throw new Error(key);
    langs.forEach((id,i)=>dict[id][key]=values[i]);
  }
  BooplandI18n.register('paper-wing-lab',dict);
})();
