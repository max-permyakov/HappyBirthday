/* ============================================================
   Happy Birthday, Ira — interactions
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Telegram WebApp ---------------- */
  // скрипт Telegram грузим не блокируя страницу: офлайн/в РФ он может не открыться,
  // но открытка должна работать и без него
  const initTelegram = () => {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg) return;
    try {
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor("#FFF7EE");
      if (tg.setBackgroundColor) tg.setBackgroundColor("#FFF7EE");
      tg.disableVerticalSwipes?.();
    } catch (_) {
      /* внутри обычного браузера просто игнорируем */
    }
  };
  const tgScript = document.createElement("script");
  tgScript.src = "https://telegram.org/js/telegram-web-app.js";
  tgScript.async = true;
  tgScript.onload = initTelegram;
  tgScript.onerror = () => {};
  document.head.appendChild(tgScript);
  initTelegram();

  const haptic = (style = "light") => {
    try {
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred(style);
    } catch (_) {}
  };

  /* ---------------- sound ---------------- */
  const sound = {
    enabled: localStorage.getItem("ira-sound") !== "off",
    ctx: null,
    ensure() {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },
    tone({ freq = 660, to = 880, dur = 0.14, type = "sine", gain = 0.09, delay = 0 }) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },
    noise({ dur = 0.32, gain = 0.13, delay = 0 }) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const frames = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frames; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / frames, 2.2);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 900;
      filter.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(filter).connect(g).connect(ctx.destination);
      src.start(t0);
    },
    pop() {
      this.tone({ freq: 520, to: 210, dur: 0.16, type: "triangle", gain: 0.12 });
    },
    sparkle() {
      [880, 1108, 1318].forEach((f, i) =>
        this.tone({ freq: f, to: f * 1.02, dur: 0.18, type: "sine", gain: 0.055, delay: i * 0.06 }),
      );
    },
    blow() {
      this.noise({ dur: 0.4, gain: 0.16 });
    },
  };

  const soundToggle = $("#soundToggle");
  const paintSound = () => {
    soundToggle.setAttribute("aria-pressed", String(sound.enabled));
    soundToggle.title = sound.enabled ? "Выключить звук" : "Включить звук";
  };
  paintSound();
  soundToggle.addEventListener("click", () => {
    sound.enabled = !sound.enabled;
    localStorage.setItem("ira-sound", sound.enabled ? "on" : "off");
    paintSound();
    if (sound.enabled) sound.sparkle();
    haptic();
  });
  const unlockAudio = () => {
    if (sound.enabled) sound.ensure();
    window.removeEventListener("pointerdown", unlockAudio);
    window.removeEventListener("keydown", unlockAudio);
  };
  window.addEventListener("pointerdown", unlockAudio, { passive: true });
  window.addEventListener("keydown", unlockAudio);

  /* ---------------- toast ---------------- */
  const toastEl = $("#toast");
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 3200);
  };

  /* ---------------- reveal on scroll ---------------- */
  const revealEls = $$("[data-reveal]");
  // сразу показываем то, что уже в первом экране — без «серого» мерцания
  const inViewport = (el) => {
    const r = el.getBoundingClientRect();
    return r.top < window.innerHeight * 0.92 && r.bottom > 0;
  };
  revealEls.filter(inViewport).forEach((el) => el.classList.add("is-visible"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );
    revealEls.forEach((el) => io.observe(el));

    // страховка: показываем всё, что ещё скрыто (iframe в Telegram, странная прокрутка и т.п.)
    setTimeout(() => revealEls.forEach((el) => el.classList.add("is-visible")), 2500);
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------- confetti engine ---------------- */
  const canvas = $("#confetti");
  const ctx2d = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;
  const particles = [];
  const COLORS = ["#e9695b", "#e5a83b", "#8fa88b", "#f5a08e", "#ffd7b8", "#d14b45"];

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const SHAPES = ["rect", "circle", "paw"];
  const makeParticle = (x, y, opts = {}) => ({
    x,
    y,
    vx: opts.vx ?? (Math.random() - 0.5) * 7,
    vy: opts.vy ?? -Math.random() * 9 - 3,
    g: opts.g ?? 0.18 + Math.random() * 0.08,
    size: opts.size ?? 6 + Math.random() * 8,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.25,
    color: COLORS[(Math.random() * COLORS.length) | 0],
    shape: SHAPES[(Math.random() * SHAPES.length) | 0],
    life: 1,
    decay: opts.decay ?? 0.004 + Math.random() * 0.004,
    drag: opts.drag ?? 0.995,
    sway: Math.random() * Math.PI * 2,
  });

  let rafId = 0;
  let last = 0;
  const draw = (now) => {
    rafId = requestAnimationFrame(draw);
    ctx2d.clearRect(0, 0, W, H);
    if (!particles.length) return;

    // ограничиваем частоту кадров на слабых устройствах
    if (now - last < 1000 / 45) return;
    last = now;

    ctx2d.save();
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.g;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.sway += 0.05;
      p.x += p.vx + Math.sin(p.sway) * 0.5;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > H + 40) {
        particles.splice(i, 1);
        continue;
      }
      ctx2d.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx2d.translate(p.x, p.y);
      ctx2d.rotate(p.rot);
      ctx2d.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx2d.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
      } else if (p.shape === "circle") {
        ctx2d.beginPath();
        ctx2d.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        ctx2d.fill();
      } else {
        const s = p.size * 0.045;
        ctx2d.beginPath();
        ctx2d.ellipse(-1.5 * s, -1.1 * s, s, s * 1.2, 0, 0, Math.PI * 2);
        ctx2d.ellipse(0, -1.9 * s, s, s * 1.25, 0, 0, Math.PI * 2);
        ctx2d.ellipse(1.5 * s, -1.1 * s, s, s * 1.2, 0, 0, Math.PI * 2);
        ctx2d.ellipse(0, 0.7 * s, s * 1.5, s * 1.15, 0, 0, Math.PI * 2);
        ctx2d.fill();
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx2d.restore();
    ctx2d.globalAlpha = 1;

    if (!particles.length) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const startLoop = () => {
    if (!rafId) rafId = requestAnimationFrame(draw);
  };

  const burst = (x = W / 2, y = H * 0.4, count = 70, spread = 1) => {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      particles.push(
        makeParticle(x, y, {
          vx: (Math.random() - 0.5) * 14 * spread,
          vy: (Math.random() - 0.9) * 12 * spread,
        }),
      );
    }
    startLoop();
  };

  const confettiRain = (count = 60) => {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      particles.push(
        makeParticle(Math.random() * W, -20 - Math.random() * H * 0.3, {
          vx: (Math.random() - 0.5) * 2,
          vy: Math.random() * 1.6 + 1.2,
          g: 0.012,
          decay: 0.0015,
          drag: 0.999,
        }),
      );
    }
    startLoop();
  };

  /* ---------------- envelope ---------------- */
  const stage = document.querySelector(".envelope-stage");
  const envelope = $("#envelope");
  const letter = $("#letter");

  const openEnvelope = () => {
    if (!stage || stage.classList.contains("is-open")) return;
    stage.classList.add("is-open");
    envelope.setAttribute("aria-expanded", "true");
    letter.hidden = false;
    sound.sparkle();
    haptic("medium");
    burst(window.innerWidth / 2, window.innerHeight * 0.45, 50);
    setTimeout(() => {
      letter.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }, 380);
  };

  envelope?.addEventListener("click", openEnvelope);

  $("[data-open-card]")?.addEventListener("click", () => {
    document.getElementById("card")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    setTimeout(openEnvelope, reduceMotion ? 0 : 650);
  });

  /* ---------------- pet Charlie ---------------- */
  const petBtn = $("#petBtn");
  const pugImg = $("#pugImg");
  const pugHeart = $("#pugHeart");
  const pugBubble = $("#pugBubble");
  const petCountEl = $("#petCount");
  const petFill = $("#petFill");
  const petHint = $("#petHint");

  let pets = 0;
  const PET_TARGET = 10;
  const PET_LINES = [
    "Привет, Ира!",
    "Чарли доволен 🐾",
    "Уф, ещё!",
    "Так, ещё разок…",
    "Ты — лучшая!",
    "Чарли урчит (да, бульдоги умеют)",
    "Это официально: ты хороший человек",
    "Счастье загружается…",
    "Почти максимум!",
    "Чарли в восторге! 🎉",
  ];

  let pugTimeout;
  const petPug = () => {
    pets += 1;
    const shown = Math.min(pets, PET_TARGET);
    petCountEl.textContent = shown;
    petFill.style.width = `${(shown / PET_TARGET) * 100}%`;
    pugBubble.textContent = PET_LINES[Math.min(pets - 1, PET_LINES.length - 1)];

    pugImg.classList.remove("is-petting");
    void pugImg.offsetWidth;
    pugImg.classList.add("is-petting");
    pugHeart.classList.remove("is-up");
    void pugHeart.offsetWidth;
    pugHeart.classList.add("is-up");

    sound.tone({ freq: 700 + Math.min(pets, 12) * 40, to: 980 + Math.min(pets, 12) * 40, dur: 0.12, type: "sine", gain: 0.06 });
    haptic("light");

    clearTimeout(pugTimeout);
    pugTimeout = setTimeout(() => {
      pugImg.classList.remove("is-petting");
    }, 600);

    if (shown >= PET_TARGET) {
      petHint.textContent = "Всё, Чарли счастлив. Теперь твоя очередь.";
      if (!petPug.done) {
        petPug.done = true;
        burst(window.innerWidth / 2, window.innerHeight / 2, 60);
        sound.sparkle();
        toast("Чарли счастлив, а значит и день удался 🐾");
      }
    } else {
      petHint.textContent =
        shown >= 6 ? "Ещё немного — и Чарли будет совсем доволен." : "Чарли ждёт ещё. Он не против.";
    }
  };

  petBtn?.addEventListener("click", petPug);
  pugImg?.addEventListener("click", petPug);
  pugImg?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      petPug();
    }
  });
  if (pugImg) {
    pugImg.tabIndex = 0;
    pugImg.setAttribute("role", "button");
    pugImg.setAttribute("aria-label", "Погладить Чарли");
  }

  /* ---------------- cake ---------------- */
  const candlesWrap = $("#candles");
  const cake = $("#cake");
  const cakeStatus = $("#cakeStatus");
  const cakeWish = $("#cakeWish");
  const cakeSmoke = $("#cakeSmoke");
  const blowBtn = $("#blowBtn");
  const CANDLE_COUNT = 5;

  const candles = [];
  if (candlesWrap) {
    for (let i = 0; i < CANDLE_COUNT; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "candle";
      btn.setAttribute("aria-label", `Задуть свечу ${i + 1}`);
      btn.innerHTML = '<span class="candle__flame"></span>';
      btn.addEventListener("click", () => blowCandle(btn));
      candlesWrap.appendChild(btn);
      candles.push(btn);
    }
  }

  const litCandles = () => candles.filter((c) => !c.classList.contains("is-out"));

  const updateCakeStatus = () => {
    const left = litCandles().length;
    if (left === 0) {
      cakeStatus.textContent = "Все свечи задуты. Желание в пути.";
      if (cakeWish) cakeWish.hidden = false;
      if (cake) cake.classList.add("is-done");
      if (blowBtn) {
        blowBtn.disabled = true;
        blowBtn.style.opacity = "0.55";
        blowBtn.querySelector("span").textContent = "Желание загадано";
      }
      return;
    }
    cakeStatus.textContent =
      left === CANDLE_COUNT
        ? "Пять свечей. Пять попыток. Можно сдувать по одной."
        : `Осталось ${left} ${left === 1 ? "свеча" : left < 5 ? "свечи" : "свечей"}. Задувай дальше!`;
  };

  const smokePuff = () => {
    if (!cakeSmoke) return;
    cakeSmoke.classList.remove("is-puff");
    void cakeSmoke.offsetWidth;
    cakeSmoke.classList.add("is-puff");
  };

  function blowCandle(btn, opts = {}) {
    if (!btn || btn.classList.contains("is-out")) return;
    btn.classList.add("is-out");
    smokePuff();
    if (!opts.silent) {
      sound.blow();
      haptic("light");
    }
    updateCakeStatus();
    if (litCandles().length === 0 && !opts.silent) {
      setTimeout(() => {
        burst(window.innerWidth / 2, window.innerHeight * 0.55, 90);
        confettiRain(40);
        sound.sparkle();
        toast("Желание принято ✨ Чарли подтвердил");
      }, 250);
    }
  }

  blowBtn?.addEventListener("click", () => {
    const left = litCandles();
    if (!left.length) return;
    left.forEach((c, i) => setTimeout(() => blowCandle(c, { silent: true }), i * 220));
    sound.noise({ dur: 0.5, gain: 0.18 });
    sound.blow();
    haptic("medium");
    setTimeout(() => {
      burst(window.innerWidth / 2, window.innerHeight * 0.55, 90);
      confettiRain(40);
      sound.sparkle();
      toast("Желание принято ✨ Чарли подтвердил");
    }, left.length * 220 + 120);
  });

  updateCakeStatus();

  /* ---------------- finale ---------------- */
  $("#moreConfetti")?.addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top, 90, 1.1);
    confettiRain(70);
    sound.sparkle();
    haptic("medium");
  });

  $("#shareBtn")?.addEventListener("click", async (e) => {
    const shareData = {
      title: "С днём рождения, Ира! 🐾",
      text: "Открытка с поздравлениями — с любовью, тортом и Чарли.",
      url: location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(location.href);
      toast("Ссылка скопирована — можно отправлять 🐾");
      sound.pop();
      haptic();
    } catch (_) {
      toast("Скопируй ссылку из адресной строки — вот и вся хитрость");
    }
  });

  /* ---------------- secret paw ---------------- */
  let pawClicks = 0;
  let pawTimer;
  $("#secretPaw")?.addEventListener("click", () => {
    pawClicks += 1;
    clearTimeout(pawTimer);
    pawTimer = setTimeout(() => (pawClicks = 0), 1600);
    sound.tone({ freq: 400 + pawClicks * 90, to: 500 + pawClicks * 90, dur: 0.1, type: "triangle", gain: 0.06 });
    haptic();
    if (pawClicks >= 5) {
      pawClicks = 0;
      burst(window.innerWidth / 2, window.innerHeight - 80, 120, 1.2);
      confettiRain(80);
      sound.sparkle();
      toast("Ты нашла секрет. Чарли одобряет 🐾✨");
    }
  });

  /* ---------------- ambient confetti on arrival ---------------- */
  window.addEventListener("load", () => {
    if (reduceMotion) return;
    setTimeout(() => confettiRain(36), 500);
  });

  /* ---------------- misc ---------------- */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) particles.length = 0;
  });
})();
