# CR-002 Phase 2 — Areas, contractors and service packages on quotes: Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A quotation can be Basic or Full service (dismantling and installation), priced from its own rate card, and only where REDUX has opened the city and has a contractor.

**Architecture:** Installation prices are a table beside `rate_card_items`, frozen by the same trigger. Full service adds `kind = 'installation'` lines to the quote, so discount, GST, invoice and PDF work through the existing calculation. The other package's total is stored on the quote at issue, because the customer cannot read the rate card and the sent quote must not change.

**Tech Stack:** Postgres/pgTAP, Next.js 16 server actions, Vitest, Expo/SQLite.

**Spec:** `blueprint/08-change-requests/CR-002-installation-service-and-client-meeting.md` §4.3, §4.4 (areas, contractors), BR-F1, F2, F3, F5. Assignments, job rules and stage words (BR-F4) are phase 3.

**Execution:** Native, in the session that wrote the plan (the user asked for Phase 2 to start).

## Global Constraints

- Q1 is unanswered: prices are **per fitting**, and ₹2,000 is the installation difference (user agreed to build on this). No amount is a constant in code.
- `cities.full_service_enabled` is seeded off everywhere and stays off until Phase 3 is approved.
- Existing quotes and jobs do not change. Basic quotes keep the same lines and totals.
- Contractor payout is readable by the Super Admin only.
- Sent quotes are immutable; changing package after sending is a new version.

## Review Focus

1. Everything that counts quote lines as fittings (handover message, account summary, reports, restored fittings, "Request again") must not count installation lines.
2. The city is switched off, or its last contractor deactivated, between choosing Full service and issuing.
3. A new version of a Full service quote, and one whose package is changed, keeps the old restoration prices.
4. A rate card with no price for one fitting type: say which, and leave the quote as it was.
5. A discounted or inter-state quote: the "other package" total equals what switching really gives.

## Tasks

- [x] **1. Database** — `supabase/migrations/20261229003500_service_packages.sql`, `supabase/tests/30_service_packages.test.sql`.
  Produces: `installation_prices`; `contractors`, `contractor_cities`, `save_contractor(jsonb)`; `quotations.service_package`, `.other_package_total`; `quotation_lines.kind`; `set_quote_package(uuid, text)`; `quote_full_service_gap(uuid) → no_city|city_closed|no_contractor|no_price|null`; `full_service_city_ids()`; `area_service_overview()`; `quote_package_requests`, `request_other_package(uuid)`; rule `TN25`.
- [x] **2. Admin** — installation column and "set for every fitting" on the rate card; `/staff/admin/areas` for cities and contractors.
- [x] **3. Quotes** — package control on a draft, package shown on the quote, document and portal, customer request, line readers filtered to `kind = 'work'`.
- [x] **4. Surveyor app** — Full service total on the on-site estimate where the area is open (local schema v3); shared calculation in `lib/services/installation.ts` with unit tests.
- [ ] **5. Release** — docs, full checks, push, CI, staging migration (ask), types, demo, browser check.
