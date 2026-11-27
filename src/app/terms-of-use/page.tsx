import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { termsIntro, termsSections } from "@/lib/legal-content";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: termsIntro,
  alternates: { canonical: "/terms-of-use" },
};

export default function TermsPage() {
  return <LegalPage title="Terms of Use" intro={termsIntro} sections={termsSections} />;
}
