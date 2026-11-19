/* =========================================================
   Ivy Tax & Accounting — site behaviour + motion
   ========================================================= */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const page = document.body.dataset.page || "home";

  const FIRM = {
    phone: "(212) 279-9000",
    tel: "+12122799000",
    email: "info@healthytaxes.com",
    addr1: "1350 6th Avenue, 2nd Floor",
    addr2: "New York, NY 10019",
    portal: "https://healthytaxes.clientportal.com/#/login",
  };

  const SERVICES = [
    { title: "Individuals", tint: "var(--mint)", items: [["taxprep", "Individual tax preparation"], ["taxplanning", "Tax planning"], ["estates", "Estate & trust tax"]] },
    { title: "Business", tint: "var(--sun-soft)", items: [["smallbiz", "Small business accounting"], ["bookkeeping", "Bookkeeping"], ["cfo", "Part-time CFO"], ["cashflow", "Cash flow management"], ["advisory", "Business advisory"], ["formation", "New business formation"], ["biztax", "Business tax preparation"]] },
    { title: "IRS tax relief", tint: "var(--peach-soft)", items: [["audit", "IRS audit representation"], ["nonfiled", "Non-filed tax returns"], ["backtaxes", "Back taxes owed"]] },
    { title: "QuickBooks", tint: "var(--aqua-soft)", items: [["qb-why", "Why QuickBooks"], ["qb-setup", "Setup"], ["qb-training", "Training"], ["qb-answers", "Answers"], ["qb-tuneup", "Tune-up"]] },
  ];

  // Federal due dates, adjusted for weekends/holidays. Review annually against IRS Publication 509.
  const DEADLINES = [
    ["2026-01-15", "Q4 2025 estimated tax payment", "Final installment for 2025", "Individuals"],
    ["2026-02-02", "W-2s and 1099-NECs due", "Furnish to workers and file with the government", "Employers"],
    ["2026-03-16", "S corp & partnership returns", "Form 1120-S and Form 1065, or file an extension", "Businesses"],
    ["2026-04-15", "Individual & C corp returns", "Form 1040 / 1120, plus Q1 2026 estimated tax", "Everyone"],
    ["2026-06-15", "Q2 2026 estimated tax payment", "Second installment", "Individuals"],
    ["2026-09-15", "Q3 estimate & extended pass-through returns", "Extended 1120-S and 1065 also due", "Businesses"],
    ["2026-10-15", "Extended individual & C corp returns", "Last day to file on extension", "Everyone"],
    ["2027-01-15", "Q4 2026 estimated tax payment", "Final installment for 2026", "Individuals"],
    ["2027-02-01", "W-2s and 1099-NECs due", "Furnish to workers and file with the government", "Employers"],
    ["2027-03-15", "S corp & partnership returns", "Form 1120-S and Form 1065, or file an extension", "Businesses"],
    ["2027-04-15", "Individual & C corp returns", "Form 1040 / 1120, plus Q1 2027 estimated tax", "Everyone"],
    ["2027-06-15", "Q2 2027 estimated tax payment", "Second installment", "Individuals"],
    ["2027-09-15", "Q3 estimate & extended pass-through returns", "Extended 1120-S and 1065 also due", "Businesses"],
    ["2027-10-15", "Extended individual & C corp returns", "Last day to file on extension", "Everyone"],
    ["2028-01-18", "Q4 2027 estimated tax payment", "Final installment for 2027", "Individuals"],
  ].map(([d, title, note, who]) => {
    const [y, m, day] = d.split("-").map(Number);
    return { date: new Date(y, m - 1, day, 23, 59, 59), title, note, who };
  });
  const nextIdx = () => DEADLINES.findIndex((d) => d.date > new Date());
  const nextDeadline = () => DEADLINES[nextIdx()];
  const daysUntil = (d) => Math.max(0, Math.ceil((d - new Date()) / 864e5));

  const I = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m3 4.5 3 3 3-3"/></svg>',
    arrow: '<svg class="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 21C3 10 9 3 21 3c0 12-7 18-18 18z"/></svg>',
  };

  const logo = `
    <svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M0 20C0 6 6 0 20 0h20v20c0 14-6 20-20 20H0z" fill="#0F3B2C"/>
      <path class="lf" d="M11 30c0-11 6-18 19-19 0 12-7 19-19 19z" fill="#D8F57E"/>
      <path d="M12.5 28.5 24 17" stroke="#0F3B2C" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  const brand = `
    <a class="brand" href="index.html" aria-label="Ivy Tax & Accounting, home">
      ${logo}
      <span class="brand__text"><span class="brand__name">Ivy Tax &amp; Accounting</span><span class="brand__sub">Your path to healthy taxes</span></span>
    </a>`;

  /* ---------- Header ---------- */
  function renderHeader() {
    const host = $("#site-header");
    if (!host) return;
    const cur = (p) => (p === page ? ' aria-current="page"' : "");
    const megaCols = SERVICES.map((g) => `
      <div class="mega__col" style="--tint:${g.tint}">
        <h5>${g.title}</h5>
        ${g.items.map(([id, t]) => `<a href="services.html#${id}">${t}</a>`).join("")}
      </div>`).join("");
    host.outerHTML = `
      <a class="skip" href="#main">Skip to content</a>
      <div class="progress" aria-hidden="true"></div>
      <header class="site-header">
        <div class="container">
          <div class="island">
            ${brand}
            <nav aria-label="Primary" style="margin-left:auto">
              <ul class="nav">
                <li>
                  <button class="nav__link" aria-expanded="false" aria-controls="mega"${cur("services")}>Services ${I.chev}</button>
                  <div class="mega" id="mega">
                    ${megaCols}
                    <div class="mega__feature">
                      <svg class="bg" viewBox="0 0 24 24" fill="#D8F57E"><path d="M3 21C3 10 9 3 21 3c0 12-7 18-18 18z"/></svg>
                      <p>Not sure what you need? Start with a free checkup.</p>
                      <a class="link-arrow" href="contact.html">Talk to a CPA</a>
                    </div>
                  </div>
                </li>
                <li><a class="nav__link" href="about.html"${cur("about")}>About</a></li>
                <li><a class="nav__link" href="tax-center.html"${cur("tax-center")}>Tax Center</a></li>
                <li><a class="nav__link" href="contact.html"${cur("contact")}>Contact</a></li>
              </ul>
            </nav>
            <a class="island__phone" href="tel:${FIRM.tel}">${I.phone}${FIRM.phone}</a>
            <a class="btn btn--sm header-cta" href="contact.html">Free consultation ${I.arrow}</a>
            <button class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span></button>
          </div>
        </div>
      </header>
      <div class="mobile-menu" id="mobile-menu" aria-hidden="true">
        <ul class="mobile-menu__main">
          ${[["index.html", "Home"], ["services.html", "Services"], ["about.html", "About us"], ["tax-center.html", "Tax Center"], ["contact.html", "Contact"]]
            .map(([h, t], i) => `<li><a href="${h}" style="--i:${i}">${t}</a></li>`).join("")}
        </ul>
        <div class="mobile-menu__sub">
          <a href="tel:${FIRM.tel}">${FIRM.phone}</a>
          <a href="mailto:${FIRM.email}">${FIRM.email}</a>
          <a href="${FIRM.portal}" target="_blank" rel="noopener">Client portal ↗</a>
          <span>${FIRM.addr1}, ${FIRM.addr2}</span>
        </div>
      </div>`;
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const host = $("#site-footer");
    if (!host) return;
    const hasConsult = !!$("#consult");
    host.outerHTML = `
      <footer class="site-footer sheet">
        <div class="container">
          ${hasConsult ? "" : `
          <div class="footer__cta">
            <h2 data-reveal>Let's get your finances in <em class="hl">good health.</em></h2>
            <div data-reveal style="--i:1;display:flex;gap:10px;flex-wrap:wrap">
              <a class="btn" href="contact.html">Book a free consultation ${I.arrow}</a>
              <a class="btn btn--ghost" href="tel:${FIRM.tel}">Call ${FIRM.phone}</a>
            </div>
          </div>`}
          <div class="footer__grid">
            <div>
              ${brand}
              <address class="footer__addr">
                ${FIRM.addr1}<br>${FIRM.addr2}<br>
                <a href="tel:${FIRM.tel}">${FIRM.phone}</a><br>
                <a href="mailto:${FIRM.email}">${FIRM.email}</a>
              </address>
            </div>
            <div><h5>Services</h5><ul>
              <li><a href="services.html#individuals">Individuals</a></li>
              <li><a href="services.html#business">Businesses</a></li>
              <li><a href="services.html#relief">IRS tax relief</a></li>
              <li><a href="services.html#quickbooks">QuickBooks</a></li>
            </ul></div>
            <div><h5>Firm</h5><ul>
              <li><a href="about.html">Our firm</a></li>
              <li><a href="about.html#team">Our CPAs</a></li>
              <li><a href="about.html#values">Our values</a></li>
              <li><a href="contact.html">Contact</a></li>
            </ul></div>
            <div><h5>Tax Center</h5><ul>
              <li><a href="tax-center.html#deadlines">Tax due dates</a></li>
              <li><a href="tax-center.html#tools">Track your refund</a></li>
              <li><a href="tax-center.html#retention">Record retention</a></li>
              <li><a href="${FIRM.portal}" target="_blank" rel="noopener">Client portal ↗</a></li>
            </ul></div>
            <div>
              <h5>Monthly newsletter</h5>
              <p class="muted" style="font-size:15px">News, updates and practical tax tips. One email a month.</p>
              <form class="news" novalidate>
                <label class="sr-only" for="news-email">Email address</label>
                <input id="news-email" type="email" placeholder="you@email.com" required autocomplete="email">
                <button class="btn btn--sm btn--plain" type="submit">Subscribe</button>
              </form>
              <p class="news-note" aria-live="polite"></p>
            </div>
          </div>
          <div class="footer__bottom">
            <span>© ${new Date().getFullYear()} Ivy Tax and Accounting Services · Licensed in New York</span>
            <nav aria-label="Legal"><a href="#">Privacy policy</a><a href="#">Disclaimer</a><a href="#">Site map</a></nav>
          </div>
        </div>
      </footer>`;
  }

  /* ---------- Header behaviour ---------- */
  function initHeader() {
    const header = $(".site-header");
    const bar = $(".progress");
    if (!header) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 30);
      if (!document.body.classList.contains("menu-open") && !$(".mega.is-open")) header.classList.toggle("is-hidden", y > lastY && y > 500);
      lastY = y;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const trigger = $(".nav__link[aria-controls='mega']");
    const mega = $("#mega");
    if (trigger && mega) {
      let t;
      const li = trigger.parentElement;
      const open = (v) => { clearTimeout(t); mega.classList.toggle("is-open", v); trigger.setAttribute("aria-expanded", v); };
      li.addEventListener("mouseenter", () => finePointer && open(true));
      li.addEventListener("mouseleave", () => { if (finePointer) t = setTimeout(() => open(false), 160); });
      trigger.addEventListener("click", () => open(trigger.getAttribute("aria-expanded") !== "true"));
      document.addEventListener("keydown", (e) => e.key === "Escape" && open(false));
      document.addEventListener("click", (e) => { if (!li.contains(e.target)) open(false); });
      li.addEventListener("focusout", (e) => { if (!li.contains(e.relatedTarget)) open(false); });
    }

    const burger = $(".burger");
    const menu = $("#mobile-menu");
    if (burger && menu) {
      const set = (v) => {
        document.body.classList.toggle("menu-open", v);
        burger.setAttribute("aria-expanded", v);
        burger.setAttribute("aria-label", v ? "Close menu" : "Open menu");
        menu.setAttribute("aria-hidden", !v);
        header.classList.remove("is-hidden");
      };
      burger.addEventListener("click", () => set(!document.body.classList.contains("menu-open")));
      $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
      document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
    }
  }

  /* ---------- Reveal ---------- */
  function initReveal() {
    const els = $$("[data-reveal], .notice, .stem__step, .rings, [data-count]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => { el.classList.add("is-in", "is-on"); if (el.dataset.count) el.textContent = el.dataset.count; });
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("is-in");
        if (el.dataset.count) countUp(el, parseFloat(el.dataset.count));
        if (el.classList.contains("rings")) startRings(el);
        io.unobserve(el);
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => io.observe(el));
  }

  function countUp(el, to, dur = 1800, suffix = "") {
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Checkup rings ---------- */
  function initRings() {
    $$(".rings").forEach((r) => {
      $$(".pr", r).forEach((c) => {
        const len = 2 * Math.PI * parseFloat(c.getAttribute("r"));
        c.style.setProperty("--len", len.toFixed(1));
      });
    });
  }
  function startRings(r) {
    setTimeout(() => r.classList.add("is-on"), 300);
    const card = r.closest(".checkup");
    if (card) $$("[data-pct]", card).forEach((b) => setTimeout(() => countUp(b, +b.dataset.pct, 2000, "%"), 300));
  }

  /* ---------- Pointer FX ---------- */
  function initPointerFx() {
    if (!finePointer || reduceMotion) return;
    $$(".tile, .svc-card").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
    const hero = $(".hero");
    if (hero) {
      const leaves = $$(".float-leaf", hero);
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        leaves.forEach((l) => {
          const k = parseFloat(l.dataset.depth || 20);
          l.style.setProperty("--px", (dx * k).toFixed(1));
          l.style.setProperty("--py", (dy * k).toFixed(1));
        });
      });
    }
    const c = document.createElement("div");
    c.className = "cursor";
    document.body.appendChild(c);
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; c.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerleave", () => c.classList.remove("is-on"));
    document.addEventListener("pointerover", (e) => c.classList.toggle("is-hover", !!e.target.closest("a, button, select, input, textarea")));
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; c.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
  }

  /* ---------- Statement word reveal ---------- */
  function initStatement() {
    const el = $(".statement__text");
    if (!el) return;
    const keys = (el.dataset.keys || "").split(",").map((s) => s.trim().toLowerCase());
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => {
      const clean = w.replace(/[^\w']/g, "").toLowerCase();
      return `<span class="w${keys.includes(clean) ? " k" : ""}">${w}</span>`;
    }).join(" ");
    const spans = $$(".w", el);
    if (reduceMotion) { spans.forEach((s) => s.classList.add("on")); return; }
    const update = () => {
      const r = el.getBoundingClientRect();
      const start = innerHeight * 0.85, end = innerHeight * 0.35;
      const p = clamp((start - r.top) / (start - end + r.height * 0.6), 0, 1);
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle("on", i < n));
    };
    addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Growing stem (process) ---------- */
  function initStem() {
    const stem = $("div.stem");
    const line = stem && $(".stem__line", stem);
    if (!line) return;
    if (reduceMotion) { line.style.setProperty("--grow", 1); return; }
    const update = () => {
      const r = stem.getBoundingClientRect();
      const p = clamp((innerHeight * 0.65 - r.top) / r.height, 0, 1);
      line.style.setProperty("--grow", p.toFixed(3));
    };
    addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Flip cards ---------- */
  function initFlips() {
    $$(".flip[data-flip]").forEach((card) => {
      const front = $(".flip__front", card);
      const back = $(".flip__back", card);
      const close = $(".flip__close", card);
      back.inert = true;
      const set = (v) => {
        card.classList.toggle("is-flipped", v);
        front.setAttribute("aria-expanded", v);
        back.inert = !v; front.inert = v;
        (v ? close : front).focus({ preventScroll: true });
      };
      front.addEventListener("click", () => set(true));
      close.addEventListener("click", () => set(false));
    });
  }

  /* ---------- Deadlines: dial, tags, timeline ---------- */
  function initDeadlines() {
    const i = nextIdx();
    const nd = DEADLINES[i];
    const fmtLong = (d) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

    $$("[data-deadline-name]").forEach((el) => (el.textContent = nd ? nd.title : "No upcoming deadlines listed"));
    $$("[data-deadline-date]").forEach((el) => (el.textContent = nd ? `${fmtLong(nd.date)} · ${nd.note}` : ""));
    $$("[data-deadline-days]").forEach((el) => (el.textContent = nd ? `${daysUntil(nd.date)} days` : "—"));

    const dial = $(".dial");
    if (dial && nd) {
      const prev = i > 0 ? DEADLINES[i - 1].date : new Date(nd.date - 90 * 864e5);
      const pr = $(".pr", dial), sec = $(".sec", dial);
      const R = parseFloat(pr.getAttribute("r")), L = 2 * Math.PI * R;
      const Rs = parseFloat(sec.getAttribute("r")), Ls = 2 * Math.PI * Rs;
      pr.style.strokeDasharray = L; pr.style.strokeDashoffset = L;
      sec.style.strokeDasharray = Ls;
      const daysEl = $(".dial__days", dial), hmsEl = $(".dial__hms", dial);
      const update = () => {
        const now = new Date();
        let ms = Math.max(0, nd.date - now);
        const frac = clamp(ms / (nd.date - prev), 0, 1);
        pr.style.strokeDashoffset = L * (1 - frac);
        const d = Math.floor(ms / 864e5); ms -= d * 864e5;
        const h = Math.floor(ms / 36e5); ms -= h * 36e5;
        const m = Math.floor(ms / 6e4); ms -= m * 6e4;
        const s = Math.floor(ms / 1e3);
        daysEl.textContent = d;
        hmsEl.textContent = `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
        sec.style.strokeDashoffset = Ls * (1 - s / 60);
      };
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { update(); setInterval(update, 1000); io.disconnect(); } });
      io.observe(dial);
    }

    $$("[data-deadline-tags]").forEach((wrap) => {
      const n = parseInt(wrap.dataset.deadlineTags, 10) || 6;
      wrap.innerHTML = DEADLINES.filter((d) => d.date > new Date()).slice(0, n).map((d, k) => `
        <div class="dtag${k === 0 ? " next" : ""}">
          <div class="d"><div><span>${d.date.toLocaleDateString("en-US", { month: "short" })}</span><b>${d.date.getDate()}</b></div></div>
          <div class="t">${d.title}<small>${d.who} · ${d.date.getFullYear()}</small></div>
        </div>`).join("");
    });

    const tl = $("[data-timeline]");
    if (tl) {
      const from = Math.max(0, i - 2);
      tl.innerHTML = DEADLINES.slice(from, from + 10).map((d, k) => {
        const idx = from + k;
        const cls = idx < i ? "is-past" : idx === i ? "is-next" : "";
        return `
        <div class="tl ${cls}" data-reveal style="--i:${k}">
          <div class="tl__date"><small>${d.date.toLocaleDateString("en-US", { weekday: "short", year: "numeric" })}</small>${d.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</div>
          <div class="tl__what"><b>${d.title}</b><span>${d.note}${idx === i ? ` · <strong>${daysUntil(d.date)} days away</strong>` : ""}</span></div>
          <span class="tl__who">${d.who}</span>
        </div>`;
      }).join("");
    }
  }

  /* ---------- Forms ---------- */
  function autosize(inp) {
    const len = Math.max((inp.value || "").length, (inp.placeholder || "").length, 4);
    inp.style.width = `${len + 1.2}ch`;
  }
  function initForms() {
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
    $$("form[data-madlib]").forEach((form) => {
      const block = form.closest(".consult-block");
      const err = $(".form-err", form);
      $$(".madlib input", form).forEach((inp) => { autosize(inp); inp.addEventListener("input", () => { autosize(inp); inp.classList.remove("is-err"); }); });
      $$(".madlib select", form).forEach((s) => s.addEventListener("change", () => s.classList.remove("is-err")));
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const bad = [];
        $$("[required]", form).forEach((f) => {
          const ok = f.type === "email" ? emailOk(f.value) : f.value.trim().length > 1;
          f.classList.toggle("is-err", !ok);
          if (!ok) bad.push(f);
        });
        if (bad.length) {
          err.textContent = bad.length === 1 ? `Please fill in your ${bad[0].dataset.label}.` : "Please fill in the highlighted blanks.";
          bad[0].focus();
          return;
        }
        err.textContent = "";
        // Prototype: no backend is connected yet. Wire this to the firm's form handler / CRM.
        const nm = $("input[name='name']", form).value.trim().split(" ")[0];
        const slot = $("[data-first-name]", block);
        if (slot) slot.textContent = nm;
        block.classList.add("is-done");
      });
    });

    $$(".news").forEach((f) => {
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = $("input", f);
        const note = f.nextElementSibling;
        const ok = emailOk(inp.value);
        note.textContent = ok ? "Thanks! You're on the list for next month's issue." : "Please enter a valid email address.";
        if (ok) inp.value = "";
      });
    });
  }

  /* ---------- Services scroll spy ---------- */
  function initScrollSpy() {
    const nav = $(".svc-nav");
    if (!nav) return;
    const links = $$("a[href^='#']", nav);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    links.map((a) => $(a.getAttribute("href"))).filter(Boolean).forEach((g) => io.observe(g));
  }

  /* ---------- Record retention picker ---------- */
  function initRetention() {
    const box = $("[data-retention]");
    if (!box) return;
    const DATA = {
      returns: [3, "Tax returns & supporting documents", "The IRS generally has three years from the date you filed to assess additional tax. Keep W-2s, 1099s and receipts with each return."],
      underreport: [6, "If income may have been under-reported", "If more than 25% of gross income was omitted, the assessment window extends to six years."],
      baddebt: [7, "Bad-debt or worthless-securities deductions", "Claims for a loss from worthless securities or a bad-debt deduction can be made for up to seven years."],
      payroll: [4, "Employment & payroll tax records", "Keep payroll records at least four years after the tax becomes due or is paid, whichever is later."],
      property: [null, "Property, home & investment basis records", "Keep until the period of limitations expires for the year you sell or dispose of the property, since you need them to calculate gain or loss."],
      nofile: [null, "Years you didn't file, or filed fraudulently", "There's no statute of limitations if a return was never filed or was fraudulent. Keep everything indefinitely."],
    };
    const years = $(".ret-years", box), bar = $(".ret-bar", box), what = $(".ret-what", box), why = $(".ret-why", box);
    bar.innerHTML = Array.from({ length: 10 }, (_, k) => `<i style="--i:${k}"></i>`).join("");
    const show = (k) => {
      const [y, w, r] = DATA[k];
      $$(".ret-picker button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === k));
      bar.classList.toggle("forever", y === null);
      $$("i", bar).forEach((b, idx) => b.classList.toggle("on", y !== null && idx < y));
      what.textContent = w; why.textContent = r;
      years.innerHTML = y === null ? "∞<small>keep it</small>" : `${y}<small>years</small>`;
    };
    $$(".ret-picker button").forEach((b) => b.addEventListener("click", () => show(b.dataset.k)));
    show("returns");
  }

  /* ---------- Boot ---------- */
  renderHeader();
  renderFooter();
  initHeader();
  initRings();
  initStatement();
  initStem();
  initFlips();
  initDeadlines();
  initForms();
  initScrollSpy();
  initRetention();
  initReveal();
  initPointerFx();
})();
