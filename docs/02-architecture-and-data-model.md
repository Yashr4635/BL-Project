# FlowPilot AI — System Architecture, Data Model & Computations

## 1. Prototype Technical Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons, Recharts
- **State & Persistence:** Centralized React Context (`AppStoreContext`) synchronized to `localStorage` (`flowpilot_demo_state_v1`) with an instant **Reset Demo Workspace** control
- **Simulation Engines:** Pure TypeScript modules (`src/lib/calculations.ts`, `src/lib/aiEngine.ts`) ensuring all KPIs, charts, leakage alerts, and allocation scores derive dynamically from one connected dataset

## 2. Multi-Tenant Data Architecture & Entity Relationships
Every operational entity is scoped by `orgId` (`Organization ID`). Key relational chains:
- `Organization (1)` ──< `Employees`, `Leads`, `Clients`, `Invoices`, `Projects`, `SupportTickets`, `AutomationRules`
- `Lead (1)` ──< `Conversations` ──< `Messages`
- `Lead (1)` ──(convert)──> `Client (1)` (retains `sourceLeadId`)
- `Client (1)` ──< `OnboardingTasks`, `Invoices` (──< `Payments`), `Projects` (──< `ProjectAssignments` >── `Employee`, `ProjectTasks`), `ClientFeedback`, `SupportTickets`
- `ActivityEvent` links back to `rootLeadId`, `clientId`, `projectId`, `invoiceId`, and `ticketId` to render an unbroken cross-department timeline.

### Production Multi-Tenancy & Security Considerations
In this prototype, workspace switching (`Nexora Digital` vs. `Kinetix Advisory`) and role switching (`Org Admin`, `Sales Employee`, `Project Manager`, `Finance Manager`, `Support Employee`) demonstrate UX boundaries in local state. **Frontend checks are not production security.** A production deployment must enforce:
- PostgreSQL (or equivalent relational DB) with `organization_id` foreign keys and Row-Level Security (RLS)
- Server-side OAuth/JWT authentication and server-enforced RBAC middleware blocking unauthorized financial endpoints

## 3. Centralized Business Computations (`src/lib/calculations.ts`)
All metrics handle zero denominators safely and format INR in `en-IN` notation (`₹1,20,000`):
- **Lead Conversion Rate:** `(Won / Eligible Leads) × 100`
- **Weighted Pipeline Forecast:** `Σ (Open Lead Value × Probability %)`
- **Total Invoiced / Collected / Outstanding:** `Outstanding = Total Invoiced − Collected Payments`. Unpaid advance retainers count toward `Total Invoiced` and `Outstanding`, while `Recognized Revenue` reflects paid advances and delivered/final milestone invoices.
- **Recognized Revenue, Expenses & Profit:** `Profit = Recognized Revenue − Total Expenses`; `Profit Margin = (Profit / Recognized Revenue) × 100`
- **Employee Utilization:** `(Σ Assigned Hours / Σ Weekly Capacity Hours) × 100`
- **Customer Satisfaction (CSAT):** `(Ratings ≥ 4 / Total Submitted Ratings) × 100`
- **ROI Calculator Default Assumptions (Illustrative Only):** 10 employees × 1 hr/day × 22 days = 220 hrs/mo × ₹250/hr = **₹55,000/mo** productivity value − ₹2,999 Professional plan = **₹52,001/mo** net benefit (**₹6,24,012/yr**).

## 4. UI/UX Design System & Accessibility
- **Brand Palette:** Deep Pine (`#142C29`) primary authority anchors, Warm Ivory (`#F6F5F0`) & Pure White (`#FFFFFF`) foundational surfaces, Fresh Lime (`#D4F5A5`) restrained signal accent, Supporting Teal (`#79BDA7`), and Muted Slate (`#64748B`).
- **Typography & Layout:** `Inter` with `tabular-nums` on financial figures, semantic landmarks, visible focus outlines, `prefers-reduced-motion` support, and task-specific layouts (split-pane inbox, master-detail clients/projects, ledger tables).

## 5. SEO & Indexing Strategy
- Public pages (`/`, `/product`, `/solutions`, `/pricing`) use semantic HTML, unique titles/descriptions, Open Graph metadata, `public/sitemap.xml`, and `public/robots.txt`.
- Authenticated/internal workspace routes (`/app/*`) inject `<meta name="robots" content="noindex, nofollow">` and are disallowed in `robots.txt`.
- *Production Note:* A commercial marketing site should use SSR/SSG (e.g., Next.js or prerendered routes) for immediate search crawler hydration.
