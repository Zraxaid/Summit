/**
 * Terms of Use and Privacy Policy copy.
 *
 * Aligned with what the application form and POST /api/lead actually collect
 * and store (see src/lib/lead/handler.ts toLeadRecord). This is a plain
 * language draft, not legal advice. It must be reviewed by the owner and,
 * ideally, counsel before publishing. See docs/content-approvals.md.
 */
import { siteConfig } from "@/lib/site-config";
import type { LegalSection } from "@/lib/site-data";

function section(title: string, body: string[]): LegalSection {
  return {
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    title,
    body,
  };
}

const email = siteConfig.contactEmail;

export const privacyIntro =
  "This policy explains what information Summit Impact Group collects through this website, how it is used and shared, and the choices you have.";

export const termsIntro =
  "These terms govern your use of this website and the Summit Impact Group application.";

export const privacySections: LegalSection[] = [
  section("Overview", [
    `This policy applies to ${siteConfig.domainLabel} and its application forms. "Summit", "we" and "us" mean Summit Impact Group.`,
  ]),
  section("Information you give us", [
    "When you apply, we collect what you enter: first and last name, email address, phone number, state, age, whether you hold a life insurance license, your comfort with commission-based income, how much time you can commit, who referred you, your answer about why you are looking to make a change, an optional path selection, and your acceptance of the Terms of Use and this policy.",
  ]),
  section("Information collected automatically", [
    "When you submit an application, we also record your IP address, your browser's user agent, the referring page, any campaign parameters in the link you used (UTM source, medium, campaign, term and content), and, if you arrived through a team member's personal link, which team member referred you.",
    "Your browser may store campaign parameters for the current tab session so that your application is attributed correctly if you visit more than one page. Our hosting provider may keep standard server logs.",
  ]),
  section("How we use information", [
    "We use this information to review your application, contact you about it, connect you with a team leader, understand which referral links and campaigns bring applicants, keep business records, and operate and secure the site.",
  ]),
  section("How we share information", [
    "We use service providers to run this site and handle applications, including website hosting, a database provider that stores applications and an email provider that notifies our team when an application arrives.",
    "Application details may be shared with the Summit team member who referred you or who will contact you. We may also disclose information when required by law.",
    "We do not share your mobile number or text messaging consent with third parties for their own marketing.",
  ]),
  section("Calls, texts and email", [
    "If you accept the consent statement on the application, we may contact you by phone, text or email about your application. Message frequency varies. Message and data rates may apply. Reply STOP to stop texts or HELP for help. You can also ask us to stop calling or emailing you at any time.",
  ]),
  section("Retention", [
    "We keep application information for as long as reasonably needed to review applications, follow up, maintain business records and meet legal obligations.",
  ]),
  section("Security", [
    "We use reasonable measures to protect the information we collect. No website, database or email system is completely secure.",
  ]),
  section("Your choices", [
    `You can ask to access, correct or delete your application information by emailing ${email}. Depending on where you live, you may have additional rights under applicable law.`,
  ]),
  section("Age requirement", [
    "This site and the application are intended for adults. Applicants must be at least 18. We do not knowingly collect information from children.",
  ]),
  section("Other websites", [
    "This site links to other websites, such as Instagram. Their own privacy policies apply when you visit them.",
  ]),
  section("Changes to this policy", [
    "We may update this policy. Changes take effect when they are posted on this page.",
  ]),
  section("Contact", [`Questions about this policy can be sent to ${email}.`]),
];

export const termsSections: LegalSection[] = [
  section("Acceptance", [
    "By using this website or submitting an application, you agree to these terms and to the Privacy Policy. If you do not agree, do not use the site or submit an application.",
  ]),
  section("About this site", [
    "This site provides general information about joining Summit Impact Group as an independent life insurance agent and a way to apply.",
  ]),
  section("No offer, license or guarantee", [
    "Submitting an application does not create employment, an independent contractor agreement, an insurance license, a carrier appointment or any right to compensation.",
    "Any working relationship requires separate written agreements, an active state license and approval by each carrier.",
  ]),
  section("Independent contractor role and earnings", [
    "Agents are 1099 independent contractors paid by commission. The role is not salaried. Earnings depend on individual effort and results and are not guaranteed.",
    "Contract levels, compensation, leads and other business terms are provided only in written agreements. Descriptions on this site are general information and are not promises.",
  ]),
  section("Licensing information", [
    "Licensing information on this site is general, varies by state and may change. It is not legal advice. Your state's department of insurance is the authority on licensing requirements.",
  ]),
  section("Your submissions", [
    "You agree that the information you submit is accurate and that you are at least 18 years old.",
  ]),
  section("Communications", [
    "By accepting the consent statement on the application, you agree that Summit may contact you by phone, text or email about your application. Message frequency varies. Message and data rates may apply. Reply STOP to stop texts or HELP for help.",
  ]),
  section("Acceptable use", [
    "Do not use the site for unlawful or fraudulent purposes, submit false information, interfere with the site, or attempt to access systems or data you are not authorized to access.",
  ]),
  section("Intellectual property", [
    "The Summit Impact Group name, logo and site content belong to Summit Impact Group or its licensors and may not be copied without permission.",
  ]),
  section("Other websites", [
    "Links to other websites are provided for convenience. Summit is not responsible for their content or practices.",
  ]),
  section("Disclaimers", [
    "The site is provided as is and as available. To the extent permitted by law, Summit disclaims warranties of any kind.",
  ]),
  section("Limitation of liability", [
    "To the extent permitted by law, Summit is not liable for indirect, incidental or consequential damages arising from your use of the site.",
  ]),
  section("Changes to these terms", [
    "We may update these terms. Changes take effect when they are posted on this page.",
  ]),
  section("Governing law", [
    "These terms are governed by the laws of the State of Florida, without regard to conflict of law rules.",
  ]),
  section("Contact", [`Questions about these terms can be sent to ${email}.`]),
];
