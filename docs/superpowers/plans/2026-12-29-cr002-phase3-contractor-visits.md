# CR-002 Phase 3 — Contractor visits, payouts and Full service jobs: Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On a Full service job staff can plan who dismantles and installs each room, the job cannot get ahead of that work, and the Super Admin sees what REDUX owes.

**Architecture:** `contractor_assignments` (staff-readable) with its rooms, and `contractor_payouts` in a table of its own so BR-F5 is a row policy, not a column to remember. BR-F4 is one trigger on `job_units`, so the existing stage and handover functions stay as they are and Basic and demo jobs never reach it.

**Tech Stack:** Postgres/pgTAP, Next.js 16 server actions, Vitest.

**Spec:** `blueprint/08-change-requests/CR-002-installation-service-and-client-meeting.md` §4.4 (assignments, payouts), §4.5, BR-F4, F5.

**Execution:** Native, in the session that wrote the plan (the user asked for Phase 3 to start).

## Global Constraints

- Basic and demo jobs behave exactly as today. Stage keys do not change.
- Payout amounts: Super Admin only. Never customers, surveyors or care executives.
- Real cities stay off until the user approves this phase; staging and demo changes are asked for first.
- No workmanship warranty is promised (Q2 open); no tax is worked out on payouts (Q6 open).
- The public site names Full service only as "available in selected areas".

## Review Focus

1. A room that fails after installation goes back for rework: the old installation must not count for the next handover.
2. "Done" recorded by mistake starts the downtime clock: it must be reversible, but not after the fittings have left or the contractor was paid.
3. The visit happened yesterday and is recorded today: downtime starts when it happened.
4. A contractor drops out: the visit is cancelled with a reason and another is planned; history stays.
5. Some rooms of a visit are not finished: take them off the visit and plan another.

## Tasks

- [x] **1. Database** — `20261229003600_contractor_visits.sql`, `31_contractor_visits.test.sql`.
  Produces: `contractor_assignments`, `contractor_assignment_units`, `contractor_payouts`; `save_assignment(jsonb)`, `complete_assignment(uuid, timestamptz)`, `cancel_assignment(uuid, text)`, `save_payout(uuid, numeric, date, text)`; `job_contractor_visits(uuid)`; `job_installation_margin(uuid)`; `job_visit_needs(uuid)`; `stage_words(job_stage, text)`; rule `TN26`.
- [x] **2. Job page** — contractor visits panel, payouts and margin for the Super Admin, stage buttons that say what is missing, a Full service tag on the job list.
- [x] **3. Payouts due** on the contractors page.
- [x] **4. Words** — customer portal, WhatsApp stage words, website copy and terms.
- [ ] **5. Release** — docs, full checks, push, CI, staging migration (ask), types, demo, browser check.
  Done 29 Dec 2026: everything except the full browser flow on a new Full service order (adds demo data; ask first).
