# User Flow Documentation — Tuscany Hills Bandung

## Overview

This document describes every major user flow in the system using Mermaid flowcharts. Each flow includes: the diagram, a description of the happy path, and a list of edge cases and error states.

---

## 1. Authentication Flow

### Diagram

```mermaid
flowchart TD
    A([User opens browser]) --> B[Navigate to /login]
    B --> C[Login form rendered]
    C --> D[User enters email + password]
    D --> E{Credentials valid?}
    E -- No --> F[Show error: 'Email or password is incorrect']
    F --> C
    E -- Yes --> G{Check user role}
    G -- admin --> H[Redirect to /dashboard/admin]
    G -- executive --> I[Redirect to /dashboard/executive]
    G -- marketing --> J[Redirect to /dashboard/marketing]
    H --> K[Admin Dashboard]
    I --> L[Executive Dashboard]
    J --> M[Marketing Dashboard]
    K --> N{User clicks Logout}
    L --> N
    M --> N
    N --> O[Sign out via NextAuth signOut — session invalidated]
    O --> B
```

### Happy Path

1. User navigates to `/login`.
2. User enters valid email and password and clicks **Login**.
3. NextAuth v5 Credentials provider `authorize()` in `lib/auth.ts` verifies email + password.
4. Session `{ email, role, marketingId }` is created; user is redirected by role:
   - `admin` → `/dashboard/admin`
   - `executive` → `/dashboard/executive`
   - `marketing` → `/dashboard/marketing`
5. Dashboard loads with role-appropriate navigation and data.
6. User clicks **Logout** → `signOut()` destroys the session → redirected to `/login`.

### Edge Cases & Error States

| Scenario | Behavior |
|---|---|
| Wrong password | Error message: "Email or password is incorrect." Form stays filled (email preserved). |
| Empty email or password | Validation fails inline: "Email and password are required." |
| Invalid email format | Validation: "The email must be a valid email address." |
| Deactivated marketing account | `is_active = false` does not block login; deactivation only affects assignment rotation. Login succeeds normally. |
| User tries to access `/dashboard/admin` directly without login | `middleware.ts` redirects to `/login` with `callbackUrl` saved. |
| Authenticated user visits `/login` | Redirected to their role dashboard (no re-login needed). |
| Session expires during work | Next request redirects to `/login` with flash: "Your session has expired, please log in again." |

---

## 2. Customer Onboarding Flow

### Diagram

```mermaid
flowchart TD
    A([Admin is logged in]) --> B[Navigate to Customers list]
    B --> C[Click 'Add Customer']
    C --> D[Fill customer form: nama_customer, nomor_telepon, email, alamat, sumber_lead]
    D --> E{Form valid?}
    E -- No --> F[Show inline validation errors]
    F --> D
    E -- Yes --> G[Customer created with status_customer = 'New', marketing_id = NULL]
    G --> H[Admin on customer list page]
    H --> I[Find unassigned customer]
    I --> J[Click 'Assign' on customer row]
    J --> K[Assignment page loads — shows marketing list with recommendation]
    K --> L{Admin reviews rotation order}
    L --> M[Admin selects marketing and clicks 'Confirm Assignment']
    M --> N{Is reassignment?}
    N -- Yes, first assignment --> O[Set marketing_id]
    N -- Yes, reassignment --> P[Set marketing_id = new marketing]
    O --> Q[Redirect to customer list with flash 'Customer assigned successfully']
    P --> Q
    Q --> R[Customer appears in selected marketing's dashboard]
    R --> S([Marketing sees customer in 'My Customers'])
```

### Happy Path

1. Admin clicks **Customers → Add Customer**.
2. Admin fills in: nama_customer (required), nomor_telepon (required), email (optional), alamat (optional), sumber_lead (optional: WhatsApp / Instagram / Referral / Other).
3. On submit, customer is created with `status_customer = 'New'` and `marketing_id = NULL`.
4. Admin returns to customer list and locates the new unassigned customer.
5. Admin clicks **Assign** next to the customer.
6. Assignment page shows all active marketing staff ordered by spin wheel rotation, with the "recommended" (next in rotation) highlighted.
7. Admin selects a marketing person and clicks **Confirm Assignment**.
8. `marketing_id` is set. Customer appears in the selected marketing's **My Customers** list.

### Edge Cases & Error States

| Scenario | Behavior |
|---|---|
| Phone number already exists | Validation error: "This phone number is already registered." |
| No active marketing staff | Assignment page shows empty state: "No active marketing staff available. Please activate a marketing account first." Assign button is disabled. |
| Admin tries to assign already-assigned customer | Assignment form shows current marketing with a warning: "This customer is already assigned. Reassignment requires a reason." Reason field becomes required. |
| Admin submits reassignment with no reason | Validation error: "Reason is required for reassignment." |
| Customer deleted before assignment | Not possible if customer is in `Booking` state (controller blocks delete). |

---

## 3. Follow-up Flow

### Diagram

```mermaid
flowchart TD
    A([Marketing is logged in]) --> B[Navigate to My Customers]
    B --> C{Customer visible?}
    C -- No, different marketing owns it --> D[403 Forbidden page]
    C -- Yes --> E[Click customer name → Customer Detail page]
    E --> F[Click 'Log Follow-up']
    F --> G[Follow-up form: date, notes, result]
    G --> H{Form valid?}
    H -- No --> I[Show validation errors]
    I --> G
    H -- Yes --> J[Save FollowUp record]
    J --> K{Was customer status_customer 'New'?}
    K -- Yes --> L[Set customer.status_customer = 'Follow Up']
    K -- No --> M[If status_minat = 'Interested', set customer.status_customer = 'Interested'; else unchanged]
    L --> N[Redirect to customer detail with flash 'Follow-up logged']
    M --> N
    N --> O[Follow-up appears in history list]
    O --> P{Within 24h of creation?}
    P -- Yes --> Q[Edit link visible]
    P -- No --> R[Edit link hidden, follow-up locked]
    Q --> S[Click Edit → pre-filled edit form]
    S --> T{Valid edit?}
    T -- Yes --> U[Update FollowUp record]
    T -- No --> V[Show validation errors]
    V --> S
    U --> N
```

### Happy Path

1. Marketing navigates to **My Customers**.
2. Marketing clicks a customer name (only own customers are visible).
3. On customer detail page, marketing clicks **Log Follow-up**.
4. Marketing fills in: `tanggal_follow_up` (defaults to today), `metode_follow_up` (dropdown: WhatsApp / Phone / Meeting), `catatan_follow_up`, `status_minat` (dropdown: Interested / Considering / Not Interested).
5. On submit, a `follow_up` record is created with `marketing_id = session.user.marketingId`.
6. If `customer.status_customer == 'New'`, it is automatically updated to `Follow Up`. If `follow_up.status_minat == 'Interested'`, `customer.status_customer` is set to `Interested` (DATABASE §4).
7. Marketing is redirected back to customer detail with flash: "Follow-up logged successfully."
8. Follow-up appears in the history list. If within 24 hours, an **Edit** link is shown.

### Edge Cases & Error States

| Scenario | Behavior |
|---|---|
| Notes field has fewer than 10 characters | Validation: "Notes must be at least 10 characters." |
| Result not selected | Validation: "Please select a result." |
| Follow-up date is in the future | Validation: "Follow-up date cannot be in the future." |
| Editing after 24-hour window | Edit link is not rendered. Direct URL to edit page returns 403. |
| Marketing tries to log follow-up for another's customer | Controller checks `customer.marketing_id == session.user.marketingId`. Returns 403. |
| Customer status is `Booking` | Follow-ups can still be logged (marketing may still communicate). Status remains `Booking`. |
| Customer status is `Closed` or `Lost` | Follow-up log button is hidden in view. Direct POST returns 422 with error: "Cannot log follow-up for a closed or lost customer." |
| Admin edits any follow-up | No 24-hour restriction for admin. Admin uses admin follow-up routes. |

---

## 4. Booking Flow

### Diagram

```mermaid
flowchart TD
    A([Marketing is logged in]) --> B[Navigate to My Bookings → 'Create Booking']
    B --> C[Booking form loads]
    C --> D[Select customer from dropdown — own customers with status 'New', 'Follow Up' or 'Interested']
    D --> E[Select unit from dropdown — only 'available' units shown]
    E --> F[Set booking date — default today]
    F --> G{Form valid?}
    G -- No --> H[Show validation errors]
    H --> C
    G -- Yes --> I{Business rules check}
    I -- Customer already has active booking --> J[Error: 'This customer already has an active booking']
    I -- Unit no longer available --> K[Error: 'This unit is no longer available. Please select another.']
    I -- Customer not owned by this marketing --> L[403 Forbidden]
    I -- All checks pass --> M[DB Transaction begins]
    M --> N[Create booking record — status_booking: 'Active']
    N --> O[Set property_unit.status_unit = 'reserved']
    O --> P[Set customer.status_customer = 'Booking']
    P --> Q{Transaction success?}
    Q -- No --> R[Transaction rolled back, flash error shown]
    R --> C
    Q -- Yes --> S[Redirect to booking list with flash 'Booking created successfully']
    S --> T([Unit shows as 'reserved' — customer shows as 'Booking'])
```

### Happy Path

1. Marketing clicks **My Bookings → Create Booking**.
2. Booking form displays two dropdowns:
   - **Customer:** own customers with `status_customer` in (`New`, `Follow Up`, `Interested`)
   - **Unit:** all units with `status_unit = 'available'`
3. Marketing selects customer, selects unit, confirms booking date.
4. On submit, controller checks:
   - Customer belongs to current marketing user
   - Customer has no existing active booking
   - Unit is available (re-checked in transaction to prevent race)
5. DB transaction executes:
   - `INSERT INTO booking ...` with `status_booking = 'Active'`
   - `UPDATE property_unit SET status_unit = 'reserved'`
   - `UPDATE customer SET status_customer = 'Booking'`
6. Transaction commits. Redirect to booking list with flash success.

### Edge Cases & Error States

| Scenario | Behavior |
|---|---|
| Unit taken between form load and submit | Transaction-level check fails; unit dropdown re-checked. Flash: "This unit is no longer available." |
| Customer dropdown is empty | Shown if all customers are `Booking`, `Closed`, or `Lost`. Empty dropdown with message: "No eligible customers. Customers must be in 'New', 'Follow Up', or 'Interested' status." |
| Unit dropdown is empty | All units reserved/sold. Empty dropdown with message: "No available units at this time." |
| Marketing selects customer not in their list | Hidden by dropdown scoping, but controller double-checks; returns 403 if bypassed. |
| Database error during transaction | All three writes rolled back. Flash: "An error occurred. Please try again." |
| Booking date not filled | Validation: "Booking date is required." |

---

## 5. Booking Cancellation Flow

### Diagram

```mermaid
flowchart TD
    A([Marketing or Admin viewing booking]) --> B[Find active booking in list]
    B --> C[Click 'Cancel Booking' button]
    C --> D[Confirmation modal opens — shadcn Dialog/Sheet]
    D --> E[User reads: 'This action cannot be undone.']
    E --> F[User types cancellation reason in textarea]
    F --> G{Reason provided? min 10 chars?}
    G -- No --> H[Submit blocked — textarea shows error highlight]
    G -- Yes --> I[Click 'Yes, Cancel Booking']
    I --> J{Role check}
    J -- Marketing, not booking owner --> K[403 Forbidden]
    J -- Admin or booking owner --> L[DB Transaction begins]
    L --> M[Set booking.status_booking = 'Cancelled']
    M --> N[Set booking.tanggal_pembatalan = today]
    N --> O[Set booking.alasan_pembatalan = user input]
    O --> P[Set property_unit.status_unit = 'available']
    P --> Q[Set customer.status_customer = 'Lost']
    Q --> R{Transaction success?}
    R -- No --> S[Rollback, flash error]
    R -- Yes --> T[Redirect with flash 'Booking cancelled successfully']
    T --> U([Unit available again — customer status: Lost])
```

### Happy Path

1. Marketing (or Admin) locates an active booking in the list.
2. Clicks **Cancel Booking** → shadcn Dialog/Sheet modal opens with confirmation text and reason field.
3. User types a reason (min 10 characters).
4. Clicks **Yes, Cancel Booking**.
5. Controller verifies the booking belongs to the current marketing user (or user is admin).
6. DB transaction:
   - `booking.status_booking = 'Cancelled'`, `tanggal_pembatalan = today`, `alasan_pembatalan = input`
   - `property_unit.status_unit = 'available'`
   - `customer.status_customer = 'Lost'`
7. Transaction commits. Redirect with flash: "Booking cancelled successfully."

### Edge Cases & Error States

| Scenario | Behavior |
|---|---|
| Reason field left blank | Modal submit button disabled until reason has ≥10 characters (React state `disabled`). Server-side validation also enforces this. |
| Marketing tries to cancel another marketing's booking | Controller returns 403. |
| Booking is already cancelled | Cancel button not rendered. Direct PATCH returns 422: "This booking is already cancelled." |
| Unit was manually changed to sold before cancel | Controller checks `unit.status` in transaction. If not `reserved`, rolls back and shows: "Unit status conflict. Please contact admin." |
| Admin cancels a booking | No ownership check. Admin can cancel any active booking. Reason still required. |
| Database error | Rollback all three writes. Flash error. |

---

## 6. Unit Sold Flow

### Diagram

```mermaid
flowchart TD
    A([Admin is logged in]) --> B[Navigate to Admin → Bookings]
    B --> C[Find active booking to close]
    C --> D[Click 'View' → Booking detail page]
    D --> E[Click 'Mark as Sold' button]
    E --> F[Confirmation modal: 'This will mark the unit as Sold and close the customer. This cannot be undone.']
    F --> G{Admin confirms?}
    G -- No --> H[Modal closes, no change]
    G -- Yes --> I[POST /api/bookings/[id]/mark-sold]
    I --> J{Booking status = active?}
    J -- No --> K[422: 'Booking is not active']
    J -- Yes --> L[DB Transaction begins]
    L --> M[Set booking.status_booking = 'Completed']
    M --> N[Set property_unit.status_unit = 'sold']
    N --> O[Set customer.status_customer = 'Closed' — terminal states]
    O --> P{Transaction success?}
    P -- No --> Q[Rollback, flash error]
    P -- Yes --> R[Redirect to booking list with flash 'Unit marked as sold. Customer closed.']
    R --> S([Booking: Completed — Unit: sold — Customer: Closed — terminal])
```

### Happy Path

1. Admin navigates to **Admin → Bookings** and finds an active booking.
2. Admin clicks **View** → booking detail page.
3. Admin clicks **Mark as Sold**.
4. Confirmation modal warns: "This will mark the unit as Sold and the customer as Closed. This action cannot be undone."
5. Admin clicks **Confirm**.
6. POST request to `/api/bookings/[id]/mark-sold`.
7. Route verifies booking is `Active`.
8. DB transaction:
   - `booking.status_booking = 'Completed'`
   - `property_unit.status_unit = 'sold'`
   - `customer.status_customer = 'Closed'` (terminal states, DATABASE §4)
9. Redirect to booking list with flash success.

### Edge Cases & Error States

| Scenario | Behavior |
|---|---|
| Non-admin tries to access close route | `role:admin` middleware returns 403. |
| Booking already closed/sold | Controller checks unit status. If already `sold`, returns 422: "This unit is already sold." |
| Admin accidentally clicks — wants to undo | Cannot undo. `sold` and `closed` are terminal states. Admin must contact system administrator to manually revert in DB if truly necessary. Warning in modal makes this clear. |
| Database error | Rollback. Flash: "An error occurred. The sale was not recorded. Please try again." |
| Customer had a different booking previously cancelled | No conflict. Customer's current active booking is the one being closed. |

---

## 7. Executive Monitoring Flow

### Diagram

```mermaid
flowchart TD
    A([Executive logs in]) --> B[Redirect to /dashboard/executive]
    B --> C[Dashboard loads: summary cards + pipeline table + top marketing table]
    C --> D{Executive chooses what to view}
    D -- Customers --> E[Navigate to All Customers list]
    D -- Follow-ups --> F[Navigate to All Follow-ups list]
    D -- Bookings --> G[Navigate to All Bookings list]
    E --> H[Apply filter: status, marketing, date]
    H --> I[Filtered customer list — paginated]
    I --> J[Click customer row → Customer detail page]
    J --> K[View customer info, follow-up history, booking detail — read only]
    F --> L[Apply filter: marketing, result, date range]
    L --> M[Filtered follow-up list — paginated]
    G --> N[Apply filter: status, marketing, date range]
    N --> O[Filtered booking list — paginated]
    O --> P[Click booking row → Booking detail page]
    P --> Q[View full booking info — read only]
    K --> R{Any edit action attempted?}
    Q --> R
    R -- Direct URL to edit/create/delete --> S[405 Method Not Allowed or 403]
    R -- No edit attempted --> T([Executive continues monitoring])
```

### Happy Path

1. Executive logs in → redirected to `/dashboard/executive`.
2. Dashboard shows: Total Customers, Available/Reserved/Sold units, Active Bookings, Marketing Staff Count, customer pipeline counts by status, top marketing table.
3. Executive clicks **All Customers** in sidebar.
4. Executive applies filters (status dropdown, marketing dropdown) → filtered list updates on submit.
5. Executive clicks a customer row → Customer detail page shows full info: contact details, assigned marketing, follow-up history (newest first), active booking (if any). No edit buttons present.
6. Executive navigates to **All Follow-ups** → applies date range and result filters → reviews notes.
7. Executive navigates to **All Bookings** → applies status filter → clicks a booking to view full detail.
8. Throughout session, no create/edit/delete actions are possible.

### Edge Cases & Error States

| Scenario | Behavior |
|---|---|
| Executive navigates to `/dashboard/admin` | `middleware.ts` redirects to `/dashboard` (own role home). |
| Executive navigates to `/dashboard/marketing/customers/{id}` | `middleware.ts` redirects to `/dashboard` (own role home). |
| Executive tries POST to any route | No POST routes exist under `/dashboard/executive/*`. API routes return 403/405. |
| Executive clicks back button after filter | Filter state preserved via GET params in URL — browser back works correctly. |
| Data updates while executive is viewing | Page refresh reflects latest data (no real-time). Executive must refresh to see changes. |
| Executive dashboard shows 0 customers | Empty state cards show "0" — not an error. System is newly initialized. |
| Executive filters with date range — end before start | Validation on date range: "End date must be after start date." Returns to list with error. |
