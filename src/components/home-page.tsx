import { ArrowDown, ArrowUpRight, Check, X } from 'lucide-react';
import { homepage } from '@/lib/homepage-content';
import { siteConfig } from '@/lib/site-config';
import { ClimbScene } from './climb-scene';
import { HeroBackdrop, WatchIntro } from './hero-film';
import { ClimbRail } from './climb-rail';
import { SocialLinks } from './social-links';
import { numbers } from '@/lib/numbers';
import './home-page.css';

function Watermark({ word }: { word: string }) {
  return <span className="summit-watermark" aria-hidden="true">{word}</span>;
}

function ProofTicker() {
  const items = [...numbers.ticker, ...numbers.ticker];
  return (
    <div className="summit-ticker" role="region" aria-label="Summit by the numbers">
      <p className="visually-hidden">{numbers.ticker.join('. ')}. Submitted annual premium, latest completed month. Commission terms follow written agreements.</p>
      <div className="summit-ticker-track" aria-hidden="true">{items.map((t, i) => <span key={i}>{t}<i>/</i></span>)}</div>
    </div>
  );
}

function SectionLabel({ number, children }: { number: string; children: React.ReactNode }) {
  return <p className="summit-section-label"><span>{number}</span><span>{children}</span></p>;
}

export function HomePage() {
  return (
    <div className="summit-home">
      <ClimbRail />
      <section className="summit-hero" aria-labelledby="page-title" data-section="01">
        <HeroBackdrop src={homepage.videoUrl} poster="/images/summit-video-poster.jpg" />
        <div className="summit-hero-shade" aria-hidden="true" />
        <div className="container summit-hero-inner">
          <SectionLabel number="01">Summit Impact Group</SectionLabel>
          <h1 id="page-title">Recruiting<br /><span>that moves.</span></h1>
          <div className="summit-hero-row">
            <p>{homepage.hero.lead}</p>
            <div className="summit-hero-actions">
              <a className="summit-hero-cta" href={homepage.applyUrl}>Join the team <ArrowUpRight size={18} aria-hidden="true" /></a>
              <WatchIntro src={homepage.videoUrl} poster="/images/summit-video-poster.jpg" />
            </div>
          </div>
          <div className="summit-intro-foot"><span>Miami, FL + remote nationwide</span><a href="#why-summit" className="summit-scroll-cue">Scroll to climb <ArrowDown size={14} aria-hidden="true" /></a><span>A team. A process. A place to start.</span></div>
        </div>
      </section>
      <ProofTicker />
      <section id="why-summit" className="summit-paper summit-chapter" aria-labelledby="why-summit-title" data-section="02">
        <div className="container">
          <div className="summit-chapter-head"><Watermark word="Why" /><SectionLabel number="02">Why Summit</SectionLabel><h2 id="why-summit-title">What you’re building with.</h2></div>
          <ol className="summit-bento">{homepage.benefits.map((item, i) => <li key={item.title} data-reveal className={'feature' in item && item.feature ? 'is-feature' : ''}>
            <span className="summit-small-number">{String(i + 1).padStart(2, '0')}</span>
            <span className="summit-bento-mark" aria-hidden="true">{item.mark}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>)}</ol>
          <p className="summit-note">Commission is not a salary. Carrier access, lead costs and book ownership follow your written agreements.</p>
        </div>
      </section>
      <ClimbScene series={numbers.series} />
      <section id="mentorship" className="summit-chapter summit-path" aria-labelledby="mentorship-title" data-section="04">
        <div className="container summit-path-grid">
          <div className="summit-chapter-head">
            <Watermark word="Lead" />
            <SectionLabel number="04">Mentorship and leadership</SectionLabel>
            <h2 id="mentorship-title">Get coached.<br /><span>Then coach.</span></h2>
            <p>Nobody here figures it out alone. You learn one on one with a manager, and when you’re ready, you build a team of your own.</p>
          </div>
          <ol className="summit-path-climb">{homepage.path.map((stop, i) => <li key={stop.title} data-reveal style={{ '--i': i } as React.CSSProperties}>
            <span className="summit-path-node" aria-hidden="true" />
            <p className="summit-path-camp">{stop.camp}</p>
            <h3>{stop.title}</h3>
            <p>{stop.body}</p>
          </li>)}</ol>
        </div>
      </section>
      <section id="how-it-works" className="summit-paper summit-chapter" aria-labelledby="how-it-works-title" data-section="05">
        <div className="container">
          <div className="summit-chapter-head"><Watermark word="Climb" /><SectionLabel number="05">How it works</SectionLabel><h2 id="how-it-works-title">From first conversation<br />to your first policy.</h2></div>
          <ol className="summit-process">{homepage.steps.map((step, i) => <li key={step.title} data-reveal><span className="summit-small-number">{String(i + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
          <p className="summit-note">Already licensed? We verify your license instead. Writing starts only after licensing, required carrier appointments and training are ready; timing varies by state and carrier.</p>
        </div>
      </section>
      <section id="fit" className="summit-paper summit-chapter summit-fit" aria-labelledby="fit-title" data-section="06">
        <div className="container">
          <div className="summit-chapter-head"><Watermark word="Fit" /><SectionLabel number="06">Is it for you?</SectionLabel><h2 id="fit-title">Honest about who<br />this is for.</h2></div>
          <div className="summit-fit-grid">
            <div className="summit-fit-col is-yes" data-reveal><h3>For you if</h3><ul>{homepage.fit.yes.map(line => <li key={line}><Check size={18} aria-hidden="true" />{line}</li>)}</ul></div>
            <div className="summit-fit-col is-no" data-reveal><h3>Not for you if</h3><ul>{homepage.fit.no.map(line => <li key={line}><X size={18} aria-hidden="true" />{line}</li>)}</ul></div>
          </div>
        </div>
      </section>
      <section id="faq" className="summit-chapter summit-questions" aria-labelledby="faq-title" data-section="07">
        <div className="container summit-faq-grid"><div className="summit-chapter-head"><Watermark word="Ask" /><SectionLabel number="07">Questions</SectionLabel><h2 id="faq-title">Straight answers.<br />No sales spin.</h2><p>No pressure, just answers.</p></div><div className="summit-faq-list">{homepage.questions.map(item => <details key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</div></div>
      </section>
      <section id="your-turn" className="summit-your-turn" aria-labelledby="your-turn-title" data-section="08">
        <div className="container"><SectionLabel number="08">Your turn</SectionLabel><div className="summit-turn-grid"><div><h2 id="your-turn-title">Ready to move?</h2><p>Join the team.</p><p className="summit-turn-help">Fill out a short application and we’ll reach out to you.</p></div><a className="summit-join" href={homepage.applyUrl}>Apply now <ArrowUpRight size={22} aria-hidden="true" /></a></div><div className="summit-turn-contact"><a href={'mailto:' + siteConfig.contactEmail}>{siteConfig.contactEmail}</a><a href={'tel:' + siteConfig.contactPhoneRaw}>{siteConfig.contactPhone}</a><span>Miami, FL and remote nationwide</span><SocialLinks className="summit-turn-social" showLabels={false} /></div></div>
      </section>
    </div>
  );
}
