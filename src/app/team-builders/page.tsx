import type { Metadata } from "next";
import Link from "next/link";

import { Callout, CheckList, CtaBand, NumberedSteps, PageHero, Section } from "@/components/site/blocks";
import { disclosures, teamBuilders as page } from "@/lib/recruiting-content";

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
  alternates: { canonical: "/team-builders" },
};

export default function TeamBuildersPage() {
  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title} lead={page.lead}>
        <Link href="/apply?path=team-builder" className="button button-primary button-large">
          Apply as a team builder
        </Link>
        <a href="#discovery" className="button button-outline button-large">
          How discovery works
        </a>
      </PageHero>

      <Section id="involves" title={page.involves.title} tone="light">
        <CheckList items={page.involves.items} />
      </Section>

      <Section id="visibility" title={page.visibility.title}>
        <p className="prose">{page.visibility.body}</p>
      </Section>

      <Section id="accountability" title={page.accountability.title} tone="ink">
        <CheckList items={page.accountability.items} />
      </Section>

      <Section id="compensation" title={page.compensation.title} tone="light">
        <Callout>
          <p>{page.compensation.body}</p>
        </Callout>
        <p className="fine-print">{disclosures.earnings}</p>
      </Section>

      <Section id="discovery" eyebrow="Next steps" title={page.discovery.title}>
        <NumberedSteps steps={page.discovery.steps} />
      </Section>

      <CtaBand
        title={page.cta.title}
        body={page.cta.body}
        href="/apply?path=team-builder"
        label="Start your application"
      />
    </>
  );
}
