import type { Metadata } from "next";
import Link from "next/link";

import { CheckList, CtaBand, FeatureGrid, PageHero, Section } from "@/components/site/blocks";
import { about as page } from "@/lib/recruiting-content";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title} lead={page.lead}>
        <Link href="/apply" className="button button-primary button-large">
          Apply to the team
        </Link>
      </PageHero>

      <Section id="ownership" title={page.ownership.title} tone="light">
        <p className="prose prose-large">{page.ownership.body}</p>
      </Section>

      <Section id="structure" title={page.structure.title}>
        <FeatureGrid items={page.structure.items} />
      </Section>

      <Section id="values" title={page.values.title} tone="ink">
        <CheckList items={page.values.items} />
      </Section>

      <Section id="meet" title={page.meet.title} tone="light">
        <p className="prose">{page.meet.body}</p>
      </Section>

      <Section id="contact" title={page.contact.title}>
        <dl className="contact-list">
          <div>
            <dt>Email</dt>
            <dd>
              <a className="break-email" href={`mailto:${siteConfig.contactEmail}`}>
                {siteConfig.contactEmail.replace("@", "\u200b@")}
              </a>
            </dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>
              <a href={`tel:${siteConfig.contactPhoneRaw}`}>{siteConfig.contactPhone}</a>
            </dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{siteConfig.location}</dd>
          </div>
          <div>
            <dt>Instagram</dt>
            <dd>
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer">
                @summitimpactgroup<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </dd>
          </div>
        </dl>
      </Section>

      <CtaBand
        title="Talk with the team"
        body="Apply and a team member will contact you about next steps."
        href="/apply"
        label="Start your application"
      />
    </>
  );
}
