// 《緣路山旮旯》主遊戲引擎與介面控制

const Game = (() => {
  const SAVE_PREFIX = "hk_farfaraway_save_";
  const WEEKDAYS = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
  const TOTAL_DAYS = 106; // 11月1日 (index 0) 至 翌年2月14日 (index 105)

  let state = null;
  let clockTimer = null;
  let activeTab = "schedule";
  let selectedJobId = null;
  let activeSmsGirl = "ching";
  let modalOpen = false;
  let tempDateCtx = null;

  function createInitialState(jobId) {
    const job = GAME_DATA.PROFESSIONS.find((p) => p.id === jobId) || GAME_DATA.PROFESSIONS[0];
    return {
      version: 1,
      jobId: job.id,
      dayIndex: 0, // 0 = 11月1日
      minuteOfDay: 7 * 60, // 07:00
      speed: 2,
      paused: false,
      money: job.startMoney,
      fatigue: 12,
      workedToday: false,
      weddingDone: false,
      heroinesUnlocked: false,
      confessionDone: false,
      inventory: {}, // giftId -> count
      affection: { ching: 10, yannes: 10, sum: 10 },
      smsChattedToday: { ching: false, yannes: false, sum: false },
      smsTopicIdx: { ching: 0, yannes: 0, sum: 0 },
      dateDialogIdx: { ching: 0, yannes: 0, sum: 0 },
      smsHistory: { ching: [], yannes: [], sum: [] },
      scheduledDate: null, // { girlId, dayIndex, hour, spotId, spotName, cost, duration, started }
      stats: { totalEarned: 0, datesCompleted: 0, escortsCompleted: 0, giftsGiven: 0 },
      logs: [`你搬入炮台山寓所，開始以「${job.name}」身分展開新生活！首週先適應工作節奏。`]
    };
  }

  // 日期轉換（由 11月1日 週六 起計）
  function getDateInfo(dayIdx) {
    const d = Math.max(0, Math.min(TOTAL_DAYS - 1, dayIdx));
    let month, day;
    if (d < 30) {
      month = 11; day = d + 1;
    } else if (d < 61) {
      month = 12; day = d - 29;
    } else if (d < 92) {
      month = 1; day = d - 60;
    } else {
      month = 2; day = d - 91;
    }
    const weekdayNum = (6 + d) % 7; // Nov 1 = Saturday (6)
    const isValentine = month === 2 && day === 14;
    return {
      month,
      day,
      weekdayNum,
      weekdayLabel: WEEKDAYS[weekdayNum],
      text: `${month}月${day}日 (${WEEKDAYS[weekdayNum]})`,
      isValentine
    };
  }

  function formatTime(mins) {
    const wrapped = ((mins % 1440) + 1440) % 1440;
    const h = Math.floor(wrapped / 60);
    const m = Math.floor(wrapped % 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function getJob() {
    return GAME_DATA.PROFESSIONS.find((p) => p.id === state.jobId) || GAME_DATA.PROFESSIONS[0];
  }

  function isWorkday(dayIdx) {
    const job = getJob();
    const info = getDateInfo(dayIdx);
    return !job.daysOff.includes(info.weekdayNum);
  }

  function addLog(msg) {
    const d = getDateInfo(state.dayIndex);
    state.logs.unshift(`[${d.month}/${d.day} ${formatTime(state.minuteOfDay)}] ${msg}`);
    if (state.logs.length > 35) state.logs.pop();
  }

  function toast(msg) {
    const c = document.getElementById("toast-container");
    if (!c) return;
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s";
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  // 安全讀寫 localStorage
  function saveToSlot(slotName) {
    if (!state) return false;
    try {
      const payload = {
        savedAt: new Date().toLocaleString("zh-HK"),
        state
      };
      localStorage.setItem(SAVE_PREFIX + slotName, JSON.stringify(payload));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadFromSlot(slotName) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slotName);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function hasAnySave() {
    return ["auto", "slot1", "slot2", "slot3"].some((k) => !!loadFromSlot(k));
  }

  // 畫面切換
  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = document.getElementById(id);
    if (target) target.classList.add("active");
    if (id === "screen-main") {
      HKMap.init();
      HKMap.renderBaseMarkers(state && state.heroinesUnlocked);
    }
  }

  // 封面與職業選擇
  function initCover() {
    const loadBtn = document.getElementById("btn-cover-load");
    if (loadBtn) loadBtn.disabled = !hasAnySave();
  }

  function openJobSelect() {
    SoundFX.unlock();
    SoundFX.click();
    renderJobGrid();
    showScreen("screen-job");
  }

  function renderJobGrid() {
    const grid = document.getElementById("job-grid");
    if (!grid) return;
    grid.innerHTML = GAME_DATA.PROFESSIONS.map((p) => {
      const offStr = p.daysOff.map((d) => WEEKDAYS[d]).join("、");
      const sel = selectedJobId === p.id ? "selected" : "";
      return `
        <div class="job-card ${sel}" data-job-id="${p.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:1.05rem;font-weight:900;">${p.icon} ${p.name}</span>
            <span style="font-size:0.75rem;font-weight:800;background:#ffe4eb;color:#eb5e7d;padding:2px 7px;border-radius:999px;border:1.5px solid #241b35;">${p.scheduleType}</span>
          </div>
          <div style="font-size:0.8rem;color:#4e4366;line-height:1.4;">${p.desc}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:0.78rem;font-weight:700;margin-top:4px;background:#fff9f2;padding:6px;border-radius:8px;border:1.5px solid #e5d8eb;">
            <span>⏰ ${String(p.shiftStart).padStart(2, "0")}:00-${String(p.shiftEnd).padStart(2, "0")}:00</span>
            <span>💰 日薪 $${p.dailyPay}</span>
            <span>😮‍💨 疲勞 +${p.fatigueCost}</span>
            <span>🌴 休：${offStr}</span>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".job-card").forEach((card) => {
      card.addEventListener("click", () => {
        SoundFX.click();
        selectedJobId = card.dataset.jobId;
        renderJobGrid();
        const startBtn = document.getElementById("btn-start-with-job");
        if (startBtn) startBtn.disabled = false;
      });
    });
  }

  function pickRandomJob() {
    SoundFX.unlock();
    SoundFX.fanfare();
    const list = GAME_DATA.PROFESSIONS;
    const chosen = list[Math.floor(Math.random() * list.length)];
    selectedJobId = chosen.id;
    renderJobGrid();
    const startBtn = document.getElementById("btn-start-with-job");
    if (startBtn) startBtn.disabled = false;
    toast(`🎲 命運抽中：${chosen.icon} ${chosen.name}！`);
  }

  function startNewGame() {
    if (!selectedJobId) {
      toast("請先選擇一個職業，或按「隨機抽取」！");
      return;
    }
    SoundFX.unlock();
    SoundFX.fanfare();
    state = createInitialState(selectedJobId);
    activeTab = "schedule";
    saveToSlot("auto");
    showScreen("screen-main");
    renderAll();
    startClock();
    toast("歡迎來到炮台山！先體驗第一週的工作與作息吧。");
  }

  // 主遊戲時鐘迴圈
  function stopClock() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  }

  function startClock() {
    stopClock();
    clockTimer = setInterval(() => {
      if (!state || state.paused || modalOpen || state.confessionDone) return;
      advanceMinutes(state.speed);
    }, 180);
  }

  function setSpeed(spd) {
    SoundFX.click();
    state.speed = spd;
    state.paused = false;
    renderHUD();
  }

  function togglePause() {
    SoundFX.click();
    state.paused = !state.paused;
    renderHUD();
  }

  function advanceMinutes(mins) {
    state.minuteOfDay += mins;

    const job = getJob();
    const workToday = isWorkday(state.dayIndex);

    // 檢查是否到達當日約會出發時間（約會前 90 分鐘提示出門）
    if (
      state.scheduledDate &&
      !state.scheduledDate.started &&
      state.scheduledDate.dayIndex === state.dayIndex &&
      state.minuteOfDay >= state.scheduledDate.hour * 60 - 90
    ) {
      state.scheduledDate.started = true;
      openTransitModal(state.scheduledDate);
      return;
    }

    // 檢查下班結算
    if (workToday && !state.workedToday && state.minuteOfDay >= job.shiftEnd * 60) {
      completeWorkShift();
    }

    // 第 7 日（11月7日）19:00 觸發朋友婚禮事件
    if (state.dayIndex === 6 && !state.weddingDone && state.minuteOfDay >= 19 * 60) {
      triggerWeddingEvent();
      return;
    }

    // 2月14日 12:00 觸發情人節表白結局
    if (state.dayIndex >= TOTAL_DAYS - 1 && !state.confessionDone && state.minuteOfDay >= 12 * 60) {
      openConfessionModal();
      return;
    }

    // 超過凌晨 00:00 自動入睡至翌日 07:00
    if (state.minuteOfDay >= 24 * 60) {
      sleepToNextDay(true);
      return;
    }

    renderHUD();
  }

  function completeWorkShift() {
    const job = getJob();
    state.workedToday = true;
    let pay = job.dailyPay;
    let note = "";
    if (state.fatigue >= 80) {
      pay = Math.round(pay * 0.72);
      note = "（因過度疲勞表現失準，薪金減扣！）";
    }
    state.money += pay;
    state.stats.totalEarned += pay;
    state.fatigue = Math.min(100, state.fatigue + job.fatigueCost);
    SoundFX.coin();
    addLog(`完成「${job.name}」工作，獲得日薪 HK$${pay}${note}`);
    toast(`💼 下班了！進帳 HK$${pay}`);
    renderAll();
  }

  function skipWorkShift() {
    if (!state || modalOpen) return;
    const job = getJob();
    if (!isWorkday(state.dayIndex)) {
      toast("今日係休假日，唔使返工，可以放鬆或約會！");
      return;
    }
    if (state.workedToday) {
      toast("今日已經完成工作了！");
      return;
    }
    // 若當日稍後有約會而且在上班時間內，確保唔會跳過約會
    if (
      state.scheduledDate &&
      !state.scheduledDate.started &&
      state.scheduledDate.dayIndex === state.dayIndex &&
      state.scheduledDate.hour <= job.shiftEnd
    ) {
      state.minuteOfDay = Math.max(state.minuteOfDay, state.scheduledDate.hour * 60 - 90);
      state.scheduledDate.started = true;
      openTransitModal(state.scheduledDate);
      return;
    }

    SoundFX.click();
    state.minuteOfDay = Math.max(state.minuteOfDay, job.shiftEnd * 60);
    completeWorkShift();
    if (state.dayIndex === 6 && !state.weddingDone && state.minuteOfDay >= 19 * 60) {
      triggerWeddingEvent();
    }
  }

  function restAtHome() {
    if (!state || modalOpen) return;
    SoundFX.click();
    if (state.fatigue <= 5) {
      toast("你精神飽滿，唔需要再唞啦！");
      return;
    }
    state.fatigue = Math.max(0, state.fatigue - 24);
    state.minuteOfDay += 90;
    addLog("在炮台山寓所小睡片刻，恢復了不少精力。");
    toast("🛋️ 小睡 1.5 小時，疲勞度 -24");
    if (state.minuteOfDay >= 24 * 60) {
      sleepToNextDay(true);
    } else {
      renderAll();
    }
  }

  function sleepToNextDay(autoLate = false) {
    if (!state) return;
    // 若未到 2月14日，檢查今日是否有未出發的約會
    if (
      !autoLate &&
      state.scheduledDate &&
      !state.scheduledDate.started &&
      state.scheduledDate.dayIndex === state.dayIndex
    ) {
      toast("今日仲有約會未出發！唔可以就咁瞓覺呀！");
      return;
    }

    // 第 7 日晚上未參加婚禮不可跳過
    if (state.dayIndex === 6 && !state.weddingDone) {
      state.minuteOfDay = 19 * 60;
      triggerWeddingEvent();
      return;
    }

    if (state.dayIndex >= TOTAL_DAYS - 1) {
      openConfessionModal();
      return;
    }

    // 根據入睡時間計算恢復量（越夜瞓恢復越少）
    const recover = state.minuteOfDay >= 24 * 60 ? 28 : state.minuteOfDay >= 22 * 60 ? 40 : 52;
    state.fatigue = Math.max(0, state.fatigue - recover);
    state.dayIndex += 1;
    state.minuteOfDay = 7 * 60;
    state.workedToday = false;
    state.smsChattedToday = { ching: false, yannes: false, sum: false };

    // 清理過期未觸發約會
    if (state.scheduledDate && state.scheduledDate.dayIndex < state.dayIndex) {
      state.scheduledDate = null;
    }

    HKMap.clearRoute();
    saveToSlot("auto");

    const info = getDateInfo(state.dayIndex);
    addLog(`新的一天開始：${info.text}，睡眠恢復了 ${recover} 點體力。`);
    if (info.isValentine) {
      toast("💝 今日係 2 月 14 日情人節！準備好表白嗎？");
    }
    renderAll();
  }

  // --- 朋友婚禮事件（第7日晚上）---
  function triggerWeddingEvent() {
    state.weddingDone = true;
    modalOpen = true;
    SoundFX.fanfare();

    const steps = [
      {
        title: "🎊 朋友的婚禮（11月7日 晚上）",
        speaker: "旁白",
        img: "assets/cover.jpg",
        emotion: "✨ 命運邂逅",
        text: "辛苦工作了一星期，你換上整齊西裝出席大學好友在維港酒店舉辦的婚禮。酒席間，好友熱情地向你介紹三位不同圈子、但剛好都住在香港『山旮旯』地區的女生……"
      },
      {
        title: "🎊 認識新朋友（1 / 3）",
        speaker: "林知晴（將軍澳・室內設計師）",
        img: GAME_DATA.HEROINES.ching.img,
        emotion: "😊 溫柔微笑",
        text: GAME_DATA.HEROINES.ching.weddingIntro
      },
      {
        title: "🎊 認識新朋友（2 / 3）",
        speaker: "蘇雅妍（元朗・金融分析師）",
        img: GAME_DATA.HEROINES.yannes.img,
        emotion: "✨ 優雅大方",
        text: GAME_DATA.HEROINES.yannes.weddingIntro
      },
      {
        title: "🎊 認識新朋友（3 / 3）",
        speaker: "陳海澄（長洲・咖啡店店主）",
        img: GAME_DATA.HEROINES.sum.img,
        emotion: "😆 活潑開朗",
        text: GAME_DATA.HEROINES.sum.weddingIntro
      }
    ];

    let idx = 0;
    function renderStep() {
      const s = steps[idx];
      const isLast = idx === steps.length - 1;
      openVNModal(`
        <div style="font-weight:900;font-size:1.1rem;margin-bottom:12px;color:#eb5e7d;">${s.title}</div>
        <div class="vn-stage">
          <div class="vn-portrait-wrap">
            <img src="${s.img}" alt="${s.speaker}">
            <span class="emotion-tag">${s.emotion}</span>
          </div>
          <div class="vn-dialogue-box">
            <div class="vn-speaker">${s.speaker}</div>
            <p style="margin:0 0 16px;line-height:1.65;font-size:0.96rem;">${s.text}</p>
            <div style="display:flex;justify-content:flex-end;">
              <button class="manga-btn manga-btn-primary" id="btn-wedding-next">${isLast ? "交換聯絡方式，展開戀愛物語 💕" : "繼續 ▶"}</button>
            </div>
          </div>
        </div>
      `);
      document.getElementById("btn-wedding-next").addEventListener("click", () => {
        SoundFX.click();
        if (!isLast) {
          idx++;
          renderStep();
        } else {
          state.heroinesUnlocked = true;
          // 初始化各女生首句問候短訊
          Object.values(GAME_DATA.HEROINES).forEach((g) => {
            state.smsHistory[g.id].push({
              from: "girl",
              text: `哈囉！我係昨晚婚禮認識嘅${g.name}～好高興交換到聯絡方式，得閒可以搵我傾計呀！`
            });
          });
          HKMap.renderBaseMarkers(true);
          addLog("在朋友婚禮認識了林知晴（將軍澳）、蘇雅妍（元朗）、陳海澄（長洲）！已解鎖手機短訊與約會功能。");
          closeVNModal();
          activeTab = "sms";
          saveToSlot("auto");
          toast("📱 已解鎖手機短訊與香港約會地圖！");
          renderAll();
        }
      });
    }
    renderStep();
  }

  // --- 香港地圖交通赴約系統 ---
  function openTransitModal(dateObj) {
    modalOpen = true;
    const girl = GAME_DATA.HEROINES[dateObj.girlId];
    const dest = GAME_DATA.LOCATIONS[dateObj.spotId];
    const options = GAME_DATA.getTransportOptions(dateObj.spotId);
    const currentTimeStr = formatTime(state.minuteOfDay);
    const apptTimeStr = `${String(dateObj.hour).padStart(2, "0")}:00`;

    openVNModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div style="font-weight:900;font-size:1.12rem;color:#2b8a9c;">🗺️ 準備赴約：炮台山 ➔ ${dest.name}</div>
        <span class="stat-pill">⏰ 現在 ${currentTimeStr} ｜ 約定 ${apptTimeStr}</span>
      </div>
      <div style="display:flex;align-items:center;gap:12px;background:#fff5f8;border:2px solid #241b35;border-radius:12px;padding:10px;margin-bottom:12px;">
        <img src="${girl.img}" alt="${girl.name}" style="width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #241b35;">
        <div style="font-size:0.88rem;line-height:1.45;">
          <strong>${girl.name}</strong> 正在 <strong>${dateObj.spotName}</strong> 等你！<br>
          選擇不同香港交通工具會影響 <strong>車費、到達時間、準時度及疲勞度</strong>。（現有現金：HK$${state.money}）
        </div>
      </div>
      <div style="display:grid;gap:10px;" id="transit-options-list">
        ${options.map((t, i) => {
          const arrivalMin = state.minuteOfDay + t.mins;
          const isLate = arrivalMin > dateObj.hour * 60 + 5;
          const canAfford = state.money >= t.cost;
          return `
            <button class="manga-btn" data-tidx="${i}" ${canAfford ? "" : "disabled"} style="justify-content:space-between;text-align:left;padding:12px 14px;width:100%;">
              <div>
                <div style="font-size:0.98rem;font-weight:900;">${t.icon} ${t.name}</div>
                <div style="font-size:0.8rem;font-weight:500;color:#4e4366;">${t.desc}</div>
              </div>
              <div style="text-align:right;white-space:nowrap;font-size:0.82rem;">
                <div style="color:#eb5e7d;font-weight:900;">HK$${t.cost}</div>
                <div>⏱️ ${t.mins}分 (${isLate ? '<span style="color:#dc2626;">會遲到!</span>' : '<span style="color:#16a34a;">準時</span>'})</div>
                <div>😮‍💨 +${t.fatigue}</div>
              </div>
            </button>
          `;
        }).join("")}
      </div>
    `);

    document.querySelectorAll("#transit-options-list button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = options[Number(btn.dataset.tidx)];
        SoundFX.transit();
        state.money = Math.max(0, state.money - chosen.cost);
        state.fatigue = Math.min(100, state.fatigue + chosen.fatigue);
        state.minuteOfDay += chosen.mins;
        const isLate = state.minuteOfDay > dateObj.hour * 60 + 5;

        // 暫時關閉視窗讓玩家在主畫面香港地圖睇動畫移動，移動完再進入約會劇情！
        closeVNModal();
        modalOpen = true; // 保持時鐘暫停
        toast(`${chosen.icon} 乘搭${chosen.name}前往${dest.name}中……`);

        HKMap.animateRoute("fortress_hill", dateObj.spotId, chosen.icon, () => {
          startVisualNovelDate(dateObj, chosen, isLate);
        });
      });
    });
  }

  // --- 戀愛模擬約會視覺小說 ---
  function startVisualNovelDate(dateObj, transport, isLate) {
    const girl = GAME_DATA.HEROINES[dateObj.girlId];
    let deltaTotal = 0;

    // 扣除約會基本消費
    const spent = Math.min(state.money, dateObj.cost);
    state.money -= spent;

    if (isLate) {
      deltaTotal -= 5;
      SoundFX.heartDown();
    } else {
      deltaTotal += 4;
      SoundFX.heartUp();
    }

    tempDateCtx = { dateObj, girl, transport, isLate, deltaTotal, step: "dialogue", giftGiven: null };
    renderDateStep();
  }

  function renderDateStep() {
    const ctx = tempDateCtx;
    const girl = ctx.girl;
    const dateObj = ctx.dateObj;

    if (ctx.step === "dialogue") {
      const dIdx = state.dateDialogIdx[girl.id] % girl.dateDialogues.length;
      const dialog = girl.dateDialogues[dIdx];
      state.dateDialogIdx[girl.id] = dIdx + 1;

      const arrivalNote = ctx.isLate
        ? `<div style="background:#fee2e2;color:#b91c1c;padding:6px 10px;border-radius:8px;font-size:0.82rem;font-weight:700;margin-bottom:10px;">⚠️ 你遲到了！${girl.nick}等了一會兒（好感度 -5）</div>`
        : `<div style="background:#dcfce7;color:#15803d;padding:6px 10px;border-radius:8px;font-size:0.82rem;font-weight:700;margin-bottom:10px;">✅ 你準時到達 ${dateObj.spotName}！${girl.nick}很開心（好感度 +4）</div>`;

      openVNModal(`
        <div style="font-weight:900;font-size:1.08rem;color:#eb5e7d;margin-bottom:10px;">💕 約會中：${dateObj.spotName}（消費 HK$${dateObj.cost}）</div>
        ${arrivalNote}
        <div class="vn-stage">
          <div class="vn-portrait-wrap">
            <img src="${girl.img}" alt="${girl.name}">
            <span class="emotion-tag">${ctx.isLate ? "😔 微微失落" : "😊 開心期待"}</span>
          </div>
          <div class="vn-dialogue-box">
            <div class="vn-speaker">${girl.name}</div>
            <p style="margin:0 0 14px;line-height:1.6;">「${dialog.q}」</p>
            <div style="display:grid;gap:8px;" id="date-reply-opts">
              ${dialog.options.map((opt, idx) => `
                <button class="manga-btn" data-oidx="${idx}" style="justify-content:flex-start;text-align:left;font-weight:700;">
                  ${["A.", "B.", "C."][idx]} ${opt.text}
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `);

      document.querySelectorAll("#date-reply-opts button").forEach((btn) => {
        btn.addEventListener("click", () => {
          const opt = dialog.options[Number(btn.dataset.oidx)];
          ctx.deltaTotal += opt.delta;
          ctx.lastReply = opt.reply;
          ctx.lastDelta = opt.delta;
          if (opt.delta >= 5) SoundFX.heartUp();
          else if (opt.delta < 0) SoundFX.heartDown();
          else SoundFX.click();
          ctx.step = "gift";
          renderDateStep();
        });
      });
      return;
    }

    if (ctx.step === "gift") {
      const ownedGifts = GAME_DATA.GIFTS.filter((g) => (state.inventory[g.id] || 0) > 0);
      const emo = ctx.lastDelta >= 7 ? "🥰 心動臉紅" : ctx.lastDelta >= 3 ? "😊 溫柔微笑" : "😐 若有所思";

      openVNModal(`
        <div style="font-weight:900;font-size:1.08rem;color:#eb5e7d;margin-bottom:10px;">🎁 對話回應與贈送禮物</div>
        <div class="vn-stage">
          <div class="vn-portrait-wrap">
            <img src="${girl.img}" alt="${girl.name}">
            <span class="emotion-tag">${emo}</span>
          </div>
          <div class="vn-dialogue-box">
            <div class="vn-speaker">${girl.name}</div>
            <p style="margin:0 0 12px;line-height:1.6;">${ctx.lastReply} <strong style="color:${ctx.lastDelta >= 0 ? "#eb5e7d" : "#dc2626"};">（好感 ${ctx.lastDelta >= 0 ? "+" : ""}${ctx.lastDelta}）</strong></p>
            <div style="font-size:0.84rem;font-weight:800;margin-bottom:8px;">要順便送一件禮物給${girl.nick}嗎？</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;" id="date-gift-list">
              ${ownedGifts.length ? ownedGifts.map((g) => `
                <button class="manga-btn manga-btn-sunset" data-gid="${g.id}" style="font-size:0.82rem;">
                  ${g.icon} ${g.name} (x${state.inventory[g.id]})
                </button>
              `).join("") : `<span style="font-size:0.82rem;color:#6b7280;">（背包暫無禮物，平日可在「禮物商店」預先購買）</span>`}
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button class="manga-btn manga-btn-primary" id="btn-skip-gift">進入約會尾聲 ▶</button>
            </div>
          </div>
        </div>
      `);

      document.querySelectorAll("#date-gift-list button").forEach((btn) => {
        btn.addEventListener("click", () => {
          const gift = GAME_DATA.GIFTS.find((g) => g.id === btn.dataset.gid);
          if (!gift || !state.inventory[gift.id]) return;
          state.inventory[gift.id]--;
          state.stats.giftsGiven++;
          const bonus = gift.likes[girl.id] || 5;
          ctx.deltaTotal += bonus;
          ctx.giftGiven = { gift, bonus };
          SoundFX.heartUp();
          toast(`🎁 送出${gift.name}！${girl.nick}好感度 +${bonus}`);
          ctx.step = "escort";
          renderDateStep();
        });
      });

      document.getElementById("btn-skip-gift").addEventListener("click", () => {
        SoundFX.click();
        ctx.step = "escort";
        renderDateStep();
      });
      return;
    }

    if (ctx.step === "escort") {
      // 推進約會時間
      const endMins = state.minuteOfDay + dateObj.duration * 60;
      const escortBackMins = endMins + girl.escortReturnMins * 2;
      const giftLine = ctx.giftGiven
        ? `<div style="background:#fef3c7;border:1.5px solid #241b35;border-radius:10px;padding:7px 10px;font-size:0.84rem;margin-bottom:10px;">🎁 ${girl.nick}收到 <strong>${ctx.giftGiven.gift.name}</strong> 非常驚喜！（好感度 +${ctx.giftGiven.bonus}）</div>`
        : "";

      openVNModal(`
        <div style="font-weight:900;font-size:1.08rem;color:#2b8a9c;margin-bottom:10px;">🌃 約會尾聲：要送她回「${girl.districtName}」嗎？</div>
        ${giftLine}
        <div class="vn-stage">
          <div class="vn-portrait-wrap">
            <img src="${girl.img}" alt="${girl.name}">
            <span class="emotion-tag">🌙 依依不捨</span>
          </div>
          <div class="vn-dialogue-box">
            <div class="vn-speaker">${girl.name}</div>
            <p style="margin:0 0 12px;line-height:1.6;">
              「已經 <strong>${formatTime(endMins)}</strong> 喇，今晚真係好開心！我都要返<strong>${girl.districtName}</strong>屋企了……」
            </p>
            <div style="display:grid;gap:8px;">
              <button class="manga-btn manga-btn-primary" id="btn-escort-yes" style="justify-content:space-between;text-align:left;width:100%;">
                <span>❤️ 堅持送她回${girl.districtName}樓下再返炮台山</span>
                <span style="font-size:0.78rem;white-space:nowrap;">好感 +${girl.escortBonus} ｜ 返抵 ${formatTime(escortBackMins)} ｜ 疲勞 +${Math.round(girl.escortReturnMins / 3.5)}</span>
              </button>
              <button class="manga-btn" id="btn-escort-no" style="justify-content:space-between;text-align:left;width:100%;">
                <span>👋 在車站／碼頭道別，各自回家休息</span>
                <span style="font-size:0.78rem;white-space:nowrap;">好感 +1 ｜ 返抵 ${formatTime(endMins + 25)} ｜ 疲勞 +5</span>
              </button>
            </div>
          </div>
        </div>
      `);

      document.getElementById("btn-escort-yes").addEventListener("click", () => {
        SoundFX.heartUp();
        ctx.deltaTotal += girl.escortBonus;
        state.stats.escortsCompleted++;
        state.minuteOfDay = escortBackMins;
        state.fatigue = Math.min(100, state.fatigue + Math.round(girl.escortReturnMins / 3.5));
        closeVNModal();
        modalOpen = true;
        toast(`🌙 正送${girl.nick}回${girl.districtName}……`);
        HKMap.animateRoute(dateObj.spotId, girl.districtId, "🌙", () => {
          finishDateSummary(true);
        });
      });

      document.getElementById("btn-escort-no").addEventListener("click", () => {
        SoundFX.click();
        ctx.deltaTotal += 1;
        state.minuteOfDay = endMins + 25;
        state.fatigue = Math.min(100, state.fatigue + 5);
        finishDateSummary(false);
      });
    }
  }

  function finishDateSummary(escorted) {
    const ctx = tempDateCtx;
    const girl = ctx.girl;
    state.affection[girl.id] = Math.max(0, Math.min(100, state.affection[girl.id] + ctx.deltaTotal));
    state.stats.datesCompleted++;
    state.scheduledDate = null;

    openVNModal(`
      <div style="font-weight:900;font-size:1.12rem;color:#eb5e7d;margin-bottom:10px;">✨ 約會結算</div>
      <div class="vn-stage">
        <div class="vn-portrait-wrap">
          <img src="${girl.img}" alt="${girl.name}">
          <span class="emotion-tag">${escorted ? "💖 感動心動" : "😊 滿足微笑"}</span>
        </div>
        <div class="vn-dialogue-box">
          <div class="vn-speaker">${girl.name}</div>
          <p style="margin:0 0 12px;line-height:1.6;">
            ${escorted ? girl.escortDialogue : `「今日同你玩得好開心！你都早啲返炮台山休息呀，聽日再傾！」`}
          </p>
          <div style="background:#fff5f8;border:2px solid #241b35;border-radius:12px;padding:10px;font-size:0.86rem;margin-bottom:14px;">
            <div>💕 本次好感度變化：<strong>${ctx.deltaTotal >= 0 ? "+" : ""}${ctx.deltaTotal}</strong>（目前：<strong>${state.affection[girl.id]} / 100</strong>）</div>
            <div>🕒 回到炮台山時間：<strong>${formatTime(state.minuteOfDay)}</strong> ｜ 😮‍💨 疲勞度：<strong>${state.fatigue}%</strong></div>
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button class="manga-btn manga-btn-primary" id="btn-date-done">回到炮台山寓所</button>
          </div>
        </div>
      </div>
    `);

    addLog(`與${girl.name}在${ctx.dateObj.spotName}約會${escorted ? "並親自送她回" + girl.districtName : ""}，好感度 ${ctx.deltaTotal >= 0 ? "+" : ""}${ctx.deltaTotal}！`);

    document.getElementById("btn-date-done").addEventListener("click", () => {
      SoundFX.click();
      HKMap.clearRoute();
      HKMap.focusAll();
      closeVNModal();
      if (state.minuteOfDay >= 24 * 60) {
        sleepToNextDay(true);
      } else {
        saveToSlot("auto");
        renderAll();
      }
    });
  }

  // --- 2月14日 情人節告白結局 ---
  function openConfessionModal() {
    modalOpen = true;
    SoundFX.fanfare();
    const heroines = Object.values(GAME_DATA.HEROINES);

    openVNModal(`
      <div style="text-align:center;margin-bottom:14px;">
        <div style="font-size:1.35rem;font-weight:900;color:#eb5e7d;">💝 2 月 14 日・情人節命運表白</div>
        <p style="font-size:0.9rem;color:#4e4366;margin:6px 0 0;">從 11 月到 2 月，三個多月的奔波與陪伴，你決定向哪一位女生表白心意？</p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;" id="confess-grid">
        ${heroines.map((g) => `
          <div class="manga-card" style="padding:12px;text-align:center;display:flex;flex-direction:column;gap:8px;">
            <img src="${g.img}" alt="${g.name}" style="width:100%;height:190px;object-fit:cover;object-position:top;border-radius:10px;border:2px solid #241b35;">
            <div style="font-weight:900;font-size:1rem;">${g.name}</div>
            <div style="font-size:0.8rem;color:#4e4366;">${g.districtName}・${g.job}</div>
            <div style="font-weight:800;color:#eb5e7d;">❤️ 好感度：${state.affection[g.id]} / 100</div>
            <button class="manga-btn manga-btn-primary" data-cid="${g.id}" style="width:100%;">向${g.nick}表白 💌</button>
          </div>
        `).join("")}
      </div>
      <div style="text-align:center;margin-top:14px;">
        <button class="manga-btn" id="btn-confess-solo">今年先專注事業，保持單身</button>
      </div>
    `);

    document.querySelectorAll("#confess-grid button").forEach((btn) => {
      btn.addEventListener("click", () => {
        triggerEnding(btn.dataset.cid);
      });
    });
    document.getElementById("btn-confess-solo").addEventListener("click", () => {
      triggerEnding(null);
    });
  }

  function triggerEnding(girlId) {
    state.confessionDone = true;
    closeVNModal();
    stopClock();

    const endCard = document.getElementById("ending-card");
    const job = getJob();
    let badge, title, img, quote;

    if (!girlId) {
      badge = "🏙️ 炮台山獨行俠結局";
      title = "事業為先・自由自在的香港日常";
      img = "assets/cover.jpg";
      quote = `你選擇暫時不表白，專注於「${job.name}」的事業發展。或許下一年的冬天，緣分會在下一個港鐵站或碼頭等你。`;
    } else {
      const g = GAME_DATA.HEROINES[girlId];
      const aff = state.affection[girlId];
      img = g.img;
      if (aff >= 80) {
        SoundFX.fanfare();
        badge = "💖 TRUE END・戀愛成就";
        title = `緣路山旮旯：與${g.name}攜手共度未來`;
        quote = g.confessionSuccess;
      } else if (aff >= 50) {
        SoundFX.heartUp();
        badge = "🌸 FRIEND END・友達以上";
        title = `差一步的心動：${g.name}的好人卡`;
        quote = g.confessionFriend;
      } else {
        SoundFX.heartDown();
        badge = "🌧️ NORMAL END・擦肩而過";
        title = `未能跨越的距離：與${g.name}止步於朋友`;
        quote = g.confessionFail;
      }
    }

    endCard.innerHTML = `
      <div style="display:inline-block;background:#eb5e7d;color:#fff;font-weight:900;padding:4px 14px;border-radius:999px;border:2px solid #241b35;margin-bottom:10px;">${badge}</div>
      <h2 style="margin:0 0 14px;font-size:1.5rem;font-weight:900;">${title}</h2>
      <img src="${img}" alt="結局插畫" style="width:240px;max-width:100%;border-radius:16px;border:3px solid #241b35;box-shadow:4px 4px 0 #241b35;margin-bottom:16px;">
      <p style="font-size:1rem;line-height:1.7;background:#fff;border:2px solid #241b35;border-radius:14px;padding:14px 16px;text-align:left;margin:0 0 16px;">${quote}</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:18px;font-size:0.84rem;font-weight:700;">
        <div class="stat-pill" style="justify-content:center;">💼 ${job.name}</div>
        <div class="stat-pill" style="justify-content:center;">💰 結餘 $${state.money}</div>
        <div class="stat-pill" style="justify-content:center;">💕 約會 ${state.stats.datesCompleted} 次</div>
        <div class="stat-pill" style="justify-content:center;">🌙 送回家 ${state.stats.escortsCompleted} 次</div>
      </div>
      <button class="manga-btn manga-btn-primary" id="btn-ending-restart" style="font-size:1rem;padding:10px 22px;">🔄 重新開始新的人生</button>
    `;

    showScreen("screen-ending");
    document.getElementById("btn-ending-restart").addEventListener("click", () => {
      SoundFX.click();
      showScreen("screen-cover");
      initCover();
    });
  }

  // --- 暫停與存檔／讀檔視窗 ---
  function openSaveLoadModal(fromCover = false) {
    SoundFX.click();
    modalOpen = true;
    const slots = [
      { key: "auto", label: "自動存檔 (Auto)" },
      { key: "slot1", label: "存檔欄位 1" },
      { key: "slot2", label: "存檔欄位 2" },
      { key: "slot3", label: "存檔欄位 3" }
    ];

    openVNModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="font-weight:900;font-size:1.12rem;">💾 遊戲暫停與存檔管理</div>
        <button class="manga-btn" id="btn-close-save">✕ 返回</button>
      </div>
      <div style="display:grid;gap:10px;" id="save-slots-list">
        ${slots.map((s) => {
          const data = loadFromSlot(s.key);
          let desc = "（空欄位）";
          if (data && data.state) {
            const st = data.state;
            const job = GAME_DATA.PROFESSIONS.find((p) => p.id === st.jobId);
            const dInfo = getDateInfo(st.dayIndex);
            desc = `${dInfo.text} ${formatTime(st.minuteOfDay)} ｜ ${job ? job.name : ""} ｜ HK$${st.money} ｜ 儲存於 ${data.savedAt}`;
          }
          return `
            <div style="background:#fff;border:2px solid #241b35;border-radius:12px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <div style="font-weight:900;font-size:0.92rem;">${s.label}</div>
                <div style="font-size:0.78rem;color:#4e4366;">${desc}</div>
              </div>
              <div style="display:flex;gap:6px;">
                ${!fromCover && s.key !== "auto" ? `<button class="manga-btn manga-btn-sunset" data-save="${s.key}">儲存</button>` : ""}
                <button class="manga-btn manga-btn-harbour" data-load="${s.key}" ${data ? "" : "disabled"}>讀取</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
      ${!fromCover ? `
        <div style="margin-top:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <button class="manga-btn" id="btn-back-cover">🏠 返回封面</button>
          <button class="manga-btn manga-btn-primary" id="btn-resume-play">▶ 繼續遊戲</button>
        </div>
      ` : ""}
    `);

    document.getElementById("btn-close-save").addEventListener("click", () => {
      SoundFX.click();
      closeVNModal();
    });
    const resumeBtn = document.getElementById("btn-resume-play");
    if (resumeBtn) {
      resumeBtn.addEventListener("click", () => {
        SoundFX.click();
        closeVNModal();
      });
    }
    const coverBtn = document.getElementById("btn-back-cover");
    if (coverBtn) {
      coverBtn.addEventListener("click", () => {
        SoundFX.click();
        saveToSlot("auto");
        stopClock();
        closeVNModal();
        showScreen("screen-cover");
        initCover();
      });
    }

    document.querySelectorAll("[data-save]").forEach((b) => {
      b.addEventListener("click", () => {
        SoundFX.coin();
        if (saveToSlot(b.dataset.save)) {
          toast("💾 已成功儲存進度！");
          openSaveLoadModal(false);
        } else {
          toast("瀏覽器目前限制本地儲存。");
        }
      });
    });

    document.querySelectorAll("[data-load]").forEach((b) => {
      b.addEventListener("click", () => {
        const loaded = loadFromSlot(b.dataset.load);
        if (!loaded || !loaded.state) return;
        SoundFX.unlock();
        SoundFX.fanfare();
        state = loaded.state;
        closeVNModal();
        showScreen("screen-main");
        renderAll();
        startClock();
        toast("📂 已讀取遊戲存檔！");
      });
    });
  }

  function openVNModal(html) {
    const bd = document.getElementById("vn-backdrop");
    const box = document.getElementById("vn-modal-body");
    if (!bd || !box) return;
    box.innerHTML = html;
    bd.classList.add("open");
    modalOpen = true;
  }

  function closeVNModal() {
    const bd = document.getElementById("vn-backdrop");
    if (bd) bd.classList.remove("open");
    modalOpen = false;
  }

  // --- UI 渲染 ---
  function renderHUD() {
    if (!state) return;
    const d = getDateInfo(state.dayIndex);
    const job = getJob();

    document.getElementById("hud-date").textContent = `📅 ${d.text}`;
    document.getElementById("hud-time").textContent = `⏰ ${formatTime(state.minuteOfDay)}`;
    document.getElementById("hud-money").textContent = `💰 HK$${state.money.toLocaleString()}`;
    document.getElementById("hud-job").textContent = `${job.icon} ${job.name}`;
    document.getElementById("hud-fatigue-text").textContent = `${state.fatigue}%`;

    const fill = document.getElementById("hud-fatigue-fill");
    fill.style.width = `${state.fatigue}%`;
    fill.style.backgroundColor = state.fatigue >= 80 ? "#dc2626" : state.fatigue >= 50 ? "#f59e56" : "#16a34a";

    const pauseBtn = document.getElementById("btn-pause-toggle");
    pauseBtn.textContent = state.paused ? "▶ 繼續" : "⏸ 暫停";

    [1, 2, 5, 10].forEach((spd) => {
      const btn = document.getElementById(`btn-spd-${spd}`);
      if (btn) btn.classList.toggle("manga-btn-active", !state.paused && state.speed === spd);
    });

    const skipBtn = document.getElementById("btn-skip-work");
    if (skipBtn) {
      skipBtn.disabled = !isWorkday(state.dayIndex) || state.workedToday;
    }
  }

  function renderTabs() {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === activeTab);
    });

    const box = document.getElementById("tab-content-box");
    if (!box || !state) return;

    if (activeTab === "schedule") renderScheduleTab(box);
    else if (activeTab === "sms") renderSmsTab(box);
    else if (activeTab === "shop") renderShopTab(box);
    else if (activeTab === "girls") renderGirlsTab(box);
  }

  function renderScheduleTab(box) {
    const job = getJob();
    const d = getDateInfo(state.dayIndex);
    const workToday = isWorkday(state.dayIndex);
    const phaseBanner = !state.heroinesUnlocked
      ? `<div style="background:#fef3c7;border:2px solid #241b35;border-radius:12px;padding:10px;font-size:0.84rem;margin-bottom:12px;">
           <strong>📖 序章・職業體驗週（第 ${state.dayIndex + 1} / 7 天）</strong><br>
           先熟習「${job.name}」的班次與體力節奏。11月7日晚上 19:00 將出席朋友婚禮，邂逅三位女主角！
         </div>`
      : `<div style="background:#ffe4eb;border:2px solid #241b35;border-radius:12px;padding:10px;font-size:0.84rem;margin-bottom:12px;">
           <strong>💕 戀愛進行中（距離情人節表白還有 ${Math.max(0, TOTAL_DAYS - 1 - state.dayIndex)} 天）</strong><br>
           平日返工儲錢、買禮物，記得打開「手機短訊」同女生傾計約會！
         </div>`;

    const dateBanner = state.scheduledDate
      ? (() => {
          const g = GAME_DATA.HEROINES[state.scheduledDate.girlId];
          const dt = getDateInfo(state.scheduledDate.dayIndex);
          return `<div style="background:#e0f4f7;border:2px solid #241b35;border-radius:12px;padding:10px;font-size:0.85rem;margin-bottom:12px;">
            🗓️ <strong>已預約約會</strong>：${dt.text} ${String(state.scheduledDate.hour).padStart(2, "0")}:00 與 <strong>${g.name}</strong> 於 <strong>${state.scheduledDate.spotName}</strong>（約會前 1.5 小時自動出發）
          </div>`;
        })()
      : "";

    box.innerHTML = `
      ${phaseBanner}
      ${dateBanner}
      <div style="background:#fff9f2;border:2px solid #241b35;border-radius:12px;padding:12px;margin-bottom:12px;">
        <div style="font-weight:900;margin-bottom:6px;">📍 今日狀態（炮台山寓所）</div>
        <div style="font-size:0.86rem;line-height:1.55;">
          • 班次：${workToday ? `今日上班 (${String(job.shiftStart).padStart(2, "0")}:00 - ${String(job.shiftEnd).padStart(2, "0")}:00)｜${state.workedToday ? "✅ 已下班" : "⏳ 待完成"}` : "🌴 今日休假日（自由安排！）"}<br>
          • 體力提示：${state.fatigue >= 80 ? "⚠️ 過度疲勞！返工會被扣薪，請盡快休息。" : "精神狀態良好。"}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          <button class="manga-btn manga-btn-sunset" id="act-skip-work" ${(!workToday || state.workedToday) ? "disabled" : ""}>⏩ 跳過上班領日薪</button>
          <button class="manga-btn manga-btn-harbour" id="act-rest">🛋️ 在家小睡 (-24疲勞)</button>
          <button class="manga-btn manga-btn-dark" id="act-sleep">🌙 睡覺到翌日 07:00</button>
          ${d.isValentine ? `<button class="manga-btn manga-btn-primary" id="act-confess-now">💝 立即前往情人節表白！</button>` : ""}
        </div>
      </div>
      <div style="font-weight:900;font-size:0.9rem;margin-bottom:6px;">📝 炮台山生活日誌</div>
      <div class="log-feed">
        ${state.logs.map((l) => `<div class="log-entry">${l}</div>`).join("")}
      </div>
    `;

    document.getElementById("act-skip-work").addEventListener("click", skipWorkShift);
    document.getElementById("act-rest").addEventListener("click", restAtHome);
    document.getElementById("act-sleep").addEventListener("click", () => {
      SoundFX.click();
      sleepToNextDay(false);
    });
    const cBtn = document.getElementById("act-confess-now");
    if (cBtn) cBtn.addEventListener("click", openConfessionModal);
  }

  function renderSmsTab(box) {
    if (!state.heroinesUnlocked) {
      box.innerHTML = `<div style="text-align:center;padding:34px 12px;color:#4e4366;">
        <div style="font-size:2rem;margin-bottom:8px;">📱</div>
        <strong>尚未解鎖短訊聯絡人</strong><br>
        <span style="font-size:0.86rem;">先完成第一週工作，於 11 月 7 日晚上出席朋友婚禮認識三位女主角！</span>
      </div>`;
      return;
    }

    const g = GAME_DATA.HEROINES[activeSmsGirl];
    const history = state.smsHistory[g.id] || [];
    const topic = g.smsTopics[state.smsTopicIdx[g.id] % g.smsTopics.length];
    const chatted = state.smsChattedToday[g.id];

    box.innerHTML = `
      <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
        ${Object.values(GAME_DATA.HEROINES).map((h) => `
          <button class="manga-btn ${activeSmsGirl === h.id ? "manga-btn-primary" : ""}" data-sms-girl="${h.id}" style="padding:5px 10px;font-size:0.82rem;">
            ${h.nick} (${h.districtName}) ❤️${state.affection[h.id]}
          </button>
        `).join("")}
      </div>

      <div style="background:#fff9f2;border:2px solid #241b35;border-radius:12px;padding:10px;max-height:175px;overflow-y:auto;display:flex;flex-direction:column;margin-bottom:10px;" id="sms-history-box">
        ${history.map((m) => `<div class="chat-bubble ${m.from === "girl" ? "chat-bubble-girl" : "chat-bubble-player"}">${m.text}</div>`).join("")}
      </div>

      ${!chatted ? `
        <div style="background:#ffe4eb;border:2px solid #241b35;border-radius:12px;padding:10px;margin-bottom:10px;">
          <div style="font-size:0.82rem;font-weight:800;margin-bottom:6px;">💬 ${g.nick}傳來新訊息：「${topic.prompt}」</div>
          <div style="display:grid;gap:6px;" id="sms-reply-list">
            ${topic.replies.map((r, i) => `
              <button class="manga-btn" data-ridx="${i}" style="justify-content:flex-start;text-align:left;font-size:0.82rem;padding:7px 10px;">${r.text}</button>
            `).join("")}
          </div>
        </div>
      ` : `<div style="font-size:0.82rem;color:#16a34a;font-weight:700;margin-bottom:10px;">✅ 今日已和${g.nick}傾過計，明日可再發訊息。</div>`}

      <div style="background:#e0f4f7;border:2px solid #241b35;border-radius:12px;padding:10px;">
        <div style="font-weight:900;font-size:0.88rem;margin-bottom:6px;">🗓️ 邀約${g.name}去約會（休假：${g.daysOff.map((d) => WEEKDAYS[d]).join("、")}）</div>
        ${state.scheduledDate ? `<div style="font-size:0.82rem;color:#4e4366;">你目前已安排了一場約會，完成後才可再約下一場。</div>` : renderDateInviteForm(g)}
      </div>
    `;

    const hBox = document.getElementById("sms-history-box");
    if (hBox) hBox.scrollTop = hBox.scrollHeight;

    box.querySelectorAll("[data-sms-girl]").forEach((b) => {
      b.addEventListener("click", () => {
        SoundFX.click();
        activeSmsGirl = b.dataset.smsGirl;
        renderTabs();
      });
    });

    box.querySelectorAll("#sms-reply-list button").forEach((b) => {
      b.addEventListener("click", () => {
        const rep = topic.replies[Number(b.dataset.ridx)];
        state.smsChattedToday[g.id] = true;
        state.smsTopicIdx[g.id]++;
        state.smsHistory[g.id].push({ from: "girl", text: topic.prompt });
        state.smsHistory[g.id].push({ from: "player", text: rep.text });
        state.smsHistory[g.id].push({ from: "girl", text: rep.response });
        state.affection[g.id] = Math.max(0, Math.min(100, state.affection[g.id] + rep.delta));
        if (rep.delta >= 4) SoundFX.heartUp();
        else SoundFX.sms();
        toast(`💬 ${g.nick}好感度 ${rep.delta >= 0 ? "+" : ""}${rep.delta}`);
        renderAll();
      });
    });

    const inviteBtn = document.getElementById("btn-send-invite");
    if (inviteBtn) {
      inviteBtn.addEventListener("click", () => handleInviteSubmit(g));
    }
  }

  function renderDateInviteForm(g) {
    const aff = state.affection[g.id];
    const dayOpts = [];
    for (let offset = 1; offset <= 4; offset++) {
      const targetIdx = state.dayIndex + offset;
      if (targetIdx >= TOTAL_DAYS - 1) break;
      const dInfo = getDateInfo(targetIdx);
      const girlOff = g.daysOff.includes(dInfo.weekdayNum);
      const playerOff = !isWorkday(targetIdx);
      dayOpts.push(`<option value="${targetIdx}">${dInfo.text}（${playerOff ? "你休假" : "你上班"} / ${girlOff ? "她休假" : "她上班"}）</option>`);
    }

    const spotOpts = g.dateSpots.map((s) => {
      const unlocked = aff >= s.minAffection;
      return `<option value="${s.id}" ${unlocked ? "" : "disabled"}>${s.name} ($${s.cost})${unlocked ? "" : ` [需好感${s.minAffection}]`}</option>`;
    }).join("");

    return `
      <div style="display:grid;gap:6px;">
        <select id="invite-day" style="padding:7px;border-radius:8px;border:2px solid #241b35;font-weight:700;font-size:0.82rem;">${dayOpts.join("")}</select>
        <select id="invite-spot" style="padding:7px;border-radius:8px;border:2px solid #241b35;font-weight:700;font-size:0.82rem;">${spotOpts}</select>
        <select id="invite-hour" style="padding:7px;border-radius:8px;border:2px solid #241b35;font-weight:700;font-size:0.82rem;">
          <option value="14">下午 14:00 見面（適合雙方休假）</option>
          <option value="19">晚上 19:00 見面（適合放工後約會）</option>
          <option value="20">晚上 20:00 見面（適合較晚收工）</option>
        </select>
        <button class="manga-btn manga-btn-primary" id="btn-send-invite" style="width:100%;">💌 發出約會邀請</button>
      </div>
    `;
  }

  function handleInviteSubmit(g) {
    const dayIdx = Number(document.getElementById("invite-day").value);
    const spotId = document.getElementById("invite-spot").value;
    const hour = Number(document.getElementById("invite-hour").value);
    const spot = g.dateSpots.find((s) => s.id === spotId);
    const dInfo = getDateInfo(dayIdx);
    const girlOff = g.daysOff.includes(dInfo.weekdayNum);

    // 檢查女生時間是否配合
    if (!girlOff && hour < g.freeEveningStart) {
      SoundFX.heartDown();
      toast(`😅 ${g.nick}當日要返工，${g.freeEveningStart}:00 後先有空！請改約晚上或她的休假日。`);
      return;
    }

    state.scheduledDate = {
      girlId: g.id,
      dayIndex: dayIdx,
      hour,
      spotId: spot.id,
      spotName: spot.name,
      cost: spot.cost,
      duration: spot.duration,
      started: false
    };
    state.smsHistory[g.id].push({
      from: "player",
      text: `${dInfo.text} ${hour}:00 一齊去「${spot.name}」好嗎？`
    });
    state.smsHistory[g.id].push({
      from: "girl",
      text: `好呀！我好期待，記住當日由炮台山預早少少出門呀～`
    });
    SoundFX.heartUp();
    addLog(`成功約到${g.name}於 ${dInfo.text} ${hour}:00 前往「${spot.name}」！`);
    toast(`✅ 約會成立！${dInfo.text} ${hour}:00 見！`);
    renderAll();
  }

  function renderShopTab(box) {
    box.innerHTML = `
      <div style="font-size:0.84rem;color:#4e4366;margin-bottom:10px;">
        買定禮物放入背包，約會時贈送給對味的女生可大幅提升好感度！（現有現金：<strong>HK$${state.money.toLocaleString()}</strong>）
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;">
        ${GAME_DATA.GIFTS.map((g) => {
          const qty = state.inventory[g.id] || 0;
          const canBuy = state.money >= g.price;
          return `
            <div style="background:#fff9f2;border:2px solid #241b35;border-radius:12px;padding:9px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
              <div>
                <div style="display:flex;justify-content:space-between;font-weight:900;font-size:0.88rem;">
                  <span>${g.icon} ${g.name}</span>
                  <span style="color:#eb5e7d;">$${g.price}</span>
                </div>
                <div style="font-size:0.76rem;color:#4e4366;margin-top:3px;">${g.desc}</div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:0.76rem;font-weight:800;">持有：${qty}</span>
                <button class="manga-btn manga-btn-sunset" data-buy="${g.id}" ${canBuy ? "" : "disabled"} style="padding:4px 10px;font-size:0.78rem;">購買</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    box.querySelectorAll("[data-buy]").forEach((b) => {
      b.addEventListener("click", () => {
        const gift = GAME_DATA.GIFTS.find((g) => g.id === b.dataset.buy);
        if (!gift || state.money < gift.price) return;
        state.money -= gift.price;
        state.inventory[gift.id] = (state.inventory[gift.id] || 0) + 1;
        SoundFX.coin();
        toast(`🛍️ 已購買 ${gift.icon} ${gift.name}`);
        renderAll();
      });
    });
  }

  function renderGirlsTab(box) {
    if (!state.heroinesUnlocked) {
      box.innerHTML = `<div style="text-align:center;padding:34px 12px;color:#4e4366;">
        <div style="font-size:2rem;margin-bottom:8px;">💌</div>
        <strong>三位女主角將於 11 月 7 日朋友婚禮登場！</strong>
      </div>`;
      return;
    }

    box.innerHTML = `
      <div style="display:grid;gap:10px;">
        ${Object.values(GAME_DATA.HEROINES).map((g) => {
          const aff = state.affection[g.id];
          const stage = aff >= 80 ? "💖 戀人未滿（告白必勝）" : aff >= 50 ? "💕 曖昧升溫" : aff >= 25 ? "😊 漸漸熟絡" : "🌱 初識朋友";
          return `
            <div style="background:#fff9f2;border:2px solid #241b35;border-radius:14px;padding:10px;display:grid;grid-template-columns:76px 1fr;gap:10px;align-items:center;">
              <img src="${g.img}" alt="${g.name}" style="width:76px;height:98px;object-fit:cover;object-position:top;border-radius:10px;border:2px solid #241b35;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;">
                  <strong style="font-size:0.96rem;">${g.name}（${g.districtName}）</strong>
                  <span style="font-size:0.75rem;font-weight:800;color:#eb5e7d;">${stage}</span>
                </div>
                <div style="font-size:0.78rem;color:#4e4366;margin:3px 0;">💼 ${g.job} ｜ 🌴 休假：${g.daysOff.map((d) => WEEKDAYS[d]).join("、")}</div>
                <div style="font-size:0.76rem;color:#4e4366;margin-bottom:5px;">🎁 偏好：${g.favoriteHint}</div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <div class="heart-bar-wrap"><div class="heart-bar-fill" style="width:${aff}%"></div></div>
                  <strong style="font-size:0.8rem;color:#eb5e7d;white-space:nowrap;">${aff}/100</strong>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderAll() {
    renderHUD();
    renderTabs();
  }

  // 初始化事件綁定
  function bootstrap() {
    initCover();

    document.getElementById("btn-cover-start").addEventListener("click", openJobSelect);
    document.getElementById("btn-cover-load").addEventListener("click", () => openSaveLoadModal(true));
    document.getElementById("btn-job-random").addEventListener("click", pickRandomJob);
    document.getElementById("btn-start-with-job").addEventListener("click", startNewGame);
    document.getElementById("btn-job-back").addEventListener("click", () => {
      SoundFX.click();
      showScreen("screen-cover");
    });

    document.getElementById("btn-pause-toggle").addEventListener("click", togglePause);
    [1, 2, 5, 10].forEach((spd) => {
      document.getElementById(`btn-spd-${spd}`).addEventListener("click", () => setSpeed(spd));
    });
    document.getElementById("btn-skip-work").addEventListener("click", skipWorkShift);
    document.getElementById("btn-save-menu").addEventListener("click", () => openSaveLoadModal(false));
    document.getElementById("btn-sound-toggle").addEventListener("click", () => {
      const m = SoundFX.toggleMute();
      document.getElementById("btn-sound-toggle").textContent = m ? "🔇 靜音" : "🔊 音效";
    });
    document.getElementById("btn-map-reset").addEventListener("click", () => {
      SoundFX.click();
      HKMap.focusAll();
    });

    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.addEventListener("click", () => {
        SoundFX.click();
        activeTab = b.dataset.tab;
        renderTabs();
      });
    });
  }

  window.addEventListener("load", bootstrap);

  return { bootstrap };
})();
