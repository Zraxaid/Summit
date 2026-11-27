/**
 * Site-wide, non-visual configuration. Public copy lives in
 * src/lib/recruiting-content.ts (new site) and src/lib/copy.ts (legacy and
 * shared strings).
 */

function readAgentPortalUrl(): string | null {
  // Must be explicitly configured. Never guessed, never the internal hub.
  const raw = process.env.NEXT_PUBLIC_AGENT_PORTAL_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export const siteConfig = {
  brand: "Summit Impact Group",
  title: "Summit Impact Group | Life insurance agent careers",
  description:
    "Summit Impact Group recruits, trains and supports independent life insurance agents. Explore paths for new agents, licensed agents and team builders, and apply.",
  /** Canonical production origin. */
  url: "https://www.summitimpactgroup.co",
  domainLabel: "summitimpactgroup.co",
  contactEmail: "summitimpactgroup@gmail.com",
  contactPhone: "(805) 231-3858",
  contactPhoneRaw: "+18052313858",
  location: "Miami, FL",
  /** Verified public social destination. Do not add guessed profiles. */
  instagramUrl: "https://www.instagram.com/summitimpactgroup/",
  /** Verified Nov 25, 2026: company page lists summitimpactgroup.co. */
  linkedinUrl: "https://www.linkedin.com/company/summit-impact-group/",
  /** Facebook page not yet confirmed (Linktree link is misspelled and private). Set the real URL to show it. */
  facebookUrl: null as string | null,
  /** Optional link for existing agents. Hidden unless configured. */
  agentPortalUrl: readAgentPortalUrl(),
} as const;

export type SocialId = "instagram" | "linkedin" | "facebook";

/** Public profiles in display order. No TikTok: Summit does not have one. */
export const socialLinks: ReadonlyArray<{ id: SocialId; label: string; url: string }> = (
  [
    { id: "instagram", label: "Instagram", url: siteConfig.instagramUrl },
    { id: "linkedin", label: "LinkedIn", url: siteConfig.linkedinUrl },
    { id: "facebook", label: "Facebook", url: siteConfig.facebookUrl },
  ] as const
).flatMap((link) => (link.url ? [{ id: link.id, label: link.label, url: link.url }] : []));
