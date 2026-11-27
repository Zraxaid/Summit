import { LeadForm } from "@/components/lead-form";
import { CheckList, PageHero, TextLink } from "@/components/site/blocks";
import { JoinTeamButton } from "@/components/site-shell";
import type { Recruiter } from "@/lib/recruiters";
import { disclosures, keyFacts, paths, recruiterPage } from "@/lib/recruiting-content";

/**
 * Recruiter referral page (e.g. /jackson-richards).
 *
 * Only the recruiter's configured name and slug are rendered. The recruiter
 * data modules still contain placeholder stats, testimonials, roles, cities
 * and quotes that have NOT been verified; they are intentionally not shown.
 * See docs/content-approvals.md before surfacing any of them.
 */
export function RecruiterPage({ recruiter }: { recruiter: Recruiter }) {
  return (
    <>
      <PageHero
        eyebrow={recruiterPage.eyebrow}
        title={`${recruiterPage.titlePrefix} ${recruiter.name}`}
        lead={recruiterPage.lead}
      >
        <a href="#application" className="button button-primary button-large">
          Go to the application
        </a>
        <JoinTeamButton variant="outline" className="button-large">
          Open the quick form
        </JoinTeamButton>
      </PageHero>

      <section className="section tone-light" aria-labelledby="recruiter-about-title">
        <div className="container split">
          <div>
            <h2 id="recruiter-about-title">{recruiterPage.aboutTitle}</h2>
            <p className="prose">{recruiterPage.aboutBody}</p>
            <dl className="facts facts-stacked facts-on-light">
              {keyFacts.map((fact) => (
                <div key={fact.term} className="fact">
                  <dt>{fact.term}</dt>
                  <dd>{fact.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3>Choose a path to learn more</h3>
            <ul className="link-list">
              {paths.map((path) => (
                <li key={path.id}>
                  <TextLink href={path.href}>{path.title}</TextLink>
                </li>
              ))}
              <li>
                <TextLink href="/about">About the team</TextLink>
              </li>
            </ul>
            <CheckList items={[disclosures.terms]} variant="minus" />
          </div>
        </div>
      </section>

      <section id="application" className="section" aria-labelledby="recruiter-form-title">
        <div className="container narrow">
          <h2 id="recruiter-form-title">{recruiterPage.formTitle}</h2>
          <div className="apply-form-card">
            <LeadForm recruiterSlug={recruiter.slug} />
          </div>
        </div>
      </section>
    </>
  );
}
