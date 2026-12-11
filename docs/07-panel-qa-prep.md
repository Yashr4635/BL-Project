# FlowPilot AI — Panel Q&A Preparation Sheet

Concise, confident answers grounded strictly in the implemented prototype and documented production architecture.

---

### A. Commercial Value & Sales Pitch Questions

**Q1. Why should a business buy FlowPilot AI instead of using Zoho, HubSpot, or spreadsheets?**
> Traditional CRMs stop the moment a deal is marked "Won," forcing teams back into spreadsheets, emails, accounting software, and project tools. FlowPilot AI carries the entire customer context across **Sales → Onboarding → Invoicing → Smart Team Assignment → Delivery → Support & Feedback** in one platform—and adds a **Revenue Leakage Radar** that proactively flags stalled deals and overdue payments.

**Q2. How do you justify the ROI to a skeptical buyer?**
> Using conservative illustrative assumptions—10 employees saving just 1 hour per day across 22 working days at ₹250/hour—a company reclaims **220 hours/month** worth **₹55,000** in capacity. Against the **₹2,999/month** Professional plan, that is **₹52,001/month** in illustrative net productivity value (plus preventing dropped ₹1,20,000 enquiries and catching overdue invoices faster).

**Q3. How did you decide the ₹999 / ₹2,999 / ₹9,999 pricing?**
> It scales cleanly by team size and operational maturity: **Starter (₹999/mo, 3 seats)** covers early lead discipline; **Professional (₹2,999/mo, 10 seats)** unlocks AI Inbox, invoicing, delivery, and analytics for growing agencies/SMBs (like Nexora Digital); **Enterprise (₹9,999/mo, 50 seats)** adds custom industry templates, forecasting, and multi-department governance (like Kinetix Advisory).

**Q4. Can this work for a company outside IT agencies—say a consultancy or healthcare clinic?**
> Yes. That is why we built **Adaptive Business Workflows** and included **Kinetix Advisory** (Management Consulting) alongside **Nexora Digital** (IT Agency). Each company defines its own sales stages, onboarding checklists, and automatic business rules during onboarding or in Automation settings.

---

### B. Product, AI & Workflow Questions

**Q5. Does your AI send emails to customers automatically without supervision?**
> No. FlowPilot AI uses a **Review Before Sending** model. AI drafts replies and scores leads, but an employee always reviews, edits, approves, or dismisses them inside **AI Inbox** or **Pending AI Approvals**.

**Q6. Is the AI in this prototype calling OpenAI/Gemini live?**
> No—and we label this transparently across the UI and docs. For reliable offline/local panel demonstration without API keys, AI lead scoring, reply drafting, and Revenue Leakage Radar use deterministic TypeScript rules in `src/lib/aiEngine.ts`. In production, an LLM gateway with prompt guardrails and audit logs would replace the draft generator.

**Q7. How does Smart Team Assignment choose the best employee?**
> It uses an explainable weighted score in `recommendEmployeesForProject`: **55%** skill match against project requirements, **30%** open weekly capacity (`capacity - assignedHours`), and **15%** experience—clamped between `25%` and `98%`. Managers see the exact reason and can use **Manual Override** anytime.

**Q8. Why does Kaveri Foods show its project Delivered, yet Customer Passport doesn't mark stage 7 complete?**
> Because Kaveri Foods has an **open maintenance ticket** (`Add GST HSN column to B2B bulk order export`). FlowPilot AI explicitly separates *completed project delivery* from *ongoing customer support*, displaying `Ongoing Support Active / Open Ticket` rather than falsely claiming support is finished.

**Q9. What prevents an employee from accidentally generating two advance invoices for the same client?**
> Both the UI and `AppStoreContext` enforce duplicate-action guards: once an advance invoice exists (or the project is delivered/fully invoiced), **Create Advance Invoice** is hidden/replaced with *View Client Invoices*, and `generateInvoice` blocks duplicate `advance` or `final` milestone invoices.

**Q10. What prevents a 10-person company from downgrading to the 3-seat Starter plan?**
> `SettingsPage` disables the Starter switch button when active employees exceed the plan cap (`10 > 3`), explaining why it is unavailable, and `updateOrgPlan` in `AppStoreContext` rejects the downgrade if invoked.

---

### C. Financial & Analytics Questions

**Q11. What is the difference between Total Invoiced, Payments Collected, and Recognized Revenue in Finance?**
> - **Total Invoiced (`₹4,10,000`):** Every invoice billed to clients.
> - **Payments Collected (`₹2,95,000`):** Actual cash payments recorded.
> - **Outstanding Balance (`₹1,15,000`):** `Total Invoiced − Payments Collected`.
> - **Recognized Revenue (`₹3,40,000`):** Only earned revenue from paid advances or delivered/final invoices—unpaid advance invoices (like Aurelia Wellness's ₹70,000 sent advance) do **not** inflate profit (`₹1,72,000` / `50.6%` margin).

**Q12. Why doesn't Revenue Leakage Radar add all rupee amounts into one big "Guaranteed Loss" number?**
> Because risks can overlap on the same customer (for example, Orbit EdTech has both a `₹45,000` overdue invoice and a `₹1,80,000` at-risk project). Adding them together would double-count and exaggerate cash loss, so each alert clearly shows its individual *Affected value*.

**Q13. How do you ensure analytics aren't hardcoded fake numbers?**
> Every KPI card and Recharts graph calls `computeOrgMetrics` (`src/lib/calculations.ts`) dynamically on the live arrays in `AppStoreContext`. Converting a lead, recording a payment, or submitting a CSAT rating immediately recalculates conversion rate, revenue, utilization, and satisfaction across all pages.

---

### D. Architecture, Security & SEO Questions

**Q14. How does multi-tenancy work conceptually, and is frontend role switching real security?**
> Every record carries an `orgId`. In this prototype, switching workspaces or roles (`Company Admin`, `Sales`, `Project Mgr`, `Finance`, `Support`) runs in local React state to demonstrate UX boundaries—for instance, locking `/app/finance`, profit charts, and overdue invoice exposures for non-finance roles. **Frontend checks are not production security:** production requires PostgreSQL Row-Level Security (`organization_id`) and server-side OAuth/JWT + RBAC enforcement.

**Q15. How do you protect private customer data from appearing on Google Search?**
> Public marketing pages (`/`, `/product`, `/solutions`, `/pricing`) are listed in `public/sitemap.xml` with Open Graph metadata, while `public/robots.txt` disallows `/app/`, `/onboarding`, `/login`, and `/signup`, and `App.tsx` injects `<meta name="robots" content="noindex, nofollow">` dynamically on private routes.
