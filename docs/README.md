# MultiCommerce Documentation Index

Welcome. These docs explain how the **Multi-Tenant E-Commerce Platform (MultiCommerce)** is designed and how data moves through the system.

| Document | What it covers |
|---|---|
| [01 — System Design](./01-SYSTEM-DESIGN.md) | Architecture, roles, tech stack, tenant isolation |
| [02 — Project Flow](./02-PROJECT-FLOW.md) | Auth, catalog, checkout, payments, invoices (step-by-step) |
| [03 — Database Modules](./03-DATABASE-MODULES.md) | MongoDB collections, fields, relationships (ER view) |
| [04 — API Modules](./04-API-MODULES.md) | Backend folders, route map, middleware |
| [05 — Frontend Architecture](./05-FRONTEND-ARCHITECTURE.md) | React structure, Redux, layouts, pages by role |
| [06 — User Guidelines](./06-USER-GUIDELINES.md) | How-to for Customer, Vendor, Super Admin |
| [07 — Performance (Vercel free)](./07-PERFORMANCE-VERCEL.md) | Faster load + cold-start tips |
| [08 — Team 5-week plan](./08-TEAM-5WEEK-PLAN.md) | 5-person × 5-week roles, week map, completion checklist |
| [09 — Seeding (dev only)](./09-SEEDING-DEV-ONLY.md) | Catalog/demo seed scripts — not for CD |
| [10 — Scale (~5000 users)](./10-SCALE-5000-USERS.md) | Redis, Docker Compose, pagination path |
| [11 — Live API, timing & capacity](./11-LIVE-API-RESPONSE-AND-CAPACITY.md) | Simple + detailed flow, response times, concurrent users |
| [Customer guide](./user-guides/CUSTOMER.md) | Shop, cart, checkout, orders |
| [Vendor guide](./user-guides/VENDOR.md) | Store, catalog, fulfillment |
| [Admin guide](./user-guides/ADMIN.md) | Platform operations |

**Related root docs**

- [README.md](../README.md) — quick start
- [DEVELOPER_GUIDE.md](../DEVELOPER_GUIDE.md) — local setup
- [DEPLOYMENT.md](../DEPLOYMENT.md) — Vercel / production
- [.github/CI_CD.md](../.github/CI_CD.md) — CI/CD pipeline

**Live apps**

- Web: https://multicommerce-web.vercel.app  
- API: https://multicommerce-api.vercel.app  
