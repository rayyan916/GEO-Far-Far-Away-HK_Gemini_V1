// 《緣路山旮旯》v2 主遊戲引擎：單畫面緊湊UI、增值活動、職業突發事件、4表情立繪、30+短訊與節日相片、10+約會地點、專屬結局CG

const Game = (() => {
  const SAVE_PREFIX = "hk_farfaraway_live_v1_save_";
  const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
  const TOTAL_DAYS = 106; // 11月1日 (index 0) 至 翌年2月14日 (index 105)

  const MOOD_LABELS = {
    default: "😊 微笑",
    happy: "😄 開心",
    shy: "😳 害羞",
    sad: "😢 傷心",
    angry: "😠 生氣"
  };

  let state = null;
  let clockTimer = null;
  let activeTab = "schedule";
  let selectedJobId = null;
  let activeSmsGirl = "ching";
  let modalOpen = false;
  let mapVisible = false;
  let hudMoreOpen = false;
  let showActivitiesPanel = true;
  let showLogsPanel = false;
  let tempDateCtx = null;

  function makeHeroineMap(valFn) {
    const out = {};
    Object.keys(GAME_DATA.HEROINES).forEach((id) => {
      out[id] = typeof valFn === "function" ? valFn(id) : valFn;
    });
    return out;
  }

  function ensureHeroineState(st) {
    if (!st) return st;
    st.affection = st.affection || {};
    st.girlMood = st.girlMood || {};
    st.smsChattedToday = st.smsChattedToday || {};
    st.smsTopicIdx = st.smsTopicIdx || {};
    st.holidaySmsDone = st.holidaySmsDone || {};
    st.dateDialogIdx = st.dateDialogIdx || {};
    st.smsHistory = st.smsHistory || {};
    Object.values(GAME_DATA.HEROINES).forEach((g) => {
      if (st.affection[g.id] === undefined) st.affection[g.id] = 10;
      if (!st.girlMood[g.id]) st.girlMood[g.id] = "default";
      if (st.smsChattedToday[g.id] === undefined) st.smsChattedToday[g.id] = false;
      if (st.smsTopicIdx[g.id] === undefined) st.smsTopicIdx[g.id] = 0;
      if (!st.holidaySmsDone[g.id]) st.holidaySmsDone[g.id] = {};
      if (st.dateDialogIdx[g.id] === undefined) st.dateDialogIdx[g.id] = 0;
      if (!st.smsHistory[g.id]) {
        st.smsHistory[g.id] = st.heroinesUnlocked
          ? [{ from: "girl", text: `哈囉！我是剛才在婚禮認識的${g.nick}，很高興認識你😊` }]
          : [];
      }
    });
    return st;
  }

  function createInitialState(jobId) {
    const job = GAME_DATA.PROFESSIONS.find((p) => p.id === jobId) || GAME_DATA.PROFESSIONS[0];
    return {
      version: 3,
      jobId: job.id,
      dayIndex: 0,
      minuteOfDay: 7 * 60,
      speed: 2,
      paused: false,
      money: job.startMoney,
      fatigue: 12,
      attrs: { fitness: 10, intellect: 10, cooking: 10 },
      workedToday: false,
      workEventCount: 0,
      weddingDone: false,
      heroinesUnlocked: false,
      confessionDone: false,
      inventory: {},
      affection: makeHeroineMap(10),
      girlMood: makeHeroineMap("default"),
      smsChattedToday: makeHeroineMap(false),
      smsTopicIdx: makeHeroineMap(0),
      holidaySmsDone: makeHeroineMap(() => ({})),
      dateDialogIdx: makeHeroineMap(0),
      smsHistory: makeHeroineMap(() => []),
      scheduledDate: null,
      stats: { totalEarned: 0, datesCompleted: 0, escortsCompleted: 0, giftsGiven: 0, activitiesDone: 0 },
      logs: [`你搬入炮台山寓所，以「${job.name}」身分展開新生活！首週先體驗工作節奏。`]
    };
  }

  function getDateInfo(dayIdx) {
    const d = Math.max(0, Math.min(TOTAL_DAYS - 1, dayIdx));
    let month, day;
    if (d < 30) { month = 11; day = d + 1; }
    else if (d < 61) { month = 12; day = d - 29; }
    else if (d < 92) { month = 1; day = d - 60; }
    else { month = 2; day = d - 91; }
    const weekdayNum = (6 + d) % 7;
    const holiday = SMS_DATA.HOLIDAYS[d] || null;
    const isValentine = month === 2 && day === 14;
    return {
      month, day, weekdayNum,
      weekdayLabel: WEEKDAYS[weekdayNum],
      shortText: `${month}/${day}(${WEEKDAYS[weekdayNum]})`,
      text: `${month}月${day}日 (週${WEEKDAYS[weekdayNum]})${holiday ? " " + holiday.icon : ""}`,
      holiday,
      isValentine
    };
  }

  function getActiveHolidayForDay(dayIdx) {
    for (const h of Object.values(SMS_DATA.HOLIDAYS)) {
      if (dayIdx >= h.dateRange[0] && dayIdx <= h.dateRange[1]) return h;
    }
    return null;
  }

  function formatTime(mins) {
    const wrapped = ((mins % 1440) + 1440) % 1440;
    return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(Math.floor(wrapped % 60)).padStart(2, "0")}`;
  }

  function getJob() {
    return GAME_DATA.PROFESSIONS.find((p) => p.id === state.jobId) || GAME_DATA.PROFESSIONS[0];
  }

  function isWorkday(dayIdx) {
    const job = getJob();
    const info = getDateInfo(dayIdx);
    return !job.daysOff.includes(info.weekdayNum);
  }

  function getGirlPortrait(girlId, moodOverride) {
    const g = GAME_DATA.HEROINES[girlId];
    const mood = moodOverride || (state && state.girlMood[girlId]) || "default";
    return (g.expr && g.expr[mood]) || g.img;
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
    }, 2700);
  }

  // 地圖展開／隱藏控制（配合手機與桌面單畫面閱讀）
  function setMapVisible(visible) {
    mapVisible = visible;
    const panel = document.getElementById("map-panel");
    const layout = document.getElementById("main-layout");
    const btn = document.getElementById("btn-toggle-map");
    if (!panel || !layout) return;
    panel.classList.toggle("hidden-map", !visible);
    layout.classList.toggle("map-collapsed", !visible);
    if (btn) btn.textContent = visible ? "🗺️ 隱藏地圖" : "🗺️ 展開地圖";
    if (visible) {
      HKMap.init();
      HKMap.renderBaseMarkers(state && state.heroinesUnlocked);
    }
  }

  function saveToSlot(slotName) {
    if (!state) return false;
    try {
      localStorage.setItem(SAVE_PREFIX + slotName, JSON.stringify({ savedAt: new Date().toLocaleString("zh-HK"), state }));
      return true;
    } catch (e) { return false; }
  }

  function loadFromSlot(slotName) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slotName);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function hasAnySave() {
    return ["auto", "slot1", "slot2", "slot3"].some((k) => !!loadFromSlot(k));
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = document.getElementById(id);
    if (target) target.classList.add("active");
    if (id === "screen-main") {
      // 電腦寬屏預設可選擇展開，手機與平板預設收合地圖以維持單畫面清爽
      setMapVisible(window.innerWidth >= 1060);
    }
  }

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
      const offStr = p.daysOff.map((d) => "週" + WEEKDAYS[d]).join("、");
      const sel = selectedJobId === p.id ? "selected" : "";
      return `
        <div class="job-card ${sel}" data-job-id="${p.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:1rem;font-weight:900;">${p.icon} ${p.name}</span>
            <span style="font-size:0.72rem;font-weight:800;background:#ffe4eb;color:#eb5e7d;padding:2px 6px;border-radius:999px;border:1.5px solid #241b35;">${p.scheduleType}</span>
          </div>
          <div style="font-size:0.78rem;color:#4e4366;line-height:1.38;">${p.desc}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;font-size:0.75rem;font-weight:700;background:#fff9f2;padding:5px;border-radius:8px;border:1.5px solid #e5d8eb;">
            <span>⏰ ${String(p.shiftStart).padStart(2, "0")}-${String(p.shiftEnd).padStart(2, "0")}</span>
            <span>💰 日薪 $${p.dailyPay}</span>
            <span>😮‍💨 疲勞 +${p.fatigueCost}</span>
            <span>🌴 ${offStr}</span>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".job-card").forEach((card) => {
      card.addEventListener("click", () => {
        SoundFX.click();
        selectedJobId = card.dataset.jobId;
        renderJobGrid();
        document.getElementById("btn-start-with-job").disabled = false;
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
    document.getElementById("btn-start-with-job").disabled = false;
    toast(`🎲 抽中職業：${chosen.icon} ${chosen.name}！`);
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
    toast("歡迎來到炮台山！先體驗第一週的工作與下班活動吧。");
  }

  function stopClock() {
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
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

    if (
      state.scheduledDate && !state.scheduledDate.started &&
      state.scheduledDate.dayIndex === state.dayIndex &&
      state.minuteOfDay >= state.scheduledDate.hour * 60 - 90
    ) {
      state.scheduledDate.started = true;
      openTransitModal(state.scheduledDate);
      return;
    }

    if (workToday && !state.workedToday && state.minuteOfDay >= job.shiftEnd * 60) {
      completeWorkShift();
      return;
    }

    if (state.dayIndex === 6 && !state.weddingDone && state.minuteOfDay >= 19 * 60) {
      triggerWeddingEvent();
      return;
    }

    if (state.dayIndex >= TOTAL_DAYS - 1 && !state.confessionDone && state.minuteOfDay >= 12 * 60) {
      openConfessionModal();
      return;
    }

    if (state.minuteOfDay >= 24 * 60) {
      sleepToNextDay(true);
      return;
    }

    renderHUD();
  }

  // 完成上班＋有機會觸發職業專屬突發工作事件
  function completeWorkShift() {
    const job = getJob();
    state.workedToday = true;
    let pay = job.dailyPay;
    let note = "";
    if (state.fatigue >= 80) {
      pay = Math.round(pay * 0.72);
      note = "（過度疲勞扣薪）";
    }
    state.money += pay;
    state.stats.totalEarned += pay;
    state.fatigue = Math.min(100, state.fatigue + job.fatigueCost);
    SoundFX.coin();
    addLog(`完成「${job.name}」工作，獲得日薪 HK$${pay}${note}`);
    toast(`💼 下班了！進帳 HK$${pay}`);

    // 第 2–3 個工作日必出一次，之後約 35% 機率觸發該職業專屬突發事件
    const shouldTriggerEvent =
      job.workEvents && job.workEvents.length > 0 &&
      ((state.dayIndex === 2 && state.workEventCount === 0) || Math.random() < 0.35);

    if (shouldTriggerEvent && !(state.dayIndex === 6 && !state.weddingDone)) {
      triggerWorkEvent(job);
      return;
    }

    renderAll();
    if (state.dayIndex === 6 && !state.weddingDone && state.minuteOfDay >= 19 * 60) {
      triggerWeddingEvent();
    }
  }

  function triggerWorkEvent(job) {
    const ev = job.workEvents[state.workEventCount % job.workEvents.length];
    state.workEventCount++;
    modalOpen = true;
    SoundFX.sms();

    openVNModal(`
      <div style="font-weight:900;font-size:1.08rem;color:#f59e56;margin-bottom:8px;">⚡ 職業突發情況・${job.icon} ${job.name}</div>
      <div class="vn-dialogue-box" style="margin-bottom:12px;">
        <div class="vn-speaker" style="background:#2b8a9c;">${ev.title}</div>
        <p style="margin:0 0 12px;line-height:1.6;font-size:0.92rem;">${ev.desc}</p>
        <div style="display:grid;gap:8px;" id="work-ev-choices">
          ${ev.choices.map((c, i) => `
            <button class="manga-btn" data-cidx="${i}" style="justify-content:flex-start;text-align:left;width:100%;">${i + 1}. ${c.text}</button>
          `).join("")}
        </div>
      </div>
    `);

    document.querySelectorAll("#work-ev-choices button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ch = ev.choices[Number(btn.dataset.cidx)];
        state.money = Math.max(0, state.money + (ch.money || 0));
        if (ch.money > 0) state.stats.totalEarned += ch.money;
        state.fatigue = Math.max(0, Math.min(100, state.fatigue + (ch.fatigue || 0)));
        state.minuteOfDay = Math.max(7 * 60, state.minuteOfDay + (ch.extraMins || 0));
        if (ch.stat && ch.statGain && state.attrs[ch.stat] !== undefined) {
          state.attrs[ch.stat] = Math.min(100, state.attrs[ch.stat] + ch.statGain);
        }
        SoundFX.coin();
        addLog(`突發工作「${ev.title}」：已處理完畢。`);
        toast(`⚡ 突發事件處理完成！`);
        closeVNModal();
        if (state.minuteOfDay >= 24 * 60) sleepToNextDay(true);
        else renderAll();
      });
    });
  }

  function skipWorkShift() {
    if (!state || modalOpen) return;
    const job = getJob();
    if (!isWorkday(state.dayIndex)) { toast("今日係休假日，可自由安排增值活動或約會！"); return; }
    if (state.workedToday) { toast("今日已經完成工作了！"); return; }
    if (
      state.scheduledDate && !state.scheduledDate.started &&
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
  }

  // 下班／休假日增值活動（運動、閱讀、打機、煮食、兼職）
  function doActivity(actId) {
    if (!state || modalOpen) return;
    const act = GAME_DATA.ACTIVITIES.find((a) => a.id === actId);
    if (!act) return;
    const job = getJob();
    const onShift = isWorkday(state.dayIndex) && !state.workedToday && state.minuteOfDay >= job.shiftStart * 60 && state.minuteOfDay < job.shiftEnd * 60;
    if (onShift) {
      toast("你仲返緊工呀！請先完成或「跳過上班」。");
      return;
    }
    if (act.cost > 0 && state.money < act.cost) {
      toast(`現金不足！需要 HK$${act.cost}`);
      return;
    }
    if (state.minuteOfDay + act.mins >= 24 * 60) {
      toast("已經太夜喇，早啲睡覺迎接聽日啦！");
      return;
    }

    state.money -= act.cost; // 若 cost 為負數（兼職）即加錢
    if (act.cost < 0) state.stats.totalEarned += Math.abs(act.cost);
    state.fatigue = Math.max(0, Math.min(100, state.fatigue + act.fatigue));
    state.minuteOfDay += act.mins;
    state.stats.activitiesDone++;

    let msg = `${act.icon} 完成「${act.name}」`;
    if (act.stat && act.statGain && state.attrs[act.stat] !== undefined) {
      state.attrs[act.stat] = Math.min(100, state.attrs[act.stat] + act.statGain);
      const mapLabel = { fitness: "體能魅力", intellect: "知性談吐", cooking: "廚藝品味" };
      msg += `，${mapLabel[act.stat]} +${act.statGain}！`;
      SoundFX.heartUp();
    } else if (act.cost < 0) {
      msg += `，賺取外快 HK$${Math.abs(act.cost)}！`;
      SoundFX.coin();
    } else {
      msg += `，疲勞度 ${act.fatigue}！`;
      SoundFX.click();
    }

    addLog(msg);
    toast(msg);
    renderAll();

    if (state.dayIndex === 6 && !state.weddingDone && state.minuteOfDay >= 19 * 60) {
      triggerWeddingEvent();
    }
  }

  function restAtHome() {
    if (!state || modalOpen) return;
    SoundFX.click();
    if (state.fatigue <= 5) { toast("你精神飽滿，唔需要再唞啦！"); return; }
    state.fatigue = Math.max(0, state.fatigue - 24);
    state.minuteOfDay += 90;
    addLog("在炮台山寓所小睡片刻，恢復了不少精力。");
    toast("🛋️ 小睡 1.5 小時，疲勞度 -24");
    if (state.minuteOfDay >= 24 * 60) sleepToNextDay(true);
    else renderAll();
  }

  function sleepToNextDay(autoLate = false) {
    if (!state) return;
    if (!autoLate && state.scheduledDate && !state.scheduledDate.started && state.scheduledDate.dayIndex === state.dayIndex) {
      toast("今日仲有約會未出發！唔可以就咁瞓覺呀！");
      return;
    }
    if (state.dayIndex === 6 && !state.weddingDone) {
      state.minuteOfDay = 19 * 60;
      triggerWeddingEvent();
      return;
    }
    if (state.dayIndex >= TOTAL_DAYS - 1) {
      openConfessionModal();
      return;
    }

    const recover = state.minuteOfDay >= 24 * 60 ? 28 : state.minuteOfDay >= 22 * 60 ? 40 : 52;
    state.fatigue = Math.max(0, state.fatigue - recover);
    state.dayIndex += 1;
    state.minuteOfDay = 7 * 60;
    state.workedToday = false;
    state.smsChattedToday = makeHeroineMap(false);
    if (state.scheduledDate && state.scheduledDate.dayIndex < state.dayIndex) state.scheduledDate = null;

    HKMap.clearRoute();
    saveToSlot("auto");

    const info = getDateInfo(state.dayIndex);
    addLog(`新的一天：${info.text}，睡眠恢復 ${recover} 點體力。`);
    if (info.holiday) {
      toast(`${info.holiday.icon} 今日係${info.holiday.name}！快去「短訊」睇節日限定訊息與相片！`);
    } else if (info.isValentine) {
      toast("💝 今日係 2 月 14 日情人節！準備好表白嗎？");
    }
    renderAll();
  }

  // --- 朋友婚禮事件（第7日晚上）---
  function triggerWeddingEvent() {
    state.weddingDone = true;
    modalOpen = true;
    SoundFX.fanfare();

    const allGirls = Object.values(GAME_DATA.HEROINES);
    const steps = [
      { title: "🎊 朋友的婚禮（11月7日 晚上）", speaker: "旁白", img: "assets/cover.jpg", emotion: "✨ 命運邂逅", text: `辛苦工作了一星期，你換上整齊西裝出席大學好友在維港酒店舉辦的婚禮。酒席間，好友熱情地向你介紹 ${allGirls.length} 位不同圈子、分布香港各區的迷人女生……` },
      ...allGirls.map((g, i) => ({
        title: `🎊 認識新朋友（${i + 1} / ${allGirls.length}）`,
        speaker: `${g.name}（${g.districtName}・${g.job}）`,
        img: (g.expr && g.expr.happy) || g.img,
        emotion: "😄 開心微笑",
        text: g.weddingIntro
      }))
    ];

    let idx = 0;
    function renderStep() {
      const s = steps[idx];
      const isLast = idx === steps.length - 1;
      openVNModal(`
        <div style="font-weight:900;font-size:1.06rem;margin-bottom:10px;color:#eb5e7d;">${s.title}</div>
        <div class="vn-stage">
          <div class="vn-portrait-wrap">
            <img src="${s.img}" alt="${s.speaker}">
            <span class="emotion-tag">${s.emotion}</span>
          </div>
          <div class="vn-dialogue-box">
            <div class="vn-speaker">${s.speaker}</div>
            <p style="margin:0 0 14px;line-height:1.6;font-size:0.94rem;">${s.text}</p>
            <div style="display:flex;justify-content:flex-end;">
              <button class="manga-btn manga-btn-primary" id="btn-wedding-next">${isLast ? "交換聯絡方式，展開戀愛物語 💕" : "繼續 ▶"}</button>
            </div>
          </div>
        </div>
      `);
      document.getElementById("btn-wedding-next").addEventListener("click", () => {
        SoundFX.click();
        if (!isLast) { idx++; renderStep(); }
        else {
          state.heroinesUnlocked = true;
          Object.values(GAME_DATA.HEROINES).forEach((g) => {
            state.smsHistory[g.id].push({ from: "girl", text: `哈囉！我係昨晚婚禮認識嘅${g.name}～得閒可以搵我傾計約會呀！` });
          });
          HKMap.renderBaseMarkers(true);
          addLog("在朋友婚禮認識了林知晴（將軍澳）、蘇雅妍（元朗）、陳海澄（長洲）！");
          closeVNModal();
          activeTab = "sms";
          saveToSlot("auto");
          toast("📱 已解鎖手機短訊與 30+ 專屬話題！");
          renderAll();
        }
      });
    }
    renderStep();
  }

  // --- 香港地圖交通赴約系統（自動展開地圖！） ---
  function openTransitModal(dateObj) {
    modalOpen = true;
    setMapVisible(true); // 赴約時自動展開香港地圖！
    const girl = GAME_DATA.HEROINES[dateObj.girlId];
    const dest = GAME_DATA.LOCATIONS[dateObj.locId];
    const options = GAME_DATA.getTransportOptions(dateObj.locId);

    openVNModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
        <div style="font-weight:900;font-size:1.05rem;color:#2b8a9c;">🗺️ 準備赴約：炮台山 ➔ ${dest.name}</div>
        <span class="stat-pill">⏰ ${formatTime(state.minuteOfDay)} ｜ 約定 ${String(dateObj.hour).padStart(2, "0")}:00</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;background:#fff5f8;border:2px solid #241b35;border-radius:12px;padding:9px;margin-bottom:10px;">
        <img src="${girl.expr.happy}" alt="${girl.name}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #241b35;">
        <div style="font-size:0.85rem;line-height:1.45;">
          <strong>${girl.name}</strong> 正在 <strong>${dateObj.spotName}</strong> 等你！（現金：HK$${state.money}）
        </div>
      </div>
      <div style="display:grid;gap:8px;" id="transit-options-list">
        ${options.map((t, i) => {
          const isLate = state.minuteOfDay + t.mins > dateObj.hour * 60 + 5;
          const canAfford = state.money >= t.cost;
          return `
            <button class="manga-btn" data-tidx="${i}" ${canAfford ? "" : "disabled"} style="justify-content:space-between;text-align:left;padding:10px 12px;width:100%;">
              <div>
                <div style="font-size:0.94rem;font-weight:900;">${t.icon} ${t.name}</div>
                <div style="font-size:0.77rem;font-weight:500;color:#4e4366;">${t.desc}</div>
              </div>
              <div style="text-align:right;white-space:nowrap;font-size:0.78rem;">
                <div style="color:#eb5e7d;font-weight:900;">HK$${t.cost}</div>
                <div>⏱️ ${t.mins}分 (${isLate ? '<span style="color:#dc2626;">會遲到</span>' : '<span style="color:#16a34a;">準時</span>'})</div>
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

        closeVNModal();
        modalOpen = true;
        toast(`${chosen.icon} 正乘搭${chosen.name}前往${dest.name}……`);

        HKMap.animateRoute("fortress_hill", dateObj.locId, chosen.icon, () => {
          startVisualNovelDate(dateObj, chosen, isLate);
        });
      });
    });
  }

  // --- 戀愛模擬約會視覺小說（含 4 表情即時切換＋個人屬性加成＋節日加成）---
  function startVisualNovelDate(dateObj, transport, isLate) {
    const girl = GAME_DATA.HEROINES[dateObj.girlId];
    let deltaTotal = 0;

    state.money -= Math.min(state.money, dateObj.cost);

    if (isLate) {
      deltaTotal -= 5;
      state.girlMood[girl.id] = "angry";
      SoundFX.heartDown();
    } else {
      deltaTotal += 4;
      state.girlMood[girl.id] = "happy";
      SoundFX.heartUp();
    }

    // 檢查玩家增值屬性加成（運動/閱讀/煮食）
    let attrBonus = 0;
    const favVal = state.attrs[girl.favStat] || 10;
    if (favVal >= 25) {
      attrBonus = Math.min(6, Math.floor((favVal - 15) / 10) + 2);
      deltaTotal += attrBonus;
    }

    // 節日限定約會額外加分
    if (dateObj.holidayBonus) {
      deltaTotal += dateObj.holidayBonus;
    }

    tempDateCtx = { dateObj, girl, transport, isLate, deltaTotal, attrBonus, step: "dialogue", giftGiven: null, mood: isLate ? "angry" : "happy" };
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

      const attrNote = ctx.attrBonus > 0
        ? `<div style="background:#fef3c7;color:#92400e;padding:5px 9px;border-radius:8px;font-size:0.78rem;font-weight:700;margin-bottom:8px;">✨ 個人增值魅力發揮作用！（好感額外 +${ctx.attrBonus}）</div>` : "";
      const holNote = dateObj.holidayBonus
        ? `<div style="background:#ffe4eb;color:#be123c;padding:5px 9px;border-radius:8px;font-size:0.78rem;font-weight:700;margin-bottom:8px;">🎉 節日特別約會氣氛滿分！（好感額外 +${dateObj.holidayBonus}）</div>` : "";
      const arrivalNote = ctx.isLate
        ? `<div style="background:#fee2e2;color:#b91c1c;padding:5px 9px;border-radius:8px;font-size:0.78rem;font-weight:700;margin-bottom:8px;">😠 你遲到了！${girl.nick}有點生氣（好感 -5）</div>`
        : `<div style="background:#dcfce7;color:#15803d;padding:5px 9px;border-radius:8px;font-size:0.78rem;font-weight:700;margin-bottom:8px;">😄 你準時到達 ${dateObj.spotName}！（好感 +4）</div>`;

      openVNModal(`
        <div style="font-weight:900;font-size:1.02rem;color:#eb5e7d;margin-bottom:8px;">💕 約會中：${dateObj.spotName}</div>
        ${arrivalNote}${attrNote}${holNote}
        <div class="vn-stage">
          <div class="vn-portrait-wrap">
            <img src="${getGirlPortrait(girl.id, ctx.mood)}" alt="${girl.name}">
            <span class="emotion-tag">${MOOD_LABELS[ctx.mood]}</span>
          </div>
          <div class="vn-dialogue-box">
            <div class="vn-speaker">${girl.name}</div>
            <p style="margin:0 0 12px;line-height:1.58;font-size:0.92rem;">「${dialog.q}」</p>
            <div style="display:grid;gap:7px;" id="date-reply-opts">
              ${dialog.options.map((opt, idx) => `
                <button class="manga-btn" data-oidx="${idx}" style="justify-content:flex-start;text-align:left;font-size:0.84rem;">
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
          ctx.mood = opt.mood || (opt.delta >= 7 ? "shy" : opt.delta >= 2 ? "happy" : "sad");
          state.girlMood[girl.id] = ctx.mood;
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
      openVNModal(`
        <div style="font-weight:900;font-size:1.02rem;color:#eb5e7d;margin-bottom:8px;">🎁 對話回應與贈送禮物</div>
        <div class="vn-stage">
          <div class="vn-portrait-wrap">
            <img src="${getGirlPortrait(girl.id, ctx.mood)}" alt="${girl.name}">
            <span class="emotion-tag">${MOOD_LABELS[ctx.mood]}</span>
          </div>
          <div class="vn-dialogue-box">
            <div class="vn-speaker">${girl.name}</div>
            <p style="margin:0 0 10px;line-height:1.58;font-size:0.92rem;">${ctx.lastReply} <strong style="color:${ctx.lastDelta >= 0 ? "#eb5e7d" : "#dc2626"};">（好感 ${ctx.lastDelta >= 0 ? "+" : ""}${ctx.lastDelta}）</strong></p>
            <div style="font-size:0.82rem;font-weight:800;margin-bottom:6px;">要順便送一件禮物給${girl.nick}嗎？</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;" id="date-gift-list">
              ${ownedGifts.length ? ownedGifts.map((g) => `
                <button class="manga-btn manga-btn-sunset" data-gid="${g.id}" style="font-size:0.8rem;">${g.icon} ${g.name} (x${state.inventory[g.id]})</button>
              `).join("") : `<span style="font-size:0.8rem;color:#6b7280;">（背包暫無禮物，平日可在「商店」購買）</span>`}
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
          ctx.mood = bonus >= 12 ? "shy" : "happy";
          state.girlMood[girl.id] = ctx.mood;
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
      const endMins = state.minuteOfDay + dateObj.duration * 60;
      const escortBackMins = endMins + girl.escortReturnMins * 2;
      const giftLine = ctx.giftGiven
        ? `<div style="background:#fef3c7;border:1.5px solid #241b35;border-radius:10px;padding:6px 9px;font-size:0.82rem;margin-bottom:8px;">🎁 ${girl.nick}收到 <strong>${ctx.giftGiven.gift.name}</strong> 超級開心！（好感 +${ctx.giftGiven.bonus}）</div>` : "";

      openVNModal(`
        <div style="font-weight:900;font-size:1.02rem;color:#2b8a9c;margin-bottom:8px;">🌃 約會尾聲：要送她回「${girl.districtName}」嗎？</div>
        ${giftLine}
        <div class="vn-stage">
          <div class="vn-portrait-wrap">
            <img src="${getGirlPortrait(girl.id, ctx.mood)}" alt="${girl.name}">
            <span class="emotion-tag">${MOOD_LABELS[ctx.mood]}</span>
          </div>
          <div class="vn-dialogue-box">
            <div class="vn-speaker">${girl.name}</div>
            <p style="margin:0 0 10px;line-height:1.58;font-size:0.9rem;">
              「已經 <strong>${formatTime(endMins)}</strong> 喇，我都要返<strong>${girl.districtName}</strong>屋企了……」
            </p>
            <div style="display:grid;gap:7px;">
              <button class="manga-btn manga-btn-primary" id="btn-escort-yes" style="justify-content:space-between;text-align:left;width:100%;font-size:0.83rem;">
                <span>❤️ 送她回${girl.districtName}樓下再返炮台山</span>
                <span style="font-size:0.75rem;white-space:nowrap;">好感+${girl.escortBonus}｜返抵${formatTime(escortBackMins)}</span>
              </button>
              <button class="manga-btn" id="btn-escort-no" style="justify-content:space-between;text-align:left;width:100%;font-size:0.83rem;">
                <span>👋 在車站／碼頭道別，各自回家</span>
                <span style="font-size:0.75rem;white-space:nowrap;">好感+1｜返抵${formatTime(endMins + 25)}</span>
              </button>
            </div>
          </div>
        </div>
      `);

      document.getElementById("btn-escort-yes").addEventListener("click", () => {
        SoundFX.heartUp();
        ctx.deltaTotal += girl.escortBonus;
        ctx.mood = "shy";
        state.girlMood[girl.id] = "shy";
        state.stats.escortsCompleted++;
        state.minuteOfDay = escortBackMins;
        state.fatigue = Math.min(100, state.fatigue + Math.round(girl.escortReturnMins / 3.5));
        closeVNModal();
        modalOpen = true;
        setMapVisible(true);
        toast(`🌙 正送${girl.nick}回${girl.districtName}……`);
        HKMap.animateRoute(dateObj.locId, girl.districtId, "🌙", () => finishDateSummary(true));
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

    const holPhotoHtml = ctx.dateObj.holidayPhoto
      ? `<img src="${ctx.dateObj.holidayPhoto}" alt="節日留念" class="sms-photo" style="max-width:260px;margin:8px 0;">` : "";

    openVNModal(`
      <div style="font-weight:900;font-size:1.06rem;color:#eb5e7d;margin-bottom:8px;">✨ 約會結算</div>
      <div class="vn-stage">
        <div class="vn-portrait-wrap">
          <img src="${getGirlPortrait(girl.id, escorted ? "shy" : ctx.mood)}" alt="${girl.name}">
          <span class="emotion-tag">${escorted ? "😳 感動害羞" : MOOD_LABELS[ctx.mood]}</span>
        </div>
        <div class="vn-dialogue-box">
          <div class="vn-speaker">${girl.name}</div>
          <p style="margin:0 0 8px;line-height:1.58;font-size:0.9rem;">
            ${escorted ? girl.escortDialogue : `「今日同你玩得好開心！你都早啲返炮台山休息呀！」`}
          </p>
          ${holPhotoHtml}
          <div style="background:#fff5f8;border:2px solid #241b35;border-radius:10px;padding:8px;font-size:0.82rem;margin-bottom:10px;">
            <div>💕 好感度變化：<strong>${ctx.deltaTotal >= 0 ? "+" : ""}${ctx.deltaTotal}</strong>（目前：<strong>${state.affection[girl.id]}/100</strong>）</div>
            <div>🕒 返抵炮台山：<strong>${formatTime(state.minuteOfDay)}</strong> ｜ 😮‍💨 疲勞度：<strong>${state.fatigue}%</strong></div>
          </div>
          <div style="display:flex;justify-content:flex-end;">
            <button class="manga-btn manga-btn-primary" id="btn-date-done">回到炮台山寓所</button>
          </div>
        </div>
      </div>
    `);

    addLog(`與${girl.name}於${ctx.dateObj.spotName}約會${escorted ? "並送回" + girl.districtName : ""}，好感 ${ctx.deltaTotal >= 0 ? "+" : ""}${ctx.deltaTotal}`);

    document.getElementById("btn-date-done").addEventListener("click", () => {
      SoundFX.click();
      HKMap.clearRoute();
      HKMap.focusAll();
      if (window.innerWidth < 1060) setMapVisible(false); // 手機約會結束自動收合地圖保持清爽
      closeVNModal();
      if (state.minuteOfDay >= 24 * 60) sleepToNextDay(true);
      else { saveToSlot("auto"); renderAll(); }
    });
  }

  // --- 2月14日 情人節告白結局（含專屬動漫結局 CG 插畫）---
  function openConfessionModal() {
    modalOpen = true;
    SoundFX.fanfare();
    const heroines = Object.values(GAME_DATA.HEROINES);

    openVNModal(`
      <div style="text-align:center;margin-bottom:12px;">
        <div style="font-size:1.25rem;font-weight:900;color:#eb5e7d;">💝 2 月 14 日・情人節命運表白</div>
        <p style="font-size:0.86rem;color:#4e4366;margin:4px 0 0;">三個多月由炮台山出發的奔波與陪伴，你決定向哪一位女生表白？</p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;" id="confess-grid">
        ${heroines.map((g) => `
          <div class="manga-card" style="padding:10px;text-align:center;display:flex;flex-direction:column;gap:6px;">
            <img src="${g.expr.shy}" alt="${g.name}" style="width:100%;height:175px;object-fit:cover;object-position:top;border-radius:10px;border:2px solid #241b35;">
            <div style="font-weight:900;font-size:0.96rem;">${g.name}（${g.districtName}）</div>
            <div style="font-weight:800;color:#eb5e7d;font-size:0.88rem;">❤️ 好感度：${state.affection[g.id]} / 100</div>
            <button class="manga-btn manga-btn-primary" data-cid="${g.id}" style="width:100%;">向${g.nick}表白 💌</button>
          </div>
        `).join("")}
      </div>
      <div style="text-align:center;margin-top:12px;">
        <button class="manga-btn" id="btn-confess-solo">今年先專注事業，保持單身</button>
      </div>
    `);

    document.querySelectorAll("#confess-grid button").forEach((btn) => {
      btn.addEventListener("click", () => triggerEnding(btn.dataset.cid));
    });
    document.getElementById("btn-confess-solo").addEventListener("click", () => triggerEnding(null));
  }

  function triggerEnding(girlId) {
    state.confessionDone = true;
    closeVNModal();
    stopClock();

    const endCard = document.getElementById("ending-card");
    const job = getJob();
    let badge, title, cgImg, quote, subImg = "";

    if (!girlId) {
      badge = "🏙️ 炮台山獨行俠結局";
      title = "事業為先・維港星空下的自由日常";
      cgImg = "assets/ending_solo.jpg";
      quote = `你站在炮台山寓所的露台，望著璀璨維港夜景，選擇先專注於「${job.name}」的事業。或許下一個冬天，緣分會在某個港鐵站或碼頭等你。`;
    } else {
      const g = GAME_DATA.HEROINES[girlId];
      const aff = state.affection[girlId];
      if (aff >= 80) {
        SoundFX.fanfare();
        badge = "💖 TRUE END・戀愛成就";
        title = `緣路山旮旯：與${g.name}攜手共度未來`;
        cgImg = g.endingImg;
        quote = g.confessionSuccess;
      } else if (aff >= 50) {
        SoundFX.heartUp();
        badge = "🌸 FRIEND END・友達以上";
        title = `差一步的心動：${g.name}的溫柔好人卡`;
        cgImg = "assets/ending_solo.jpg";
        subImg = `<img src="${g.expr.shy}" alt="${g.name}" style="width:82px;height:82px;border-radius:50%;object-fit:cover;object-position:top;border:2.5px solid #241b35;margin-bottom:8px;">`;
        quote = g.confessionFriend;
      } else {
        SoundFX.heartDown();
        badge = "🌧️ NORMAL END・擦肩而過";
        title = `未能跨越的距離：與${g.name}止步於朋友`;
        cgImg = "assets/ending_solo.jpg";
        subImg = `<img src="${g.expr.sad}" alt="${g.name}" style="width:82px;height:82px;border-radius:50%;object-fit:cover;object-position:top;border:2.5px solid #241b35;margin-bottom:8px;">`;
        quote = g.confessionFail;
      }
    }

    endCard.innerHTML = `
      <div style="display:inline-block;background:#eb5e7d;color:#fff;font-weight:900;padding:4px 14px;border-radius:999px;border:2px solid #241b35;margin-bottom:8px;font-size:0.85rem;">${badge}</div>
      <h2 style="margin:0 0 12px;font-size:1.35rem;font-weight:900;">${title}</h2>
      <img src="${cgImg}" alt="香港實景情人節結局寫真" class="ending-cg-img">
      ${subImg}
      <p style="font-size:0.94rem;line-height:1.68;background:#fff;border:2px solid #241b35;border-radius:14px;padding:12px 14px;text-align:left;margin:0 0 14px;">${quote}</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:6px;margin-bottom:14px;">
        <div class="stat-pill" style="justify-content:center;">💼 ${job.name}</div>
        <div class="stat-pill" style="justify-content:center;">💰 $${state.money}</div>
        <div class="stat-pill" style="justify-content:center;">💕 約會 ${state.stats.datesCompleted}次</div>
        <div class="stat-pill" style="justify-content:center;">🌙 送回家 ${state.stats.escortsCompleted}次</div>
      </div>
      <button class="manga-btn manga-btn-primary" id="btn-ending-restart" style="font-size:0.98rem;padding:10px 22px;">🔄 重新開始新的人生</button>
    `;

    showScreen("screen-ending");
    document.getElementById("btn-ending-restart").addEventListener("click", () => {
      SoundFX.click();
      showScreen("screen-cover");
      initCover();
    });
  }

  // --- 暫停與存檔視窗 ---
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
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div style="font-weight:900;font-size:1.08rem;">💾 遊戲暫停與存檔管理</div>
        <button class="manga-btn" id="btn-close-save">✕ 返回</button>
      </div>
      <div style="display:grid;gap:8px;">
        ${slots.map((s) => {
          const data = loadFromSlot(s.key);
          let desc = "（空欄位）";
          if (data && data.state) {
            const st = data.state;
            const job = GAME_DATA.PROFESSIONS.find((p) => p.id === st.jobId);
            desc = `${getDateInfo(st.dayIndex).shortText} ${formatTime(st.minuteOfDay)} ｜ ${job ? job.name : ""} ｜ $${st.money}`;
          }
          return `
            <div style="background:#fff;border:2px solid #241b35;border-radius:11px;padding:9px 11px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <div>
                <div style="font-weight:900;font-size:0.88rem;">${s.label}</div>
                <div style="font-size:0.75rem;color:#4e4366;">${desc}</div>
              </div>
              <div style="display:flex;gap:5px;">
                ${!fromCover && s.key !== "auto" ? `<button class="manga-btn manga-btn-sunset" data-save="${s.key}">儲存</button>` : ""}
                <button class="manga-btn manga-btn-harbour" data-load="${s.key}" ${data ? "" : "disabled"}>讀取</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
      ${!fromCover ? `
        <div style="margin-top:12px;display:flex;justify-content:space-between;gap:8px;">
          <button class="manga-btn" id="btn-back-cover">🏠 返回封面</button>
          <button class="manga-btn manga-btn-primary" id="btn-resume-play">▶ 繼續遊戲</button>
        </div>
      ` : ""}
    `);

    document.getElementById("btn-close-save").addEventListener("click", () => { SoundFX.click(); closeVNModal(); });
    const resumeBtn = document.getElementById("btn-resume-play");
    if (resumeBtn) resumeBtn.addEventListener("click", () => { SoundFX.click(); closeVNModal(); });
    const coverBtn = document.getElementById("btn-back-cover");
    if (coverBtn) coverBtn.addEventListener("click", () => { SoundFX.click(); saveToSlot("auto"); stopClock(); closeVNModal(); showScreen("screen-cover"); initCover(); });

    document.querySelectorAll("[data-save]").forEach((b) => {
      b.addEventListener("click", () => {
        SoundFX.coin();
        if (saveToSlot(b.dataset.save)) { toast("💾 已儲存進度！"); openSaveLoadModal(false); }
        else toast("目前環境暫不支援本地儲存。");
      });
    });

    document.querySelectorAll("[data-load]").forEach((b) => {
      b.addEventListener("click", () => {
        const loaded = loadFromSlot(b.dataset.load);
        if (!loaded || !loaded.state) return;
        SoundFX.unlock();
        SoundFX.fanfare();
        state = ensureHeroineState(loaded.state);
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

    document.getElementById("hud-date").textContent = `📅 ${d.shortText}${d.holiday ? d.holiday.icon : ""}`;
    document.getElementById("hud-time").textContent = `⏰ ${formatTime(state.minuteOfDay)}`;
    document.getElementById("hud-money").textContent = `💰 $${state.money.toLocaleString()}`;
    document.getElementById("hud-job").textContent = `${job.icon} ${job.name}`;
    document.getElementById("hud-stat-fit").textContent = `🏃 體能 ${state.attrs.fitness}`;
    document.getElementById("hud-stat-int").textContent = `📚 知性 ${state.attrs.intellect}`;
    document.getElementById("hud-stat-cook").textContent = `🍳 廚藝 ${state.attrs.cooking}`;
    document.getElementById("hud-fatigue-text").textContent = `${state.fatigue}%`;

    const fill = document.getElementById("hud-fatigue-fill");
    fill.style.width = `${state.fatigue}%`;
    fill.style.backgroundColor = state.fatigue >= 80 ? "#dc2626" : state.fatigue >= 50 ? "#f59e56" : "#16a34a";

    document.getElementById("btn-pause-toggle").textContent = state.paused ? "▶" : "⏸";
    [1, 2, 5, 10].forEach((spd) => {
      const btn = document.getElementById(`btn-spd-${spd}`);
      if (btn) btn.classList.toggle("manga-btn-active", !state.paused && state.speed === spd);
    });

    const skipBtn = document.getElementById("btn-skip-work");
    if (skipBtn) skipBtn.disabled = !isWorkday(state.dayIndex) || state.workedToday;
  }

  function renderTabs() {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));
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
    const onShift = workToday && !state.workedToday && state.minuteOfDay >= job.shiftStart * 60 && state.minuteOfDay < job.shiftEnd * 60;

    const topBanner = d.holiday
      ? `<div style="background:#ffe4eb;border:2px solid #241b35;border-radius:11px;padding:8px 10px;font-size:0.82rem;margin-bottom:8px;"><strong>${d.holiday.icon} 今日係${d.holiday.name}！</strong> 記得去「💬 短訊」領取節日限定相片與特別約會！</div>`
      : !state.heroinesUnlocked
      ? `<div style="background:#fef3c7;border:2px solid #241b35;border-radius:11px;padding:8px 10px;font-size:0.82rem;margin-bottom:8px;"><strong>📖 職業體驗週（第 ${state.dayIndex + 1}/7 天）</strong>：11月7日 19:00 出席朋友婚禮認識六位女生！</div>`
      : state.scheduledDate
      ? (() => {
          const g = GAME_DATA.HEROINES[state.scheduledDate.girlId];
          return `<div style="background:#e0f4f7;border:2px solid #241b35;border-radius:11px;padding:8px 10px;font-size:0.82rem;margin-bottom:8px;">🗓️ <strong>已約定</strong>：${getDateInfo(state.scheduledDate.dayIndex).shortText} ${state.scheduledDate.hour}:00 與 <strong>${g.name}</strong> 於 ${state.scheduledDate.spotName}</div>`;
        })()
      : "";

    box.innerHTML = `
      ${topBanner}
      <div style="background:#fff9f2;border:2px solid #241b35;border-radius:12px;padding:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;margin-bottom:6px;">
          <strong style="font-size:0.88rem;">📍 ${job.icon} ${job.name}（${workToday ? (state.workedToday ? "✅已下班" : `上班 ${job.shiftStart}:00-${job.shiftEnd}:00`) : "🌴今日休假"}）</strong>
          <span style="font-size:0.75rem;color:#4e4366;font-weight:700;">距情人節 ${Math.max(0, TOTAL_DAYS - 1 - state.dayIndex)} 天</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button class="manga-btn manga-btn-sunset" id="act-skip-work" ${(!workToday || state.workedToday) ? "disabled" : ""} style="font-size:0.8rem;padding:6px 10px;">⏩ 跳過上班</button>
          <button class="manga-btn manga-btn-harbour" id="act-rest" style="font-size:0.8rem;padding:6px 10px;">🛋️ 小睡(-24疲勞)</button>
          <button class="manga-btn manga-btn-dark" id="act-sleep" style="font-size:0.8rem;padding:6px 10px;">🌙 睡覺到翌日</button>
          ${d.isValentine ? `<button class="manga-btn manga-btn-primary" id="act-confess-now" style="font-size:0.8rem;padding:6px 10px;">💝 情人節表白</button>` : ""}
        </div>
      </div>

      <!-- 可收合：下班／休假日增值活動 -->
      <div class="collapse-box">
        <button class="collapse-header" id="tog-activities">
          <span>✨ 下班／休假增值活動（提升魅力助升好感）</span>
          <span>${showActivitiesPanel ? "▲ 收合" : "▼ 展開"}</span>
        </button>
        <div class="collapse-body ${showActivitiesPanel ? "" : "collapsed"}">
          <div class="activity-grid">
            ${GAME_DATA.ACTIVITIES.map((a) => `
              <button class="activity-btn" data-act="${a.id}" ${onShift ? "disabled" : ""}>
                <span style="font-weight:900;font-size:0.84rem;">${a.icon} ${a.name}</span>
                <span style="font-size:0.72rem;color:#4e4366;">${a.cost > 0 ? "-$" + a.cost : a.cost < 0 ? "+$" + Math.abs(a.cost) : "免費"} ｜ ${a.fatigue >= 0 ? "疲勞+" + a.fatigue : "疲勞" + a.fatigue}</span>
              </button>
            `).join("")}
          </div>
        </div>
      </div>

      <!-- 可收合：炮台山生活日誌（次要資訊預設收合，減少手機捲動） -->
      <div class="collapse-box">
        <button class="collapse-header" id="tog-logs">
          <span>📝 炮台山生活日誌（最新：${(state.logs[0] || "").slice(0, 18)}…）</span>
          <span>${showLogsPanel ? "▲ 收合" : "▼ 展開"}</span>
        </button>
        <div class="collapse-body ${showLogsPanel ? "" : "collapsed"}">
          <div class="log-feed">
            ${state.logs.map((l) => `<div class="log-entry">${l}</div>`).join("")}
          </div>
        </div>
      </div>
    `;

    document.getElementById("act-skip-work").addEventListener("click", skipWorkShift);
    document.getElementById("act-rest").addEventListener("click", restAtHome);
    document.getElementById("act-sleep").addEventListener("click", () => { SoundFX.click(); sleepToNextDay(false); });
    const cBtn = document.getElementById("act-confess-now");
    if (cBtn) cBtn.addEventListener("click", openConfessionModal);

    document.getElementById("tog-activities").addEventListener("click", () => {
      SoundFX.click(); showActivitiesPanel = !showActivitiesPanel; renderTabs();
    });
    document.getElementById("tog-logs").addEventListener("click", () => {
      SoundFX.click(); showLogsPanel = !showLogsPanel; renderTabs();
    });
    box.querySelectorAll("[data-act]").forEach((b) => {
      b.addEventListener("click", () => doActivity(b.dataset.act));
    });
  }

  function renderSmsTab(box) {
    if (!state.heroinesUnlocked) {
      box.innerHTML = `<div style="text-align:center;padding:28px 12px;color:#4e4366;">
        <div style="font-size:1.8rem;margin-bottom:6px;">📱</div>
        <strong>尚未解鎖短訊聯絡人</strong><br>
        <span style="font-size:0.84rem;">先完成第一週工作，於 11 月 7 日晚上出席朋友婚禮認識六位女主角！</span>
      </div>`;
      return;
    }

    const g = GAME_DATA.HEROINES[activeSmsGirl];
    const history = state.smsHistory[g.id] || [];
    const activeHol = getActiveHolidayForDay(state.dayIndex);
    const isHolSms = activeHol && !state.holidaySmsDone[g.id][activeHol.id];
    const dailyList = SMS_DATA.DAILY_SMS[g.id];
    const topicIdx = state.smsTopicIdx[g.id] % dailyList.length;
    const topic = isHolSms ? SMS_DATA.HOLIDAY_SMS[g.id][activeHol.id] : dailyList[topicIdx];
    const chatted = !isHolSms && state.smsChattedToday[g.id];
    const currentMood = state.girlMood[g.id] || "default";

    box.innerHTML = `
      <div style="display:flex;gap:5px;margin-bottom:8px;flex-wrap:wrap;">
        ${Object.values(GAME_DATA.HEROINES).map((h) => `
          <button class="manga-btn ${activeSmsGirl === h.id ? "manga-btn-primary" : ""}" data-sms-girl="${h.id}" style="padding:4px 9px;font-size:0.78rem;">
            ${h.nick}(${h.districtName}) ❤️${state.affection[h.id]}
          </button>
        `).join("")}
      </div>

      <div class="sms-girl-header">
        <img src="${getGirlPortrait(g.id, currentMood)}" alt="${g.name}" class="sms-expr-img">
        <div style="flex:1;min-width:0;">
          <div style="font-weight:900;font-size:0.9rem;">${g.name} <span style="font-size:0.74rem;color:#eb5e7d;">${MOOD_LABELS[currentMood]}</span></div>
          <div style="font-size:0.75rem;color:#4e4366;">${g.districtName}・話題進度 ${Math.min(state.smsTopicIdx[g.id], dailyList.length)}/${dailyList.length}</div>
        </div>
      </div>

      <div style="background:#fff9f2;border:2px solid #241b35;border-radius:11px;padding:8px;max-height:155px;overflow-y:auto;display:flex;flex-direction:column;margin-bottom:8px;" id="sms-history-box">
        ${history.map((m) => `
          <div class="chat-bubble ${m.from === "girl" ? "chat-bubble-girl" : "chat-bubble-player"}">
            <div>${m.text}</div>
            ${m.photo ? `<img src="${m.photo}" alt="節日相片" class="sms-photo">` : ""}
          </div>
        `).join("")}
      </div>

      ${!chatted ? `
        <div style="background:${isHolSms ? "#fef3c7" : "#ffe4eb"};border:2px solid #241b35;border-radius:11px;padding:9px;margin-bottom:8px;">
          <div style="font-size:0.8rem;font-weight:800;margin-bottom:6px;">
            ${isHolSms ? `${activeHol.icon} 【${activeHol.name}限定短訊・答中送相片！】` : `💬 ${g.nick}新訊息：`}「${topic.prompt}」
          </div>
          <div style="display:grid;gap:5px;" id="sms-reply-list">
            ${topic.replies.map((r, i) => `
              <button class="manga-btn" data-ridx="${i}" style="justify-content:flex-start;text-align:left;font-size:0.79rem;padding:6px 9px;">${r.text}</button>
            `).join("")}
          </div>
        </div>
      ` : `<div style="font-size:0.78rem;color:#16a34a;font-weight:700;margin-bottom:8px;">✅ 今日已和${g.nick}傾過計，明日解鎖全新話題！</div>`}

      <div style="background:#e0f4f7;border:2px solid #241b35;border-radius:11px;padding:9px;">
        <div style="font-weight:900;font-size:0.84rem;margin-bottom:5px;">🗓️ 邀約${g.nick}約會（10個地點＋節日限定｜休：${g.daysOff.map((d) => "週" + WEEKDAYS[d]).join("、")}）</div>
        ${state.scheduledDate ? `<div style="font-size:0.78rem;color:#4e4366;">已有待進行的約會，完成後可再預約下一場。</div>` : renderDateInviteForm(g)}
      </div>
    `;

    const hBox = document.getElementById("sms-history-box");
    if (hBox) hBox.scrollTop = hBox.scrollHeight;

    box.querySelectorAll("[data-sms-girl]").forEach((b) => {
      b.addEventListener("click", () => { SoundFX.click(); activeSmsGirl = b.dataset.smsGirl; renderTabs(); });
    });

    box.querySelectorAll("#sms-reply-list button").forEach((b) => {
      b.addEventListener("click", () => {
        const rep = topic.replies[Number(b.dataset.ridx)];
        if (isHolSms) {
          state.holidaySmsDone[g.id][activeHol.id] = true;
        } else {
          state.smsChattedToday[g.id] = true;
          state.smsTopicIdx[g.id]++;
        }
        state.girlMood[g.id] = rep.mood || (rep.delta >= 5 ? "happy" : rep.delta < 0 ? "angry" : "sad");
        state.smsHistory[g.id].push({ from: "girl", text: topic.prompt });
        state.smsHistory[g.id].push({ from: "player", text: rep.text });
        state.smsHistory[g.id].push({ from: "girl", text: rep.response, photo: rep.photo || null });
        state.affection[g.id] = Math.max(0, Math.min(100, state.affection[g.id] + rep.delta));
        if (rep.delta >= 4) SoundFX.heartUp();
        else if (rep.delta < 0) SoundFX.heartDown();
        else SoundFX.sms();
        toast(rep.photo ? `📸 收到${g.nick}傳來的節日相片！好感 +${rep.delta}` : `💬 ${g.nick}好感 ${rep.delta >= 0 ? "+" : ""}${rep.delta}`);
        renderAll();
      });
    });

    const inviteBtn = document.getElementById("btn-send-invite");
    if (inviteBtn) inviteBtn.addEventListener("click", () => handleInviteSubmit(g));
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
      const holTag = getActiveHolidayForDay(targetIdx) ? ` ${getActiveHolidayForDay(targetIdx).icon}節日` : "";
      dayOpts.push(`<option value="${targetIdx}">${dInfo.shortText}${holTag}（你:${playerOff ? "休" : "班"} / 她:${girlOff ? "休" : "班"}）</option>`);
    }

    // 檢查未來 4 日內有無節日限定約會
    let holSpotOpt = "";
    const nearHol = getActiveHolidayForDay(state.dayIndex + 1) || getActiveHolidayForDay(state.dayIndex + 2);
    if (nearHol && GAME_DATA.HOLIDAY_DATES[nearHol.id]) {
      const hs = GAME_DATA.HOLIDAY_DATES[nearHol.id];
      holSpotOpt = `<option value="HOL:${nearHol.id}">${hs.name} ($${hs.cost})</option>`;
    }

    const spotOpts = g.dateSpots.map((s) => {
      const unlocked = aff >= s.minAffection;
      return `<option value="${s.id}" ${unlocked ? "" : "disabled"}>${s.name} ($${s.cost})${unlocked ? "" : ` [需好感${s.minAffection}]`}</option>`;
    }).join("");

    return `
      <div style="display:grid;gap:5px;">
        <select id="invite-day" style="padding:6px;border-radius:8px;border:2px solid #241b35;font-weight:700;font-size:0.79rem;">${dayOpts.join("")}</select>
        <select id="invite-spot" style="padding:6px;border-radius:8px;border:2px solid #241b35;font-weight:700;font-size:0.79rem;">${holSpotOpt}${spotOpts}</select>
        <select id="invite-hour" style="padding:6px;border-radius:8px;border:2px solid #241b35;font-weight:700;font-size:0.79rem;">
          <option value="14">下午 14:00 見面（適合雙方休假）</option>
          <option value="19">晚上 19:00 見面（放工後約會）</option>
          <option value="20">晚上 20:00 見面（較晚收工）</option>
        </select>
        <button class="manga-btn manga-btn-primary" id="btn-send-invite" style="width:100%;font-size:0.84rem;">💌 發出約會邀請</button>
      </div>
    `;
  }

  function handleInviteSubmit(g) {
    const dayIdx = Number(document.getElementById("invite-day").value);
    const spotVal = document.getElementById("invite-spot").value;
    const hour = Number(document.getElementById("invite-hour").value);
    const dInfo = getDateInfo(dayIdx);
    const girlOff = g.daysOff.includes(dInfo.weekdayNum);

    if (!girlOff && hour < g.freeEveningStart) {
      state.girlMood[g.id] = "sad";
      SoundFX.heartDown();
      toast(`😅 ${g.nick}當日要返工，${g.freeEveningStart}:00 後先有空！請改約晚上或她的休假日。`);
      return;
    }

    let spotObj;
    if (spotVal.startsWith("HOL:")) {
      const hKey = spotVal.slice(4);
      const hs = GAME_DATA.HOLIDAY_DATES[hKey];
      spotObj = { locId: hs.locId, name: hs.name, cost: hs.cost, duration: hs.duration, holidayBonus: hs.bonus, holidayPhoto: hs.photo };
    } else {
      const s = g.dateSpots.find((x) => x.id === spotVal);
      spotObj = { locId: s.locId, name: s.name, cost: s.cost, duration: s.duration, holidayBonus: 0, holidayPhoto: null };
    }

    state.scheduledDate = {
      girlId: g.id, dayIndex: dayIdx, hour,
      locId: spotObj.locId, spotName: spotObj.name, cost: spotObj.cost, duration: spotObj.duration,
      holidayBonus: spotObj.holidayBonus, holidayPhoto: spotObj.holidayPhoto, started: false
    };
    state.girlMood[g.id] = "happy";
    state.smsHistory[g.id].push({ from: "player", text: `${dInfo.shortText} ${hour}:00 一齊去「${spotObj.name}」好嗎？` });
    state.smsHistory[g.id].push({ from: "girl", text: `好呀！我好期待，記得當日由炮台山預早少少出門呀～` });
    SoundFX.heartUp();
    addLog(`約定${g.name}於 ${dInfo.shortText} ${hour}:00 前往「${spotObj.name}」！`);
    toast(`✅ 約會成立！${dInfo.shortText} ${hour}:00 見！`);
    renderAll();
  }

  function renderShopTab(box) {
    box.innerHTML = `
      <div style="font-size:0.8rem;color:#4e4366;margin-bottom:8px;">
        買定禮物放入背包，約會贈送給對味女生大幅升好感！（現金：<strong>HK$${state.money.toLocaleString()}</strong>）
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:7px;">
        ${GAME_DATA.GIFTS.map((g) => {
          const qty = state.inventory[g.id] || 0;
          return `
            <div style="background:#fff9f2;border:2px solid #241b35;border-radius:11px;padding:8px;display:flex;flex-direction:column;justify-content:space-between;gap:5px;">
              <div>
                <div style="display:flex;justify-content:space-between;font-weight:900;font-size:0.82rem;">
                  <span>${g.icon} ${g.name}</span>
                  <span style="color:#eb5e7d;">$${g.price}</span>
                </div>
                <div style="font-size:0.72rem;color:#4e4366;margin-top:2px;">${g.desc}</div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:0.74rem;font-weight:800;">持有：${qty}</span>
                <button class="manga-btn manga-btn-sunset" data-buy="${g.id}" ${state.money >= g.price ? "" : "disabled"} style="padding:3px 9px;font-size:0.75rem;">購買</button>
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
      box.innerHTML = `<div style="text-align:center;padding:28px 12px;color:#4e4366;">
        <div style="font-size:1.8rem;margin-bottom:6px;">💌</div>
        <strong>六位女主角將於 11 月 7 日朋友婚禮登場！</strong>
      </div>`;
      return;
    }

    box.innerHTML = `
      <div style="display:grid;gap:8px;">
        ${Object.values(GAME_DATA.HEROINES).map((g) => {
          const aff = state.affection[g.id];
          const mood = state.girlMood[g.id] || "default";
          const stage = aff >= 80 ? "💖 告白必勝" : aff >= 50 ? "💕 曖昧升溫" : aff >= 25 ? "😊 漸漸熟絡" : "🌱 初識";
          return `
            <div style="background:#fff9f2;border:2px solid #241b35;border-radius:12px;padding:9px;display:grid;grid-template-columns:68px 1fr;gap:9px;align-items:center;">
              <img src="${getGirlPortrait(g.id, mood)}" alt="${g.name}" style="width:68px;height:82px;object-fit:cover;object-position:top;border-radius:10px;border:2px solid #241b35;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:3px;">
                  <strong style="font-size:0.9rem;">${g.name}（${g.districtName}）</strong>
                  <span style="font-size:0.72rem;font-weight:800;color:#eb5e7d;">${stage}・${MOOD_LABELS[mood]}</span>
                </div>
                <div style="font-size:0.74rem;color:#4e4366;margin:2px 0;">💼 ${g.job} ｜ 🌴 休：${g.daysOff.map((d) => "週" + WEEKDAYS[d]).join("、")}</div>
                <div style="font-size:0.72rem;color:#4e4366;margin-bottom:4px;">🎁 ${g.favoriteHint}</div>
                <div style="display:flex;align-items:center;gap:7px;">
                  <div class="heart-bar-wrap"><div class="heart-bar-fill" style="width:${aff}%"></div></div>
                  <strong style="font-size:0.78rem;color:#eb5e7d;white-space:nowrap;">${aff}/100</strong>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderAll() { renderHUD(); renderTabs(); }

  function bootstrap() {
    initCover();

    document.getElementById("btn-cover-start").addEventListener("click", openJobSelect);
    document.getElementById("btn-cover-load").addEventListener("click", () => openSaveLoadModal(true));
    document.getElementById("btn-job-random").addEventListener("click", pickRandomJob);
    document.getElementById("btn-start-with-job").addEventListener("click", startNewGame);
    document.getElementById("btn-job-back").addEventListener("click", () => { SoundFX.click(); showScreen("screen-cover"); });

    document.getElementById("btn-toggle-map").addEventListener("click", () => { SoundFX.click(); setMapVisible(!mapVisible); });
    document.getElementById("btn-map-hide").addEventListener("click", () => { SoundFX.click(); setMapVisible(false); });
    document.getElementById("btn-map-reset").addEventListener("click", () => { SoundFX.click(); HKMap.focusAll(); });

    document.getElementById("btn-toggle-hud-more").addEventListener("click", () => {
      SoundFX.click();
      hudMoreOpen = !hudMoreOpen;
      document.getElementById("hud-drawer").classList.toggle("collapsed", !hudMoreOpen);
      document.getElementById("btn-toggle-hud-more").textContent = hudMoreOpen ? "▲ 收起" : "⚙️ 更多";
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

    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.addEventListener("click", () => { SoundFX.click(); activeTab = b.dataset.tab; renderTabs(); });
    });
  }

  window.addEventListener("load", bootstrap);
  return { bootstrap };
})();
