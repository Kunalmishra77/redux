# 05 — Business Rules

The logic that has to be exactly right. Each rule has an ID, a statement and a test.
If a rule here conflicts with a screen mock or a convenient shortcut, **this file wins.**

---

## Leads

| ID | Rule | Test |
|---|---|---|
| BR-L1 | A lead is identified by **phone number normalised to E.164**. A repeat enquiry from the same number attaches to the existing **open** lead as a new *touch* — it never creates a second open lead. If that number's lead is already **won or lost**, the enquiry creates a new lead linked to it by `previous_lead_id` *(amended 27 Sep 2026)* | Submit the same number twice from different sources → 1 lead, 2 touches, both sources recorded. Mark it won, enquire again → a second lead pointing at the first |
| BR-L2 | Source attribution is **first-touch for the lead**, and every touch keeps its own source | Google Ads then WhatsApp → lead source `google_ads`, touches show both |
| BR-L3 | `ctwa_clid`, `ad_id`, `form_id`, `campaign_id` are written at creation and are **immutable** | Attempt to update → denied |
| BR-L4 | Auto-assignment: by city if a `cc_exec` covers it, else round-robin across active executives. Inactive executives are skipped | Deactivate an executive → their next turn is skipped, open leads reassign |
| BR-L5 | The SLA clock starts at lead creation, **not** at assignment | Delay assignment by 10 min → SLA already 10 min elapsed |
| BR-L6 | A lead cannot move to `survey_booked` without a survey record existing | Force the status → rejected |
| BR-L7 | `lost` requires a reason from the controlled list | Save without reason → rejected |
| BR-L8 | A lost lead can be reopened; the reason and reopen are both kept in history | Reopen → timeline shows both events |
| BR-L9 | *(CR-002)* An enquiry from the New installations page is tagged on **that enquiry**, so it also shows when the number already has an open lead. A lead then reads restoration, new installation, or both | Enquire for restoration, then from the New installations page → one lead, "both" |

## Surveys

| ID | Rule | Test |
|---|---|---|
| BR-S1 | **The survey is free. It never generates a charge.** No survey record can carry a price. *(8 Oct 2026, CR-001: still free in every mode — on-site, self, video; who gets which mode is BR-S9)* | Schema has no price column on `surveys` |
| BR-S2 | A surveyor can hold only one survey per time slot | Double-book → rejected with the clash shown |
| BR-S3 | Check-in requires GPS. Accuracy >50 m is recorded and **flagged**, not blocked — a basement with no GPS must not stop work | Check in at 120 m accuracy → allowed, flagged |
| BR-S4 | Server-side integrity: check-in outside a 500 m geofence of the property, or implying impossible travel from the previous check-in, is flagged for admin review | Both cases → flag raised, work continues |
| BR-S5 | **A fitting cannot be saved without all four photo slots filled** — in the app at save; on the server at **survey submit** (photo rows reference the fitting, so the server cannot refuse the fitting itself) *(clarified 28 Sep 2026)* | Save with 3 → rejected in the app; submit with 3 → rejected server-side |
| BR-S6 | A survey cannot be submitted while any attachment is unsynced | Submit with 1 pending → blocked, "needs attention" shown |
| BR-S8 | **A survey is always booked against a property** with an address and location. If the lead has no customer yet, booking creates a *prospect* customer + property; OTP approval later **converts** that customer, never recreates it *(added 27 Sep 2026)* | Book a survey for a new lead → customer (prospect) + property exist with lat/lng; approve the quote → same customer id |
| BR-S7 | Photos are immutable once synced. A correction adds a new photo; it never overwrites | Re-upload same slot → new row, old retained |

## Assessment & pricing

| ID | Rule | Test |
|---|---|---|
| BR-A1 | Every audited fitting must have a recommendation before it can go on a quote | Quote with an unassessed fitting → rejected |
| BR-A2 | **All three options are always priced**: recommended work, Eurobrass replacement, market replacement | Any line missing one → rejected |
| BR-A3 | Prices come from the **active rate card version**, and that `rate_card_version_id` is stored on every quote line | Change the rate card → existing quotes unchanged |
| BR-A4 | "You save" = market replacement − recommended option. Never negative; if it would be, it is hidden | Construct a case → field hidden, no negative shown |
| BR-A5 | A price not on the rate card requires a **manual override with a reason**, and is logged | Override → `audit_log` entry with actor and reason |
| BR-A6 | Discount above the configured threshold (default 5%) blocks sending until Super Admin approves | Apply 10% → quote stuck in `pending_approval` |

## Quotations

| ID | Rule | Test |
|---|---|---|
| BR-Q1 | Validity is **15 days** from issue. An expired quote cannot be approved | Approve on day 16 → rejected, re-quote required |
| BR-Q2 | A quote is **immutable once sent**. A change creates a new version that supersedes it | Edit a sent quote → v2 created, v1 marked superseded |
| BR-Q3 | Warranty terms are **snapshotted onto the quote** at issue. Later edits to the master terms never change an issued quote | Edit master terms → existing quote unchanged |
| BR-Q4 | OTP approval writes the full audit trail (PDF SHA-256, OTP lifecycle timestamps, gateway message ID, IP, user agent, terms text). All timestamps are **server-side** | Approve → every field populated; client clock ignored |
| BR-Q5 | OTP expires in 10 minutes; max 5 attempts; then a new OTP must be requested | 6th attempt → locked out |
| BR-Q6 | On approval, the customer account and job are created **in the same transaction** as the approval | Simulate failure mid-way → nothing is created, approval not recorded |
| BR-Q7 | An approved quote can never be edited or deleted — only superseded by a change order | Update → denied by RLS policy |

## Jobs

| ID | Rule | Test |
|---|---|---|
| BR-J1 | Stages move forward in order. A backward move requires a reason and is logged | Skip a stage → rejected. Move back → reason required |
| BR-J2 | A unit's **downtime clock stops** while `blocked_reason` is set (e.g. `civil_work`) | Block for 5 days → delay metric excludes those days |
| BR-J3 | A job is `completed` only when **every** unit has reached `handover` | Force → rejected while any unit is open |
| BR-J4 | **Warranty cards are generated at handover**, not at invoice — the warranty starts when the fitting is back in service | Handover → cards created with validity from that date |
| BR-J5 | Mechanical and finish warranties have **separate periods** and are tracked separately | Both cards exist with independent expiry |
| BR-J6 | A pilot job links to its wider project via `parent_job_id`; the wider project inherits the pilot's agreed rates unless re-quoted | Create wider project from pilot → rates carried, flagged as inherited |

## Invoicing & payments

| ID | Rule | Test |
|---|---|---|
| BR-I1 | Invoice numbers are **gap-free and sequential within a financial year**, max 16 characters, reset 1 April | Concurrent inserts → no gaps, no duplicates |
| BR-I2 | An invoice is **never deleted**. A cancellation is a credit note | Delete → denied |
| BR-I3 | GST fields are **stored on the invoice row**, never recomputed at render. A 3-year-old invoice must reproduce byte-identically | Change the tax rate → old invoice PDF unchanged |
| BR-I4 | Place of supply decides CGST+SGST vs IGST, from the recipient's state | Delhi → CGST+SGST; Haryana → IGST |
| BR-I5 | An invoice is marked paid **only** from a signature-verified webhook. Never from a browser redirect | Simulate redirect without webhook → invoice stays unpaid |
| BR-I6 | Payment routing: ≤ ₹50,000 → Payment Link; > ₹50,000 → virtual account shown first | ₹75,000 invoice → virtual account primary |
| BR-I7 | Payment webhooks are idempotent on `payment.id` | Deliver twice → paid once |
| BR-I8 | Invoice for a service must be issued within 30 days of supply — the system warns at day 25 | Day 25 → admin alert |

## Stock

| ID | Rule | Test |
|---|---|---|
| BR-ST1 | Stock can go to zero but **never negative**. An issue beyond available quantity is rejected | Issue 10 from 5 → rejected |
| BR-ST2 | Every movement records type, quantity, actor, timestamp and optionally the job | Movement without actor → rejected |
| BR-ST3 | The low-stock alert fires **once per crossing**, not repeatedly, and re-arms when stock goes back above minimum | Hover at the boundary → 1 alert per crossing |

## Consent & privacy

| ID | Rule | Test |
|---|---|---|
| BR-P1 | Consent is captured at every collection point, versioned against the **notice text version** shown | Change the notice → new version; old records keep the old version |
| BR-P2 | Service/marketing/call-recording consents are **separate and independently withdrawable** | Withdraw marketing → service messages continue |
| BR-P3 | Site photographs may not be used for marketing without a separate `marketing_use_consented` flag on the photo | Try to publish without it → blocked |
| BR-P4 | Call recordings auto-delete at 90 days unless flagged for a live dispute | Day 91 → deleted, deletion logged |
| BR-P5 | An erasure request is honoured after job closure and statutory retention (GST records: 6 years+). What is retained and why is shown to the customer | Request during a live job → queued with a stated reason |
| BR-P6 | A DPDP breach opens an `incidents` record with the 72-hour report clock running | Create incident → deadline computed and surfaced |

## Access

| ID | Rule | Test |
|---|---|---|
| BR-X1 | Every table has RLS enabled. A table without a policy denies by default | Migration test asserts RLS on all public tables |
| BR-X2 | The service-role key is used only in server code and never reaches any client bundle | Build check greps client bundles |
| BR-X3 | Photo access is via short-lived signed URLs (5–15 min). Buckets are never public | Public URL fetch → 403 |
| BR-X4 | Every privileged action writes `audit_log` with actor, entity, before, after, timestamp | Change a price → audit row |

## B2B lifecycle — CR-001 *(added 8 Oct 2026)*

Thresholds, lists and amounts below are **seeds** for admin-editable tables or `settings`.

### Accounts

| ID | Rule | Test |
|---|---|---|
| BR-B1 | A **business account** is one buying entity (a branch of a chain is its own account). An account may belong to one `customer_group`. A repeat enquiry from a known contact links to the account (`leads.customer_id`) | Enquire again from a known contact's phone → new lead carries the same customer id |
| BR-B2 | Registration is **open**; an account is `unverified` until REDUX verifies it. Unverified accounts can enquire, self-assess and approve quotations; full history and reports need `verified` | Register → can start a self-assessment; reports tab locked until verified |
| BR-B3 | B2C is **off** (`b2c_enabled = false`): no new `individual` accounts or home-type leads from public forms; existing ones are kept, hidden from public pages | Public form offers no "Home" option; staff can still see old home records |
| BR-B4 | A customer contact sees only accounts they belong to. **No cross-branch view** for customers; groups are internal | Branch A contact cannot read Branch B's jobs |

### Scoring & assessment decision

| ID | Rule | Test |
|---|---|---|
| BR-SC1 | A lead's **score** is the sum of points from the active scoring rules; every scoring writes an append-only record with the breakdown and the rules version | Score a lead → `lead_scores` row explains every point |
| BR-SC2 | **Tier** from score thresholds (seed: A = 40+ rooms or ₹5 lakh+ or hotel chain; B = 10–39 rooms or ₹1–5 lakh; C = below) | 45-room hotel → A |
| BR-SC3 | A manager may **override** a tier with a reason; the override is audited and survives rescoring until cleared | Override C → B, rescore → stays B with "override" shown |
| BR-S9 | The **assessment mode** comes from the policy matrix (tier × distance band): on-site only inside the service area (seed: Delhi NCR, 150 km of the Delhi hub); elsewhere self-assessment. A care executive may override with a reason | A-tier lead in Pune → self-assessment; executive overrides to on-site with a reason → logged |
| BR-S10 | A **self-assessment** is a survey in `self` mode: the customer writes fittings and **all four photo slots** for their own open self-survey only; submission locks it; a staff reviewer prices it | Customer edits after submit → rejected; another account's survey → denied |
| BR-S11 | Self-assessment **turnaround SLA** (seed: 24 h) runs from submission to report + quotation; breaches alert the team | Submit, wait 24 h unreviewed → alert raised |
| BR-S12 | *(CR-002)* An on-site survey must be **approved by the Super Admin** before a quotation from it can be issued. Approval covers photos, recommendations and prices: changing a recommendation or price afterwards needs approval again, and approving rebuilds unsent drafts. Switch: `survey_approval_required` | Issue while pending → rejected. Change a price after approval → pending again |

### Service packages *(CR-002)*

| ID | Rule | Test |
|---|---|---|
| BR-F1 | A quotation is **Basic** (restoration only) or **Full service** (plus dismantling and installation), never both. The package changes only on a draft; after sending, a change is a **new version**. The restoration prices are the same in either | Change the package of a sent quote → rejected; switch a draft both ways → restoration lines unchanged |
| BR-F2 | Full service can be sold only in a city that is **switched on and has an active contractor**. Checked when the package is chosen and again when the quote is issued; quotes already sent are not affected | Deactivate the last contractor, issue a Full service draft → rejected |
| BR-F3 | Installation prices come from the **quotation's own rate card version**, per fitting being worked on. A missing price stops Full service and names the fitting; it is never treated as ₹0 | Rate card without a price for one type → rejected, quote unchanged |
| BR-F4 | On a **Full service** job a room cannot be collected before its contractor's **dismantling** is recorded as done, nor handed over before its **installation** is. An installation counts only since the fittings last came back. Downtime starts when dismantling was done. Basic and demo jobs are not affected | Collect without dismantling → rejected; rework after installing → handover rejected until installed again |
| BR-F5 | Contractors and their **payouts are visible to the Super Admin only** | Surveyor or care executive reads contractors → no rows |
| BR-F6 | An **Authorised Service Partner** is an active contractor with a signed agreement and a usual payout, authorised by the Super Admin. A linked surveyor login puts them first for bookings in their own city; their surveys are approved like any other (BR-S12). Ending it leaves visits and payouts as they are | Authorise without an agreement → rejected |
| BR-BB1 | REDUX may **buy back only fittings being replaced**, as a separate purchase that never changes a quotation or invoice. The customer answers the exact amount shown; REDUX pays for what was collected. No tax is worked out until the CA has advised | Full buyback → quotation and invoice totals unchanged; changed offer accepted at the old amount → rejected |

### Website articles *(CR-002)*

| ID | Rule | Test |
|---|---|---|
| BR-W1 | An article goes on the website only with a summary, text, and the Super Admin's confirmation that **every claim has a source and every named client has agreed**. The confirmation is asked again on every published change | Publish without the tick → rejected |
| BR-W2 | An article's web address is unique and **fixed after the first publication**. Only a draft that was never published can be deleted; a published one is taken off the website | Change the address of a published article → rejected |

### Demos

| ID | Rule | Test |
|---|---|---|
| BR-D1 | A **demo** is free and separate from a paid pilot. **Every demo needs Super Admin approval** before scheduling | Schedule an unapproved demo → rejected |
| BR-D2 | Demo eligibility by tier (seed: A → room demo, B → single-fitting demo, C → none); one demo per account per type unless the Super Admin allows another | Second room demo for the same account → blocked unless overridden |
| BR-D3 | A demo's **internal cost** is recorded; demo work carries the **same warranty** as paid work | Complete a demo → warranty cards issued, cost visible in reports |
| BR-D4 | A demo is **converted** when a quotation for the same account is approved after the demo | Approve a quote after a demo → demo marked converted, linked |

### Referrals & rewards

| ID | Rule | Test |
|---|---|---|
| BR-R1 | A referral is a **separate dimension** from lead source (BR-L2/L3 unchanged). Captured on registration, any enquiry form, a `/r/{code}` link, or by staff | Referred lead from Google Ads → source google_ads, referral recorded |
| BR-R2 | A referred business gets **5% off its first order**, pre-approved (no BR-A6 approval for that 5%) | First quote → 5% applied, no approval needed; 8% → approval for the extra |
| BR-R3 | The referrer earns **credit = 5% of the referred first order, when that order is paid**, and **one free fitting for every 3 converted referrals** | Referred invoice paid → credit issued; third conversion → free-fitting reward issued |
| BR-R4 | Branches of the same chain **can** refer each other; an account cannot refer itself | Radisson A → Radisson B counts; A → A rejected |
| BR-R5 | **No stacking**: when a referral benefit and an offer both apply, the larger single benefit is used | 5% referral + 10% offer → 10% |
| BR-R6 | Rewards are an **append-only ledger** (issued → redeemed / expired); redemption references a quotation or invoice | Redeem twice → second rejected |

### Follow-up & campaigns

| ID | Rule | Test |
|---|---|---|
| BR-C1 | Outreach goes **only** to contacts with live **marketing consent**, through an approved WhatsApp marketing template or email; "STOP" withdraws consent | Contact without marketing consent → excluded from the audience |
| BR-C2 | Quiet hours and a per-contact frequency cap (setting) apply to every outreach message | Third campaign to a contact in a week (cap 2) → skipped, logged |
| BR-C3 | An audience preview count equals the send count at launch (same SQL) | Preview 120 → 120 recipients queued |
