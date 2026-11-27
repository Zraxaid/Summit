import type { LegalSection } from "@/lib/site-data";

export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="legal-page">
      <section className="legal-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">Summit Impact Group</p>
          <h1 id="page-title">{title}</h1>
          <p className="lead">{intro}</p>
        </div>
      </section>
      <div className="container legal-layout">
        <nav className="legal-toc" aria-label={`${title} sections`}>
          <h2>On this page</h2>
          <ol>
            {sections.map((section) => (
              <li key={section.slug}>
                <a href={`#${section.slug}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="legal-sections">
          {sections.map((section) => (
            <section id={section.slug} key={section.slug} aria-labelledby={`${section.slug}-h`}>
              <h2 id={`${section.slug}-h`}>{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
