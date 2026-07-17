/* ============================================================
   router.js —— hash 路由 + 各页面渲染
   使用 hash 路由而非 history API：file:// 与 nginx 下均原生支持。
   ============================================================ */

const app = () => document.getElementById("app");

function projectExternalLinks(p) {
  if (!p.links) return "";
  return [
    p.links.repo ? `<a class="btn" href="${esc(p.links.repo)}" target="_blank" rel="noopener">GitHub Repo ↗</a>` : "",
    p.links.release ? `<a class="btn" href="${esc(p.links.release)}" target="_blank" rel="noopener">Release v1.0.0 ↗</a>` : ""
  ].join("");
}

function attachHomeProjectLinks() {
  const p = PROJECTS.find((x) => x.id === "poisoning-detector");
  const card = app().querySelector('.home-proj[href="#/projects/poisoning-detector"]');
  if (!p || !p.links || !card) return;
  const linkedCard = document.createElement("div");
  linkedCard.className = card.className;
  linkedCard.setAttribute("role", "link");
  linkedCard.setAttribute("tabindex", "0");
  linkedCard.innerHTML = `${card.innerHTML}<div class="home-proj-links">${projectExternalLinks(p)}</div>`;
  const go = () => { location.hash = "#/projects/poisoning-detector"; };
  linkedCard.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    go();
  });
  linkedCard.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.target.closest("a")) return;
    e.preventDefault();
    go();
  });
  card.replaceWith(linkedCard);
}

/* ---------- 路由解析 ---------- */

function parseHash() {
  const h = location.hash.replace(/^#/, "") || "/";
  const seg = h.split("/").filter(Boolean); // ["projects","poisoning-detector","demo"]
  return { path: "/" + seg.join("/"), seg };
}

/* ---------- 首页 ---------- */

function renderHome() {
  const stats = SITE.stats.map((s) =>
    `<div class="stat"><div class="stat-num">${esc(s.n)}</div><div class="stat-label">${esc(L(s.l))}</div></div>`
  ).join("");

  const method = SITE.method.map((m) =>
    `<div class="method-item"><b>${esc(m.k)}</b><span>${esc(L(m.l))}</span></div>`
  ).join("");

  const projs = PROJECTS.filter((p) => !p.single).map((p, i) =>
    `<a class="home-proj" href="#/projects/${p.id}">
      <div class="home-proj-idx">PROJECT 0${i + 1} · ${esc(p.id)}</div>
      <div class="home-proj-title">${esc(L(p.nav))}</div>
      <div class="home-proj-sub">${esc(L(p.subtitle))}</div>
      <div class="tag-row">${p.tags.slice(0, 4).map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
    </a>`
  ).join("");

  app().innerHTML = `
    <div class="page">
      <div class="hero">
        <div>
          <div class="eyebrow">${esc(SITE.heroKicker)}</div>
          <h1 class="hero-title">${esc(L(SITE.brand))}<span class="accent-line">${esc(L(SITE.heroTitle))}</span></h1>
          <p class="lead">${esc(L(SITE.lead))}</p>
          <div class="hero-role">${esc(L(SITE.role))}</div>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#/projects">${esc(t("home.ctaFeatured"))} →</a>
            <a class="btn" href="#/resume">${esc(t("nav.resume"))}</a>
          </div>
        </div>
        <aside class="hero-aside">
          <div class="stat-grid">${stats}</div>
        </aside>
      </div>
      <div class="method-strip">${method}</div>
      <div class="section">
        <div class="section-head">
          <div>
            <div class="eyebrow">${esc(t("home.projects"))}</div>
            <h2>${esc(t("home.featured"))}</h2>
          </div>
          <p>${esc(t("home.featuredSub"))}</p>
        </div>
        <div class="home-projects">${projs}</div>
      </div>
    </div>`;
  attachHomeProjectLinks();
}

/* ---------- 简历（页内中英独立切换，不改 URL） ---------- */

function renderResume() {
  const rl = RESUME_LANG;

  const row = (r, clickable) => {
    const title = clickable && r.link
      ? `<span class="resume-link" data-goto="${r.link}">${esc(L(r.title, rl))}</span>`
      : esc(L(r.title, rl));
    const items = (r.body[rl] || r.body.zh || []).map((x) => `<li>${esc(x)}</li>`).join("");
    return `<div class="resume-row">
      <div class="resume-meta">${esc(r.meta || "")}</div>
      <div>
        <div class="resume-title">${title}</div>
        ${r.sub ? `<div class="resume-sub">${esc(L(r.sub, rl))}</div>` : ""}
        ${items ? `<ul class="resume-body">${items}</ul>` : ""}
      </div>
    </div>`;
  };

  const projRow = (p) => {
    const items = (p.body[rl] || p.body.zh).map((x) => `<li>${esc(x)}</li>`).join("");
    return `<div class="resume-row">
      <div class="resume-meta">${esc(p.id)}</div>
      <div>
        <div class="resume-title">
          <span class="resume-link" data-goto="${p.id}">${esc(L(p.title, rl))}</span>
        </div>
        <div class="resume-sub">${esc(L(p.sub, rl))}</div>
        <ul class="resume-body">${items}</ul>
        <div class="tag-row">${p.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
      </div>
    </div>`;
  };

  const skills = RESUME.skills.map((s) =>
    `<div class="resume-row">
      <div class="resume-meta">${esc(L(s.cat, rl))}</div>
      <div class="tag-row" style="margin-top:0">${s.items.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
    </div>`
  ).join("");

  const lab = (zh, en) => (rl === "zh" ? zh : en);

  app().innerHTML = `
    <div class="page">
      <div class="resume-head">
        <div>
          <div class="eyebrow">${esc(t("resume.title"))}</div>
          <h1 class="page-title">${esc(L(SITE.name, rl))}</h1>
        </div>
        <div>
          <div class="seg">
            <button class="${rl === "zh" ? "active" : ""}" data-rlang="zh">中文</button>
            <button class="${rl === "en" ? "active" : ""}" data-rlang="en">English</button>
          </div>
          <div class="src-note" style="text-align:right">${esc(t("resume.langNote"))}</div>
        </div>
      </div>

      <p class="src-note" style="margin-top:1.5rem">${esc(t("resume.hint"))}</p>

      <div class="resume-block">
        <div class="section-label">${esc(lab("教育背景", "Education"))}</div>
        ${RESUME.education.map((r) => row(r, false)).join("")}
      </div>

      <div class="resume-block">
        <div class="section-label">${esc(lab("工作经历", "Experience"))}</div>
        ${RESUME.work.map((r) => row(r, true)).join("")}
      </div>

      <div class="resume-block">
        <div class="section-label">${esc(lab("研究项目", "Research projects"))}</div>
        ${RESUME.projects.map(projRow).join("")}
      </div>

      <div class="resume-block">
        <div class="section-label">${esc(lab("技能", "Skills"))}</div>
        ${skills}
      </div>
    </div>`;

  app().querySelectorAll("[data-rlang]").forEach((b) =>
    b.addEventListener("click", () => setResumeLang(b.dataset.rlang)));

  // 简历寻址：点击项目名 → 直接进入该项目的放映模式
  app().querySelectorAll("[data-goto]").forEach((el) =>
    el.addEventListener("click", () => {
      const id = el.dataset.goto;
      const p = PROJECTS.find((x) => x.id === id);
      location.hash = p && p.single ? `#/projects/${id}` : `#/projects/${id}/demo`;
    }));
}

/* ---------- 项目页 ---------- */

function projectTabs(activeId) {
  return `<div class="proj-tabs">${PROJECTS.map((p, i) =>
    `<button class="proj-tab ${p.id === activeId ? "active" : ""}" data-proj="${p.id}">
      ${p.single ? "" : `<span class="idx">0${i + 1}</span>`}${esc(L(p.nav))}
    </button>`).join("")}</div>`;
}

function renderProjects(id, mode) {
  const p = PROJECTS.find((x) => x.id === id) || PROJECTS[0];

  // 工作经历：单页展示，无放映模式
  if (p.single) return renderWorkExperience(p);

  if (mode === "demo") {
    app().innerHTML = `<div class="page">${projectTabs(p.id)}<div id="presenterMount"></div></div>`;
    bindProjTabs();
    const pr = new Presenter(p, document.getElementById("presenterMount"));
    pr.render();
    window.__presenter = pr;
    return;
  }

  const ov = (p.overview[LANG] || p.overview.zh).map((x) => `<p>${esc(x)}</p>`).join("");
  app().innerHTML = `
    <div class="page">
      ${projectTabs(p.id)}
      <div class="proj-intro">
        <h1>${esc(L(p.title))}</h1>
        <div class="proj-subtitle">${esc(L(p.subtitle))}</div>
        <div class="proj-role">${esc(t("proj.role"))} · ${esc(L(p.role))}</div>

        <div class="proj-overview">${ov}</div>

        <div class="section" style="margin-top:2.5rem">
          <div class="section-label">${esc(t("proj.stack"))}</div>
          <div class="badges">${p.tags.map((x) => `<span class="badge">${esc(x)}</span>`).join("")}</div>
        </div>

        <div class="proj-cta">
          <a class="btn btn-primary" href="#/projects/${p.id}/demo">${esc(t("proj.demo"))} →</a>
          ${projectExternalLinks(p)}
        </div>
      </div>
    </div>`;
  bindProjTabs();
}

function renderWorkExperience(p) {
  const narr = (p.narrative[LANG] || p.narrative.zh).map((x) => `<p>${esc(x)}</p>`).join("");
  const metrics = p.metrics.map((m) =>
    `<div class="metric"><div class="metric-n">${esc(m.n)}</div><div class="metric-l">${esc(L(m.l))}</div></div>`
  ).join("");
  const method = p.method.items.map((x) => `<li>${esc(L(x))}</li>`).join("");

  app().innerHTML = `
    <div class="page">
      ${projectTabs(p.id)}
      <div class="proj-intro">
        <h1 style="font-size:1.65rem">${esc(L(p.title))}</h1>
        <div class="proj-subtitle">${esc(L(p.company))}</div>
        <div class="proj-role">${esc(L(p.roleTitle))} · ${esc(p.duration)}</div>

        <div class="proj-overview">${narr}</div>

        <div class="metric-grid" style="margin-top:2.5rem">${metrics}</div>

        <div class="split-col" style="margin-top:2rem">
          <div class="split-head">${esc(L(p.method.head))}</div>
          <ul style="margin-left:1.1rem">${method}</ul>
        </div>
      </div>
    </div>`;
  bindProjTabs();
}

function bindProjTabs() {
  app().querySelectorAll("[data-proj]").forEach((b) =>
    b.addEventListener("click", () => { location.hash = `#/projects/${b.dataset.proj}`; }));
}

/* ---------- 证书与学历 ---------- */

function renderCredentials() {
  const list = CREDENTIALS.map((c) => `
    <div class="cred">
      <div class="cred-main">
        <div class="cred-name">${esc(L(c.name))}</div>
        <div class="cred-org">${esc(L(c.org))}</div>
      </div>
      ${c.status ? `<span class="cred-status">${esc(L(c.status))}</span>` : ""}
      <span class="cred-date">${esc(L(c.date))}</span>
      ${c.verify
        ? `<a class="btn" href="${esc(c.verify)}" target="_blank" rel="noopener">${esc(t("cred.verify"))} ↗</a>`
        : `<span class="src-note">${esc(t("cred.noVerify"))}</span>`}
    </div>`).join("");

  app().innerHTML = `
    <div class="page">
      <div class="eyebrow">${esc(t("nav.credentials"))}</div>
      <h1 class="page-title">${esc(t("cred.title"))}</h1>
      <div class="cred-list" style="margin-top:2.5rem">${list}</div>
    </div>`;
}

/* ---------- 设置 ---------- */

function renderSettings() {
  const [r, g, b] = currentAccentRGB();
  const sw = (key, name) =>
    `<button class="swatch ${!CUSTOM && THEME === key ? "active" : ""}" data-theme="${key}">
      <span class="swatch-dot" style="background:${PRESETS[key].accent}"></span>${esc(t(name))}
    </button>`;

  app().innerHTML = `
    <div class="page">
      <div class="eyebrow">${esc(t("nav.settings"))}</div>
      <h1 class="page-title">${esc(t("set.title"))}</h1>

      <div class="set-block" style="margin-top:3rem">
        <div class="section-label">${esc(t("set.lang"))}</div>
        <p class="src-note" style="margin-bottom:1rem">${esc(t("set.langDesc"))}</p>
        <div class="seg">
          <button class="${LANG === "zh" ? "active" : ""}" data-lang="zh">中文</button>
          <button class="${LANG === "en" ? "active" : ""}" data-lang="en">English</button>
        </div>
      </div>

      <div class="set-block">
        <div class="section-label">${esc(t("set.theme"))}</div>
        <p class="src-note" style="margin-bottom:1rem">${esc(t("set.themeDesc"))}</p>
        <div class="swatches">
          ${sw("blue", "set.preset.blue")}
          ${sw("teal", "set.preset.teal")}
          ${sw("warm", "set.preset.warm")}
          ${sw("rose", "set.preset.rose")}
        </div>

        <div class="sliders">
          <div class="section-label" style="margin-bottom:1rem">${esc(t("set.custom"))}</div>
          ${[["R", r], ["G", g], ["B", b]].map(([k, v]) =>
            `<div class="slider-row">
              <label for="sl${k}">${k}</label>
              <input type="range" id="sl${k}" min="0" max="255" value="${v}" data-rgb="${k}">
              <span class="v" data-rgbv="${k}">${v}</span>
            </div>`).join("")}
          <div class="color-preview">
            <span class="color-chip"></span>
            <span id="hexOut">${rgbToHex(r, g, b)}</span>
            <span>${esc(t("set.current"))}</span>
          </div>
        </div>
      </div>
    </div>`;

  app().querySelectorAll("[data-lang]").forEach((btn) =>
    btn.addEventListener("click", () => setLang(btn.dataset.lang)));

  app().querySelectorAll("[data-theme]").forEach((btn) =>
    btn.addEventListener("click", () => setTheme(btn.dataset.theme)));

  const read = () => ["R", "G", "B"].map((k) => +app().querySelector(`[data-rgb="${k}"]`).value);
  app().querySelectorAll("[data-rgb]").forEach((sl) => {
    sl.addEventListener("input", () => {
      const [rr, gg, bb] = read();
      setCustomAccent(rr, gg, bb);
      app().querySelector(`[data-rgbv="${sl.dataset.rgb}"]`).textContent = sl.value;
      app().querySelector("#hexOut").textContent = rgbToHex(rr, gg, bb);
      app().querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
    });
  });
}

/* ---------- 导航 ---------- */

function renderNav(path) {
  const links = [
    ["/", "nav.home"],
    ["/resume", "nav.resume"],
    ["/projects", "nav.projects"],
    ["/credentials", "nav.credentials"],
    ["/settings", "nav.settings"],
  ];
  const active = (p) => (p === "/" ? path === "/" : path.startsWith(p));
  document.getElementById("nav").innerHTML = `
    <div class="nav-inner">
      <a class="nav-brand" href="#/">
        <span class="brand-mark">${esc(L(SITE.brand).trim().charAt(0))}</span>
        <span class="brand-copy"><strong>${esc(L(SITE.brand))}</strong><small>AI Security Portfolio</small></span>
      </a>
      <div class="nav-links">
        ${links.map(([p, k]) =>
          `<a class="nav-link ${active(p) ? "active" : ""}" href="#${p}">${esc(t(k))}</a>`).join("")}
        <button class="lang-toggle" id="langToggle">${esc(t("nav.lang"))}</button>
      </div>
    </div>`;
  document.getElementById("langToggle").addEventListener("click", () =>
    setLang(LANG === "zh" ? "en" : "zh"));
}

/* ---------- 总渲染 ---------- */

function render() {
  const { path, seg } = parseHash();
  renderNav(path);

  if (seg[0] === "resume") renderResume();
  else if (seg[0] === "projects") renderProjects(seg[1], seg[2]);
  else if (seg[0] === "credentials") renderCredentials();
  else if (seg[0] === "settings") renderSettings();
  else renderHome();
}

/* ---------- 启动 ---------- */

window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
});

window.addEventListener("keydown", (e) => {
  const pr = window.__presenter;
  if (!pr || !document.getElementById("presenterMount")) return;
  if (e.key === "ArrowRight") pr.go(pr.i + 1);
  if (e.key === "ArrowLeft") pr.go(pr.i - 1);
});

render();
