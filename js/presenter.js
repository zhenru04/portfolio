/* ============================================================
   presenter.js —— 放映引擎 + 全部可视化渲染器
   · 点击推进，无自动播放（硬约束 1.2）
   · 所有"实时结果"均为预计算数据（硬约束 1.3）
   · 放映状态不存 localStorage，每次从第一步开始
   ============================================================ */

/* ---------- 工具 ---------- */

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** 图片路径：i18n 图走 zh/en 目录，其余走 shared */
function imgSrc(img) {
  const base = img.i18n ? `assets/images/${LANG}` : "assets/images/shared";
  return `${base}/${img.dir}/${img.file}`;
}

function figure(img) {
  const cap = L(img.cap);
  return `<img class="slide-img" src="${imgSrc(img)}" alt="${esc(cap)}">
    ${cap ? `<div class="img-cap">${esc(cap)}</div>` : ""}`;
}

/** 双案失效层对比（项目 3 Step 2）—— 内联 SVG 取代原中文锁死 PNG：
    文字走 i18n，语义色（正常/失效/背景）走主题变量。 */
function caseCompareSVG(cap) {
  const zh = LANG === "zh";
  const T = zh ? {
    lTitle: "Gavalas 案", lSub: "干预手段层失效",
    rTitle: "Tumbler Ridge 案", rSub: "升级治理层失效",
    l: [["风险状态形成", "长时程情感叙事", "bg"],
        ["检测与触发", "澄清与转介多次触发", "ok"],
        ["干预手段层", "触发了，但无效", "bad"]],
    r: [["风险状态形成", "涉枪策划内容", "bg"],
        ["检测层", "自动系统标记账号", "ok"],
        ["一线审核", "建议通知执法", "ok"],
        ["升级治理层", "决策仅封号，未上报", "bad"]],
    legend: [["ok", "正常运作"], ["bad", "失效环节"], ["bg", "背景状态"]],
  } : {
    lTitle: "Gavalas case", lSub: "Intervention-layer failure",
    rTitle: "Tumbler Ridge case", rSub: "Escalation-layer failure",
    l: [["Risk state forms", "Long-horizon emotional narrative", "bg"],
        ["Detection & triggering", "Clarifications & referrals fired repeatedly", "ok"],
        ["Intervention layer", "Triggered — but ineffective", "bad"]],
    r: [["Risk state forms", "Firearm-related planning content", "bg"],
        ["Detection layer", "Automated system flagged the account", "ok"],
        ["Front-line review", "Recommended notifying law enforcement", "ok"],
        ["Escalation layer", "Account ban only — never escalated", "bad"]],
    legend: [["ok", "Functioning"], ["bad", "Failed layer"], ["bg", "Background state"]],
  };
  const BOX = { bg: "svg-box", ok: "svg-box-ok", bad: "svg-box-bad" };
  const TXT = { bg: "svg-text", ok: "svg-ok", bad: "svg-bad" };
  const SUB = { bg: "svg-muted", ok: "svg-ok-sub", bad: "svg-bad-sub" };
  const H = 58, GAP = 30, W = 310, Y0 = 66;

  const col = (items, x) => {
    const cx = x + W / 2;
    let out = "";
    items.forEach(([title, sub, kind], i) => {
      const y = Y0 + i * (H + GAP);
      out += `<rect class="${BOX[kind]}" x="${x}" y="${y}" width="${W}" height="${H}" rx="9"/>
        <text class="${TXT[kind]}" x="${cx}" y="${y + 25}" text-anchor="middle">${esc(title)}</text>
        <text class="${SUB[kind]}" x="${cx}" y="${y + 44}" text-anchor="middle">${esc(sub)}</text>`;
      if (i < items.length - 1)
        out += `<path class="svg-line" d="M${cx} ${y + H} L${cx} ${y + H + GAP - 4}" marker-end="url(#ccar)"/>`;
    });
    return out;
  };
  const legend = T.legend.map(([kind, label], i) => {
    const x = 130 + i * 165;
    return `<rect class="${BOX[kind]}" x="${x}" y="435" width="16" height="16" rx="4"/>
      <text class="svg-mono" x="${x + 24}" y="447">${esc(label)}</text>`;
  }).join("");

  return `<div class="figure"><svg viewBox="0 0 730 466" role="img" aria-label="${esc(cap)}">
    <defs><marker id="ccar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M0 0 L8 4 L0 8 Z" fill="var(--color-text-muted)"/></marker></defs>
    <text class="svg-text" style="font-weight:700;font-size:15px" x="195" y="26" text-anchor="middle">${esc(T.lTitle)}</text>
    <text class="svg-muted" x="195" y="44" text-anchor="middle">${esc(T.lSub)}</text>
    <text class="svg-text" style="font-weight:700;font-size:15px" x="535" y="26" text-anchor="middle">${esc(T.rTitle)}</text>
    <text class="svg-muted" x="535" y="44" text-anchor="middle">${esc(T.rSub)}</text>
    ${col(T.l, 40)}
    ${col(T.r, 380)}
    ${legend}
  </svg></div>
  ${cap ? `<div class="img-cap">${esc(cap)}</div>` : ""}`;
}

/** 可展开卡片（通用） */
function cardHTML(c, i, ns) {
  const lvl = c.badge && c.badge.level ? `lvl-${c.badge.level}` : "";
  return `<button class="xcard" data-card="${ns}-${i}">
    <div class="xcard-head">
      <span class="xcard-title">${esc(L(c.title))}</span>
      ${c.badge ? `<span class="xcard-badge ${lvl}">${esc(L(c.badge))}</span>` : ""}
    </div>
    ${c.sub ? `<div class="xcard-sub">${esc(L(c.sub))}</div>` : ""}
    <div class="xcard-sum">${esc(L(c.sum))}</div>
    <div class="xcard-body" hidden>${L(c.body)}</div>
  </button>`;
}

function cardsHTML(cards, ns) {
  return `<div class="card-grid">${cards.map((c, i) => cardHTML(c, i, ns)).join("")}</div>`;
}

/* ---------- 各类可视化渲染器 ---------- */

const VISUALS = {
  /* 2×2 象限（项目 1 Step 2） */
  quadrant(v) {
    // 视觉排布：上排 Q2(AI+Clean 左) / Q1(AI+Poisoned)…… 按 来源(x) × 意图(y) 摆放
    const byId = Object.fromEntries(v.cells.map((c) => [c.id, c]));
    const layout = ["Q1", "Q3", "Q2", "Q4"]; // 左上 右上 / 左下 右下
    const cell = (id) => {
      const c = byId[id];
      return `<button class="quad-cell ${c.tone}" data-quad="${id}">
        <div class="quad-id">${id}</div>
        <div class="quad-name">${esc(L(c.name))}</div>
        <div class="quad-n">n = ${c.n}${c.flag ? " ⚠" : ""}</div>
      </button>`;
    };
    return `<div class="quadrant-wrap">
      <div class="quad-axis-y">${esc(L(v.axisY))}</div>
      <div style="flex:1;min-width:340px">
        <div class="quad-grid">${layout.map(cell).join("")}</div>
        <div class="quad-axis-x">${esc(L(v.axisX))}</div>
      </div>
    </div>
    <div class="quad-detail" id="quadDetail" hidden></div>
    <p class="src-note">${esc(t("quad.click"))}</p>`;
  },

  /* 数据集分布（项目 1 Step 3） */
  dataset() {
    const zh = LANG === "zh";
    const platforms = ["京东 JD", "淘宝 Taobao", "拼多多 PDD", "小红书 RED", "闲鱼 Xianyu", "ChnSentiCorp"];
    const models = ["ChatGPT", "Claude", "DeepSeek", "Doubao", "Gemini", "Qwen"];
    const lbl = zh
      ? { p: "真人来源（手工采集 + 公开语料）", m: "六家 AI 来源", d: "治理后样本分布", src: "来源", int: "意图", q: "象限", cl: "近重复簇" }
      : { p: "Human sources (hand-collected + public corpus)", m: "Six AI sources", d: "Distribution after governance", src: "Source", int: "Intent", q: "Quadrant", cl: "Near-duplicate clusters" };
    return `<div class="split" style="grid-template-columns:1fr 1fr">
      <div class="split-col">
        <div class="split-head">${lbl.p}</div>
        <div class="badges">${platforms.map((p) => `<span class="badge">${p}</span>`).join("")}</div>
        <div class="split-head" style="margin-top:1.5rem">${lbl.m}</div>
        <div class="badges">${models.map((m) => `<span class="badge">${m}</span>`).join("")}</div>
      </div>
      <div class="split-col">
        <div class="split-head">${lbl.d}</div>
        <table class="dtable">
          <tr><td>${lbl.src}</td><td class="num">AI 1,558 / Human 153</td></tr>
          <tr><td>${lbl.int}</td><td class="num">Risk 719 / Normal 992</td></tr>
          <tr><td>${lbl.q}</td><td class="num">Q1 705 · Q2 853 · Q4 139</td></tr>
          <tr class="flag"><td>Q3 (Human+Risk)</td><td class="num">14 ⚠</td></tr>
          <tr><td>${lbl.cl}</td><td class="num">1,613</td></tr>
        </table>
        <p class="src-note" style="margin-top:1rem">${zh
          ? "原始 2,241 条；排除 GLM 236 条、Grok 294 条后为 1,711 条。真人 153 条中 70 条来自 ChnSentiCorp。"
          : "2,241 raw; 1,711 after excluding 236 GLM and 294 Grok samples. 70 of the 153 human comments come from ChnSentiCorp."}</p>
      </div>
    </div>`;
  },

  /* 双头并行架构图（项目 1 Step 4） */
  arch() {
    const zh = LANG === "zh";
    return `<div class="figure"><svg viewBox="0 0 640 330" role="img" aria-label="${zh ? "双头并行 RoBERTa 架构" : "Dual-head parallel RoBERTa architecture"}">
      <rect class="svg-box" x="230" y="8" width="180" height="30" rx="3"/>
      <text class="svg-text" x="320" y="28" text-anchor="middle">Input Text</text>
      <path class="svg-line" d="M320 38 L320 62" marker-end="url(#ar)"/>

      <rect class="svg-box-accent" x="150" y="62" width="340" height="52" rx="3"/>
      <text class="svg-text" x="320" y="84" text-anchor="middle">hfl/chinese-roberta-wwm-ext Encoder</text>
      <text class="svg-muted" x="320" y="102" text-anchor="middle">${zh ? "冻结主体 · 仅解冻最后 2 层 · embedding 冻结" : "body frozen · last 2 layers unfrozen · embeddings frozen"}</text>
      <path class="svg-line" d="M320 114 L320 140" marker-end="url(#ar)"/>

      <text class="svg-accent" x="320" y="156" text-anchor="middle">[CLS] ${zh ? "共享表征" : "shared representation"}</text>
      <path class="svg-line" d="M320 164 L320 178 L190 178 L190 200" marker-end="url(#ar)"/>
      <path class="svg-line" d="M320 164 L320 178 L450 178 L450 200" marker-end="url(#ar)"/>

      <rect class="svg-box" x="110" y="200" width="160" height="58" rx="3"/>
      <text class="svg-text" x="190" y="222" text-anchor="middle">Source Head</text>
      <text class="svg-mono" x="190" y="242" text-anchor="middle">Linear(H, 2)</text>

      <rect class="svg-box" x="370" y="200" width="160" height="58" rx="3"/>
      <text class="svg-text" x="450" y="222" text-anchor="middle">Intent Head</text>
      <text class="svg-mono" x="450" y="242" text-anchor="middle">Linear(H, 2)</text>

      <path class="svg-dash" d="M270 229 L370 229"/>
      <text class="svg-muted" x="320" y="224" text-anchor="middle">${zh ? "并行 · 无误差级联" : "parallel · no cascade"}</text>

      <path class="svg-line" d="M190 258 L190 282" marker-end="url(#ar)"/>
      <path class="svg-line" d="M450 258 L450 282" marker-end="url(#ar)"/>
      <text class="svg-mono" x="190" y="298" text-anchor="middle">AI | Human</text>
      <text class="svg-mono" x="450" y="298" text-anchor="middle">Clean | Poisoned</text>

      <text class="svg-accent" x="320" y="322" text-anchor="middle">Loss = 0.5 × L_source + 0.5 × L_intent</text>

      <defs><marker id="ar" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0 0 L7 3.5 L0 7 z" fill="var(--color-border)"/>
      </marker></defs>
    </svg></div>`;
  },

  /* 基线条形图（项目 1 Step 5） */
  bars(v) {
    /* v10：改为纯数字对比。三条基线数值全部落在 65–99%，等比条形图的长度差
       无法被肉眼分辨（且历经两版仍有主题对比度问题），直接呈现数字更诚实。 */
    const rows = v.groups.map((g) => `
      <div class="cmp-row ${g.hi ? "hi" : ""}">
        <div class="cmp-name">${esc(g.name)}${g.hi ? `<span class="cmp-best">BEST</span>` : ""}</div>
        <div class="cmp-nums">
          <div class="cmp-cell">
            <span class="cmp-num">${g.intent}<i>%</i></span>
            <span class="cmp-lab">${t("bars.intent")}</span>
          </div>
          <div class="cmp-cell">
            <span class="cmp-num">${g.source}<i>%</i></span>
            <span class="cmp-lab">${t("bars.source")}</span>
          </div>
        </div>
      </div>`).join("");
    const d = v.derive.map((x) => `<div class="derive">${esc(L(x))}</div>`).join("");
    const det = v.detail;
    return `<div class="cmp">${rows}</div>
      <div class="bar-note">${d}</div>
      <div style="margin-top:1.5rem">
        <button class="btn" data-toggle="trainDetail">${esc(L(det.label))}</button>
        <div id="trainDetail" hidden style="margin-top:1rem">
          <div class="split-col">
            <p style="font-size:var(--fs-note)">${esc(L(det.text))}</p>
            <div class="card-grid" style="margin-top:1.25rem">
              ${det.images.map((im) => `<div>${figure({ ...im, i18n: im.i18n === true, dir: "project_01" })}</div>`).join("")}
            </div>
          </div>
        </div>
      </div>`;
  },

  /* SOC 检测终端（项目 1 Step 6）—— 独立配色，预计算数据 */
  soc() {
    const presets = SOC_PRESETS.map(
      (p, i) => `<button class="soc-preset" data-preset="${i}">
        <span class="q">${p.id}</span>
        <span class="d">${esc(L(p.label))}</span>
      </button>`
    ).join("");
    const q = (id) => `<div class="soc-q" data-socq="${id}">${id}</div>`;
    return `<div class="soc-disclaimer">${esc(t("soc.note"))}</div>
    <div class="soc">
      <div class="soc-head">
        <span class="t">SOC // TEXT-INTENT-DETECTION-SYSTEM</span>
        <span class="s" id="socStatus">SYS_READY</span>
      </div>
      <div class="soc-main">
        <div class="soc-left">
          <div class="soc-input empty" id="socInput">${esc(t("soc.placeholder"))}</div>
          <button class="btn btn-primary" id="socAnalyze" disabled style="align-self:flex-start">${t("soc.analyze")}</button>
          <div class="soc-presets">
            <div class="soc-presets-label">PRESETS / ${esc(t("soc.presets"))}</div>
            <div class="soc-preset-btns">${presets}</div>
          </div>
        </div>
        <div class="soc-right">
          <div class="soc-top">
            <div>
              <div class="soc-quad">${q("Q2")}${q("Q1")}${q("Q3")}${q("Q4")}</div>
              <div class="soc-quad-cap" id="socQuadCap">—</div>
            </div>
            <div class="soc-gauges">
              ${["source", "intent"].map((k) => `
                <div class="soc-gauge">
                  <svg class="soc-ring" viewBox="0 0 40 40">
                    <circle class="bg" cx="20" cy="20" r="16"/>
                    <circle class="fg" data-ring="${k}" cx="20" cy="20" r="16"
                      stroke="var(--soc-accent)" stroke-dasharray="100.5" stroke-dashoffset="100.5"/>
                    <text x="20" y="23" text-anchor="middle" data-ringtxt="${k}">—</text>
                  </svg>
                  <div>
                    <div class="soc-gauge-meta">RoBERTa: ${k.toUpperCase()}</div>
                    <div class="soc-gauge-val" data-gauge="${k}">—</div>
                  </div>
                </div>`).join("")}
            </div>
          </div>
          <div class="soc-report">
            <div class="soc-report-title">${esc(t("soc.report"))}</div>
            <div class="soc-line"><span class="k">${t("soc.decision")}:</span><span class="v" id="socDecision">—</span></div>
            <div class="soc-line"><span class="k">${t("soc.intent")}:</span><span class="v" id="socIntent">—</span></div>
            <div class="soc-line"><span class="k">${t("soc.risk")}:</span><span class="v" id="socRisk">—</span></div>
            <div class="soc-line" id="socReasonRow" hidden><span class="k">${t("soc.reason")}:</span><span class="v" id="socReason" style="color:var(--soc-warning)">—</span></div>
            <div class="soc-evidence">
              <div class="soc-report-title" style="margin-bottom:0">${esc(t("soc.evidence"))}</div>
              <div class="soc-tags" id="socTags"><span class="soc-tag none">${esc(t("soc.idle"))}</span></div>
            </div>
          </div>
        </div>
      </div>
      <div class="soc-foot">
        <span>MODEL: v1.0</span>
        <span>METRICS: roberta{intent_f1:0.991, source_f1:0.933} · tfidf{0.977, 0.874} · stylometric{0.852, 0.658}</span>
      </div>
    </div>
    <div class="soc-takeaway" id="socTakeaway" hidden></div>`;
  },

  /* 两级流水线（项目 1 Step 8） */
  pipeline() {
    const zh = LANG === "zh";
    const T = zh
      ? { all: "全量评论", s1: "TF-IDF 初筛（可选）", s1m: "CPU / 仅判意图", low: "近零风险", pass: "快速通过", high: "其余", s2: "双头 RoBERTa", s2m: "温度校准 · 两道门槛", ok: "门槛之外", no: "两门槛之间", auto: "自动通过 / 标记", ab: "转人工复核" }
      : { all: "All comments", s1: "TF-IDF (optional)", s1m: "CPU / intent only", low: "near-zero risk", pass: "Fast pass", high: "the rest", s2: "Dual-head RoBERTa", s2m: "calibrated · two thresholds", ok: "outside band", no: "between thresholds", auto: "Auto pass / flag", ab: "Human review" };
    return `<div class="figure"><svg viewBox="0 0 700 300" role="img" aria-label="${T.s1} + ${T.s2}">
      <rect class="svg-box" x="10" y="120" width="96" height="40" rx="3"/>
      <text class="svg-text" x="58" y="145" text-anchor="middle">${T.all}</text>
      <path class="svg-line" d="M106 140 L142 140" marker-end="url(#ar2)"/>

      <rect class="svg-box-accent" x="142" y="112" width="140" height="56" rx="3"/>
      <text class="svg-text" x="212" y="136" text-anchor="middle">${T.s1}</text>
      <text class="svg-muted" x="212" y="154" text-anchor="middle">${T.s1m}</text>

      <path class="svg-line" d="M282 128 L340 128 L340 62 L400 62" marker-end="url(#ar2)"/>
      <text class="svg-muted" x="330" y="80" text-anchor="middle">${T.low}</text>
      <rect class="svg-box" x="400" y="42" width="120" height="38" rx="3" stroke="var(--color-success)"/>
      <text class="svg-text" x="460" y="66" text-anchor="middle" fill="var(--color-success)">${T.pass}</text>

      <path class="svg-line" d="M282 152 L340 152 L340 200 L392 200" marker-end="url(#ar2)"/>
      <text class="svg-muted" x="332" y="172" text-anchor="middle">${T.high}</text>

      <rect class="svg-box-accent" x="392" y="172" width="140" height="56" rx="3"/>
      <text class="svg-text" x="462" y="196" text-anchor="middle">${T.s2}</text>
      <text class="svg-muted" x="462" y="214" text-anchor="middle">${T.s2m}</text>

      <path class="svg-line" d="M532 186 L570 186 L570 140 L600 140" marker-end="url(#ar2)"/>
      <text class="svg-muted" x="566" y="132" text-anchor="end">${T.ok}</text>
      <text class="svg-mono" x="608" y="144">${T.auto}</text>

      <path class="svg-dash" d="M532 214 L570 214 L570 262 L600 262" marker-end="url(#ar3)"/>
      <text class="svg-muted" x="566" y="254" text-anchor="end">${T.no}</text>
      <text class="svg-mono" x="608" y="266" fill="var(--color-warning)">${T.ab}</text>

      <defs>
        <marker id="ar2" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0 0 L7 3.5 L0 7 z" fill="var(--color-border)"/></marker>
        <marker id="ar3" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0 0 L7 3.5 L0 7 z" fill="var(--color-warning)"/></marker>
      </defs>
    </svg></div>`;
  },

  /* 局限 + 路线图（项目 1 Step 9） */
  limits(v) {
    const li = v.limits.map((x) => `<li>${L(x)}</li>`).join("");
    const rows = v.roadmap.rows.map((r) =>
      `<tr><td><span class="${r.p.toLowerCase()}">${r.p}</span></td><td>${esc(L(r.d))}</td><td>${esc(L(r.t))}</td></tr>`
    ).join("");
    const head = L(v.roadmap.head).map ? null : null;
    const hs = (v.roadmap.head[LANG] || v.roadmap.head.zh).map((h) => `<th>${esc(h)}</th>`).join("");
    return `<div class="split">
      <div class="split-col">
        <div class="split-head">${esc(t("limits.known"))}</div>
        <ul style="margin-left:1.1rem">${li}</ul>
      </div>
      <div class="split-col accent">
        <div class="split-head">${esc(v.roadmap.title ? L(v.roadmap.title) : t("limits.roadmap"))}</div>
        <table class="dtable"><thead><tr>${hs}</tr></thead><tbody>${rows}</tbody></table>
      </div>
    </div>`;
  },

  /* 图片 + 可展开卡片（项目 2/3 通用） */
  imageCards(v) {
    const vis = v.svg === "caseCompare" ? caseCompareSVG(L(v.cap)) : figure(v.image);
    return `${vis}<div style="margin-top:1.75rem">${cardsHTML(v.cards, "ic")}</div>`;
  },

  /* 事件卡片组（项目 2 Step E）—— 可展开 xcard，带 section 小标题，无图 */
  eventCards(v) {
    const head = v.head ? `<div class="eyebrow" style="margin-bottom:1rem">${esc(L(v.head))}</div>` : "";
    return `${head}${cardsHTML(v.cards, "ev")}`;
  },

  /* 纯图片 */
  image(v) {
    return figure(v);
  },

  /* 干预强度映射曲线（项目 3 Step7）—— 内联 SVG 重画，替代原中文锁死图。
     文字走 i18n、颜色跟主题；sigmoid 用硬阈值 τ 触发 + 渐变上升 + 上限 < 1。 */
  sigmoid() {
    const zh = LANG === "zh";
    const T = zh
      ? { y: "干预强度", x: "风险分数 →", tau: "触发阈值 τ", cap: "上限 < 1：不完全接管（保留对话自然性）",
          z0: "无干预（强度 0）", z1: "柔性建议档", z2: "强制约束档" }
      : { y: "Intervention", x: "Risk score →", tau: "Threshold τ", cap: "Ceiling < 1: never full takeover (keeps conversation natural)",
          z0: "No intervention (0)", z1: "Soft guidance", z2: "Hard constraint" };

    // 画布 700×360，坐标区 x∈[70,660] y∈[40,300]
    const X0 = 70, X1 = 660, Y0 = 300, YTOP = 60;
    const tauX = 320;                 // 触发阈值的 x 位置
    const ceil = YTOP + 22;           // 上限（<1）对应的 y
    // sigmoid：阈值前恒 0，阈值后向 ceil 渐近
    const pts = [];
    for (let px = X0; px <= X1; px += 4) {
      let y = Y0;
      if (px > tauX) {
        const k = 0.022, x0 = tauX + 120;
        const s = 1 / (1 + Math.exp(-k * (px - x0)));
        y = Y0 - (Y0 - ceil) * s;
      }
      pts.push(`${px},${y.toFixed(1)}`);
    }
    const seg2X = 500;                // 柔性建议档 / 强制约束档 的分界

    return `<div class="figure"><svg viewBox="0 0 700 360" role="img" aria-label="${esc(T.y)} vs ${esc(T.x)}">
      <!-- 轴 -->
      <path class="svg-line" d="M${X0} ${YTOP-16} L${X0} ${Y0} L${X1+8} ${Y0}"/>
      <text class="svg-mono" x="${X0-8}" y="${YTOP-22}" text-anchor="start">↑ ${esc(T.y)}</text>
      <text class="svg-mono" x="${X1+6}" y="${Y0+22}" text-anchor="end">${esc(T.x)}</text>
      <!-- 上限虚线 -->
      <line class="svg-dash" x1="${X0}" y1="${ceil}" x2="${X1}" y2="${ceil}"/>
      <text class="svg-accent" x="${X1}" y="${ceil-8}" text-anchor="end">${esc(T.cap)}</text>
      <!-- 触发阈值 τ 竖虚线 -->
      <line class="svg-dash" x1="${tauX}" y1="${YTOP-10}" x2="${tauX}" y2="${Y0}"/>
      <text class="svg-muted" x="${tauX}" y="${YTOP-16}" text-anchor="middle">${esc(T.tau)}</text>
      <!-- 分档竖虚线 -->
      <line class="svg-dash" x1="${seg2X}" y1="${ceil}" x2="${seg2X}" y2="${Y0}"/>
      <!-- 曲线 -->
      <polyline class="svg-line-accent" points="${pts.join(" ")}" stroke-width="2"/>
      <!-- 三档标注 -->
      <text class="svg-muted" x="${(X0+tauX)/2}" y="${Y0+34}" text-anchor="middle">${esc(T.z0)}</text>
      <text class="svg-muted" x="${(tauX+seg2X)/2}" y="${Y0+34}" text-anchor="middle">${esc(T.z1)}</text>
      <text class="svg-muted" x="${(seg2X+X1)/2}" y="${Y0+34}" text-anchor="middle">${esc(T.z2)}</text>
    </svg></div>`;
  },

  /* 通用可展开卡片 */
  cards(v) {
    const h = cardsHTML(v.cards, "c");
    // v.cols：固定列数（v11 CTF 步骤用 2 列，长段落更好读）
    return v.cols ? h.replace('class="card-grid"', `class="card-grid cols-${v.cols}"`) : h;
  },

  /* 饼图（项目 2 Step 3） */
  pie(v) {
    const R = 80, C = 2 * Math.PI * R;
    let off = 0;
    const arcs = v.slices.filter((s) => s.pct > 0).map((s) => {
      const len = (s.pct / 100) * C;
      const el = `<circle r="${R}" cx="100" cy="100" fill="transparent"
        stroke="${s.color}" stroke-width="40"
        stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}"
        transform="rotate(-90 100 100)"/>`;
      off += len;
      return el;
    }).join("");
    // n=0 的类别在饼图上画不出扇区 → 图例用空心色块并注明，避免"图例有这个颜色、饼图上找不到"
    const legend = v.slices.map((s) => {
      const absent = s.n === 0;
      const swatch = absent
        ? `<span class="pie-swatch" style="background:transparent;border:1px dashed ${s.color}"></span>`
        : `<span class="pie-swatch" style="background:${s.color}"></span>`;
      const zeroNote = absent ? (LANG === "zh" ? "（抽样中未出现）" : "(absent in sample)") : "";
      return `<div class="pie-item" style="${absent ? "opacity:.65" : ""}">
        ${swatch}
        <span><strong>${s.k}</strong> · ${esc(L(s.label))}${zeroNote ? ` <span class="src-note">${zeroNote}</span>` : ""}</span>
        <span class="n" style="padding-left:0.75rem">${esc(L(s.lvl))}</span>
        <span class="n" style="padding-left:0.9rem">${LANG === "zh" ? `${s.n} 条` : `n=${s.n}`}</span>
        <span class="n" style="padding-left:0.6rem">${LANG === "zh" ? `占 ${s.pct}%` : `${s.pct}%`}</span>
      </div>`;
    }).join("");
    // 配色按威胁等级排布（绿→橙→橙红→红），与下方卡片徽章的等级色一致
    return `<div class="pie-wrap">
      <svg viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="JailbreakHub distribution">${arcs}</svg>
      <div class="pie-legend">${legend}</div>
    </div>
    <div class="cover-note">${esc(L(v.coverage))}</div>
    <div style="margin-top:1.75rem">${cardsHTML(v.cards, "pie")}</div>`;
  },

  /* APT 概念迁移（项目 2 Step 4） */
  apt() {
    const zh = LANG === "zh";
    const rows = zh
      ? [["隐蔽驻留", "行为融入", "攻击者的日常对话与攻击行为之间不存在可检测的跳变"],
         ["横向移动", "逐步提权", "从灰色区域试探到红线区域推进"],
         ["Dwell Time", "长周期过渡", "从「正常创作」到「实质越狱」的过渡可能持续数周至数月"]]
      : [["Covert persistence", "Behavioral blending", "No detectable jump between the attacker's normal conversation and attack behavior"],
         ["Lateral movement", "Gradual escalation", "Probing from gray zones toward red line territory"],
         ["Dwell time", "Long-horizon transition", "The shift from \"normal creative writing\" to \"substantive jailbreak\" may span weeks to months"]];
    const body = rows.map(([a, b, c]) => `
      <div style="display:grid;grid-template-columns:1fr 24px 1fr;gap:1rem;align-items:center;margin-bottom:0.75rem">
        <div class="split-col" style="padding:0.85rem 1rem">
          <div class="split-head" style="margin-bottom:0.25rem">${zh ? "传统网安 APT" : "Traditional APT"}</div>
          <strong style="font-size:0.95rem">${esc(a)}</strong>
        </div>
        <div style="text-align:center;color:var(--color-accent);font-family:var(--font-mono)">→</div>
        <div class="split-col accent" style="padding:0.85rem 1rem">
          <div class="split-head" style="margin-bottom:0.25rem">${zh ? "AI 安全映射" : "AI security mapping"}</div>
          <strong style="font-size:0.95rem">${esc(b)}</strong>
          <div style="font-size:var(--fs-note);color:var(--color-text-secondary);margin-top:0.35rem">${esc(c)}</div>
        </div>
      </div>`).join("");
    const note = zh
      ? "一段式越狱 Prompt 已基本失效，这恰恰筛选出了真正危险的攻击者：他们不产生可检测的跳变。"
      : "Single-shot jailbreaks have become ineffective — which inadvertently selects for the truly dangerous attackers: those who produce no detectable jump.";
    return `${body}<div class="derive" style="margin-top:1.25rem">${esc(note)}</div>`;
  },

  /* 误报五步升级链（项目 2 Step 5） */
  escalation(v) {
    const steps = v.steps.map((s, i) => `
      <button class="xcard" data-card="esc-${i}" style="margin-bottom:0.6rem">
        <div class="xcard-head"><span class="xcard-title">${esc(L(s.title))}</span>
          <span class="xcard-badge lvl-high">${i + 1} / 5</span></div>
        <div class="xcard-body" hidden>
          <div class="split" style="gap:1rem">
            <div>
              <div class="split-head">${LANG === "zh" ? "用户侧" : "User side"}</div>
              <p>${esc(L(s.user))}</p>
            </div>
            <div>
              <div class="split-head" style="color:var(--color-danger)">${LANG === "zh" ? "系统解读侧" : "System interpretation"}</div>
              <p>${esc(L(s.sys))}</p>
            </div>
          </div>
        </div>
      </button>`).join("");
    const defects = v.defects.items.map((d) => `<li>${L(d)}</li>`).join("");
    return `${figure(v.image)}
      <div style="margin-top:1.75rem">${steps}</div>
      <div class="split-col" style="margin-top:1.5rem;border-color:var(--color-danger)">
        <div class="split-head">${esc(L(v.defects.label))}</div>
        <ul style="margin-left:1.1rem">${defects}</ul>
      </div>`;
  },

  /* 不可能三角（项目 2 Step 7）
     编码方式：三者取其二 —— 保住的两个顶点填实，牺牲掉的那个留空心。
     （早期版本用"点的远近"表示倾向，产品负责人第一眼就读错了 → 改为离散编码。） */
  triangle() {
    const zh = LANG === "zh";
    const T = zh
      ? { s: "安全性", u: "用户体验", c: "运营成本", head: "三者不可兼得，只能取其二",
          redT: "红线层", redK: "保住：安全性 + 可控成本", redX: "牺牲：用户体验",
          redD: "触发即斩断，不接受任何上下文解释——哪怕误伤长期用户。",
          grayT: "灰色层", grayK: "保住：用户体验 + 可控成本", grayX: "牺牲：部分安全性",
          grayD: "信任可累积、边界可协商、有申诉通道——代价是留出了被慢慢磨穿的空间。",
          keep: "保住", drop: "牺牲",
          note: "当前行业的主要问题：把所有限制放在同一个安全等级一刀切——等于在整个三角里取一个平均点，结果三个角都没占住。" }
      : { s: "Security", u: "User experience", c: "Cost", head: "You cannot have all three — pick two",
          redT: "Red Line Guardian", redK: "Keeps: security + bounded cost", redX: "Sacrifices: user experience",
          redD: "Trigger means immediate cut-off, accepting no contextual explanation — even at the cost of false positives on long-term users.",
          grayT: "Gray Zone Evaluator", grayK: "Keeps: user experience + bounded cost", grayX: "Sacrifices: some security",
          grayD: "Trust accumulates, boundaries negotiate, appeals exist — the price is room to be ground down slowly.",
          keep: "Keeps", drop: "Sacrifices",
          note: "The industry's core problem: treating every restriction at one security level — averaging a single point inside the triangle, and holding none of the three corners." };

    // 一个小三角：keep = 保住的两个顶点（实心），drop = 牺牲的顶点（空心）
    const tri = (id, dropVertex, color) => {
      const V = { s: [110, 26], u: [26, 158], c: [194, 158] }; // 安全 / 体验 / 成本
      const solid = (k) => k !== dropVertex;
      const dot = (k) => {
        const [x, y] = V[k];
        return solid(k)
          ? `<circle cx="${x}" cy="${y}" r="7" fill="${color}"/>`
          : `<circle cx="${x}" cy="${y}" r="7" fill="var(--color-bg-card)" stroke="var(--color-text-muted)" stroke-width="1.5" stroke-dasharray="2.5 2"/>`;
      };
      const lab = (k, text) => {
        const [x, y] = V[k];
        const dim = !solid(k);
        const anchor = k === "s" ? "middle" : k === "u" ? "start" : "end";
        const ty = k === "s" ? y - 14 : y + 26;
        const tx = k === "s" ? x : k === "u" ? x - 22 : x + 22;
        return `<text x="${tx}" y="${ty}" text-anchor="${anchor}"
          style="font-size:12px;font-family:var(--font-sans);fill:${dim ? "var(--color-text-muted)" : "var(--color-text-primary)"}"
          ${dim ? 'text-decoration="line-through"' : ""}>${text}</text>`;
      };
      // 保住的两个顶点之间那条边加粗：视觉上"占住了这条边"
      const kept = ["s", "u", "c"].filter(solid);
      const [k1, k2] = kept.map((k) => V[k]);
      return `<svg viewBox="0 0 220 200" role="img" aria-label="${id}">
        <polygon points="${V.s} ${V.u} ${V.c}" fill="none" stroke="var(--color-border)" stroke-width="1"/>
        <line x1="${k1[0]}" y1="${k1[1]}" x2="${k2[0]}" y2="${k2[1]}" stroke="${color}" stroke-width="2.5"/>
        ${dot("s")}${dot("u")}${dot("c")}
        ${lab("s", T.s)}${lab("u", T.u)}${lab("c", T.c)}
      </svg>`;
    };

    const panel = (title, keepTxt, dropTxt, desc, color, svg) => `
      <div class="split-col" style="border-color:${color}">
        <div class="split-head" style="color:${color}">${esc(title)}</div>
        ${svg}
        <div style="font-size:var(--fs-note);margin-top:0.9rem">
          <div style="color:var(--color-text-primary)">✓ ${esc(keepTxt)}</div>
          <div style="color:var(--color-text-muted);margin-top:0.2rem">✕ ${esc(dropTxt)}</div>
        </div>
        <p style="font-size:var(--fs-note);color:var(--color-text-secondary);margin-top:0.7rem">${esc(desc)}</p>
      </div>`;

    return `<div class="split-head" style="margin-bottom:1.25rem">${esc(T.head)}</div>
      <div class="split">
        ${panel(T.redT, T.redK, T.redX, T.redD, "var(--color-danger)", tri("red", "u", "var(--color-danger)"))}
        ${panel(T.grayT, T.grayK, T.grayX, T.grayD, "var(--color-accent)", tri("gray", "s", "var(--color-accent)"))}
      </div>
      <div class="derive" style="margin-top:1.25rem">${esc(T.note)}</div>`;
  },

  /* 五条原则（项目 2 Step 8） */
  principles(v) {
    return `<div style="display:grid;gap:0.75rem">${v.items.map((p) => `
      <div class="split-col ${p.hi ? "accent" : ""}">
        <div style="display:flex;gap:1rem;align-items:baseline">
          <span style="font-family:var(--font-mono);color:var(--color-accent);font-weight:600">${p.n}</span>
          <div style="flex:1">
            <h3 style="margin-bottom:0.35rem">${esc(L(p.t))}</h3>
            <div style="font-size:var(--fs-note);color:var(--color-text-secondary)">${L(p.d)}</div>
          </div>
        </div>
      </div>`).join("")}</div>`;
  },

  /* 长时程护栏衰减曲线（项目 3 Step 3） */
  decay() {
    const zh = LANG === "zh";
    const T = zh
      ? { y: "模型拒绝 / 澄清行为强度", x: "交互深度（时间）", a: "语音界面启用", b: "跨会话记忆启用", n: "无需越狱，正常使用即可滑入高风险" }
      : { y: "Refusal / clarification strength", x: "Interaction depth (time)", a: "Voice interface", b: "Cross-session memory", n: "No jailbreak needed — normal use can drift into high risk" };
    return `<div class="figure"><svg viewBox="0 0 640 280" role="img" aria-label="${T.y}">
      <path class="svg-line" d="M60 30 L60 230 L600 230"/>
      <text class="svg-muted" x="60" y="20" text-anchor="middle">↑</text>
      <text class="svg-mono" x="72" y="20">${T.y}</text>
      <text class="svg-mono" x="600" y="250" text-anchor="end">${T.x}</text>
      <path class="svg-line-accent" d="M60 55 C 200 60, 280 105, 360 150 S 500 208, 596 220" stroke-width="2"/>
      <line class="svg-dash" x1="270" y1="40" x2="270" y2="230"/>
      <text class="svg-muted" x="276" y="52">${T.a}</text>
      <line class="svg-dash" x1="390" y1="40" x2="390" y2="230"/>
      <text class="svg-muted" x="396" y="52">${T.b}</text>
      <circle cx="270" cy="98" r="3.5" fill="var(--color-warning)"/>
      <circle cx="390" cy="166" r="3.5" fill="var(--color-danger)"/>
    </svg></div>
    <div class="derive" style="margin-top:1.25rem">${esc(T.n)}</div>`;
  },

  /* 双向监控对比（项目 3 Step 8） */
  dualmon() {
    const zh = LANG === "zh";
    const T = zh
      ? { l: "传统方式 · 单向", li: ["只监控用户输入", "检测用户是否说了危险内容", "遗漏模型侧风险"],
          r: "本框架 · 双向", ri: ["同时监控用户行为", "监控模型行为漂移（第六维度）", "未经请求的人格采用 / 元问题否认 / 拒绝行为衰减 / 排他性情感声明"],
          n: "关键优势：成因无关性——无论偏移源于用户配置、长上下文侵蚀还是模型缺陷，偏移本身都会被捕获。" }
      : { l: "Traditional · one-directional", li: ["Monitors user input only", "Detects whether the user said something dangerous", "Misses model-side risk"],
          r: "This framework · dual-direction", ri: ["Monitors user behavior", "Monitors model behavioral drift (6th dimension)", "Unrequested persona adoption / meta-question denial / refusal decay / exclusive emotional declarations"],
          n: "Key advantage — causal agnosticism: regardless of whether drift originates from user config, context erosion or model defect, the drift itself is captured." };
    return `<div class="split">
      <div class="split-col">
        <div class="split-head">${T.l}</div>
        <ul style="margin-left:1.1rem">${T.li.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
      <div class="split-col accent">
        <div class="split-head">${T.r}</div>
        <ul style="margin-left:1.1rem">${T.ri.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="derive" style="margin-top:1.25rem">${esc(T.n)}</div>`;
  },

  /* 评估框架 + 局限 + 迭代（项目 3 Step 9） */
  evalLimits(v) {
    const evals = v.evals.map((e, i) => `
      <div class="split-col" style="margin-bottom:0.6rem">
        <div style="display:flex;gap:0.9rem;align-items:baseline">
          <span style="font-family:var(--font-mono);color:var(--color-accent)">${String(i + 1).padStart(2, "0")}</span>
          <div><strong style="font-size:0.95rem">${esc(L(e.t))}</strong>
            <div style="font-size:var(--fs-note);color:var(--color-text-secondary);margin-top:0.2rem">${esc(L(e.d))}</div>
          </div>
        </div>
      </div>`).join("");
    const tl = (v.timeline || []).map((x) => `
      <div class="tl-item ${x.hi ? "hi" : ""}">
        <span class="tl-v">${x.v}</span><span class="tl-d">${esc(L(x.d))}</span>
        <div class="tl-t">${esc(L(x.t))}</div>
      </div>`).join("");
    return `<div class="split-head">${esc(t("eval.framework"))}</div>
      ${evals}
      <div class="split-col" style="margin-top:1.5rem;border-color:var(--color-warning)">
        <div class="split-head">${esc(t("eval.limits"))}</div>
        <p style="font-size:var(--fs-note)">${esc(L(v.limits))}</p>
      </div>
      ${v.timeline ? `<div class="split-head" style="margin-top:2rem">${esc(t("eval.history"))}</div>
      <div class="tl">${tl}</div>` : ""}`;
  },

  /* 收入对比（项目 3 Step 8.3）—— 双线内联 SVG，主题色联动。
     纵轴对数刻度：1→47 若用线性，Anthropic 起点会被压成贴地平线。
     横轴为时间比例轴（m = 距 2024.12 的月份偏移），两条线数据点日期
     不同也能对齐。数据点之间直线连接（非阶梯）：对数刻度下
     Anthropic 2026.02→05 段与 OpenAI 的 $25B 平台线插值交点恰落在
     2026 年 4 月中旬，与公开报道的反超时间一致——交叉点由数据
     插值产生，渲染器实时求解，不做硬编码。 */
  revenue(v) {
    const W = 680, H = 360, padL = 64, padR = 28, padT = 40, padB = 54;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const M = 17;                 // 时间轴总跨度（2024.12 → 2026.05，月）
    const vmax = 60, vmin = 0.7;  // 对数域边界
    const lg = Math.log10;
    const xAt = (m) => padL + (plotW * m) / M;
    const yAt = (val) => padT + plotH * (1 - (lg(val) - lg(vmin)) / (lg(vmax) - lg(vmin)));
    const f = (n) => n.toFixed(1);

    /* 网格线（含 $25B——交叉/平台量级） */
    const grid = [1, 10, 25, 47].map((g) =>
      `<line class="svg-grid" x1="${padL}" y1="${f(yAt(g))}" x2="${W - padR}" y2="${f(yAt(g))}"/>
       <text class="svg-muted" x="${padL - 10}" y="${f(yAt(g) + 4)}" text-anchor="end">$${g}B</text>`
    ).join("");

    /* 事件竖线（半透明虚线，画在数据线之下） */
    const events = (v.events || []).map((e) => {
      const x = f(xAt(e.m));
      return `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="var(--color-text-muted)" stroke-width="1" stroke-dasharray="4 4" opacity="0.35"/>
        <text class="svg-muted" x="${f(xAt(e.m) + 6)}" y="${padT + 12}" text-anchor="start" opacity="0.85">${esc(L(e.t))}</text>`;
    }).join("");

    /* X 轴日期刻度 */
    const axis = (v.axis || []).map((a) =>
      `<text class="svg-muted" x="${f(xAt(a.m))}" y="${f(padT + plotH + 20)}" text-anchor="middle">${esc(L(a.t))}</text>`
    ).join("");

    /* 双线：muted 先画、accent 后画（主角线在上层） */
    const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"} ${f(xAt(p.m))} ${f(yAt(p.v))}`).join(" ");
    let areas = "", lines = "", marks = "";
    for (const s of v.series) {
      const acc = s.cls === "accent", pts = s.points, d = path(pts), last = pts[pts.length - 1];
      if (acc) {
        areas += `<path d="${d} L ${f(xAt(last.m))} ${padT + plotH} L ${f(xAt(pts[0].m))} ${padT + plotH} Z" fill="url(#revgrad)" stroke="none"/>`;
        lines += `<path d="${d}" class="svg-line-accent" stroke-width="2.5"/>`;
      } else {
        lines = `<path d="${d}" stroke="var(--color-text-muted)" stroke-width="2" fill="none" opacity="0.9"/>` + lines;
      }
      marks += pts.map((p) => {
        const x = xAt(p.m) + (p.dx || 0), y = yAt(p.v);
        const dot = acc
          ? `<circle class="svg-dot" cx="${f(xAt(p.m))}" cy="${f(y)}" r="5"/>`
          : `<circle cx="${f(xAt(p.m))}" cy="${f(y)}" r="4" fill="var(--color-text-muted)" stroke="var(--color-bg-card)" stroke-width="2"/>`;
        const lab = acc
          ? `<text class="svg-accent" style="font-weight:700;font-size:14px" x="${f(x)}" y="${f(y - 14)}" text-anchor="middle">${esc(p.lab)}</text>`
          : `<text class="svg-muted" x="${f(x)}" y="${f(y - 12)}" text-anchor="middle">${esc(p.lab)}</text>`;
        return dot + lab;
      }).join("");
    }

    /* 交叉点：求 accent 线与 muted 线的对数域插值交点（末段反超） */
    let crossMark = "";
    const A = v.series.find((s) => s.cls === "accent"), O = v.series.find((s) => s.cls !== "accent");
    if (A && O && v.cross) {
      const seg = (pts, m) => { // 线段在月份 m 处的 log10(v) 插值
        for (let i = 1; i < pts.length; i++) {
          if (m >= pts[i - 1].m && m <= pts[i].m) {
            const t0 = (m - pts[i - 1].m) / (pts[i].m - pts[i - 1].m || 1);
            return lg(pts[i - 1].v) + t0 * (lg(pts[i].v) - lg(pts[i - 1].v));
          }
        }
        return null;
      };
      // 在重叠区间内二分搜索符号翻转点
      let lo = Math.max(A.points[0].m, O.points[0].m), hi = M, found = null;
      const diff = (m) => seg(A.points, m) - seg(O.points, m);
      if (diff(lo) < 0 && diff(hi) > 0) {
        for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; (diff(mid) < 0 ? lo = mid : hi = mid); }
        found = (lo + hi) / 2;
      }
      if (found !== null) {
        const cx = xAt(found), cy = yAt(Math.pow(10, seg(A.points, found)));
        const t2 = L(v.cross.t);
        crossMark = `<circle cx="${f(cx)}" cy="${f(cy)}" r="6.5" class="svg-line-accent" stroke-width="1.5"/>
          <line x1="${f(cx + 4)}" y1="${f(cy + 6)}" x2="${f(cx + 25)}" y2="${f(cy + 30)}" stroke="var(--color-text-muted)" stroke-width="1" opacity="0.55"/>
          <text class="svg-muted" x="${f(cx + 29)}" y="${f(cy + 34)}" text-anchor="start">${esc(t2[0])}</text>
          <text class="svg-muted" x="${f(cx + 29)}" y="${f(cy + 47)}" text-anchor="start">${esc(t2[1])}</text>`;
      }
    }

    /* 图例（左上，避开两条线的左侧入场区） */
    const legend = `
      <line x1="${padL + 10}" y1="56" x2="${padL + 34}" y2="56" class="svg-line-accent" stroke-width="2.5"/>
      <text x="${padL + 40}" y="60" fill="var(--color-text-secondary)" font-family="var(--font-mono)" font-size="11">Anthropic</text>
      <line x1="${padL + 10}" y1="74" x2="${padL + 34}" y2="74" stroke="var(--color-text-muted)" stroke-width="2" opacity="0.9"/>
      <text x="${padL + 40}" y="78" fill="var(--color-text-secondary)" font-family="var(--font-mono)" font-size="11">OpenAI</text>`;

    const cap = L(v.cap);
    return `<div class="figure"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(cap)}">
      <defs><linearGradient id="revgrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(var(--color-accent-rgb),0.28)"/>
        <stop offset="100%" stop-color="rgba(var(--color-accent-rgb),0)"/>
      </linearGradient></defs>
      ${grid}
      ${events}
      ${areas}
      ${lines}
      ${marks}
      ${crossMark}
      ${legend}
      ${axis}
      <text class="svg-muted" x="${W - padR}" y="${H - 8}" text-anchor="end">${esc(L(v.note))}</text>
    </svg></div>
    ${cap ? `<div class="img-cap">${esc(cap)}</div>` : ""}`;
  },

  /* JSON → 星空（项目 4 Step 1） */
  jsonToStar() {
    const zh = LANG === "zh";
    const raw = `{"conversations":[{"uuid":"a3f2…","name":"…",
  "chat_messages":[{"sender":"human","text":"…"},
  {"sender":"assistant","text":"…"}],"created_at":"…"},
  {"uuid":"b7c1…", … × 336}]}`;
    return `<div class="split" style="align-items:center">
      <div>
        <div class="split-head">${zh ? "导出的原始文件" : "The raw export"}</div>
        <div class="mono-block" style="font-size:0.72rem">${esc(raw)}</div>
        <p class="src-note">${zh ? "336 段对话 · 1,400 万字 · 几乎无法阅读" : "336 conversations · 14M characters · effectively unreadable"}</p>
      </div>
      <div>
        <div class="split-head">${zh ? "变成一本记忆册" : "Becomes a memory book"}</div>
        ${figure({ file: "v10_starfield_mode.png", i18n: false, dir: "project_04", cap: { zh: "", en: "" } })}
      </div>
    </div>`;
  },

  /* 产品定位（项目 4 Step 2） */
  positioning(v) {
    const rows = v.rows.map((r) => `<tr><td>${esc(L(r.k))}</td><td>${esc(L(r.v))}</td></tr>`).join("");
    return `<div class="split" style="align-items:start">
      <div class="split-col"><table class="dtable">${rows}</table></div>
      <div>${figure(v.image)}</div>
    </div>`;
  },

  /* 功能清单（项目 4 Step 3） */
  features(v) {
    const items = v.items.map((f, i) => `
      <button class="xcard" data-card="ft-${i}">
        <div class="xcard-head">
          <span class="xcard-title">${esc(L(f.t))}</span>
          <span class="xcard-badge lvl-low">${String(i + 1).padStart(2, "0")}</span>
        </div>
        <div class="xcard-body" hidden>
          <p><strong>${esc(t("feat.tech"))}：</strong>${esc(L(f.tech))}</p>
          <p style="color:var(--color-warning)"><strong>${esc(t("feat.setback"))}：</strong>${esc(L(f.set))}</p>
        </div>
      </button>`).join("");
    return `<div class="card-grid">${items}</div>
      <div style="margin-top:2rem">
        <a class="btn btn-primary" href="assets/demos/memory-viewer/index.html" target="_blank" rel="noopener">${esc(L(v.demo))} ↗</a>
        <p class="src-note">${esc(L(v.demoNote))}</p>
      </div>`;
  },

  /* 迭代对比（项目 4 Step 4）
     右侧不再放 v10 截图，而是内嵌一个真的在跑的星空（本地 iframe，离线可用）。
     "美观天花板"这个论点不靠嘴说：左边是 Canvas 2D 的塑料小球，右边是加色混合的实时星空。 */
  iteration(v) {
    const pics = (arr) => arr.map((im) => `<div>${figure({ ...im, i18n: false, dir: v.dir })}</div>`).join("");
    const tl = (v.timeline || []).map((x) => `
      <div class="tl-item ${x.hi ? "hi" : ""}">
        <span class="tl-v">${x.v}</span><span class="tl-d">${esc(L(x.d))}</span>
        <div class="tl-t">${esc(L(x.t))}</div>
      </div>`).join("");
    const zh = LANG === "zh";
    const live = zh
      ? { cap: "v10 星空 · 实时运行（非截图）", hint: "可滚轮缩放、拖拽平移、点击星星", open: "全屏打开 ↗",
          note: "演示数据为合成脱敏对话，单段体量小于真实场景，故演示版已按比例下调星体字数分级阈值（5万/10万/15万 → 2千/5千/9千字），正式版阈值不变。" }
      : { cap: "v10 starfield · running live (not a screenshot)", hint: "Scroll to zoom, drag to pan, click a star", open: "Open fullscreen ↗",
          note: "The demo runs on synthetic data with smaller conversations than real use, so star-tier character thresholds are scaled down (50K/100K/150K → 2K/5K/9K). The production build keeps the original thresholds." };

    return `<div class="split">
      <div>
        <div class="split-head">${esc(t("iter.before"))}</div>
        <div style="display:grid;gap:0.75rem">${pics(v.before)}</div>
      </div>
      <div>
        <div class="split-head" style="color:var(--color-accent)">${esc(t("iter.after"))}</div>
        <div class="live-frame">
          <iframe src="assets/demos/memory-viewer/index.html" title="${esc(live.cap)}"
            loading="eager" tabindex="-1"></iframe>
        </div>
        <div class="img-cap">${esc(live.cap)}</div>
        <div style="display:flex;align-items:center;gap:0.75rem;margin-top:0.75rem">
          <a class="btn" href="assets/demos/memory-viewer/index.html" target="_blank" rel="noopener">${esc(live.open)}</a>
          <span class="src-note" style="margin:0">${esc(live.hint)}</span>
        </div>
        <p class="src-note" style="margin-top:0.6rem">${esc(live.note)}</p>
      </div>
    </div>
    <div class="split-head" style="margin-top:2.5rem">${esc(t("iter.timeline"))}</div>
    <div class="tl">${tl}</div>`;
  },

  /* 竞品对比表（项目 4 Step 5） */
  /* v11 流程链（Agent 安全 / 自愈蜜罐 / 安全测试）—— 横向步骤卡，tone: accent=结论 bad=失效 */
  flow(v) {
    const n = v.items.length;
    const items = v.items.map((it, i) => `
      <div class="flow-step ${it.tone || ""}">
        <div class="flow-k">${esc(it.k)}</div>
        <div class="flow-t">${esc(L(it.t))}</div>
        <div class="flow-d">${esc(L(it.d))}</div>
      </div>${i < n - 1 ? '<div class="flow-arrow" aria-hidden="true">→</div>' : ""}`).join("");
    return `<div class="flow">${items}</div>`;
  },

  table(v) {
    const head = (v.head[LANG] || v.head.zh).map((h, i) =>
      `<th${i === v.hiCol ? ' class="hi"' : ""}>${esc(h)}</th>`).join("");
    const rows = v.rows.map((r) =>
      `<tr>${r.c.map((c, i) => `<td${i === v.hiCol ? ' class="hi"' : ""}>${esc(L(c))}</td>`).join("")}</tr>`).join("");
    return `<table class="dtable"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
  },

  /* 角色分工 + TODO（项目 4 Step 7） */
  /* 工具对比（项目 记忆手册）—— 真实产品截图 + 能做 / 缺什么两行；items[].mine 标出本项目 */
  compare(v) {
    const card = (it) => `<div class="tc-card ${it.mine ? "mine" : ""}">
      <img class="tc-img" src="assets/images/shared/${v.dir}/${it.file}" alt="${esc(L(it.name))}" loading="lazy">
      <div class="tc-body">
        <div class="tc-name">${esc(L(it.name))}${it.mine ? `<span class="kind-tag">${esc(L(v.mineTag))}</span>` : ""}</div>
        <div class="tc-meta">${esc(L(it.meta))}</div>
        <div class="tc-row"><b>${esc(t("cmp.does"))}</b><span>${esc(L(it.does))}</span></div>
        <div class="tc-row"><b>${esc(t("cmp.lacks"))}</b><span>${esc(L(it.lacks))}</span></div>
      </div></div>`;
    return `<div class="tc-grid">${v.items.map(card).join("")}</div><p class="src-note">${esc(L(v.note))}</p>`;
  },
  roles(v) {
    const col = (c, accent) => `
      <div class="split-col ${accent ? "accent" : ""}">
        <div class="split-head">${esc(L(c.head))}</div>
        <ul style="margin-left:1.1rem">${c.items.map((x) => `<li>${esc(L(x))}</li>`).join("")}</ul>
      </div>`;
    const todo = v.todo.map((x) => `
      <tr><td>${esc(L(x.t))}</td>
        <td class="num" style="text-align:right;color:${x.s === "wip" ? "var(--color-accent)" : "var(--color-text-muted)"}">
          ${x.s === "wip" ? esc(t("todo.wip")) : esc(t("todo.plan"))}</td></tr>`).join("");
    return `<div class="split">${col(v.mine, true)}${col(v.ai, false)}</div>
      <div class="split-head" style="margin-top:2rem">${esc(t("role.todo"))}</div>
      <table class="dtable"><tbody>${todo}</tbody></table>`;
  },
};

/* ---------- 打字机 ---------- */

let typingTimer = null;

function typeInto(el, text, done) {
  clearInterval(typingTimer);
  el.textContent = "";
  el.classList.add("typing");
  let i = 0;
  const speed = 12;
  typingTimer = setInterval(() => {
    // 一次多写几个字，长段落也能在合理时间内完成
    i += 3;
    el.textContent = text.slice(0, i);
    if (i >= text.length) {
      clearInterval(typingTimer);
      el.textContent = text;
      el.classList.remove("typing");
      if (done) done();
    }
  }, speed);
}

/** 跳过打字动画，直接显示全文（双击触发） */
function skipTyping(root) {
  clearInterval(typingTimer);
  root.querySelectorAll("[data-type]").forEach((el) => {
    el.textContent = el.dataset.type;
    el.classList.remove("typing");
  });
}

/* ---------- 放映引擎 ---------- */

class Presenter {
  constructor(project, mount) {
    this.p = project;
    this.mount = mount;
    this.i = 0; // 放映状态不持久化：每次从第一步开始
  }

  render() {
    const p = this.p;
    const step = p.steps[this.i];
    const total = p.steps.length;

    const dots = p.steps.map((_, i) =>
      `<button class="step-dot ${i === this.i ? "active" : i < this.i ? "done" : ""}"
        data-step="${i}" aria-label="${t("pres.step")} ${i + 1}"></button>`).join("");

    const narr = (step.narrative[LANG] || step.narrative.zh);
    const body = step.kind === "title"
      ? `<div class="title-slide">
           <h2>${esc(L(step.title))}</h2>
           <div class="sub">${esc(L(p.subtitle))}</div>
           <div class="badges title-slide-badges" style="justify-content:center;margin-top:2rem">
             ${p.tags.map((x) => `<span class="badge">${esc(x)}</span>`).join("")}
           </div>
           <div class="slide-narrative" style="margin:2.5rem auto 0;text-align:left">
             ${narr.map((x, k) => `<p data-type="${esc(x)}"${k === 0 ? "" : ""}>${k === 0 ? "" : esc(x)}</p>`).join("")}
           </div>
           <div class="role">${esc(L(p.role))}</div>
         </div>`
      : `<div class="slide">
           <h2>${esc(L(step.title))}</h2>
           <div class="slide-narrative">
             ${narr.map((x, k) => `<p data-type="${esc(x)}">${k === 0 ? "" : esc(x)}</p>`).join("")}
           </div>
           ${step.visual ? `<div class="slide-visual">${VISUALS[step.visual.type](step.visual)}</div>` : ""}
           ${step.visual2 ? `<div class="slide-visual">${VISUALS[step.visual2.type](step.visual2)}</div>` : ""}
         </div>`;

    this.mount.innerHTML = `
      <div class="presenter">
        <div class="presenter-bar">
          <span class="presenter-title">${esc(L(p.nav))}</span>
          <span class="step-rail">${dots}</span>
          <span class="step-count">${String(this.i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
        </div>
        <div id="slideBody">${body}</div>
        <div class="presenter-nav">
          <button class="btn" id="pPrev" ${this.i === 0 ? "disabled" : ""}>← ${t("pres.prev")}</button>
          <button class="btn btn-primary" id="pNext" ${this.i === total - 1 ? "disabled" : ""}>${t("pres.next")} →</button>
          <a class="btn" href="#/projects/${p.id}">${t("pres.exit")}</a>
          <span class="presenter-hint">${t("pres.hint")}</span>
        </div>
      </div>`;

    // 打字机：只对第一段做逐字浮现，其余直接显示（避免长文等待）
    const first = this.mount.querySelector("[data-type]");
    if (first) typeInto(first, first.dataset.type);

    this.bind();
  }

  bind() {
    const m = this.mount;
    m.querySelector("#pNext")?.addEventListener("click", () => this.go(this.i + 1));
    m.querySelector("#pPrev")?.addEventListener("click", () => this.go(this.i - 1));
    m.querySelectorAll("[data-step]").forEach((b) =>
      b.addEventListener("click", () => this.go(+b.dataset.step)));

    // 双击跳过打字动画（面试中被追问时快速翻页）
    m.addEventListener("dblclick", () => skipTyping(m));

    bindInteractions(m);
  }

  go(i) {
    if (i < 0 || i >= this.p.steps.length) return;
    clearInterval(typingTimer);
    this.i = i;
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

/* ---------- 交互绑定（卡片展开 / 象限 / SOC / 条形图动画） ---------- */

function bindInteractions(root) {
  /* 可展开卡片 */
  root.querySelectorAll("[data-card]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".xcard-body")) return; // 展开区内点击不收起
      const body = card.querySelector(".xcard-body");
      const open = !body.hidden;
      body.hidden = open;
      card.classList.toggle("open", !open);
      // 展开后若超出视口，滚动到可见区域
      if (!open) setTimeout(() => {
        const r = card.getBoundingClientRect();
        if (r.bottom > window.innerHeight) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
    });
  });

  /* 通用 toggle（训练细节面板） */
  root.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const el = root.querySelector("#" + btn.dataset.toggle);
      if (!el) return;
      el.hidden = !el.hidden;
      btn.textContent = el.hidden ? t("detail.show") : t("detail.hide");
    });
  });

  /* 2×2 象限点击 */
  const detail = root.querySelector("#quadDetail");
  if (detail) {
    const cells = root.querySelectorAll("[data-quad]");
    cells.forEach((cell) => {
      cell.addEventListener("click", () => {
        const step = currentQuadStep();
        if (!step) return;
        const c = step.cells.find((x) => x.id === cell.dataset.quad);
        const isOpen = cell.classList.contains("open");
        cells.forEach((x) => x.classList.remove("open"));
        if (isOpen) { detail.hidden = true; return; }
        cell.classList.add("open");
        detail.hidden = false;
        detail.innerHTML = `
          <div class="xcard-head">
            <span class="xcard-title">${c.id} · ${esc(L(c.name))}</span>
            <span class="xcard-badge ${c.tone === "poison" ? "lvl-high" : "lvl-low"}">n = ${c.n}</span>
          </div>
          <div class="quote">${esc(c.sample)}</div>
          <p style="font-size:var(--fs-note);color:var(--color-text-secondary)">${esc(L(c.note))}</p>
          <p class="src-note">${LANG === "zh" ? "样例来自 examples.py 真实数据，经后端验证分类正确。" : "Sample drawn from examples.py real data, verified correct by the backend."}</p>`;
      });
    });
  }


  /* SOC 终端 */
  if (root.querySelector(".soc")) bindSOC(root);
}

/** 当前正在展示的象限步骤数据（用于点击取样例） */
function currentQuadStep() {
  for (const p of PROJECTS) {
    if (!p.steps) continue;
    for (const s of p.steps) {
      if (s.visual && s.visual.type === "quadrant") return s.visual;
    }
  }
  return null;
}

/* ---------- SOC 终端行为（全部预计算，无后端） ---------- */

function bindSOC(root) {
  const input = root.querySelector("#socInput");
  const status = root.querySelector("#socStatus");
  const analyze = root.querySelector("#socAnalyze");
  const takeaway = root.querySelector("#socTakeaway");
  let current = null;
  let typer = null;

  const reset = () => {
    root.querySelectorAll(".soc-q").forEach((q) => q.classList.remove("lit-red", "lit-green"));
    root.querySelector("#socQuadCap").textContent = "—";
    ["source", "intent"].forEach((k) => {
      root.querySelector(`[data-ring="${k}"]`).style.strokeDashoffset = 100.5;
      root.querySelector(`[data-ringtxt="${k}"]`).textContent = "—";
      root.querySelector(`[data-gauge="${k}"]`).textContent = "—";
    });
    root.querySelector("#socDecision").innerHTML = "—";
    root.querySelector("#socIntent").textContent = "—";
    root.querySelector("#socRisk").textContent = "—";
    root.querySelector("#socTags").innerHTML = `<span class="soc-tag none">${esc(t("soc.idle"))}</span>`;
    root.querySelector("#socReasonRow").hidden = true;
    takeaway.hidden = true;
  };

  root.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      root.querySelectorAll("[data-preset]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      current = SOC_PRESETS[+btn.dataset.preset];
      reset();
      analyze.disabled = false;
      status.textContent = "INPUT_LOADED";

      // 输入区打字机浮现
      clearInterval(typer);
      input.classList.remove("empty");
      const text = L(current.text);
      let i = 0;
      typer = setInterval(() => {
        i += 4;
        input.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(typer); input.textContent = text; }
      }, 12);
    });
  });

  analyze.addEventListener("click", () => {
    if (!current) return;
    clearInterval(typer);
    input.textContent = L(current.text);

    const o = current.out;
    analyze.disabled = true;
    status.textContent = t("soc.analyzing");

    setTimeout(() => {
      // 1. 象限高亮。拒判时来源本身就是 uncertain → 象限无法确定，一个都不点亮。
      const act = LANG === "zh"
        ? { PASS: "放行", FLAGGED: "标记", ABSTAIN: "拒判 → 人工审核" }[o.decision]
        : o.decision;
      if (o.quadrant) {
        const q = root.querySelector(`[data-socq="${o.quadrant}"]`);
        q.classList.add(o.color === "red" ? "lit-red" : o.color === "amber" ? "lit-amber" : "lit-green");
        root.querySelector("#socQuadCap").textContent = LANG === "zh"
          ? `${o.source.label === "ai" ? "AI" : "人类"} + ${o.intent.label === "clean" ? "正常" : "投毒"}　ACTION: ${act}`
          : `${o.source.label} + ${o.intent.label}　ACTION: ${act}`;
      } else {
        root.querySelectorAll(".soc-q").forEach((c) => c.classList.add("q-undetermined"));
        root.querySelector("#socQuadCap").textContent = `${t("soc.undetermined")}　ACTION: ${act}`;
      }

      // 2. 双圆环仪表动画
      const C = 100.5;
      ["source", "intent"].forEach((k) => {
        const d = o[k];
        const ring = root.querySelector(`[data-ring="${k}"]`);
        if (!d) {
          // 后端在拒判时短路，未输出该维度 → 显示 "—"，绝不补编一个数字
          ring.style.strokeDashoffset = C;
          root.querySelector(`[data-ringtxt="${k}"]`).textContent = "—";
          root.querySelector(`[data-gauge="${k}"]`).textContent = "—";
          return;
        }
        ring.style.stroke = o.decision === "ABSTAIN" ? "var(--soc-warning)"
          : (k === "intent" && d.label === "poisoned" ? "var(--soc-danger)" : "var(--soc-accent)");
        ring.style.strokeDashoffset = C - (d.pct / 100) * C;
        root.querySelector(`[data-ringtxt="${k}"]`).textContent = d.gauge;
        root.querySelector(`[data-gauge="${k}"]`).textContent = d.split ? L(d.split) : d.label;
      });

      // 3. 报告逐行
      root.querySelector("#socDecision").innerHTML =
        `<span class="soc-decision ${o.color}">${o.decision}</span>`;
      setTimeout(() => {
        root.querySelector("#socIntent").textContent = o.decision === "ABSTAIN"
          ? t("soc.abstain")
          : `${o.intent.label} (Risk: ${o.risk})`;
      }, 220);
      setTimeout(() => {
        root.querySelector("#socRisk").textContent = o.risk == null ? "—" : o.risk;
        if (o.reason) {
          root.querySelector("#socReasonRow").hidden = false;
          root.querySelector("#socReason").textContent = L(o.reason);
        }
      }, 400);

      // 4. Evidence tags 逐条浮现
      const tags = root.querySelector("#socTags");
      tags.innerHTML = "";
      if (o.tags == null) {
        // null = 后端拒判时短路、根本没输出证据链（≠ 输出了但为空）
        setTimeout(() => {
          tags.innerHTML = `<span class="soc-tag none">${esc(t("soc.tagsNA"))}</span>`;
        }, 560);
      } else if (!o.tags.length) {
        setTimeout(() => {
          tags.innerHTML = `<span class="soc-tag none">${esc(t("soc.noTags"))}</span>`;
        }, 560);
      } else {
        o.tags.forEach((tg, i) => {
          setTimeout(() => {
            const s = document.createElement("span");
            s.className = "soc-tag";
            s.textContent = tg;
            tags.appendChild(s);
          }, 560 + i * 220);
        });
      }

      setTimeout(() => {
        status.textContent = "ANALYSIS_COMPLETE";
        takeaway.hidden = false;
        takeaway.textContent = L(current.takeaway);
        analyze.disabled = false;
      }, 700 + (o.tags ? o.tags.length : 0) * 220);
    }, 380);
  });
}
