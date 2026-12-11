# FlowPilot AI — Business Workflow, System & Database Diagrams

All diagrams below match the implemented data model and workflows in `/src/` and can be rendered directly in Markdown viewers or exported to PNG/SVG for your report and PowerPoint slides.

---

## 1. End-to-End Business Workflow Diagram

```mermaid
flowchart LR
  A["1. Website / Email Enquiry"] --> B["2. AI Scoring & Qualification"]
  B --> C["3. AI Reply Draft (Human Review)"]
  C --> D["4. Follow-up & Deal Won"]
  D --> E["5. Client Onboarding Checklist"]
  E --> F["6. Advance Invoice (50%) & Payment"]
  E --> G["7. Project Handoff"]
  G --> H["8. Smart Team Assignment (55/30/15)"]
  H --> I["9. Milestone Progress & Delivery"]
  I --> J["10. Final Settlement Invoice (50%)"]
  I --> K["11. Automated CSAT Feedback"]
  I --> L["12. Support & Maintenance Tickets"]
  F --> M["13. Live Analytics & Leakage Radar"]
  J --> M
  K --> M
  L --> M
```

---

## 2. Crestline Interiors (₹1,20,000) Live Demo Sequence

```mermaid
sequenceDiagram
  actor Prospect as "Aarav Mehta (Crestline Interiors)"
  participant Inbox as "AI Inbox & Leads"
  actor Staff as "Nexora Digital Team"
  participant Client as "Clients & Onboarding"
  participant Finance as "Finance & Invoicing"
  participant Project as "Projects & Team"
  participant Support as "Support & Feedback"

  Prospect->>Inbox: "Website Development Enquiry (₹1,20,000)"
  Inbox-->>Staff: "AI Score 94/100 + Editable Draft Reply"
  Staff->>Inbox: "Edit, Approve & Schedule Follow-up"
  Staff->>Client: "Convert Lead to Client (Auto-copy Scope)"
  Staff->>Client: "Complete 4 Onboarding Tasks (100%)"
  Staff->>Finance: "Create ₹60,000 Advance Invoice & Record Payment"
  Staff->>Client: "Hand Off to Project"
  Project-->>Staff: "Recommend Priya Sharma (84%) / Arjun Menon (60%)"
  Staff->>Project: "Confirm Assignment & Mark Delivered (100%)"
  Staff->>Finance: "Generate Remaining ₹60,000 Final Invoice"
  Project->>Support: "Auto-trigger CSAT Survey + Log Maintenance"
```

---

## 3. Prototype vs. Production System Architecture

```mermaid
flowchart TD
  subgraph Public["Public Marketing Layer (SEO Indexed)"]
    P1["Homepage, Product, Solutions, Pricing"]
    P2["ROI Calculator (220h / ₹52,001 default)"]
    P3["Simulated Sign Up & Onboarding"]
  end

  subgraph App["Internal SaaS Workspace (noindex, nofollow)"]
    A1["AppShell (Company Switcher + Role Switcher)"]
    A2["11 Modules: Autopilot, Leads, Inbox, Clients, Finance, Projects, Support, Analytics, Automation, Team, Settings"]
  end

  subgraph Core["Client State & Deterministic Engines (Prototype)"]
    C1["AppStoreContext + LocalStorage (flowpilot_demo_state_v1)"]
    C2["calculations.ts (KPIs, Revenue, Margin, ROI)"]
    C3["aiEngine.ts (Scoring, Drafts, Allocation, Leakage Radar)"]
    C4["permissions.ts (UI Role Boundaries)"]
  end

  subgraph Prod["Conceptual Production Infrastructure (Future)"]
    PR1["PostgreSQL + Organization RLS Policies"]
    PR2["Server OAuth/JWT + RBAC Middleware"]
    PR3["LLM Gateway + SMTP/IMAP + Razorpay/Stripe Webhooks"]
  end

  Public --> App
  App --> Core
  Core -. "Production Upgrade Path" .-> Prod
```

---

## 4. Conceptual Multi-Tenant Database Entity Relationship Diagram

```mermaid
erDiagram
  ORGANIZATION ||--o{ EMPLOYEE : employs
  ORGANIZATION ||--o{ LEAD : tracks
  ORGANIZATION ||--o{ CLIENT : manages
  ORGANIZATION ||--o{ AUTOMATION_RULE : configures

  LEAD ||--o{ CONVERSATION : initiates
  CONVERSATION ||--o{ MESSAGE : contains
  LEAD ||--o| CLIENT : "converts to (sourceLeadId)"

  CLIENT ||--o{ ONBOARDING_TASK : requires
  CLIENT ||--o{ INVOICE : billed_via
  CLIENT ||--o{ PROJECT : commissions
  CLIENT ||--o{ SUPPORT_TICKET : raises
  CLIENT ||--o{ CLIENT_FEEDBACK : submits

  INVOICE ||--o{ PAYMENT : settled_by
  PROJECT ||--o{ PROJECT_ASSIGNMENT : staffs
  EMPLOYEE ||--o{ PROJECT_ASSIGNMENT : assigned_to
  PROJECT ||--o{ PROJECT_TASK : tracks
  PROJECT ||--o{ EXPENSE : incurs
  PROJECT ||--o{ CLIENT_FEEDBACK : triggers
```
