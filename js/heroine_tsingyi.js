// 《緣路山旮旯》擴充角色模組：青衣・何芷寧 (ning)

(() => {
  // 1. 新增青衣真實經緯度座標 (Wikipedia: Tsing Yi station)
  GAME_DATA.LOCATIONS.tsing_yi = {
    id: "tsing_yi", name: "青衣", en: "Tsing Yi",
    coords: [22.3584, 114.1070], type: "girl", girlId: "ning",
    desc: "何芷寧的居所・青衣海濱長廊、青衣公園落羽松與青馬大橋日落"
  };

  // 2. 為既有 14 款禮物補上何芷寧的好感偏好，並新增 1 款專屬禮物
  const ningLikes = {
    coffee_beans: 11,
    candle: 10,
    arch_book: 17,
    silver_ring: 11,
    english_tea: 14,
    macaron: 10,
    silk_scarf: 15,
    vinyl: 12,
    ceramic_cup: 12,
    film_roll: 16,
    jam: 9,
    ocean_bracelet: 11,
    italian_wine: 10,
    sport_mist: 8
  };
  GAME_DATA.GIFTS.forEach((g) => {
    if (ningLikes[g.id] !== undefined) g.likes.ning = ningLikes[g.id];
  });
  GAME_DATA.GIFTS.push({
    id: "passport_holder",
    name: "手作真皮旅遊護照套",
    price: 420,
    icon: "✈️",
    desc: "義大利植鞣牛皮燙金壓紋，專為熱愛飛行與古蹟探索的旅人而設。",
    likes: { ching: 10, yannes: 11, sum: 9, elena: 12, kiki: 10, ning: 19 }
  });

  // 3. 擴充由炮台山前往青衣的香港交通選項
  const prevGetTransport = GAME_DATA.getTransportOptions.bind(GAME_DATA);
  GAME_DATA.getTransportOptions = function (destId) {
    if (destId === "tsing_yi") {
      return [
        { id: "bus_ty", name: "過海巴士 948 經西隧直達青衣", icon: "🚌", cost: 19, mins: 54, fatigue: 9, desc: "由港島一程過海直入青衣，上層窗口位仲可以睇到昂船洲大橋海景。" },
        { id: "mtr_ty", name: "港鐵（香港站轉東涌線直達青衣）", icon: "🚇", cost: 17, mins: 35, fatigue: 6, desc: "時間最準確又穩定，出閘已經係青衣城同海濱長廊。" },
        { id: "taxi_ty", name: "市區的士經西隧飛馳青衣", icon: "🚕", cost: 185, mins: 24, fatigue: 3, desc: "跨海直達唔使轉車，廿幾分鐘就見到佢，誠意滿分！" }
      ];
    }
    return prevGetTransport(destId);
  };

  // 4. 新增青衣女主角：何芷寧 (ning)
  GAME_DATA.HEROINES.ning = {
    id: "ning", name: "何芷寧", nick: "芷寧", districtId: "tsing_yi", districtName: "青衣",
    job: "航空公司航線策劃師", themeColor: "#5b6eae", daysOff: [0, 6], freeEveningStart: 19,
    favStat: "intellect",
    img: "assets/girl_ning.jpg",
    expr: {
      default: "assets/girl_ning.jpg",
      happy: "assets/ning_happy.jpg",
      shy: "assets/ning_shy.jpg",
      sad: "assets/ning_sad.jpg",
      angry: "assets/ning_angry.jpg"
    },
    endingImg: "assets/ending_ning.jpg",
    personality: "溫柔獨立、見識廣博的知性旅人，平日穿梭機場與青衣，假日最愛探訪歷史古蹟、賞青衣公園落羽松與睇青馬大橋日落。",
    favoriteHint: "手作真皮旅遊護照套、香港建築畫冊、復古菲林底片、真絲頸巾（超欣賞高「知性談吐」）",
    weddingIntro: "「你好呀，我係何芷寧 Stephanie，喺航空公司做航線策劃，屋企住喺青衣，返機場好方便。平日最鍾意四圍去睇世界古蹟，但講到最令人心安嘅風景，始終係青衣黃昏望住青馬大橋亮燈嗰一刻。有機會過嚟青衣一齊散步呀！」",
    dateSpots: [
      { id: "n1", locId: "tsing_yi", name: "青衣・青衣海濱公園黃昏海風散步", minAffection: 0, cost: 140, duration: 2 },
      { id: "n2", locId: "tsing_yi", name: "青衣・青衣公園人工湖賞秋冬落羽松", minAffection: 0, cost: 120, duration: 2 },
      { id: "n3", locId: "tsing_yi", name: "青衣・青衣城海景餐廳嘆下午茶", minAffection: 15, cost: 310, duration: 2 },
      { id: "n4", locId: "central_pier", name: "中環・大館古蹟建築群與歷史展覽導賞", minAffection: 20, cost: 260, duration: 3 },
      { id: "n5", locId: "tsing_yi", name: "青衣・青衣自然徑觀景台俯瞰青馬大橋日落", minAffection: 25, cost: 150, duration: 3 },
      { id: "n6", locId: "west_kowloon", name: "西九文化區・香港故宮文化博物館古物特展", minAffection: 35, cost: 380, duration: 3 },
      { id: "n7", locId: "tsing_yi", name: "青衣・長發街市地道宵夜與糖水小店", minAffection: 40, cost: 190, duration: 2 },
      { id: "n8", locId: "tsim_sha_tsui", name: "尖沙咀・海運觀點 270 度維港落日攝影", minAffection: 45, cost: 320, duration: 3 },
      { id: "n9", locId: "tsing_yi", name: "青衣・青衣東北公園夜間橋景單車與談心", minAffection: 55, cost: 200, duration: 3 },
      { id: "n10", locId: "tsing_yi", name: "青衣・馬灣海灘遠眺青馬大橋星空微風約會", minAffection: 65, cost: 360, duration: 3 }
    ],
    dateDialogues: [
      {
        q: "好多朋友以為青衣只係去機場會經過嘅轉車站，其實秋冬青衣公園嘅落羽松同青馬大橋黃昏真係好靚，你覺得呢？",
        options: [
          { text: "原本我只係經過青衣，但認識咗你之後，呢度變成我最想落車停留嘅地方。", delta: 10, mood: "shy", reply: "（輕輕撥開額前長髮，臉頰微微泛紅）你講說話好溫柔...我差啲唔知點回應你。" },
          { text: "今日親眼睇過先知青衣海濱同落羽松咁有詩意，多謝你帶我嚟！", delta: 6, mood: "happy", reply: "係咪呢！下次我再帶你上青衣自然徑睇日落，景色仲壯觀！" },
          { text: "其實過海入青衣轉車都幾遠，平時真係好少特登嚟。", delta: -4, mood: "sad", reply: "（淡淡微笑）咁又係，對住炮台山嘅你嚟講，跨海過嚟確實辛苦咗啲..." }
        ]
      },
      {
        q: "我去過印度睇紅砂岩古蹟，亦行過歐洲古城，以前一直覺得好風景喺遠方，但最近開始發覺，最重要係身邊陪你睇風景嘅人。",
        options: [
          { text: "以後無論係青衣海旁定世界另一邊嘅古蹟，我都想同你一齊去寫旅遊日記。", delta: 10, mood: "shy", reply: "（眼底泛起柔光）咁我份下一季嘅飛行清單，要預埋兩個位喇喎。" },
          { text: "聽你分享各地歷史同文化故事好精彩，好似跟你環遊咗世界一次。", delta: 6, mood: "happy", reply: "多謝你咁用心聽！好多時講歷史朋友都嫌悶，唯獨你會追問細節。" },
          { text: "去旅行好燒錢又累，我都係留喺屋企休息舒服啲。", delta: -3, mood: "angry", reply: "喂，唔出門睇世界點會有新靈感呀？下次我要拉你去行下！" }
        ]
      },
      {
        q: "做航線策劃成日要計飛行時間、時差同客流，平日腦袋轉得好快；唯獨放假同你行海濱，個心先真正靜落嚟。",
        options: [
          { text: "平時你幫咁多班機規劃航線，放假就交畀我負責帶你放鬆啦。", delta: 9, mood: "shy", reply: "（低頭輕笑）好呀，咁以後我嘅週末行程表就交畀你做總策劃。" },
          { text: "你工作咁專業又細心，偶爾放空吹下海風對身體好緊要。", delta: 6, mood: "happy", reply: "多謝你體諒，有個人提醒我唞下氣真係好暖心。" },
          { text: "航空公司人工應該唔錯，辛苦啲都值得嘅。", delta: -2, mood: "sad", reply: "工作唔係只睇人工嘅，有時都需要一份被理解嘅陪伴..." }
        ]
      },
      {
        q: "每次望住青馬大橋嘅燈光倒映喺海面，我都會諗，橋將兩個原本隔住海嘅地方連埋一齊，係咪好似人與人之間嘅緣分？",
        options: [
          { text: "咁由炮台山去青衣呢條跨海路線，一定係我人生最美好嘅橋樑。", delta: 10, mood: "shy", reply: "（悄悄牽近你衣袖）好浪漫嘅比喻...我會一直記住今晚嘅海風。" },
          { text: "青馬大橋亮燈嗰一刻真係好治癒，好值得影低留念！", delta: 6, mood: "happy", reply: "嚟，我哋企近啲欄杆，一齊影張背影合照啦！" },
          { text: "大橋平日塞車嗰陣就會覺得好煩喇。", delta: -3, mood: "angry", reply: "哼，你真係好識破壞氣氛喎！" }
        ]
      }
    ],
    escortBonus: 11, escortReturnMins: 42,
    escortDialogue: "「多謝你特登搭東涌線送我返到青衣海旁樓下。夜風涼涼地，望住對面青馬大橋燈火再同你講晚安，成個人好安心，返到炮台山記住報個平安呀！」",
    confessionSuccess: "「我以前一直以為自己最鍾意一個人背起相機去遠方睇古蹟，直到遇見你——每次你由炮台山跨海過嚟青衣陪我睇落羽松、睇青馬大橋日落，我先明白最珍貴嘅目的地原來係你身邊。情人節快樂，以後嘅人生航線，我哋一齊飛好嗎？」",
    confessionFriend: "「同你一齊傾計同散步真係好舒服，我亦好珍惜你嘅真心...但喺我心裡面仲想再多了解你一啲，畀多小小時間我好嗎？」",
    confessionFail: "「多謝你咁真誠同我表白，不過我覺得我哋更適合做分享旅行故事嘅好朋友。」"
  };

  // 5. 4 大節日特別短訊與相片回覆
  SMS_DATA.HOLIDAY_SMS.ning = {
    xmas: {
      topic: "🎄 聖誕節特別短訊",
      prompt: "聖誕快樂呀！今晚青衣城同海濱都掛滿聖誕燈飾，我影咗張好靚嘅聖誕樹燈海相，你今晚有咩安排？",
      replies: [
        { text: "聖誕快樂芷寧！最想同你喺青衣海旁吹住海風，一邊睇燈飾一邊倒數。", delta: 12, mood: "shy", photo: "assets/holiday_ning_xmas.jpg", response: "收到你呢句祝福好暖心！送返張我啱啱影嘅聖誕燈飾相畀你，好想快啲見到你🎄✨" },
        { text: "聖誕快樂！青衣海濱夜晚應該好有氣氛，記得着多件褸保暖呀。", delta: 7, mood: "happy", photo: "assets/holiday_ning_xmas.jpg", response: "多謝你咁細心！影咗張聖誕樹相分享畀你，祝你有個暖笠笠嘅聖誕！" },
        { text: "聖誕周圍都好逼，我都係留喺屋企算。", delta: -3, mood: "sad", response: "好吧，咁你喺屋企好好休息，聖誕快樂。" }
      ]
    },
    nye: {
      topic: "🎆 除夕特別短訊",
      prompt: "就快踏入新一年喇！今年最開心嘅旅程唔係飛去邊個國家，而係喺婚禮認識到你，仲一齊喺青衣睇過日落。",
      replies: [
        { text: "認識你都係我今年最珍貴嘅收穫，新一年我想陪你飛去更多地方、睇更多風景。", delta: 12, mood: "shy", photo: "assets/holiday_ning_nye.jpg", response: "（心頭一暖）講定咗㗎！送你一張除夕維港煙花夜景相，一齊迎接我哋嘅新一年🎆💕" },
        { text: "今年多謝你帶我重新認識青衣同咁多古蹟，新一年繼續多多指教！", delta: 7, mood: "happy", photo: "assets/holiday_ning_nye.jpg", response: "新一年都要繼續約出去影相行海濱！呢張除夕煙花相送畀你！" },
        { text: "一年過得好快，我準備早啲瞓覺。", delta: -3, mood: "sad", response: "咁早點休息啦，預祝你新年快樂..." }
      ]
    },
    nyd: {
      topic: "🌅 元旦特別短訊",
      prompt: "元旦快樂！今朝我特登早起去青衣海濱睇新年第一道晨光，海面泛起金色波紋好治癒，你新年第一個願望係咩？",
      replies: [
        { text: "我嘅願望好簡單：新一年可以成日同你一齊睇日出、睇落羽松，陪喺你身邊。", delta: 12, mood: "shy", photo: "assets/holiday_ning_nyd.jpg", response: "聽到你咁講，新一年一開始就已經好幸福！呢張元旦日出相送畀你🌅💕" },
        { text: "祝我哋都身體健康、工作順利，今年一齊去發掘更多香港秘境！", delta: 7, mood: "happy", photo: "assets/holiday_ning_nyd.jpg", response: "好呀！已經諗好幾個古蹟路線等你同我去！送上新年晨光相一張！" },
        { text: "元旦梗係瞓到自然醒，邊有精神睇日出。", delta: -2, mood: "angry", response: "喂，一年先得一次元旦日出，懶瞓豬！" }
      ]
    },
    cny: {
      topic: "🧧 農曆新年特別短訊",
      prompt: "恭喜發財！我啱啱同屋企人行完青衣年宵同食完團年飯，順手買咗盒手工賀年酥餅，諗緊幾時拎畀你試下🧧",
      replies: [
        { text: "恭喜發財芷寧！你揀嘅餅一定好食，我都準備好過海嚟青衣向你拜年！", delta: 12, mood: "shy", photo: "assets/holiday_ning_cny.jpg", response: "等你過嚟呀！影咗張新年花市燈籠相畀你沾下喜氣，祝你馬到功成、心想事成🧧✨" },
        { text: "新年快樂！多謝你記得我，下次見面我請你飲靚茶配酥餅。", delta: 7, mood: "happy", photo: "assets/holiday_ning_cny.jpg", response: "一言為定！送你一張充滿年味嘅燈籠相，新年快樂！" },
        { text: "新年食太多蘿蔔糕好膩，唔使客氣喇。", delta: -3, mood: "sad", response: "咁好吧，留返我自己慢慢食..." }
      ]
    }
  };

  // 6. 30 個獨立日常短訊主題（不重複，融合青衣生活、古蹟旅行與航空日常）
  SMS_DATA.DAILY_SMS.ning = [
    { topic: "青衣公園落羽松", prompt: "啱啱經過青衣公園，湖邊啲落羽松開始轉成金紅色，倒映喺水面好似去咗歐洲小鎮咁！", replies: [{ text: "好想同你一齊去影相，留低屬於我哋嘅秋冬風景。", delta: 7, mood: "shy", response: "好呀，呢個週末趁未落葉，我帶相機你做我專屬同伴！" }, { text: "聽講青衣公園秋冬超靚，真係要親眼去睇下。", delta: 4, mood: "happy", response: "完全唔輸外國！我仲知邊個角度影倒影最靚。" }, { text: "香港公園都差唔多樣啫。", delta: -3, mood: "angry", response: "未睇過唔准咁講，落羽松真係好治癒㗎！" }] },
    { topic: "青馬大橋亮燈", prompt: "今晚放工搭機鐵過青馬大橋，啱啱好撞正黃昏亮燈嗰一秒，成條橋好似星河咁橫跨海面。", replies: [{ text: "下次你放工我喺青衣站等你，一齊睇多一次亮燈。", delta: 7, mood: "shy", response: "你咁講我聽日返工都會特別期待放工..." }, { text: "每日返放工都有青馬大橋陪住，好有電影感。", delta: 4, mood: "happy", response: "係呀，再攰見到海同橋都會即刻放鬆落嚟。" }, { text: "日日見唔會睇到悶咩？", delta: -2, mood: "sad", response: "每日天色同雲層都唔同，其實從來唔會悶..." }] },
    { topic: "印度古蹟回憶", prompt: "執相簿見到以前去新德里睇紅砂岩古蹟嘅相，嗰啲百年拱門同石雕真係令人震撼，你鍾意歷史建築嗎？", replies: [{ text: "好鍾意！聽你講每座古蹟背後嘅故事特別迷人。", delta: 7, mood: "happy", response: "太好喇！下次見面我拎埋本旅行相簿逐頁講畀你聽。" }, { text: "雖然我唔係專家，但好想同你一齊由香港古蹟開始睇起。", delta: 5, mood: "shy", response: "由大館、前粉嶺裁判法院睇起都好正，有你陪更有趣！" }, { text: "啲石頭建築睇落都差唔多。", delta: -3, mood: "angry", response: "每塊砂岩都有幾百年故事，唔係普通石頭嚟㗎！" }] },
    { topic: "航線規劃趣事", prompt: "今日幫公司研究開一條新嘅北歐直航線，睇咗成日地圖同時區表，睇到眼都花埋。", replies: [{ text: "辛苦你喇！放工唔好再睇螢幕，等我陪你散步放鬆下雙眼。", delta: 7, mood: "shy", response: "多謝你咁體貼，睇完你訊息眼睛已經冇咁攰。" }, { text: "北歐航線好正喎！你自己係咪都最想飛去睇極光？", delta: 4, mood: "happy", response: "梗係想！如果將來有機會，好想同最重要嘅人一齊去睇極光。" }, { text: "計數嘅嘢聽落好悶喎。", delta: -3, mood: "sad", response: "其實將兩座城市連起嚟好有成就感㗎..." }] },
    { topic: "青衣海濱夜跑", prompt: "今晚食完飯落青衣海濱吹海風，見到好多街坊散步同釣魚，感覺節奏慢過港島好多。", replies: [{ text: "青衣嗰種寧靜海風，就好似你畀我嘅感覺一樣令人安心。", delta: 7, mood: "shy", response: "喂...突然講啲咁令人心跳加速嘅說話。" }, { text: "炮台山夜晚都好旺，偶爾去青衣海旁唞下氣真係好舒服。", delta: 4, mood: "happy", response: "隨時歡迎你過嚟青衣做我嘅散步拍檔！" }, { text: "海風吹完個頭好笠㗎喎。", delta: -2, mood: "angry", response: "秋天海風乾爽好多，唔會笠啦！" }] },
    { topic: "青衣自然徑日落", prompt: "放假行青衣自然徑其實好輕鬆，半個鐘就上到觀景台，可以一次過望晒青馬大橋同汀九橋！", replies: [{ text: "咁正？下次休假我準備好水同小食，陪你一齊行上去睇日落。", delta: 7, mood: "happy", response: "好呀！記得帶多件風褸，山頂日落後會有啲涼。" }, { text: "有你做導遊，行幾多級樓梯我都唔覺攰。", delta: 6, mood: "shy", response: "咁我會行慢啲等你，順便沿途幫你影靚相！" }, { text: "放假唔想行山流汗呀。", delta: -3, mood: "sad", response: "其實係好平緩嘅石屎路，好輕鬆嘅..." }] },
    { topic: "東涌線通勤", prompt: "發現由炮台山去青衣，喺香港站轉東涌線其實好快，半個鐘多啲就跨過維港喇！", replies: [{ text: "只要去見你，三十幾分鐘車程眨下眼就過。", delta: 7, mood: "shy", response: "我每次見你肯特登過海搵我，心裡面都好感動。" }, { text: "東涌線好少咁逼，坐車睇海景幾寫意。", delta: 4, mood: "happy", response: "無錯！經過青衣大橋嗰段海景係我最鍾意嘅幾分鐘。" }, { text: "香港站行去轉車條走廊好長呀。", delta: -2, mood: "sad", response: "係有啲長，辛苦你每次都行咁多路過嚟..." }] },
    { topic: "長發街市美食", prompt: "青衣街坊私藏推介：長發街市夜晚有檔鑊氣小炒同手工糖水超好味，完全唔輸旺角！", replies: [{ text: "好想跟你去掃街！你推薦嘅店一定無得輸。", delta: 7, mood: "happy", response: "好！下次約你去試佢哋個芝麻糊同椒鹽豆腐，包你一試愛上。" }, { text: "同你喺街市食平民美食，感覺比高級餐廳仲溫馨。", delta: 6, mood: "shy", response: "我都係咁覺得，最自在嘅約會先係最開心。" }, { text: "街市環境唔係好坐得舒服喎。", delta: -3, mood: "angry", response: "地道風味先係香港靈魂嘛！" }] },
    { topic: "機場觀景台", prompt: "今日去完機場開會，臨走喺客運大樓望住一架架飛機起飛，忽然好想影輯航空主題菲林相。", replies: [{ text: "我陪你去影！你負責影飛機，我負責影專心影相嘅你。", delta: 7, mood: "shy", response: "（臉紅）咁我會唔好意思擺表情㗎喎..." }, { text: "飛機起飛嗰一刻真係好有出發去冒險嘅感覺。", delta: 4, mood: "happy", response: "你完全明白我點解咁愛呢份工！" }, { text: "機場太遠又嘈，好難影相啦。", delta: -3, mood: "sad", response: "其實遠處睇住飛機劃過黃昏天空好浪漫㗎..." }] },
    { topic: "世界遺產書單", prompt: "啱啱喺書店買咗本講絲綢之路古城建築嘅畫冊，忍唔住喺青衣城咖啡店一口氣睇咗半本。", replies: [{ text: "睇完借我睇下好唔好？我想多啲了解你鍾意嘅世界。", delta: 7, mood: "shy", response: "好呀，仲可以邊飲茶邊同你討論邊個古城最值得去！" }, { text: "你份對歷史文化嘅熱情好有感染力！", delta: 4, mood: "happy", response: "有個人肯聽我分享書中世界真係好開心。" }, { text: "啲歷史書睇兩頁我就會瞓著。", delta: -3, mood: "sad", response: "好吧，咁下次傾返啲輕鬆啲嘅話題..." }] },
    { topic: "青衣城海景", prompt: "青衣城二期天台花園其實好少人知，黃昏上去吹風睇海景好寫意，仲唔使同人逼。", replies: [{ text: "咁秘密嘅好地方，你肯話我知係咪代表我好特別？", delta: 7, mood: "shy", response: "嗯...我從來只會同最信任嘅人分享私藏秘境。" }, { text: "多謝情報！下次去青衣一定要上去行個圈。", delta: 4, mood: "happy", response: "我帶你行捷徑上去，包你鍾意！" }, { text: "商場天台咪又係睇樓景。", delta: -2, mood: "angry", response: "唔同㗎，嗰度望出去係開揚海峽同日落！" }] },
    { topic: "收集登機證", prompt: "我屋企有個木盒專登儲起每次去旅行嘅登機證同博物館門票，每張背後都有一段回憶。", replies: [{ text: "不如我哋都儲起每次約會嘅車飛同入場券，裝滿屬於我哋嘅回憶盒？", delta: 7, mood: "shy", response: "呢個提議好浪漫...我已經開始想搵個新木盒喇。" }, { text: "實體票根比電子飛有溫度得多！", delta: 4, mood: "happy", response: "完全同意！摸住紙張先有真係去過嘅實感。" }, { text: "儲咁多紙張好佔位喎。", delta: -3, mood: "sad", response: "對我嚟講嗰啲係最珍貴嘅紀念品..." }] },
    { topic: "馬灣沙灘遠眺", prompt: "由青衣搭巴士十幾分鐘就入到馬灣，喺沙灘正面仰望青馬大橋，近距離睇真係好震撼。", replies: [{ text: "下次週末一齊去馬灣踩沙、睇大橋日落好唔好？", delta: 7, mood: "happy", response: "好呀！黃昏仲可以喺馬灣小餐館食埋晚餐先返去。" }, { text: "有你喺身邊，去馬灣吹海風已經好似去咗小島渡假。", delta: 6, mood: "shy", response: "係喎，唔使搭飛機都可以有渡假感覺！" }, { text: "馬灣好似無乜嘢行咁。", delta: -2, mood: "sad", response: "有時靜靜地睇海同大橋就已經好足夠..." }] },
    { topic: "伯爵茶時光", prompt: "加班完返到青衣屋企，沖一杯熱騰騰嘅伯爵紅茶配兩塊牛油曲奇，係我最治癒嘅儀式感。", replies: [{ text: "下次我去買最香嘅伯爵茶葉，親手沖畀辛苦完一日嘅你飲。", delta: 7, mood: "shy", response: "如果放工有你沖嘅熱茶等我，應該會幸福到唔想出門。" }, { text: "佛手柑香氣真係好放鬆，工作完飲一杯好啱。", delta: 4, mood: "happy", response: "你都識飲伯爵茶！我哋品味好夾喎。" }, { text: "夜晚飲茶會唔會失眠呀？", delta: -2, mood: "sad", response: "少少淡淡地其實幾舒緩，唔會失眠嘅。" }] },
    { topic: "西隧過海巴士", prompt: "朝早搭 948 過西隧去港島開會，喺巴士上層望住藍巴勒海峽嘅陽光閃閃發光，心情即刻變好。", replies: [{ text: "聽你咁講，我下次搭 948 過嚟青衣搵你都要坐上層頭位。", delta: 7, mood: "happy", response: "坐上層左邊窗口位風景最靚，你記住試下呀！" }, { text: "經過炮台山嗰陣有無順便諗起我？", delta: 6, mood: "shy", response: "（小聲）有...經過東區走廊望到炮台山站嗰陣諗咗一下。" }, { text: "朝早搭巴士過海最怕塞車。", delta: -3, mood: "sad", response: "西隧平日算暢順，放輕鬆睇下海景好快過嘅。" }] },
    { topic: "手錶的意義", prompt: "我手腕隻銀色手錶跟咗我去過十幾個國家，每次換時區親手調較時間，都覺得好有旅行儀式感。", replies: [{ text: "好有品味又念舊！希望將來我嘅時間都可以同你對準同一個時區。", delta: 7, mood: "shy", response: "（輕輕摸住手錶微笑）呢句說話我會好好記住。" }, { text: "實體指針錶確實比睇電話有味道得多。", delta: 4, mood: "happy", response: "係呀，仲唔會冇電，陪我去邊都好可靠。" }, { text: "而家睇電話咪得囉，戴錶好累贅。", delta: -2, mood: "angry", response: "手錶係陪住我記錄旅途嘅夥伴嚟㗎！" }] },
    { topic: "大館建築美學", prompt: "今日放工去咗中環大館行咗個圈，紅磚牆配現代美術館玻璃，舊建築活化做得好有心思。", replies: [{ text: "下次你帶我行一次大館，聽你講返每幢紅磚屋嘅歷史好唔好？", delta: 7, mood: "happy", response: "求之不得！我仲知檢閱廣場邊個角落影相最有電影感。" }, { text: "你企喺紅磚古蹟前面嘅氣質真係好襯，好似畫中人一樣。", delta: 6, mood: "shy", response: "多謝你讚我...你影相技術一定都好好！" }, { text: "大館入面消費好貴，行一陣就走喇。", delta: -2, mood: "sad", response: "其實免費展覽同建築本身已經好值得細味..." }] },
    { topic: "菲林相機", prompt: "啱啱攞返上個月喺青衣海濱影嘅一卷菲林，沖出嚟嗰種柔和暖色調，數碼相機真係模仿唔到。", replies: [{ text: "好想睇下你影嘅相！下次菲林卷留返幾格影我哋合照好嗎？", delta: 7, mood: "shy", response: "（紅著臉點頭）好...一卷三十六張，我留多啲位畀你。" }, { text: "等待沖曬嗰份期待感先係菲林最迷人嘅地方。", delta: 4, mood: "happy", response: "無錯！你果然懂箇中樂趣！" }, { text: "菲林又貴又易影衰，用手機方便好多。", delta: -3, mood: "angry", response: "就係因為每一格都珍貴，先會更用心去記低當下嘛！" }] },
    { topic: "青衣戲棚記憶", prompt: "雖然仲未到天后誕，但成日聽青衣街坊講青衣戲棚夜市好熱鬧，真係好想體驗下傳統竹棚文化。", replies: [{ text: "到時我陪你一齊嚟迫戲棚、食懷舊小食，由頭行到尾！", delta: 7, mood: "happy", response: "講定咗呀！到時一定要影低成座傳統竹棚！" }, { text: "只要有你喺身邊，幾逼嘅夜市都會變成最開心嘅回憶。", delta: 6, mood: "shy", response: "咁你到時要拖實我，唔好行散呀..." }, { text: "戲棚又熱又多人，睇相算啦。", delta: -3, mood: "sad", response: "香港好難得仲保留到呢種傳統節慶文化㗎..." }] },
    { topic: "秋冬穿搭", prompt: "天氣開始轉涼，我最鍾意着件柔軟嘅深灰色針織長袖配條圍巾，簡約舒服又方便行路。", replies: [{ text: "你着深灰色同大地色系真係超有知性氣質，好適合你！", delta: 7, mood: "shy", response: "多謝你留意我嘅穿搭，下次約會我會再花啲心思襯衫。" }, { text: "簡約大方最耐看，而且行海濱吹風都唔怕凍。", delta: 4, mood: "happy", response: "啱晒！最緊要係着得自在又有氣質。" }, { text: "成日着灰灰黑黑唔會太單調咩？", delta: -3, mood: "angry", response: "呢啲叫低調經典色系，好百搭㗎！" }] },
    { topic: "香港故宮展覽", prompt: "聽講西九香港故宮最新個古代絲路金器特展好精彩，睇完展覽仲可以喺草地睇維港日落。", replies: [{ text: "我即刻去撲飛！今個週末陪你由展覽睇到日落好唔好？", delta: 7, mood: "happy", response: "你行動力好強呀！咁我等你消息，好期待！" }, { text: "睇完千年古物再同你睇日落，聽落就係完美約會。", delta: 6, mood: "shy", response: "同你一齊，連排隊入場都會覺得時間過得好快。" }, { text: "博物館要行幾個鐘腳會好攰喎。", delta: -3, mood: "sad", response: "慢慢行累咗可以坐低飲杯咖啡嘅..." }] },
    { topic: "青衣海濱單車", prompt: "週末見到好多情侶喺青衣東北公園海旁一邊踩單車一邊傾計，海風吹過好青春好寫意。", replies: [{ text: "下次我哋都去租單車，沿住海旁踩去睇青馬大橋啦！", delta: 7, mood: "shy", response: "好呀！不過我踩得唔算快，你唔准拋離我太遠喎。" }, { text: "東北公園嗰段海濱好闊落，踩車散步都一流。", delta: 4, mood: "happy", response: "仲有好多長凳可以坐低睇船經過，超治癒！" }, { text: "好耐無踩單車，怕會跌親。", delta: -2, mood: "sad", response: "唔緊要，我哋慢慢散步一樣好開心嘅。" }] },
    { topic: "機場快綫效率", prompt: "住青衣最大好處真係搭機場快綫十幾分鐘就到機場，每次出差都比同事遲半個鐘出門。", replies: [{ text: "住青衣咁方便，難怪你可以保持咁優雅從容嘅生活節奏。", delta: 7, mood: "happy", response: "哈哈被你睇穿咗，唔使趕頭趕命心情真係靚好多！" }, { text: "咁下次你出差返香港，我可以第一時間去青衣站接你。", delta: 6, mood: "shy", response: "一落機返到青衣就見到你...諗起已經覺得好幸福。" }, { text: "機場快綫車費好貴，我唔捨得搭。", delta: -2, mood: "sad", response: "返工公司有津貼先搭多，平時我搭東涌線為主嘅。" }] },
    { topic: "炮台山探索", prompt: "成日都係你過嚟青衣，其實我對炮台山都好好奇！聽講嗰頭有唔少隱藏舊式冰室同油街實現藝術空間。", replies: [{ text: "隨時歡迎你過嚟炮台山！我帶你行油街實現再請你食最正嘅菠蘿油。", delta: 7, mood: "happy", response: "油街實現係紅磚歷史建築嚟㗎！我一直想去，一言為定！" }, { text: "你肯過嚟我住嘅社區行下，我一定準備最貼心嘅一日遊行程。", delta: 6, mood: "shy", response: "好想睇下你平日生活同返工經過嘅街道係點樣嘅。" }, { text: "炮台山無乜好玩，都係住宅同寫字樓。", delta: -3, mood: "sad", response: "每個社區細心行都會搵到屬於佢嘅故事㗎..." }] },
    { topic: "雨天海峽", prompt: "今日落微雨，青馬大橋一半隱沒喺雲霧入面，好似水墨畫咁朦朧，別有一番風味。", replies: [{ text: "落雨記得帶遮同保暖！如果唔想淋雨，我隨時可以過嚟接你。", delta: 7, mood: "shy", response: "你真係好細心...有你呢句關心，落雨天都唔覺灰暗。" }, { text: "雲霧中嘅青馬大橋聽落好似仙境咁靚！", delta: 4, mood: "happy", response: "影低咗張相留念，下次見面畀你睇！" }, { text: "落雨最討厭，搞到鞋都濕晒。", delta: -2, mood: "sad", response: "係有啲唔方便，行路小心滑呀。" }] },
    { topic: "手寫明信片", prompt: "我每去到一個新城市都會寄一張明信片返香港，有時寄畀朋友，有時寄畀未來嘅自己。", replies: [{ text: "下次你再去旅行，可唔可以都寄一張畀住喺炮台山嘅我？", delta: 7, mood: "shy", response: "好呀，我會挑最靚嗰張郵票，寫滿一路上諗起你嘅說話。" }, { text: "打開信箱見到實體明信片嗰份驚喜真係無可取代。", delta: 4, mood: "happy", response: "無錯！慢遞嘅溫度先最令人感動。" }, { text: "而家即時傳相咪快好多囉。", delta: -3, mood: "angry", response: "即時傳相同手寫字跡嘅心意完全唔同㗎！" }] },
    { topic: "青衣茶餐廳", prompt: "青衣有間老字號茶餐廳嘅絲襪奶茶滑到不得了，週末朝早坐低食個沙嗲牛麵真係人生一大享受。", replies: [{ text: "聽見都流口水！下次星期六早啲過嚟青衣陪你食早餐。", delta: 7, mood: "happy", response: "好！我幫你留位，仲要叫多份西多士一齊分！" }, { text: "原來知性嘅芷寧都鍾意地道茶記，反差感好可愛。", delta: 6, mood: "shy", response: "喂！我都有好貼地嘅一面㗎好唔好！" }, { text: "沙嗲牛麵太高卡路里喇。", delta: -2, mood: "sad", response: "偶爾放縱一餐先有力氣行路嘛..." }] },
    { topic: "音樂與旅途", prompt: "搭長途機或者搭東涌線嗰陣，我最鍾意戴起耳機聽啲輕柔嘅結他純音樂或者日系抒情歌。", replies: [{ text: "可唔可以分享你嘅通勤歌單畀我？我想聽住你鍾意嘅歌返工。", delta: 7, mood: "shy", response: "好呀，即刻傳條清單畀你，下次見面我哋一人一邊耳機聽！" }, { text: "輕柔音樂配住車窗外流動嘅風景真係好治癒。", delta: 4, mood: "happy", response: "係咪呢，瞬間覺得成個世界靜晒落嚟。" }, { text: "我搭車多數打機或者瞓覺，好少聽歌。", delta: -2, mood: "sad", response: "咁都係一種放鬆方式嘅。" }] },
    { topic: "夢想目的地", prompt: "如果而家可以即刻放一星期假，你最想同心愛嘅人去邊個地方旅行？", replies: [{ text: "京都賞楓或者意大利古城都好，最緊要係同你一齊去。", delta: 7, mood: "shy", response: "（笑得好甜）京都古寺同意大利廣場我都超鍾意...好期待有呢一日。" }, { text: "去歐洲睇歷史古蹟同飲咖啡，應該會好難忘！", delta: 4, mood: "happy", response: "我哋嘅旅行口味真係好合拍！" }, { text: "留喺香港 Staycation 唔使搭飛機最好。", delta: -2, mood: "sad", response: "間中休息下係好，但遠行都有佢獨特嘅心動呀。" }] },
    { topic: "期待再見", prompt: "唔知點解，呢排每逢經過青衣海旁或者見到靚風景，第一個念頭竟然係想影低傳畀你睇。", replies: [{ text: "我亦都係，無論工作幾忙，一收到你嘅訊息我就會忍唔住笑。", delta: 8, mood: "shy", response: "（輕輕捂住臉）我哋咁樣...算唔算已經好有默契喇？好想快啲再見你。" }, { text: "多謝你成日同我分享生活點滴，我都好珍惜同你傾計嘅時間。", delta: 5, mood: "happy", response: "以後有靚風景我都會繼續第一時間傳畀你！" }, { text: "係咩，咁你有空再傳啦。", delta: -4, mood: "sad", response: "嗯...唔阻你忙喇，早點休息。" }] }
  ];
})();
