/**
 * Public copy for the recruiting site (home, path pages, about, apply).
 *
 * Content rules (see REBUILD-BRIEF.md and README "Content rules"):
 *  - No income figures, production numbers, team counts, carrier ratings,
 *    lead terms, compensation levels or testimonials unless the owner has
 *    approved the source. There are none in this file.
 *  - 1099 / commission-based / not salaried / not guaranteed must stay clear.
 *  - Licensing requirements are state-specific; keep wording general.
 *  - Plain language, no em dashes, no emojis.
 *
 * Form field labels and stored option values live in src/lib/lead/schema.ts.
 */

export type LinkItem = { href: string; label: string };

export const navItems: readonly LinkItem[] = [
  { href: "/new-to-insurance", label: "New to insurance" },
  { href: "/licensed-agents", label: "Licensed agents" },
  { href: "/team-builders", label: "Team builders" },
  { href: "/about", label: "About" },
  { href: "/#faq", label: "FAQ" },
];

export const applyCta = { href: "/apply", label: "Apply" } as const;

export const keyFacts = [
  { term: "Role", detail: "1099 independent contractor" },
  { term: "Pay", detail: "Commission-based. Not salaried. Earnings are not guaranteed." },
  { term: "Licensing", detail: "A state life insurance license is required before you sell." },
] as const;

export const disclosures = {
  earnings:
    "Summit Impact Group agents are independent contractors paid by commission. This is not a salaried role. Income depends on individual effort and results and is not guaranteed.",
  licensing:
    "Licensing requirements, fees and timelines are set by each state and may change. Course completion, exam results or acceptance to the team are not a license and do not authorize you to sell insurance.",
  terms:
    "Contract levels, compensation, leads and any other business terms are provided only in written agreements. Nothing on this site is an offer or a promise of income.",
} as const;

export type PathCard = {
  id: "new-to-insurance" | "licensed-agent" | "team-builder";
  number: string;
  href: string;
  applyHref: string;
  title: string;
  summary: string;
  points: readonly string[];
};

export const paths: readonly PathCard[] = [
  {
    id: "new-to-insurance",
    number: "01",
    href: "/new-to-insurance",
    applyHref: "/apply?path=new-to-insurance",
    title: "New to insurance",
    summary:
      "You have never held a license. We help you understand your state's steps, prepare, and practice before you speak with a client.",
    points: [
      "A plain outline of licensing in your state",
      "Structured training and practice",
      "Coaching through your first client conversations",
    ],
  },
  {
    id: "licensed-agent",
    number: "02",
    href: "/licensed-agents",
    applyHref: "/apply?path=licensed-agent",
    title: "Licensed agents",
    summary:
      "You already hold a life license. We walk through contracting, onboarding and how the team works so you can decide with full information.",
    points: [
      "Contracting and appointment steps explained",
      "Onboarding into team training and check-ins",
      "No promises on contract levels or leads until terms are in writing",
    ],
  },
  {
    id: "team-builder",
    number: "03",
    href: "/team-builders",
    applyHref: "/apply?path=team-builder",
    title: "Team builders",
    summary:
      "You want to recruit, coach and lead. We talk openly about expectations, accountability and what building a team actually involves.",
    points: [
      "Leadership expectations agreed up front",
      "Visibility into each recruit's onboarding",
      "Compensation terms only in written agreements",
    ],
  },
];

export type Step = { title: string; body: string };

export const processSteps: readonly Step[] = [
  {
    title: "Apply",
    body: "Tell us where you are and what you want. It takes a few minutes.",
  },
  {
    title: "Talk with the team",
    body: "A team member reviews your application and contacts you to talk through fit, expectations and costs. Applying is not an offer or an appointment.",
  },
  {
    title: "Get licensed or verify your license",
    body: "New agents follow their state's licensing steps. Licensed agents confirm their license is active and in good standing.",
  },
  {
    title: "Train and practice",
    body: "Learn products, compliance basics and the sales process, then practice with your team before working with clients.",
  },
  {
    title: "Contract and start",
    body: "Complete carrier contracting where approved, then begin client work with coaching and regular check-ins.",
  },
];

export const teamSupport: readonly Step[] = [
  {
    title: "A person to call",
    body: "You are connected with a team leader who knows your goals and helps you get started.",
  },
  {
    title: "Shared training",
    body: "Team training and material you can revisit, so you are not learning alone.",
  },
  {
    title: "Practice before production",
    body: "Role-play and call reviews to sharpen how you explain options to clients.",
  },
  {
    title: "Accountability",
    body: "Regular check-ins on activity and goals. Honest feedback, not pressure.",
  },
];

export const expectations = {
  heading: "Honest expectations",
  intro: "The right fit starts with an accurate picture of the work.",
  isHeading: "This is",
  is: [
    "A 1099 independent contractor role",
    "Commission-based income that depends on your work and results",
    "Sales work: outreach, appointments, follow-up and client service",
    "A licensing process with costs and timelines set by your state",
    "Coaching and training from a team",
  ],
  isNotHeading: "This is not",
  isNot: [
    "A salaried job or an hourly wage",
    "Guaranteed income, leads or results",
    "Permission to sell before you are licensed and contracted",
    "A passive opportunity",
  ],
  note: "Ask us to walk through any costs before you commit.",
} as const;

export type Faq = { question: string; answer: string };

export const homeFaq: readonly Faq[] = [
  {
    question: "Is this a salaried job?",
    answer:
      "No. Agents are 1099 independent contractors paid by commission. There is no salary or hourly wage, and earnings are not guaranteed.",
  },
  {
    question: "Do I need a license to apply?",
    answer:
      "No. You can apply without a license. You do need an active state life insurance license, and carrier approval, before you can sell.",
  },
  {
    question: "How long does licensing take?",
    answer:
      "It depends on your state's requirements and your own schedule. We do not promise a timeline. We will help you understand the steps where you live.",
  },
  {
    question: "What does it cost to get started?",
    answer:
      "State exam, license and background check fees vary by state, and some states require a pre-licensing course. Ask us to walk through every cost that would be yours before you commit.",
  },
  {
    question: "Do you provide leads?",
    answer:
      "Lead options, and any cost attached to them, are explained during your conversation with the team. This site does not promise lead volume, quality or exclusivity.",
  },
  {
    question: "Which carriers would I work with?",
    answer:
      "Carrier access depends on your license, the states you serve and each carrier's own approval. We discuss current options directly with applicants.",
  },
  {
    question: "Can I start part time?",
    answer:
      "The application asks how much time you can commit. Expectations for part-time and full-time agents are discussed openly before you start.",
  },
  {
    question: "What happens after I apply?",
    answer:
      "A team member reviews your application and contacts you by phone or email. Applying is not a job offer, a license or a carrier appointment.",
  },
];

export const home = {
  metaTitle: "Life insurance agent careers",
  metaDescription:
    "Join Summit Impact Group, a team-based life insurance agency. Paths for new agents, licensed agents and team builders. 1099, commission-based, licensing required.",
  hero: {
    eyebrow: "Summit Impact Group",
    title: "Build a life insurance career with a team behind you.",
    lead: "We recruit, train and support independent life insurance agents. Whether you are new to insurance, already licensed or ready to lead, you get a clear process, people to learn from and straight answers about the work.",
    primaryCta: "Start your application",
    secondaryCta: "Find your path",
  },
  paths: {
    eyebrow: "Three paths",
    title: "Start where you are today.",
    intro: "Each path ends in the same application and a real conversation with the team.",
    linkLabel: "Read more",
  },
  process: {
    eyebrow: "How it works",
    title: "From application to your first client.",
  },
  support: {
    eyebrow: "Team-based support",
    title: "Independent work. Not on your own.",
    intro:
      "You run your own business as a contractor. The team exists so you do not have to figure it out alone.",
  },
  faq: {
    eyebrow: "Questions",
    title: "Frequently asked questions",
  },
  finalCta: {
    title: "Ready to talk?",
    body: "Applying takes a few minutes. A team member will review it and contact you about next steps.",
    cta: "Apply now",
  },
} as const;

export const newToInsurance = {
  metaTitle: "New to insurance",
  metaDescription:
    "No insurance experience? Learn how licensing works, how training and practice are structured, and how to apply to Summit Impact Group.",
  eyebrow: "Path 01",
  title: "New to insurance? Start with a clear plan.",
  lead: "You do not need industry experience to apply. You do need a state life insurance license before you can sell, and we will help you understand what that takes where you live.",
  fit: {
    title: "Who this path is for",
    items: [
      "Career changers who want work built on conversations and follow-through",
      "People comfortable with commission-based, 1099 income",
      "Anyone willing to study, take a state exam and practice",
    ],
  },
  licensing: {
    title: "Licensing, step by step",
    intro:
      "This is a general outline. Requirements, fees and timelines vary by state, and your state's department of insurance is the authority.",
    steps: [
      {
        title: "Check your state's requirements",
        body: "Confirm what your resident state requires for a life insurance producer license.",
      },
      {
        title: "Complete any required pre-licensing education",
        body: "Some states require an approved course before the exam. Others do not.",
      },
      {
        title: "Schedule and pass the state exam",
        body: "Exams are run by your state's testing provider. Study time varies by person.",
      },
      {
        title: "Complete background steps",
        body: "Many states require fingerprints or a background check.",
      },
      {
        title: "Apply for your license",
        body: "Submit your license application to the state and pay the state fee.",
      },
      {
        title: "Get contracted before selling",
        body: "Each carrier must approve and appoint you before you can sell its products.",
      },
    ],
    callout:
      "Finishing a course, passing an exam or being accepted to the team is not a license and is not permission to sell. You can sell only after your license is issued and a carrier has approved you.",
  },
  practice: {
    title: "Learn, practice, then work with clients",
    items: [
      {
        title: "Learn the fundamentals",
        body: "Products, how to assess what a client needs, and compliance basics.",
      },
      {
        title: "Practice with your team",
        body: "Role-play conversations and review your approach with a leader.",
      },
      {
        title: "Get feedback early",
        body: "Review your first client conversations with your leader and adjust.",
      },
    ],
  },
  carrier: {
    title: "Carrier readiness",
    body: "Before you work with clients you complete carrier contracting and any training a carrier requires. Approval and timing are decided by each carrier.",
  },
  cta: { title: "Apply as a new agent", body: "Start the application. No license needed to apply." },
} as const;

export const licensedAgents = {
  metaTitle: "Licensed agents",
  metaDescription:
    "Already licensed? Learn how contracting, onboarding and team support work at Summit Impact Group before you decide to move.",
  eyebrow: "Path 02",
  title: "Already licensed? See how a move would work.",
  lead: "If you hold an active life license, we will walk you through contracting, onboarding and how the team operates, so you can decide with full information.",
  conversation: {
    title: "What we cover in your first conversation",
    items: [
      "Your current license status and the states you serve",
      "Your existing carrier appointments and any release requirements",
      "How contracting and onboarding work here",
      "Any costs that would be yours",
      "What support and accountability look like on the team",
    ],
  },
  transition: {
    title: "Transition steps",
    steps: [
      {
        title: "Verify your license",
        body: "Confirm your license is active and in good standing in each state you plan to serve.",
      },
      {
        title: "Review your current obligations",
        body: "Read your current agreements for release, non-solicitation or book-of-business terms. We cannot advise you on another agency's contract.",
      },
      {
        title: "Contracting",
        body: "Submit carrier contracting paperwork. Each carrier decides on approval and timing.",
      },
      {
        title: "Onboarding",
        body: "Get set up with team training, communication channels and your leader.",
      },
      {
        title: "Start with support",
        body: "Begin client work with regular check-ins and access to team training.",
      },
    ],
  },
  noPromises: {
    title: "What we will not promise on this site",
    items: [
      "Specific contract or commission levels",
      "Lead volume, quality or exclusivity",
      "Ownership or transfer of an existing book of business",
    ],
    note: "Any of these terms are explained to you directly and must be confirmed in writing before you rely on them.",
  },
  environment: {
    title: "The team environment",
    body: "Licensed agents get the same training, coaching and check-ins as the rest of the team, and a leader who knows their goals.",
  },
  cta: { title: "Apply as a licensed agent", body: "Start the application and we will set up a conversation." },
} as const;

export const teamBuilders = {
  metaTitle: "Team builders and leaders",
  metaDescription:
    "Want to recruit, coach and lead? Learn what building a team at Summit Impact Group involves, including expectations, onboarding visibility and accountability.",
  eyebrow: "Path 03",
  title: "Ready to build and lead a team?",
  lead: "Some agents want to recruit, coach and develop others. This path is about doing that well: clear expectations, honest recruiting and real support for the people you bring in.",
  involves: {
    title: "What building a team involves",
    items: [
      "Recruiting honestly, with accurate information about the role, costs and income",
      "Coaching new agents through licensing, training and their first client conversations",
      "Staying in touch with each person's progress",
      "Modeling compliant, client-first sales practices",
    ],
  },
  visibility: {
    title: "Onboarding visibility",
    body: "Leaders need to know where each recruit stands. In your discovery conversation we explain how progress through licensing, training and contracting is tracked and shared with you.",
  },
  accountability: {
    title: "Communication and accountability",
    items: [
      "Regular check-ins with your own leader",
      "Clear expectations for how quickly you respond to your recruits",
      "Honest conversations when goals are off track",
    ],
  },
  compensation: {
    title: "About compensation",
    body: "Leadership compensation, including any overrides, depends on written agreements and carrier contracts. We do not publish compensation figures, and nothing on this site is a promise of income.",
  },
  discovery: {
    title: "Discovery and application",
    steps: [
      { title: "Apply", body: "Choose the team builder path on the application." },
      {
        title: "Discovery conversation",
        body: "Talk through your experience, your goals and how you like to lead.",
      },
      {
        title: "Agree on expectations",
        body: "Responsibilities and terms are confirmed in writing before you start.",
      },
      { title: "Start building", body: "Begin with support from agency leadership." },
    ],
  },
  cta: { title: "Apply as a team builder", body: "Start the application and request a discovery conversation." },
} as const;

export const about = {
  metaTitle: "About the agency and team",
  metaDescription:
    "Summit Impact Group is a team-based life insurance agency owned by Brendan Forsyth. Learn how the team is organized and how to reach us.",
  eyebrow: "About",
  title: "About Summit Impact Group",
  lead: "Summit Impact Group is a life insurance agency built around teams. Agents work independently, with leaders and peers who train, coach and hold each other to a high standard.",
  ownership: {
    title: "Ownership",
    body: "Summit Impact Group is owned and led by Brendan Forsyth.",
  },
  structure: {
    title: "How the team is organized",
    items: [
      {
        title: "Agency leadership",
        body: "Sets the standards and direction for the agency and supports team leaders.",
      },
      {
        title: "Team leaders",
        body: "Recruit, onboard and coach the agents on their teams.",
      },
      {
        title: "Agents",
        body: "Independent contractors who serve clients and, if they choose, grow into leadership.",
      },
    ],
  },
  values: {
    title: "What we hold ourselves to",
    items: [
      "Honesty with recruits and clients",
      "Preparation before production",
      "Accountability that is supportive, not punitive",
      "Long-term client relationships",
    ],
  },
  meet: {
    title: "Meeting the team",
    body: "When you apply, the team leader you are connected with will introduce themselves directly. Some team members share a personal link to this site. Applications through those links go through the same review.",
  },
  contact: { title: "Contact" },
} as const;

export const apply = {
  metaTitle: "Apply",
  metaDescription:
    "Apply to join Summit Impact Group as a new agent, licensed agent or team builder. 1099, commission-based. Licensing is required to sell.",
  eyebrow: "Application",
  title: "Apply to Summit Impact Group",
  lead: "Tell us about yourself. A team member will review your application and contact you about next steps.",
  beforeTitle: "Before you apply",
  nextTitle: "What happens next",
  nextSteps: [
    "A team member reviews your application.",
    "We contact you by phone or email to set up a conversation.",
    "You get straight answers about the role, costs and expectations.",
  ],
  notice: "Applying is not a job offer, a license or an appointment with any carrier.",
} as const;

export const recruiterPage = {
  eyebrow: "Personal referral link",
  titlePrefix: "Apply with",
  lead: "You followed a referral link from a member of the Summit Impact Group team. Your application goes through the same review as every other applicant and is attributed to this referral.",
  aboutTitle: "About Summit Impact Group",
  aboutBody:
    "We are a team-based life insurance agency. Agents are 1099 independent contractors paid by commission, with training, coaching and check-ins from the team.",
  formTitle: "Your application",
  ctaLabel: "Apply to this team",
} as const;

export const formCopy = {
  pathLegend: "Which best describes you?",
  pathOptional: "(optional)",
  requiredNote: "All fields are required unless marked optional.",
  licensingLabel: "Are you licensed to sell life insurance?",
  commissionLabel:
    "This role is 1099 and commission-based, not salaried. Are you comfortable with performance-based income?",
  commitmentLabel: "How much time can you commit?",
  selectPlaceholder: "Select one",
  statePlaceholder: "Select your state",
  referredByLabel: "Who referred you?",
  referredByHint: "Full name of the person who sent you here, or \"No one\".",
  motivationLabel: "Why are you looking to make a change right now?",
  motivationHint: "A sentence or two is enough.",
  consentPrefix: "I accept the",
  consentMiddle: "and",
  consentSuffix:
    ". I agree that Summit Impact Group may contact me by phone, text or email about my application. Message and data rates may apply. Reply STOP to opt out of texts.",
  submit: "Submit application",
  submitting: "Sending...",
  submittingStatus: "Sending your application...",
  errorSummary: "Please fix the highlighted fields and try again.",
  successTitle: "Application received",
  successNext: "Watch for a call, text or email from the Summit team.",
  attributionPrefix: "Applying through the referral link for",
  modalTitle: "Apply to the team",
  modalIntro: "Complete the application and a member of the team will contact you about next steps.",
  closeLabel: "Close application",
} as const;
