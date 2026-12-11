<div align="center">
  <img src="docs/screenshots/logo.png" alt="FlowPilot AI" width="240" />

  <h3>Every lead. Every handoff. Nothing falls through.</h3>
  <p>
    <strong>Beyond CRM — one connected business operating platform</strong> uniting lead capture, AI-assisted replies, client onboarding, milestone invoicing, explainable employee allocation, project delivery, customer feedback, and support.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18.3-142C29?style=flat-square&logo=react" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5.6-1E3F3B?style=flat-square&logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-6.0-142C29?style=flat-square&logo=vite" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-79BDA7?style=flat-square&logo=tailwindcss&logoColor=142C29" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Multi--Tenant-SaaS_Prototype-D4F5A5?style=flat-square&labelColor=142C29" alt="Multi-Tenant SaaS" />
  </p>

  <p>
    <a href="#live-interface-gallery">Interface Gallery</a> •
    <a href="#signature-capabilities">Signature Features</a> •
    <a href="#crestline-interiors-walkthrough-120000">Live Walkthrough</a> •
    <a href="#documentation-suite">Full 14-Page Documentation</a> •
    <a href="#run-locally">Run Locally</a>
  </p>
</div>

---

## Why FlowPilot AI?

Service agencies, consultancies, and SMBs rarely fail because their teams lack talent—they lose revenue in the gaps between disconnected spreadsheets, personal email threads, standalone invoicing tools, and isolated project boards.

| Without FlowPilot AI | With FlowPilot AI |
| :--- | :--- |
| Enquiries sit idle in personal inboxes | **Centralized Leads & AI Inbox** scores incoming intent and prepares human-reviewed reply drafts |
| Client details re-typed manually across teams | **Intelligent Handoff Engine** carries requirements from Lead → Client → Invoice → Project → Support |
| Unmonitored overdue invoices and stalled approvals | **Revenue Leakage Radar** highlights risks with plain-language explanations and 1-click drill-downs |
| Blind staff assignment causing bottlenecks | **Smart Workforce Allocation** ranks specialists using transparent skill, capacity, and experience weights |
| Delivery mixed up with ongoing maintenance tickets | **Customer Passport** tracks 7 lifecycle milestones and separates completed delivery from active support |

---

## Live Interface Gallery

All screenshots below are captured directly from the running **FlowPilot AI** application (`Deep Pine #142C29` · `Fresh Lime #D4F5A5` · `Warm Ivory #F6F5F0` · `Supporting Teal #79BDA7`).

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/home.png" alt="FlowPilot AI Public Homepage" />
      <br />
      <strong>Public Homepage (<code>/</code>)</strong> — Value proposition, live Crestline handoff preview, and interactive demo entry
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/dashboard.png" alt="Business Autopilot Dashboard" />
      <br />
      <strong>Business Autopilot (<code>/app/dashboard</code>)</strong> — Guided walkthrough, Revenue Leakage Radar, and AI Action Centre
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/leads.png" alt="Leads and Pipeline" />
      <br />
      <strong>Leads &amp; Pipeline (<code>/app/leads</code>)</strong> — Table/Kanban views, rule-based AI scoring (<code>94/100</code>), and client conversion
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/clients.png" alt="Clients and Customer Passport" />
      <br />
      <strong>Customer Passport (<code>/app/clients</code>)</strong> — 7-milestone lifecycle view separating delivered builds from active support
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/projects.png" alt="Projects and Smart Workforce Allocation" />
      <br />
      <strong>Projects &amp; Team Match (<code>/app/projects</code>)</strong> — Explainable allocation ranking, milestones, and final delivery controls
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/finance.png" alt="Finance and Invoicing" />
      <br />
      <strong>Finance &amp; Accounting (<code>/app/finance</code>)</strong> — Role-restricted ledger separating invoiced, collected, recognized &amp; profit
    </td>
  </tr>
</table>

---

## End-to-End Lifecycle & Data Architecture

<p align="center">
  <img src="docs/screenshots/workflow.png" alt="FlowPilot AI 13-Stage Business Workflow" width="100%" />
</p>

Every record carries a tenant `orgId` foreign key across React Context and browser `localStorage` (`flowpilot_workspace_state_v1`), ensuring a converted lead retains traceable links across clients, invoices, projects, feedback, and support tickets:

<p align="center">
  <img src="docs/screenshots/erd.png" alt="Multi-Tenant Entity Relationship Diagram" width="100%" />
</p>

---

## Signature Capabilities

1. **Business Autopilot (`/app/dashboard`):** Combines executive KPIs, an optional dismissible guided walkthrough, pending AI approvals, and prioritized risk alerts into one calm daily command desk.
2. **Revenue Leakage Radar (`deriveRevenueLeakageAlerts`):** Automatically detects overdue invoices, enquiries idle `>= 48h`, stalled onboarding (`>= 5 days`), `At Risk` projects, and high/urgent support tickets—hiding financial rupee exposures from unauthorized non-finance roles.
3. **Intelligent Handoff Engine & Customer Passport:** Automatically seeds onboarding checklists on conversion, transfers scope to project delivery, and maps 13 backend lifecycle states onto 7 clear visual milestones.
4. **AI Action Centre (`/app/inbox` & `/app/automation`):** Enforces a human-in-the-loop review gate so employees edit, approve, reject, or dismiss simulated AI email drafts and reminders before any action logs.
5. **Smart Workforce Allocation (`recommendEmployeesForProject`):** Ranks eligible delivery employees transparently without black-box guesses:
   $$\text{Suitability Score} = 0.55 \times \text{Skill Match} + 0.30 \times \text{Available Capacity} + 0.15 \times \text{Experience} \quad (\text{clamped } 25\text{–}98\%)$$
   Managers can accept recommended assignments (automatically updating weekly `assignedHours`) or apply a **Manual Override**.
6. **Adaptive Business Workflows:** Companies customize their own sales pipeline stages, onboarding checklists, and plain-language automation rules.

---

## Crestline Interiors Walkthrough (`₹1,20,000`)

The default demo workspace (**Nexora Digital** — Mumbai IT & Digital Agency, 10 staff, Professional Plan `₹2,999/mo`) demonstrates a complete connected engagement out of the box:

1. **Enquiry & AI Qualification (`/app/leads`):** Aarav Mehta (**Crestline Interiors**) requests custom website development (`₹1,20,000`, `94/100` score).
2. **Human-Reviewed Reply (`/app/inbox`):** Review/edit the simulated AI email proposal, approve dispatch, and schedule a follow-up.
3. **Client Conversion & Onboarding (`/app/clients`):** Convert Crestline Interiors to auto-transfer requirements and complete the 4 onboarding tasks.
4. **Advance Milestone & Payment (`/app/clients` → `/app/finance`):** Generate the **₹60,000 advance invoice** (guarded against duplicates) and record payment via NEFT/UPI/Card.
5. **Team Match & Delivery (`/app/projects`):** Hand off to a project, assign recommended developers, progress tasks, and click **Mark Project Delivered** (releasing allocated staff hours).
6. **Final Settlement, CSAT & Support (`/app/projects` → `/app/support`):** Issue the remaining **₹60,000 final invoice**, record a 5-star feedback survey response, log a maintenance ticket, and inspect live totals in **Analytics**.

> **Multi-Tenant & Access Controls:** Switch organizations in the sidebar to **Kinetix Advisory** (Bengaluru consulting tenant on Enterprise) or switch active demo roles in the top bar (**Company Admin**, **Sales Employee**, **Project Manager**, **Finance Manager**, **Support Employee**) to verify billing access boundaries.

---

## Subscription Plans & ROI Model

| Plan | Monthly Price | Employee Limit | Included Capabilities |
| :--- | :---: | :---: | :--- |
| **Starter** | **₹999/mo** | Up to 3 seats | Centralized lead capture, client directory, basic sales reporting, follow-ups, limited rules |
| **Professional** *(Featured)* | **₹2,999/mo** | Up to 10 seats | AI inbox assistant, lead scoring, onboarding checklists, invoicing & accounting, projects & smart allocation, support & CSAT, advanced analytics |
| **Enterprise** | **₹9,999/mo** | Up to 50 seats | Custom industry templates, granular role permissions, weighted forecasting, consolidated BI, extended AI queues, priority support |

*(Plan downgrades below current active employee count are blocked automatically inside Settings—for example, Nexora Digital's 10 employees cannot switch down to the 3-seat Starter tier.)*

- **Interactive Productivity ROI Calculator (`/` & `/pricing`):** Defaults (`10` staff × `1 hr/day` × `22 working days` × `₹250/hr` vs `₹2,999/mo`) compute **`220 hrs/mo` reclaimed (`₹55,000` gross capacity value, `₹52,001/mo` net, `₹6,24,012/yr` illustrative estimate)**—explicitly presented as productivity capacity rather than guaranteed cash savings.

---

## Documentation Suite

Complete submission-ready documentation lives inside [`docs/`](docs/):

- [**FlowPilot_AI_Final_Project_Documentation.pdf**](docs/FlowPilot_AI_Final_Project_Documentation.pdf) — Complete 14-page formal A4 specification (Cover, TOC, Scope, Stakeholders, Competitors, UI/UX, Screenshots, Lifecycle, ERD, Rules, Formulas, Permissions & Acceptance Criteria)
- [**FlowPilot_AI_Final_Project_Documentation.docx**](docs/FlowPilot_AI_Final_Project_Documentation.docx) — Editable Word version matching all 14 pages
- [`01-product-and-business-model.md`](docs/01-product-and-business-model.md) — Executive summary, problem & pricing
- [`02-architecture-and-data-model.md`](docs/02-architecture-and-data-model.md) — Tech stack, entities & formulas
- [`03-demo-walkthrough-and-limitations.md`](docs/03-demo-walkthrough-and-limitations.md) — Step-by-step live panel script
- [`04-final-project-handover.md`](docs/04-final-project-handover.md) — Comprehensive engineering handover
- [`05-diagrams-and-visual-architecture.md`](docs/05-diagrams-and-visual-architecture.md) — Mermaid flowcharts & ERDs
- [`06-ppt-deck-and-sales-pitch.md`](docs/06-ppt-deck-and-sales-pitch.md) — Presentation deck outline & commercial pitch
- [`07-panel-qa-prep.md`](docs/07-panel-qa-prep.md) — Panel Q&A preparation guide

---

## Run Locally

### Prerequisites
- Node.js `18+` and `npm`

### Commands

```bash
git clone https://github.com/Yashr4635/flowpilot-ai.git
cd flowpilot-ai
npm install
npm run dev
```

Verify TypeScript & production bundle:

```bash
npm run build
```

---

## Prototype Boundaries

FlowPilot AI is built as an interactive commercial SaaS demonstration without external paid API dependencies:
- **Implemented Client-Side:** Deterministic business metrics (`safeDiv`), separated invoiced/collected/recognized accounting math, Leakage Radar rules, Smart Workforce Allocation scoring, duplicate-action & seat-limit guards, role visibility switching, and `localStorage` persistence (`Reset Demo Workspace` restores initial seed state cleanly).
- **Simulated Locally:** AI email drafting/qualification, email sending, payment gateway recording, trial registration/checkout, and role-based UI views (a production deployment requires backend JWT auth, server-side RBAC, PostgreSQL tenant Row-Level Security, SMTP/email APIs, and Razorpay/Stripe webhooks).
