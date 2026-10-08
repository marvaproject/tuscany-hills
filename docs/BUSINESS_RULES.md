# Business Rules — Tuscany Hills Bandung

## Overview

This document defines the authoritative business rules for the Tuscany Hills property marketing and sales management system. All rules must be enforced at the application layer (controller + service logic) and, where applicable, at the database layer (constraints, foreign keys). UI restrictions (hiding buttons, disabling fields) are a secondary safeguard and do not replace server-side enforcement.

---

## 1. Role × Resource × Action Matrix

The following table defines what each role is permitted to do for each resource. Actions: **C** = Create, **R** = Read, **U** = Update, **D** = Delete, **A** = Assign, **—** = Not permitted.

### Customer

| Action | Admin | Executive | Marketing |
|---|---|---|---|
| Create | ✓ | — | — |
| Read (any customer) | ✓ | ✓ | own only |
| Update | ✓ | — | — |
| Delete | ✓ (if not booked) | — | — |
| Assign to marketing | ✓ | — | — |
| Reassign to different marketing | ✓ (with reason) | — | — |
| View follow-up history | ✓ | ✓ | own customers only |

**Notes:**
- Marketing reads only customers where `customer.marketing_id = session.user.marketingId`.
- Deletion of a customer with `status = booked` is blocked regardless of role.

---

### Unit

| Action | Admin | Executive | Marketing |
|---|---|---|---|
| Create | ✓ | — | — |
| Read | ✓ | ✓ | ✓ (available units only in booking form) |
| Update | ✓ | — | — |
| Delete | ✓ (if available) | — | — |
| View status | ✓ | ✓ | ✓ |
| Manually change status | Admin only (restricted — see Unit Status Transition Rules) | — | — |

**Notes:**
- Marketing sees unit list only within the booking creation form (available units only).
- Admin cannot set status to `reserved` manually — reserved is set only via booking creation.
- Admin cannot set status to `available` manually — available is restored only via booking cancellation.
- Admin can only set status to `sold` via the "Mark as Sold" booking close action.

---

### Booking

| Action | Admin | Executive | Marketing |
|---|---|---|---|
| Create | — | — | own customers only |
| Read (any booking) | ✓ | ✓ | own bookings only |
| Cancel | ✓ (any) | — | own bookings only |
| Mark as Sold/Closed | ✓ | — | — |
| Delete (hard) | — | — | — |

**Notes:**
- Bookings are never hard-deleted. Cancellation sets `status = cancelled`.
- "Mark as Sold" is a distinct action from cancellation. It does not set `booking.status = cancelled`; the booking record remains `active` as the completed sale record.

---

### Follow-up

| Action | Admin | Executive | Marketing |
|---|---|---|---|
| Create | — | — | own customers only |
| Read | ✓ | ✓ | own customers only |
| Update | ✓ (any, anytime) | — | own, within 24h |
| Delete | ✓ | — | — |

---

### Marketing Account

| Action | Admin | Executive | Marketing |
|---|---|---|---|
| Create | ✓ | — | — |
| Read | ✓ | ✓ (name + stats only) | self only |
| Update | ✓ | — | — |
| Activate/Deactivate | ✓ | — | — |
| Delete (hard) | — | — | — |

**Notes:**
- Marketing accounts with active customers cannot be deleted (delete is rejected with an error).
- There is no `is_active` flag on the `marketing` table; removal of login access is done by deleting the linked `users` row, the `marketing` row itself is kept for history.

---

### Dashboard

| Action | Admin | Executive | Marketing |
|---|---|---|---|
| View own role dashboard | ✓ | ✓ | ✓ |
| View another role's dashboard | — | — | — |

---

## 2. Customer Assignment Rules

### Spin Wheel Order (Round-Robin)

Assignment follows a deterministic round-robin rotation based on the following algorithm:

1. Query all `marketing` rows.
2. Compute the count of currently assigned customers (`assigned_customers_count`) for each marketing user.
3. Order by `assigned_customers_count ASC`, then by `marketing.created_at ASC` (tiebreak: earliest created = highest priority).
4. The first result is the **recommended next assignment**. (`marketing.assignment_order` is the spin-wheel round-robin counter for future auto-rotation.)

```sql
-- Implementation reference
-- Raw SQL via postgres npm package
SELECT
  m.id,
  m.created_at,
  COUNT(c.id) FILTER (
    WHERE c.status_customer NOT IN ('Closed', 'Lost')
  ) AS assigned_customers_count
FROM marketing m
LEFT JOIN customer c ON c.marketing_id = m.id
GROUP BY m.id, m.created_at
ORDER BY assigned_customers_count ASC, m.created_at ASC
LIMIT 1;
```

The count excludes `Closed` and `Lost` customers to reflect active workload only.

### Assignment Execution Rules

- Admin executes all assignments manually. There is no auto-assign on customer creation.
- A newly created customer starts with `marketing_id = NULL`.
- The recommended marketing is highlighted in the assignment UI but admin can override and select any active marketing.
- One customer maps to exactly one marketing at any point in time.
- Marketing staff cannot view or interact with customers not assigned to them.
- Marketing staff cannot request or initiate reassignment.

### Reassignment Rules

- Admin can reassign a customer from one marketing to another.
- Reassignment is only allowed if the customer does not have an active booking (`status_customer != 'Booking'`).
- A reassignment requires a mandatory text reason.
- The reason is appended to `customers.notes` in the format:
  ```
  [REASSIGNED 2024-01-15 14:30 by admin@tuscany.test]
  From: Marketing Name A → To: Marketing Name B
  Reason: [user-provided reason]
  ```
- Reassigned customer immediately disappears from the previous marketing's list and appears in the new marketing's list.
- If a customer has `status_customer = 'Follow Up'` when reassigned, the status is preserved (not reset to `New`).

---

## 3. Unit Status Transition Rules

Unit status is a strictly controlled state machine. Only the transitions listed below are permitted. All others must be blocked at the application layer with an appropriate error response.

### Permitted Transitions

| From | To | Trigger | Actor |
|---|---|---|---|
| `available` | `reserved` | Booking created | Marketing (own customer) |
| `reserved` | `available` | Booking cancelled | Marketing (own booking) or Admin |
| `reserved` | `sold` | Admin marks booking as closed | Admin only |

### Forbidden Transitions

| Transition | Reason |
|---|---|
| `sold` → any | Terminal state. Irreversible by design. |
| `available` → `sold` | Must go through `reserved` first (requires a booking). |
| `reserved` → `reserved` | Unit is already reserved — cannot create a second active booking. |
| Manual set to `reserved` | `reserved` is only set programmatically by booking creation logic. |
| Manual set to `available` | `available` is only restored programmatically by booking cancellation logic. |

### Enforcement

- Transitions are executed within a PostgreSQL transaction (BEGIN / COMMIT).
- Before writing, the API route re-reads `unit.status` from the database inside the transaction (prevents race condition).
- If the status does not match the expected pre-condition, the transaction rolls back and the user receives a descriptive error message.
- Admin unit edit form: if `unit.status` is `reserved` or `sold`, the status field is read-only (rendered as text, not an input). Admin cannot manually type a different status.

---

## 4. Booking Rules

### One Active Booking Per Unit

- At any given time, a unit may have at most one booking with `status_booking = 'Active'`.
- This is enforced at the API route layer: before creating a booking, the route checks `SELECT 1 FROM booking WHERE unit_id = $unitId AND status_booking = 'Active'`.
- If a row is found, booking creation is rejected with error: "This unit already has an active booking."
- Additionally, enforce at the database layer with a partial unique index (see `sql/schema.sql`):
  ```sql
  -- PostgreSQL supports partial indexes natively.
  CREATE UNIQUE INDEX booking_unit_active_unique
    ON booking (unit_id)
    WHERE status_booking = 'Active';
  ```

### One Active Booking Per Customer

- A customer may have at most one active booking at a time.
- Enforced by checking `SELECT 1 FROM booking WHERE customer_id = $customerId AND status_booking = 'Active'` before creating a new booking.
- If a row is found, error: "This customer already has an active booking."
- The customer dropdown in the booking form pre-filters to exclude customers with status `Booking`, providing UX-level protection in addition to server-side enforcement.

### Marketing Ownership Constraint

- Marketing can only create bookings for customers where `customer.marketing_id = session.user.marketingId`.
- Enforced in the API route:
  ```typescript
  const session = await auth();
  if (customer.marketing_id !== session.user.marketingId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  ```
- This check runs even if the request is crafted manually (bypassing the form).

### Cancellation Rules

- Cancellation requires `alasan_pembatalan` (text, minimum 10 characters, maximum 1000 characters).
- Marketing can cancel their own active bookings.
- Admin can cancel any active booking.
- Executive cannot cancel bookings.
- On cancellation, `tanggal_pembatalan` is set to today and `status_booking` becomes `Cancelled`. The linked unit returns to `available` and the customer returns to a pre-booking pipeline status.
- Cancelled bookings are retained in the database permanently for audit purposes.
- A cancelled booking cannot be uncancelled. If a new booking is needed for the same customer and unit, a new booking record must be created.

### Admin Close/Sold Rules

- Only admin can mark a booking as sold.
- The booking must have `status_booking = 'Active'`.
- On close: `booking.status_booking = 'Completed'` (NOT `Cancelled`), `property_unit.status_unit = 'sold'`, `customer.status_customer = 'Closed'`. These are terminal.
- No reason is required for marking as sold (it is a positive completion, not a rejection).

---

## 5. Customer Status Transition Rules

Customer status follows a linear state machine with two terminal states.

### State Machine Diagram

```
New → Follow Up → Interested → Booking → Closed    (terminal)
                                   ↘ Lost          (terminal, but admin can reopen)
```

### Permitted Transitions

| From | To | Trigger | Actor |
|---|---|---|---|
| `New` | `Follow Up` | First follow-up logged for customer | System (automatic on follow-up save) |
| `Follow Up` | `Interested` | Positive follow-up result | System (on follow-up with status_minat = Interested) |
| `Interested` | `Booking` | Booking created for customer | System (automatic on booking save) |
| `Booking` | `Lost` | Booking cancelled | System (automatic on booking cancel) |
| `Booking` | `Closed` | Admin marks booking as sold | System (automatic on booking close) |
| `Lost` | `New` | Admin reopens customer | Admin only (manual override) |

### Forbidden Transitions

| Transition | Reason |
|---|---|
| `Closed` → any | Terminal. Cannot be reopened or modified. |
| `New` → `Booking` | Must go through `Follow Up` / `Interested` first. |
| `Follow Up` → `Closed` | Cannot close without a booking. |
| `Lost` → `Follow Up` | Reopen goes back to `New`, not `Follow Up`. |
| Any → manual set by marketing | Marketing cannot manually set customer status. All transitions are system-triggered. |
| Any → manual set by executive | Executive has read-only access. |

### Admin Reopen Rule

- Admin can reopen a `Lost` customer by setting status back to `New`.
- Reopen is available via a button on the customer detail page (admin only).
- Reopening clears `marketing_id` (customer becomes unassigned — must be re-assigned via spin wheel).
- The follow-up history is preserved.

### Automatic Transition Logic (Code Reference)

```typescript
// after saving follow-up:
if (customer.status_customer === 'New') {
  await sql`UPDATE customer SET status_customer = 'Follow Up', updated_at = NOW() WHERE id = ${customerId}`;
}

// after saving booking:
await sql`UPDATE customer SET status_customer = 'Booking', updated_at = NOW() WHERE id = ${customerId}`;

// after cancellation:
await sql`UPDATE customer SET status_customer = 'Lost', updated_at = NOW() WHERE id = ${customerId}`;

// after closing (admin marks as sold):
await sql`UPDATE customer SET status_customer = 'Closed', updated_at = NOW() WHERE id = ${customerId}`;
```

---

## 6. Follow-up Rules

### Ownership & Access

- Marketing can create follow-ups only for customers where `customer.marketing_id = session.user.marketingId`.
- Marketing can view only follow-ups for their own customers.
- Admin can view, edit, and delete any follow-up.
- Executive can view all follow-ups (read-only).

### Edit Window

- Marketing can edit a follow-up only if both conditions are true:
  1. `follow_ups.marketing_id = session.user.marketingId` (created by themselves)
  2. `follow_ups.created_at >= NOW() - INTERVAL '24 hours'`
- After 24 hours, the follow-up is locked for marketing. The edit link is hidden in the UI, and a direct URL to the edit page returns 403.
- Admin has no time restriction. Admin can edit any follow-up at any time.
- There is no hard delete for follow-ups by marketing. Only admin can delete follow-ups.

### Status Minat Enum

The `status_minat` column is nullable with exactly three allowed values (`CHECK IN ('Interested', 'Considering', 'Not Interested')`):

| Value | Meaning |
|---|---|
| `Interested` | Customer expressed clear interest in purchasing |
| `Considering` | Customer is still considering / asked to be contacted again later |
| `Not Interested` | Customer declined or showed no interest |

- `status_minat` is nullable — marketing may log a follow-up without recording an interest level.
- `status_minat = 'Interested'` triggers `customer.status_customer → 'Interested'` (DATABASE §4). Other values do not change customer status.
- Status minat is displayed as a color-coded badge in all list and detail views.

### Follow-up Date Rules

- `follow_up_date` must be a valid date.
- `follow_up_date` cannot be in the future (marketing cannot pre-log a follow-up before it happens).
- `follow_up_date` can be in the past (backdating is allowed to record follow-ups that were done but not logged immediately).
- Validation: `date|before_or_equal:today`

### Volume Limits

- No hard limit on the number of follow-ups per customer.
- All follow-ups are retained permanently for audit and history purposes.
- The customer detail page shows the 10 most recent follow-ups, with a "View all" link to the full history page.

---

## 7. Data Integrity Rules

### Cascading Behavior

| Parent deleted | Child behavior |
|---|---|
| `users` (marketing) deleted | Login access removed; `marketing` row kept for history |
| `marketing` deleted | BLOCKED if active customers reference it |
| `customer` deleted | `follow_up` cascade delete; blocked if active booking exists |
| `property_unit` deleted | BLOCKED if `status_unit != 'available'` |
| `booking` deleted | Never hard-deleted |
| `follow_up` deleted | Admin only; no cascade |

### Unique Constraints

| Table | Column(s) | Constraint |
|---|---|---|
| `users` | `email` | Unique |
| `marketing` | `marketing_code` | Unique |
| `customer` | `customer_code` | Unique |
| `property_unit` | `unit_code`, `nomor_unit` | Unique (each) |
| `booking` | `booking_code` | Unique |
| `follow_up` | `follow_up_code` | Unique |

### Non-nullable Fields (Must Always Have a Value)

| Table | Field |
|---|---|
| `users` | `email`, `password_hash`, `role` |
| `marketing` | `marketing_code`, `nama_marketing`, `nomor_telepon` |
| `customer` | `customer_code`, `nama_customer`, `nomor_telepon`, `tanggal_lead_masuk`, `status_customer` |
| `property_unit` | `unit_code`, `nomor_unit`, `tipe_unit`, `luas_tanah`, `luas_bangunan`, `harga_unit`, `status_unit` |
| `booking` | `booking_code`, `customer_id`, `unit_id`, `tanggal_booking`, `status_booking` |
| `follow_up` | `follow_up_code`, `customer_id`, `marketing_id`, `tanggal_follow_up`, `metode_follow_up` |

### Audit Trail

- All tables have `created_at` and `updated_at` timestamps (set via `DEFAULT NOW()` in schema; updated explicitly in UPDATE queries).
- Customer notes field serves as a manual audit log for reassignments and reopens.
- Booking cancellation stores reason + date in structured fields (`alasan_pembatalan`, `tanggal_pembatalan`).
- No separate audit log table is required for MVP scope.

---

## 8. Access Control Enforcement Checklist

Every API route handler must perform these checks before executing business logic:

### For Marketing routes:
1. Session exists (`const session = await auth()` from `@/lib/auth` — handled by middleware/proxy and rechecked in route)
2. `session.user.role === 'marketing'`
3. The resource belongs to the current user (e.g., `customer.marketing_id === session.user.marketingId`)
4. The requested action is allowed on the current resource status (e.g., cannot log follow-up on closed customer)

### For Admin routes:
1. Session exists
2. `session.user.role === 'admin'`
3. Business rule pre-conditions met (e.g., unit status is `available` before delete)

### For Executive routes:
1. Session exists
2. `session.user.role === 'executive'`
3. Only GET routes exist — no POST/PATCH/DELETE routes registered

### Failure Responses:
- Authentication failure → redirect to `/login` (via `middleware.ts`) or `401` in API routes
- Authorization failure (wrong role) → HTTP 403 JSON response
- Ownership failure (own resource only) → HTTP 403 JSON response
- Business rule violation → HTTP 422 JSON response with descriptive `error` field
- Status pre-condition failure → HTTP 422 JSON response with descriptive `error` field
