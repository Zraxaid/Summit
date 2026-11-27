import type { Metadata } from "next";

import { ApplyFlow } from "@/components/apply-flow";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Apply to Summit Impact Group",
  description: "Apply to join Summit Impact Group. Licensed and unlicensed applicants welcome. We reach out after you apply.",
  alternates: { canonical: "/apply" },
};

/* Previous long-form lead page: see git history (LeadForm + /api/lead remain available). */
export default function ApplyPage() {
  return (
    <section className="af-page" aria-label="Application">
      <div className="container">
        <ApplyFlow contactEmail={siteConfig.contactEmail} contactPhone={siteConfig.contactPhone} contactPhoneRaw={siteConfig.contactPhoneRaw} />
      </div>
    </section>
  );
}
