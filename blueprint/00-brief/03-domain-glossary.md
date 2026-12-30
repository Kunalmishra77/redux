# 03 — Domain Glossary

Use these exact words in code, database columns, UI labels and client conversation.
Where a word has a REDUX meaning that differs from the everyday one, it is marked **⚠**.

## Commercial

| Term | Meaning | Code / DB name |
|---|---|---|
| **Lead** | An enquiry from any channel, before qualification | `leads` |
| **Source** | The channel a lead came from (website, meta_lead_ad, whatsapp_chat, whatsapp_campaign, google_ads, dealer, call, walk_in) | `lead_sources.code` |
| **Qualified lead** ⚠ | A lead a Care Executive has spoken to *and* booked an assessment for (on-site or self). Not "interested" — **booked**. | `leads.status = 'survey_booked'` |
| **Free survey / assessment** | REDUX's free audit. Never charged. *(CR-001)* Offered by **mode**: on-site, self-assessment or video, decided by tier and distance. The deck calls it *property assessment*. | `surveys`, `surveys.mode` |
| **Pilot** ⚠ | A trial bathroom done at agreed cost/timing before a hotel approves a wider project. A real commercial stage, **not a demo**. | `jobs.kind = 'pilot'` (`jobs.is_pilot`) |
| **Demo** ⚠ | *(CR-001)* **Free** work to prove quality: a **room demo** (tier A) or a **single-fitting demo** (tier B). Super Admin approved; internal cost recorded. Never call a demo a pilot | `demos`, `jobs.kind = 'demo'` |
| **Wider project** | The full multi-room job approved after a successful pilot | `jobs.parent_job_id` |
| **Quotation** | The priced proposal generated from the audit | `quotations` |
| **Job** | Approved work, created automatically when a quotation is OTP-approved | `jobs` |
| **Batch** ⚠ | A group of rooms taken out of service together, sized around the property's approved dates | `job_batches` |
| **Downtime** | The period a room is out of service for removal → restoration → refit → test | `job_units.downtime_from/to` |
| **Handover** | After-photos + customer sign-off that returns a unit to service | `handovers` |

## Technical / product

| Term | Meaning | Code / DB name |
|---|---|---|
| **Property** | A hotel, residence or commercial site belonging to a customer | `properties` |
| **Unit** ⚠ | One room or bathroom inside a property. Hotels say "room"; homes say "bathroom". UI shows the customer's word; the DB always says unit. | `property_units` |
| **Fitting** | One tap, mixer, shower, diverter, spout, aerator or accessory | `fittings` (audited instances) |
| **Fitting type** | The master category (basin mixer, shower mixer, diverter, health faucet, aerator…) | `fitting_types` |
| **Finish** | Surface treatment — chrome, PVD Brushed Gold, PVD Black, matte etc. | `finishes` |
| **Condition flag** | One of the standard faults: leak, stiff control, scaling, worn finish, part unavailable | `condition_flags` |
| **Assessment** ⚠ | The per-fitting recommendation: **restore**, **repair**, **replace** — with all three priced side by side. Not a free-text note. | `assessments` |
| **Restore (finish)** | Recoat in chrome or coloured PVD | `work_types.code = 'restore_finish'` |
| **Repair (function)** | Cartridges, seals, re-machined parts | `work_types.code = 'repair_function'` |
| **Replace** | New Eurobrass fitting at manufacturer-direct price | `work_types.code = 'replace_eurobrass'` |
| **Market replacement price** ⚠ | What the customer would pay in the open market. Stored so the quote can show "You save". Never charged. | `market_prices` |
| **Rate card** | Admin-controlled price list by fitting type × work type × finish. Versioned — a quote references the version it was priced from. | `rate_cards`, `rate_card_items` |
| **Photo slot** ⚠ | One of exactly four required angles per fitting: `front`, `side`, `top`, `close_up`. A fitting is not complete until all four exist. | `fitting_photos.slot` |
| **Outbox** | The surveyor app's local SQLite queue of unsent writes and unsent photos | `outbox`, `attachments` (on-device) |
| **Check-in** | GPS + timestamp record when a surveyor arrives on site | `survey_checkins` |

## Roles

| Role | Code | Who |
|---|---|---|
| **Super Admin** | `super_admin` | REDUX / Eurobrass management |
| **Care Executive** | `cc_exec` | Customer care executive who calls leads and books surveys |
| **Surveyor** | `surveyor` | Field auditor, uses the mobile app |
| **Customer** | `customer` | Hotel or homeowner, uses the customer portal |

Permission detail: `../02-product/01-roles-permissions.md`.

## Integrations

| Term | Meaning |
|---|---|
| **CTWA** | Click-to-WhatsApp ad. Carries a `referral` object and a `ctwa_clid` we must store for conversion reporting. |
| **CAPI** | Meta Conversions API — how we tell Meta a lead became a *booked survey* or a *won job*, so ads optimise on revenue, not chats. |
| **WABA** | WhatsApp Business Account |
| **DLT** | TRAI's Distributed Ledger Technology registry — mandatory for domestic commercial SMS |
| **IRP / IRN** | GST Invoice Registration Portal / Invoice Reference Number (only if REDUX crosses ₹5 Cr AATO) |
| **Outbox pattern** | Write to a durable local/DB queue first, deliver asynchronously — used for both webhooks and the surveyor app |

## Words we deliberately do NOT use

| Don't say | Say instead | Why |
|---|---|---|
| "Ticket" | Lead, or Service request | REDUX is not a helpdesk |
| "Customer" for an unconverted enquiry | Lead | A customer exists only after an approved quotation |
| "Refurbishment" | Restoration | Client's brand word |
| "Site visit" | Free survey / assessment | The word "free" is the offer |
| "Inspection" | Audit | Matches the deck's *audit record* |

## B2B lifecycle — CR-001 *(added 8 Oct 2026)*

| Term | Meaning | Code / DB name |
|---|---|---|
| **Account** | One buying business entity — a hotel branch, a building, a company. Replaces "customer" in B2B conversation; the DB keeps `customers` | `customers` (`kind = 'business'`) |
| **Group** | A chain or brand that owns several accounts (e.g. a hotel group). Internal only — branches do not see each other | `customer_groups` |
| **Segment** | The kind of business: hotel, hospital, office, residential society, restaurant, club … | `segments` |
| **Verified account** | An account REDUX has checked; unlocks full history and reports | `customers.verified_at` |
| **Score / Tier** | Points from the scoring rules → **A** (high value), **B** (medium), **C** (low). Decides assessment mode and demo offer | `leads.score`, `leads.tier`, `lead_scores` |
| **Self-assessment** | The customer photographs their fittings (all four slots) through the website; a REDUX reviewer prices them. A survey in `self` mode | `surveys.mode = 'self'` |
| **Reviewer** | The staff member who prices a self-assessment | `surveys.reviewer_id` |
| **Decision pending** | *(CR-002)* A quotation has been sent and the customer has not decided. Not *Blocked*, which is a unit waiting on civil work | `leads.status = 'quoted'` |
| **Survey approval** | *(CR-002)* The Super Admin's check of a submitted on-site survey before its quotation is issued | `surveys.approval_status` |
| **Basic** | *(CR-002)* A quotation for restoration only. The customer's team removes and refits the fittings | `quotations.service_package = 'basic'` |
| **Full service** | *(CR-002)* Restoration plus dismantling and installation by a REDUX contractor, only in cities opened for it | `quotations.service_package = 'full'` |
| **Contractor** | *(CR-002)* The local plumber or installer who dismantles and installs for REDUX. Not staff: no login, unless authorised as a partner who surveys | `contractors` |
| **Contractor visit** | *(CR-002)* One planned trip by a contractor to dismantle or to install in one or more rooms of a Full service job, with an agreed payout | `contractor_assignments`, `contractor_payouts` |
| **Authorised Service Partner** | *(CR-002)* An area's dealer or contractor authorised by REDUX to remove and refit there. May also survey, with a surveyor login | `contractors.partner_since`, `partner_user_id` |
| **Buyback** | *(CR-002)* REDUX buying the old fittings a customer is replacing. A separate purchase, never a discount | `buybacks`, `buyback_items` |
| **New installation enquiry** | *(CR-002)* Someone asking for new fittings, not restoration. Comes from its own page; a tag on the enquiry, not a separate lead | `lead_touches.new_installation` |
| **Referral** | One account introducing another. Separate from the lead's source | `referrals` |
| **Reward** | What a referrer earns — credit or an **extra fit** (a free fitting) — kept in a ledger | `rewards` |
| **Offer** | A time-boxed commercial benefit used in outreach | `offers` |
| **Outreach campaign** | A consented WhatsApp/email message to a chosen audience. Not the same as an **ad campaign** (Meta/Google spend, `campaigns`) | `outreach_campaigns` |

