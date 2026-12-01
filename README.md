# Summit Impact Group recruiting site

Public recruiting website for Summit Impact Group, a team-based life
insurance agency. Canonical domain: https://www.summitimpactgroup.co.
Next.js 16 App Router, React 19, TypeScript, Tailwind 4 (base layer only;
styles live in `src/app/globals.css` with tokens in `src/app/tokens.css`).

This is separate from the internal hub. Do not link the internal hub from
public pages.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Nov 23 single-page home: hero/video, four benefits, five team members and dated submitted AP, six steps, six FAQs, one booking CTA |
| `/new-to-insurance` | State-dependent licensing outline, practice, carrier readiness |
| `/licensed-agents` | Transition, contracting, onboarding, what is not promised |
| `/team-builders` | Leading a team, onboarding visibility, accountability, discovery |
| `/about` | Agency, ownership, team structure, contact |
| `/apply` | Application. Accepts `?path=` and `?recruiter=` (configured slugs only) |
| `/[recruiter]` | Recruiter referral pages, e.g. `/jackson-richards`, `/louis-armitage` |
| `/privacy-policy`, `/terms-of-use` | Legal |
| `/api/lead` | POST application endpoint |
| `/robots.txt`, `/sitemap.xml`, `/opengraph-image` | SEO |

## Where to edit what

- **Homepage copy:** `src/lib/homepage-content.ts` (Nov 23 owner brief, team, steps, FAQ, video/booking links, dated submitted AP). Homepage styles: `src/components/home-page.css`.
- **Other public copy:** `src/lib/recruiting-content.ts` (retained path pages, disclosures, form copy; its prior home copy is no longer rendered).
- **Legal copy:** `src/lib/legal-content.ts`.
- **Form fields, limits and stored option values:** `src/lib/lead/schema.ts`. Stored values match the previous site exactly; only the visible labels changed.
- **Site config (domain, contact, Instagram, optional agent portal):** `src/lib/site-config.ts`.
- **Recruiters:** `src/lib/recruiters/`. Add a module and register it in `index.ts`. Pages render only the recruiter's name; other fields are placeholders (see `docs/content-approvals.md`).
- **Legacy:** `src/lib/copy.ts`, `src/lib/site-data.ts` (except `LegalSection`), `src/components/sections/` and `src/components/motion/` belong to the previous single-page funnel. They are kept for compatibility but are **not rendered** and contain unverified claims.
- `docs/copy-inventory.md` is a short inventory pointing at these modules. Update it when you add a page or section. (The root `COPY.md` is the outdated legacy inventory in a non-UTF-8 encoding.)

### Content rules

No income, production, team-size or percentage claims, testimonials, lead
promises, commission or contract levels, or carrier ratings unless the owner
has approved a source. Keep "1099, commission-based, not salaried, earnings
not guaranteed" and "licensing required to sell, requirements vary by state"
clear. Plain language, no em dashes, no emojis. The browser tests prohibit em dashes and unsupported hype. Retained non-home routes still prohibit dollar/percentage claims; the homepage tests assert the specific owner-supplied statements and dated submitted AP instead. See `docs/proposals/2026-11-23-homepage-direction.md` for scope and pre-launch checks. The local homepage is not independently verified carrier/contract documentation.

## Lead capture

`POST /api/lead` accepts `{ firstName, lastName, email, phone, state, age,
licensed, commission, commitment, motivation, referredBy, consent, recruiter,
utm: { utm_source, utm_medium, utm_campaign, utm_term, utm_content }, path? }`
and responds `{ ok, message }` only.

| Situation | Status | Email |
| --- | --- | --- |
| Invalid JSON or not an object | 400 | none |
| Missing, invalid or whitespace-only fields, consent not `true` | 400 | none |
| Body over 20,000 characters | 413 | none |
| Supabase not configured, insert error or timeout | 503 (retry message) | none |
| Saved | 200 | sent; outcome written to `email_status`/`email_error`/`email_to`/`email_from` |
| Saved, email missing key, no recipient, failed or threw | 200 | recorded on the row and logged; the applicant is not asked to resubmit |
| Saved, email-status update fails | 200 | logged as `lead.email_status_update_failed` |

Code: `src/lib/lead/handler.ts` (logic, dependency-injected),
`adapters.ts` (Supabase and Resend), `routing.ts` (notification routing,
unchanged behavior), `email.ts`, `messages.ts`, and the thin route
`src/app/api/lead/route.ts`. Logs are single-line JSON with
`scope: "lead"` and an `event` such as `lead.persisted`,
`lead.persist_failed`, `lead.notify_failed`. They contain no names, emails,
phone numbers or answers. Provider errors are truncated and redacted.

Attribution: recruiter pages send their slug; everything else sends
`"summit"`. `/apply?recruiter=<slug>` is honored only for configured slugs.
UTMs come from the current URL, or from the last UTM set seen in the same
browser tab (sessionStorage), so a visitor who lands on `/?utm_source=x` and
then opens `/apply` is still attributed.

The optional `path` is validated and emailed but not stored, because the table
has no column for it. See `docs/proposals/optional-lead-path-column.md`.

Environment variables are documented in `.env.example`. Without Supabase
credentials the endpoint now fails honestly (503) instead of reporting
success.

## Local development

```bash
npm install
npm run dev:webpack          # or: npm run dev
npm run lint
npm run build:webpack        # Webpack/WASM build (use where native SWC is blocked)
```

## Tests

No test touches live services.

```bash
npm run test:unit            # handler, schema, routing; in-memory fakes, no browser, no server
npx playwright install chromium   # once, if the browser is not installed
npm run build:webpack        # the e2e server runs the production build
npm run test:e2e             # starts `next start` on 127.0.0.1:3107 and runs browser tests
```

The e2e server overrides lead variables (Supabase points at a closed local
port, no Resend key), aborts all non-local browser requests, and mocks
`/api/lead` in browser tests. `tests/e2e/api.spec.ts` calls the real local
route to confirm it returns 400/503 and never fake success. Set `E2E_PORT` to
change the port. If you set `E2E_SERVER_COMMAND` to use a different server,
the API spec is skipped.

## Deploy

Vercel deploys pushes to the production repository's main branch. Keep production environment variables in Vercel, never in Git.

## Monthly numbers update

The homepage shows completed monthly team submitted annual premium, starting January 2026. Use a dedicated, independent checkout of production main outside any cloud-synced folder, with the production remote named `upstream-zraxaid`. Keep the private generator baseline in the ignored `private/numbers-full.json`. Install the locked dependencies and use the production build environment.

After month end, verify the Retention export includes the full team and all submission dates in the month. Reconcile the annual-premium total in cents, then run:

```sh
scripts/publish-month.sh YYYY-MM /absolute/path/to/complete-export.csv VERIFIED_DOLLARS.CENTS
```

The publisher compares the generated result with the verified figure, refuses historical edits and unrelated changes, runs lint, types, unit tests and a production build, and pushes only the public monthly data file. Repeating a successful month is a no-op. Confirm the production homepage shows the new month and total. Remove the raw export after use; never commit it.
