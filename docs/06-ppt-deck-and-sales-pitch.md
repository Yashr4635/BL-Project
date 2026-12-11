# FlowPilot AI — 12-Slide PowerPoint Deck & Founder Sales Pitch

**Presentation Goal:** Sell **FlowPilot AI** to a non-technical buyer/panel as a commercial SaaS product—focusing on revenue saved, manual work eliminated, and clarity across departments.

---

### Slide 1 — Title & Positioning
- **Headline:** FlowPilot AI — *Every lead. Every handoff. Nothing falls through.*
- **Subhead:** Beyond CRM — One Connected Sales & Business Management Platform
- **Speaker Script:** "Imagine winning a ₹1,20,000 customer project, only for your delivery team to ask 'What did sales promise?', finance to forget the advance invoice, and support to miss a follow-up. FlowPilot AI solves that in one platform."

### Slide 2 — The Business Problem (Why Tools Fail Today)
- **Visual:** Split comparison (6–8 disconnected tools vs. 1 platform)
- **Bullets:**
  - Leads sit in spreadsheets; replies get delayed in personal inboxes
  - Teams re-enter the same customer info across sales, finance, and delivery
  - Late milestone invoices and unmonitored overdue cash hurt cashflow
  - Managers assign projects blindly without knowing team workload
- **Speaker Script:** "Companies don't lose customers because they lack tools—they lose them in the gaps *between* tools."

### Slide 3 — Introducing FlowPilot AI (Target Audience)
- **Visual:** Homepage hero preview (`http://localhost:5173/`)
- **Bullets:**
  - Built for IT & digital agencies, consultancies, creative firms, and B2B service teams
  - Multi-company & multi-industry SaaS — not hardcoded for one business
  - Connects Leads, AI Inbox, Onboarding, Invoicing, Projects, Support, and Reports

### Slide 4 — End-to-End Business Lifecycle
- **Visual:** Paste **Diagram 1** from `05-diagrams-and-visual-architecture.md`
- **Bullets:**
  - Customer Enquiry → AI Reply → Client Onboarding → Advance Invoice → Smart Team Assignment → Delivery → Final Invoice → CSAT Feedback → Support
  - **7-Milestone Customer Passport** tracks every customer in one screen

### Slide 5 — Five Signature Features Beyond a Normal CRM
- **Visual:** 5 clean icon callouts
  1. **Revenue Leakage Radar:** Spots idle leads, stalled deals, overdue invoices, and at-risk projects
  2. **Intelligent Handoff Engine + Customer Passport:** Zero duplicate data entry across departments
  3. **AI Action Centre:** Drafts replies and reminders—humans always review before sending
  4. **Smart Team Assignment:** Ranks staff by skills (`55%`), open weekly hours (`30%`), and experience (`15%`)
  5. **Adaptive Business Workflows:** Custom sales stages and automatic business rules per industry

### Slide 6 — Live Product Demo: Crestline Interiors (₹1,20,000 Journey)
- **Visual:** Live browser walkthrough on `http://localhost:5173/` (or Diagram 2)
- **Demo Highlights:**
  - Open **Crestline Interiors (`₹1,20,000`)** → edit & approve AI reply → convert to Client
  - Complete onboarding → generate **₹60,000 Advance Invoice** → record payment
  - Hand off to Project → confirm **Priya Sharma (84%)** via Smart Team Assignment → mark **Delivered** → generate **₹60,000 Final Invoice** → simulate 5★ CSAT & support ticket

### Slide 7 — Multi-Company & Role-Based Governance
- **Bullets:**
  - Live tenant switch: **Nexora Digital** (IT Agency, 6 stages) ↔ **Kinetix Advisory** (Consulting, 5 stages)
  - Role switch: **Company Admin** sees everything; **Sales / Project Mgr / Support** cannot view Finance ledgers, profit margins, or overdue rupee exposures

### Slide 8 — Financial Clarity & Honest Accounting
- **Bullets:**
  - Separates **Total Invoiced** (`₹4,10,000`), **Payments Collected** (`₹2,95,000`), **Outstanding Balance** (`₹1,15,000`), and **Recognized Revenue** (`₹3,40,000`)
  - Unpaid advance invoices never artificially inflate recognized profit (`50.6%` margin on Nexora Digital)
  - Live charts update immediately after every invoice, payment, and delivery

### Slide 9 — Membership Plans & Pricing
- **Visual:** 3-tier pricing table
  - **Starter — ₹999/month:** Up to 3 employees (Lead capture, basic clients, reminders)
  - **Professional — ₹2,999/month *(Featured)*:** Up to 10 employees (AI Inbox, onboarding, invoicing, projects, smart assignment, support, analytics)
  - **Enterprise — ₹9,999/month:** Up to 50 employees (Custom industry templates, granular permissions, forecasting, priority support)
- **Note:** System automatically prevents downgrades that violate active employee seat limits (e.g., 10 staff cannot downgrade to 3-seat Starter).

### Slide 10 — Commercial Value & ROI Pitch (Why Buy FlowPilot AI?)
- **Visual:** ROI Calculator (`220 hrs/mo`, `₹55,000` gross value, `₹52,001/mo` net benefit, `₹6,24,012/yr` — *illustrative productivity estimate*)
- **Sales Pitch Talking Point (Addressing Value vs. Cost):**
  - "Whether a company pays ₹2,999/month for a 10-person team or invests at enterprise scale, the buying logic is identical: saving just 1 hour/day across 10 staff reclaims 220 hours/month (₹55,000 in capacity)—plus catching a single ₹45,000 overdue invoice or preventing one ₹1,20,000 dropped enquiry pays for the platform many times over."

### Slide 11 — Architecture, SEO & Prototype Boundaries
- **Visual:** Paste **Diagram 3** (System Architecture) + **Diagram 4** (ER Diagram)
- **Honest Scope:**
  - Prototype runs on React + TypeScript + Vite + `localStorage` (simulated AI, email, payments, and auth)
  - Production roadmap: PostgreSQL with Row-Level Security, server JWT/RBAC, LLM API with guardrails, Gmail/Outlook sync, Razorpay/Stripe webhooks, and SSR public marketing pages (`robots.txt` blocks `/app/`).

### Slide 12 — Summary & Call to Action
- **Headline:** *Every lead. Every handoff. Nothing falls through.*
- **Bullets:** Easy for non-technical teams · Built for multiple industries · Ready for Q&A and live testing at `http://localhost:5173/`.
