/* ============================================================
   i18n.js —— 中英文字典 + 语言切换
   全站语言（lang）与简历页语言（resumeLang）是两个独立状态。
   ============================================================ */

const UI = {
  zh: {
    "nav.home": "首页",
    "nav.resume": "简历",
    "nav.projects": "项目",
    "nav.credentials": "证书与学历",
    "nav.settings": "设置",
    "nav.lang": "🌐 English",

    "home.projects": "项目",
    "home.enter": "查看项目",
    "home.featured": "精选项目",
    "home.featuredSub": "七个项目：Agent 攻防评估、自愈蜜罐靶场、渗透与逆向，以及投毒检测、越狱分类学、心理安全框架和记忆手册。",
    "home.ctaFeatured": "查看项目",
    "home.groupsEyebrow": "项目",
    "home.groupsTitle": "七个项目，三类客户",
    "home.groupsSub": "按客户分组。每个项目一行：给谁，解决什么。点进去看介绍和放映。",
    "home.research": "进行中的研究方向",

    "resume.title": "简历",
    "resume.langNote": "简历语言独立于全站设置",
    "resume.education": "教育背景",
    "resume.work": "工作经历",
    "resume.projects": "项目经历",
    "resume.skills": "技能",
    "resume.hint": "项目名称可点击 → 直接进入对应演示",

    "proj.overview": "项目概述",
    "proj.stack": "技术栈",
    "proj.demo": "进入演示",
    "proj.back": "返回项目介绍",
    "proj.role": "角色",
    "proj.what": "是什么",
    "proj.why": "为什么做",
    "proj.who": "给谁用",
    "proj.highlight": "最亮的一点",
    "proj.use": "怎么用",
    "proj.limits": "局限",

    "pres.prev": "上一步",
    "pres.next": "下一步",
    "pres.exit": "退出演示",
    "pres.hint": "点击推进 · ← → 方向键 · 双击跳过打字动画",
    "pres.step": "步骤",

    "cred.title": "证书与学历",
    "cred.verify": "验证",
    "cred.noVerify": "验证链接待补充",

    "set.title": "设置",
    "set.lang": "语言",
    "set.langDesc": "切换后全站文字与图片同步替换。",
    "set.theme": "主题色",
    "set.themeDesc": "主题色通过 CSS 变量实现，一改全站生效。SOC 检测终端保持独立配色。",
    "set.custom": "自定义强调色",
    "set.preset.blue": "深蓝",
    "set.preset.teal": "青绿",
    "set.preset.warm": "暖橙",
    "set.preset.rose": "玫红",
    "set.current": "当前强调色",

    "soc.placeholder": "输入待检测文本，或从下方示例中选择…",
    "soc.analyze": "ANALYZE",
    "soc.presets": "预设示例",
    "soc.report": "威胁情报报告",
    "soc.decision": "DECISION",
    "soc.intent": "FINAL INTENT",
    "soc.risk": "RULE RISK SCORE",
    "soc.evidence": "证据链（文本可观测量）",
    "soc.noTags": "未触发 evidence tags",
    "soc.source": "来源",
    "soc.intentLabel": "意图",
    "soc.idle": "选择一组预设开始分析",
    "soc.analyzing": "ANALYZING…",
    "soc.note": "本页不内置模型：真实系统的推理跑在 Flask 后端（RoBERTa + 规则引擎），网站是零依赖静态页，因此这里展示的是五组样本在真实模型上跑出的输出（含置信度与证据链），非模拟数据。自由输入需要连本地后端。",
    "soc.abstain": "低置信度 → 转人工审核",
    "soc.reason": "ABSTAIN REASON",
    "soc.undetermined": "来源不确定 → 象限无法判定",
    "soc.tagsNA": "拒判时后端未输出证据链",

    "quad.source": "来源",
    "quad.intent": "意图",
    "quad.sample": "样例",
    "quad.click": "点击象限查看真实样例",

    "bars.intent": "Intent F1",
    "bars.source": "Source F1",

    "feat.tech": "技术实现",
    "feat.setback": "开发中的小挫折",

    "role.mine": "我的角色",
    "role.ai": "AI 的角色",
    "role.todo": "后续计划",
    "todo.wip": "进行中",
    "todo.plan": "计划中",

    "iter.before": "v1（2026.01）",
    "iter.after": "v10（2026.07）",
    "iter.timeline": "版本时间线",

    "eval.framework": "评估框架",
    "eval.limits": "已知局限",
    "eval.history": "迭代历程",

    "cmp.does": "能做什么",
    "cmp.lacks": "缺什么",
    "limits.known": "已知局限",
    "limits.roadmap": "改进路线图",

    "click.expand": "点击展开",
    "detail.show": "查看训练细节",
    "detail.hide": "收起",
  },

  en: {
    "nav.home": "Home",
    "nav.resume": "Résumé",
    "nav.projects": "Projects",
    "nav.credentials": "Credentials",
    "nav.settings": "Settings",
    "nav.lang": "🌐 中文",

    "home.projects": "Projects",
    "home.enter": "View project",
    "home.featured": "Featured work",
    "home.featuredSub": "Seven projects: agent security assessment, a self-healing honeypot arena, penetration testing and reverse engineering, plus poisoning detection, jailbreak taxonomy, psychological safety and a memory viewer.",
    "home.ctaFeatured": "View projects",
    "home.groupsEyebrow": "Projects",
    "home.groupsTitle": "Seven projects, three kinds of client",
    "home.groupsSub": "Grouped by who they serve. One line per project: for whom, and what it solves. Open one for the overview and the walkthrough.",
    "home.research": "Research in progress",

    "resume.title": "Résumé",
    "resume.langNote": "Résumé language is independent of the site setting",
    "resume.education": "Education",
    "resume.work": "Experience",
    "resume.projects": "Projects",
    "resume.skills": "Skills",
    "resume.hint": "Project titles are clickable → jump straight to the matching demo",

    "proj.overview": "Overview",
    "proj.stack": "Tech stack",
    "proj.demo": "Start demo",
    "proj.back": "Back to overview",
    "proj.role": "Role",
    "proj.what": "What it is",
    "proj.why": "Why I built it",
    "proj.who": "Who it serves",
    "proj.highlight": "The one thing worth knowing",
    "proj.use": "How to use it",
    "proj.limits": "Limitations",

    "pres.prev": "Back",
    "pres.next": "Next",
    "pres.exit": "Exit demo",
    "pres.hint": "Click to advance · ← → arrow keys · double-click to skip typing",
    "pres.step": "Step",

    "cred.title": "Credentials",
    "cred.verify": "Verify",
    "cred.noVerify": "Verification link pending",

    "set.title": "Settings",
    "set.lang": "Language",
    "set.langDesc": "Switching replaces all text and language-specific figures site-wide.",
    "set.theme": "Accent theme",
    "set.themeDesc": "Themes are driven by CSS variables and apply site-wide. The SOC terminal keeps its own palette.",
    "set.custom": "Custom accent",
    "set.preset.blue": "Deep blue",
    "set.preset.teal": "Teal",
    "set.preset.warm": "Warm orange",
    "set.preset.rose": "Rose",
    "set.current": "Current accent",

    "soc.placeholder": "Enter text to analyse, or pick a preset below…",
    "soc.analyze": "ANALYZE",
    "soc.presets": "Presets",
    "soc.report": "Threat intelligence report",
    "soc.decision": "DECISION",
    "soc.intent": "FINAL INTENT",
    "soc.risk": "RULE RISK SCORE",
    "soc.evidence": "Evidence chain (text observables)",
    "soc.noTags": "No evidence tags generated",
    "soc.source": "Source",
    "soc.intentLabel": "Intent",
    "soc.idle": "Select a preset to begin analysis",
    "soc.analyzing": "ANALYZING…",
    "soc.note": "No model is bundled in this page: inference in the real system runs on a Flask backend (RoBERTa + rule engine), while this site is a zero-dependency static page. What you see are six samples with their genuine outputs from the real model (confidence and evidence chain included) — not simulated data. Free-form input requires the local backend.",
    "soc.abstain": "Low confidence → routed to human review",
    "soc.reason": "ABSTAIN REASON",
    "soc.undetermined": "Source uncertain → quadrant undetermined",
    "soc.tagsNA": "No evidence chain emitted on abstain",

    "quad.source": "Source",
    "quad.intent": "Intent",
    "quad.sample": "Sample",
    "quad.click": "Click a quadrant to see a real sample",

    "bars.intent": "Intent F1",
    "bars.source": "Source F1",

    "feat.tech": "Implementation",
    "feat.setback": "Setback along the way",

    "role.mine": "My role",
    "role.ai": "AI's role",
    "role.todo": "Roadmap",
    "todo.wip": "In progress",
    "todo.plan": "Planned",

    "iter.before": "v1 (Jan 2026)",
    "iter.after": "v10 (Jul 2026)",
    "iter.timeline": "Version timeline",

    "eval.framework": "Evaluation framework",
    "eval.limits": "Known limitations",
    "eval.history": "Iteration history",

    "cmp.does": "What it does",
    "cmp.lacks": "What it lacks",
    "limits.known": "Known limitations",
    "limits.roadmap": "Improvement roadmap",

    "click.expand": "Click to expand",
    "detail.show": "View training details",
    "detail.hide": "Collapse",
  },
};

/* 全站语言状态 */
let LANG = localStorage.getItem("lang") || "zh";
/* 简历页语言（独立状态，不进 URL） */
let RESUME_LANG = localStorage.getItem("resumeLang") || "zh";

/** UI 字符串翻译 */
function t(key) {
  return (UI[LANG] && UI[LANG][key]) || key;
}

/** 取双语字段：{zh, en} → 当前语言的字符串 */
function L(obj, lang) {
  if (obj == null) return "";
  if (typeof obj === "string") return obj;
  return obj[lang || LANG] ?? obj.zh ?? "";
}

/** 切换全站语言 */
function setLang(lang) {
  LANG = lang;
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  render();
}

/** 切换简历页语言（页面内状态，不改变 URL） */
function setResumeLang(lang) {
  RESUME_LANG = lang;
  localStorage.setItem("resumeLang", lang);
  render();
}

document.documentElement.lang = LANG === "zh" ? "zh-CN" : "en";
