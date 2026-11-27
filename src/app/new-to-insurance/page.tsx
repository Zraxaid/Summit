import type { Metadata } from "next";
import Link from "next/link";

import {
  Callout,
  CheckList,
  CtaBand,
  FeatureGrid,
  NumberedSteps,
  PageHero,
  Section,
} from "@/components/site/blocks";
import { disclosures, newToInsurance as page } from "@/lib/recruiting-content";

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
  alternates: { canonical: "/new-to-insurance" },
};

export default function NewToInsurancePage() {
  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title} lead={page.lead}>
        <Link href="/apply?path=new-to-insurance" className="button button-primary button-large">
          Apply as a new agent
        </Link>
        <a href="#licensing" className="button button-outline button-large">
          See the licensing steps
        </a>
      </PageHero>

      <Section id="fit" title={page.fit.title} tone="light">
        <CheckList items={page.fit.items} />
      </Section>

      <Section id="licensing" eyebrow="State-dependent" title={page.licensing.title} intro={page.licensing.intro}>
        <NumberedSteps steps={page.licensing.steps} />
        <Callout title="Important">
          <p>{page.licensing.callout}</p>
        </Callout>
      </Section>

      <Section id="practice" title={page.practice.title} tone="ink">
        <FeatureGrid items={page.practice.items} />
      </Section>

      <Section id="carrier" title={page.carrier.title} tone="light">
        <p className="prose">{page.carrier.body}</p>
        <p className="fine-print">{disclosures.licensing}</p>
        <p className="fine-print">{disclosures.earnings}</p>
      </Section>

      <CtaBand
        title={page.cta.title}
        body={page.cta.body}
        href="/apply?path=new-to-insurance"
        label="Start your application"
      />
    </>
  );
}
