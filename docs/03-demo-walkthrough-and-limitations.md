# FlowPilot AI — Panel Demo Walkthrough & Prototype Boundaries

## 1. Live Panel Walkthrough (Nexora Digital — ₹1,20,000 Scenario)
Primary tenant: **Nexora Digital** (IT & Digital Agency, 10 employees, **Professional Plan — ₹2,999/month**).

1. **Public Discovery & ROI (`/`, `/pricing`):** Show positioning, compare Starter (₹999), Professional (₹2,999), and Enterprise (₹9,999), adjust the ROI calculator, and click **Explore Live Demo**.
2. **Command Centre (`/app/dashboard`):** Inspect live KPIs, the Flagship Demo Thread tracker, **Revenue Leakage Radar**, and **AI Action Centre**.
3. **Leads & AI Qualification (`/app/leads`):** Open **Crestline Interiors (Aarav Mehta — ₹1,20,000 Website Development)**, inspect the 94/100 AI score, captured requirements, and timeline.
4. **AI Communication Centre (`/app/inbox`):** Review the simulated AI reply draft alongside lead context, edit if desired, click **Approve & Send Reply**, and schedule a follow-up.
5. **Lead → Client Handoff (`/app/leads` or `/app/inbox` → `/app/clients`):** Click **Convert Lead to Client**. Contact info, requirements, and onboarding tasks transfer automatically.
6. **Onboarding & Advance Invoice (`/app/clients` → `/app/finance`):** Complete the onboarding checklist, click **Generate Advance Invoice (₹60,000)**, and record the ₹60,000 payment in Finance.
7. **Project Handoff & Smart Workforce Allocation (`/app/clients` → `/app/projects`):** Hand off to a new project (`Crestline Interiors Website Development`, ₹1,20,000). Review **Smart Workforce Allocation** recommendations (e.g., Arjun Menon / Priya Sharma) and confirm assignment—observing employee workload update.
8. **Delivery, Final Invoice & Feedback (`/app/projects` → `/app/support`):** Advance progress, click **Mark Project Delivered**, generate the remaining **₹60,000 final invoice**, and simulate the client's 5-star CSAT submission and a maintenance ticket in Support.
9. **Analytics, Multi-Tenancy & RBAC (`/app/analytics`, Sidebar Switchers):**
   - Inspect updated revenue, profit margin, utilization, and CSAT charts.
   - Switch **Workspace** to **Kinetix Advisory** to show isolated consulting data and custom pipeline stages.
   - Switch **Role** to **Sales Employee** or **Project Manager** to verify Finance & financial analytics are restricted.
   - Click **Reset Demo Workspace** in the sidebar or Settings to restore Step 1 cleanly.

## 2. Prototype vs. Production Distinction
- **Simulated in Prototype:** AI lead scoring, email drafting/sending, payment recording, subscription checkout, and LocalStorage persistence.
- **Required for Production:** Real LLM API orchestration with prompt guardrails, transactional email/calendar webhooks (Gmail/Outlook/SMTP), Razorpay/Stripe billing webhooks, PostgreSQL with tenant RLS, and server-side RBAC.
