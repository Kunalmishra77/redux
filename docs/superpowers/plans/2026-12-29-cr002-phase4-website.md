# CR-002 Phase 4 — New installations, sector pages and blog: Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The website says "service company": new-installation enquiries have their own quiet page and are told apart in the CRM, hospitals and institutions have a page each, and the Super Admin publishes a blog.

**Architecture:** The new-installation tag is a stored generated column on `lead_touches`, read from the payload, so `ingest_lead()` and BR-L1 stay as they are; `interest(leads)` turns a lead's touches into one value that PostgREST can select and filter. Blog articles are written only through `save_blog_post()`, which holds the publishing rules. Article text is Markdown, turned into React elements by a small parser: no HTML is ever stored or injected.

**Tech Stack:** Postgres/pgTAP, Next.js 16 server actions, Zod, Vitest. No new dependency.

**Spec:** `blueprint/08-change-requests/CR-002-installation-service-and-client-meeting.md` §4.6 (D37), Q3, Q4.

**Execution:** Native, in the session that wrote the plan (the user asked for Phase 4 to start).

## Global Constraints

- `/new-installations` is linked in the footer only and opens with the disclaimer.
- One open lead per phone (BR-L1) and first-touch attribution (BR-L2, L3) do not change.
- "Products" leaves the main menu; its addresses stay the same (Q3, assumed yes).
- No claim about water savings, hygiene, compliance or a client without a source or written permission.
- The restoration form behaves exactly as before.

## Review Focus

1. A number that already has a restoration lead asks for new fittings: one lead, shown as "Also asked about new installation".
2. A script, a `javascript:` link or raw HTML pasted into an article must appear as text.
3. A published article's address changes: links and search results break, so it is refused.
4. An article is edited after publishing: the sources must be confirmed again.
5. Drafts must not be reachable by guessing their address, or listed in the sitemap.

## Tasks

- [x] **1. Database** — `20261229003700_website_growth.sql`, `32_website_growth.test.sql`.
  Produces: `lead_touches.new_installation`; `interest(leads) → restoration | new_installation | both`; segment from the form payload; `blog_posts`; `save_blog_post(jsonb) → uuid`; `delete_blog_post(uuid)`.
- [x] **2. Enquiry form** — kind `business`, `segment`, `interest`; its own thank-you page.
- [x] **3. CRM** — tag on list, queue, board and lead page; filter; split on the reports overview; the enquiry's message on the timeline.
- [x] **4. Pages** — `/new-installations`, `/hospitals`, `/institutions`, menus, sitemap.
- [x] **5. Blog** — editor under Admin, `/blog`, `/blog/{slug}`, sitemap, article structured data.
- [ ] **6. Release** — docs, full checks, push, CI, staging migration (ask), types, demo, browser check.
