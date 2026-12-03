# Security Portfolio — Zhenru Yan (Bella)

网络安全硕士（悉尼大学，2027 届）· 安全测试与 AI 安全。
MSc Cybersecurity (University of Sydney, class of 2027) · Security Testing & AI Security.

我的方向是安全测试与 AI 安全。传统方向上我做渗透测试和逆向；同一套方法，我用在新的对象上：Agent、大模型产品和内容平台。七个项目面向三类客户：要上线系统的甲方、运营 AI 产品和内容的平台，以及个体用户。

I work in security testing and AI security. On the traditional side I do penetration testing and reverse engineering; I apply the same method to new targets: agents, LLM products and content platforms. Seven projects serve three kinds of client: organisations about to ship a system, platforms that run AI products and content, and individual users.

## 查看方式 / How to view

- **在线 / Online**：https://zhenru04.github.io/portfolio/
- **本地 / Local**：下载后双击 `index.html`。零依赖、零构建、纯静态，`file://` 直接打开，断网可用。
  Download and double-click `index.html` — zero dependencies, no build step, fully static, works offline over `file://`.

每个项目都有「介绍页」和「放映模式」：放映中按 `←` `→` 翻页，双击跳过打字动画，右上角可切换中英文。
Each project has an overview page and a step-by-step presentation mode: use `←` `→` to navigate, double-click to skip the typing animation, and switch Chinese / English from the top bar.

## 项目 / Projects

| # | 项目 | Project | 一句话 / In one line |
|---|------|---------|---------------------|
| 01 | LLM Agent 安全评估 | LLM Agent Security Assessment | 自建靶场 + 两个公开靶场，比较提示词防护与工具调用鉴权；记忆投毒打穿无防护 Agent / Self-built lab + two public labs; prompt defense vs tool-call authorization; memory poisoning broke the undefended agent |
| 02 | Self-Healing Honeypot | Self-Healing Honeypot | 付费攻击 AI 财务助手的靶场，攻破自动补策略 · Ethereum Hackathon @ Sydney 2026 HSK Chain 赛道三等奖 / pay-to-attack arena that patches itself after every breach · third prize |
| 03 | 渗透测试与 Android 逆向 CTF（课程实践） | Penetration Test & Android RE CTF (coursework) | 教学靶机无凭据黑盒渗透，15 项发现 · 五道逆向题思路 / 15 findings on a teaching target · five RE write-ups |
| 04 | AI 生成评论与刷评检测 | AI-Generated Review & Astroturfing Detection | 来源 × 意图双头模型，2,241 条自建数据，留一生成器评估 · [repo](https://github.com/zhenru04/ai-content-poisoning-detector) / source × intent dual-head model, leave-one-generator-out evaluation |
| 05 | 越狱攻击分类与双系统防御 | Jailbreak Taxonomy & Dual-System Defense | 四类攻击机制，JailbreakHub 抽样 50 条覆盖 49 · 红线 / 灰区分开处置（分析与设计）/ four mechanisms, 49 of 50 covered · red line / gray zone split (analysis & design) |
| 06 | AI 心理安全分级干预框架 | Graduated Intervention for AI Psychological Safety | 两起公开案例 · 护栏衰减 · 四级干预 · 模型侧漂移监控（分析与设计）/ two public cases · guardrail decay · four tiers · model-side drift monitoring (analysis & design) |
| 07 | 对话记忆手册 | Conversation Memory Viewer | 单文件 HTML，本地可读可搜可收藏 · v1→v12 / single HTML file, local read / search / bookmark |

## 版权 / Copyright

© 2025–2026 Zhenru Yan. All rights reserved.
本仓库内容（含文案、图表、研究叙述与设计）仅供浏览，未经授权不得复制、改编或用于其他用途。
All content in this repository (text, figures, research narratives, and design) is provided for viewing only and may not be reproduced, adapted, or reused without permission.

自愈蜜罐为三人团队项目，后端与合约代码见团队仓库 [AshleyZ720/Self-Healing-Honeypot](https://github.com/AshleyZ720/Self-Healing-Honeypot)。
Self-Healing Honeypot is a three-person team project; backend and contract code live in the team repository linked above.
