# CR-002 — Full service (dismantle + install) and client meeting changes

**Status:** Approved 29 Dec 2026. Phase 1 approved. Phase 2 approved. Phase 3 approved. Phase 4 approved 30 Dec 2026. Phase 5 and Phase 6 (D39, authorised partner, added 30 Dec) approved 30 Dec 2026. All phases built and on the demo; open points are in 4.9 and section 6.
**Raised:** 29 Dec 2026, from the client strategy meeting notes
**Scope:** new work beyond D1–D33. Built phase by phase; each phase is shown on staging and approved
before the next starts, as in CR-001.

---

## 1. Why

Today the customer's own team dismantles the fittings and refits them (D-g, 19 Oct 2026). The client's
concern is the gap between survey and installation: a customer left to find their own plumber can be
lost to a competitor. REDUX wants to offer the whole job, earn a better margin on it, and open that
service only in areas where it has people.

**Goals**
- A customer can buy the restoration alone (**Basic**) or with dismantling and installation (**Full service**).
- Full service can be offered only where REDUX has active contractors.
- Staff can see who is dismantling or installing what, when, and what REDUX owes them.
- The pipeline shows clearly which customers have a quote and have not decided.
- The website says "service company", and new-installation enquiries have a place without leading.

**Non-goals**
- Contractor payroll, purchase orders or ledger accounting (still out of scope: not an ERP).
- Managing the hotel's own civil contractors (B9 stands).
- Selling products online.

**Would make this a failure**
- Full service sold in an area with nobody to do it.
- An approved quotation whose price or scope changes afterwards.
- The Basic flow becoming slower or harder than it is now.

---

## 2. Decided

| # | Decision | By |
|---|---|---|
| M1 | Dismantling and installation is an **optional add-on** per quotation. Where an area has no contractor service, only Basic is offered | User, 29 Dec 2026 |
| M2 | Contractors are part of the platform from the start of this CR, not deferred | Client meeting |
| M3 | A quote awaiting the customer's decision is shown separately from a closed one | Client meeting |
| M4 | A supervisor approves a surveyor's completed survey before it moves on | Client meeting |
| M5 | "New Installations" sits low in the navigation and opens with a disclaimer | Client meeting |

M1 supersedes D-g: the customer's team still dismantles under Basic; REDUX's contractor does under Full service.

---

## 3. Approaches considered

**How the customer chooses a package**

| Approach | Trade-off |
|---|---|
| **Chosen: one package per quotation, the other shown as an information price** | Keeps the sent quote immutable (BR-Q2) and the OTP evidence tied to one PDF. Switching needs a new version |
| Customer toggles the package while approving | Fewer steps, but the total would no longer match the PDF hash the customer approves (BR-Q4) |
| Two separate quotations | Clean evidence, but two live quotes per lead confuse the pipeline and reports |

**How contractors use the platform**

| Approach | Trade-off |
|---|---|
| **Chosen: contractor records managed by REDUX staff, no contractor login yet** | Fastest route to a working service; staff record visit results. More office work per visit |
| Contractor web login | Contractors update their own visits; adds a new role, access rules and support |
| Contractor role in the surveyor app | Best on site and offline; the largest change, to an app that handles unrecoverable photos |

The tables below do not need to change when a login is added later.

**Decision Pending**

| Approach | Trade-off |
|---|---|
| **Chosen: rename the existing `quoted` stage** | A lead becomes `quoted` only when its quote is sent, so it already means "waiting for a decision". No data change |
| Add a new stage after Quoted | Needs somebody to move leads by hand, and nothing distinguishes the two stages |

The meeting suggested the label "Blocked". It is not used, because *Blocked* already means a unit
waiting on the hotel's civil work, which stops the delay clock.

---

## 4. Design

### 4.1 Decision Pending (D34)
- `quoted` is labelled **Decision pending** everywhere staff see it: board, lead pages, filters and
  campaign builder. The reports funnel says **Quote sent**, because it counts every lead that reached
  the stage, including those since won. The database key stays `quoted`.
- Each card shows days since the quote was sent and the days of validity left.
- A lead stays in this column until it is won or lost, so the card also says when nothing is live to
  decide on: **Quote expired** or **Being revised** (only a new draft exists). The column header counts
  live quotes separately from these. This is worked out from the lead's latest quotation, not stored.
- A customer who says no is marked Lost by staff with a reason, as today.
- "Won" and "Lost" remain the two closed outcomes.

### 4.2 Supervisor approval (D35)
- Applies to on-site surveys. Self-assessments already have a staff review.
- `surveys` gains the approval state (`pending`, `approved`, `sent_back`), approver, time and note.
  Submitting sets `pending`.
- Approval covers the **evidence, the recommendations and the prices**; the queue shows all three. If a
  recommendation or price changes after approval, including a re-price on a new rate card, the survey
  returns to `pending`.
- **The gate is at issuing the quote.** The surveyor can still show the indicative estimate on site and
  a draft can be prepared, but `freeze_quote_for_issue()` refuses until the survey is approved.
- Sending back needs a note, reopens the survey for its surveyor, and is refused once a quote from
  that survey has been sent. Any draft quote is rebuilt after resubmission.
- In this CR the **Super Admin acts as supervisor**; no new role. A separate role is a later addition.
- Setting `survey_approval_required` (seed: on). Surveys submitted before release count as approved.
- Staff get an approval queue; the surveyor sees the state and the note in the app.

### 4.3 Service packages and pricing (D36)
- `quotations.service_package`: `basic` (default; all existing quotes) or `full`.
- Installation prices belong to the **versioned rate card**, per fitting type, with their own GST rate
  and HSN/SAC. They freeze on activation like every other price (BR-A3).
- The installation line uses the **quotation's own rate card version**, so one quote never mixes two.
  Rate cards already activated have no installation prices. A quote priced on one cannot switch to Full
  service until its survey is re-priced on a newer card, and staff are told so.
- Full service adds one separate "Dismantling & installation" line for each fitting being worked on.
  Fittings marked "no action" get none. The restoration line is unchanged.
- Discounts, referral benefits and GST apply to these lines through the existing quote calculation.
  *You save* counts the installation charge, so savings are never overstated.
- The quote page, PDF and customer portal show the chosen package and, where available, the total of
  the other. "Ask for full service" / "Ask for basic" in the portal notifies the team, who issue a
  **new version**.
- The ₹2,000 and ₹4,000 figures from the meeting are seeds for the rate card, never constants in code.
- The mobile estimate shows Basic, plus the Full service total where the area is open.

### 4.4 Areas and contractors (D36)
- `cities` gains `full_service_enabled` (seed: off). Full service can be chosen only if the property's
  city is on **and** has at least one active contractor. This is checked when the package is chosen
  and again when the quote is issued.
- Turning a city off never affects quotes already sent or jobs already approved.
- The area screen shows won customers per city, to support the client's "open after 5–6 clients"
  rule. Opening stays a Super Admin decision, not automatic.
- `contractors`: name, phone, trade, cities covered, active flag, default payout per fitting, ID/agreement
  document (private storage), notes.
- `contractor_assignments`: job, units, contractor, kind (`dismantle` or `install`), planned date,
  status (`assigned → done`, or `cancelled` with a reason), agreed payout, paid date and reference.
- Payout amounts are visible to the Super Admin only. Never to customers, surveyors or care executives.
- The job page shows assignments, and margin = installation charge before GST − agreed payouts.

### 4.5 Job flow (D36)
The stage keys do not change. For **Full service** jobs only:

| Step | Rule |
|---|---|
| To `removal_pickup` | The unit needs a completed `dismantle` assignment |
| Handover | The unit needs a completed `install` assignment, as well as today's leak, operation and finish checks |
| Contractor unavailable | Reassign. This is REDUX's delay, so the delay clock keeps running |

- For Full service the downtime clock starts when dismantling is **done** (today it starts at
  collection), because the room is out of use from then.
- A no-show before dismantling causes no downtime, so it is caught separately: an assignment still open
  after its planned date alerts the Super Admin.

- Basic jobs and demo jobs behave exactly as today.
- Stage words sent to customers depend on the package: "dismantled by your team" for Basic,
  "dismantled by our team" for Full service.
- Website copy and terms change from "your team dismantles" to a choice between the two. The public
  site names Full service only as "available in selected areas".

### 4.6 Website (D37)
- **`/new-installations`**: linked in the footer, not in the main navigation. It opens with the message
  that REDUX is a service company and this page is only for people who need new fittings, then an
  enquiry form. Enquiries enter through `ingest_lead()` with consent, tagged as new installation, so
  they can be filtered and reported apart from restoration leads.
  The tag is stored on each enquiry (the lead's touch), not on the lead's source. One open lead per
  phone (BR-L1) stays: if that number already has a restoration lead, the enquiry joins it and the lead
  shows "Also asked about new installation".
- **Sector pages**: `/hospitals` and `/institutions` (schools, universities, hostels), using the
  segments that already exist. The institutions page speaks to annual shutdown maintenance.
- **Blog**: `/blog` and `/blog/{slug}`, edited by the Super Admin in the platform (draft, publish,
  cover image, meta title and description), included in the sitemap with article structured data.
- No claim about water savings, compliance or a client is published without a source or written permission.

### 4.7 Buyback of old fittings (D38)
- Applies to fittings the customer is **replacing**; restored fittings go back to the customer.
- A buyback record per job: fittings, quantity, agreed value, customer acceptance, collected date,
  settlement date and reference.
- It is **not** a discount on the quotation and does not change its total. Buying goods from the
  customer is a separate transaction, and its GST treatment needs the CA.
- Collected fittings can be received into stock under a new `salvage` category, as normal
  append-only stock movements naming the job.

### 4.9 Authorised Service Partner (D39)
Asked for by REDUX on 30 Dec 2026 (two voice notes): where an area has a lot of work and many existing
customers, REDUX need not send its own surveyor every time. It finds a dealer there and makes them its
**authorised** service partner, who then removes and refits the fittings.
- A partner is a contractor (4.4) with a signed agreement, a usual payout and a start date. Visits, payouts
  and margin work exactly as they do for any contractor.
- With a surveyor login the partner also surveys, and is offered first for bookings in their own city.
  REDUX still approves every on-site survey before a quote goes out (BR-S12).
- The areas screen suggests appointing one once a city has `partner_suggest_after` won customers (5).
- The Super Admin sees each partner's surveys, visits, fittings, earnings and dues.
- **To confirm with REDUX:** whether a partner earns per fitting (built) or a commission on the order; how
  many customers justify one; whether every partner should survey.

### 4.8 Rules to add to the business rules document

| ID | Rule |
|---|---|
| BR-S12 | An on-site survey must be approved before a quote from it can be issued; changing a recommendation or price afterwards needs approval again |
| BR-F1 | One package per quotation; changing it after sending creates a new version |
| BR-F2 | Full service can be sold only in an enabled city with an active contractor |
| BR-F3 | Installation prices come from the quotation's own rate card version |
| BR-F4 | A Full service unit cannot be collected before dismantling is done, nor handed over before installation is done |
| BR-F5 | Contractor payouts are visible to the Super Admin only |
| BR-BB1 | Buyback never changes a quotation or invoice total |
| BR-F6 | Only an active contractor with a signed agreement and a usual payout can be an Authorised Service Partner |

Every new table has RLS with a written policy and pgTAP tests; every rule above has a test.
Glossary additions: **Basic**, **Full service**, **Contractor** (REDUX's, distinct from the hotel's),
**Decision pending**, **Buyback**.

---

## 5. Phases

| Phase | Epic | Scope | Depends on |
|---|---|---|---|
| **1** | E28 | Decision pending + supervisor approval (D34, D35) | — |
| **2** | E29 | Areas, contractors, packages on quotes (D36, first half) | 1; prices to go live |
| **3** | E30 | Assignments, job rules, payouts, stage words, site copy and terms (D36, second half) | 2 |
| **4** | E31 | New Installations, sector pages, blog (D37) | — |
| **5** | E32 | Buyback (D38) | 3; CA advice |
| **6** | E33 | Authorised Service Partner (D39) | 3 |

Full service stays switched off in every city until Phase 3 is approved, so it cannot be sold before
it can be delivered. Phase 4 is independent and can move earlier.

---

## 6. Questions for REDUX

| # | Question | Assumed until answered | Needed by |
|---|---|---|---|
| Q1 | Are ₹2,000 and ₹4,000 per **fitting** or per **bathroom**? | Per fitting; ₹2,000 is the installation difference | Phase 2 |
| Q2 | If a fitting leaks after our contractor installs it, how long is REDUX responsible? | No separate workmanship warranty is promised | Phase 3 |
| Q3 | "Products" with 469 Eurobrass items is in the main menu, but REDUX "does not sell products" and is brand-agnostic. Move it under New Installations? | Yes: removed from the main menu; page addresses stay the same | Phase 4 |
| Q4 | Who handles new-installation enquiries: REDUX or Eurobrass? | REDUX's care team | Phase 4 |
| Q5 | Which cities open first for Full service? | None; all off | Phase 3 go-live |
| Q6 | How is buyback value set and paid, and what does the CA say on GST and on TDS for contractor payouts? | Recorded only; no tax is calculated | Phases 3 and 5 |
| Q7 | New dates to replace the November-end and 1 December targets | — | Now |

---

## 7. Raised in the meeting, not in this CR

| Topic | Position |
|---|---|
| Bulk WhatsApp to a hotel database | Outreach goes only to contacts with marketing consent (BR-C1). Unchanged |
| AI calls, chatbot replies, using a prospect's public reviews | Separate change request; needs its own consent, cost and source-terms review |
| "Redux Certified" | Open. Must not look like an official compliance certificate without an issuing authority |
| Cape Town water-crisis content | Verify the date and figures against a primary source before publishing. They resemble the 2018 "Day Zero", which was averted |
| 200 km service radius | Already an admin setting (now 150 km). No code. Chandigarh is likely outside 200 km; check it |
| Annual maintenance contracts | Separate change request once the first institution is signed |
| 2,000+ photo uploads, high-speed server | Production hosting and load testing, tracked under E0-S07 and go-live QA |
| Social media, YouTube, testimonials, client meetings | REDUX team work, not platform work |

---

## 8. Left to the builder

Column names, indexes, screen layout within the design system, notification codes, and the order of
stories within a phase. Migrations are forward-only and nothing changes for existing quotes and jobs.
