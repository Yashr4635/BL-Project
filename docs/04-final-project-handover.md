# FlowPilot AI — Final Project Handover & Technical Reference

**Document Purpose:** Master handover reference for preparing the formal project report, PowerPoint presentation, live panel demonstration, and Q&A defense. Every specification below reflects the implemented codebase in `/Users/apple/.gemini/antigravity/scratch/flowpilot-ai` and clearly distinguishes implemented prototype behavior from conceptual production architecture.

---

## 1. Complete Product Overview & Business Vision

- **Product Name:** FlowPilot AI
- **Product Category:** AI-powered Revenue Operations (RevOps) and Business Automation SaaS
- **Primary Tagline:** *Every lead. Every handoff. Nothing falls through.*
- **Secondary Tagline:** *From first conversation to final delivery.*
- **Positioning:** *Beyond CRM — one connected business operating platform.*
- **Core Problem Solved:** Small and medium service businesses routinely lose revenue across disconnected spreadsheets, personal email inboxes, standalone CRMs, accounting tools, project trackers, and ticketing systems. That fragmentation causes missed leads, slow follow-ups, duplicate data entry, incomplete handovers, delayed milestone invoicing, blind employee assignment, and siloed leadership reporting.
- **Commercial Vision:** A reusable, multi-tenant subscription SaaS platform configurable for IT agencies, digital marketing firms, management consultancies, and B2B service organizations—unifying lead acquisition, AI-assisted communication, onboarding, invoicing/accounting, smart workforce allocation, project delivery, customer feedback, support, and business intelligence.

---

## 2. All Implemented Website Pages & Application Modules

### Public Marketing & Onboarding Routes
| Route | Component | Purpose |
| :--- | :--- | :--- |
| `/` | `HomePage` | Flagship marketing homepage with interactive demo preview, problem comparison, lifecycle overview, 5 signature features, interactive ROI calculator, pricing preview, FAQ, and primary CTAs |
| `/product` | `ProductPage` | Detailed breakdown of FlowPilot AI's 6 architectural capabilities |
| `/solutions` | `SolutionsPage` | Multi-industry positioning with 1-click entry into Nexora Digital and Kinetix Advisory workspaces |
| `/pricing` | `PricingPage` | Membership tiers (`₹999` / `₹2,999` / `₹9,999`), 11-row feature comparison matrix, and ROI calculator |
| `/login` | `LoginPage` | Simulated sign-in form + 1-click *Enter Nexora Digital Demo* |
| `/signup` | `SignupPage` | Simulated company registration & plan selector (`/signup?plan=...`) |
| `/onboarding` | `OnboardingPage` | Adaptive workspace setup (industry template, city, previewed pipeline stages) launching a seeded tenant workspace |

### Internal SaaS Application Routes (`/app/*`)
Grouped in `AppShell` sidebar under **Workspace** (`Overview`), **Sales** (`Leads`, `AI Inbox`, `Clients`), **Operations** (`Finance`, `Projects`, `Support`), **Intelligence** (`Analytics`, `Automation`), and **Management** (`Team`, `Settings`):

| Route | Sidebar Label | Component |
| :--- | :--- | :--- |
| `/app/dashboard` | Overview / Autopilot (Business Autopilot) | `DashboardPage` |
| `/app/leads` | Leads | `LeadsPage` |
| `/app/inbox` | AI Inbox | `InboxPage` |
| `/app/clients` | Clients | `ClientsPage` |
| `/app/finance` | Finance | `FinancePage` |
| `/app/projects` | Projects | `ProjectsPage` |
| `/app/support` | Support | `SupportPage` |
| `/app/analytics` | Analytics | `AnalyticsPage` |
| `/app/automation` | Automation | `AutomationPage` |
| `/app/team` | Team | `TeamPage` |
| `/app/settings` | Settings | `SettingsPage` |

*(Unmatched routes redirect cleanly to `/`, and `/app` redirects to `/app/dashboard`.)*

---

## 3. Exact Features & Functionality Available in Each Module

- **Business Autopilot (`/app/dashboard`):**
  - Unified optional **Guided Business Walkthrough** (`flowpilot_guide_dismissed_v1`, dismissible with *Show Walkthrough Guide* toggle) highlighting the 6 action-oriented Crestline Interiors `₹1,20,000` milestones.
  - 4-card executive KPI strip (Leads & Conversion, Open Sales Pipeline & Expected Forecast, Role-gated Recognized Revenue / Margin, Active Projects & Team Workload) + 1 prominent recommended next action button.
  - Prioritized **Revenue Leakage Radar** (hiding overdue invoice alerts and rupee exposures from non-finance roles, and clarifying non-additive affected values) and **Pending AI Approvals** (expandable draft previews).
  - Recharts `BarChart` of Sales Value by Pipeline Stage and tabbed Recent Activity / Follow-ups panel.
- **Leads & Pipeline (`/app/leads`):**
  - Search by company/contact/email; filter by stage and source (`Website Form`, `Inbound Email`, `LinkedIn`, `Referral`, `Partner`).
  - Toggle between **Table View** and **Pipeline Kanban View**.
  - **New Enquiry** modal (`createLead`) that assigns an owner, computes an AI score, and auto-generates an AI Inbox thread + pending AI recommendation.
  - Slide-over **Lead Detail Drawer** showing AI qualification rationale, requirements, inline stage selector, follow-up date scheduler, connected `ActivityTimeline`, and **Convert Lead to Client**.
- **AI Communication Centre (`/app/inbox`):**
  - 3-pane workspace: Thread list | Message history & editable AI Reply Composer | Linked Lead/Client context card.
  - Supports reviewing/editing the simulated AI draft, clicking **Approve & Send Reply**, scheduling follow-ups, and converting the linked lead directly to a client.
- **Clients & Onboarding (`/app/clients`):**
  - Master-detail client directory showing onboarding completion percentages.
  - **7-Milestone Customer Passport** (`LifecycleStepper` `mode="passport"`) grouping the 13 underlying lifecycle stages into *1. Customer enquiry*, *2. Sales & communication*, *3. Client onboarding*, *4. Invoices & payments*, *5. Project execution*, *6. Final delivery*, and *7. Feedback & support*—explicitly distinguishing completed delivery from open ongoing support tickets (e.g., Kaveri Foods' open maintenance ticket shows `Ongoing Support Active` rather than falsely marking stage 7 complete).
  - Auto-transferred requirements from the converted lead, relationship manager info, and interactive **Onboarding Checklist** with live progress bar.
  - **Create Advance Invoice** modal (automatically hidden for already-delivered, advance-invoiced, or fully-invoiced clients), **Hand Off to Project** modal, linked client invoices, and connected `ActivityTimeline`.
- **Finance & Invoicing (`/app/finance`):**
  - Role-gated (`canViewFinance`). Unauthorized roles receive `<RestrictedAccessNotice />` with a 1-click switch back to Org Admin.
  - 5 accounting KPI cards separating *Total Invoiced*, *Payments Collected*, *Outstanding Balance*, *Recognized Revenue*, and *Net Profit & Margin*.
  - Status-filterable Invoice ledger, **Create Invoice** modal, **Record Payment** modal (full or partial via NEFT/RTGS, UPI, or Corporate Card), and **Operating Expenses** tab with **Log Expense** modal.
- **Projects & Smart Workforce Allocation (`/app/projects`):**
  - Master-detail project tracker showing contract budget, deadline, priority, interactive progress slider (`0–100%`), and clickable milestone tasks (`Todo → In Progress → Done`).
  - **Smart Workforce Allocation** listing top 3 recommended candidates with Fit Score, matched skills, open capacity, and **Confirm Assignment**, plus a **Manual Override** modal to assign any employee.
  - **Mark Project Delivered** (marks 100%, releases allocated hours, triggers automated feedback survey) and **Generate Remaining Balance Invoice** button for unbilled contract balance.
- **Support, Maintenance & Feedback (`/app/support`):**
  - KPI strip (Open Tickets, CSAT %, Pending Feedback Surveys).
  - **Support & Maintenance** tab: Log Support/Bug/Maintenance tickets by priority (`Low`, `Medium`, `High`, `Urgent`), view first-response SLA, and update status (`Open`, `In Progress`, `Resolved`).
  - **Client Feedback** tab: View submitted ratings/comments and **Simulate Client Rating** (1–5 stars + comment) for post-delivery survey requests.
- **Analytics & Business Intelligence (`/app/analytics`):**
  - Operational KPIs (Conversion Rate, Expected Pipeline Forecast, Team Workload, Customer Satisfaction displaying exact submitted response counts).
  - Recharts `BarChart` for Team Workload by Employee (`%`) and `PieChart` with `<Legend />` for **Lead Value by Source** (all captured open, won, and lost leads).
  - Role-restricted Financial Performance & Margin `BarChart` (`canViewFullFinancialAnalytics`) + full **Revenue Leakage Radar**.
- **AI Approvals & Automatic Business Rules (`/app/automation`):**
  - Tabbed layout separating daily **Pending AI Approvals** (default tab) from **Business Rules & Sales Stages**.
  - **Custom Sales Stages** editor (add/remove non-terminal stages per company) and Client Onboarding Checklist template viewer.
  - Toggleable **Automatic Business Rules** written in plain everyday business language.
- **Team & Roles (`/app/team`):**
  - Department-filterable employee directory showing seat consumption (`10 / 10`), skills, and weekly workload progress bars (`assignedHours / weeklyCapacityHours`).
  - Interactive 5-role demo switcher cards detailing permissions and finance access status.
- **Settings (`/app/settings`):**
  - Company Profile with technical `Organization ID` tucked inside a collapsible *Technical details* disclosure.
  - Admin-gated (`canManageSettings`) Subscription Plan switcher (`Starter`, `Professional`, `Enterprise`) that prevents incompatible downgrades when active employees exceed a plan's seat limit (e.g., blocking Nexora Digital's 10 staff from switching to the 3-seat Starter plan), plus **Platform Admin** multi-tenant overview modal.
  - **Reset Demo Workspace** action (protected by confirmation dialog) restoring initial `seedData.ts` state.

---

## 4. Five Signature Product Differentiators

1. **Revenue Leakage Radar (`src/lib/aiEngine.ts` + `LeakageRadarPanel.tsx`):** Computes live operational and financial risks across overdue invoices, idle leads (`≥ 48h`), stalled deals, stalled onboarding (`≥ 5 days`), at-risk projects, and high/urgent open tickets—displaying severity, financial exposure in INR, plain-English impact, and a direct navigation button.
2. **Intelligent Handoff Engine (`src/store/AppStoreContext.tsx` + `ActivityTimeline.tsx` + `LifecycleStepper.tsx`):** Transfers contacts, scope requirements, and linked IDs (`sourceLeadId` → `clientId` → `projectId` → `invoiceId` → `ticketId`) automatically without re-entry, rendering a unified cross-department timeline and a live 9-stage `Lead → Support` progress stepper.
3. **AI Action Centre (`AiActionQueue.tsx`):** Human-in-the-loop queue where simulated AI drafts and follow-up/payment recommendations require explicit employee review (approve, edit, or dismiss).
4. **Smart Workforce Allocation (`recommendEmployeesForProject` in `aiEngine.ts`):** Scores delivery candidates transparently using required skill match, available weekly hours, and experience, while supporting manual manager overrides.
5. **Adaptive Business Workflows (`AutomationPage.tsx`, `OnboardingPage.tsx`):** Stores pipeline stages, onboarding checklists, and automation rules per `Organization`, allowing distinct industries to operate on one shared SaaS codebase.

---

## 5. Complete End-to-End Crestline Interiors Demonstration Workflow

1. Incoming enquiry from **Aarav Mehta (Crestline Interiors)** for **Website Development** valued at **₹1,20,000** appears in **Leads** (`lead_nexora_flagship`) and **AI Inbox** (`conv_nexora_flagship`).
2. Simulated AI qualifies the lead at **94/100** (`75%` probability) and generates a pending email draft (`rec_nexora_flagship`).
3. Employee opens **AI Inbox**, optionally edits the draft, and clicks **Approve & Send Reply** (lead advances to `Contacted`, probability updates to `80%`, `ActivityEvent` logged).
4. Employee schedules a scoping follow-up via the date picker in Inbox or Lead Drawer.
5. Employee clicks **Convert Lead to Client** (`convertLeadToClient`): creates `Client` record with auto-transferred requirements and seeds 4 onboarding tasks; lead stage becomes `Won`.
6. In **Clients & Onboarding**, employee checks off the 4 onboarding tasks (`100%` complete) and clicks **Generate Advance Invoice** for **₹60,000** (`type: 'advance'`).
7. In **Finance**, Admin/Finance Manager records the **₹60,000** payment (`status: 'Paid'`, `recognized: true`, collected cash and recognized revenue update).
8. Back in **Clients**, employee clicks **Hand Off to Project** (`createProjectFromClient`): creates `Crestline Interiors Website Development` (`₹1,20,000` budget, required skills: `Website Development, React, UI/UX Design, SEO`).
9. In **Projects**, **Smart Workforce Allocation** ranks **Priya Sharma (84%)**, **Arjun Menon (60%)**, and **Sneha Patel (53%)**. Manager confirms assignment (`assignEmployeeToProject`), incrementing employee `assignedHours` and moving project status to `In Progress`.
10. Manager updates tasks/progress slider, then clicks **Mark Project Delivered**: project reaches `100%` (`Delivered`), allocated hours are released back to capacity, and an automated `Requested` CSAT survey is created in `feedbacks`.
11. Manager/Admin clicks **Generate Remaining ₹60,000 Invoice** (`type: 'final'`, `recognized: true`).
12. In **Support & Feedback**, presenter simulates the client submitting a **5-star** CSAT rating and logs/resolves a post-launch maintenance ticket.
13. **Command Centre** and **Analytics** reflect the updated conversion rate, `₹1,20,000` project revenue, utilization, and CSAT in real time.

---

## 6. Nexora Digital & Kinetix Advisory Workspace Details

| Attribute | Tenant 1: Nexora Digital (`org_nexora`) | Tenant 2: Kinetix Advisory (`org_kinetix`) |
| :--- | :--- | :--- |
| **Industry & City** | IT & Digital Agency · Mumbai | Management & Operations Consulting · Bengaluru |
| **Subscription Plan** | Professional (`₹2,999/mo`, 10-seat limit) | Enterprise (`₹9,999/mo`, 50-seat limit) |
| **Seeded Employees** | 10 (`Rohan Kulkarni`, `Ananya Iyer`, `Vikram Deshmukh`, `Meera Nair`, `Arjun Menon`, `Priya Sharma`, `Kabir Joshi`, `Sneha Patel`, `Devansh Rao`, `Neha Kapoor`) | 5 (`Siddharth Verma`, `Tara Bose`, `Nikhil Sinha`, `Rhea Dsouza`, `Karan Malhotra`) |
| **Pipeline Stages** | `New Enquiry → AI Qualified → Contacted → Proposal Sent → Won → Lost` | `Discovery → Diagnostic Scope → Retainer Proposed → Won → Lost` |
| **Onboarding Template** | 4 tasks (Signed SOW, Brand/Hosting access, Sitemap confirmation, 50% Advance invoice) | 3 tasks (Mutual NDA, ERP spreadsheet import, Stakeholder interviews) |
| **Seeded Records** | 6 leads (incl. Crestline `₹1,20,000`), 3 clients (`Kaveri Foods`, `Orbit EdTech`, `Aurelia Wellness`), 4 invoices (`₹4,10,000`), 3 payments (`₹2,95,000`), 4 expenses (`₹1,68,000`), 2 projects, 2 tickets, 1 feedback | 2 leads (`Apex Precision ₹4,50,000`, `Surya MedTech ₹3,20,000`), 1 client, 1 invoice (`₹1,60,000`), 1 payment (`₹1,60,000`), 1 expense (`₹62,000`), 1 project, 1 ticket, 1 feedback |

---

## 7. Exact Subscription Pricing & Membership Benefits

Defined in `SUBSCRIPTION_PLANS` ([src/lib/calculations.ts](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/src/lib/calculations.ts)):

- **Starter — ₹999/month (Up to 3 employees):** Centralized lead management, basic client directory, basic sales reporting, follow-up reminders, limited rule-based automation.
- **Professional *(Highlighted)* — ₹2,999/month (Up to 10 employees):** AI communication assistant, advanced lead qualification & scoring, client onboarding checklists, invoicing/payments/accounting, project delivery & smart allocation, customer support & feedback loops, advanced operational analytics.
- **Enterprise — ₹9,999/month (Up to 50 employees):** Advanced workflow automation, custom industry workflow templates, granular team roles & permissions, weighted revenue forecasting, consolidated business intelligence, extended AI action queues, priority support.

---

## 8. Technology Stack & Project Architecture

- **Core Stack (`package.json`):** React `^18.3.1`, TypeScript `~5.6.2`, Vite `^6.0.5`, Tailwind CSS `^3.4.17` (`postcss ^8.4.49`, `autoprefixer ^10.4.20`), React Router DOM `^6.28.0`, Lucide React `^0.468.0`, Recharts `^2.15.0`.
- **Architecture Pattern:** Single-page React application with separated public marketing shell (`PublicLayout`) and internal workspace shell (`AppShell`), backed by a centralized React Context + `useState` store (`AppStoreProvider`) and deterministic utility engines (`calculations.ts`, `aiEngine.ts`, `permissions.ts`, `formatters.ts`). No external APIs, paid SDKs, or backend servers are required.

---

## 9. Complete Data Architecture, Entities & Relationships

All domain types are defined in [src/types/domain.ts](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/src/types/domain.ts). Every operational record carries `orgId`:
- **Tenant & Org Structure:** `Organization`, `SubscriptionPlan`, `Employee` (`roleId`, `department`, `skills[]`, `weeklyCapacityHours`, `assignedHours`, `hourlyCostInr`, `experienceYears`).
- **Sales & Comms:** `Lead` (`convertedClientId?`), `Conversation` (`leadId?`, `clientId?`), `Message` (`conversationId`, `senderType: 'customer' | 'employee' | 'ai_draft'`), `FollowUp`.
- **Onboarding & Finance:** `Client` (`sourceLeadId?`, `relationshipManagerId`), `OnboardingTask` (`clientId`), `Invoice` (`clientId`, `projectId?`, `type: 'advance' | 'final' | 'standard'`, `recognized: boolean`), `Payment` (`invoiceId`), `Expense` (`projectId?`).
- **Delivery, Support & Governance:** `Project` (`clientId`, `sourceLeadId?`, `requiredSkills[]`, `finalInvoiceGenerated?`, `feedbackTriggered?`), `ProjectAssignment` (`projectId`, `employeeId`, `fitScore`, `isOverride`), `ProjectTask`, `SupportTicket` (`clientId`, `projectId?`), `ClientFeedback` (`clientId`, `projectId`), `AutomationRule`, `AIRecommendation`, `ActivityEvent` (`rootLeadId?`, `clientId?`, `projectId?`, `invoiceId?`, `ticketId?`).

---

## 10. AI Simulation Logic & Algorithms

Implemented deterministically without external LLM calls:
- **Lead Scoring (`createLead` in `AppStoreContext.tsx`):** Assigns initial score based on deal size (`>= ₹1,00,000` → `89`, `>= ₹50,000` → `78`, else `65`) and probability (`>= 85` → `70%`, else `50%`), generating a structured `aiQualificationSummary`. Pre-seeded flagship lead (`Crestline Interiors`) carries `aiScore: 94`, `probability: 75`.
- **Email Draft Generation (`generateSimulatedLeadReply` in `aiEngine.ts`):** Composes an organization-specific scoping reply referencing `contactName`, `companyName`, `requirements`, `estimatedValue` formatted in INR, and a 50% advance kickoff structure.
- **Human-in-the-Loop Action Queue (`AIRecommendation`):** Pending drafts and reminders stay queued until approved, edited, or dismissed by a user.

---

## 11. Smart Workforce Allocation Formula & Logic

Implemented in `recommendEmployeesForProject` ([src/lib/aiEngine.ts](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/src/lib/aiEngine.ts)):
1. **Candidate Filter:** Employees in `Delivery` department or holding at least one matching skill from `project.requiredSkills` (excluding already-assigned members in `ProjectsPage`).
2. **Weighted Scoring Formula:**
   - `skillRatio` = matched skills ÷ required skills (or `0.5` if none specified) → **55% weight** (`skillRatio * 55`)
   - `availabilityScore` = `max(0, 1 - (assignedHours / weeklyCapacityHours))` → **30% weight** (`availabilityScore * 30`)
   - `expScore` = `min(1, experienceYears / 7)` → **15% weight** (`expScore * 15`)
   - `fitScore` = clamped integer between `25` and `98`: `min(98, max(25, round(skillRatio * 55 + availabilityScore * 30 + expScore * 15)))`.
3. **Explainability & Override:** Outputs human-readable rationale (`Matches ... · Xh/wk open capacity · Y yrs exp`). Managers can accept the AI rank or use **Manual Override** (`isOverride: true`), which logs `Project Manager (Manual Override)` in the timeline.

---

## 12. Revenue Leakage Radar Logic

Implemented in `deriveRevenueLeakageAlerts` ([src/lib/aiEngine.ts](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/src/lib/aiEngine.ts)) across 5 deterministic rules, sorted `High` → `Medium` → `Low`:
1. **Overdue Invoice (`High`):** Any invoice with `status === 'Overdue'` and `outstanding > 0` → links to `/app/finance` with financial exposure = outstanding amount.
2. **Lead Follow-up / Stalled Deal (`High` if `>= ₹1,00,000`, else `Medium`):** Open unconverted leads with `hoursSinceLastTouch >= 48` (categorized `Stalled Deal` if `stage === 'Proposal Sent'`, else `Lead Follow-up`) → links to `/app/inbox`.
3. **Onboarding (`Medium`):** Clients with incomplete `OnboardingTask` items and `daysInOnboarding >= 5` → links to `/app/clients`.
4. **Project Risk (`High`):** Projects with `status === 'At Risk'` → links to `/app/projects` with exposure = `budgetInr`.
5. **Support SLA (`High` if `Urgent`, `Medium` if `High`):** Unresolved tickets (`status !== 'Resolved'`) with `Urgent` or `High` priority → links to `/app/support`.

---

## 13. User Roles & Access Permissions

Defined in `ROLE_DEFINITIONS` ([src/lib/permissions.ts](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/src/lib/permissions.ts)):
- **8 Conceptual Roles:** `org_admin`, `sales_employee`, `project_manager`, `finance_manager`, `sales_manager`, `team_member`, `support_employee`, `platform_super_admin`.
- **Interactive Topbar Switcher (`INTERACTIVE_SWITCH_ROLES`):** `Org Admin`, `Sales`, `Project Mgr`, `Finance`, `Support`.
- **Access Matrix Summary:**
  - `canViewFinance` & `canManageInvoices` & `canViewFullFinancialAnalytics`: **`true` only for `org_admin`, `finance_manager`, `platform_super_admin`**; **`false` for `sales_employee`, `project_manager`, `sales_manager`, `team_member`, `support_employee`**.
  - `canManageSettings` (subscription plan changes, Platform Super Admin view): **`true` only for `org_admin` and `platform_super_admin`**.
  - Direct visits to `/app/finance` as restricted roles render `<RestrictedAccessNotice />`; `/app/analytics` hides the financial breakdown chart; `/app/dashboard` masks the financial KPI card; `/app/clients` hides client invoices; `AppShell` global search omits invoices.

---

## 14. Financial Computations, Formulas & Verified Sample Results

Implemented in [src/lib/calculations.ts](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/src/lib/calculations.ts) with `safeDiv(n, d)` zero-denominator protection and `Intl.NumberFormat('en-IN')` currency formatting:
- **Lead Conversion Rate:** `(Won Leads / Eligible Non-Disqualified Leads) × 100`
- **Weighted Pipeline Forecast:** `Σ (Open Lead Value × Probability %)`
- **Total Invoiced / Collected / Outstanding:** `Outstanding = max(0, Total Invoiced − Collected Payments)`
- **Recognized Revenue:** Sum of `invoice.totalAmount` where `invoice.recognized === true` (unpaid advance invoices remain `recognized: false` until paid, keeping Invoiced, Collected, and Recognized distinct).
- **Profit & Margin:** `Profit = Recognized Revenue − Total Expenses`; `Profit Margin = (Profit / Recognized Revenue) × 100`
- **Employee Utilization:** `(Σ assignedHours / Σ weeklyCapacityHours) × 100`
- **CSAT:** `(Submitted Ratings ≥ 4 / Total Submitted Ratings) × 100`
- **SaaS MRR / ARR:** `MRR = Plan Monthly Price`; `ARR = MRR × 12`

**Verified Seeded Baseline Results (Node execution):**
- **ROI Calculator Default (`10` staff, `1` hr/day, `22` days, `₹250/hr`, `₹2,999` plan):** `220 hrs/mo` · `₹55,000` gross value · `₹52,001` net monthly benefit · `₹6,24,012` annual benefit (illustrative only).
- **Nexora Digital:** `33.3%` conversion · `₹4,55,000` open pipeline (`₹2,88,750` weighted) · `₹4,10,000` invoiced · `₹2,95,000` collected · `₹1,15,000` outstanding (`₹45,000` overdue) · `₹3,40,000` recognized revenue · `₹1,68,000` expenses · `₹1,72,000` profit (`50.6%` margin) · `56.5%` utilization · `100%` CSAT (`5/5`) · `₹2,999/mo` MRR.
- **Kinetix Advisory:** `50.0%` conversion · `₹4,50,000` open pipeline (`₹3,15,000` weighted) · `₹1,60,000` invoiced/collected/recognized · `₹62,000` expenses · `₹98,000` profit (`61.3%` margin) · `54.0%` utilization · `₹9,999/mo` MRR.

---

## 15. Analytics & Reporting Capabilities

- All KPI cards, Recharts charts (Pipeline Value by Stage, Employee Workload Utilization %, Pipeline Value by Lead Source PieChart with Legend, Financial Performance & Margin Breakdown), and Revenue Leakage signals derive reactively from `AppStoreContext` with zero hardcoded dashboard numbers.

---

## 16. SEO Implementation

- Base metadata & Open Graph tags in [index.html](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/index.html); dynamic per-route `document.title`, `meta[name="description"]`, and `meta[name="robots"]` via `RouteHeadManager` in [src/App.tsx](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/src/App.tsx).
- Public routes (`/`, `/product`, `/solutions`, `/pricing`) are listed in [public/sitemap.xml](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/public/sitemap.xml) and allowed in [public/robots.txt](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/public/robots.txt).
- Private/auth routes (`/app/*`, `/onboarding`, `/login`, `/signup`) are disallowed in `robots.txt` and tagged `noindex, nofollow` at runtime.

---

## 17. UI/UX Design System & Design Decisions

- **Palette:** Deep Pine (`#142C29`), Fresh Lime (`#D4F5A5`), Warm Ivory (`#F6F5F0`), Pure White (`#FFFFFF`), Muted Slate (`#64748B`), Supporting Teal (`#79BDA7`).
- **Typography:** `Inter` via Google Fonts (`400`, `500`, `600`, `700`) with `.tabular-nums`.
- **Component Restraint & Accessibility:** Reusable primitives (`Button`, `StatusBadge`, `Card` with custom-bg preservation, `StatCard`, `DetailDrawer`, `ModalDialog`, `EmptyState`, `RestrictedAccessNotice`, `ToastContainer`) in [Primitives.tsx](file:///Users/apple/.gemini/antigravity/scratch/flowpilot-ai/src/components/ui/Primitives.tsx) featuring `Escape`-key dialog dismissal, `aria-live="polite"` notifications, skip-to-main-content link, keyboard-navigable lead rows/cards, high-contrast Deep Pine sidebar labels, text-accompanied status badges, and `prefers-reduced-motion` support.

---

## 18. LocalStorage & Persistence Behavior

- State serializes to `localStorage` under `flowpilot_demo_state_v1` inside `AppStoreProvider` (`useEffect` on `db`).
- Refreshing any `/app/*` route preserves mutated leads, clients, invoices, payments, project allocations, tickets, and newly onboarded workspaces.
- Clicking **Reset Demo Workspace** (in the sidebar footer or `/app/settings`) restores `createSeedDatabase()` and overwrites `localStorage`.

---

## 19. Security Architecture Proposed for Production

- **Important:** Current role switching and workspace switching operate purely in client state for demonstration and are **not** security controls.
- **Proposed Production Controls:** Relational database (PostgreSQL) with `organization_id` foreign keys and Row-Level Security (RLS) policies; server-side OAuth2/JWT authentication; server-enforced RBAC middleware gating financial, billing, and admin API endpoints; encrypted secrets management; immutable server audit logs.

---

## 20. Implemented Functionality vs. Simulated Functionality

| Capability | Prototype Implementation | Production Requirement |
| :--- | :--- | :--- |
| Multi-tenant state & persistence | Client Context + `localStorage` | PostgreSQL + Tenant RLS |
| Auth & Role switching | Simulated login + Topbar switcher | SSO / JWT + Server RBAC |
| AI lead scoring & email drafts | Deterministic TypeScript rules | LLM API + guardrails + audit trail |
| Email send/receive & CSAT mail | Local state updates + toast logs | SMTP / Gmail / Outlook webhooks |
| Invoicing & SaaS billing | Local invoice/payment records | Razorpay / Stripe webhooks & GST APIs |
| Public site rendering | Client-side Vite SPA | SSR/SSG (e.g., Next.js) for SEO crawling |

---

## 21. Testing Completed & Testing Still Pending

- **Completed:**
  - `npm run build` (`tsc -b && vite build`) passed with exit code `0` after all Phase 4 refinements.
  - Programmatic Node + `esbuild` verification passed for `computeRoiProjection`, `safeDiv`, `computeOrgMetrics` (empty org, Nexora Digital, Kinetix Advisory), `deriveRevenueLeakageAlerts`, `recommendEmployeesForProject`, and `getRoleDefinition`.
- **Pending (Manual Browser Verification):**
  - Automated Chrome DevTools testing could not run because `DevToolsActivePort` was absent on the host. Live visual layout, responsiveness, Recharts rendering, and click-through persistence in a real browser remain to be checked manually via `npm run dev`.

---

## 22. Known Limitations

1. Browser UI pass not yet executed automatically via Chrome DevTools.
2. Bundle chunk warning on `vite build` (`~848 kB` JS bundle including Recharts + Lucide) — acceptable for local demo; production would add route-level `React.lazy()` code splitting.
3. No real external API persistence across different browsers/devices (state is local to one browser's `localStorage`).
4. Platform Super Admin is a lightweight overview modal in Settings rather than a standalone multi-page operator portal.

---

## 23. Future Production Implementation Roadmap

1. **Backend & Tenant Isolation:** PostgreSQL schema + Prisma/Drizzle + Row-Level Security + JWT/OAuth auth.
2. **Real Communications & Payments:** Gmail/Outlook IMAP/webhook sync, Razorpay/Stripe subscription + invoice payment links, and GST-compliant PDF invoice generation.
3. **LLM & Event Workers:** Queue-backed AI drafting/scoring service with PII redaction, token budgets, and scheduled background jobs for Leakage Radar notifications.
4. **SSR Marketing & Observability:** Prerender/Next.js public pages, automated Playwright E2E + unit test suite, and error/APM monitoring.

---

## 24. Exact Step-by-Step Live Demonstration Instructions

1. Start locally:
   ```bash
   cd /Users/apple/.gemini/antigravity/scratch/flowpilot-ai
   npm run dev
   ```
2. Open `http://localhost:5173/`. Walk through Hero preview, ROI Calculator (`220 hrs`, `₹55,000`, `₹52,001`, `₹6,24,012`), and `/pricing` (`₹999` / `₹2,999` / `₹9,999`).
3. Click **Explore Live Demo** → lands in **Nexora Digital** Command Centre (`/app/dashboard`). Highlight **Revenue Leakage Radar** and **AI Action Centre**.
4. Open `/app/inbox` → review **Crestline Interiors (`₹1,20,000`)** → edit/click **Approve & Send Reply** → schedule follow-up → click **Convert Lead to Client**.
5. On `/app/clients` → check off all 4 onboarding tasks → click **Generate Advance Invoice** (`₹60,000`) → open `/app/finance` and **Record Payment** (`₹60,000`).
6. Return to `/app/clients` → click **Hand Off to Project** → on `/app/projects`, confirm **Smart Workforce Allocation** candidate → update progress → click **Mark Project Delivered** → click **Generate Remaining ₹60,000 Invoice**.
7. Open `/app/support` → **Client Feedback** tab → **Simulate Client Rating** (5★) → log/update a maintenance ticket.
8. Open `/app/analytics` to show updated metrics → switch **Workspace** to **Kinetix Advisory** → switch **Role** to **Sales** and visit `/app/finance` to show restricted access → click **Reset Demo Workspace**.

---

## 25. Requirement Coverage Matrix (Original Mentor Assignment)

| Mentor Requirement | Implementation Location | Verification Status |
| :--- | :--- | :--- |
| Reusable multi-industry SaaS | `src/data/seedData.ts`, `OnboardingPage.tsx` | Implemented (UI not browser-tested) |
| Lead generation & centralized management | `LeadsPage.tsx`, `AppStoreContext.tsx` | Implemented (UI not browser-tested) |
| AI email communication & follow-ups | `InboxPage.tsx`, `aiEngine.ts` | Simulated & Implemented (UI not browser-tested) |
| Client onboarding & intelligent handoffs | `ClientsPage.tsx`, `ActivityTimeline.tsx` | Implemented (UI not browser-tested) |
| Invoicing, accounting & restricted analytics | `FinancePage.tsx`, `AnalyticsPage.tsx`, `permissions.ts` | Implemented & Logic-tested (UI not browser-tested) |
| Project assignment & Smart Allocation | `ProjectsPage.tsx`, `recommendEmployeesForProject` | Simulated & Logic-tested (UI not browser-tested) |
| Employee management & permissions | `TeamPage.tsx`, `ROLE_DEFINITIONS` | Implemented & Logic-tested |
| Delivery, support, bugs & automated feedback | `ProjectsPage.tsx`, `SupportPage.tsx` | Implemented & Simulated (UI not browser-tested) |
| Public site, CTAs, Pricing, Onboarding & ROI | `HomePage.tsx`, `PricingPage.tsx`, `RoiCalculator.tsx` | Implemented & Calculation-tested (UI not browser-tested) |
| 5 Signature Differentiators | `LeakageRadarPanel`, `AiActionQueue`, `ProjectsPage`, `AutomationPage`, `ActivityTimeline` | Implemented & Logic-tested |
| Multi-tenant data model & SEO | `domain.ts`, `index.html`, `robots.txt`, `sitemap.xml`, `docs/01–04` | Implemented & Documented |
