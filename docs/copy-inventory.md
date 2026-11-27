# Summit Impact Group: copy inventory

Visible copy lives in code so pages and tests stay in sync. Edit the source
module, then update this file if you add or remove a page or section.

(The older `COPY.md` at the repository root describes the previous
single-page funnel and is stored in a non-UTF-8 encoding. It is out of date.
Convert it to UTF-8 and replace it with this file, or delete it.)

| Area | Source |
| --- | --- |
| Navigation, key facts, disclosures | `src/lib/recruiting-content.ts`: `navItems`, `keyFacts`, `disclosures` |
| Home: hero, paths, process, team support, expectations, FAQ, final call to action | `home`, `paths`, `processSteps`, `teamSupport`, `expectations`, `homeFaq` |
| New to insurance | `newToInsurance` |
| Licensed agents | `licensedAgents` |
| Team builders | `teamBuilders` |
| About | `about` (contact details from `src/lib/site-config.ts`) |
| Apply page | `apply` |
| Recruiter referral pages | `recruiterPage` (plus the recruiter's configured name) |
| Application form labels, hints, consent, status messages | `formCopy` in `recruiting-content.ts`; option labels in `src/lib/lead/schema.ts` |
| API response messages | `src/lib/lead/messages.ts` |
| Terms of Use, Privacy Policy | `src/lib/legal-content.ts` |
| Footer | `src/components/site-shell.tsx` (text), `disclosures`, `siteConfig` |
| Page titles and descriptions | `metaTitle` / `metaDescription` on each content object; defaults in `siteConfig` |

The previous single-page funnel copy (`src/lib/copy.ts`) is legacy and is not
rendered. It contains unverified claims. See `docs/content-approvals.md`.

## Key public statements (for review)

- Agents are 1099 independent contractors paid by commission. Not salaried. Earnings are not guaranteed.
- A state life insurance license is required before selling. Requirements, fees and timelines vary by state. Course completion, exam results or acceptance are not a license and do not authorize selling.
- Contract levels, compensation, leads and other business terms are provided only in written agreements.
- Summit Impact Group is owned and led by Brendan Forsyth.

## November 23 one-page home

`src/lib/homepage-content.ts` now owns the homepage's owner-supplied benefits, team names/roles, six onboarding steps, six FAQ answers, booking destination, video source and dated submitted AP figures. `src/components/home-page.tsx` renders six sections; `home-page.css` scopes the new black/blue and light-surface layout to home. The homepage header uses `homepageNav`; other routes retain `navItems`. See the November 23 proposal for commercial-claim and booking-duration launch checks.
