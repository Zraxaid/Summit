# Content and access approvals needed before publishing

This rebuild intentionally publishes no quantitative claims. Items below need
the owner's (and, where noted, counsel's) confirmation before launch or before
anything is added back.

## Needs confirmation (currently published in the rebuild)

| Item | Where | Why |
| --- | --- | --- |
| Contact email `summitimpactgroup@gmail.com`, phone `(805) 231-3858`, location `Miami, FL` | `src/lib/site-config.ts` (footer, About, legal) | Carried over from the previous site. Confirm they are current and meant to be public. |
| Process description (apply, conversation, licensing, training and practice, contracting, check-ins) | `src/lib/recruiting-content.ts` | Describes how the agency works. Confirm it matches real onboarding. |
| Team support description (team leader contact, shared training, role-play, check-ins) | `teamSupport`, path pages | Same. No cadences or numbers are stated. |
| About page team structure and values | `about` in `recruiting-content.ts` | Only Brendan Forsyth's ownership is verified. Structure and values are generic and need sign-off. |
| Consent statement covering phone, text and email, with STOP/HELP language | `formCopy.consentSuffix`, privacy and terms | New wording. Have counsel confirm it meets your texting program's requirements. |
| Privacy Policy and Terms of Use | `src/lib/legal-content.ts` | Rewritten to match the actual form fields and stored data (including IP, user agent, referrer, UTM, recruiter). Plain-language draft, not legal advice. Counsel review recommended. Florida governing law carried over from the old terms. |
| Licensing outline | `newToInsurance.licensing` | General and state-dependent. Confirm wording is acceptable. |
| Display labels for the qualifier options | `src/lib/lead/schema.ts` | Visible labels changed (no em dashes). Stored values are unchanged. |

## Not published until a source is approved

- Any production, revenue, income, team size, growth or "fastest growing" claims (the legacy September or 2026 production numbers included). AI summaries are not an approved source.
- Commission levels, contract levels, overrides, lead programs (including "exclusive" or "pre-qualified"), carrier lists or carrier ratings.
- Testimonials, named agents, headshots and staff titles.
- Recruiter profile details in `src/lib/recruiters/*.ts`. The pages show only the configured name. The role, city, joined year, stats, testimonials, quotes and metadata descriptions in those files are placeholders and are not rendered.
- The X and LinkedIn URLs in `src/lib/site-data.ts`. Only the Instagram profile is verified and linked.
- The carrier partner list in `footerData.partners`. Not rendered.

## Access and configuration

- `NEXT_PUBLIC_AGENT_PORTAL_URL`: set only if a public agent login destination is approved. Leave empty otherwise. Never the internal hub.
- Live Supabase and Resend configuration was not inspected or changed. The cause of the production "Not persisted to database: Unknown database error" notifications is not established by this work. After deploying, check the Vercel logs for `lead.persist_failed` (includes the Postgres error code) or `lead.persist_unconfigured`.

## November 23 owner brief: local homepage revision

The new homepage module `src/lib/homepage-content.ts` contains owner-supplied commercial statements and team roles plus the previously reconciled, explicitly dated submitted AP figures. This supersedes the earlier blanket omission for this local homepage only. It is not evidence of production publication or independent contract/rating verification. See `docs/proposals/2026-11-23-homepage-direction.md` for the exact source scope and outstanding booking-duration, carrier/contract and real-headshot launch checks. No other route's quantitative or placeholder claims were approved by this change.
