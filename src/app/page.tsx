import type { Metadata } from "next";

import { HomePage } from "@/components/home-page";
import { home } from "@/lib/recruiting-content";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: { absolute: siteConfig.title },
  description: home.metaDescription,
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomePage />;
}
