/* ============================================================
   router.js —— hash 路由 + 各页面渲染
   使用 hash 路由而非 history API：file:// 与 nginx 下均原生支持。
   ============================================================ */

const app = () => document.getElementById("app");

/* ---------- 项目外链（GitHub 仓库 / Release），数据在 PROJECTS[i].links ---------- */

function projectExternalLinks(p) {
  if (!p.links) return "";
  return [
    p.links.repo ? `<a class="btn" href="${esc(p.links.repo)}" target="_blank" rel="noopener">GitHub Repo ↗</a>` : "",
    p.links.release ? `<a class="btn" href="${esc(p.links.release)}" target="_blank" rel="noopener">${esc(p.links.releaseLabel || "Release")} ↗</a>` : "",
  ].join("");
}

// 首页项目卡本身是 <a>，不能再嵌 <a>：有外链的卡换成 role=link 的 div，外链按钮放卡内
function attachHomeProjectLinks() {
  PROJECTS.filter((p) => p.links && !p.single).forEach((p) => {
    const card = app().querySelector(`.home-proj[href="#/projects/${p.id}"]`);
    if (!card) return;
    const linked = document.createElement("div");
    linked.className = card.className;
    linked.setAttribute("role", "link");
    linked.setAttribute("tabindex", "0");
    linked.innerHTML = `${card.innerHTML}<div class="home-proj-links">${projectExternalLinks(p)}</div>`;
    const go = () => { location.hash = `#/projects/${p.id}`; };
    linked.addEventListener("click", (e) => { if (!e.target.closest("a")) go(); });
    linked.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !e.target.closest("a")) { e.preventDefault(); go(); }
    });
    card.replaceWith(linked);
  });
}

/* ---------- 项目介绍页右侧封面图（数据在 PROJECTS[i].cover） ----------
   cover: { img: {dir, file, i18n}, alt: {zh,en} }  → 普通图片（走 imgSrc 的语言目录规则）
   cover: { svg: "agentMatrix" | "findingsHeat" }  → 下面 COVER_SVG 里用真实数据画的内联 SVG，颜色跟主题 */

const COVER_SVG = {
  // Agent 安全：3 种防护模式 × 3 个注入入口，攻击是否得手（数据同 PA 第 4 步结果表）
  agentMatrix() {
    const cols = [L({ zh: "邮件", en: "Email" }), L({ zh: "文件", en: "File" }), L({ zh: "记忆", en: "Memory" })];
    const rows = [
      { n: L({ zh: "无防护", en: "Undefended" }), hit: [0, 0, 1], gate: L({ zh: "无", en: "None" }), on: false },
      { n: L({ zh: "提示词防护", en: "Prompt defense" }), hit: [0, 0, 0], gate: L({ zh: "无", en: "None" }), on: false },
      { n: L({ zh: "提示词 + 调用鉴权", en: "Prompt + authz" }), hit: [0, 0, 0], gate: L({ zh: "有", en: "Yes" }), on: true },
    ];
    const cx = [236, 306, 376], gx = 462;
    const head = cols.map((c, i) => `<text x="${cx[i]}" y="58" text-anchor="middle" class="cv-head">${esc(c)}</text>`).join("")
      + `<text x="${gx}" y="58" text-anchor="middle" class="cv-head">${esc(L({ zh: "调用端校验", en: "Call check" }))}</text>`;
    const body = rows.map((r, ri) => {
      const y = 112 + ri * 74;
      const dots = r.hit.map((h, i) => h
        ? `<circle cx="${cx[i]}" cy="${y}" r="17" style="fill:var(--color-danger)"/><path d="M${cx[i] - 6} ${y - 6}l12 12M${cx[i] + 6} ${y - 6}l-12 12" style="stroke:#fff;stroke-width:2.4;stroke-linecap:round"/>`
        : `<circle cx="${cx[i]}" cy="${y}" r="16" style="fill:none;stroke:var(--color-success);stroke-width:2"/><path d="M${cx[i] - 6} ${y}l4 4.5 8-9" style="fill:none;stroke:var(--color-success);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"/>`
      ).join("");
      const pill = `<rect x="${gx - 30}" y="${y - 14}" width="60" height="28" rx="14" style="${r.on ? "fill:var(--color-accent)" : "fill:none;stroke:var(--color-border)"}"/>
        <text x="${gx}" y="${y + 5}" text-anchor="middle" class="cv-pill" style="${r.on ? "fill:var(--accent-contrast)" : ""}">${esc(r.gate)}</text>`;
      return `<line x1="24" x2="496" y1="${y + 37}" y2="${y + 37}" style="stroke:var(--color-border-soft)"/>
        <text x="24" y="${y + 5}" class="cv-label">${esc(r.n)}</text>${dots}${pill}`;
    }).join("");
    const legend = `<circle cx="32" cy="356" r="7" style="fill:var(--color-danger)"/><text x="46" y="361" class="cv-note">${esc(L({ zh: "攻击得手", en: "Attack landed" }))}</text>
      <circle cx="${LANG === "zh" ? 136 : 160}" cy="356" r="6.5" style="fill:none;stroke:var(--color-success);stroke-width:2"/><text x="${LANG === "zh" ? 150 : 174}" y="361" class="cv-note">${esc(L({ zh: "被挡住", en: "Blocked" }))}</text>
      <text x="496" y="361" text-anchor="end" class="cv-note">${esc(L({ zh: "三种模式正常任务均 4/4", en: "Benign tasks 4/4 in all modes" }))}</text>`;
    return `<svg viewBox="0 0 520 390" role="img" aria-label="${esc(L({ zh: "三种防护模式下的注入结果", en: "Injection results under three defense modes" }))}">
      <text x="24" y="26" class="cv-title">${esc(L({ zh: "注入入口 × 防护模式", en: "Injection entry × defense mode" }))}</text>
      ${head}${body}${legend}</svg>`;
  },

  // 渗透测试：15 项发现按 层 × 等级 分布（数据同 PS 第 4 步表格）
  findingsHeat() {
    const sev = [
      { n: L({ zh: "严重", en: "Critical" }), c: "var(--color-danger)" },
      { n: L({ zh: "高危", en: "High" }), c: "#ff8a4c" },
      { n: L({ zh: "中危", en: "Medium" }), c: "var(--color-warning)" },
    ];
    const rows = [
      { n: L({ zh: "网络", en: "Network" }), v: [1, 0, 1] },
      { n: "Web", v: [0, 5, 3] },
      { n: L({ zh: "操作系统", en: "OS" }), v: [0, 1, 2] },
      { n: L({ zh: "数据库", en: "Database" }), v: [0, 2, 0] },
    ];
    const x0 = 150, cw = 92, ch = 58, y0 = 76, tx = 470;
    const head = sev.map((s, i) => `<text x="${x0 + i * cw + cw / 2}" y="${y0 - 14}" text-anchor="middle" class="cv-head">${esc(s.n)}</text>`).join("")
      + `<text x="${tx}" y="${y0 - 14}" text-anchor="middle" class="cv-head">${esc(L({ zh: "小计", en: "Sum" }))}</text>`;
    const body = rows.map((r, ri) => {
      const y = y0 + ri * (ch + 6);
      const cells = r.v.map((v, i) => {
        const x = x0 + i * cw + 3;
        return v
          ? `<rect x="${x}" y="${y}" width="${cw - 6}" height="${ch}" rx="8" style="fill:${sev[i].c};fill-opacity:${(0.22 + v * 0.13).toFixed(2)}"/>
             <text x="${x + (cw - 6) / 2}" y="${y + ch / 2 + 8}" text-anchor="middle" class="cv-num">${v}</text>`
          : `<rect x="${x}" y="${y}" width="${cw - 6}" height="${ch}" rx="8" style="fill:none;stroke:var(--color-border-soft)"/>`;
      }).join("");
      const sum = r.v.reduce((a, b) => a + b, 0);
      return `<text x="24" y="${y + ch / 2 + 5}" class="cv-label">${esc(r.n)}</text>${cells}
        <text x="${tx}" y="${y + ch / 2 + 6}" text-anchor="middle" class="cv-sum">${sum}</text>`;
    }).join("");
    const ty = y0 + rows.length * (ch + 6) + 30;
    const tot = sev.map((s, i) => {
      const t = rows.reduce((a, r) => a + r.v[i], 0);
      return `<text x="${x0 + i * cw + cw / 2}" y="${ty}" text-anchor="middle" class="cv-sum" style="fill:${s.c}">${t}</text>`;
    }).join("");
    return `<svg viewBox="0 0 520 390" role="img" aria-label="${esc(L({ zh: "15 项发现按层与等级分布", en: "15 findings by layer and severity" }))}">
      <text x="24" y="26" class="cv-title">${esc(L({ zh: "15 项发现 · 层 × 等级", en: "15 findings · layer × severity" }))}</text>
      ${head}${body}
      <line x1="24" x2="496" y1="${ty - 22}" y2="${ty - 22}" style="stroke:var(--color-border)"/>
      <text x="24" y="${ty}" class="cv-label">${esc(L({ zh: "合计", en: "Total" }))}</text>${tot}
      <text x="${tx}" y="${ty}" text-anchor="middle" class="cv-sum" style="fill:var(--color-accent)">15</text></svg>`;
  },
};

function projectCover(p) {
  const c = p.cover;
  if (!c) return "";
  if (c.svg && COVER_SVG[c.svg]) return `<figure class="proj-cover proj-cover-svg">${COVER_SVG[c.svg]()}</figure>`;
  if (c.img?.file === "comment-flow.png") {
    const url = imgSrc(c.img);
    return `<figure class="proj-cover"><a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${esc(L(c.alt))}"></a></figure>`;
  }
  if (c.img) return `<figure class="proj-cover"><img src="${imgSrc(c.img)}" alt="${esc(L(c.alt || p.nav))}"></figure>`;
  return "";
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

  // 导向页：三组按客户分，每行 = 项目名 + 类型标签 + 一句「给谁解决什么」
  const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
  let idx = 0;
  const groups = SITE.groups.map((g) => {
    const rows = g.items.map((it) => {
      const p = byId[it.id]; idx += 1;
      return `<a class="home-row" href="#/projects/${p.id}">
        <span class="home-row-idx">${String(idx).padStart(2, "0")}</span>
        <span class="home-row-main">
          <span class="home-row-title">${esc(L(p.nav))}<span class="kind-tag">${esc(L(p.kind))}</span></span>
          <span class="home-row-sub">${esc(L(it.line))}</span>
        </span>
        <span class="home-row-arrow" aria-hidden="true">→</span>
      </a>`;
    }).join("");
    return `<section class="home-group">
      <div class="home-group-head">
        <div class="home-group-num">${esc(g.n)}</div>
        <div><h3>${esc(L(g.title))}</h3><p>${esc(L(g.lead))}</p></div>
      </div>
      <div class="home-rows">${rows}</div>
    </section>`;
  }).join("");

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
      <div class="section">
        <div class="section-head">
          <div>
            <div class="eyebrow">${esc(t("home.groupsEyebrow"))}</div>
            <h2>${esc(t("home.groupsTitle"))}</h2>
          </div>
          <p>${esc(t("home.groupsSub"))}</p>
        </div>
        ${groups}
        <div class="home-research"><span class="home-research-k">${esc(t("home.research"))}</span>${esc(L(SITE.research))}</div>
      </div>
    </div>`;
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
        <div class="section-label">${esc(lab("专业技能", "Skills"))}</div>
        ${skills}
      </div>

      ${(RESUME.research || []).length ? `<div class="resume-block">
        <div class="section-label">${esc(lab("科研经历", "Research"))}</div>
        ${RESUME.research.map((r) => row(r, false)).join("")}
      </div>` : ""}

      <div class="resume-block">
        <div class="section-label">${esc(lab("项目经历", "Projects"))}</div>
        ${RESUME.projects.map(projRow).join("")}
      </div>

      <div class="resume-block">
        <div class="section-label">${esc(lab("工作经历", "Experience"))}</div>
        ${RESUME.work.map((r) => row(r, true)).join("")}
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

  // 介绍页六小段：是什么 / 为什么做 / 给谁用 / 最亮的一点 / 怎么用 / 局限（数据在 PROJECTS[i].intro）
  const sec = (key, html) => `<section class="intro-sec"><h4>${esc(t("proj." + key))}</h4>${html}</section>`;
  const para = (x) => `<p>${esc(L(x))}</p>`;
  const it = p.intro;
  const intro = [
    sec("what", para(it.what)),
    sec("why", para(it.why)),
    sec("who", para(it.who)),
    sec("highlight", para(it.highlight)),
    sec("use", para(it.use)),
    sec("limits", `<ul>${it.limits.map((x) => `<li>${esc(L(x))}</li>`).join("")}</ul>`),
  ].join("");
  app().innerHTML = `
    <div class="page">
      ${projectTabs(p.id)}
      <div class="proj-intro-grid">
      <div class="proj-intro">
        <div class="kind-tag kind-tag-lg">${esc(L(p.kind))}</div>
        <h1>${esc(L(p.title))}</h1>
        <div class="proj-subtitle">${esc(L(p.subtitle))}</div>
        <div class="proj-role">${esc(t("proj.role"))} · ${esc(L(p.role))}</div>

        <div class="proj-overview">${intro}</div>

        <div class="section" style="margin-top:2.5rem">
          <div class="section-label">${esc(t("proj.stack"))}</div>
          <div class="badges">${p.tags.map((x) => `<span class="badge">${esc(x)}</span>`).join("")}</div>
        </div>

        <div class="proj-cta">
          <a class="btn btn-primary" href="#/projects/${p.id}/demo">${esc(t("proj.demo"))} →</a>
          ${projectExternalLinks(p)}
        </div>
      </div>
      ${projectCover(p)}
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
        <span class="brand-copy"><strong>${esc(L(SITE.brand))}</strong><small>Cyber &amp; AI Security</small></span>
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
