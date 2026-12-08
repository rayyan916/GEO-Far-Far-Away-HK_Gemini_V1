// 《緣路山旮旯》核心遊戲資料庫（香港真實座標、12種職業、3位女主角、禮物與交通）

const GAME_DATA = {
  // 經查證之香港真實經緯度座標 (Wikipedia / GeoNames / Wikidata)
  LOCATIONS: {
    fortress_hill: { id: "fortress_hill", name: "炮台山", en: "Fortress Hill", coords: [22.2881, 114.1936], type: "home", desc: "你的炮台山寓所，港島線出發點" },
    tko: { id: "tko", name: "將軍澳", en: "Tseung Kwan O", coords: [22.3043, 114.2494], type: "girl", girlId: "ching", desc: "林知晴的居所・海濱長廊與新市鎮" },
    yuen_long: { id: "yuen_long", name: "元朗", en: "Yuen Long", coords: [22.4456, 114.0222], type: "girl", girlId: "yannes", desc: "蘇雅妍的居所・大西北美食與單車徑" },
    cheung_chau: { id: "cheung_chau", name: "長洲", en: "Cheung Chau", coords: [22.2106, 114.0289], type: "girl", girlId: "sum", desc: "陳海澄的居所・需由中環五號碼頭乘渡輪前往" },
    causeway_bay: { id: "causeway_bay", name: "銅鑼灣", en: "Causeway Bay", coords: [22.2801, 114.1840], type: "venue", desc: "繁華購物與精品咖啡約會熱點" },
    tsim_sha_tsui: { id: "tsim_sha_tsui", name: "尖沙咀", en: "Tsim Sha Tsui", coords: [22.2939, 114.1711], type: "venue", desc: "維港海旁、藝術館與浪漫夜景" },
    central_pier: { id: "central_pier", name: "中環碼頭", en: "Central Ferry Piers", coords: [22.2872, 114.1592], type: "venue", desc: "往返長洲必經之地，亦適合黃昏散步" },
    west_kowloon: { id: "west_kowloon", name: "西九文化區", en: "West Kowloon", coords: [22.3010, 114.1550], type: "venue", desc: "M+ 博物館與草地海景日落" }
  },

  // 12 種玩家職業（不同工時、收入、疲勞、休假與開局積蓄）
  PROFESSIONS: [
    { id: "doctor", name: "公立醫院醫生", icon: "🩺", scheduleType: "長工時輪班", shiftStart: 8, shiftEnd: 20, dailyPay: 2600, startMoney: 12000, fatigueCost: 38, daysOff: [0], desc: "收入極高但工時長、極易疲勞，每週只有星期日休假。" },
    { id: "engineer", name: "土木工程師", icon: "🏗️", scheduleType: "朝九晚七", shiftStart: 9, shiftEnd: 19, dailyPay: 1750, startMoney: 8500, fatigueCost: 26, daysOff: [0, 6], desc: "週末雙休、收入穩健，平衡拍拖與事業的好選擇。" },
    { id: "lawyer", name: "執業律師", icon: "⚖️", scheduleType: "高壓加班", shiftStart: 9, shiftEnd: 20, dailyPay: 2450, startMoney: 11000, fatigueCost: 34, daysOff: [0, 6], desc: "週末放假兼財力雄厚，送名貴禮物或搭的士毫無壓力。" },
    { id: "teacher", name: "中學教師", icon: "📚", scheduleType: "朝八晚五", shiftStart: 8, shiftEnd: 17, dailyPay: 1550, startMoney: 7500, fatigueCost: 24, daysOff: [0, 6], desc: "放工時間早兼有週末假期，極適合平日黃昏約會。" },
    { id: "chef", name: "酒店廚師", icon: "👨‍🍳", scheduleType: "午晚市輪班", shiftStart: 11, shiftEnd: 21, dailyPay: 1150, startMoney: 5500, fatigueCost: 32, daysOff: [2], desc: "星期二放假，平日早上可抽空約長洲店主，但晚市忙。" },
    { id: "delivery", name: "外賣步兵／車手", icon: "🛵", scheduleType: "彈性午晚更", shiftStart: 11, shiftEnd: 19, dailyPay: 820, startMoney: 3800, fatigueCost: 30, daysOff: [1, 3], desc: "收入較緊絀需精打細算車費，但星期一、三放假夠彈性。" },
    { id: "police", name: "前線警務人員", icon: "👮", scheduleType: "輪班更表", shiftStart: 8, shiftEnd: 18, dailyPay: 1500, startMoney: 7200, fatigueCost: 30, daysOff: [3, 4], desc: "平日週三、四輪休，避開人潮去長洲與元朗特別舒服。" },
    { id: "firefighter", name: "消防員", icon: "🚒", scheduleType: "高體力輪更", shiftStart: 9, shiftEnd: 20, dailyPay: 1600, startMoney: 7500, fatigueCost: 35, daysOff: [1, 4, 6], desc: "休假日數多（週一、四、六），但當值日體力消耗極大。" },
    { id: "merchant", name: "貿易商人", icon: "💼", scheduleType: "彈性商務", shiftStart: 10, shiftEnd: 18, dailyPay: 2200, startMoney: 13000, fatigueCost: 22, daysOff: [0, 6], desc: "資金充裕且工時相對鬆動，適合進攻遠距離高消費路線。" },
    { id: "photographer", name: "自由攝影師", icon: "📷", scheduleType: "外拍彈性", shiftStart: 10, shiftEnd: 17, dailyPay: 1180, startMoney: 5200, fatigueCost: 20, daysOff: [1, 2], desc: "工時短、疲勞低，週一、二休假，跟藝術系女生特別投契。" },
    { id: "pilot", name: "民航飛機師", icon: "✈️", scheduleType: "航班排班", shiftStart: 7, shiftEnd: 18, dailyPay: 2900, startMoney: 15000, fatigueCost: 36, daysOff: [2, 5], desc: "全場最高薪！週二、五休假，但早更起飛要極度注意疲勞度。" },
    { id: "freelancer", name: "斜槓自由工作者", icon: "💻", scheduleType: "居家彈性", shiftStart: 10, shiftEnd: 16, dailyPay: 950, startMoney: 4800, fatigueCost: 16, daysOff: [0, 3, 5], desc: "全場最低疲勞、最多空閒時間，但銀彈有限要靠真心取勝。" }
  ],

  // 12 款香港約會禮物
  GIFTS: [
    { id: "coffee_beans", name: "精品手沖咖啡豆", price: 240, icon: "☕", desc: "單品衣索比亞淺焙豆，香氣清新。", likes: { ching: 12, yannes: 5, sum: 9 } },
    { id: "candle", name: "北歐設計香薰蠟燭", price: 360, icon: "🕯️", desc: "木質雪松調，極具空間美感。", likes: { ching: 14, yannes: 8, sum: 6 } },
    { id: "arch_book", name: "日系建築攝影集", price: 420, icon: "📖", desc: "精裝限量版，收錄東京與香港空間美學。", likes: { ching: 16, yannes: 5, sum: 7 } },
    { id: "silver_ring", name: "極簡純銀手鐲", price: 780, icon: "💍", desc: "低調俐落線條，設計師最愛。", likes: { ching: 18, yannes: 12, sum: 8 } },
    { id: "english_tea", name: "高級英式紅茶禮盒", price: 280, icon: "🫖", desc: "伯爵茶配骨瓷茶濾，優雅迷人。", likes: { ching: 6, yannes: 13, sum: 7 } },
    { id: "macaron", name: "法式手工馬卡龍", price: 260, icon: "🧁", desc: "中環名店出品，減糖玫瑰覆盆子味。", likes: { ching: 6, yannes: 12, sum: 8 } },
    { id: "silk_scarf", name: "真絲印花頸巾", price: 680, icon: "🧣", desc: "秋冬配搭大褸一流，質感柔滑。", likes: { ching: 9, yannes: 17, sum: 6 } },
    { id: "vinyl", name: "經典爵士黑膠唱片", price: 540, icon: "💿", desc: "溫暖類比音色，下班放鬆必備。", likes: { ching: 8, yannes: 15, sum: 9 } },
    { id: "ceramic_cup", name: "日本職人手造陶瓷杯", price: 320, icon: "🏺", desc: "粗陶釉色溫潤，獨一無二。", likes: { ching: 9, yannes: 6, sum: 16 } },
    { id: "film_roll", name: "復古 35mm 菲林底片組", price: 220, icon: "🎞️", desc: "三卷日系色調底片，記錄小島日落。", likes: { ching: 7, yannes: 5, sum: 14 } },
    { id: "jam", name: "手工無花果果醬", price: 150, icon: "🍯", desc: "本地小農製作，配鬆餅一流。", likes: { ching: 5, yannes: 6, sum: 12 } },
    { id: "ocean_bracelet", name: "海藍寶石細手鍊", price: 620, icon: "🐚", desc: "在陽光下泛起長洲海水般的微光。", likes: { ching: 7, yannes: 10, sum: 18 } }
  ],

  // 三位女主角詳細設定
  HEROINES: {
    ching: {
      id: "ching",
      name: "林知晴",
      nick: "知晴",
      districtId: "tko",
      districtName: "將軍澳",
      job: "建築／室內設計師",
      img: "assets/girl_ching.jpg",
      themeColor: "#2b8a9c",
      daysOff: [0, 6], // 週六日休假
      freeEveningStart: 19,
      personality: "獨立理智、重視美感與細節，表面冷靜但熟絡後非常細心。",
      favoriteHint: "精品咖啡豆、香薰蠟燭、建築攝影集、極簡銀飾",
      weddingIntro: "「你好，我係林知晴，係新娘嘅大學同學，平時做室內設計。你住炮台山？我都住港島線過海嘅將軍澳呀，有機會一齊飲杯手沖咖啡！」",
      dateSpots: [
        { id: "causeway_bay", name: "銅鑼灣・設計書店與咖啡館", minAffection: 0, cost: 280, duration: 2 },
        { id: "west_kowloon", name: "西九文化區・M+ 建築展覽", minAffection: 25, cost: 340, duration: 3 },
        { id: "tko", name: "將軍澳・跨灣大橋海濱黃昏散步", minAffection: 45, cost: 180, duration: 3 }
      ],
      smsTopics: [
        {
          prompt: "今日改咗五次平面圖，終於收工啦！你今日忙唔忙？",
          replies: [
            { text: "辛苦晒！不如週末搵間靜靜哋嘅 Cafe 幫你叉電？", delta: 6, response: "你真係識揀時候講呢句～好呀，我好期待！" },
            { text: "設計師咁有才華，客戶一定好滿意！", delta: 4, response: "多謝你讚我，雖然改到眼都花，但有人明白感覺好好。" },
            { text: "做設計係咁㗎啦，早啲瞓啦。", delta: 1, response: "嗯，咁我都早啲休息喇，晚安。" }
          ]
        },
        {
          prompt: "剛才喺將軍澳海濱跑步，今晚海風好舒服，突然諗起你。",
          replies: [
            { text: "下次叫埋我吖，我由炮台山過海好快啫！", delta: 7, response: "哈哈，你講㗎！下次我帶你行跨灣大橋睇夜景。" },
            { text: "夜跑記得注意安全，著多件風褸。", delta: 5, response: "收到～好少人會咁細心提我。" },
            { text: "將軍澳會唔會好大風好凍？", delta: 2, response: "有少少啦，不過跑起上嚟就唔覺。" }
          ]
        },
        {
          prompt: "最近睇中咗本日本建築攝影集，但誠品賣斷咗貨...",
          replies: [
            { text: "交畀我幫你周圍搵搵，有消息即刻話你知！", delta: 6, response: "真係？你咁上心我會唔好意思㗎～" },
            { text: "網購應該會有，我可以幫你睇睇。", delta: 4, response: "好呀，多謝你！" },
            { text: "電子版都一樣睇到啫。", delta: 0, response: "紙本書嘅質感同裝幀完全唔同㗎嘛..." }
          ]
        }
      ],
      dateDialogues: [
        {
          q: "其實我一直覺得，兩個人住喺唔同區，願意為對方跨區見面已經好難得。你覺得距離會影響感情嗎？",
          options: [
            { text: "只要係見你，過海定坐車都變成期待嘅一部分。", delta: 9, reply: "（臉微微一紅）你把口幾時變得咁甜㗎...但聽完好開心。" },
            { text: "有港鐵同跨灣橋其實好方便，唔算好遠。", delta: 5, reply: "係呀，將軍澳線直出北角炮台山其實都算順路。" },
            { text: "講真放工已經好攰，太遠的確有啲吃力。", delta: -3, reply: "嗯...我都明白，大家都返工辛苦。" }
          ]
        },
        {
          q: "如果將來有機會設計屬於自己嘅屋企，你最想屋企有邊一個角落？",
          options: [
            { text: "一個可以兩個人一齊沖咖啡、睇海景嘅窗邊位。", delta: 9, reply: "天呀，我心目中嘅理想設計圖都係咁畫㗎！" },
            { text: "一張超大書枱同舒服嘅梳化，放假唔使出街。", delta: 5, reply: "好實用喎，我都可以幫你配返套暖色燈光。" },
            { text: "最緊要交通方便，樓下有地鐵就夠。", delta: 1, reply: "哈哈，好實際嘅香港人諗法。" }
          ]
        },
        {
          q: "今日同你行得好開心，平時返工成日對住冷冰冰嘅 CAD 圖，同你傾計覺得成個人輕鬆晒。",
          options: [
            { text: "以後你壓力大就搵我，我隨時做你嘅樹洞。", delta: 8, reply: "多謝你...我覺得自己愈來愈依賴你喇。" },
            { text: "你工作咁專業，適時放鬆好緊要。", delta: 5, reply: "係呀，多謝你今日陪我。" },
            { text: "其實我都係啱啱先有空出嚟行下。", delta: 0, reply: "哦，原來係咁。" }
          ]
        }
      ],
      escortBonus: 9,
      escortReturnMins: 42,
      escortDialogue: "「多謝你專登送我返將軍澳呀！雖然已經好夜，但喺樓下同你講拜拜，覺得今晚特別溫暖。」",
      confessionSuccess: "「其實由婚禮嗰晚開始，我就一直留意住你。每次你由炮台山過海嚟搵我、送我返將軍澳，我都記喺心入面。情人節快樂——以後嘅日子，一齊設計屬於我哋兩個嘅未來啦！」",
      confessionFriend: "「多謝你對我咁好，同你相處真係好舒服...但對我嚟講，你仲係一個好重要嘅朋友，可唔可以畀多啲時間我？」",
      confessionFail: "「對唔住，我一直只係當你係普通朋友...而且我覺得我哋之間仲未夠了解。」"
    },

    yannes: {
      id: "yannes",
      name: "蘇雅妍",
      nick: "雅妍",
      districtId: "yuen_long",
      districtName: "元朗",
      job: "中環金融分析師",
      img: "assets/girl_yannes.jpg",
      themeColor: "#7c5cbf",
      daysOff: [0, 6],
      freeEveningStart: 20,
      personality: "溫婉大方、品味優雅，每日由元朗長途搭屯馬線返中環，內心渴望被珍惜。",
      favoriteHint: "英式紅茶禮盒、法式馬卡龍、真絲頸巾、經典黑膠唱片",
      weddingIntro: "「你好，我係蘇雅妍，平時喺中環做金融分析。我屋企住喺元朗呀，係咪好似好『山旮旯』呢？哈哈，有機會請你入元朗食糖水！」",
      dateSpots: [
        { id: "tsim_sha_tsui", name: "尖沙咀・維港海景英式下午茶", minAffection: 0, cost: 420, duration: 2 },
        { id: "causeway_bay", name: "銅鑼灣・黑膠唱片行與西餐廳", minAffection: 25, cost: 480, duration: 3 },
        { id: "yuen_long", name: "元朗・大馬路地道甜品與黃昏單車", minAffection: 45, cost: 220, duration: 3 }
      ],
      smsTopics: [
        {
          prompt: "剛才搭屯馬線返元朗塞爆人，企足成個鐘腳都軟埋...",
          replies: [
            { text: "好心痛呀！下次你放工我喺中環等你，一齊食埋飯先返啦。", delta: 7, response: "（心心眼）有你陪住，就算搭幾耐車我都唔覺攰！" },
            { text: "辛苦晒！返到屋企浸下腳、飲杯熱紅茶放鬆下。", delta: 5, response: "好溫柔呀你，多謝關心～" },
            { text: "元朗真係好遠，你有冇諗過搬出市區？", delta: 0, response: "屋企人喺度嘛，我都慣咗嘅..." }
          ]
        },
        {
          prompt: "今日中環收市後落咗場細雨，好掛住一杯熱辣辣嘅伯爵茶。",
          replies: [
            { text: "我知道有間靜謐茶室好啱你，下次週末帶你去！", delta: 6, response: "你真係好懂我品味，一言為定！" },
            { text: "記得帶遮呀，凍親就唔好啦。", delta: 4, response: "放心，袋入面長備縮骨遮～" },
            { text: "飲茶餐廳奶茶都一樣暖胃啦。", delta: 1, response: "哈哈，兩樣唔同風味嚟㗎嘛。" }
          ]
        },
        {
          prompt: "聽講元朗新開咗間好正嘅手工糖水舖，不過一個人去食好似有啲寂寞。",
          replies: [
            { text: "點可以畀你一個人去！快啲約時間，我入元朗陪你食！", delta: 7, response: "真係肯特登入大西北陪我？我會好開心㗎！" },
            { text: "外賣返屋企同屋企人食都幾好。", delta: 3, response: "都係嘅，不過有朋友一齊食開心啲。" },
            { text: "太晚食糖水會唔會易肥？", delta: -2, response: "喂，女仔唔鍾意聽呢句㗎..." }
          ]
        }
      ],
      dateDialogues: [
        {
          q: "好多男仔一聽到我住元朗，約完一次會就唔想再送我返屋企。你會唔會都覺得好麻煩？",
          options: [
            { text: "元朗邊度係山旮旯？有你喺度，搭車都係浪漫嘅旅程。", delta: 10, reply: "（眼眶泛起溫柔笑意）你真係同其他人唔一樣..." },
            { text: "其實搭屯馬線都好順，只要提早計劃就無問題。", delta: 5, reply: "你咁細心又務實，令我覺得好安心。" },
            { text: "老實講，如果超過十一點返炮台山的確有啲趕。", delta: -3, reply: "我都明白嘅，唔會勉強你..." }
          ]
        },
        {
          q: "平時喺中環返工節奏好快，唯獨放假同你行街聽下音樂，先覺得時間真係屬於自己。",
          options: [
            { text: "只要你想慢落嚟，我永遠都願意留時間畀你。", delta: 9, reply: "聽你咁講，我覺得自己好幸福。" },
            { text: "工作同生活要平衡，我哋可以定時出嚟放鬆。", delta: 5, reply: "好呀，有你提醒我唔會再做到唔記得食飯。" },
            { text: "金融業收入高，辛苦少少都值得嘅。", delta: 1, reply: "錢係緊要，但有啲嘢係錢買唔到嘅..." }
          ]
        },
        {
          q: "如果今晚可以揀一首歌代表我哋嘅約會，你會點形容？",
          options: [
            { text: "一首溫暖嘅爵士樂，越聽越令人心動。", delta: 8, reply: "（輕笑）你好識講嘢呀，搞到我心跳加速。" },
            { text: "輕快嘅日系城市流行曲，好舒服自在。", delta: 6, reply: "City Pop 嘅感覺！好配合今晚嘅維港夜景。" },
            { text: "我平時好少聽歌，唔係好識揀。", delta: 1, reply: "唔緊要，下次我帶你聽我收藏嘅黑膠！" }
          ]
        }
      ],
      escortBonus: 12,
      escortReturnMins: 75,
      escortDialogue: "「你竟然真係由市區陪我搭車返到元朗樓下...你返到炮台山一定好夜，返到去即刻報平安，好嗎？今晚我好感動。」",
      confessionSuccess: "「你知唔知，每次見你為咗送我返元朗、自己搭尾班車返炮台山，我已經認定咗你。山旮旯唔緊要，因為你令我覺得無論住得幾遠，都被人放喺心上。我願意做你女朋友！」",
      confessionFriend: "「你真係一個好紳士、好溫柔嘅男仔，但我仲需要少少時間確定自己嘅心意，對唔住...」",
      confessionFail: "「多謝你嘅心意，但可能我哋生活節奏同距離始終差少少，做返朋友會比較適合。」"
    },

    sum: {
      id: "sum",
      name: "陳海澄",
      nick: "海澄",
      districtId: "cheung_chau",
      districtName: "長洲",
      job: "長洲咖啡店店主兼陶藝師",
      img: "assets/girl_sum.jpg",
      themeColor: "#e67e45",
      daysOff: [1], // 星期一休假，平日下午亦可抽空
      freeEveningStart: 17,
      personality: "率真開朗、熱愛慢活與海風，最愛在長洲睇日落、影菲林相與捏陶瓷。",
      favoriteHint: "職人手造陶瓷杯、菲林底片、手工果醬、海藍寶石手鍊",
      weddingIntro: "「哈囉！我係陳海澄，喺長洲開咗間小咖啡店兼教陶藝！雖然要喺中環五號碼頭搭船先入到嚟，但長洲嘅日落同海風係全香港最靚㗎，記住嚟搵我玩呀！」",
      dateSpots: [
        { id: "central_pier", name: "中環碼頭・海濱日落與摩天輪", minAffection: 0, cost: 200, duration: 2 },
        { id: "west_kowloon", name: "西九海濱・草地野餐與菲林街拍", minAffection: 20, cost: 220, duration: 3 },
        { id: "cheung_chau", name: "長洲・東灣睇日落與海邊咖啡手作坊", minAffection: 35, cost: 160, duration: 3 }
      ],
      smsTopics: [
        {
          prompt: "今日新出爐咗一隻海藍色嘅陶瓷杯，忍唔住影低想第一個畀你睇！",
          replies: [
            { text: "好靚呀！不如留返隻畀我，下次入長洲用佢飲你沖嘅咖啡？", delta: 7, response: "哈哈，預咗留畀你啦！快啲揀日搭船入嚟！" },
            { text: "你手藝越嚟越好，一定好多人搶購！", delta: 5, response: "多謝誇獎～有你支持我更有動力！" },
            { text: "睇落幾特別，賣幾錢一隻？", delta: 1, response: "唔係賣嘅啦，純粹想同你分享啫～" }
          ]
        },
        {
          prompt: "今晚中環出面好似有海霧，坐渡輪返長洲感覺好似進入咗動畫世界咁～",
          replies: [
            { text: "好想同你一齊坐喺甲板吹海風，睇住維港燈火慢慢變細。", delta: 7, response: "天呀，呢個畫面好浪漫！下次一定要一齊搭船！" },
            { text: "船程搖唔搖？小心唔好吹親凍親。", delta: 5, response: "今日好平靜呀，多謝你擔心我！" },
            { text: "日日搭船出市區會唔會好唔方便？", delta: 0, response: "習慣咗就覺得搭船係放空嘅好時間嚟㗎！" }
          ]
        },
        {
          prompt: "星期一舖頭休息，諗緊去邊度影菲林相好，你有冇推介？",
          replies: [
            { text: "不如我做你嘅專屬導遊兼助手，陪你周圍影？", delta: 6, response: "好呀好呀！有人陪住影相一定好玩十倍！" },
            { text: "西九海濱或者炮台山油街實現都好啱影相。", delta: 4, response: "油街實現喺你屋企附近喎，下次去行下！" },
            { text: "喺長洲影都夠靚啦，唔使特登出嚟。", delta: 1, response: "長洲我都影咗幾百卷菲林啦哈哈。" }
          ]
        }
      ],
      dateDialogues: [
        {
          q: "每次出市區約會，我都要望住手錶驚趕唔切中環返長洲嘅船...你會唔會覺得同離島女仔拍拖好麻煩？",
          options: [
            { text: "完全唔會！趕唔切船就慢步海旁等下一班，多啲時間陪你仲好。", delta: 10, reply: "（燦爛大笑，臉頰微紅）你講呢句我真係心融咗喇！" },
            { text: "我會幫你睇實船期表，提早去碼頭就唔使趕。", delta: 6, reply: "你好可靠呀，有你喺度我都唔使再睇鐘。" },
            { text: "如果真係搭唔到快船，坐普通船要成個鐘幾係有啲耐。", delta: -3, reply: "係呀...我都知普通船好慢，唔好意思連累你..." }
          ]
        },
        {
          q: "你覺得長洲最吸引你嘅係咩？大魚蛋、芒果糯米糍，定係海風？",
          options: [
            { text: "係喺小島入面，永遠笑得咁燦爛嘅你。", delta: 10, reply: "喂呀！突然咁直球表白，我唔識點反應喇！（害羞）" },
            { text: "係一種離開市區煩囂、令人可以深呼吸嘅慢活節奏。", delta: 6, reply: "你真係感受到長洲嘅靈魂！我好鍾意聽你咁講。" },
            { text: "大魚蛋同平安包囉，好食又抵食！", delta: 2, reply: "哈哈，你真係食貨嚟㗎！" }
          ]
        },
        {
          q: "我用菲林機偷影咗張你嘅側臉，洗出嚟之後你想唔想睇？",
          options: [
            { text: "想呀！但條件係下張相要影我哋兩個嘅合照。", delta: 9, reply: "成交！呢張相我會好好珍藏喺舖頭張牆度。" },
            { text: "唔知影成點，希望冇眨眼啦！", delta: 5, reply: "放心，我捉拍技術一流，影得好自然㗎！" },
            { text: "下次影之前講聲先嘛。", delta: 0, reply: "哎呀，自然嘅表情先最靚㗎嘛。" }
          ]
        }
      ],
      escortBonus: 14,
      escortReturnMins: 95,
      escortDialogue: "「嘩！你竟然陪我搭埋渡輪返長洲碼頭先再搭船走？！你返到炮台山一定已經凌晨...但我真係好感動，呢晚嘅海風我一世都唔會忘記！」",
      confessionSuccess: "「笨蛋！每次見你由炮台山趕去中環五號碼頭，就算要追尾班船都堅持陪我，我早就鍾意咗你啦！情人節快樂——以後長洲嘅每個日落，都要同你一齊睇！」",
      confessionFriend: "「同你一齊玩真係超開心！不過我仲未分清楚係心動定好朋友嘅感覺，我哋繼續一齊飲咖啡影相好唔好？」",
      confessionFail: "「多謝你咁欣賞我，但我覺得我哋嘅緣分仲差少少火候...希望你唔好介意呀。」"
    }
  },

  // 根據目的地計算由炮台山出發的交通工具選項
  getTransportOptions(destId) {
    if (destId === "cheung_chau") {
      return [
        { id: "ferry_normal", name: "港鐵＋中環普通渡輪", icon: "⛴️", cost: 28, mins: 85, fatigue: 14, desc: "最平穩經濟，但連轉車船程約 85 分鐘，要預早出門！" },
        { id: "ferry_fast", name: "港鐵＋中環高速船", icon: "🚤", cost: 48, mins: 58, fatigue: 9, desc: "快船只需 35 分鐘海程，準時赴約首選。" },
        { id: "taxi_fast", name: "的士直達五號碼頭＋高速船", icon: "🚕", cost: 135, mins: 45, fatigue: 4, desc: "極速趕船救星！費用高但最慳力準時。" }
      ];
    }
    if (destId === "yuen_long") {
      return [
        { id: "bus", name: "過海巴士 (968 路線)", icon: "🚌", cost: 26, mins: 78, fatigue: 13, desc: "有位坐較平，但紅隧／西隧有機會遇上車龍。" },
        { id: "mtr", name: "港鐵 (港島線轉屯馬線)", icon: "🚇", cost: 30, mins: 62, fatigue: 10, desc: "時間準確穩定，轉車步行稍遠。" },
        { id: "taxi", name: "紅的直達元朗", icon: "🚕", cost: 340, mins: 42, fatigue: 4, desc: "荷包大出血但絕對唔會遲到，盡顯誠意！" }
      ];
    }
    if (destId === "tko") {
      return [
        { id: "bus", name: "過海巴士 (690/694)", icon: "🚌", cost: 16, mins: 48, fatigue: 9, desc: "車費實惠，經東隧轉將軍澳隧道。" },
        { id: "mtr", name: "港鐵 (北角轉將軍澳線)", icon: "🚇", cost: 14, mins: 28, fatigue: 5, desc: "炮台山出發最順路，快靚正！" },
        { id: "taxi", name: "市區的士直達", icon: "🚕", cost: 125, mins: 20, fatigue: 2, desc: "極速點對點到達，舒適零壓力。" }
      ];
    }
    // 市區地點（銅鑼灣、尖沙咀、中環碼頭、西九文化區）
    const isKowloon = destId === "tsim_sha_tsui" || destId === "west_kowloon";
    return [
      { id: "bus", name: isKowloon ? "過海巴士" : "電車／巴士", icon: "🚌", cost: isKowloon ? 12 : 6, mins: isKowloon ? 38 : 22, fatigue: 6, desc: "悠閒睇街景，價錢最相宜。" },
      { id: "mtr", name: "港鐵 MTR", icon: "🚇", cost: isKowloon ? 13 : 6, mins: isKowloon ? 22 : 12, fatigue: 4, desc: "班次頻密，準時可靠。" },
      { id: "taxi", name: "市區的士", icon: "🚕", cost: isKowloon ? 95 : 48, mins: isKowloon ? 15 : 8, fatigue: 2, desc: "快捷體面，趕時間必備。" }
    ];
  }
};
