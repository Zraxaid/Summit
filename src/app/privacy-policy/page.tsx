import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { privacyIntro, privacySections } from "@/lib/legal-content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: privacyIntro,
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" intro={privacyIntro} sections={privacySections} />;
}
