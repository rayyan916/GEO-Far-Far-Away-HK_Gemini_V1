// 《緣路山旮旯》核心遊戲資料庫（真實香港座標、12職業＋突發工作事件、日常增值活動、3女主角表情與10+約會地點）

const GAME_DATA = {
  // 經查證之香港真實經緯度座標
  LOCATIONS: {
    fortress_hill: { id: "fortress_hill", name: "炮台山", en: "Fortress Hill", coords: [22.2881, 114.1936], type: "home", desc: "你的炮台山寓所，港島線出發點" },
    tko: { id: "tko", name: "將軍澳", en: "Tseung Kwan O", coords: [22.3043, 114.2494], type: "girl", girlId: "ching", desc: "林知晴的居所・跨灣大橋與海濱長廊" },
    yuen_long: { id: "yuen_long", name: "元朗", en: "Yuen Long", coords: [22.4456, 114.0222], type: "girl", girlId: "yannes", desc: "蘇雅妍的居所・南生圍與大馬路甜品" },
    cheung_chau: { id: "cheung_chau", name: "長洲", en: "Cheung Chau", coords: [22.2106, 114.0289], type: "girl", girlId: "sum", desc: "陳海澄的居所・中環五號碼頭乘渡輪前往" },
    causeway_bay: { id: "causeway_bay", name: "銅鑼灣", en: "Causeway Bay", coords: [22.2801, 114.1840], type: "venue", desc: "維多利亞公園、書店與精品咖啡熱點" },
    tsim_sha_tsui: { id: "tsim_sha_tsui", name: "尖沙咀", en: "Tsim Sha Tsui", coords: [22.2939, 114.1711], type: "venue", desc: "維港海旁、藝術館、聖誕燈飾與浪漫夜景" },
    central_pier: { id: "central_pier", name: "中環碼頭", en: "Central Ferry Piers", coords: [22.2872, 114.1592], type: "venue", desc: "往返長洲必經之地，摩天輪與海濱日落" },
    west_kowloon: { id: "west_kowloon", name: "西九文化區", en: "West Kowloon", coords: [22.3010, 114.1550], type: "venue", desc: "M+ 博物館、故宮與海濱草地日落" }
  },

  // 下班／休假日日常增值活動（提升個人魅力、知性、廚藝或賺外快）
  ACTIVITIES: [
    { id: "exercise", name: "維園／海濱慢跑", icon: "🏃", mins: 90, cost: 0, fatigue: 8, stat: "fitness", statGain: 6, desc: "鍛鍊體格與陽光氣息，提升「體能魅力」+6（約會好感加成）。" },
    { id: "read", name: "閱讀與展覽進修", icon: "📚", mins: 90, cost: 40, fatigue: 4, stat: "intellect", statGain: 7, desc: "豐富談吐與文化涵養，提升「知性談吐」+7（知晴、雅妍特別欣賞）。" },
    { id: "gaming", name: "打機放鬆減壓", icon: "🎮", mins: 90, cost: 0, fatigue: -22, stat: "mood", statGain: 0, desc: "暢玩遊戲徹底減壓，疲勞度大幅下降 22 點！" },
    { id: "cooking", name: "炮台山廚藝練習", icon: "🍳", mins: 90, cost: 80, fatigue: 5, stat: "cooking", statGain: 7, desc: "練習手沖咖啡與家常料理，提升「廚藝品味」+7（海澄超加分）。" },
    { id: "parttime", name: "下班兼職／接案", icon: "💸", mins: 120, cost: -420, fatigue: 18, stat: "money", statGain: 0, desc: "善用空餘時間賺取外快 HK$420，但會增加 18 點疲勞。" }
  ],

  // 12 種玩家職業（各附 2 種專屬突發工作事件）
  PROFESSIONS: [
    {
      id: "doctor", name: "公立醫院醫生", icon: "🩺", scheduleType: "長工時輪班", shiftStart: 8, shiftEnd: 20, dailyPay: 2600, startMoney: 12000, fatigueCost: 36, daysOff: [0],
      desc: "收入極高但工時長、極易疲勞，每週只有星期日休假。",
      workEvents: [
        { title: "🏥 急症室突發大型交通意外", desc: "下班前突然有大批傷者送院，病房人手極度緊張！", choices: [{ text: "主動留守加班搶救 (+HK$900, 疲勞 +15, 晚收 1.5h)", money: 900, fatigue: 15, extraMins: 90, stat: "intellect", statGain: 3 }, { text: "完成交更程序後準時交棒 (+HK$0, 疲勞 +3)", money: 0, fatigue: 3, extraMins: 0 }] },
        { title: "🩺 罕見病例跨部門會診", desc: "顧問醫生邀請你參與一場珍貴的醫學病例研討。", choices: [{ text: "留低參與並發表見解 (+HK$450, 知性 +6, 疲勞 +8)", money: 450, fatigue: 8, extraMins: 60, stat: "intellect", statGain: 6 }, { text: "領取資料回家再細讀 (知性 +3, 疲勞 +2)", money: 0, fatigue: 2, extraMins: 0, stat: "intellect", statGain: 3 }] }
      ]
    },
    {
      id: "engineer", name: "土木工程師", icon: "🏗️", scheduleType: "朝九晚七", shiftStart: 9, shiftEnd: 19, dailyPay: 1750, startMoney: 8500, fatigueCost: 26, daysOff: [0, 6],
      desc: "週末雙休、收入穩健，平衡拍拖與事業的好選擇。",
      workEvents: [
        { title: "🏗️ 地盤突發暴雨積水勘測", desc: "黃色暴雨警告下，地盤斜坡感應器響起警報！", choices: [{ text: "親自冒雨落場視察搶修 (+HK$650, 體能 +4, 疲勞 +12)", money: 650, fatigue: 12, extraMins: 60, stat: "fitness", statGain: 4 }, { text: "遠端協調承建商處理 (+HK$200, 疲勞 +4)", money: 200, fatigue: 4, extraMins: 20 }] },
        { title: "📐 跨海基建設計評審會議", desc: "政府部門要求臨時提交一份結構優化簡報。", choices: [{ text: "加緊運算完善方案 (+HK$550, 知性 +5, 疲勞 +9)", money: 550, fatigue: 9, extraMins: 45, stat: "intellect", statGain: 5 }, { text: "沿用現有安全標準提交 (+HK$150, 疲勞 +3)", money: 150, fatigue: 3, extraMins: 0 }] }
      ]
    },
    {
      id: "lawyer", name: "執業律師", icon: "⚖️", scheduleType: "高壓加班", shiftStart: 9, shiftEnd: 20, dailyPay: 2450, startMoney: 11000, fatigueCost: 34, daysOff: [0, 6],
      desc: "週末放假兼財力雄厚，送名貴禮物或搭的士毫無壓力。",
      workEvents: [
        { title: "⚖️ 中環併購案緊急合約修訂", desc: "海外客戶在收市前突然更改條款，合夥人要求即晚審閱！", choices: [{ text: "咬緊牙關極速完成審閱 (+HK$1100, 知性 +5, 疲勞 +14)", money: 1100, fatigue: 14, extraMins: 90, stat: "intellect", statGain: 5 }, { text: "與團隊分工處理減輕負擔 (+HK$400, 疲勞 +6)", money: 400, fatigue: 6, extraMins: 30 }] },
        { title: "🏛️ 高等法院臨時申請押後", desc: "原本排期今日的聆訊突然取消，多出半日空檔！", choices: [{ text: "趁空檔進修最新案例 (知性 +6, 疲勞 -8)", money: 0, fatigue: -8, extraMins: 0, stat: "intellect", statGain: 6 }, { text: "提早溜去嘆杯咖啡減壓 (疲勞 -14)", money: -60, fatigue: -14, extraMins: -60 }] }
      ]
    },
    {
      id: "teacher", name: "中學教師", icon: "📚", scheduleType: "朝八晚五", shiftStart: 8, shiftEnd: 17, dailyPay: 1550, startMoney: 7500, fatigueCost: 24, daysOff: [0, 6],
      desc: "放工時間早兼有週末假期，極適合平日黃昏約會。",
      workEvents: [
        { title: "🏫 學生課後留堂尋求輔導", desc: "有中六學生因文憑試壓力爆煲，放學後找你傾訴。", choices: [{ text: "耐心陪伴開解並輔導溫習 (知性 +6, 疲勞 +8, 晚收 1h)", money: 0, fatigue: 8, extraMins: 60, stat: "intellect", statGain: 6 }, { text: "簡單鼓勵並轉介社工跟進 (疲勞 +2)", money: 0, fatigue: 2, extraMins: 15 }] },
        { title: "🎓 學校開放日籌備與代課", desc: "同事突然請病假，副校長拜託你頂替兩節課兼協助展板。", choices: [{ text: "熱心幫忙贏得同事掌聲 (+HK$380, 體能 +3, 疲勞 +9)", money: 380, fatigue: 9, extraMins: 30, stat: "fitness", statGain: 3 }, { text: "只協助代課準時放學 (+HK$180, 疲勞 +4)", money: 180, fatigue: 4, extraMins: 0 }] }
      ]
    },
    {
      id: "chef", name: "酒店廚師", icon: "👨‍🍳", scheduleType: "午晚市輪班", shiftStart: 11, shiftEnd: 21, dailyPay: 1150, startMoney: 5500, fatigueCost: 30, daysOff: [2],
      desc: "星期二放假，平日早上可抽空約長洲店主，但晚市忙。",
      workEvents: [
        { title: "🍽️ 五星酒店 VIP 婚宴突發加菜", desc: "貴賓席臨時追加十道招牌手工菜，廚房氣氛緊張！", choices: [{ text: "親自掌勺完美出菜獲賞識 (+HK$600, 廚藝 +7, 疲勞 +12)", money: 600, fatigue: 12, extraMins: 60, stat: "cooking", statGain: 7 }, { text: "協助備料穩守崗位 (+HK$250, 廚藝 +3, 疲勞 +5)", money: 250, fatigue: 5, extraMins: 20, stat: "cooking", statGain: 3 }] },
        { title: "🧑‍🍳 行政總廚分享秘製醬汁", desc: "總廚見你勤力，收工前私下教了你一道法式甜品秘訣。", choices: [{ text: "留低用心試整並記筆記 (廚藝 +8, 疲勞 +5)", money: 0, fatigue: 5, extraMins: 30, stat: "cooking", statGain: 8 }, { text: "拍照記低下次再試 (廚藝 +4, 疲勞 +1)", money: 0, fatigue: 1, extraMins: 0, stat: "cooking", statGain: 4 }] }
      ]
    },
    {
      id: "delivery", name: "外賣步兵／車手", icon: "🛵", scheduleType: "彈性午晚更", shiftStart: 11, shiftEnd: 19, dailyPay: 820, startMoney: 3800, fatigueCost: 28, daysOff: [1, 3],
      desc: "收入較緊絀需精打細算車費，但星期一、三放假夠彈性。",
      workEvents: [
        { title: "🌧️ 港島區突降暴雨・雙倍獎金單", desc: "平台推出「暴雨衝單獎」，連續接 5 張半山區急單即獎額外津貼！", choices: [{ text: "著雨衣搏殺衝盡雙倍獎金 (+HK$550, 體能 +6, 疲勞 +15)", money: 550, fatigue: 15, extraMins: 60, stat: "fitness", statGain: 6 }, { text: "安全為上只接平路近單 (+HK$180, 疲勞 +5)", money: 180, fatigue: 5, extraMins: 15 }] },
        { title: "🎁 豪宅區好心客人派大額貼士", desc: "你準時又細心保護好蛋糕，客人非常滿意！", choices: [{ text: "禮貌道謝收下貼士 (+HK$300, 疲勞 -5)", money: 300, fatigue: -5, extraMins: 0 }, { text: "順道向餐廳老闆請教包裝心得 (+HK$220, 廚藝 +4)", money: 220, fatigue: 0, extraMins: 0, stat: "cooking", statGain: 4 }] }
      ]
    },
    {
      id: "police", name: "前線警務人員", icon: "👮", scheduleType: "輪班更表", shiftStart: 8, shiftEnd: 18, dailyPay: 1500, startMoney: 7200, fatigueCost: 28, daysOff: [3, 4],
      desc: "平日週三、四輪休，避開人潮去長洲與元朗特別舒服。",
      workEvents: [
        { title: "🚨 銅鑼灣大型活動突發人潮管制", desc: "維園及怡和街人流急增，需要額外人手維持秩序。", choices: [{ text: "主動延長當值維持市民安全 (+HK$520, 體能 +5, 疲勞 +12)", money: 520, fatigue: 12, extraMins: 75, stat: "fitness", statGain: 5 }, { text: "按更表完成基本巡邏交更 (+HK$120, 疲勞 +4)", money: 120, fatigue: 4, extraMins: 0 }] },
        { title: "👵 協助走失長者安全回家", desc: "你在北角巡邏時遇到迷路婆婆，成功聯絡到她家人！", choices: [{ text: "細心護送婆婆返家獲讚賞 (體能 +3, 疲勞 -6)", money: 0, fatigue: -6, extraMins: 20, stat: "fitness", statGain: 3 }, { text: "帶返警署安頓並通知家屬 (知性 +3, 疲勞 -2)", money: 0, fatigue: -2, extraMins: 10, stat: "intellect", statGain: 3 }] }
      ]
    },
    {
      id: "firefighter", name: "消防員", icon: "🚒", scheduleType: "高體力輪更", shiftStart: 9, shiftEnd: 20, dailyPay: 1600, startMoney: 7500, fatigueCost: 34, daysOff: [1, 4, 6],
      desc: "休假日數多（週一、四、六），但當值日體力消耗極大。",
      workEvents: [
        { title: "🔥 突發山嶺搜救出動", desc: "有行山人士於港島徑迷路受傷，消防局鳴笛緊急出動！", choices: [{ text: "負重上山成功救出傷者 (+HK$600, 體能 +8, 疲勞 +15)", money: 600, fatigue: 15, extraMins: 75, stat: "fitness", statGain: 8 }, { text: "負責山腳指揮及通訊支援 (+HK$250, 知性 +4, 疲勞 +6)", money: 250, fatigue: 6, extraMins: 30, stat: "intellect", statGain: 4 }] },
        { title: "💪 局內高強度體能演練", desc: "今日無重大火警，隊長安排了體能訓練與裝備保養。", choices: [{ text: "全力投入體能特訓 (體能 +7, 疲勞 +8)", money: 0, fatigue: 8, extraMins: 0, stat: "fitness", statGain: 7 }, { text: "順便在局內大顯身手煮隊餐 (廚藝 +6, 疲勞 +3)", money: 0, fatigue: 3, extraMins: 0, stat: "cooking", statGain: 6 }] }
      ]
    },
    {
      id: "merchant", name: "貿易商人", icon: "💼", scheduleType: "彈性商務", shiftStart: 10, shiftEnd: 18, dailyPay: 2200, startMoney: 13000, fatigueCost: 22, daysOff: [0, 6],
      desc: "資金充裕且工時相對鬆動，適合進攻遠距離高消費路線。",
      workEvents: [
        { title: "📈 歐洲買家突然追加大額急單", desc: "只要今晚敲定報價與物流，即賺一筆豐厚佣金！", choices: [{ text: "即刻召開跨時區視像會議簽單 (+HK$1200, 知性 +4, 疲勞 +11)", money: 1200, fatigue: 11, extraMins: 60, stat: "intellect", statGain: 4 }, { text: "交畀助理明早跟進 (+HK$300, 疲勞 +2)", money: 300, fatigue: 2, extraMins: 0 }] },
        { title: "🍷 商務酒會認識品味藏家", desc: "酒會上認識了咖啡與黑膠達人，獲益良多。", choices: [{ text: "深入交流品味與廚藝心得 (廚藝 +5, 知性 +4, 疲勞 +4)", money: 0, fatigue: 4, extraMins: 30, stat: "cooking", statGain: 5 }, { text: "禮貌寒暄提早離場休息 (疲勞 -6)", money: 0, fatigue: -6, extraMins: -30 }] }
      ]
    },
    {
      id: "photographer", name: "自由攝影師", icon: "📷", scheduleType: "外拍彈性", shiftStart: 10, shiftEnd: 17, dailyPay: 1180, startMoney: 5200, fatigueCost: 20, daysOff: [1, 2],
      desc: "工時短、疲勞低，週一、二休假，跟藝術系女生特別投契。",
      workEvents: [
        { title: "📸 時尚雜誌突發海濱封面急拍", desc: "原本的攝影師抱病，編輯急召你頂上黃金黃昏檔期！", choices: [{ text: "火速拎齊器材衝去維港搶拍 (+HK$780, 知性 +5, 疲勞 +10)", money: 780, fatigue: 10, extraMins: 60, stat: "intellect", statGain: 5 }, { text: "接簡單棚拍輕鬆完成 (+HK$320, 疲勞 +4)", money: 320, fatigue: 4, extraMins: 15 }] },
        { title: "🎞️ 暗房沖曬實驗意外出佳作", desc: "你的菲林作品獲獨立藝廊看中並邀請展出！", choices: [{ text: "整理作品集參展 (+HK$450, 知性 +6, 疲勞 +4)", money: 450, fatigue: 4, extraMins: 30, stat: "intellect", statGain: 6 }, { text: "印成明信片留作約會小禮物 (知性 +4, 疲勞 -4)", money: 0, fatigue: -4, extraMins: 0, stat: "intellect", statGain: 4 }] }
      ]
    },
    {
      id: "pilot", name: "民航飛機師", icon: "✈️", scheduleType: "航班排班", shiftStart: 7, shiftEnd: 18, dailyPay: 2900, startMoney: 15000, fatigueCost: 35, daysOff: [2, 5],
      desc: "全場最高薪！週二、五休假，但早更起飛要極度注意疲勞度。",
      workEvents: [
        { title: "🌩️ 亞洲航線遇上氣流與航管延誤", desc: "返港航班因天氣需在機場上空盤旋待命，考驗專業判斷！", choices: [{ text: "沉著操控順利降落獲額外津貼 (+HK$1100, 體能 +4, 疲勞 +14)", money: 1100, fatigue: 14, extraMins: 90, stat: "fitness", statGain: 4 }, { text: "按標準轉交後備機組接替 (+HK$300, 疲勞 +4)", money: 300, fatigue: 4, extraMins: 20 }] },
        { title: "✈️ 東京短途航班順風提早抵港", desc: "順風飛行令航班提早抵達香港國際機場！", choices: [{ text: "在免稅店順手研究手信與品味 (知性 +4, 疲勞 -8)", money: 0, fatigue: -8, extraMins: -45, stat: "intellect", statGain: 4 }, { text: "極速搭機場快線返炮台山補眠 (疲勞 -15)", money: -110, fatigue: -15, extraMins: -60 }] }
      ]
    },
    {
      id: "freelancer", name: "斜槓自由工作者", icon: "💻", scheduleType: "居家彈性", shiftStart: 10, shiftEnd: 16, dailyPay: 950, startMoney: 4800, fatigueCost: 16, daysOff: [0, 3, 5],
      desc: "全場最低疲勞、最多空閒時間，但銀彈有限要靠真心取勝。",
      workEvents: [
        { title: "💻 客戶突發加急改稿（雙倍急件費）", desc: "客戶明早要發佈網站，願意付雙倍急件費請你即時修改！", choices: [{ text: "衝刺完成搶賺急件費 (+HK$680, 知性 +4, 疲勞 +12)", money: 680, fatigue: 12, extraMins: 75, stat: "intellect", statGain: 4 }, { text: "婉拒急件保持生活節奏 (疲勞 -4)", money: 0, fatigue: -4, extraMins: 0 }] },
        { title: "☕ 居家工作靈感爆發提早收工", desc: "今日效率極高，下午三點已經搞掂晒所有客戶工作！", choices: [{ text: "順便喺屋企研究手沖咖啡同料理 (廚藝 +6, 疲勞 -4)", money: 0, fatigue: -4, extraMins: -60, stat: "cooking", statGain: 6 }, { text: "落去炮台山海濱散步做運動 (體能 +5, 疲勞 -6)", money: 0, fatigue: -6, extraMins: -60, stat: "fitness", statGain: 5 }] }
      ]
    }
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

  // 4 大節日限定約會（節日前後期間出現在約會地點清單頂部！）
  HOLIDAY_DATES: {
    xmas: { id: "hol_xmas", locId: "tsim_sha_tsui", name: "🎄【聖誕限定】尖沙咀維港巨型聖誕樹與燈飾夜遊", cost: 420, duration: 3, bonus: 8, photo: "assets/holiday_xmas.jpg" },
    nye: { id: "hol_nye", locId: "west_kowloon", name: "🎆【除夕限定】西九海濱倒數兼睇維港跨年煙花", cost: 480, duration: 3, bonus: 9, photo: "assets/holiday_nye.jpg" },
    nyd: { id: "hol_nyd", locId: "central_pier", name: "🌅【元旦限定】中環海濱新年日出與開運 Brunch", cost: 360, duration: 2, bonus: 7, photo: "assets/holiday_nyd.jpg" },
    cny: { id: "hol_cny", locId: "causeway_bay", name: "🏮【農曆新年限定】維園年宵花市行大運買桃花", cost: 280, duration: 3, bonus: 9, photo: "assets/holiday_cny.jpg" }
  },

  // 三位女主角（含 5 種表情立繪、10 個約會地點與活動、專屬結局 CG）
  HEROINES: {
    ching: {
      id: "ching", name: "林知晴", nick: "知晴", districtId: "tko", districtName: "將軍澳",
      job: "建築／室內設計師", themeColor: "#2b8a9c", daysOff: [0, 6], freeEveningStart: 19,
      favStat: "intellect",
      img: "assets/girl_ching.jpg",
      expr: {
        default: "assets/girl_ching.jpg",
        happy: "assets/ching_happy.jpg",
        shy: "assets/ching_shy.jpg",
        sad: "assets/ching_sad.jpg",
        angry: "assets/ching_angry.jpg"
      },
      endingImg: "assets/ending_ching.jpg",
      personality: "獨立理智、重視美感與細節，表面冷靜但熟絡後非常細心。",
      favoriteHint: "精品咖啡豆、香薰蠟燭、建築攝影集、極簡銀飾（欣賞高「知性談吐」）",
      weddingIntro: "「你好，我係林知晴，係新娘嘅大學同學，平時做室內設計。你住炮台山？我都住港島線過海嘅將軍澳呀，有機會一齊飲杯手沖咖啡！」",
      // 10 個專屬約會地點及活動（含將軍澳居所附近與炮台山/港九熱點）
      dateSpots: [
        { id: "c1", locId: "causeway_bay", name: "銅鑼灣・誠品設計書店與手沖咖啡", minAffection: 0, cost: 260, duration: 2 },
        { id: "c2", locId: "fortress_hill", name: "炮台山・油街實現藝術空間漫步", minAffection: 0, cost: 160, duration: 2 },
        { id: "c3", locId: "tko", name: "將軍澳・海濱南橋單車與海風咖啡", minAffection: 15, cost: 180, duration: 3 },
        { id: "c4", locId: "west_kowloon", name: "西九文化區・M+ 現代建築美學展", minAffection: 20, cost: 340, duration: 3 },
        { id: "c5", locId: "tko", name: "將軍澳・香港單車館公園野餐寫生", minAffection: 25, cost: 150, duration: 2 },
        { id: "c6", locId: "tsim_sha_tsui", name: "尖沙咀・K11 設計選物店與海景晚餐", minAffection: 35, cost: 480, duration: 3 },
        { id: "c7", locId: "tko", name: "將軍澳・日出康城海濱商場溜冰體驗", minAffection: 40, cost: 290, duration: 3 },
        { id: "c8", locId: "central_pier", name: "中環・大館歷史建築群夜間導賞", minAffection: 45, cost: 320, duration: 3 },
        { id: "c9", locId: "tko", name: "將軍澳・跨灣大橋黃昏夜景散步", minAffection: 55, cost: 140, duration: 2 },
        { id: "c10", locId: "tko", name: "將軍澳・知晴工作室雙人木工手作坊", minAffection: 65, cost: 360, duration: 3 }
      ],
      dateDialogues: [
        { q: "其實我一直覺得，兩個人住喺唔同區，願意為對方跨區見面已經好難得。你覺得距離會影響感情嗎？", options: [{ text: "只要係見你，過海定坐車都變成期待嘅一部分。", delta: 9, mood: "shy", reply: "（臉微微一紅）你把口幾時變得咁甜㗎...但聽完好開心。" }, { text: "有港鐵同跨灣橋其實好方便，唔算好遠。", delta: 5, mood: "happy", reply: "係呀，將軍澳線直出北角炮台山其實都算順路。" }, { text: "講真放工已經好攰，太遠的確有啲吃力。", delta: -4, mood: "sad", reply: "嗯...我都明白，大家都返工辛苦。" }] },
        { q: "如果將來有機會設計屬於自己嘅屋企，你最想屋企有邊一個角落？", options: [{ text: "一個可以兩個人一齊沖咖啡、睇海景嘅窗邊位。", delta: 9, mood: "shy", reply: "天呀，我心目中嘅理想設計圖都係咁畫㗎！" }, { text: "一張超大書枱同舒服嘅梳化，放假唔使出街。", delta: 5, mood: "happy", reply: "好實用喎，我都可以幫你配返套暖色燈光。" }, { text: "最緊要交通方便，樓下有地鐵就夠。", delta: -2, mood: "angry", reply: "你可唔可以多啲生活想像力呀！" }] },
        { q: "今日同你行得好開心，平時返工成日對住冷冰冰嘅 CAD 圖，同你傾計覺得成個人輕鬆晒。", options: [{ text: "以後你壓力大就搵我，我隨時做你嘅樹洞。", delta: 8, mood: "shy", reply: "多謝你...我覺得自己愈來愈依賴你喇。" }, { text: "你工作咁專業，適時放鬆好緊要。", delta: 5, mood: "happy", reply: "係呀，多謝你今日陪我。" }, { text: "其實我都係啱啱先有空出嚟行下。", delta: -2, mood: "sad", reply: "哦，原來係咁..." }] },
        { q: "你睇呢度嘅光影線條好靚呀！你平時行街會唔會留意周邊建築物嘅細節？", options: [{ text: "以前唔會，但認識你之後，我開始用你嘅角度欣賞香港。", delta: 9, mood: "shy", reply: "（眼裡閃住光）呢個係我聽過最動聽嘅說話！" }, { text: "有睇開少少設計書，覺得呢度空間比例好舒服。", delta: 6, mood: "happy", reply: "你真係好有眼光，同你行街特別有共鳴！" }, { text: "我覺得棟棟大廈都係石屎牆啫。", delta: -4, mood: "angry", reply: "好吧，對牛彈琴喇我！" }] }
      ],
      escortBonus: 9, escortReturnMins: 42,
      escortDialogue: "「多謝你專登送我返將軍澳呀！雖然已經好夜，但喺樓下同你講拜拜，覺得今晚特別溫暖。」",
      confessionSuccess: "「其實由婚禮嗰晚開始，我就一直留意住你。每次你由炮台山過海嚟搵我、送我返將軍澳，我都記喺心入面。情人節快樂——以後嘅日子，一齊設計屬於我哋兩個嘅未來啦！」",
      confessionFriend: "「多謝你對我咁好，同你相處真係好舒服...但對我嚟講，你仲係一個好重要嘅朋友，可唔可以畀多啲時間我？」",
      confessionFail: "「對唔住，我一直只係當你係普通朋友...而且我覺得我哋之間仲未夠了解。」"
    },

    yannes: {
      id: "yannes", name: "蘇雅妍", nick: "雅妍", districtId: "yuen_long", districtName: "元朗",
      job: "中環金融分析師", themeColor: "#7c5cbf", daysOff: [0, 6], freeEveningStart: 20,
      favStat: "fitness",
      img: "assets/girl_yannes.jpg",
      expr: {
        default: "assets/girl_yannes.jpg",
        happy: "assets/yannes_happy.jpg",
        shy: "assets/yannes_shy.jpg",
        sad: "assets/yannes_sad.jpg",
        angry: "assets/yannes_angry.jpg"
      },
      endingImg: "assets/ending_yannes.jpg",
      personality: "溫婉大方、品味優雅，每日由元朗長途搭屯馬線返中環，內心渴望被珍惜。",
      favoriteHint: "英式紅茶禮盒、法式馬卡龍、真絲頸巾、經典黑膠唱片（欣賞高「體能魅力」與「知性談吐」）",
      weddingIntro: "「你好，我係蘇雅妍，平時喺中環做金融分析。我屋企住喺元朗呀，係咪好似好『山旮旯』呢？哈哈，有機會請你入元朗食糖水！」",
      // 10 個專屬約會地點及活動（含元朗居所附近與中環/尖沙咀熱點）
      dateSpots: [
        { id: "y1", locId: "tsim_sha_tsui", name: "尖沙咀・維港海景酒店英式下午茶", minAffection: 0, cost: 420, duration: 2 },
        { id: "y2", locId: "central_pier", name: "中環・PMQ 藝文小店與精品茶室", minAffection: 0, cost: 300, duration: 2 },
        { id: "y3", locId: "causeway_bay", name: "銅鑼灣・黑膠唱片行與法式 Bistro", minAffection: 15, cost: 460, duration: 3 },
        { id: "y4", locId: "yuen_long", name: "元朗・大馬路地道老字號糖水掃街", minAffection: 20, cost: 160, duration: 2 },
        { id: "y5", locId: "tsim_sha_tsui", name: "尖沙咀・香港藝術館印象派畫展", minAffection: 25, cost: 240, duration: 2 },
        { id: "y6", locId: "yuen_long", name: "元朗・南生圍橫水渡與黃昏蘆葦單車", minAffection: 35, cost: 180, duration: 3 },
        { id: "y7", locId: "west_kowloon", name: "西九文化區・故宮博物館與海濱長廊", minAffection: 40, cost: 360, duration: 3 },
        { id: "y8", locId: "yuen_long", name: "元朗・錦田壁畫村與文創紅磚市集", minAffection: 45, cost: 220, duration: 3 },
        { id: "y9", locId: "yuen_long", name: "元朗・下白泥黃金日落天空之鏡", minAffection: 55, cost: 240, duration: 3 },
        { id: "y10", locId: "yuen_long", name: "元朗・公園百鳥塔星空散步與手烤司康", minAffection: 65, cost: 150, duration: 2 }
      ],
      dateDialogues: [
        { q: "好多男仔一聽到我住元朗，約完一次會就唔想再送我返屋企。你會唔會都覺得好麻煩？", options: [{ text: "元朗邊度係山旮旯？有你喺度，搭車都係浪漫嘅旅程。", delta: 10, mood: "shy", reply: "（眼眶泛起溫柔笑意）你真係同其他人唔一樣..." }, { text: "其實搭屯馬線都好順，只要提早計劃就無問題。", delta: 5, mood: "happy", reply: "你咁細心又務實，令我覺得好安心。" }, { text: "老實講，如果超過十一點返炮台山的確有啲趕。", delta: -4, mood: "sad", reply: "我都明白嘅，唔會勉強你..." }] },
        { q: "平時喺中環返工節奏好快，唯獨放假同你行街聽下音樂，先覺得時間真係屬於自己。", options: [{ text: "只要你想慢落嚟，我永遠都願意留時間畀你。", delta: 9, mood: "shy", reply: "聽你咁講，我覺得自己好幸福。" }, { text: "工作同生活要平衡，我哋可以定時出嚟放鬆。", delta: 5, mood: "happy", reply: "好呀，有你提醒我唔會再做到唔記得食飯。" }, { text: "金融業收入高，辛苦少少都值得嘅。", delta: -2, mood: "angry", reply: "錢係緊要，但唔係所有嘢都可以用錢取代㗎..." }] },
        { q: "如果今晚可以揀一首歌代表我哋嘅約會，你會點形容？", options: [{ text: "一首溫暖嘅爵士樂，越聽越令人心動。", delta: 8, mood: "shy", reply: "（輕笑）你好識講嘢呀，搞到我心跳加速。" }, { text: "輕快嘅日系城市流行曲，好舒服自在。", delta: 6, mood: "happy", reply: "City Pop 嘅感覺！好配合今晚嘅維港夜景。" }, { text: "我平時好少聽歌，唔係好識揀。", delta: -1, mood: "sad", reply: "唔緊要，下次我帶你聽我收藏嘅黑膠啦。" }] },
        { q: "每次由元朗搭車出嚟見你，雖然車程長，但諗到好快見到你就一啲都唔覺攰。", options: [{ text: "下次唔使你辛苦出嚟，由我由炮台山入元朗搵你！", delta: 9, mood: "shy", reply: "你咁錫我，我會愈嚟愈離唔開你㗎！" }, { text: "多謝你專登搭咁耐車出嚟，今晚我請客！", delta: 6, mood: "happy", reply: "哈哈，有你份心意已經好滿足。" }, { text: "其實我都搭咗好耐車先到。", delta: -3, mood: "angry", reply: "喂！由炮台山出嚟點會遠過我由元朗呀！" }] }
      ],
      escortBonus: 12, escortReturnMins: 75,
      escortDialogue: "「你竟然真係由市區陪我搭車返到元朗樓下...你返到炮台山一定好夜，返到去即刻報平安，好嗎？今晚我好感動。」",
      confessionSuccess: "「你知唔知，每次見你為咗送我返元朗、自己搭尾班車返炮台山，我已經認定咗你。山旮旯唔緊要，因為你令我覺得無論住得幾遠，都被人放喺心上。我願意做你女朋友！」",
      confessionFriend: "「你真係一個好紳士、好溫柔嘅男仔，但我仲需要少少時間確定自己嘅心意，對唔住...」",
      confessionFail: "「多謝你嘅心意，但可能我哋生活節奏同距離始終差少少，做返朋友會比較適合。」"
    },

    sum: {
      id: "sum", name: "陳海澄", nick: "海澄", districtId: "cheung_chau", districtName: "長洲",
      job: "長洲咖啡店店主兼陶藝師", themeColor: "#e67e45", daysOff: [1], freeEveningStart: 17,
      favStat: "cooking",
      img: "assets/girl_sum.jpg",
      expr: {
        default: "assets/girl_sum.jpg",
        happy: "assets/sum_happy.jpg",
        shy: "assets/sum_shy.jpg",
        sad: "assets/sum_sad.jpg",
        angry: "assets/sum_angry.jpg"
      },
      endingImg: "assets/ending_sum.jpg",
      personality: "率真開朗、熱愛慢活與海風，最愛在長洲睇日落、影菲林相與捏陶瓷。",
      favoriteHint: "職人手造陶瓷杯、菲林底片、手工果醬、海藍寶石手鍊（超欣賞高「廚藝品味」）",
      weddingIntro: "「哈囉！我係陳海澄，喺長洲開咗間小咖啡店兼教陶藝！雖然要喺中環五號碼頭搭船先入到嚟，但長洲嘅日落同海風係全香港最靚㗎，記住嚟搵我玩呀！」",
      // 10 個專屬約會地點及活動（含長洲小島主場與維港熱點）
      dateSpots: [
        { id: "s1", locId: "central_pier", name: "中環碼頭・海濱摩天輪與黃昏吹海風", minAffection: 0, cost: 200, duration: 2 },
        { id: "s2", locId: "west_kowloon", name: "西九海濱・草地野餐與菲林相機街拍", minAffection: 0, cost: 220, duration: 3 },
        { id: "s3", locId: "cheung_chau", name: "長洲・大魚蛋與芒果糯米糍橫街掃街", minAffection: 15, cost: 140, duration: 2 },
        { id: "s4", locId: "fortress_hill", name: "炮台山・東岸公園主題區睇維港夜景", minAffection: 20, cost: 160, duration: 2 },
        { id: "s5", locId: "cheung_chau", name: "長洲・東灣沙灘踏浪執海玻璃", minAffection: 25, cost: 120, duration: 2 },
        { id: "s6", locId: "cheung_chau", name: "長洲・海澄咖啡店雙人拉花與陶藝體驗", minAffection: 35, cost: 200, duration: 3 },
        { id: "s7", locId: "cheung_chau", name: "長洲・小長城奇石步道與海蝕洞探險", minAffection: 40, cost: 130, duration: 3 },
        { id: "s8", locId: "tsim_sha_tsui", name: "尖沙咀・星光大道天星小輪浪漫夜遊", minAffection: 45, cost: 260, duration: 2 },
        { id: "s9", locId: "cheung_chau", name: "長洲・張保仔洞探秘與西灣碼頭舢舨", minAffection: 55, cost: 180, duration: 3 },
        { id: "s10", locId: "cheung_chau", name: "長洲・北眺亭金色日落與海旁海鮮晚餐", minAffection: 65, cost: 340, duration: 3 }
      ],
      dateDialogues: [
        { q: "每次出市區約會，我都要望住手錶驚趕唔切中環返長洲嘅船...你會唔會覺得同離島女仔拍拖好麻煩？", options: [{ text: "完全唔會！趕唔切船就慢步海旁等下一班，多啲時間陪你仲好。", delta: 10, mood: "shy", reply: "（燦爛大笑，臉頰微紅）你講呢句我真係心融咗喇！" }, { text: "我會幫你睇實船期表，提早去碼頭就唔使趕。", delta: 6, mood: "happy", reply: "你好可靠呀，有你喺度我都唔使再睇鐘。" }, { text: "如果真係搭唔到快船，坐普通船要成個鐘幾係有啲耐。", delta: -4, mood: "sad", reply: "係呀...我都知普通船好慢，唔好意思連累你..." }] },
        { q: "你覺得長洲最吸引你嘅係咩？大魚蛋、芒果糯米糍，定係海風？", options: [{ text: "係喺小島入面，永遠笑得咁燦爛嘅你。", delta: 10, mood: "shy", reply: "喂呀！突然咁直球表白，我唔識點反應喇！（害羞）" }, { text: "係一種離開市區煩囂、令人可以深呼吸嘅慢活節奏。", delta: 6, mood: "happy", reply: "你真係感受到長洲嘅靈魂！我好鍾意聽你咁講。" }, { text: "大魚蛋同平安包囉，好食又抵食！", delta: 2, mood: "happy", reply: "哈哈，你真係食貨嚟㗎！" }] },
        { q: "我用菲林機偷影咗張你嘅側臉，洗出嚟之後你想唔想睇？", options: [{ text: "想呀！但條件係下張相要影我哋兩個嘅合照。", delta: 9, mood: "shy", reply: "成交！呢張相我會好好珍藏喺舖頭張牆度。" }, { text: "唔知影成點，希望冇眨眼啦！", delta: 5, mood: "happy", reply: "放心，我捉拍技術一流，影得好自然㗎！" }, { text: "下次影之前講聲先嘛。", delta: -3, mood: "angry", reply: "哎呀，自然嘅表情先最靚㗎嘛，咁小氣！" }] },
        { q: "我一直想搵一個願意陪我喺海邊坐成個下晝、乜都唔做都覺得好開心嘅人。", options: [{ text: "只要喺你身邊，發呆聽海浪聲都係最奢侈嘅幸福。", delta: 10, mood: "shy", reply: "（拉住你衣袖輕輕笑）好似已經畀我搵到佢喇..." }, { text: "放假唔使睇手機、靜靜吹海風真係好正！", delta: 6, mood: "happy", reply: "係呀，你越來越似半個長洲人喇！" }, { text: "坐成個下晝會唔會好悶呀？", delta: -4, mood: "sad", reply: "原來你唔係好慣慢活..." }] }
      ],
      escortBonus: 14, escortReturnMins: 95,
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
        { id: "bus", name: "過海巴士 (968 路線)", icon: "🚌", cost: 26, mins: 78, fatigue: 13, desc: "有位坐較平，但過海隧道有機會遇上車龍。" },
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
    if (destId === "fortress_hill") {
      return [
        { id: "walk", name: "炮台山步行漫遊", icon: "🚶", cost: 0, mins: 10, fatigue: 2, desc: "就喺屋企附近，免費又輕鬆準時！" },
        { id: "tram", name: "港島叮叮電車", icon: "🚋", cost: 3, mins: 12, fatigue: 1, desc: "慢遊英皇道，極具港島情懷。" }
      ];
    }
    const isKowloon = destId === "tsim_sha_tsui" || destId === "west_kowloon";
    return [
      { id: "bus", name: isKowloon ? "過海巴士" : "電車／巴士", icon: "🚌", cost: isKowloon ? 12 : 6, mins: isKowloon ? 38 : 22, fatigue: 6, desc: "悠閒睇街景，價錢最相宜。" },
      { id: "mtr", name: "港鐵 MTR", icon: "🚇", cost: isKowloon ? 13 : 6, mins: isKowloon ? 22 : 12, fatigue: 4, desc: "班次頻密，準時可靠。" },
      { id: "taxi", name: "市區的士", icon: "🚕", cost: isKowloon ? 95 : 48, mins: isKowloon ? 15 : 8, fatigue: 2, desc: "快捷體面，趕時間必備。" }
    ];
  }
};
