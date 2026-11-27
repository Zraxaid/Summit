/** Owner direction: Nov 23, 2026. UNRG structure only, Summit copy/brand.
 * AP figures: reconciled Retention policy export observed Nov 17.
 * Commercial claims are owner-supplied, not independently audited.
 */
export const homepageNav = [
  { href: '/#why-summit', label: 'Why Summit' },
  { href: '/#our-numbers', label: 'Our numbers' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#faq', label: 'Questions' },
] as const;

export const homepage = {
  bookingUrl: 'https://calendar.app.google/YsqNLRLM1kN9jatv7',
  applyUrl: '/apply',
  videoUrl: 'https://www.summitimpactgroup.co/videos/hero-loop.mp4',
  hero: { title: 'Recruiting that moves.', lead: 'A life insurance team in Miami and nationwide. See the work, see the numbers, and see if Summit fits.' },
  /* Owner-confirmed Nov 26, 2026: 80% base, direct contracts, in-house leads/CRM/VAs, 1:1 mentorship, leadership. */
  benefits: [
    { mark: '80%', title: 'Base commission to start.', body: 'A starting contract, not a salary. Your terms are in writing before you start.', feature: true },
    { mark: '1:1', title: 'One-on-one mentorship.', body: 'A manager works with you directly, from training to your first policies and beyond.', feature: true },
    { mark: '100%', title: 'Your book is yours.', body: 'Direct carrier contracts. The clients you write stay with you.' },
    { mark: 'CRM', title: 'In-house leads, CRM, VAs and automation.', body: 'The back office is handled, so your time goes to clients.' },
    { mark: 'A', title: 'A-rated carriers across products.', body: 'Real options for your clients, not one product to push.' },
    { mark: '↑', title: 'A leadership path.', body: 'When you’re ready to build, we help you recruit, train and lead your own team.' },
  ],
  path: [
    { camp: 'Camp 1', title: 'Agent', body: 'Licensed, contracted and writing, with a manager working with you one on one.' },
    { camp: 'Camp 2', title: 'Producer', body: 'Running your own book with in-house leads, a CRM and VAs behind you.' },
    { camp: 'Summit', title: 'Leader', body: 'Recruiting, training and mentoring your own team, with the same systems and support.' },
  ],
  fit: {
    yes: [
      'You want pay tied to your effort, not a salary.',
      'You’re coachable and want a mentor in your corner.',
      'You’ll show up and work the process every day.',
      'You want to own your book and, one day, lead a team.',
    ],
    no: [
      'You need a guaranteed paycheck.',
      'You want someone else to do the work.',
      'You’re looking for a get-rich-quick pitch.',
    ],
  },
  /* Figures for leaders come from src/data/numbers.json (latest completed month). */
  leaders: [
    { name: 'Louis Armitage', initials: 'LA', role: 'Manager', story: 'Started with no sales experience. Now producing at a high level while building his own team.' },
    { name: 'Evan Monteagudo', initials: 'EM', role: 'Manager', story: 'Started at 18 with no sales background. Now producing while leading a growing team.' },
  ],
  alsoOnTeam: ['Hunter Young', 'Kamden Edwards', 'Colin Jackson'],
  steps: [
    { title: 'Apply', body: 'Tell us a little about yourself.' },
    { title: 'Intro call', body: 'Meet the team and ask what you need to know.' },
    { title: 'Get licensed', body: 'XCEL course, state exam, then your state’s license application.' },
    { title: 'Contract', body: 'Complete direct carrier contracts and required appointments.' },
    { title: 'Train', body: 'Practice tonality and needs analysis, in office or remotely.' },
    { title: 'Write', body: 'Work your first leads and policies with managers coaching.' },
  ],
  questions: [
    { question: 'Do I need a license first?', answer: 'Not to apply. You need a state-issued license and required carrier authorizations before selling insurance.' },
    { question: 'How much can I make to start?', answer: 'The starting base commission contract is 80%, not a salary or an earnings promise. Your compensation and book ownership follow your written carrier agreements.' },
    { question: 'Is this in-office in Miami or remote?', answer: 'Both. Summit is based in Miami, with in-office and remote opportunities nationwide.' },
    { question: 'Will I have a mentor?', answer: 'Yes. New agents work one on one with a manager while they learn the process and write their first business.' },
    { question: 'Can I build my own team?', answer: 'Yes, when you’re ready. Leadership is a real path at Summit. Ask on your intro call how it works and what it takes.' },
    { question: 'Do you provide leads?', answer: 'Summit has in-house leads, a CRM, VAs and automation. Ask the team about lead availability, costs and the setup for your role.' },
    { question: 'How long until I can write?', answer: 'It depends on your state, licensing, training and carrier approvals. You start writing only when your license, required appointments and training are ready.' },
    { question: 'What carriers do you write with?', answer: 'We work with A-rated carriers across insurance products. The team will walk through the carriers available for your license, appointments and product line.' },
  ],
} as const;
