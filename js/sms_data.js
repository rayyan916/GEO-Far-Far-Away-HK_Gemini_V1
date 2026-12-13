// 《緣路山旮旯》短訊資料庫：每位女生 30 個日常短訊主題（共90個不重複）＋ 4 大節日特別主題與相片回覆

const SMS_DATA = {
  // 節日定義：對應遊戲 dayIndex（11月1日=0；12月25日=54；12月31日=60；1月1日=61；農曆新年1月29日=89）
  HOLIDAYS: {
    54: { id: "xmas", name: "聖誕節 (12月25日)", photo: "assets/holiday_xmas.jpg", icon: "🎄", dateRange: [52, 55] },
    60: { id: "nye", name: "除夕夜 (12月31日)", photo: "assets/holiday_nye.jpg", icon: "🎆", dateRange: [59, 60] },
    61: { id: "nyd", name: "元旦新年 (1月1日)", photo: "assets/holiday_nyd.jpg", icon: "🌅", dateRange: [61, 62] },
    89: { id: "cny", name: "農曆新年 (1月29日)", photo: "assets/holiday_cny.jpg", icon: "🏮", dateRange: [87, 92] }
  },

  // 節日特別短訊（答中暖心選項可獲節日限定動漫相片回覆！）
  HOLIDAY_SMS: {
    ching: {
      xmas: {
        prompt: "🎄 聖誕快樂！今晚收工經過尖沙咀海旁見到棵巨型聖誕樹，燈飾設計好有層次感，即刻諗起你！",
        replies: [
          { text: "聖誕快樂知晴！如果呢刻喺你身邊一齊睇燈飾就好啦，影張相畀我睇？", delta: 9, mood: "shy", photo: "assets/holiday_ching_xmas.jpg", response: "嘻嘻，即刻影咗張海旁聖誕樹送畀你！下年聖誕一齊行，好嗎？" },
          { text: "聖誕快樂！設計師連聖誕樹都要研究結構，哈哈～", delta: 5, mood: "happy", photo: "assets/holiday_ching_xmas.jpg", response: "職業病嘛！送張尖沙咀聖誕燈飾相畀你感受下氣氛！" },
          { text: "尖沙咀今晚一定逼爆人，早啲返將軍澳啦。", delta: -2, mood: "sad", photo: null, response: "嗯...我本來想同你分享下聖誕氣氛啫。" }
        ]
      },
      nye: {
        prompt: "🎆 仲有幾個鐘就踏入新一年！回望今年由婚禮認識你到依家，真係好似發夢一樣。",
        replies: [
          { text: "認識你係我今年最幸運嘅事！新一年我仲想繼續過海搵你。", delta: 10, mood: "shy", photo: "assets/holiday_ching_nye.jpg", response: "（心跳加速）送你一張維港除夕煙花相！新年快樂，多謝你一直喺我身邊。" },
          { text: "今年大家一齊經歷咗唔少，新一年繼續互相支持！", delta: 6, mood: "happy", photo: "assets/holiday_ching_nye.jpg", response: "好呀！睇下呢張維港倒數煙花，祝我哋新一年事事順利！" },
          { text: "倒數完搭港鐵返屋企實排長龍，我都係屋企瞓算。", delta: -2, mood: "angry", photo: null, response: "真係掃興呀你！好歹都係除夕夜嘛。" }
        ]
      },
      nyd: {
        prompt: "🌅 元旦快樂！今朝特登早起去海濱睇今年第一個日出，新一年你有咩願望？",
        replies: [
          { text: "我嘅新年願望係同你去勻香港每一個角落，包括你屋企樓下！", delta: 9, mood: "shy", photo: "assets/holiday_ching_nyd.jpg", response: "你一朝早就咁識講嘢～送你今朝最靚嘅新年日出相，祝我哋願望成真！" },
          { text: "希望你今年啲設計項目一稿通過，身體健康！", delta: 6, mood: "happy", photo: "assets/holiday_ching_nyd.jpg", response: "呢個祝福最實際！送返張金色日出相畀你吸下正能量！" },
          { text: "我啱啱先醒，完全唔想郁。", delta: 0, mood: "sad", photo: null, response: "哈哈，放假多啲瞓都好嘅。" }
        ]
      },
      cny: {
        prompt: "🏮 恭喜發財！頭先同屋企人行完維園年宵花市，見到好多桃花同紅燈籠，好有過年氣氛！",
        replies: [
          { text: "新年快樂知晴！我都買咗束桃花，不過我最想行嘅桃花運已經係你。", delta: 10, mood: "shy", photo: "assets/holiday_ching_cny.jpg", response: "喂呀！（面紅）唔准咁直接啦！送你張年宵花市相，祝我哋甜甜蜜蜜！" },
          { text: "恭喜發財！祝你蛇年靈感爆棚，搵多啲利是！", delta: 6, mood: "happy", photo: "assets/holiday_ching_cny.jpg", response: "多謝你！影咗張花市燈籠夜景畀你，遲啲約出嚟拜年呀！" },
          { text: "年宵啲嘢越賣越貴，我都無去行。", delta: -2, mood: "angry", photo: null, response: "行個氣氛啫嘛，唔好咁現實啦。" }
        ]
      }
    },
    yannes: {
      xmas: {
        prompt: "🎄 Merry Christmas！今晚維港兩岸嘅聖誕燈飾特別閃爍，唔知你今晚點過呢？",
        replies: [
          { text: "Merry Christmas 雅妍！最想當然係陪住你睇維港燈飾，再送你返元朗。", delta: 10, mood: "shy", photo: "assets/holiday_yannes_xmas.jpg", response: "聽完你呢句，成個冬天都暖晒～送你一張今晚影嘅聖誕樹相片！" },
          { text: "聖誕快樂！祝你放假放鬆下，唔好再睇住啲金融圖表啦。", delta: 6, mood: "happy", photo: "assets/holiday_yannes_xmas.jpg", response: "收到你嘅提醒～呢張尖沙咀聖誕夜景送畀你，聖誕快樂！" },
          { text: "聖誕節四周都加價，留喺屋企最好。", delta: -3, mood: "sad", photo: null, response: "係嘅...可能我太重視儀式感喇。" }
        ]
      },
      nye: {
        prompt: "🎆 除夕夜好快就過一年喇！今年最後一個晚上，我好想同你講聲多謝你一直陪我傾計。",
        replies: [
          { text: "多謝你走入我嘅生活！新一年我想牽住你隻手一齊睇每一場煙花。", delta: 10, mood: "shy", photo: "assets/holiday_yannes_nye.jpg", response: "（眼眶濕潤又開心）你真係好溫柔...送你今晚最燦爛嘅維港煙花相！" },
          { text: "新一年祝你事業更上一層樓，每日搭屯馬線都有位坐！", delta: 6, mood: "happy", photo: "assets/holiday_yannes_nye.jpg", response: "哈哈，有位坐係最貼心嘅祝福！送你張除夕煙花相，新年快樂！" },
          { text: "聽日又要繼續返工諗起就攰。", delta: -2, mood: "sad", photo: null, response: "聽日係紅日喎...你係咪做到太累喇？" }
        ]
      },
      nyd: {
        prompt: "🌅 新年第一日陽光好溫柔，沖咗杯伯爵茶望住窗外，突然好想見你。",
        replies: [
          { text: "我都好掛住你！不如趁新一年第一個假期，一齊食個優雅 Brunch？", delta: 9, mood: "shy", photo: "assets/holiday_yannes_nyd.jpg", response: "好呀！送你一張充滿希望嘅元旦日出相，好期待快啲見到你！" },
          { text: "元旦快樂雅妍！祝你新一年每日都咁優雅快樂。", delta: 6, mood: "happy", photo: "assets/holiday_yannes_nyd.jpg", response: "多謝你嘅祝福～分享張新年晨曦相畀你，今年請多多指教！" },
          { text: "新一年第一日梗係要補眠啦。", delta: 0, mood: "sad", photo: null, response: "咁你好好休息啦。" }
        ]
      },
      cny: {
        prompt: "🏮 恭喜發財！今晚元朗同市區花市都好熱鬧，紅彤彤嘅燈籠好有節日氣息，你去咗拜年未？",
        replies: [
          { text: "恭喜發財！我最想去元朗同你拜年，順便陪你行花市買桃花！", delta: 10, mood: "shy", photo: "assets/holiday_yannes_cny.jpg", response: "（臉紅微笑）你咁講我會當真㗎！送你張花市相片，新年快樂！" },
          { text: "新年快樂雅妍！祝你新一年投資大賺、心想事成！", delta: 6, mood: "happy", photo: "assets/holiday_yannes_cny.jpg", response: "借你吉言！影咗張好靚嘅年宵花市相畀你，遲啲一齊食開年飯！" },
          { text: "拜年又要畀親戚問長問短，好煩。", delta: -2, mood: "angry", photo: null, response: "其實屋企人關心下啫，唔好咁負面啦。" }
        ]
      }
    },
    sum: {
      xmas: {
        prompt: "🎄 聖誕快樂呀！我今日特登搭船出嚟睇聖誕燈飾，維港海面反光靚到似動畫咁！",
        replies: [
          { text: "聖誕快樂海澄！如果可以陪你坐喺海旁吹海風、再送你搭船返長洲就好啦！", delta: 10, mood: "shy", photo: "assets/holiday_sum_xmas.jpg", response: "（心跳撲通撲通）送你呢張我剛才影嘅聖誕樹相！下一次一定要一齊睇！" },
          { text: "聖誕快樂！你影相咁靚，快啲 Share 張燈飾相畀我欣賞下！", delta: 6, mood: "happy", photo: "assets/holiday_sum_xmas.jpg", response: "登登登櫈～即刻傳張尖沙咀聖誕海濱靚相畀你！" },
          { text: "小心趕唔切返長洲嘅船呀。", delta: 0, mood: "sad", photo: null, response: "知道啦...不過你語氣好似我阿媽咁喎哈哈。" }
        ]
      },
      nye: {
        prompt: "🎆 除夕快樂！長洲今晚海邊都有好多人一齊聽住海浪聲倒數，我第一個想傳訊息畀你！",
        replies: [
          { text: "能夠做你第一個傳訊息嘅人好幸福！新一年我想陪你睇勻每個長洲日落！", delta: 10, mood: "shy", photo: "assets/holiday_sum_nye.jpg", response: "喂呀你搞到我喺海邊傻笑緊！送你張超靚維港煙花相，新年快樂！" },
          { text: "除夕快樂海澄！祝你間咖啡店新一年客似雲來，陶藝越做越開心！", delta: 6, mood: "happy", photo: "assets/holiday_sum_nye.jpg", response: "多謝你一直咁支持我！呢張煙花相送畀你，一齊迎接新一年！" },
          { text: "倒數完好快就天光，早啲瞓好過啦。", delta: -3, mood: "angry", photo: null, response: "一年得一次除夕，你都唔肯陪我熱血下嘅！" }
        ]
      },
      nyd: {
        prompt: "🌅 晨早 6 點半喺長洲東灣睇到今年第一道金色陽光！好想同你一齊分享呢刻！",
        replies: [
          { text: "好想企喺你隔籬，遞一杯熱咖啡畀你一齊迎接新一年！", delta: 10, mood: "shy", photo: "assets/holiday_sum_nyd.jpg", response: "天呀呢個畫面太浪漫啦～即刻傳張今朝嘅長洲金色日出相畀你！" },
          { text: "元旦快樂！你真係好有活力，張日出相一定好治癒！", delta: 6, mood: "happy", photo: "assets/holiday_sum_nyd.jpg", response: "係呀！即刻傳畀你，祝你新一年好似朝陽咁燦爛！" },
          { text: "咁早起身唔凍咩？我仲喺被窩。", delta: 1, mood: "sad", photo: null, response: "有少少凍啦，不過值得睇㗎！" }
        ]
      },
      cny: {
        prompt: "🏮 恭喜發財！我啱啱行完花市買咗盆年桔返咖啡店擺，見到滿街紅燈籠好開心！",
        replies: [
          { text: "恭喜發財海澄！等我入長洲幫你一齊佈置咖啡店，順便食你整嘅賀年糕點！", delta: 10, mood: "shy", photo: "assets/holiday_sum_cny.jpg", response: "好呀好呀！我留定最大塊蘿蔔糕畀你！送你張花市靚相先～" },
          { text: "新年快樂！祝你蛇年身體健康，咖啡香飄滿成個長洲！", delta: 6, mood: "happy", photo: "assets/holiday_sum_cny.jpg", response: "哈哈多謝你！影咗張超有氣氛嘅花市夜景相送畀你！" },
          { text: "年桔搬上船唔重咩？", delta: -1, mood: "angry", photo: null, response: "唔係好大盆啫，你都唔幫手仲笑我！" }
        ]
      }
    }
  },

  // 每位女生 30 個獨立日常短訊主題（共 90 個，系統會逐一不重複派出）
  DAILY_SMS: {
    ching: [
      { prompt: "今日改咗五次室內平面圖，終於收工啦！你今日忙唔忙？", replies: [{ text: "辛苦晒！不如週末搵間靜靜哋嘅 Cafe 幫你叉電？", delta: 6, mood: "happy", response: "你真係識揀時候講呢句～好呀，我好期待！" }, { text: "設計師咁有才華，客戶一定好滿意！", delta: 4, mood: "shy", response: "多謝你讚我，有人明白感覺好好。" }, { text: "做設計係咁㗎啦，早啲瞓啦。", delta: -2, mood: "sad", response: "嗯，咁我都早啲休息喇。" }] },
      { prompt: "剛才喺將軍澳海濱跑步，今晚海風好舒服，突然諗起你。", replies: [{ text: "下次叫埋我吖，我由炮台山過海好快啫！", delta: 7, mood: "shy", response: "哈哈，你講㗎！下次我帶你行跨灣大橋睇夜景。" }, { text: "夜跑記得注意安全，著多件風褸。", delta: 5, mood: "happy", response: "收到～好少人會咁細心提我。" }, { text: "將軍澳會唔會好大風好凍？", delta: 1, mood: "sad", response: "有少少啦，不過跑起上嚟就唔覺。" }] },
      { prompt: "最近睇中咗本日本建築攝影集，但誠品賣斷咗貨...", replies: [{ text: "交畀我幫你周圍搵搵，有消息即刻話你知！", delta: 6, mood: "shy", response: "真係？你咁上心我會唔好意思㗎～" }, { text: "網購應該會有，我可以幫你睇睇。", delta: 4, mood: "happy", response: "好呀，多謝你！" }, { text: "電子版都一樣睇到啫。", delta: -2, mood: "angry", response: "紙本書嘅裝幀質感完全唔同㗎嘛！" }] },
      { prompt: "今日去咗地盤視察，搞到對白波鞋沾晒灰塵，好心痛！", replies: [{ text: "我識一招超勁洗波鞋秘技，下次幫你洗返白佢！", delta: 6, mood: "happy", response: "真係㗎？咁我對鞋就交畀你拯救喇！" }, { text: "地盤辛苦晒，記得早啲返屋企休息。", delta: 4, mood: "happy", response: "多謝關心，做完嘢飲杯茶舒服好多。" }, { text: "去地盤仲著白波鞋，抵你整污糟啦。", delta: -3, mood: "angry", response: "喂！我係臨時被通知要落地盤㗎嘛！" }] },
      { prompt: "將軍澳線今朝轉車好多人，差啲逼唔上北角嗰班車。", replies: [{ text: "不如以後提早少少喺炮台山食個早餐先返工？", delta: 7, mood: "shy", response: "同你食完早餐先返工，成日心情都會好好！" }, { text: "返工高峰期真係好辛苦，小心唔好畀人撞親。", delta: 4, mood: "happy", response: "嗯，好彩最後都準時返到公司。" }, { text: "邊區返工唔逼車㗎，慣咗就好。", delta: -1, mood: "sad", response: "都係嘅，純粹呻下啫。" }] },
      { prompt: "今日試咗隻新嘅衣索比亞手沖咖啡豆，有好清香嘅花果味！", replies: [{ text: "聽落好吸引！下次可唔可以賞面沖一杯畀我飲？", delta: 6, mood: "shy", response: "隨時歡迎！我仲會配埋曲奇餅添。" }, { text: "你對咖啡好有研究，好佩服你嘅生活品味。", delta: 5, mood: "happy", response: "哈哈，其實係成日加班練出嚟嘅。" }, { text: "我淨係飲茶餐廳凍檸茶，唔識嘆咖啡。", delta: 0, mood: "sad", response: "凍檸茶都好飲嘅，各有各好。" }] },
      { prompt: "客戶竟然要求將成間北歐風客廳改成金色歐陸宮廷風，我好崩潰...", replies: [{ text: "哈哈辛苦晒！今晚我請你食甜品，幫你平復下審美創傷！", delta: 7, mood: "happy", response: "救命呀你真係我嘅救星！我需要大量朱古力！" }, { text: "專業設計師一定搵到平衡點，加油呀知晴！", delta: 5, mood: "happy", response: "多謝你打氣，我試下用香檳金去調和下先。" }, { text: "客畀錢佢話事囉，照畫咪得。", delta: -3, mood: "angry", response: "設計都有堅持同底線㗎嘛！" }] },
      { prompt: "喺將軍澳公園行過見到隻好乖嘅柴犬，摸咗佢頭仔好耐～", replies: [{ text: "你笑起上嚟一定比隻柴犬仲可愛！", delta: 7, mood: "shy", response: "唔准突然撩我啦！（面紅）" }, { text: "我都好鍾意狗仔，下次一齊去海濱睇人放狗！", delta: 5, mood: "happy", response: "好呀！海濱長廊黃昏勁多毛孩！" }, { text: "行路小心踩到狗屎呀。", delta: -2, mood: "angry", response: "你真係好識破壞氣氛..." }] },
      { prompt: "今晚落雨，企喺屋企露台睇住將軍澳夜景，有少少寂寞。", replies: [{ text: "唔好寂寞，我即刻陪你傾計，你想傾幾耐都得。", delta: 7, mood: "shy", response: "有你喺度，落雨聲都變得好溫柔。" }, { text: "聽住雨聲點個香薰蠟燭會好治癒！", delta: 5, mood: "happy", response: "好提議，我即刻點返個雪松味蠟燭。" }, { text: "落雨最啱早啲瞓覺，晚安。", delta: -2, mood: "sad", response: "哦...晚安啦。" }] },
      { prompt: "整理緊書櫃，搵返大學畢業展嗰件建築模型，好多回憶！", replies: [{ text: "好想親眼睇下你嘅得意之作，聽你講背後嘅故事！", delta: 6, mood: "happy", response: "真係？下次有機會我帶你睇相講解！" }, { text: "你由讀書開始就咁熱愛設計，好有魅力。", delta: 6, mood: "shy", response: "被你咁講，我覺得以前通宵砌模型都值得了。" }, { text: "模型好佔位，唔掉留嚟做咩？", delta: -3, mood: "angry", response: "嗰個係我嘅心血嚟㗎，點會掉！" }] },
      { prompt: "今日喺北角食咗碗好正嘅魚蛋粉，唔知炮台山有冇好食嘅小店？", replies: [{ text: "有呀！我帶你去食炮台山隱藏版甜品同小食，包你滿意！", delta: 7, mood: "happy", response: "一言為定！由炮台山街坊帶路一定唔會伏！" }, { text: "電氣道好多好嘢食，得閒我寫張清單畀你。", delta: 5, mood: "happy", response: "太好喇，你真細心！" }, { text: "周圍都差唔多味道啫。", delta: -1, mood: "sad", response: "係咩...我以為你好熟炮台山添。" }] },
      { prompt: "買咗盆小多肉植物放喺書枱，希望今次唔會又種死佢...", replies: [{ text: "一齊改個名畀佢，我每日提你幾時淋水！", delta: 6, mood: "shy", response: "哈哈好呀！咁佢就係我哋兩個共同領養嘅啦！" }, { text: "多肉唔使成日淋水，放近窗邊曬太陽就得。", delta: 4, mood: "happy", response: "收到園藝顧問嘅專業意見！" }, { text: "你咁忙遲早又枯死㗎啦。", delta: -3, mood: "angry", response: "咒我盆植物死，好衰呀你！" }] },
      { prompt: "今日睇咗套日本建築師紀錄片，好想去東京表參道朝聖！", replies: [{ text: "將來儲夠假，我陪你飛去東京一齊睇建築、影靚相！", delta: 7, mood: "shy", response: "呢個約定我記低咗㗎，唔准反口！" }, { text: "表參道啲玻璃外牆設計真係好震撼。", delta: 5, mood: "happy", response: "你都識欣賞喎！我哋真係好啱傾！" }, { text: "機票酒店咁貴，睇紀錄片當去咗算啦。", delta: -2, mood: "sad", response: "嗯，發下白日夢啫..." }] },
      { prompt: "剛才整緊 3D 渲染圖嗰陣電腦突然當機，無 Save 到最後半個鐘！", replies: [{ text: "陰公！深呼吸，我陪你呻下，聽日再搞一定更快更靚！", delta: 6, mood: "happy", response: "多謝你安慰我，好彩之前有自動備份一半！" }, { text: "以後每隔十分鐘我發個訊息提你按 Ctrl+S！", delta: 7, mood: "shy", response: "哈哈，咁咪成日都可以收到你訊息？好呀！" }, { text: "唔記得 Save 自己抵死啦。", delta: -4, mood: "angry", response: "我都已經夠慘，你仲喺度落井下石！" }] },
      { prompt: "放工經過將軍澳單車館，見到好多人踩單車，好似好減壓。", replies: [{ text: "不如我哋約個週末去踩單車、吹海風？", delta: 6, mood: "happy", response: "好呀！由單車館踩去跨灣橋超舒服！" }, { text: "做下運動出下汗對身體好，支持你！", delta: 4, mood: "happy", response: "嗯，今個禮拜試下先！" }, { text: "踩完會腳軟，不了。", delta: -1, mood: "sad", response: "好吧，咁下次揀啲靜態活動。" }] },
      { prompt: "今日著咗件新買嘅米白色針織衫，同事讚我睇落溫柔咗。", replies: [{ text: "你平時已經好溫柔，著淺色一定更加仙氣！", delta: 7, mood: "shy", response: "你真係好識讚女仔，搞到我好想下次約會著畀你睇。" }, { text: "米白色好襯你氣質，好睇！", delta: 5, mood: "happy", response: "多謝你，聽完好開心～" }, { text: "淺色好易整污糟㗎。", delta: -1, mood: "sad", response: "我會小心食嘢嘅啦..." }] },
      { prompt: "啱啱喺屋企自己整咗意粉，賣相好似餐廳出品咁！", replies: [{ text: "好想做你嘅第一位試食評審呀！", delta: 6, mood: "shy", response: "哈哈，等我練熟多兩味先請你食！" }, { text: "又識設計又識煮嘢食，你簡直係滿分女神！", delta: 6, mood: "happy", response: "誇張啦你～不過我受落！" }, { text: "意粉烚熟加醬好簡單啫。", delta: -3, mood: "angry", response: "我係自己炒蒜片同調白汁㗎，唔係罐頭醬呀！" }] },
      { prompt: "覺得香港冬天雖然唔落雪，但涼涼哋嘅海風都幾浪漫。", replies: [{ text: "凍嘅時候可以拖住手一齊行，就唔會覺得凍喇。", delta: 7, mood: "shy", response: "（耳仔紅晒）你講呢句太犯規喇..." }, { text: "係呀，秋冬最適合喺海旁散步飲熱朱古力。", delta: 5, mood: "happy", response: "呢個組合係滿分！" }, { text: "香港天氣濕凍最唔舒服。", delta: -1, mood: "sad", response: "咁又係，記得著暖啲。" }] },
      { prompt: "今日去咗深水埗揀布料同燈飾配件，行到對腳好酸。", replies: [{ text: "辛苦晒！返到屋企記得浸下熱水腳，聽日我幫你搵按摩好去處！", delta: 6, mood: "happy", response: "你真係好體貼，行完一日聽到你咁講好窩心。" }, { text: "深水埗好多寶藏，有冇搵到心水設計材料？", delta: 5, mood: "happy", response: "搵到一隻超特別嘅黃銅吊燈！" }, { text: "網上訂貨咪唔使行囉。", delta: -2, mood: "sad", response: "布料一定要親手摸過質感先知㗎嘛。" }] },
      { prompt: "突然好想食熱辣辣嘅雞蛋仔，唔知邊度有最脆最好食？", replies: [{ text: "北角同炮台山附近有間超正，下次約會我買定等你！", delta: 7, mood: "happy", response: "太幸福喇！記住要原味外脆內軟嗰種！" }, { text: "將軍澳廣場入面好似都有間唔錯喎。", delta: 4, mood: "happy", response: "係喎，我陣間落去買底食先！" }, { text: "宵夜食咁多澱粉質唔健康喎。", delta: -3, mood: "angry", response: "偶爾放縱下都唔得咩！" }] },
      { prompt: "今晚失眠瞓唔著，碌電話見到以前去京都旅行嘅相。", replies: [{ text: "我都未瞓，不如同我講下你喺京都最難忘嘅地方？", delta: 7, mood: "shy", response: "多謝你陪我，講完感覺心靜咗好多，有睡意喇。" }, { text: "京都嘅木建築好適合你去欣賞！", delta: 5, mood: "happy", response: "係呀，清水寺同嵐山嘅竹林真係百看不厭。" }, { text: "放低電話閉目養神就會瞓著㗎啦。", delta: -1, mood: "sad", response: "好啦，我試下先。" }] },
      { prompt: "公司今日收到大客讚賞信，老闆仲請我哋成組飲高級下午茶！", replies: [{ text: "恭喜你知晴！你付出咁多努力，實至名歸，今晚一齊慶祝？", delta: 7, mood: "happy", response: "好呀！有好消息第一個就想話你知！" }, { text: "叻女！你嘅專業一定會越嚟越多人賞識！", delta: 5, mood: "shy", response: "多謝你一直睇好我！" }, { text: "請飲茶不如直接加人工啦。", delta: -1, mood: "sad", response: "哈哈，有得開心下都好嘅。" }] },
      { prompt: "最近愛上咗聽 Lo-fi 輕音樂畫圖，專注度高咗好多。", replies: [{ text: "Share 個歌單畀我吖，等我做嘢嗰陣好似同你同步緊咁！", delta: 7, mood: "shy", response: "即刻傳條 Link 畀你！我哋一齊加油！" }, { text: "Lo-fi 節奏好舒服，唔怪得你啲設計越嚟越有感覺。", delta: 5, mood: "happy", response: "係呀，成個人會平靜好多。" }, { text: "聽呢啲音樂我會恰眼瞓。", delta: 0, mood: "sad", response: "哈哈，咁你就千祈唔好返工聽喇。" }] },
      { prompt: "星期六想執下間房，結果執出咗一堆過期雜誌同草圖紙。", replies: [{ text: "斷捨離好爽！執完房心情都會輕鬆晒。", delta: 5, mood: "happy", response: "係呀，成間房即刻多返好多空間！" }, { text: "需要壯丁幫手搬嘢就隨時 Call 我，炮台山即刻出發！", delta: 7, mood: "shy", response: "你真係隨傳隨到咁款～多謝你！" }, { text: "平時唔執先會積到咁多雜物。", delta: -3, mood: "angry", response: "喂，我平時加班咁忙點有時間執呀！" }] },
      { prompt: "經過花店見到有新鮮白玫瑰同尤加利葉，擺喺屋企應該好靚。", replies: [{ text: "白玫瑰好襯你清雅嘅氣質，下次見面我送一束畀你！", delta: 7, mood: "shy", response: "真係？我會搵個最靚嘅花樽插起佢！" }, { text: "尤加利葉陣味好清新，配北歐風格一流！", delta: 5, mood: "happy", response: "你越來越有室內設計觸覺喎！" }, { text: "鮮花幾日就謝，好浪費錢。", delta: -2, mood: "sad", response: "生活有啲小確幸先開心㗎嘛。" }] },
      { prompt: "今日試咗搭過海巴士返將軍澳，喺上層望住東區走廊海景幾寫意。", replies: [{ text: "有時間坐巴士慢慢睇風景，都係香港嘅一種浪漫。", delta: 6, mood: "happy", response: "係呀，唔趕時間嗰陣搭巴士真係幾治癒。" }, { text: "下次同你一齊坐上層車頭位，由炮台山坐到將軍澳！", delta: 7, mood: "shy", response: "聽落好似拍緊青春動畫咁，好期待！" }, { text: "搭巴士遇著塞東隧就慘啦。", delta: 0, mood: "sad", response: "好彩今日順暢無塞車啫。" }] },
      { prompt: "有朋友問我擇偶條件係咩，我發現自己最重視係傾得埋同願意花時間陪我。", replies: [{ text: "無論幾忙、住得幾遠，我都一定會留時間畀你。", delta: 8, mood: "shy", response: "（沉默咗幾秒）你講呢句...我真係好感動。" }, { text: "兩個人價值觀夾同互相體諒最重要。", delta: 5, mood: "happy", response: "嗯，我覺得你都係一個好成熟體貼嘅人。" }, { text: "最緊要睇緣分囉。", delta: 1, mood: "sad", response: "係呀，緣分好奇妙。" }] },
      { prompt: "剛才去剪咗少少瀏海，唔知會唔會剪得太短呢...", replies: [{ text: "你點剪都一樣咁靚！快啲約出嚟畀我親眼驗證下！", delta: 7, mood: "shy", response: "哈哈，咁你下次見我唔准笑我呀！" }, { text: "清爽少少睇落更有精神，一定好好睇！", delta: 5, mood: "happy", response: "多謝你安慰我，照下鏡又好似幾自然～" }, { text: "剪衰咗過兩個禮拜就長返啦。", delta: -2, mood: "angry", response: "邊個話我剪衰咗呀！" }] },
      { prompt: "今日喺公司樓下見到好靚嘅粉紅色晚霞，成個天空好似漫畫咁！", replies: [{ text: "我都喺炮台山望到！同一個天空下，感覺我哋好近。", delta: 7, mood: "shy", response: "呢句好浪漫呀～我仲影低咗張相添！" }, { text: "秋冬香港嘅日落真係特別清澈迷人。", delta: 5, mood: "happy", response: "係呀，睇完晚霞返工啲壓力即刻散晒。" }, { text: "我喺室內做緊嘢完全無留意。", delta: 0, mood: "sad", response: "得閒都要抬頭望下個天放鬆下呀。" }] },
      { prompt: "突然發現手機相簿入面，近排影嘅嘢竟然好多都係想分享畀你睇嘅。", replies: [{ text: "我手機入面都一樣，見到任何靚嘢第一時間就諗起你。", delta: 8, mood: "shy", response: "原來我哋嘅心意係同步嘅...我覺得好幸福。" }, { text: "隨時歡迎你洗我版，我好鍾意睇你嘅日常！", delta: 6, mood: "happy", response: "你講㗎，以後我日日都傳相畀你睇！" }, { text: "咁記得清下手機記憶體呀。", delta: -3, mood: "angry", response: "你真係木頭人嚟㗎！" }] }
    ],

    yannes: [
      { prompt: "剛才搭屯馬線返元朗塞爆人，企足成個鐘腳都軟埋...", replies: [{ text: "好心痛呀！下次你放工我喺中環等你，一齊食埋飯避開繁忙時間啦。", delta: 7, mood: "shy", response: "（心心眼）有你陪住，就算搭幾耐車我都唔覺攰！" }, { text: "辛苦晒！返到屋企浸下腳、飲杯熱紅茶放鬆下。", delta: 5, mood: "happy", response: "好溫柔呀你，多謝關心～" }, { text: "元朗真係好遠，你有冇諗過搬出市區？", delta: -2, mood: "sad", response: "屋企人喺度嘛，我都慣咗嘅..." }] },
      { prompt: "今日中環收市後落咗場細雨，好掛住一杯熱辣辣嘅伯爵茶。", replies: [{ text: "我知道有間靜謐茶室好啱你，下次週末帶你去！", delta: 7, mood: "happy", response: "你真係好懂我品味，一言為定！" }, { text: "記得帶遮呀，凍親就唔好啦。", delta: 5, mood: "happy", response: "放心，袋入面長備縮骨遮～" }, { text: "飲茶餐廳奶茶都一樣暖胃啦。", delta: -1, mood: "sad", response: "哈哈，兩樣唔同風味嚟㗎嘛。" }] },
      { prompt: "聽講元朗新開咗間好正嘅手工糖水舖，不過一個人去食好似有啲寂寞。", replies: [{ text: "點可以畀你一個人去！快啲約時間，我入元朗陪你食！", delta: 7, mood: "shy", response: "真係肯特登入大西北陪我？我會好開心㗎！" }, { text: "外賣返屋企同屋企人食都幾好。", delta: 3, mood: "happy", response: "都係嘅，不過有朋友一齊食開心啲。" }, { text: "太晚食糖水會唔會易肥？", delta: -3, mood: "angry", response: "喂，女仔最唔鍾意聽呢句㗎！" }] },
      { prompt: "今日美股期貨波動好大，成個晏晝盯實個芒做到眼都乾晒。", replies: [{ text: "快啲閉目養神五分鐘！我幫你搵款舒緩眼罩下次送你。", delta: 7, mood: "shy", response: "你點解咁細心㗎，聽到都覺得雙眼舒服晒。" }, { text: "金融分析師壓力好大，放工就唔好再睇市啦。", delta: 5, mood: "happy", response: "係呀，同你傾下計係最好嘅減壓方式。" }, { text: "人工咁高辛苦啲好正常啦。", delta: -3, mood: "angry", response: "唔係咩都可以用錢衡量㗎嘛..." }] },
      { prompt: "週末喺元朗大馬路買咗老婆餅，新鮮出爐仲係脆卜卜！", replies: [{ text: "聽落好香！下次約會可唔可以分我半個？", delta: 6, mood: "happy", response: "梗係得啦，我特登買一盒送畀你帶返炮台山食！" }, { text: "元朗老字號餅家真係全港最好食！", delta: 5, mood: "happy", response: "識食喎！果然係同道中人。" }, { text: "老婆餅太甜，我麻麻地。", delta: -2, mood: "sad", response: "唔緊要，元朗仲有好多鹹點好食嘅。" }] },
      { prompt: "今晚喺屋企播住 Bill Evans 嘅黑膠爵士樂，成間房氣氛好舒服。", replies: [{ text: "你品味真係一流！好想同你一齊坐喺梳化靜靜聽黑膠。", delta: 7, mood: "shy", response: "如果係同你一齊聽，旋律一定會更動聽。" }, { text: "爵士鋼琴最適合夜晚放鬆心情。", delta: 5, mood: "happy", response: "你都識聽 Bill Evans 喎，太驚喜喇！" }, { text: "黑膠機好麻煩，用手機聽咪方便好多。", delta: -2, mood: "angry", response: "黑膠嗰種溫暖嘅現場感係數碼音樂取代唔到㗎！" }] },
      { prompt: "今日中環 IFC 商場開咗間新法式甜品 Pop-up，啲馬卡龍靚到似藝術品！", replies: [{ text: "我記低佢！下次見面買你最鍾意嘅玫瑰味畀你！", delta: 7, mood: "shy", response: "你連我鍾意咩口味都記得...好窩心呀！" }, { text: "法式甜品配茶一流，你值得獎勵下自己！", delta: 5, mood: "happy", response: "多謝你，咁我放工去買兩粒試下！" }, { text: "中環啲甜品一粒幾十蚊好唔抵。", delta: -2, mood: "sad", response: "偶爾買份好心情啫。" }] },
      { prompt: "有時候搭 968 過海巴士返元朗，望住西隧出面嘅夜景都會發呆。", replies: [{ text: "下次坐巴士發呆嗰陣，可以發訊息搵我陪你傾到落車。", delta: 7, mood: "shy", response: "有你呢句，以後搭車返屋企都變成我最期待嘅時間！" }, { text: "漫長車程當係由中環切換返生活模式嘅緩衝時間。", delta: 5, mood: "happy", response: "講得好好，我都係咁樣說服自己㗎。" }, { text: "塞車嗰陣真係發呆都發到嬲。", delta: 0, mood: "sad", response: "係呀，特別係星期五放工..." }] },
      { prompt: "今日著對新買嘅高跟鞋返工，行到腳踭刮損咗少少。", replies: [{ text: "快啲貼返塊防水膠布！下次約會我哋行少啲路，搵間舒服餐廳坐低傾。", delta: 7, mood: "shy", response: "你真係好紳士，好少男仔會留意呢啲細節。" }, { text: "辦公室可以放對平底鞋替換，保護下雙腳。", delta: 5, mood: "happy", response: "好提議，聽日即刻帶多對鞋返公司。" }, { text: "為咗靚係要受啲苦㗎啦。", delta: -3, mood: "angry", response: "你完全唔識體諒人痛㗎喎！" }] },
      { prompt: "啱啱睇完一本關於歐洲藝術史嘅書，好想去維也納聽一場音樂會。", replies: [{ text: "有朝一日，我陪你盛裝打扮去金色大廳聽演奏會！", delta: 7, mood: "shy", response: "畫面太美喇！呢個夢想我同你一齊記住。" }, { text: "香港文化中心最近都有管弦樂團演出，不如一齊去睇？", delta: 6, mood: "happy", response: "好主意！尖沙咀海旁睇完音樂會仲可以散步！" }, { text: "古典音樂我一聽就想瞓覺。", delta: -2, mood: "sad", response: "哈哈，各有所好啦。" }] },
      { prompt: "今日喺中環撞到個好耐無見嘅舊同學，佢話我近排睇落成個人容光煥發咗！", replies: [{ text: "唔知係咪因為近排多咗同我傾計同約會呢？", delta: 7, mood: "shy", response: "（面紅）唔話你知～不過...可能真係有少少關係啦！" }, { text: "你本來就氣質出眾，幾時都咁耀眼。", delta: 6, mood: "happy", response: "你把口咁甜，講到我唔好意思添。" }, { text: "可能係你轉咗新粉底啫。", delta: -2, mood: "angry", response: "邊係呀！唔同你講喇！" }] },
      { prompt: "元朗南生圍聽講呢排蘆葦草好靚，好似世外桃源咁。", replies: [{ text: "搵個好天氣週末，我入元朗同你一齊去南生圍散步影相！", delta: 7, mood: "happy", response: "好呀！仲可以坐橫水渡，好有香港特色！" }, { text: "元朗真係好神奇，既有繁華市中心又有大自然。", delta: 5, mood: "happy", response: "係呀，所以我一直都好鍾意自己住嘅地方。" }, { text: "南生圍會唔會好多蚊？", delta: -1, mood: "sad", response: "秋冬好少蚊㗎啦，帶支蚊怕水就得。" }] },
      { prompt: "今日老闆將一個大客戶嘅投資簡報交畀我負責，有啲緊張...", replies: [{ text: "以你嘅專業同細心，一定會做到無懈可擊！加油，雅妍！", delta: 6, mood: "happy", response: "多謝你咁信任我！今晚我一定全力以赴！" }, { text: "緊張嗰陣可以當我係客戶，先同我練習一次！", delta: 7, mood: "shy", response: "真係？有你陪我練我一定信心大增！" }, { text: "大客最難服侍，祝你好運啦。", delta: -2, mood: "sad", response: "你咁講我更加緊張喇..." }] },
      { prompt: "簡報順利大成功！客戶仲讚我分析清晰又得體，終於鬆一口氣！", replies: [{ text: "太叻啦！我早就知你得！快啲揀日我請你食大餐慶功！", delta: 7, mood: "happy", response: "多謝你！一成功就忍唔住想第一個同你報喜！" }, { text: "辛苦晒，今晚返屋企好好犒賞下自己。", delta: 5, mood: "happy", response: "好呀，開支好茶慶祝下！" }, { text: "搞掂就好，咁聽日又可以繼續做下個客。", delta: -2, mood: "angry", response: "都唔讚下我，好冷漠呀你！" }] },
      { prompt: "今晚元朗氣溫比市區低兩度，覺得有少少凍。", replies: [{ text: "記住加多條絲巾同著暖啲，唔好冷親呀！", delta: 6, mood: "shy", response: "收到～你每次提我著衫都令我覺得好暖心。" }, { text: "新界北夜晚特別清涼，飲杯熱薑茶驅寒！", delta: 5, mood: "happy", response: "好提議，即刻去沖杯熱茶。" }, { text: "炮台山呢邊仲好暖喎。", delta: 0, mood: "sad", response: "市區石屎森林梗係暖啲啦。" }] },
      { prompt: "唔知點解，覺得自己愈大愈難識到可以真心講心事嘅人。", replies: [{ text: "以後你有咩心事，無論開心定煩惱，都可以隨時搵我傾。", delta: 8, mood: "shy", response: "多謝你...對住你，我真係可以完全放低防備。" }, { text: "知己貴精不貴多，最緊要遇到明白你嘅人。", delta: 5, mood: "happy", response: "嗯，我覺得自己好幸運遇到你。" }, { text: "返工係咁㗎啦，大家都忙。", delta: -2, mood: "sad", response: "係嘅...可能我太多愁善感。" }] },
      { prompt: "今日喺書店買咗本散文集，入面有句說話好靚：『遠路有人陪，就不覺遠。』", replies: [{ text: "我願意做陪你行每一段遠路嘅人，無論係中環定元朗。", delta: 8, mood: "shy", response: "（心跳加速）你講呢句...比書入面仲動人。" }, { text: "好有意思嘅句子，好適合我哋依家嘅故事。", delta: 6, mood: "happy", response: "係呀，我一睇到就即刻諗起你。" }, { text: "散文啲句子通常都係文青呃眼淚嘅。", delta: -3, mood: "angry", response: "你完全唔識浪漫㗎喎！" }] },
      { prompt: "放工想買條新絲巾襯冬季大褸，酒紅色定香檳色好睇啲？", replies: [{ text: "酒紅色高貴典雅，襯你雪白皮膚一定超搶眼！", delta: 7, mood: "happy", response: "好！聽你意見揀酒紅色，下次約會戴畀你睇！" }, { text: "香檳色溫柔柔和，好配合你大方嘅氣質。", delta: 6, mood: "shy", response: "你眼光好準喎，我都偏向香檳色！" }, { text: "兩隻色差唔多，邊條平買邊條。", delta: -2, mood: "angry", response: "酒紅同香檳點會差唔多呀！" }] },
      { prompt: "週末喺屋企試整英式司康餅 (Scone)，焗出嚟成間屋都係牛油香！", replies: [{ text: "嘩！配埋士多啤梨果醬同 Clotted Cream，簡直係酒店級！", delta: 6, mood: "happy", response: "你咁識食！下次我焗多幾件拎出嚟畀你試！" }, { text: "原來雅妍除咗係金融精英，仲係烘焙高手！", delta: 6, mood: "shy", response: "過獎啦，係放假嘅小興趣啫～" }, { text: "自己整洗碗好煩，出去買仲快。", delta: -2, mood: "sad", response: "親手整畀重視嘅人食唔同感覺㗎嘛。" }] },
      { prompt: "今日搭港鐵見到一對情侶喺車廂入面分享同一對耳機，覺得好甜。", replies: [{ text: "下次搭屯馬線返元朗，我哋都一人一邊耳機聽歌！", delta: 8, mood: "shy", response: "好呀...咁樣搭成個鐘我都嫌太短！" }, { text: "簡簡單單嘅陪伴其實最珍貴。", delta: 5, mood: "happy", response: "嗯，我最嚮往就係呢種細水長流嘅感情。" }, { text: "耳機分開聽唔會有立體聲喎。", delta: -2, mood: "angry", response: "重點係浪漫唔係音質呀傻瓜！" }] },
      { prompt: "今朝喺元朗食咗碗馳名手打魚蛋米，成日都充滿力量！", replies: [{ text: "元朗真係美食天堂！下次你要做導遊帶我掃街！", delta: 6, mood: "happy", response: "包喺我身上！由魚蛋米食到 B 仔涼粉都得！" }, { text: "食飽先有力氣應付中環嘅繁忙工作，做得好！", delta: 4, mood: "happy", response: "係呀，早餐好重要㗎。" }, { text: "朝早食粉麵咁重口味？", delta: -1, mood: "sad", response: "香港人早餐食粉麵好正常啫。" }] },
      { prompt: "今日幫屋企人揀咗份週年紀念禮物，睇見父母仲咁恩愛好羨慕。", replies: [{ text: "有愛嘅家庭先培養得出咁溫柔善良嘅你。", delta: 7, mood: "shy", response: "多謝你咁讚我屋企人，我覺得好溫暖。" }, { text: "我都希望將來可以同另一半一直恩愛落去。", delta: 6, mood: "shy", response: "一定會嘅，因為你係一個好認真嘅人。" }, { text: "結婚咁耐仲咁恩愛好難得。", delta: 2, mood: "happy", response: "係呀，需要雙方用心經營。" }] },
      { prompt: "晚上經過皇后像廣場，燈光打喺舊建築上面特別有韻味。", replies: [{ text: "中環夜晚靜落嚟嗰陣，同你行街一定好有電影感。", delta: 7, mood: "shy", response: "下次我放工唔趕住走，我哋一齊喺中環慢步啦！" }, { text: "舊香港建築保育得幾靚，好值得欣賞。", delta: 5, mood: "happy", response: "係呀，每次行過都覺得好優雅。" }, { text: "行完早啲返去啦，聽日仲要返工。", delta: -1, mood: "sad", response: "嗯，知道喇。" }] },
      { prompt: "突然好掛住你嘅聲音，不過又驚打電話會阻住你做嘢...", replies: [{ text: "點會阻住我！你幾時想傾電話都可以隨時打嚟！", delta: 8, mood: "shy", response: "真係？咁我今晚返到元朗打畀你講晚安！" }, { text: "我剛剛好忙完，隨時可以陪你傾計。", delta: 6, mood: "happy", response: "太好喇，聽到你咁講好安心。" }, { text: "傳文字訊息咪一樣囉。", delta: -3, mood: "sad", response: "哦...唔好意思打擾你喇。" }] },
      { prompt: "今日喺公司收到份意外驚喜——舊客寄咗盒瑞士朱古力多謝我！", replies: [{ text: "你用心幫人，人哋自然感受得到！恭喜你！", delta: 6, mood: "happy", response: "多謝你！我留返幾粒最特別嘅口味下次畀你試！" }, { text: "高級朱古力配紅茶，完美下午茶！", delta: 5, mood: "happy", response: "你越來越了解我嘅口味喇！" }, { text: "小心食太多朱古力會蛀牙。", delta: -1, mood: "sad", response: "我唔會一次過食晒㗎啦..." }] },
      { prompt: "週末想去行下香港藝術館，聽講最近有個法國印象派畫展。", replies: [{ text: "我對莫內同印象派都好有興趣，不如我哋一齊去睇？", delta: 7, mood: "happy", response: "好呀！睇完畫展仲可以去尖沙咀海旁飲杯嘢！" }, { text: "睇畫展好陶冶性情，祝你行得開心！", delta: 4, mood: "happy", response: "嗯，如果有人陪一齊討論就更好啦。" }, { text: "藝術品我都睇唔明。", delta: -2, mood: "sad", response: "唔使刻意去明，感受色彩同光影就夠㗎啦。" }] },
      { prompt: "剛才喺屋企整理衣櫃，發現好多衫都係深藍色或者米白色，係咪太沉悶？", replies: [{ text: "完全唔會！呢種知性優雅風最襯你，百看不厭！", delta: 7, mood: "shy", response: "多謝你！咁我更有信心維持自己嘅風格喇。" }, { text: "間中配條鮮色絲巾或者飾物就已經好亮眼。", delta: 5, mood: "happy", response: "好建議！你嘅時尚觸覺好唔錯喎。" }, { text: "的確係有啲似返工制服。", delta: -3, mood: "angry", response: "喂！我啲私服好用心襯㗎！" }] },
      { prompt: "夜晚喺元朗公園百鳥塔附近散步，原來新界夜晚都可以見到星星。", replies: [{ text: "炮台山太多燈光睇唔到星，下次我要入元朗同你一齊睇星空！", delta: 7, mood: "shy", response: "好呀！我帶你去最好嘅位置睇星！" }, { text: "繁忙都市生活入面仲睇到星空，好珍貴。", delta: 5, mood: "happy", response: "係呀，望住星空覺得所有煩惱都好渺小。" }, { text: "夜晚去公園唔驚黑咩？", delta: 1, mood: "sad", response: "有街燈嘅，好安全。" }] },
      { prompt: "如果有一日唔使再返工，你最想同我做啲咩？", replies: [{ text: "朝早慢慢飲杯茶，下午去海邊散步，夜晚一齊聽黑膠唱片。", delta: 8, mood: "shy", response: "你簡直講中晒我夢想中嘅完美一日..." }, { text: "去一次長途旅行，唔使再趕屯馬線同港島線！", delta: 7, mood: "happy", response: "哈哈，唔使再計車程嘅旅行太正喇！" }, { text: "喺屋企瞓足廿四個鐘先算。", delta: 0, mood: "sad", response: "哈哈，你真係好攰喎。" }] },
      { prompt: "多謝你一直無嫌我住元朗遠，每次見完你返屋企，條路都好似變短咗。", replies: [{ text: "因為有你喺元朗，嗰度對我嚟講係香港最溫暖嘅地方。", delta: 9, mood: "shy", response: "（眼眶泛淚又笑住）你真係...令我完全淪陷喇。" }, { text: "只要見到你開心，搭幾遠車都值得！", delta: 7, mood: "happy", response: "有你呢份心意，我覺得自己好幸福。" }, { text: "習慣咗搭車就唔覺遠啦。", delta: 1, mood: "sad", response: "嗯，多謝你肯配合我。" }] }
    ],

    sum: [
      { prompt: "今日新出爐咗一隻海藍色嘅陶瓷杯，忍唔住影低想第一個畀你睇！", replies: [{ text: "好靚呀！不如留返隻畀我，下次入長洲用佢飲你沖嘅咖啡？", delta: 7, mood: "shy", response: "哈哈，預咗留畀你啦！快啲揀日搭船入嚟！" }, { text: "你手藝越嚟越好，一定好多人搶購！", delta: 5, mood: "happy", response: "多謝誇獎～有你支持我更有動力！" }, { text: "睇落幾特別，賣幾錢一隻？", delta: -1, mood: "sad", response: "唔係賣嘅啦，純粹想同你分享啫～" }] },
      { prompt: "今晚中環出面好似有海霧，坐渡輪返長洲感覺好似進入咗動畫世界咁～", replies: [{ text: "好想同你一齊坐喺甲板吹海風，睇住維港燈火慢慢變細。", delta: 7, mood: "shy", response: "天呀，呢個畫面好浪漫！下次一定要一齊搭船！" }, { text: "船程搖唔搖？小心唔好吹親凍親。", delta: 5, mood: "happy", response: "今日好平靜呀，多謝你擔心我！" }, { text: "日日搭船出市區會唔會好唔方便？", delta: -2, mood: "sad", response: "習慣咗就覺得搭船係放空嘅好時間嚟㗎！" }] },
      { prompt: "星期一舖頭休息，諗緊去邊度影菲林相好，你有冇推介？", replies: [{ text: "不如我做你嘅專屬導遊兼助手，陪你周圍影？", delta: 7, mood: "happy", response: "好呀好呀！有人陪住影相一定好玩十倍！" }, { text: "西九海濱或者炮台山油街實現都好啱影相。", delta: 5, mood: "happy", response: "油街實現喺你屋企附近喎，下次去行下！" }, { text: "喺長洲影都夠靚啦，唔使特登出嚟。", delta: -2, mood: "angry", response: "我都想睇下唔同地方嘅風景嘛！" }] },
      { prompt: "今日咖啡店嚟咗隻橘貓喺門口曬太陽，成個下晝都唔肯走，超可愛！", replies: [{ text: "佢一定係聞到你沖嘅咖啡香，仲感受到你份溫柔！", delta: 7, mood: "shy", response: "嘻嘻，佢仲蹭我褲腳添，下次你入嚟介紹佢畀你識！" }, { text: "長洲啲街貓真係好寫意，好治癒！", delta: 5, mood: "happy", response: "係呀，呢度嘅貓貓都係小島居民嚟㗎！" }, { text: "小心啲貓毛飛入客啲咖啡度喎。", delta: -2, mood: "angry", response: "佢喺舖頭出面張木凳曬太陽咋，我好注重衛生㗎！" }] },
      { prompt: "試緊研發冬季限定飲品：海鹽焦糖焙茶鮮奶，唔知客會唔會鍾意？", replies: [{ text: "聽個名已經流晒口水！我報名做第一位試飲員！", delta: 7, mood: "happy", response: "成交！下次你入長洲免費請你飲大杯裝！" }, { text: "海鹽元素好配合長洲海島主題，好有創意！", delta: 6, mood: "happy", response: "你即刻 Get 到我嘅靈感來源！太懂我喇！" }, { text: "咁甜飲得多會肥喎。", delta: -3, mood: "angry", response: "我整嘅係微糖健康版嚟㗎，唔試就走寶！" }] },
      { prompt: "啱啱去沖洗咗上個月影嘅一卷 Kodak 菲林，色調暖到好似電影咁！", replies: [{ text: "菲林那種等洗相嘅期待感，就好似我期待每次同你見面一樣。", delta: 8, mood: "shy", response: "（面紅耳赤）喂呀！你講到我心都跳出嚟喇！" }, { text: "好想快啲睇下你影嘅作品！", delta: 5, mood: "happy", response: "下次見面帶晒啲實體相出嚟畀你慢慢揀！" }, { text: "依家手機濾鏡都做到差唔多效果啦。", delta: -2, mood: "angry", response: "菲林嘅顆粒感同真實光影係濾鏡扮唔到㗎！" }] },
      { prompt: "今日長洲北帝廟前面有班小朋友放風箏，笑聲傳到成條街都係～", replies: [{ text: "長洲嗰種單純快樂嘅氣氛，同你嘅性格好似！", delta: 7, mood: "shy", response: "被你咁讚，我覺得自己永遠都唔會變老！" }, { text: "聽落好輕鬆，好想週末快啲入嚟唞下氣。", delta: 5, mood: "happy", response: "隨時歡迎你逃離市區入嚟充電！" }, { text: "放風箏最怕條線卡住喺電線度。", delta: -1, mood: "sad", response: "哈哈，你好似特別擔心安全問題喎。" }] },
      { prompt: "整陶藝拉坯嗰陣唔小心手震，整歪咗隻碟，搞到成手都係泥漿！", replies: [{ text: "歪少少先係獨一無二嘅手作靈魂！整好送畀我得唔得？", delta: 7, mood: "shy", response: "真係唔介意佢歪歪哋？咁我喺碟底刻個小記號送畀你！" }, { text: "整完手好乾，記得搽多啲護手霜呀！", delta: 6, mood: "happy", response: "你好細心呀，我即刻搽返先！" }, { text: "拉坯都要集中精神，係咪掛住諗嘢呀？", delta: 3, mood: "shy", response: "哎呀...唔通畀你發現咗我掛住諗起你？！" }] },
      { prompt: "今日喺中環五號碼頭衝閘上高速船，差十秒就關閘，好險！", replies: [{ text: "好驚險！下次唔好跑咁急，跌親我會好心痛！", delta: 7, mood: "shy", response: "知道啦～以後我預早五分鐘去碼頭等！" }, { text: "趕船係每個長洲人嘅必經技能哈哈！", delta: 5, mood: "happy", response: "無錯！我短跑速度就係靠五號碼頭練出嚟嘅！" }, { text: "咪搭下班普通船囉，跑咩鬼。", delta: -2, mood: "angry", response: "普通船要等好耐㗎嘛！" }] },
      { prompt: "長洲東灣今晚潮退，喺沙灘行下執到幾塊被海浪磨圓嘅海玻璃！", replies: [{ text: "海玻璃好似大海送嘅寶石，下次我同你一齊去沙灘尋寶！", delta: 7, mood: "happy", response: "好呀！執返嚟仲可以鑲做吊墜！" }, { text: "大自然嘅力量真係好神奇，好靚！", delta: 5, mood: "happy", response: "係呀，我儲咗成個玻璃樽咁多！" }, { text: "沙灘執玻璃小心割親手呀。", delta: 2, mood: "happy", response: "放心，海玻璃啲邊緣全部被海水磨到好圓滑㗎！" }] },
      { prompt: "今日舖頭突然嚟咗一團十幾個遊客，忙到連午飯都未得閒食...", replies: [{ text: "辛苦晒老闆娘！快啲食返碗熱嘢，下次我入嚟幫你做一日免費店員！", delta: 7, mood: "happy", response: "真係？咁我畀最高級嘅員工福利——無限量免費咖啡同甜品！" }, { text: "生意興隆係好事，不過身體最緊要，唔好餓壞個胃！", delta: 6, mood: "shy", response: "多謝你關心我，啱啱已經食咗碗大魚蛋河粉啦！" }, { text: "咁多客賺大錢啦！", delta: -1, mood: "sad", response: "小本經營啫，純粹做到手軟..." }] },
      { prompt: "今晚試整咗手工無花果果醬，成間廚房都香噴噴！", replies: [{ text: "你整嘅果醬配多士一定係人間美味，好想試！", delta: 6, mood: "happy", response: "留咗一小樽畀你啦，下次見面帶出嚟！" }, { text: "長洲慢活生活真係好有溫度，好羨慕你。", delta: 5, mood: "happy", response: "只要你肯入嚟，隨時都可以一齊享受呢份慢活！" }, { text: "自己整果醬好花時間喎。", delta: -2, mood: "sad", response: "慢工出細貨先好食㗎嘛。" }] },
      { prompt: "喺北眺亭睇日落嗰陣，見到成個長洲同遠處嘅大嶼山，個心好開闊。", replies: [{ text: "有你喺身邊嘅風景，無論去到邊都係最靚嘅。", delta: 8, mood: "shy", response: "喂呀，唔准咁突然講情話啦！（心心眼）" }, { text: "下次入長洲，你帶我行上去北眺亭睇日落好嗎？", delta: 6, mood: "happy", response: "一言為定！上山只需十幾分鐘，風景無敵！" }, { text: "行上山會唔會好多樓梯好攰？", delta: -1, mood: "sad", response: "唔算辛苦啦，行慢少少好快到。" }] },
      { prompt: "今日聽到一首好輕快嘅日系民謠，覺得好適合喺咖啡店循環播放。", replies: [{ text: "介紹畀我聽吖！我返工搭車嗰陣聽，當自己喺你間舖頭坐緊！", delta: 7, mood: "shy", response: "哈哈即刻傳歌名畀你！閉上眼就好似聞到咖啡香！" }, { text: "你間舖頭嘅音樂品味一直都咁治癒。", delta: 5, mood: "happy", response: "多謝你，我都花咗好多心思揀歌㗎！" }, { text: "播太多民謠客會唔會坐太耐唔走？", delta: -2, mood: "angry", response: "我開咖啡店就係想客人舒服咁坐耐啲㗎嘛！" }] },
      { prompt: "買咗件米色粗針織外套，著上身好似被棉花糖包住咁暖！", replies: [{ text: "聽落超可愛！下次見面記住著畀我睇！", delta: 7, mood: "shy", response: "好呀，到時唔准話我著到似雪人呀！" }, { text: "海邊大風，著厚少少外套啱晒！", delta: 5, mood: "happy", response: "係呀，夜晚返碼頭吹風就唔會凍親。" }, { text: "粗針織好易勾到線㗎。", delta: -1, mood: "sad", response: "我會小心啲著嘅啦。" }] },
      { prompt: "有時候見到市區啲人行路急趕到好似賽跑，我就更感恩可以住喺長洲。", replies: [{ text: "同你相處之後，我都學識咗喺忙碌之中放慢腳步。", delta: 7, mood: "shy", response: "聽到你咁講我好開心！原來我可以帶畀你一份平靜。" }, { text: "香港就係咁神奇，半個鐘船程就係兩個世界。", delta: 5, mood: "happy", response: "無錯！所以我成日話長洲係香港嘅後花園。" }, { text: "市區返工無辦法，唔行快啲會遲到。", delta: 0, mood: "sad", response: "都係嘅，辛苦晒喺市區打拼嘅你！" }] },
      { prompt: "今日喺張保仔洞附近幫一對外國情侶影合照，佢哋仲讚我影得似明信片！", replies: [{ text: "你本身就係攝影達人！下次輪到我幫你影一輯長洲寫真！", delta: 7, mood: "shy", response: "好呀！咁我要預備幾套靚衫等你幫我影！" }, { text: "熱心助人又影相靚，你係長洲最佳旅遊大使！", delta: 5, mood: "happy", response: "哈哈，可以幫到遊客我都好有滿足感！" }, { text: "張保仔洞入面又黑又窄，我唔係好敢入。", delta: 2, mood: "happy", response: "唔使驚，下次我拖住你一齊行入去！" }] },
      { prompt: "夜晚喺露台聽住海浪拍岸聲，突然好想同你一齊食宵夜。", replies: [{ text: "雖然依家隔住個維港，但我可以開住語音陪你一齊食宵夜！", delta: 7, mood: "shy", response: "呢個主意超正！等我整返碗熱辣辣公仔麵先！" }, { text: "聽住海浪聲食嘢一定特別有風味！", delta: 5, mood: "happy", response: "係呀，可惜你唔喺長洲，唔係就叫埋你！" }, { text: "太夜食宵夜對胃唔好呀。", delta: -2, mood: "sad", response: "好吧，咁我飲杯熱牛奶算喇。" }] },
      { prompt: "今日有位熟客婆婆送咗一袋自己種嘅番薯畀我，好暖心！", replies: [{ text: "因為你平時對街坊咁好，所以人人都錫你！", delta: 7, mood: "happy", response: "小島人情味真係好珍貴，下次烤番薯畀你食！" }, { text: "自家種嘅番薯一定特別甜！", delta: 5, mood: "happy", response: "係呀，陣間即刻用焗爐焗嚟食！" }, { text: "番薯食多會放屁喎哈哈。", delta: -2, mood: "angry", response: "喂呀，好無禮貌呀你！" }] },
      { prompt: "最近想學沖拉花天鵝圖案，練習咗十杯終於似返少少樣！", replies: [{ text: "好想飲你親手拉嘅天鵝 Latte，我一定唔捨得飲落肚！", delta: 7, mood: "shy", response: "唔飲凍咗就唔好飲㗎啦！下次專登拉杯最靚嘅畀你！" }, { text: "你有毅力又肯鑽研，好快就變拉花大師！", delta: 5, mood: "happy", response: "多謝你鼓勵，繼續練多幾杯！" }, { text: "飲落肚都係一樣味啫。", delta: -3, mood: "angry", response: "拉花係咖啡師嘅心意同藝術嚟㗎嘛！" }] },
      { prompt: "今日落咗場太陽雨，長洲上空出現咗一條超清晰嘅雙彩虹！", replies: [{ text: "見到彩虹聽講會行好運，我嘅好運就係認識咗你！", delta: 8, mood: "shy", response: "（笑到見牙唔見眼）你今日把口抹咗蜜糖呀？" }, { text: "好幸運！希望呢份好運帶畀我哋兩個！", delta: 6, mood: "happy", response: "一定會嘅！我即刻許咗個秘密願望添！" }, { text: "太陽雨出街好狼狽，唔知開唔開遮好。", delta: -1, mood: "sad", response: "哈哈，你真係好務實喎。" }] },
      { prompt: "打算喺咖啡店角落設一個「交換書架」，你會推薦擺邊本書好？", replies: [{ text: "擺一本旅行散文集，等每位嚟長洲嘅人都感受到自由！", delta: 7, mood: "happy", response: "超正嘅提議！我將你推薦嗰本放喺最當眼位！" }, { text: "不如我下次帶幾本我最愛嘅書入嚟捐畀你？", delta: 6, mood: "shy", response: "好呀！咁我個書架就有屬於你嘅角落喇！" }, { text: "依家啲人都淨係睇電話，無人睇紙本書啦。", delta: -2, mood: "angry", response: "嚟我舖頭嘅客好多都鍾意一邊飲咖啡一邊睇書㗎！" }] },
      { prompt: "今日坐渡輪嗰陣喺普通船露天位睇住夕陽，唔知點解好想你喺隔籬。", replies: [{ text: "下次你出市區定返長洲，我陪你坐普通船慢慢睇晒成個夕陽！", delta: 8, mood: "shy", response: "真係？有你陪我，坐普通船一啲都唔覺得慢！" }, { text: "普通船露天甲板吹海風真係香港獨有體驗。", delta: 5, mood: "happy", response: "係呀，好希望下次可以同你一齊坐！" }, { text: "露天位有時會噴到少少海浪濕身㗎。", delta: 0, mood: "sad", response: "坐入少少就唔會啦。" }] },
      { prompt: "週末唔小心睡過頭，差啲遲到開舖，刷牙都用咗光速！", replies: [{ text: "哈哈好可愛！以後洗唔洗我每日朝早做你嘅專屬 Morning Call？", delta: 7, mood: "shy", response: "唔准笑我！但...如果你肯叫我起身，我都唔會反對嘅～" }, { text: "平時企舖頭咁辛苦，偶爾瞓多陣都應該嘅。", delta: 5, mood: "happy", response: "多謝你體諒，好彩準時十點拉到閘！" }, { text: "做老闆都遲到，會失信於客喎。", delta: -3, mood: "angry", response: "我無遲到呀！係『差啲』啫！" }] },
      { prompt: "長洲大魚蛋同芒果糯米糍，如果只能二選一，你會揀邊樣？", replies: [{ text: "我兩個都唔揀，我揀同你一齊分享兩樣各一半！", delta: 8, mood: "shy", response: "太犯規喇呢個答案！好，下次我哋一人一半！" }, { text: "芒果糯米糍！甜甜哋好似同你約會咁開心。", delta: 6, mood: "happy", response: "識揀！長洲即包糯米糍真係無得輸！" }, { text: "大魚蛋啦，辣汁夠惹味。", delta: 4, mood: "happy", response: "爽快！下次買串超大粒請你食！" }] },
      { prompt: "今日清理陶藝窯爐嗰陣搵返幾個月前整嘅小海星擺設，好懷念。", replies: [{ text: "你每一件手作都裝滿溫度，好似你本人一樣。", delta: 7, mood: "shy", response: "被你讚到我都唔好意思繼續整嘢喇！" }, { text: "擺喺收銀枱隔離一定好搶眼！", delta: 5, mood: "happy", response: "好主意，即刻幫佢搵個靚位！" }, { text: "唔用就收埋啦，擺太多會積塵。", delta: -2, mood: "sad", response: "我會成日抹㗎嘛..." }] },
      { prompt: "聽講炮台山有間開到好夜嘅糖水舖，你平時收工會唔會去食？", replies: [{ text: "會呀！下次你出市區我帶你去食，食完再送你去碼頭！", delta: 7, mood: "happy", response: "太好喇！我想食芝麻糊溝合桃露！" }, { text: "有間老字號幾好食，原來你都有留意炮台山美食！", delta: 5, mood: "shy", response: "因為你住喺嗰度嘛，自然會留意多咗..." }, { text: "好少食宵夜，怕肥。", delta: -1, mood: "sad", response: "咁我都係唔好引誘你喇哈哈。" }] },
      { prompt: "今日收到朋友寄嚟嘅沖繩明信片，好想去海島旅行呀！", replies: [{ text: "將來一齊去沖繩睇珊瑚海，再影晒幾十卷菲林相！", delta: 8, mood: "shy", response: "天呀！同你去沖繩一定係世上最正嘅旅行！" }, { text: "你住喺長洲本身就已經係海島生活專家啦！", delta: 5, mood: "happy", response: "哈哈，但都想睇下唔同顏色嘅大海嘛！" }, { text: "旺季去日本好貴呀。", delta: -2, mood: "sad", response: "揀淡季去咪得囉，唔好咁快潑冷水嘛。" }] },
      { prompt: "如果有一日我間咖啡店開分店開到嚟炮台山，你會唔會日日嚟幫襯？", replies: [{ text: "梗係日日嚟！唔單止幫襯，仲要承包每日接老闆娘放工！", delta: 8, mood: "shy", response: "（臉紅到耳根）咁我真係要認真考慮下呢個計劃喇！" }, { text: "我一定做你嘅頭號 VIP 兼宣傳大使！", delta: 6, mood: "happy", response: "哈哈多謝你！有你撐場一定唔怕無客！" }, { text: "炮台山舖租貴過長洲幾倍，會蝕本㗎。", delta: -2, mood: "angry", response: "我講下夢想啫，唔使即刻幫我計數呀！" }] },
      { prompt: "同你認識咗咁耐，我覺得每次望向維港方向，都會諗起住喺炮台山嘅你。", replies: [{ text: "我喺炮台山望住個海，諗起嘅都係長洲海邊嘅你。", delta: 9, mood: "shy", response: "（開心到喺房轉圈）原來隔住個海，我哋嘅心係連埋一齊嘅！" }, { text: "好開心成為你日常嘅一部分，以後都想一直陪住你！", delta: 7, mood: "happy", response: "嗯！呢個冬天因為有你，特別溫暖！" }, { text: "望海可以保護視力，多啲望下好呀。", delta: -3, mood: "angry", response: "你真係唔解風情呀大笨蛋！" }] }
    ]
  }
};
