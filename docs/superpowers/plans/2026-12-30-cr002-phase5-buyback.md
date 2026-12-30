# CR-002 Phase 5 — Buyback of old fittings: Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** When a customer replaces fittings, REDUX can offer to buy the old ones, record the customer's answer, and track collection and payment without touching the quotation or invoice.

**Architecture:** One `buybacks` record per offer with `buyback_items` tied to the approved quotation's *replace* lines. All writes go through functions; the totals of quotations and invoices are never read or written by them (BR-BB1). Collected fittings can enter stock as ordinary append-only movements.

**Tech Stack:** Postgres/pgTAP, Next.js 16 server actions, Vitest.

**Spec:** `blueprint/08-change-requests/CR-002-installation-service-and-client-meeting.md` §4.7, BR-BB1. Tax questions: `blueprint/08-change-requests/CR-002-ca-questions.md`.

**Status:** Draft, awaiting the user's review. Nothing is built.

## Global Constraints

- Only fittings being **replaced** (`quotation_lines.kind = 'work'`, work type `replace_eurobrass`). Restored fittings go back to the customer.
- Not a discount: no quotation, invoice, payment or *You save* figure changes (BR-BB1).
- **No tax is calculated, and no tax document is produced, until the CA answers.** The screens say "value agreed" and "tax treatment to be confirmed".
- Values are typed by the Super Admin. No default value or price list is assumed (Q6 open).
- No customer WhatsApp in this phase: a new template needs Meta's approval. The offer shows in the portal.
- Jobs without a buyback, and demo jobs, behave exactly as today.

## Decisions for the user to confirm

| # | Proposed | Why |
|---|---|---|
| 1 | The customer accepts or declines in the portal; staff can also record an answer given by phone, with a note | Hotels often answer by phone; the record shows which it was |
| 2 | An accepted offer is not edited. It is cancelled with a reason and a new one is made | The customer's answer must match the amount they saw |
| 3 | Super Admin makes offers and records payment; care executives see them; surveyors see the list to collect, without values | Same split as contractor payouts, except that the customer sees this amount |
| 4 | Fittings are recorded as collected only after the customer accepts and the room is dismantled | Nothing leaves the property without agreement |

## Review Focus

1. The customer accepts while staff are changing the offer: only the amount shown on screen can be accepted.
2. Fewer fittings are collected than agreed: the collected quantity is recorded and the amount due follows it.
3. The same fitting is offered twice, or in two live offers: refused.
4. A colleague from another customer opens the offer's address: not found.
5. Collected is recorded twice (double click): stock is received once.

## Tasks

### Task 1: Database

**Files:** Create `supabase/migrations/20261230003800_buyback.sql`, `supabase/tests/33_buyback.test.sql`.

**Produces:**
- `buybacks` (`job_id`, `status` `offered|accepted|declined|collected|settled|cancelled`, `answered_at`, `answered_by`, `answer_source` `portal|staff`, `answer_note`, `cancel_reason`, `collected_on`, `settled_on`, `settlement_reference`); at most one live buyback per job.
- `buyback_items` (`buyback_id`, `quotation_line_id`, `qty`, `unit_value numeric(12,2)`, `collected_qty`).
- `save_buyback(jsonb) returns uuid`, `answer_buyback(p_id uuid, p_accept boolean, p_expected_total numeric, p_note text) returns void`, `collect_buyback(p_id uuid, p_items jsonb, p_on date) returns void`, `settle_buyback(p_id uuid, p_on date, p_reference text) returns void`, `cancel_buyback(p_id uuid, p_reason text) returns void`, `job_buyback(p_job uuid)`.
- Stock category `salvage`; rule `TN27` (customer answered a buyback offer, in-app, admin).

- [x] Write the failing pgTAP tests, one per rule: a restore line is refused; quotation and invoice totals are identical before and after a full buyback (BR-BB1); `p_expected_total` that differs is refused; an accepted offer cannot be edited; collection before acceptance or before `removal_pickup` is refused; `collected_qty` above `qty` is refused; settling before collection is refused; a second live buyback is refused; another customer sees no row; a surveyor sees no value; a cc_exec cannot write; collecting twice makes one stock movement.
- [x] Write the migration: RLS on both tables with written policies, audit triggers, functions locked to `authenticated`, errors citing BR-BB1.
- [x] `node --env-file=.env.local scripts/migration-dry-run.mjs supabase/migrations/20261230003800_buyback.sql --tests` — every file passes, rolled back.
- [x] Commit.

### Task 2: Job page (staff)

**Files:** Create `lib/actions/buyback.ts`, `components/features/buyback-panel.tsx`; modify `app/staff/(shell)/jobs/[id]/page.tsx`.

- [x] Panel "Buyback of old fittings", shown only when the job has replace lines: make an offer, record an answer, collect, settle, cancel.
- [x] Empty state: "No offer made. The customer keeps the old fittings."
- [x] Optional on collection: receive into a `salvage` stock item, naming the job.
- [x] Commit.

### Task 3: Customer portal

**Files:** Modify `app/portal/(app)/jobs/[id]/page.tsx`; create `components/portal/buyback-offer.tsx`.

- [x] Card with fittings, quantity and value, **Accept offer** / **Keep my fittings**, and the line "This is separate from your quotation and invoice."
- [x] After the answer: what was agreed, collected on, paid on with the reference.
- [x] Commit.

### Task 4: Overview, stock and documents

**Files:** Modify `app/staff/(shell)/admin/stock/page.tsx` (category "Salvage"), the job list (buyback payments due, Super Admin only), `blueprint/02-product/05-business-rules.md` (BR-BB1), the glossary, `DEMO-GUIDE.md`.

- [x] Commit.

### Task 5: Release

- [x] Lint, types, Vitest, pgTAP, production build, push, CI green.
- [x] **Ask** before the staging migration and the demo deploy.
- [x] Browser run: offer, accept in the portal, collect, settle; quotation and invoice totals unchanged.

## After the CA answers (not in this plan)

GST on the purchase, any reverse charge or TDS, and the purchase document. Written as an addition to this phase once the answers are in.
