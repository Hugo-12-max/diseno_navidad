/* =========================================================
   Feliz Navidad, IMPULSIA — interacción
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  // Colores de la mazorca del logo + navidad
  const PALETTE = ["#e6007e", "#00a6a6", "#f5c400", "#f07c1e", "#2b3a8f", "#8bc34a", "#b3261e", "#2e6b3f", "#e9b13a"];

  /* ---------------------------------------------------------
     Luces navideñas (se generan para no repetir HTML)
     --------------------------------------------------------- */
  function buildLights(container) {
    if (!container) return;
    const count = Math.max(10, Math.round(container.clientWidth / 46));
    const colors = ["#e53935", "#f5c400", "#2e9e5b", "#00a6a6", "#e6007e", "#f07c1e"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const b = document.createElement("span");
      b.className = "bulb";
      const t = i / (count - 1);
      // siguen la curva del cable
      const y = 8 + Math.sin(t * Math.PI) * 10;
      b.style.setProperty("--c", colors[i % colors.length]);
      b.style.setProperty("--y", `${y}px`);
      b.style.setProperty("--dl", `${(i % 4) * -0.4}s`);
      frag.appendChild(b);
    }
    container.replaceChildren(frag);
  }

  /* ---------------------------------------------------------
     Nieve
     --------------------------------------------------------- */
  const snowCanvas = $("#snow");
  const snowCtx = snowCanvas.getContext("2d");
  let flakes = [];
  let snowRAF = 0;
  let sw = 0, sh = 0;

  function makeFlake(randomY) {
    return {
      x: Math.random() * sw,
      y: randomY ? Math.random() * sh : -10 * DPR,
      r: (Math.random() * 2.2 + 0.9) * DPR,
      s: (Math.random() * 0.7 + 0.35) * DPR,
      d: Math.random() * Math.PI * 2,
      o: Math.random() * 0.5 + 0.45,
    };
  }

  function resizeSnow() {
    sw = snowCanvas.width = Math.round(innerWidth * DPR);
    sh = snowCanvas.height = Math.round(innerHeight * DPR);
    const amount = Math.round(Math.min(120, innerWidth / 9));
    flakes = Array.from({ length: amount }, () => makeFlake(true));
  }

  function drawSnow() {
    snowCtx.clearRect(0, 0, sw, sh);
    // En la página clara la nieve es azul hielo para que se note
    snowCtx.fillStyle = body.classList.contains("is-locked") ? "#ffffff" : "#bcd3de";
    for (const f of flakes) {
      f.y += f.s;
      f.d += 0.012;
      f.x += Math.sin(f.d) * 0.45 * DPR;
      if (f.y > sh + 8) Object.assign(f, makeFlake(false));
      snowCtx.globalAlpha = f.o;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
    }
    snowCtx.globalAlpha = 1;
    snowRAF = requestAnimationFrame(drawSnow);
  }

  function startSnow() {
    if (reduceMotion || snowRAF) return;
    snowRAF = requestAnimationFrame(drawSnow);
  }
  function stopSnow() {
    cancelAnimationFrame(snowRAF);
    snowRAF = 0;
  }

  /* ---------------------------------------------------------
     Confeti
     --------------------------------------------------------- */
  const confCanvas = $("#confetti");
  const confCtx = confCanvas.getContext("2d");
  let parts = [];
  let confRunning = false;

  function resizeConfetti() {
    confCanvas.width = Math.round(innerWidth * DPR);
    confCanvas.height = Math.round(innerHeight * DPR);
  }

  // "pedido" = la persona tocó algo para lanzarlo. En ese caso el confeti sale
  // aunque el equipo tenga apagadas las animaciones (con menos papelitos).
  function burst(x, y, amount = 150, spread = 1, pedido = false) {
    if (reduceMotion) {
      if (!pedido) return;
      amount = Math.ceil(amount * 0.6);
    }
    for (let i = 0; i < amount; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * spread;
      const speed = (Math.random() * 11 + 6) * DPR;
      parts.push({
        x: x * DPR,
        y: y * DPR,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        g: 0.32 * DPR,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        w: (Math.random() * 6 + 6) * DPR,
        h: (Math.random() * 4 + 4) * DPR,
        c: PALETTE[(Math.random() * PALETTE.length) | 0],
        round: Math.random() < 0.3,
        wob: Math.random() * 10,
      });
    }
    if (!confRunning) {
      confRunning = true;
      requestAnimationFrame(drawConfetti);
    }
  }

  function drawConfetti() {
    const W = confCanvas.width, H = confCanvas.height;
    confCtx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += p.g;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.wob += 0.15;
      if (p.y > H + 30) { parts.splice(i, 1); continue; }
      confCtx.save();
      confCtx.translate(p.x, p.y);
      confCtx.rotate(p.rot);
      confCtx.fillStyle = p.c;
      if (p.round) {
        confCtx.beginPath();
        confCtx.arc(0, 0, p.h * 0.6, 0, Math.PI * 2);
        confCtx.fill();
      } else {
        confCtx.fillRect(-p.w / 2, (-p.h / 2) * Math.cos(p.wob), p.w, p.h * Math.cos(p.wob));
      }
      confCtx.restore();
    }
    if (parts.length) requestAnimationFrame(drawConfetti);
    else { confRunning = false; confCtx.clearRect(0, 0, W, H); }
  }

  /* ---------------------------------------------------------
     Música
     --------------------------------------------------------- */
  const audio = $("#music");
  const playBtn = $("#playBtn");
  const fab = $("#fab");
  const range = $("#progress");
  const tCur = $("#tCur");
  const tDur = $("#tDur");
  let seeking = false;

  const fmt = (s) => {
    if (!Number.isFinite(s)) return "0:00";
    s = Math.floor(s);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };

  function setPlayingUI(on) {
    body.classList.toggle("is-playing", on);
    const label = on ? "Pausar música" : "Reproducir música";
    playBtn.setAttribute("aria-label", label);
    fab.setAttribute("aria-label", label);
  }

  function togglePlay() {
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }

  function paintRange() {
    const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    range.style.setProperty("--p", `${pct}%`);
  }

  audio.addEventListener("play", () => setPlayingUI(true));
  audio.addEventListener("pause", () => setPlayingUI(false));
  audio.addEventListener("loadedmetadata", () => {
    tDur.textContent = fmt(audio.duration);
    range.max = audio.duration;
  });
  audio.addEventListener("timeupdate", () => {
    if (!seeking) range.value = audio.currentTime;
    tCur.textContent = fmt(audio.currentTime);
    paintRange();
  });

  range.addEventListener("input", () => {
    seeking = true;
    tCur.textContent = fmt(+range.value);
    range.style.setProperty("--p", `${(range.value / (range.max || 1)) * 100}%`);
  });
  range.addEventListener("change", () => {
    audio.currentTime = +range.value;
    seeking = false;
  });

  playBtn.addEventListener("click", togglePlay);
  fab.addEventListener("click", togglePlay);

  // Mostrar el botón flotante cuando el reproductor sale de la pantalla
  const playerEl = $("#player");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      // (antes de abrir la carta queda tapado por la portada)
      fab.classList.toggle("is-shown", !entry.isIntersecting);
    }).observe(playerEl);
  }

  /* ---------------------------------------------------------
     Cuenta regresiva (Navidad → Año Nuevo)
     --------------------------------------------------------- */
  const cd = $("#countdown");
  const cdD = $("#cdD"), cdH = $("#cdH"), cdM = $("#cdM"), cdS = $("#cdS");
  const cdTarget = $("#cdTarget");
  const pad = (n) => String(n).padStart(2, "0");

  function tickCountdown() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    let target, label;

    if (m === 11 && d === 25) {
      cd.classList.add("is-message");
      cdTarget.textContent = "¡Hoy es Navidad! 🎄";
      return;
    }
    if (m === 0 && d <= 15) {
      cd.classList.add("is-message");
      cdTarget.textContent = `¡Feliz ${y}! 🎆`;
      return;
    }
    if (m === 11 && d > 25) {
      target = new Date(y + 1, 0, 1);
      label = `para recibir el ${y + 1} 🎆`;
    } else {
      target = new Date(y, 11, 25);
      label = "para Navidad 🎄";
    }

    cd.classList.remove("is-message");
    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / 864e5);
    const hrs = Math.floor((diff / 36e5) % 24);
    const min = Math.floor((diff / 6e4) % 60);
    const sec = Math.floor((diff / 1e3) % 60);
    cdD.textContent = days;
    cdH.textContent = pad(hrs);
    cdM.textContent = pad(min);
    cdS.textContent = pad(sec);
    cdTarget.textContent = label;
  }

  /* ---------------------------------------------------------
     Aparición al hacer scroll
     --------------------------------------------------------- */
  function startReveals() {
    const items = $$(".reveal");
    // pequeño escalonado dentro de cada bloque
    $$(".hero .reveal").forEach((el, i) => el.style.setProperty("--rd", `${0.15 + i * 0.12}s`));
    $$(".letter__paper .reveal").forEach((el, i) => el.style.setProperty("--rd", `${Math.min(i, 3) * 0.08}s`));

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------
     Abrir la carta
     --------------------------------------------------------- */
  const intro = $("#intro");
  const openBtn = $("#openBtn");

  // Tiempos de la apertura (van de la mano con las transiciones de styles.css)
  const FADE_AT = 1900;   // la carta ya salió del sobre: empieza el fundido
  const FADE_MS = 1400;   // lo que tarda en desvanecerse la portada

  openBtn.addEventListener("click", () => {
    openBtn.disabled = true;
    audio.play().catch(() => {});
    intro.classList.add("is-opening");
    // La página se prepara detrás de la portada para que no se trabe al mostrarse
    body.classList.add("is-opening");
    buildLights($(".lights"));

    setTimeout(() => {
      window.scrollTo(0, 0);
      intro.classList.add("is-gone");
      body.classList.remove("is-locked", "is-opening");
      body.classList.add("is-open");
      startReveals();
      startSnow();
    }, FADE_AT);

    setTimeout(() => {
      burst(innerWidth / 2, innerHeight * 0.45, innerWidth < 600 ? 120 : 200, 1.1);
    }, FADE_AT + FADE_MS * 0.6);

    setTimeout(() => intro.remove(), FADE_AT + FADE_MS + 150);
  }, { once: true });

  /* ---------------------------------------------------------
     Detalles interactivos
     --------------------------------------------------------- */
  // Adornos: al tocarlos se balancean y sueltan confeti
  $$(".ornament").forEach((o) => {
    o.addEventListener("click", () => {
      o.classList.remove("is-spun");
      void o.offsetWidth;
      o.classList.add("is-spun");
      const r = o.querySelector("svg").getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 28, 2, true);
    });
    o.addEventListener("animationend", (e) => {
      if (e.animationName === "spin-swing") o.classList.remove("is-spun");
    });
  });

  // Botón de celebrar
  $("#celebrateBtn").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, 160, 0.9, true);
    setTimeout(() => burst(innerWidth * 0.1, innerHeight, 90, 0.5, true), 220);
    setTimeout(() => burst(innerWidth * 0.9, innerHeight, 90, 0.5, true), 380);
  });

  // Foto en grande
  const lightbox = $("#lightbox");
  const photoBtn = $("#photoBtn");
  const closeLightbox = () => {
    lightbox.hidden = true;
    photoBtn.focus({ preventScroll: true });
  };
  photoBtn.addEventListener("click", () => {
    lightbox.hidden = false;
    $("#lightboxClose").focus();
  });
  lightbox.addEventListener("click", (e) => {
    if (e.target !== lightbox.querySelector("img")) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  /* ---------------------------------------------------------
     Arranque
     --------------------------------------------------------- */
  resizeSnow();
  resizeConfetti();
  buildLights($(".intro__lights"));
  tickCountdown();
  setInterval(tickCountdown, 1000);

  // La música se baja al final, cuando la portada ya cargó, y queda lista para el clic
  const preloadMusic = () => {
    if (!audio.paused) return; // ya la pidieron
    audio.preload = "auto"; // con esto empieza a bajar sola
  };
  if (document.readyState === "complete") preloadMusic();
  else window.addEventListener("load", preloadMusic, { once: true });

  // Pausa las animaciones de las secciones que no se ven
  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("fuera", !e.isIntersecting));
    }, { rootMargin: "80px" });
    $$(".garland, .hero, .player, .lights, .closing").forEach((el) => seen.observe(el));
  }

  let resizeTimer;
  let lastW = innerWidth, lastH = innerHeight;
  window.addEventListener("resize", () => {
    // En celular la barra del navegador cambia el alto al hacer scroll: no hay que rehacer nada
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 160) return;
    lastW = innerWidth;
    lastH = innerHeight;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeSnow();
      resizeConfetti();
      buildLights($(body.classList.contains("is-locked") ? ".intro__lights" : ".lights"));
    }, 200);
  });

  // Ahorra batería cuando la pestaña no está visible
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSnow();
    else if (body.classList.contains("is-open")) startSnow();
  });
})();
