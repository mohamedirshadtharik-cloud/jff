/* Portfolio interactivity: particles, scroll animations, typing, modal, login, form */

const STORAGE_KEY = "portfolioAuth";

function isIndexPage() {
  return location.pathname.toLowerCase().endsWith("index.html");
}

function isLoginPage() {
  return location.pathname.toLowerCase().endsWith("login.html");
}

function isAuthed() {
  return localStorage.getItem(STORAGE_KEY) === "true";
}

function setAuthed() {
  localStorage.setItem(STORAGE_KEY, "true");
}

function ensureAuthForIndex() {
  // Protect the portfolio behind login (per request).
  if (isIndexPage() && !isAuthed()) {
    location.replace("./login.html");
  }
}

function setYear() {
  const el = document.getElementById("year");
  if (!el) return;
  el.textContent = String(new Date().getFullYear());
}

// ---------- Smooth nav (mobile) ----------
function initNavToggle() {
  const btn = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!btn || !links) return;

  const toggle = () => {
    const open = links.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(open));
  };

  btn.addEventListener("click", toggle);

  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (!links.classList.contains("is-open")) return;
    if (btn.contains(target) || links.contains(target)) return;
    links.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
  });
}

function initNavLinks() {
  document.querySelectorAll("a[data-navlink]").forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href") || "";
      const isHash = href.startsWith("#");
      if (!isHash) return;

      const section = document.querySelector(href);
      if (!section) return;

      e.preventDefault();
      const links = document.querySelector(".nav-links");
      const btn = document.querySelector(".nav-toggle");
      if (links && btn && links.classList.contains("is-open")) {
        links.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      }
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", href);
    });
  });
}

// ---------- Reveal animations (IntersectionObserver) ----------
function initReveal() {
  const targets = document.querySelectorAll("[data-reveal], .reveal");
  if (!targets.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((t) => io.observe(t));
}

// ---------- Skill progress bars ----------
function initSkills() {
  const bars = Array.from(document.querySelectorAll(".skill-bar"));
  if (!bars.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const bar = entry.target;
        const pct = Number(bar.getAttribute("data-percent") || "0");
        const span = bar.querySelector("span");
        if (span) span.style.width = `${Math.max(0, Math.min(100, pct))}%`;
        io.unobserve(bar);
      });
    },
    { threshold: 0.3 }
  );

  bars.forEach((b) => io.observe(b));
}

// ---------- Typing effect ----------
function initTyping() {
  const typingEl = document.querySelector(".typing[data-typing]");
  if (!typingEl) return;

  const raw = typingEl.getAttribute("data-typing") || "";
  const phrases = raw.split("|").map((s) => s.trim()).filter(Boolean);
  if (!phrases.length) return;

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  let lastTime = 0;

  const typeSpeed = 68;
  const deleteSpeed = 38;
  const pauseAfterType = 850;
  const pauseAfterDelete = 280;

  function tick(now) {
    if (now - lastTime < (deleting ? deleteSpeed : typeSpeed)) {
      requestAnimationFrame(tick);
      return;
    }
    lastTime = now;

    const current = phrases[phraseIndex];
    if (!deleting) {
      charIndex += 1;
      typingEl.textContent = current.slice(0, charIndex);
      if (charIndex >= current.length) {
        deleting = true;
        lastTime = now + (pauseAfterType - 0);
      }
    } else {
      charIndex -= 1;
      typingEl.textContent = current.slice(0, Math.max(0, charIndex));
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        lastTime = now + pauseAfterDelete;
      }
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// ---------- Particles background (canvas) ----------
function initParticles() {
  const canvas = document.getElementById("bgParticles");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const state = {
    w: 0,
    h: 0,
    dpr: 1,
    particles: [],
    raf: 0,
  };

  function resize() {
    state.dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    state.w = window.innerWidth;
    state.h = window.innerHeight;
    canvas.width = Math.floor(state.w * state.dpr);
    canvas.height = Math.floor(state.h * state.dpr);
    canvas.style.width = `${state.w}px`;
    canvas.style.height = `${state.h}px`;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const count = Math.round(Math.min(120, Math.max(50, (state.w * state.h) / 28000)));
    state.particles = new Array(count).fill(null).map(() => ({
      x: Math.random() * state.w,
      y: Math.random() * state.h,
      r: 1 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      a: 0.25 + Math.random() * 0.6,
    }));
  }

  function draw(now) {
    ctx.clearRect(0, 0, state.w, state.h);

    // Soft vignette
    const grd = ctx.createRadialGradient(
      state.w * 0.5,
      state.h * 0.2,
      20,
      state.w * 0.5,
      state.h * 0.5,
      Math.max(state.w, state.h)
    );
    grd.addColorStop(0, "rgba(99, 209, 255, 0.08)");
    grd.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, state.w, state.h);

    // Particles
    for (const p of state.particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -10) p.x = state.w + 10;
      if (p.x > state.w + 10) p.x = -10;
      if (p.y < -10) p.y = state.h + 10;
      if (p.y > state.h + 10) p.y = -10;

      ctx.beginPath();
      ctx.fillStyle = `rgba(99, 209, 255, ${p.a})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Connections
    const maxDist = 140;
    for (let i = 0; i < state.particles.length; i++) {
      const a = state.particles[i];
      for (let j = i + 1; j < state.particles.length; j++) {
        const b = state.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxDist) continue;
        const alpha = (1 - dist / maxDist) * 0.18;
        ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    state.raf = requestAnimationFrame(draw);
  }

  resize();
  state.raf = requestAnimationFrame(draw);
  window.addEventListener("resize", () => resize(), { passive: true });
}

// ---------- Project modal ----------
function initProjectsModal() {
  const modal = document.getElementById("projectModal");
  if (!modal) return;

  const title = document.getElementById("modalTitle");
  const desc = document.getElementById("modalDesc");
  const list = document.getElementById("modalList");
  const closeBtn = document.getElementById("modalClose");
  const okBtn = document.getElementById("modalOk");

  const map = {
    leak: {
      title: "Smart Water Leak Detection System",
      desc:
        "An IoT-style simulation that detects unusual leak behavior via sensor thresholds and triggers alerts for faster response.",
      items: [
        "Leak detection using threshold logic",
        "Alert simulation (visual + message)",
        "Sensor pattern checks for stability",
      ],
    },
    portfolio: {
      title: "Premium Portfolio UI Demo",
      desc:
        "A visually rich UI with glassmorphism, smooth scrolling, scroll reveals, interactive cards, and a typing effect.",
      items: ["Glass cards + hover glow", "Scroll animations via IntersectionObserver", "Responsive layout"],
    },
    toolkit: {
      title: "Python Practice Toolkit",
      desc:
        "A set of structured templates to speed up practice and improve consistency in problem solving.",
      items: ["Reusable templates", "Debugging notes", "Algorithm-first thinking"],
    },
  };

  function open(key) {
    const data = map[key];
    if (!data) return;
    title.textContent = data.title;
    desc.textContent = data.desc;
    list.innerHTML = "";
    data.items.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      list.appendChild(li);
    });
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function close() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll("[data-project]").forEach((btn) => {
    btn.addEventListener("click", () => open(btn.getAttribute("data-project")));
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });

  closeBtn?.addEventListener("click", close);
  okBtn?.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) close();
  });
}

// ---------- Contact form ----------
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const note = document.getElementById("formNote");

  function setError(input, message) {
    const field = input.closest(".field");
    const error = field ? field.querySelector(".field-error") : null;
    if (error) error.textContent = message || "";
  }

  function clearErrors() {
    form.querySelectorAll(".field-error").forEach((e) => (e.textContent = ""));
    if (note) {
      note.textContent = "";
      note.style.color = "";
    }
  }

  function validate() {
    let ok = true;
    const name = form.elements["name"];
    const email = form.elements["email"];
    const message = form.elements["message"];

    if (!name.value.trim()) {
      ok = false;
      setError(name, "Please enter your name.");
    }
    if (!email.value.trim()) {
      ok = false;
      setError(email, "Please enter your email.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      ok = false;
      setError(email, "Please enter a valid email address.");
    }
    if (!message.value.trim()) {
      ok = false;
      setError(message, "Please enter your message.");
    } else if (message.value.trim().length < 10) {
      ok = false;
      setError(message, "Message should be at least 10 characters.");
    }
    return ok;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();
    if (!validate()) return;

    // Demo behavior: no backend. Provide a premium UX response.
    if (note) {
      note.textContent = "Message sent successfully (demo). I’ll get back to you soon!";
      note.style.color = "rgba(45, 212, 191, 0.95)";
    }
    form.reset();
  });
}

// ---------- Login ----------
function initLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  const error = document.getElementById("loginError");
  const userEl = form.elements["username"];
  const passEl = form.elements["password"];

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (error) error.textContent = "";

    const username = (userEl.value || "").trim();
    const password = passEl.value || "";

    // Credentials requested by user (in plain text for demo purposes).
    const ok = username === "tharik" && password === "tharik123";

    if (!ok) {
      if (error) error.textContent = "Invalid username or password.";
      passEl.value = "";
      passEl.focus();
      return;
    }

    setAuthed();
    location.replace("./index.html");
  });
}

// ---------- Counters (subtle) ----------
function initCounters() {
  const counters = Array.from(document.querySelectorAll("[data-counter]"));
  if (!counters.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.getAttribute("data-counter") || "0");
        const from = 0;
        const duration = 900;
        const start = performance.now();
        const fmt = (n) => (n % 1 === 0 ? String(n) : n.toFixed(1));

        function step(now) {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = from + (target - from) * eased;
          el.textContent = fmt(val);
          if (t < 1) requestAnimationFrame(step);
        }

        requestAnimationFrame(step);
        io.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((c) => io.observe(c));
}

// ---------- Init ----------
function init() {
  ensureAuthForIndex();
  setYear();

  initNavToggle();
  initNavLinks();
  initReveal();
  initSkills();
  initTyping();
  initProjectsModal();
  initContactForm();
  initLogin();
  initParticles();
  initCounters();
}

document.addEventListener("DOMContentLoaded", init);

