import type { Metadata } from "next";
import Link from "next/link";

import { Callout, CheckList, CtaBand, NumberedSteps, PageHero, Section } from "@/components/site/blocks";
import { disclosures, licensedAgents as page } from "@/lib/recruiting-content";

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
  alternates: { canonical: "/licensed-agents" },
};

export default function LicensedAgentsPage() {
  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title} lead={page.lead}>
        <Link href="/apply?path=licensed-agent" className="button button-primary button-large">
          Apply as a licensed agent
        </Link>
        <a href="#transition" className="button button-outline button-large">
          See the transition steps
        </a>
      </PageHero>

      <Section id="conversation" title={page.conversation.title} tone="light">
        <CheckList items={page.conversation.items} />
      </Section>

      <Section id="transition" eyebrow="Step by step" title={page.transition.title}>
        <NumberedSteps steps={page.transition.steps} />
      </Section>

      <Section id="no-promises" title={page.noPromises.title} tone="light">
        <CheckList items={page.noPromises.items} variant="minus" />
        <Callout>
          <p>{page.noPromises.note}</p>
        </Callout>
      </Section>

      <Section id="environment" title={page.environment.title} tone="ink">
        <p className="prose">{page.environment.body}</p>
        <p className="fine-print">{disclosures.terms}</p>
      </Section>

      <CtaBand
        title={page.cta.title}
        body={page.cta.body}
        href="/apply?path=licensed-agent"
        label="Start your application"
      />
    </>
  );
}
