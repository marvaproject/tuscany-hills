# Product Requirements Document
## Tuscany Hills Bandung — Property Marketing & Sales Management System

**Version:** 1.0  
**Date:** October 5, 2026  
**Status:** Draft  
**Author:** Internal Product Team

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Target Users & Personas](#3-target-users--personas)
4. [Product Scope](#4-product-scope)
5. [Success Metrics](#5-success-metrics)
6. [Constraints & Assumptions](#6-constraints--assumptions)

---

## 1. Executive Summary

Tuscany Hills Bandung is a residential property development project requiring an internal web dashboard to manage the full customer lifecycle — from initial lead entry through unit booking and eventual sale. Currently, the marketing team tracks customer data, unit availability, follow-up history, and booking records using manual methods (spreadsheets, handwritten notes, WhatsApp messages), leading to data inconsistencies, missed follow-ups, uneven customer distribution across the marketing team, and no reliable audit trail.

This system replaces those manual processes with a centralised, role-based web application built on Next.js 16 (App Router) + PostgreSQL (Neon) + Tailwind CSS. It serves three internal user roles — Admin, Executive Marketing, and Marketing — and manages four core data domains: customers, units, follow-ups, and bookings.

The goal is to give management real-time visibility into the sales pipeline, enforce fair customer assignment across marketing staff, and give marketing personnel a structured tool to log their interactions and manage their assigned customers — all without requiring customers to interact with the system directly.

---

## 2. Problem Statement

### 2.1 Current State

The Tuscany Hills sales team operates without a dedicated management system. The following pain points have been identified:

**Data Fragmentation**  
Customer records, unit availability, and booking status are maintained across separate spreadsheet files and physical documents. There is no single source of truth. When a unit is reserved by one marketing staff member, other staff may not know immediately, leading to double-offering.

**Uncontrolled Customer Assignment**  
New customers who walk in or call are assigned to marketing staff informally, based on who is available or remembered. This creates unfair distribution of leads — some marketing staff handle significantly more prospects than others, with no accountability.

**No Follow-Up Visibility**  
Management has no structured way to see which customers have been followed up, what was discussed, or what the outcome was. If a marketing staff member leaves, their follow-up history may be lost entirely.

**Manual Booking Records**  
Booking creation and cancellation are tracked informally. There is no audit trail of when a booking was created, who created it, or whether a cancelled booking's unit was returned to the available pool.

**No Unified Dashboard**  
The Executive Marketing team and Admin have no real-time overview of the sales pipeline — total units available, total customers in progress, conversion rates, or marketing staff performance.

### 2.2 Impact

- Units get double-offered, damaging customer trust.
- Promising leads go cold because follow-ups are forgotten.
- Management cannot measure individual marketing staff performance accurately.
- Month-end reporting requires manual aggregation from multiple sources, consuming hours of administrative time.

### 2.3 Desired State

A single internal web application where:
- All customer data is entered, tracked, and updated in one place.
- Customer assignment to marketing staff follows a documented, fair rotation (spin wheel order).
- Every follow-up is logged with notes, date, and result.
- Bookings are created and cancelled through the system, automatically updating unit status.
- Admin and Executive Marketing have a real-time dashboard showing the full pipeline.
- All actions are tied to authenticated user accounts with appropriate role-based access.

---

## 3. Target Users & Personas

### 3.1 Persona 1 — Admin

**Role in organisation:** Office administrator / system operator  
**Technical proficiency:** Moderate (comfortable with web forms, not a developer)  
**System access:** Full CRUD on all entities

**Responsibilities in the system:**
- Creates and manages Marketing staff accounts and Customer records.
- Inputs new customers as they arrive (walk-in, phone inquiry, referral).
- Assigns customers to Marketing staff using the spin wheel rotation order.
- Manages the unit inventory: adds new units, updates prices, monitors status.
- Has override capability on bookings and customer status.
- Views all dashboards and reports.

**Goals:**
- Enter new customer data quickly without errors.
- Know at a glance which units are available and which are reserved or sold.
- Ensure fair distribution of customers across the marketing team.
- Audit who did what and when.

**Pain points with current process:**
- Maintaining the spreadsheet is error-prone and time-consuming.
- Has to manually notify marketing staff when a new customer is assigned.
- Reconciling unit status at month-end takes hours.

---

### 3.2 Persona 2 — Executive Marketing

**Role in organisation:** Marketing manager / department head  
**Technical proficiency:** Moderate (uses dashboards regularly)  
**System access:** Read-only across all data

**Responsibilities in the system:**
- Monitors the overall sales pipeline without being able to modify data.
- Reviews marketing staff performance: how many customers assigned, how many booked, follow-up frequency.
- Tracks unit availability and booking velocity.
- Uses the dashboard to prepare for weekly and monthly management reports.

**Goals:**
- See a high-level summary of pipeline status without navigating many pages.
- Identify underperforming marketing staff or neglected customers quickly.
- Trust that the data is current and accurate.

**Pain points with current process:**
- Has to ask Admin or marketing staff for updates verbally or via WhatsApp.
- Cannot verify follow-up claims without checking physical records.
- Has no visibility into lead source effectiveness.

---

### 3.3 Persona 3 — Marketing

**Role in organisation:** Marketing/sales staff member  
**Technical proficiency:** Basic to moderate (uses smartphones and simple web apps)  
**System access:** Own customers and own follow-ups only; can create and cancel bookings for assigned customers

**Responsibilities in the system:**
- Views the list of customers assigned to them.
- Logs follow-up notes after each customer interaction (call, site visit, meeting).
- Creates a booking when a customer commits to a unit.
- Cancels a booking if a customer withdraws, with a reason.
- Updates customer status as the conversation progresses.

**Goals:**
- Quickly find a specific customer's history before calling them.
- Log a follow-up in under one minute.
- Know which units are currently available to offer customers.
- Not accidentally modify another staff member's customer data.

**Pain points with current process:**
- Follow-up history is kept in personal notes or WhatsApp, not sharable with Admin.
- Has to ask Admin or colleagues whether a specific unit is still available.
- When a booking is cancelled, Admin has to manually update the unit status.

---

## 4. Product Scope

### 4.1 MVP Scope (Version 1.0)

The following capabilities are in scope for the initial release:

| Area | Capability |
|---|---|
| Authentication | Login/logout, role-based access control (Admin, Executive Marketing, Marketing) |
| Customer Management | CRUD by Admin; filtered view by Marketing (own customers only); status tracking |
| Customer Assignment | Admin assigns customers to Marketing staff; spin wheel rotation logic |
| Follow-Up Logging | Marketing creates follow-up records (notes, date, result) per customer |
| Unit Management | Admin CRUD on units; automatic status transitions (Available → Reserved → Sold) |
| Booking Management | Marketing creates bookings (unit → Reserved); Admin or Marketing cancels (unit → Available); Admin closes (unit → Sold) |
| Dashboard — Admin | Total customers by status, total units by status, recent bookings, marketing staff summary |
| Dashboard — Executive Marketing | Read-only view of all pipeline metrics, per-marketing-staff performance summary |
| Dashboard — Marketing | Own customers list, own follow-up history, units available |
| Audit Trail | Record of who created/modified key records (created_at, updated_at, user context) |
| **AI Assistant** | Text-to-SQL chatbot accessible to all authenticated roles via floating button on all dashboard pages; natural language questions in Bahasa Indonesia or English generate and execute SQL queries against Neon PostgreSQL; results displayed as table, number, or text in a chat panel; role-aware data isolation enforced at query level |

### 4.2 Out of Scope (Version 1.0)

The following are explicitly excluded from MVP and must not be built:

- **WhatsApp integration** — no automated messages or WhatsApp API calls
- **Payment processing** — no payment gateway, instalment tracking, or receipt generation
- **Akad/contract management** — no legal document generation or signing workflows
- **Survey/questionnaire data** — no customer preference surveys or site visit forms
- **Public-facing landing page** — deferred to Phase 2; see Section 4.3
- **Mobile native application** — responsive web is sufficient for MVP; no iOS/Android app
- **Email notification system** — no automated email triggers on assignment or booking events

### 4.3 Future Scope (Post-MVP Candidates)

These items are deferred but should be considered when designing the data model and architecture:

- **Landing Page (Phase 2)** — public-facing promotional page for Tuscany Hills accessible without login (`/` route); content seeded from Playwright scrape of the official Tuscany Hills website; includes unit showcase, inquiry form that creates customer leads in the DB, and an AI assistant powered by the scraped knowledge base
- Lead source analytics and conversion funnel reporting
- Automated follow-up reminders (email or in-app notification)
- Marketing staff performance leaderboard
- Unit floor plan image uploads
- Export of reports to PDF or Excel
- Activity log / full audit history viewer for Admin
- Multi-project support (other Tuscany Hills phases or other developments)

---

## 5. Success Metrics

### 5.1 Adoption Metrics

| Metric | Target (3 months post-launch) |
|---|---|
| All marketing staff actively using the system | 100% of marketing accounts have logged at least one follow-up per week |
| Admin entering all new customers into the system | 0 new customer records found outside the system (no parallel spreadsheets) |
| All unit status changes reflected in the system | Unit status discrepancy rate < 1% compared to physical records |
| AI Assistant adoption | ≥ 50% of active users (Admin, Executive Marketing, Marketing) use the AI chat assistant at least once per week within 1 month of launch |

### 5.2 Efficiency Metrics

| Metric | Baseline (current) | Target |
|---|---|---|
| Time for Admin to generate pipeline status report | ~2–3 hours (manual) | < 5 minutes (dashboard) |
| Time for Marketing to log a follow-up | N/A (not logged systematically) | < 60 seconds per entry |
| Double-offered unit incidents per month | Untracked (estimated 1–3/month) | 0 incidents |

### 5.3 Data Quality Metrics

| Metric | Target |
|---|---|
| Customer records with no assigned marketing staff | 0 (every customer assigned within 24h of entry) |
| Bookings with no associated unit or customer | 0 (enforced by system constraints) |
| Follow-up records without notes | < 5% (notes field required) |

### 5.4 System Performance Metrics

| Metric | Target |
|---|---|
| Page load time (average, internal network) | < 2 seconds |
| System uptime | ≥ 99% during business hours (08:00–18:00 WIB, Mon–Sat) |
| Data loss incidents | 0 |

---

## 6. Constraints & Assumptions

### 6.1 Technical Constraints

- **Stack is fixed:** Next.js 16 (App Router), TypeScript, React 19, PostgreSQL (Neon serverless), Tailwind CSS v4 + shadcn/ui (UI pattern ported from shadcn-admin reference, see docs/DESIGN.md). No alternative frameworks may be introduced without explicit approval.
- **Deployment environment:** Vercel (serverless). No Kubernetes or container orchestration required for MVP.
- **Browser support:** Modern evergreen browsers (Chrome, Edge, Firefox latest two major versions). Internet Explorer is not supported.
- **No third-party API integrations in MVP (except AI):** All data is self-contained within the system. No external CRM, WhatsApp Business API, or payment gateway connections. The AI Assistant is the sole approved external API integration.
- **AI model:** Google Gemini 1.5 Flash API is the designated model for the AI Assistant. No other AI/LLM provider may be introduced without explicit approval.
- **Gemini API keys:** Six API keys are provisioned — one per team member — stored as `GEMINI_KEY_1` through `GEMINI_KEY_6` in environment variables. The system must attempt keys in order and fall back on rate-limit errors. All six are required in `.env.local` and Vercel environment variables before AI features can function.
- **Single-tenant:** The system serves one property project (Tuscany Hills Bandung Phase 1). Multi-tenancy is out of scope.

### 6.2 Business Constraints

- **Customer is not a system user:** Customers do not have accounts. All customer data is entered and managed by Admin and Marketing staff on the customer's behalf.
- **Spin wheel rotation is the assigned method:** Customer-to-marketing assignment must follow the spin wheel order as defined and maintained by Admin. The system must support, not replace, this process — Admin retains final assignment authority.
- **Booking authority is limited:** Only Marketing staff assigned to a customer can create a booking for that customer. Admin can override.
- **Unit price is informational:** The system records unit price for reference. Actual payment processing and price negotiation happen outside the system.

### 6.3 Assumptions

- Each Marketing staff member has exactly one system account (1:1 relationship between Marketing entity and user account).
- A customer can have at most one active booking at a time.
- A unit can have at most one active booking at a time.
- Booking cancellation always returns the unit to Available status (not to any intermediate state).
- Booking closure (status → Sold) is an Admin-only action.
- Lead sources are a fixed list managed by Admin (no free-text lead source entry by Marketing).
- The system will be accessed on a local area network or via VPN; public internet access is not required for MVP but should not be architecturally blocked.
- All users have been trained before system go-live; in-system onboarding tutorials are not required for MVP.
- Data migration from existing spreadsheets will be performed manually by Admin during go-live; no automated import tool is required for MVP.
