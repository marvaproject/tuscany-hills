# Requirements Specification
## Tuscany Hills Bandung — Property Marketing & Sales Management System

**Version:** 1.0  
**Date:** October 5, 2026  
**Status:** Draft  
**Author:** Internal Product Team

---

## Table of Contents

1. [Functional Requirements](#1-functional-requirements)
   - 1.1 [Authentication & Session Management](#11-authentication--session-management)
   - 1.2 [Role-Based Access Control](#12-role-based-access-control)
   - 1.3 [Customer Management](#13-customer-management)
   - 1.4 [Customer Assignment](#14-customer-assignment)
   - 1.5 [Marketing Management](#15-marketing-management)
   - 1.6 [Unit Management](#16-unit-management)
   - 1.7 [Follow-Up Logging](#17-follow-up-logging)
   - 1.8 [Booking Management](#18-booking-management)
   - 1.9 [Dashboard Views](#19-dashboard-views)
   - 1.10 [AI Assistant](#110-ai-assistant)
   - 1.11 [Landing Page (Phase 2 — Post-MVP)](#111-landing-page-phase-2--post-mvp)
2. [Non-Functional Requirements](#2-non-functional-requirements)
   - 2.1 [Performance](#21-performance)
   - 2.2 [Security](#22-security)
   - 2.3 [Usability](#23-usability)
   - 2.4 [Data Integrity](#24-data-integrity)

---

## 1. Functional Requirements

### Requirement ID Convention

| Prefix | Domain |
|---|---|
| REQ-F-AUTH | Authentication & Access Control |
| REQ-F-CUST | Customer Management |
| REQ-F-ASGN | Customer Assignment |
| REQ-F-MKT | Marketing Management |
| REQ-F-UNIT | Unit Management |
| REQ-F-FLUP | Follow-Up Logging |
| REQ-F-BOOK | Booking Management |
| REQ-F-DASH | Dashboard |
| REQ-F-AI | AI Assistant |
| REQ-F-LP | Landing Page (Phase 2) |

---

### 1.1 Authentication & Session Management

#### REQ-F-AUTH-001 — User Login
**Priority:** Critical  
**Description:** The system must provide a login page where users authenticate using an email address and password.  
**Acceptance Criteria:**
- Login page is accessible at `/login` without authentication.
- Valid credentials redirect the user to their role-appropriate dashboard.
- Invalid credentials display an error message: "Email or password is incorrect."
- Failed login attempts do not reveal whether the email exists in the system.

#### REQ-F-AUTH-002 — Session Persistence
**Priority:** Critical  
**Description:** Authenticated sessions must persist across page navigations without requiring re-login.  
**Acceptance Criteria:**
- Session remains active for up to 8 hours of inactivity.
- Session expires after 8 hours of inactivity and the user is redirected to the login page.
- The user sees a message informing them their session has expired.

#### REQ-F-AUTH-003 — Logout
**Priority:** Critical  
**Description:** All authenticated users must be able to log out of the system.  
**Acceptance Criteria:**
- A logout option is visible in the navigation on all authenticated pages.
- Clicking logout destroys the session and redirects to `/login`.
- After logout, pressing the browser back button does not restore access to the previous page.

#### REQ-F-AUTH-004 — Password Management (Admin)
**Priority:** High  
**Description:** Admin must be able to reset or change the password of any user account.  
**Acceptance Criteria:**
- Admin can navigate to a user's account and set a new password without knowing the old password.
- The new password is stored hashed (bcrypt via `bcryptjs`).
- The affected user is not automatically notified (no email integration in MVP).

#### REQ-F-AUTH-005 — Own Password Change
**Priority:** Medium  
**Description:** Any authenticated user must be able to change their own password.  
**Acceptance Criteria:**
- Password change form requires current password, new password, and confirmation.
- New password and confirmation must match; mismatch shows an inline error.
- On success, the user remains logged in and sees a success message.

---

### 1.2 Role-Based Access Control

#### REQ-F-AUTH-006 — Three Role System
**Priority:** Critical  
**Description:** The system must enforce three distinct roles: Admin, Executive Marketing, and Marketing.  
**Acceptance Criteria:**
- Each user account has exactly one role, set at account creation by Admin.
- Role cannot be changed by the user themselves.
- Each role has a defined permission set (see REQ-F-AUTH-007 through REQ-F-AUTH-009).

#### REQ-F-AUTH-007 — Admin Permissions
**Priority:** Critical  
**Description:** Admin has full access to all system functionality.  
**Acceptance Criteria:**
- Admin can create, read, update, and delete: user accounts (Marketing), customers, units, bookings, follow-ups.
- Admin can access all dashboards and reports.
- Admin can assign customers to Marketing staff.
- Admin can cancel any booking (→ Cancelled) or close a booking as sold (→ Completed).
- Admin cannot change unit status directly; unit status changes only via booking events (see REQ-F-UNIT-005, BUSINESS_RULES §3).

#### REQ-F-AUTH-008 — Executive Marketing Permissions
**Priority:** Critical  
**Description:** Executive Marketing has read-only access to all data.  
**Acceptance Criteria:**
- Executive Marketing can view: all customers, all follow-ups, all units, all bookings, all marketing staff.
- Executive Marketing cannot create, update, or delete any record.
- All create/edit/delete buttons and form submissions are inaccessible to this role (hidden in UI and blocked at the API route level).
- Attempting to access a write endpoint via direct URL returns HTTP 403.

#### REQ-F-AUTH-009 — Marketing Permissions
**Priority:** Critical  
**Description:** Marketing staff can only view and manage records within their assigned scope.  
**Acceptance Criteria:**
- Marketing can view: only their own assigned customers, own follow-ups, all units (read-only for unit availability).
- Marketing can create follow-up records for their own customers only.
- Marketing can create a booking for a customer assigned to them.
- Marketing can cancel a booking they created, subject to the booking being in Active status.
- Marketing cannot view or modify customers assigned to other marketing staff.
- Marketing cannot create, update, or delete units, marketing accounts, or other users.
- Attempting to access another marketing staff's customer via direct URL returns HTTP 403.

#### REQ-F-AUTH-010 — Unauthenticated Access Restriction
**Priority:** Critical  
**Description:** All routes except `/login` must require authentication.  
**Acceptance Criteria:**
- Any unauthenticated request to a protected route redirects to `/login`.
- The original URL is stored and the user is redirected back after successful login.

---

### 1.3 Customer Management

#### REQ-F-CUST-001 — Create Customer
**Priority:** Critical  
**Description:** Admin can create a new customer record.  
**Acceptance Criteria:**
- Form fields: Name (required, text), Phone (required, text), Lead Source (required, select from predefined list), Entry Date (required, date), Marketing Assignment (optional at creation, select from active Marketing staff).
- On save, Customer Status defaults to "New".
- Phone number must be unique within the system; duplicate entry is rejected with an error.
- Name must not be empty.
- Entry Date defaults to today's date but can be overridden by Admin.
- On success, user is redirected to the customer detail page.

#### REQ-F-CUST-002 — View Customer List (Admin)
**Priority:** Critical  
**Description:** Admin can view a paginated list of all customers.  
**Acceptance Criteria:**
- Table columns: Name, Phone, Lead Source, Entry Date, Assigned Marketing, Status.
- List is paginated (25 records per page by default).
- List supports search by customer name and phone number.
- List supports filter by Status (All, New, Follow Up, Interested, Booking, Closed, Lost).
- List supports filter by Assigned Marketing (select from marketing staff list).
- List supports filter by Lead Source.

#### REQ-F-CUST-003 — View Customer Detail
**Priority:** Critical  
**Description:** Authorised users can view a customer's full detail page.  
**Acceptance Criteria:**
- Detail page shows all customer fields: Name, Phone, Lead Source, Entry Date, Status, Assigned Marketing.
- Detail page shows a chronological list of all follow-ups for the customer (date, marketing staff, notes, result).
- Detail page shows the current or past bookings associated with the customer.
- Admin can see any customer's detail page.
- Marketing can see detail pages only for their own assigned customers.
- Executive Marketing can see any customer's detail page (read-only).

#### REQ-F-CUST-004 — Edit Customer
**Priority:** High  
**Description:** Admin can edit any customer record.  
**Acceptance Criteria:**
- Admin can update: Name, Phone, Lead Source, Entry Date, Status, Assigned Marketing.
- Marketing can update Status only, and only for their own customers, and only to valid transitions (see REQ-F-CUST-006).
- Changes are saved immediately; optimistic UI is not required.
- Editing phone to a value already used by another customer is rejected with an error.

#### REQ-F-CUST-005 — Delete Customer (Admin Only)
**Priority:** Low  
**Description:** Admin can delete a customer record.  
**Acceptance Criteria:**
- Delete is only available when the customer has no active booking.
- If the customer has an active booking, the delete action is blocked and an error message explains why.
- A confirmation prompt is shown before deletion: "Are you sure you want to delete [customer name]? This action cannot be undone."
- On deletion, all associated follow-up records are also deleted (cascade).
- Past (non-active) bookings associated with the customer are retained for audit unless the customer is force-deleted by Admin.

#### REQ-F-CUST-006 — Customer Status Transitions
**Priority:** Critical  
**Description:** Customer status must follow defined valid transitions.  
**Acceptance Criteria:**

| From | To | Who / Trigger |
|---|---|---|
| New | Follow Up | System (automatic on first follow-up logged) |
| Follow Up | Interested | System (automatic on follow-up with status_minat = Interested) |
| Interested | Booking | System (automatic on booking creation) |
| Booking | Lost | System (automatic on booking cancellation) |
| Booking | Closed | System (automatic on booking close/sale) |
| Lost | New | Admin only (manual reopen) |

- Attempting an invalid status transition via form or direct API call is rejected with HTTP 422 and an error message.
- Status transitions to "Booking", "Lost" (from Booking), and "Closed" are system-driven (triggered by booking events) and cannot be set manually by Marketing.

#### REQ-F-CUST-007 — View Customer List (Marketing)
**Priority:** Critical  
**Description:** Marketing staff can view only customers assigned to them.  
**Acceptance Criteria:**
- List shows the same columns as REQ-F-CUST-002 but is pre-filtered to the authenticated marketing user's customers.
- No filter by Assigned Marketing is shown (irrelevant since it's always the current user).
- Search by name and phone is available.
- Filter by Status is available.

#### REQ-F-CUST-008 — Lead Source Management
**Priority:** Medium  
**Description:** Admin manages the predefined list of lead sources available when creating or editing customers.  
**Acceptance Criteria:**
- Lead sources are the fixed enum: WhatsApp, Instagram, Referral, Other.
- At MVP, lead sources may be a fixed enum or a simple admin-managed list in settings.
- Deleting a lead source that is in use by existing customers is blocked.

---

### 1.4 Customer Assignment

#### REQ-F-ASGN-001 — Assign Customer to Marketing (Admin)
**Priority:** Critical  
**Description:** Admin assigns a customer to a Marketing staff member.  
**Acceptance Criteria:**
- Assignment is done from the customer edit page or a dedicated assignment control on the customer list/detail.
- Admin selects one Marketing staff member from a dropdown of active Marketing accounts.
- The assignment is recorded with a timestamp.
- A customer can only be assigned to one Marketing staff member at a time.
- Reassigning a customer to a different Marketing staff member is allowed by Admin at any time.
- When a customer is assigned (or reassigned), the previous marketing_id is overwritten and the assignment timestamp is updated.

#### REQ-F-ASGN-002 — Spin Wheel Order Visibility
**Priority:** Medium  
**Description:** The system must display the current spin wheel rotation order to assist Admin in making fair assignments.  
**Acceptance Criteria:**
- On the customer assignment interface, Admin can see a ranked list of Marketing staff ordered by how many customers they currently have assigned (ascending — fewest first).
- This list serves as guidance for spin wheel rotation; Admin retains final assignment authority.
- The order updates in real time as assignments are made.

#### REQ-F-ASGN-003 — Unassigned Customer Tracking
**Priority:** High  
**Description:** Admin can identify customers who have not yet been assigned to a Marketing staff member.  
**Acceptance Criteria:**
- Customer list (Admin view) can be filtered to show only unassigned customers.
- Dashboard shows a count of unassigned customers (see REQ-F-DASH-001).

---

### 1.5 Marketing Management

#### REQ-F-MKT-001 — Create Marketing Account (Admin)
**Priority:** Critical  
**Description:** Admin can create a new Marketing staff account.  
**Acceptance Criteria:**
- Form fields: Name (required), Phone (required), Email (required, used as login username), Password (required, minimum 8 characters).
- Email must be unique in the system.
- On creation, a corresponding User record is created with role "Marketing" and a Marketing record is created linked to that User.
- The new marketing staff member can log in immediately after creation.

#### REQ-F-MKT-002 — View Marketing Staff List (Admin)
**Priority:** High  
**Description:** Admin can view a list of all Marketing staff accounts.  
**Acceptance Criteria:**
- Table columns: Name, Phone, Email, Number of Assigned Customers, Number of Active Bookings, Status (Active/Inactive).
- List is not paginated if the total count is typically small (< 50); paginate if needed.

#### REQ-F-MKT-003 — Edit Marketing Account (Admin)
**Priority:** High  
**Description:** Admin can update a Marketing staff member's name, phone, and email.  
**Acceptance Criteria:**
- Admin can update Name, Phone, Email.
- Admin can deactivate a Marketing account (Active/Inactive toggle).
- Deactivating a Marketing account does not delete assigned customers but prevents that staff member from logging in.
- Email must remain unique; editing to an existing email is rejected.

#### REQ-F-MKT-004 — Delete Marketing Account (Admin)
**Priority:** Low  
**Description:** Admin can delete a Marketing staff account only when conditions are met.  
**Acceptance Criteria:**
- Deletion is blocked if the Marketing account has active assigned customers or active bookings.
- Admin must reassign all customers before deletion is permitted.
- A confirmation prompt is shown before deletion.
- The corresponding User account is also deleted.

#### REQ-F-MKT-005 — Marketing Self-View
**Priority:** Medium  
**Description:** Marketing staff can view their own profile information.  
**Acceptance Criteria:**
- Marketing staff can view their name, phone, and email from a profile page.
- Marketing staff can change their own password (see REQ-F-AUTH-005).
- Marketing staff cannot see other marketing staff profiles.

---

### 1.6 Unit Management

#### REQ-F-UNIT-001 — Create Unit (Admin)
**Priority:** Critical  
**Description:** Admin can create a new unit record.  
**Acceptance Criteria:**
- Form fields: Unit Number (required, unique), Type (required, e.g., Type 36, Type 45, Type 60), Price (required, numeric, in IDR), Status (defaults to "available").
- Unit Number must be unique; duplicate rejected with error.
- Price must be a positive integer.
- On creation, status is always "available".

#### REQ-F-UNIT-002 — View Unit List
**Priority:** Critical  
**Description:** All roles can view the unit list with appropriate access.  
**Acceptance Criteria:**
- Table columns: Unit Number, Type, Price, Status.
- Status is colour-coded: available (green), reserved (yellow/orange), sold (red/grey).
- Supports filter by Status and Type.
- Supports search by Unit Number.
- Admin sees edit/delete controls. Executive Marketing and Marketing see read-only view.
- Marketing view shows only available and reserved units (sold units are visible but clearly marked; they cannot be booked).

#### REQ-F-UNIT-003 — Edit Unit (Admin)
**Priority:** High  
**Description:** Admin can update unit details.  
**Acceptance Criteria:**
- Admin can update: Unit Number, Type, Price.
- Admin cannot manually override unit Status. Unit status changes only via booking events (create → reserved, cancel → available, close → sold); Admin affects unit status only through the booking close/cancel actions and the Lost → New customer reopen flow (see REQ-F-UNIT-005, BUSINESS_RULES §3).
- Unit Number uniqueness is enforced on edit.

#### REQ-F-UNIT-004 — Delete Unit (Admin)
**Priority:** Low  
**Description:** Admin can delete a unit record.  
**Acceptance Criteria:**
- Deletion is blocked if the unit has any active booking.
- A confirmation prompt is shown before deletion.
- If the unit has historical (non-active) bookings, deletion is also blocked to preserve audit history.

#### REQ-F-UNIT-005 — Unit Status Transitions
**Priority:** Critical  
**Description:** Unit status changes are driven by booking events.  
**Acceptance Criteria:**

| Trigger | Unit Status Transition |
|---|---|
| Booking created (Active) | available → reserved |
| Booking cancelled | reserved → available |
| Booking closed (sale) | reserved → sold |

- The system must prevent creating a booking for a unit that is not in "available" status.
- The system must automatically update unit status when a booking event occurs; this must not require a separate Admin action.
- There is no manual Any → Any override (see BUSINESS_RULES §3).

#### REQ-F-UNIT-006 — Unit Availability View for Marketing
**Priority:** High  
**Description:** Marketing staff must be able to view which units are currently available before offering to a customer.  
**Acceptance Criteria:**
- Marketing can access a units list filtered to available status.
- Unit detail (type, price, unit number) is visible.
- No edit controls are shown.

---

### 1.7 Follow-Up Logging

#### REQ-F-FLUP-001 — Create Follow-Up Record
**Priority:** Critical  
**Description:** Marketing staff can log a follow-up interaction with an assigned customer.  
**Acceptance Criteria:**
- Follow-up form fields: Date (required, defaults to today), Notes (required, minimum 10 characters), Status Minat (optional, select from: Interested, Considering, Not Interested). If Interested is selected, customer status is set to Interested (DATABASE §4).
- Follow-up is always linked to the authenticated marketing staff (marketing_id is set server-side, not by user input).
- Follow-up is always linked to a specific customer; the customer selector is pre-filled when creating from a customer's detail page.
- Follow-up creation from a customer the marketing staff is not assigned to is blocked at the API route level (HTTP 403).
- On success, the follow-up appears immediately in the customer's follow-up timeline.

#### REQ-F-FLUP-002 — View Follow-Up History (Per Customer)
**Priority:** Critical  
**Description:** Authorised users can view the follow-up history for a customer.  
**Acceptance Criteria:**
- Follow-ups are displayed in reverse chronological order (newest first) on the customer detail page.
- Each follow-up entry shows: Date, Marketing Staff Name, Notes, Result.
- Admin and Executive Marketing can see follow-ups for any customer.
- Marketing can see follow-ups only for their own customers.

#### REQ-F-FLUP-003 — View Follow-Up List (Admin / Executive Marketing)
**Priority:** High  
**Description:** Admin and Executive Marketing can view a system-wide list of all follow-ups.  
**Acceptance Criteria:**
- Table columns: Date, Customer Name, Marketing Staff, Notes (truncated to 100 chars), Result.
- Supports filter by Marketing Staff, Date Range, and Result.
- Supports search by Customer Name.
- Paginated (25 records per page).

#### REQ-F-FLUP-004 — Edit Follow-Up Record
**Priority:** Low  
**Description:** Marketing staff can edit a follow-up record they created, within 24 hours of creation.  
**Acceptance Criteria:**
- Editable fields: Date, Notes, Result.
- Editing is blocked after 24 hours; only Admin can edit older records.
- Admin can edit any follow-up record at any time.

#### REQ-F-FLUP-005 — Delete Follow-Up Record
**Priority:** Low  
**Description:** Admin can delete a follow-up record.  
**Acceptance Criteria:**
- A confirmation prompt is shown.
- Marketing staff cannot delete follow-up records.
- Deletion is logged (soft delete preferred so the record is retained in audit trail).

---

### 1.8 Booking Management

#### REQ-F-BOOK-001 — Create Booking
**Priority:** Critical  
**Description:** Marketing staff (or Admin) can create a booking linking a customer to a unit.  
**Acceptance Criteria:**
- Booking form fields: Customer (required, pre-filled if created from customer detail; must be assigned to the authenticated marketing user), Unit (required, must be in available status), Booking Date (required, defaults to today).
- A customer may not have more than one active booking at a time; attempting to create a second active booking for the same customer is rejected with an error.
- A unit may not have more than one active booking at a time; attempting to book a reserved or sold unit is rejected with an error.
- On successful booking creation:
  - Booking record is saved with status "Active".
  - Unit status changes from "available" to "reserved" (atomic operation — both must succeed or neither persists).
  - Customer status changes to "Booking".
- Marketing staff can only create bookings for customers assigned to them.
- Admin can create a booking for any customer.

#### REQ-F-BOOK-002 — View Booking List (Admin / Executive Marketing)
**Priority:** High  
**Description:** Admin and Executive Marketing can view all bookings.  
**Acceptance Criteria:**
- Table columns: Booking Date, Customer Name, Unit Number, Unit Type, Unit Price, Status, Marketing Staff.
- Supports filter by Status (Active, Cancelled, Completed).
- Supports filter by Marketing Staff.
- Supports date range filter on Booking Date.
- Paginated (25 records per page).

#### REQ-F-BOOK-003 — View Own Bookings (Marketing)
**Priority:** High  
**Description:** Marketing staff can view bookings they created.  
**Acceptance Criteria:**
- Same columns as REQ-F-BOOK-002 but pre-filtered to the authenticated marketing user.
- No filter by Marketing Staff.

#### REQ-F-BOOK-004 — Cancel Booking
**Priority:** Critical  
**Description:** An active booking can be cancelled by authorised users.  
**Acceptance Criteria:**
- Cancellation is available for bookings in "Active" status only.
- Admin can cancel any active booking.
- Marketing can cancel an active booking they created.
- Cancellation requires a confirmation step: "Are you sure you want to cancel this booking? The unit will be returned to available."
- On confirmed cancellation:
  - Booking status changes from "Active" to "Cancelled".
  - Unit status changes from "reserved" to "available" (atomic).
  - Customer status changes from "Booking" to "Lost".
- Cancelled bookings are retained in the database; they are not deleted.

#### REQ-F-BOOK-005 — Close Booking (Mark as Sold)
**Priority:** Critical  
**Description:** Admin can close a booking, marking the unit as Sold.  
**Acceptance Criteria:**
- Close action is available only for bookings in "Active" status.
- Only Admin can perform this action.
- Closing a booking requires a confirmation step: "Are you sure you want to mark this booking as closed/sold? This action cannot be undone."
- On confirmed closure:
  - Booking status changes from "Active" to "Completed" (terminal).
  - Unit status changes from "reserved" to "sold" (atomic).
  - Customer status changes from "Booking" to "Closed".
- A closed booking cannot be reopened; Completed and Cancelled are terminal states.

#### REQ-F-BOOK-006 — Booking Detail View
**Priority:** Medium  
**Description:** Authorised users can view the full detail of a specific booking.  
**Acceptance Criteria:**
- Detail shows: Booking Date, Customer (name, phone, status), Unit (number, type, price, status), Booking Status, Marketing Staff, Created At timestamp.
- Admin and Executive Marketing can view any booking detail.
- Marketing can view detail of their own bookings only.

---

### 1.9 Dashboard Views

#### REQ-F-DASH-001 — Admin Dashboard
**Priority:** Critical  
**Description:** Admin sees a real-time summary of the entire sales pipeline on their home screen after login.  
**Acceptance Criteria:**
- **Customer Pipeline Summary:**
  - Total customers, broken down by status: New, Follow Up, Interested, Booking, Closed, Lost.
  - Count of unassigned customers (no marketing_id).
- **Unit Inventory Summary:**
  - Total units, broken down by status: available, reserved, sold.
- **Booking Summary:**
  - Total active bookings.
  - Total bookings created this month.
  - Total bookings cancelled this month.
- **Marketing Staff Performance Table:**
  - Per marketing staff: Name, Assigned Customers, Active Bookings, Closed (Sold) count, Last Follow-Up Date.
- **Recent Activity:**
  - Last 10 bookings created or updated (any status), with date, customer, unit, and status.
- All figures are calculated from live database data; no caching that would cause stale values.

#### REQ-F-DASH-002 — Executive Marketing Dashboard
**Priority:** Critical  
**Description:** Executive Marketing sees a read-only version of the pipeline overview.  
**Acceptance Criteria:**
- Contains the same panels as the Admin Dashboard (REQ-F-DASH-001).
- No action buttons or links that would initiate a write operation are present.
- Marketing Staff Performance table is prominent and sortable by Assigned Customers (desc) and Closed count (desc).
- Includes a follow-up recency indicator: customers with no follow-up in the last 7 days are highlighted.

#### REQ-F-DASH-003 — Marketing Dashboard
**Priority:** Critical  
**Description:** Marketing staff see a focused dashboard showing their own workload.  
**Acceptance Criteria:**
- **My Customers Summary:** Count of own customers by status (New, Follow Up, Interested, Booking, Closed, Lost).
- **My Active Bookings:** Count of own active bookings.
- **My Customer List:** Table of own customers (name, status, last follow-up date), with a direct link to each customer's detail page and a quick "Log Follow-Up" action link.
- **Customers needing follow-up:** Highlighted list of own customers with no follow-up logged in the last 7 days and status = Follow Up.
- **Available Units Quick View:** Count of units currently in available status, with a link to the full unit list.

---

### 1.10 AI Assistant

#### REQ-F-AI-001 — AI Chat Access
**Priority:** High  
**Description:** All authenticated users (Admin, Executive Marketing, Marketing) can access the AI chat assistant via a floating button present on all dashboard pages.  
**Acceptance Criteria:**
- A floating chat button is rendered on every authenticated dashboard page regardless of role.
- Clicking the button opens a chat panel (implemented as a shadcn/ui Sheet or Dialog).
- The chat panel opens without navigating away from the current page.

#### REQ-F-AI-002 — Natural Language Input (Bilingual)
**Priority:** High  
**Description:** The AI assistant accepts natural language questions typed in Bahasa Indonesia or English. The assistant always responds in the same language the user used (Indonesian question → Indonesian response; English question → English response).  
**Acceptance Criteria:**
- The chat input field accepts free-text questions in Bahasa Indonesia AND English without requiring any special syntax.
- The AI detects the language of the user's question and responds in that same language. If the user asks in Indonesian, the AI responds in Indonesian. If the user asks in English, the AI responds in English.
- Example queries that must work:
  - Marketing: "customer saya yang belum di-follow-up minggu ini?"
  - Marketing: "unit type 45 yang masih available?"
  - Admin: "marketing dengan customer terbanyak bulan ini?"
  - Admin: "customer yang belum di-assign?"
  - Executive: "conversion rate bulan Oktober?"
  - Executive: "rata-rata waktu lead sampai booking?"

#### REQ-F-AI-003 — SQL Generation from Natural Language
**Priority:** High  
**Description:** The AI generates a SQL query based on the user's natural language question, using the full database schema injected as context in the system prompt.  
**Acceptance Criteria:**
- The system prompt sent to Gemini includes the complete DDL schema of all tables (users, marketing, customer, property_unit, booking, follow_up).
- The system prompt includes the authenticated user's role and marketing_id where applicable.
- The AI returns a syntactically valid SQL SELECT query or a human-readable explanation when a query is not applicable.
- The AI never generates INSERT, UPDATE, DELETE, DROP, or DDL statements; the system strips and rejects any non-SELECT SQL before execution.

#### REQ-F-AI-004 — Query Execution and Result Display
**Priority:** High  
**Description:** The system executes the AI-generated SQL query against Neon PostgreSQL and returns results in a readable format in the chat panel.  
**Acceptance Criteria:**
- Query results are displayed as a formatted table if the result set contains multiple rows/columns.
- Single-value results (counts, averages) are displayed as a number with a brief label.
- Empty result sets display a clear message: "No data found for this query."
- If the AI returns a text explanation rather than SQL, it is displayed as plain text.

#### REQ-F-AI-005 — Role-Based Data Isolation
**Priority:** Critical  
**Description:** The AI assistant must respect role-based data isolation; Marketing staff can only query their own data.  
**Acceptance Criteria:**
- When the authenticated user has role `marketing`, all AI-generated queries that reference the `customers`, `follow_ups`, or `bookings` tables are automatically amended with a `WHERE marketing_id = <auth_user_marketing_id>` clause before execution, regardless of the AI's output.
- Admin and Executive Marketing roles receive unfiltered query results.
- The role isolation filter is applied server-side in the API route; it cannot be bypassed by the user's chat input.

#### REQ-F-AI-006 — Gemini 1.5 Flash as Primary Model
**Priority:** High  
**Description:** The system uses Google Gemini 1.5 Flash as the AI model for all text-to-SQL generation.  
**Acceptance Criteria:**
- All AI requests are sent to the Gemini 1.5 Flash API endpoint.
- The model ID used is `gemini-1.5-flash` (or the current stable equivalent).
- No other AI model or provider is used without explicit approval.

#### REQ-F-AI-007 — Fallback Key Rotation
**Priority:** High  
**Description:** The system implements a sequential fallback chain across six Gemini API keys to handle rate-limit errors during demonstrations where multiple users query simultaneously.  
**Acceptance Criteria:**
- Keys are attempted in order: `GEMINI_KEY_1` → `GEMINI_KEY_2` → `GEMINI_KEY_3` → `GEMINI_KEY_4` → `GEMINI_KEY_5` → `GEMINI_KEY_6`.
- If a key returns a rate-limit error (HTTP 429 or equivalent), the system immediately retries with the next key without surfacing an error to the user.
- If a key returns a non-rate-limit error, the error is re-thrown immediately without trying further keys.
- Each key corresponds to one team member's personal Gemini API quota.

#### REQ-F-AI-008 — Graceful Error on Key Exhaustion
**Priority:** High  
**Description:** If all six Gemini API keys are exhausted (all return rate-limit errors), the system displays a friendly error message to the user.  
**Acceptance Criteria:**
- The chat panel displays: "AI assistant is temporarily unavailable. All API quota has been exhausted. Please try again in a moment."
- No stack trace or internal error detail is exposed to the user.
- The chat input remains active so the user can retry.

#### REQ-F-AI-009 — Chat History Persistence (localStorage)
**Priority:** Medium  
**Description:** The AI chat history is persisted in the user's browser `localStorage`, survives tab close and reopen, and is cleared on logout. No chat data is written to the database.  
**Acceptance Criteria:**
- Messages (user questions and AI responses) are stored in `localStorage` under a per-user key (`tuscany_ai_chat_{userId}`).
- Closing and reopening the browser tab restores the conversation history from `localStorage`.
- Chat history is cleared from `localStorage` when the user logs out (in the `signOut` callback).
- No chat messages are written to the Neon database.

#### REQ-F-AI-010 — Response Time
**Priority:** Medium  
**Description:** AI assistant responses must be delivered within an acceptable time limit for standard queries.  
**Acceptance Criteria:**
- End-to-end response time (from user submitting question to result displayed) must be under 5 seconds for queries that return fewer than 100 rows.
- A loading indicator is displayed in the chat panel while waiting for the AI response and SQL execution.
- Queries returning more than 100 rows are truncated to 100 rows with a notice: "Showing first 100 results."

---

### 1.11 Landing Page (Phase 2 — Post-MVP)

> **Note:** All requirements in this section are deferred to Phase 2 and must not be built during MVP development.

#### REQ-F-LP-001 — Public Access Without Authentication
**Priority:** Medium (Phase 2)  
**Description:** The landing page is publicly accessible without requiring login.  
**Acceptance Criteria:**
- The root route (`/`) serves the public landing page.
- No authentication check or redirect to `/login` is applied to the root route.
- All other dashboard routes remain protected (no change to existing authentication behavior).
- The middleware matcher explicitly excludes `/` from authentication requirements.

#### REQ-F-LP-002 — Unit Information from Scraped Data
**Priority:** Medium (Phase 2)  
**Description:** The landing page displays property unit information sourced from data scraped from the official Tuscany Hills website using Playwright.  
**Acceptance Criteria:**
- A Playwright scraper script (`scripts/scrape-tuscany.ts`) fetches unit types, prices, and specifications from the official Tuscany Hills website URL (TBD).
- Scraped unit data is saved to `data/scraped-units.json` and seeded into the `units` table in Neon PostgreSQL.
- The landing page renders unit cards or a showcase section using this seeded data.
- If the official website is unavailable, the scraper fails gracefully with a logged error; existing data is not overwritten.

#### REQ-F-LP-003 — Inquiry Form Creates Lead
**Priority:** Medium (Phase 2)  
**Description:** The landing page includes a contact/inquiry form that creates a customer lead record in the system database.  
**Acceptance Criteria:**
- Form fields: Name (required), Phone (required), Email (optional), Interested Unit Type (optional, select from available types).
- On submission, a new record is created in the `customers` table with `status = 'new'` and `lead_source = 'website'`.
- No authentication is required to submit the form.
- After submission, a success message is shown: "Thank you! Our team will contact you shortly."
- Duplicate phone numbers are rejected with a user-friendly error.

#### REQ-F-LP-004 — AI Assistant on Landing Page
**Priority:** Low (Phase 2)  
**Description:** The landing page includes an AI assistant that answers property-related questions using a knowledge base derived from scraped website content.  
**Acceptance Criteria:**
- A floating chat button is present on the public landing page.
- The AI system prompt includes the contents of `data/knowledge-base.txt` (scraped property descriptions, facilities, location information, pricing context).
- The landing page AI does not have access to the internal database; it answers only from the knowledge base text.
- The same Gemini 1.5 Flash model and fallback key rotation (REQ-F-AI-006, REQ-F-AI-007) are used.
- No authentication is required to use the landing page AI assistant.

---

## 2. Non-Functional Requirements

### 2.1 Performance

#### NFR-001 — Page Load Time
**Description:** All pages must load within acceptable time limits on a standard office network.  
**Criteria:**
- Average page load time < 2 seconds on a local area network connection (measured from HTTP request to full DOM render).
- No single page query must execute more than 200ms of database time; queries exceeding this must be optimised with indexing.
- Dashboard aggregate queries must complete within 1 second even with 1,000 customer records and 10,000 follow-up records.

#### NFR-002 — Concurrent Users
**Description:** The system must remain responsive under realistic concurrent load.  
**Criteria:**
- System must support at least 20 concurrent authenticated users without degradation.
- No race conditions on unit status updates: booking creation must use database transactions to prevent two simultaneous bookings for the same unit from both succeeding.

#### NFR-003 — Database Query Efficiency
**Description:** Database queries must be optimised to avoid N+1 problems and missing indexes.  
**Criteria:**
- All list-view queries must fetch related data in a single SQL JOIN or a bounded set of queries — no N+1 patterns.
- The following columns must be indexed: `customers.marketing_id`, `customers.status`, `bookings.unit_id`, `bookings.customer_id`, `bookings.status`, `follow_ups.customer_id`, `follow_ups.marketing_id`.
- No full-table scan queries on tables expected to exceed 1,000 rows.

---

### 2.2 Security

#### NFR-004 — Authentication Security
**Description:** User authentication must follow current security best practices.  
**Criteria:**
- Passwords stored using bcrypt via `bcryptjs` with a cost factor of 12.
- No passwords stored in plain text or recoverable form.
- Authentication handled by NextAuth.js credentials provider; session stored as JWT.
- Login form is protected against brute-force via rate limiting: maximum 5 failed attempts per IP per minute; subsequent attempts return HTTP 429.

#### NFR-005 — Authorisation Enforcement (Server-Side)
**Description:** Access control must be enforced on the server, not only hidden in the UI.  
**Criteria:**
- Every API route that modifies data must check the authenticated user's role and ownership before executing (via `auth()` from `@/lib/auth`, NextAuth v5).
- Hiding a button in the UI is insufficient; the corresponding API route must also check role and session.
- A Marketing user accessing an admin-scoped API route must receive HTTP 403, not a redirect to a blank page.

#### NFR-006 — SQL Injection Prevention
**Description:** The application must not be vulnerable to SQL injection.  
**Criteria:**
- All database interactions use parameterized queries via the `postgres` npm package (tagged template literals: `` sql`SELECT ... WHERE id = ${id}` ``).
- String concatenation into SQL is strictly prohibited.
- No raw string-built queries anywhere in the codebase.

#### NFR-007 — Cross-Site Scripting (XSS) Prevention
**Description:** User-supplied content must be escaped before rendering.  
**Criteria:**
- React escapes all JSX output by default; `dangerouslySetInnerHTML` must not be used.
- Customer names, notes, and other user-entered text fields are safe by default via React rendering.
- Any future rich-text rendering must use a sanitisation library (e.g., DOMPurify).

#### NFR-008 — Input Validation
**Description:** All form inputs must be validated server-side before processing.  
**Criteria:**
- Zod schema validation is used in every API route for all create and update operations.
- Client-side validation (HTML5 attributes or React Hook Form + Zod resolver) may be added as a UX enhancement but is not a substitute for server-side validation.
- Validation error messages are displayed inline next to the relevant field.

#### NFR-009 — Data Isolation Between Marketing Users
**Description:** Marketing users must not be able to access data belonging to other marketing users through any mechanism.  
**Criteria:**
- Customer list queries for Marketing users must include a `WHERE marketing_id = $auth_user_marketing_id` clause at the SQL query level, not only at the UI level.
- Follow-up list queries for Marketing users must be scoped to their own marketing_id.
- Booking list queries for Marketing users must be scoped to their own marketing_id.

---

### 2.3 Usability

#### NFR-010 — Consistent Navigation
**Description:** Navigation must be consistent and role-appropriate across all pages.  
**Criteria:**
- A persistent sidebar or top navigation bar is present on all authenticated pages.
- Navigation items shown are limited to those accessible to the authenticated user's role.
- The current active page is visually indicated in the navigation.

#### NFR-011 — Form Feedback
**Description:** Users must receive clear feedback for all form submissions.  
**Criteria:**
- Successful create/update/delete operations display a success flash message (e.g., "Customer saved successfully.").
- Failed validations display field-level error messages adjacent to the relevant input.
- Destructive actions (delete, cancel booking, close booking) require an explicit confirmation step before executing.
- Long-running form submissions (if any) display a loading indicator to prevent double-submission.

#### NFR-012 — Status Indicators
**Description:** Status values must be visually distinguishable at a glance.  
**Criteria:**
- Customer Status: New (blue), Follow Up (yellow), Interested (teal), Booking (purple), Lost (red), Closed (green) — using Tailwind CSS badge classes.
- Unit Status: available (green), reserved (orange), sold (grey) — colour-coded in all list views and detail pages.
- Booking Status: Active (blue), Cancelled (red), Completed (green).

#### NFR-013 — Responsive Layout
**Description:** The system must be usable on tablets and desktop screens.  
**Criteria:**
- All pages must render correctly on viewport widths of 768px and above (tablet landscape and desktop).
- Mobile (< 768px) is best-effort for MVP; critical data must be readable but complex tables may scroll horizontally.
- No layout breaking on standard 1366×768 and 1920×1080 desktop resolutions.

#### NFR-014 — Date and Currency Formatting
**Description:** Dates and prices must be displayed in formats appropriate for Indonesian users.  
**Criteria:**
- Dates displayed in `DD MMM YYYY` format (e.g., "05 Oct 2026") or `DD/MM/YYYY` consistently throughout.
- Prices displayed in IDR with thousand separators (e.g., "Rp 850.000.000") — no decimal places for whole IDR amounts.
- Date input fields use standard HTML date pickers; stored in the database as `DATE` or `DATETIME` in ISO 8601 format.

---

### 2.4 Data Integrity

#### NFR-015 — Referential Integrity
**Description:** The database schema must enforce referential integrity through foreign key constraints.  
**Criteria:**
- `customers.marketing_id` references `marketing.id` (nullable; NULL when unassigned).
- `bookings.customer_id` references `customers.id` (NOT NULL).
- `bookings.unit_id` references `units.id` (NOT NULL).
- `follow_ups.customer_id` references `customers.id` (NOT NULL).
- `follow_ups.marketing_id` references `marketing.id` (NOT NULL).
- `marketing.user_id` references `users.id` (NOT NULL, UNIQUE).
- All foreign key relationships must be declared in database migrations with `ON DELETE CASCADE` or `ON DELETE RESTRICT` as appropriate to the business rule.

#### NFR-016 — Atomic Status Transitions
**Description:** Operations that update multiple records (booking + unit + customer status) must be atomic.  
**Criteria:**
- Booking creation (which also sets unit status to reserved and customer status to Booking) must execute within a single database transaction.
- Booking cancellation (which also sets unit status to available and customer status to Lost) must execute within a single database transaction.
- Booking closure (which also sets unit status to sold and customer status to Closed) must execute within a single database transaction.
- If any step in the transaction fails, all changes are rolled back and an error is returned to the user.

#### NFR-017 — No Orphaned Bookings
**Description:** Every booking must have a valid customer and unit reference at all times.  
**Criteria:**
- `bookings.customer_id` and `bookings.unit_id` are NOT NULL and enforced at the database level.
- Deleting a customer or unit that has any booking (active or historical) is blocked by a RESTRICT foreign key constraint.

#### NFR-018 — Unique Constraints
**Description:** Uniqueness rules must be enforced at the database level, not only application level.  
**Criteria:**
- `units.unit_number` has a UNIQUE index.
- `customers.phone` has a UNIQUE index.
- `users.email` has a UNIQUE index.
- `marketing.user_id` has a UNIQUE index.

#### NFR-019 — Soft Delete for Audit Trail
**Description:** Key records must not be permanently deleted in a way that destroys audit history.  
**Criteria:**
- Follow-up records use a `deleted_at` column; deletion sets the timestamp rather than removing the row.
- Booking records are never deleted; they are transitioned to Cancelled or Completed status.
- Customer records may be hard-deleted by Admin only when they have no associated bookings (active or historical).
- Admin-deleted customers with no booking history are permanently removed; customers with booking history retain a soft-delete marker (`deleted_at`).

#### NFR-020 — Timestamps on All Records
**Description:** All database tables must record creation and modification times.  
**Criteria:**
- All tables have `created_at` and `updated_at` columns (set via SQL `DEFAULT NOW()` and updated explicitly in UPDATE queries).
- `created_at` is set once on insert and never updated.
- `updated_at` reflects the last modification time and is set explicitly in every UPDATE statement.
- Timestamps are stored in UTC; display conversion to WIB (UTC+7) is handled at the presentation layer.
