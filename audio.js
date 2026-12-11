// 《緣路山旮旯》Web Audio API 日系輕音樂與音效合成器（無需外部音檔）

const SoundFX = (() => {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let bgmPlaying = false;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.14, type = "sine", vol = 0.12, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // 輕柔懷舊日系電鋼琴 BGM 旋律 (C大調溫暖進行)
  const melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.00, 698.46,
    493.88, 587.33, 783.99, 587.33,
    523.25, 659.25, 783.99, 1046.50
  ];
  let noteIdx = 0;

  function startBGM() {
    if (bgmPlaying || muted) return;
    ensureCtx();
    bgmPlaying = true;
    bgmTimer = setInterval(() => {
      if (muted || !ctx) return;
      const f = melody[noteIdx % melody.length];
      playTone(f, 0.55, "triangle", 0.045, 0);
      if (noteIdx % 4 === 0) {
        playTone(f / 2, 0.9, "sine", 0.035, 0);
      }
      noteIdx++;
    }, 620);
  }

  function stopBGM() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    bgmPlaying = false;
  }

  return {
    unlock() {
      ensureCtx();
      if (!muted) startBGM();
    },
    toggleMute() {
      muted = !muted;
      if (muted) stopBGM();
      else startBGM();
      return muted;
    },
    isMuted() { return muted; },
    click() { playTone(660, 0.07, "triangle", 0.09); },
    sms() {
      playTone(784, 0.09, "sine", 0.1, 0);
      playTone(1046.5, 0.14, "sine", 0.1, 0.08);
    },
    heartUp() {
      playTone(523.25, 0.12, "triangle", 0.1, 0);
      playTone(659.25, 0.12, "triangle", 0.1, 0.09);
      playTone(783.99, 0.18, "triangle", 0.11, 0.18);
    },
    heartDown() {
      playTone(349.23, 0.14, "sawtooth", 0.05, 0);
      playTone(293.66, 0.22, "sawtooth", 0.05, 0.12);
    },
    coin() {
      playTone(987.77, 0.08, "sine", 0.09, 0);
      playTone(1318.5, 0.15, "sine", 0.09, 0.07);
    },
    transit() {
      playTone(440, 0.16, "triangle", 0.08, 0);
      playTone(554.37, 0.16, "triangle", 0.08, 0.14);
      playTone(659.25, 0.25, "triangle", 0.09, 0.28);
    },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        playTone(n, 0.3, "triangle", 0.11, i * 0.12);
      });
    }
  };
})();
