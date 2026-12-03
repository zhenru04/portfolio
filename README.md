# Security Portfolio — Zhenru Yan (Bella)

网络安全硕士（悉尼大学，2027 届）· 安全测试与 AI 安全。
MSc Cybersecurity (University of Sydney, class of 2027) · Security Testing & AI Security.

做渗透测试与移动应用逆向，也做 Agent 攻防评估、AI 内容投毒检测和大模型安全护栏。七个项目，从找到问题、复现取证，到讲清风险、推动整改。

Penetration testing and mobile reverse engineering, plus agent security assessment, AI content-poisoning detection and LLM guardrails. Seven projects that run from finding and reproducing a problem to explaining the risk and driving the fix.

## 查看方式 / How to view

- **在线 / Online**：GitHub Pages（若已启用 / if enabled）
- **本地 / Local**：下载后双击 `index.html`。零依赖、零构建、纯静态，`file://` 直接打开，断网可用。
  Download and double-click `index.html` — zero dependencies, no build step, fully static, works offline over `file://`.

每个项目都有「介绍页」和「放映模式」：放映中按 `←` `→` 翻页，双击跳过打字动画，右上角可切换中英文。
Each project has an overview page and a step-by-step presentation mode: use `←` `→` to navigate, double-click to skip the typing animation, and switch Chinese / English from the top bar.

## 项目 / Projects

| # | 项目 | Project | 关键成果 / Headline |
|---|------|---------|---------------------|
| 01 | LLM Agent 安全攻防评估 | LLM Agent Security Assessment | 三层部署形态 · 记忆投毒实测 · 提示词防护 vs 工具端能力授权 / Three deployment layers · measured memory poisoning · prompt defense vs tool-side capability grants |
| 02 | Self-Healing Honeypot | Self-Healing Honeypot | Ethereum Hackathon @ Sydney 2026 · HSK Chain 赛道三等奖 / HSK Chain Track Third Prize · 产品负责人 / Product Lead |
| 03 | 安全测试实践：渗透测试与 Android 逆向 | Security Testing: Pentest & Android RE | 四层黑盒渗透 · 15 项漏洞（严重 1 / 高危 8 / 中危 6）/ 15 findings (1 critical / 8 high / 6 medium) · Android 三层静态逆向 |
| 04 | AI 内容投毒检测 | AI Content Poisoning Detection | Intent F1 99.1% · Source F1 93.3%（5-fold CV, n=2,241）· [repo](https://github.com/zhenru04/ai-content-poisoning-detector) |
| 05 | 越狱攻击分类学与双系统防御 | Jailbreak Taxonomy & Dual-System Defense | 四类攻击路径 · JailbreakHub 覆盖率 98% / 98% coverage |
| 06 | AI 心理安全纵深防御框架 | AI Psychological Safety Defense-in-Depth | 双案实证 · 长时程护栏衰减 · 四层梯度干预 · 24 篇引用 / 24 references |
| 07 | 对话记忆可视化手册 | Conversation Memory Viewer | 单文件 HTML · v1→v12 · 1,400 万字实测 / 14M characters tested |

## 版权 / Copyright

© 2025–2026 Zhenru Yan. All rights reserved.
本仓库内容（含文案、图表、研究叙述与设计）仅供浏览，未经授权不得复制、改编或用于其他用途。
All content in this repository (text, figures, research narratives, and design) is provided for viewing only and may not be reproduced, adapted, or reused without permission.

自愈蜜罐为三人团队项目，后端与合约代码见团队仓库 [AshleyZ720/Self-Healing-Honeypot](https://github.com/AshleyZ720/Self-Healing-Honeypot)。
Self-Healing Honeypot is a three-person team project; backend and contract code live in the team repository linked above.
