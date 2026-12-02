"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { LeadModal } from "@/components/lead-modal";
import { SocialLinks } from "@/components/social-links";
import { rememberUtmFromLocation } from "@/lib/attribution";
import { getRecruiter } from "@/lib/recruiters";
import {
  applyCta,
  disclosures,
  navItems,
  paths,
  recruiterPage,
} from "@/lib/recruiting-content";
import { siteConfig } from "@/lib/site-config";
import { homepageNav } from "@/lib/homepage-content";

export type RecruiterContextValue = {
  slug: string;
  name: string;
  ctaLabel: string;
};

type JoinTeamContextValue = {
  open: (trigger?: HTMLElement | null, recruiterSlug?: string | null) => void;
  close: () => void;
};

const JoinTeamContext = createContext<JoinTeamContextValue | null>(null);
const RecruiterContext = createContext<RecruiterContextValue | null>(null);

function deriveRecruiterFromPath(pathname: string | null): RecruiterContextValue | null {
  const slug = pathname?.split("/").filter(Boolean)[0];
  if (!slug) return null;
  const recruiter = getRecruiter(slug);
  if (!recruiter) return null;
  return { slug: recruiter.slug, name: recruiter.name, ctaLabel: recruiterPage.ctaLabel };
}

export function useRecruiterContext(): RecruiterContextValue | null {
  return useContext(RecruiterContext);
}

export function useJoinTeamModal() {
  const context = useContext(JoinTeamContext);
  if (!context) throw new Error("useJoinTeamModal must be used within SiteShell");
  return context;
}

/**
 * Opens the application dialog. On recruiter routes the dialog carries that
 * recruiter's slug for attribution; elsewhere it defaults to "summit".
 */
export function JoinTeamButton({
  className,
  children,
  variant = "solid",
}: {
  className?: string;
  children?: React.ReactNode;
  variant?: "solid" | "outline" | "text";
}) {
  const { open } = useJoinTeamModal();
  const recruiter = useRecruiterContext();
  const variantClass =
    variant === "solid" ? "button-primary" : variant === "outline" ? "button-outline" : "button-text";

  return (
    <button
      type="button"
      className={`button ${variantClass}${className ? ` ${className}` : ""}`}
      onClick={(event) => open(event.currentTarget, recruiter?.slug ?? null)}
    >
      {children ?? recruiter?.ctaLabel ?? "Apply"}
    </button>
  );
}

function BrandMark({ priority = false }: { priority?: boolean }) {
  return (
    <>
      <span className="brand-icon" aria-hidden="true">
        <Image src="/images/summit-mark.png" alt="" width={96} height={96} priority={priority} />
      </span>
      <span className="brand-words">
        <strong>Summit</strong>
        <span>Impact Group</span>
      </span>
    </>
  );
}

function isActive(pathname: string | null, href: string) {
  if (!pathname || href.includes("#")) return false;
  return pathname === href;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentRecruiter = useMemo(() => deriveRecruiterFromPath(pathname), [pathname]);
  const isSinglePageHome = pathname === "/";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lastTrigger, setLastTrigger] = useState<HTMLElement | null>(null);
  const [modalRecruiter, setModalRecruiter] = useState<string | null>(null);

  // The menu is "open for" a specific path, so navigating closes it without
  // needing an effect.
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const menuOpen = menuOpenFor !== null && menuOpenFor === pathname;
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeModal = useCallback(() => setIsModalOpen(false), []);
  const modalValue = useMemo<JoinTeamContextValue>(
    () => ({
      open: (trigger, recruiterSlug) => {
        setLastTrigger(trigger ?? null);
        setModalRecruiter(recruiterSlug ?? null);
        setMenuOpenFor(null);
        setIsModalOpen(true);
      },
      close: () => setIsModalOpen(false),
    }),
    [],
  );

  useEffect(() => {
    rememberUtmFromLocation();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpenFor(null);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpenFor(null);

  const navLinks = (onNavigate?: () => void) =>
    (isSinglePageHome ? homepageNav : navItems).map((item) => (
      <Link
        key={item.href}
        href={item.href}
        className="nav-link"
        aria-current={isActive(pathname, item.href) ? "page" : undefined}
        onClick={onNavigate}
      >
        {item.label}
      </Link>
    ));

  const headerCta = currentRecruiter ? (
    <JoinTeamButton className="header-cta" />
  ) : isSinglePageHome ? (
    <Link href="/apply" className="button button-outline header-cta">Apply</Link>
  ) : (
    <Link
      href={applyCta.href}
      className="button button-primary header-cta"
      aria-current={pathname === applyCta.href ? "page" : undefined}
    >
      {applyCta.label}
    </Link>
  );

  return (
    <RecruiterContext.Provider value={currentRecruiter}>
      <JoinTeamContext.Provider value={modalValue}>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>

        <header className={`site-header${currentRecruiter ? " has-recruiter" : ""}${isSinglePageHome ? " summit-home-header" : ""}`}>
          <div className="header-inner">
            <Link href="/" className="brand" aria-label="Summit Impact Group home">
              <BrandMark priority />
            </Link>

            <nav className="primary-nav" aria-label="Primary">
              {navLinks()}
              {siteConfig.agentPortalUrl ? (
                <a href={siteConfig.agentPortalUrl} className="nav-link agent-hub-link" rel="noopener noreferrer">
                  Agent Hub
                </a>
              ) : null}
            </nav>

            <div className="header-actions">
              {currentRecruiter ? (
                <span className="recruiter-chip">
                  <span>Referral</span>
                  <strong>{currentRecruiter.name}</strong>
                </span>
              ) : null}
              {headerCta}
              <button
                ref={menuButtonRef}
                type="button"
                className="icon-button menu-toggle"
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMenuOpenFor(menuOpen ? null : pathname)}
              >
                {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile" hidden={!menuOpen}>
            {navLinks(closeMenu)}
            {siteConfig.agentPortalUrl ? (
              <a href={siteConfig.agentPortalUrl} className="nav-link agent-hub-link" rel="noopener noreferrer" onClick={closeMenu}>
                Agent Hub
              </a>
            ) : null}
            <Link href="/apply" className="button button-primary button-block" onClick={closeMenu}>
              {isSinglePageHome ? "Apply now" : "Start your application"}
            </Link>
          </nav>
        </header>

        <main id="main-content" className="site-main" tabIndex={-1}>
          {children}
        </main>

        {isSinglePageHome ? (
          <footer className="summit-home-footer">
            <p>1099 independent contractor. Commission-based, not salaried. Earnings are not guaranteed. A state-issued license, required carrier appointments and training are needed before selling.</p>
            <SocialLinks className="summit-home-social" />
            <div>
              <span>© 2026 Summit Impact Group</span>
              <nav aria-label="Footer">
                {siteConfig.agentPortalUrl ? (
                  <a href={siteConfig.agentPortalUrl} rel="noopener noreferrer">Agent login</a>
                ) : null}
                <Link href="/privacy-policy">Privacy Policy</Link>
                <Link href="/terms-of-use">Terms of Use</Link>
              </nav>
            </div>
          </footer>
        ) : (
        <footer className="site-footer">
          <div className="footer-inner">
            <div className="footer-brand">
              <Link href="/" className="brand" aria-label="Summit Impact Group home">
                <BrandMark />
              </Link>
              <p>
                A team-based life insurance agency recruiting, training and supporting independent
                agents.
              </p>
            </div>

            <div className="footer-cols">
              <section aria-labelledby="footer-paths">
                <h2 id="footer-paths">Paths</h2>
                <ul>
                  {paths.map((item) => (
                    <li key={item.id}>
                      <Link href={item.href}>{item.title}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/apply">Apply</Link>
                  </li>
                </ul>
              </section>
              <section aria-labelledby="footer-company">
                <h2 id="footer-company">Company</h2>
                <ul>
                  <li>
                    <Link href="/about">About the team</Link>
                  </li>
                  <li>
                    <Link href="/#faq">FAQ</Link>
                  </li>
                  {siteConfig.agentPortalUrl ? (
                    <li>
                      <a href={siteConfig.agentPortalUrl} rel="noopener noreferrer">
                        Agent login
                      </a>
                    </li>
                  ) : null}
                </ul>
              </section>
              <section aria-labelledby="footer-contact">
                <h2 id="footer-contact">Contact</h2>
                <ul>
                  <li>
                    <a className="break-email" href={`mailto:${siteConfig.contactEmail}`}>
                      {siteConfig.contactEmail.replace("@", "\u200b@")}
                    </a>
                  </li>
                  <li>
                    <a href={`tel:${siteConfig.contactPhoneRaw}`}>{siteConfig.contactPhone}</a>
                  </li>
                  <li>{siteConfig.location}</li>
                  <li>
                    <SocialLinks className="footer-social" />
                  </li>
                </ul>
              </section>
            </div>
          </div>

          <div className="footer-legal">
            <p>{disclosures.earnings}</p>
            <p>{disclosures.licensing}</p>
            <div className="footer-legal-row">
              <span>© 2026 Summit Impact Group</span>
              <Link href="/terms-of-use">Terms of Use</Link>
              <Link href="/privacy-policy">Privacy Policy</Link>
            </div>
          </div>
        </footer>
        )}

        <LeadModal
          isOpen={isModalOpen}
          onClose={closeModal}
          returnFocusTarget={lastTrigger}
          recruiterSlug={modalRecruiter}
        />
      </JoinTeamContext.Provider>
    </RecruiterContext.Provider>
  );
}
