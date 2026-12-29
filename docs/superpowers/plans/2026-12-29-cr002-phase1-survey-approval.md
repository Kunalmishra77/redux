# CR-002 Phase 1 — Decision pending and survey approval: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show who has a live quote and has not decided, and stop a quote being issued until the Super Admin approves the on-site survey behind it.

**Architecture:** Approval state lives on `surveys` and is maintained by triggers, so every path that submits a survey or changes an assessment is covered. The gate is in `freeze_quote_for_issue()`. Approving also rebuilds unsent drafts, so the issued quote always carries the approved prices. The pipeline label is a rename plus a pure function over the lead's quotations.

**Tech Stack:** Postgres/pgTAP (Supabase), Next.js 16 server actions, Vitest, Expo/SQLite.

**Spec:** `blueprint/08-change-requests/CR-002-installation-service-and-client-meeting.md` §4.1, §4.2, BR-S12

**Execution:** Native, in the session that wrote the plan (the user asked for Phase 1 to start).

## Global Constraints

- The lead status key stays `quoted`; only its label becomes **Decision pending**.
- Only on-site surveys (`mode = 'onsite'`) are gated; self-assessments are not.
- The Super Admin is the supervisor; no new role.
- Setting `survey_approval_required`, seed `true`. Surveys submitted before release count as approved.
- Migrations are forward-only. pgTAP runs through `pnpm db:dry-run`, which rolls back.
- Staging is migrated only after CI is green on the branch.

## Review Focus

1. A draft quote built before the recommendation changed: approval must issue the new price, not the old one.
2. A phone retrying an identical assessment after submission: approval must survive.
3. A survey sent back after its quote was already sent: refused.
4. A quote past its validity date that the nightly sweep has not marked yet: shown as expired.
5. A sent-back survey resubmitted from the app: returns to `pending`, and the old note is cleared.

---

### Task 1: Approval in the database

**Files:**
- Create: `supabase/migrations/20261229003400_survey_approval.sql`, `supabase/tests/29_survey_approval.test.sql`
- Modify: fixtures in existing `supabase/tests/*.test.sql` that issue quotes; `types/database.ts`

**Interfaces (produces):**
- `surveys.approval_status` (`pending|approved|sent_back`, null until submitted), `approval_note`, `approval_by`, `approval_at`
- `decide_survey(p_survey uuid, p_approve boolean, p_note text default null) returns void`
- `fill_quote_lines(p_quote uuid) returns void` (internal), used by `create_quote_from_survey()` and by approval
- Notification rules `TN23 survey_to_approve` (admin) and `TN24 survey_decided` (surveyor)

- [ ] Write `29_survey_approval.test.sql` asserting: submit gives `pending` and notifies the admin; a surveyor cannot decide (42501); issue is refused while pending; a draft may still be created; sending back without a note is refused; sending back reopens to `in_progress`; resubmitting gives `pending` with no note; approval with an unassessed fitting is refused; approval allows issue; an identical assessment keeps `approved`; a changed one returns to `pending`; re-approval rebuilds the draft at the new price; sending back after the quote was sent is refused; a self-assessment is not gated; with the setting off, issue works while pending.
- [ ] Run `pnpm db:dry-run <migration> --tests`. Expected: file 29 fails before the functions exist.
- [ ] Write the migration until file 29 and all existing files pass. Existing fixtures that issue quotes set `approval_status = 'approved'`.
- [ ] Add the columns and function to `types/database.ts` in the generated format.

### Task 2: Decision pending

**Files:**
- Create: `lib/services/decision.ts`, `tests/unit/decision.test.ts`
- Modify: `components/features/leads/board.tsx`, `app/staff/(shell)/leads/board/page.tsx`, `components/patterns/index.tsx`, `lib/data/leads.tsx`, `campaigns/campaign-controls.tsx`, `admin/reports/page.tsx`

**Interfaces (produces):**
- `decisionState(quotes: DecisionQuote[], today: string): { kind: 'live'; daysSinceSent: number; daysLeft: number } | { kind: 'expired' } | { kind: 'revising' } | null`
- `DecisionQuote = { status: string; issued_at: string | null; valid_until: string | null; created_at: string }`

- [ ] Write the unit tests: live quote gives days since sent and days left (IST dates); valid until today is live with 0 left; past `valid_until` with status `sent` is `expired`; newest is a draft → `revising`; no quotes → `null`; input order does not matter.
- [ ] Run `pnpm vitest run tests/unit/decision.test.ts` (fails), implement, run again (passes).
- [ ] Show it on the board cards, and count live quotes separately in the column header. Change the label everywhere a lead stage is shown. Assessment and value labels that say "Quoted" are not lead stages and stay.

### Task 3: Approval on the staff web

**Files:**
- Create: `lib/actions/surveys.ts`, `app/staff/(shell)/surveys/[id]/approval-controls.tsx`
- Modify: `surveys/page.tsx`, `surveys/[id]/page.tsx`, `lib/actions/quotes.ts`, `admin/settings/page.tsx`

**Interfaces:**
- Consumes: `decide_survey`
- Produces: `decideSurveyAction(surveyId: string, approve: boolean, note?: string): Promise<Result<null>>`

- [ ] "To approve" section at the top of Surveys; approval panel on the survey page (approve, or send back with a note); state and note visible to the surveyor.
- [ ] The surveyor and the Super Admin can change a recommendation on an on-site survey until its quote is sent.
- [ ] Issuing a gated quote shows "The survey behind this quote is waiting for approval." instead of the generic message.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`.

### Task 4: Surveyor app

**Files:** Modify `mobile/src/lib/db.ts`, `pull.ts`, `sync.ts`, `repo.ts`, `mobile/src/app/survey/[id]/index.tsx`

- [ ] Local columns `approval_status`, `approval_note` through a versioned migration that keeps the outbox.
- [ ] Pull them; show "Waiting for approval", "Approved", or "Sent back" with the note.
- [ ] A sent-back survey opens for work again and can be submitted again.
- [ ] `pnpm typecheck` in `mobile/`.

### Task 5: Demo data, docs, release

**Files:** Modify `scripts/demo/seed-flows.ts`, `scripts/qa/golden-path.mjs`, `blueprint/02-product/05-business-rules.md`, `blueprint/00-brief/03-domain-glossary.md`, `blueprint/07-build/05-task-tracker.md`, `DEMO-GUIDE.md`

- [ ] The seed and golden path approve the survey as Super Admin before issuing.
- [ ] Add BR-S12, "Decision pending" to the glossary, and the tracker entry.
- [ ] Commit, push, confirm CI is green, migrate staging, run `pnpm db:test`, check the screens in a browser.
