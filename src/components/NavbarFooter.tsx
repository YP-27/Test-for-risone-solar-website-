import React, { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG, getWhatsAppLink, type Lang } from '../config/siteConfig';
import { UI_COPY, t } from '../content/translations';
import { getLocalizedText, type CmsPage } from '../types/cms';

export type PageSlug = string;

interface LayoutProps {
  lang: Lang;
  page: PageSlug;
  cmsPages?: CmsPage[];
  onNavigate: (path: string) => void;
  onOpenEnquiry: (prefill?: { monthlyBill?: number; estimatedKw?: number; projectType?: string }) => void;
  children: React.ReactNode;
}

export function buildPath(lang: Lang, page: PageSlug): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (!page || page === 'home') return `${base}/${lang}`;
  return `${base}/${lang}/${page}`;
}

const LANG_NAMES: Record<Lang, string> = {
  gu: 'ગુજરાતી',
  en: 'English',
  hi: 'हिन्दी',
};

const Globe3DEmoji: React.FC = () => (
  <svg
    viewBox="0 0 36 36"
    width="20"
    height="20"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <radialGradient id="globe3dOcean" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#6be3ff" />
        <stop offset="45%" stopColor="#1e88e5" />
        <stop offset="85%" stopColor="#123b70" />
        <stop offset="100%" stopColor="#082042" />
      </radialGradient>
      <radialGradient id="globe3dLand" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#8ef5b5" />
        <stop offset="55%" stopColor="#26b874" />
        <stop offset="100%" stopColor="#137246" />
      </radialGradient>
      <radialGradient id="globe3dGloss" cx="30%" cy="22%" r="48%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
        <stop offset="55%" stopColor="#ffffff" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <clipPath id="globe3dClip">
        <circle cx="18" cy="18" r="15.5" />
      </clipPath>
    </defs>

    {/* 3D Ocean Sphere */}
    <circle cx="18" cy="18" r="15.5" fill="url(#globe3dOcean)" />

    {/* Continents + Subtle 3D Grid */}
    <g clipPath="url(#globe3dClip)">
      <path
        d="M8.5 7.5c2.4-1.8 6.4-2.2 8.7-.6 1.6 1.1 1.1 3.4-.3 4.6-1.3 1.1-3.3 1.4-3.7 3.1-.4 1.6 1.8 2.2 2.4 3.8.6 1.6-.6 4-2.3 5.2-1.8 1.2-4.2.5-5.2-1.4-1.2-2.2-1.9-5.5-1.5-8.4.3-2.5.4-5.1 1.9-6.3z"
        fill="url(#globe3dLand)"
      />
      <path
        d="M21.8 8.2c2.1-.6 4.7.1 6.4 1.7 1.9 1.8 3.2 4.8 2.7 7.6-.5 2.7-2.6 5.2-5.1 6-1.9.6-3.7-.7-4.1-2.6-.3-1.5.7-2.8.1-4.1-.7-1.5-2.9-1.7-3.4-3.3-.6-1.8 1.1-4.6 3.4-5.3z"
        fill="url(#globe3dLand)"
      />
      <path
        d="M17.5 24.8c2-.4 4.3.2 5.4 1.8.8 1.2.1 2.9-1.2 3.6-2.1 1.1-5.2 1.1-6.9-.4-1.3-1.2-.2-4.4 2.7-5z"
        fill="url(#globe3dLand)"
      />
      <ellipse
        cx="18"
        cy="18"
        rx="8.2"
        ry="15.5"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />
      <line
        x1="2.5"
        y1="18"
        x2="33.5"
        y2="18"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />
    </g>

    {/* 3D Specular Gloss + Rim */}
    <ellipse cx="13.2" cy="11.4" rx="7.6" ry="5.4" transform="rotate(-24 13.2 11.4)" fill="url(#globe3dGloss)" />
    <circle cx="18" cy="18" r="15.2" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="0.8" />
  </svg>
);

export const SiteLayout: React.FC<LayoutProps> = ({
  lang,
  page,
  cmsPages,
  onNavigate,
  onOpenEnquiry,
  children,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const switchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (switchRef.current && !switchRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const fallbackNavItems: Array<{ key: PageSlug; label: string; href: string }> = [
    { key: 'home', label: t(UI_COPY.nav.home, lang), href: buildPath(lang, 'home') },
    { key: 'subsidy-patan', label: t(UI_COPY.nav.subsidy, lang), href: buildPath(lang, 'subsidy-patan') },
    { key: 'calculator', label: t(UI_COPY.nav.calculator, lang), href: buildPath(lang, 'calculator') },
    { key: 'projects', label: t(UI_COPY.nav.projects, lang), href: buildPath(lang, 'projects') },
  ];

  const publishedPages = (cmsPages || []).filter((p) => p.published);
  const navItems =
    publishedPages.length > 0
      ? publishedPages
          .filter((p) => p.showInHeader)
          .map((p) => ({
            key: p.slug,
            label: getLocalizedText(p.navLabel, lang) || p.slug,
            href: buildPath(lang, p.slug),
          }))
      : fallbackNavItems;

  const footerItems =
    publishedPages.length > 0
      ? publishedPages
          .filter((p) => p.showInFooter)
          .map((p) => ({
            key: p.slug,
            label: getLocalizedText(p.navLabel, lang) || p.slug,
            href: buildPath(lang, p.slug),
          }))
      : [
          ...fallbackNavItems,
          { key: 'privacy-policy', label: t(UI_COPY.nav.privacy, lang), href: buildPath(lang, 'privacy-policy') },
        ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setLangMenuOpen(false);
    onNavigate(href);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Designer Exact Header */}
      <header className="header">
        <div className="container navbar">
          <a
            className="logo"
            href={buildPath(lang, 'home')}
            onClick={(e) => handleLinkClick(e, buildPath(lang, 'home'))}
            aria-label="Riseion Solar home"
          >
            <img
              className="logo-img"
              src={SITE_CONFIG.assets.logoColor}
              alt="Riseion Solar"
              width={640}
              height={252}
            />
            <small>{t(UI_COPY.hero.tagline, lang)}</small>
          </a>

          <nav aria-label="Primary Navigation">
            {navItems.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className={page === item.key ? 'active' : ''}
              >
                {item.label}
              </a>
            ))}

            <button
              type="button"
              className="nav-contact"
              onClick={() => onOpenEnquiry()}
            >
              {lang === 'gu' ? 'સંપર્ક કરો' : lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
            </button>

            {/* Designer Language Dropdown with 3D Globe Emoji wired to real SEO URLs (/gu, /en, /hi) */}
            <div
              ref={switchRef}
              className={`language-switch${langMenuOpen ? ' is-open' : ''}`}
            >
              <button
                type="button"
                className="language-toggle"
                aria-label="Select language"
                aria-expanded={langMenuOpen}
                onClick={() => setLangMenuOpen((prev) => !prev)}
              >
                <span className="language-globe" aria-hidden="true">
                  <Globe3DEmoji />
                </span>
                <span className="language-current">{LANG_NAMES[lang]}</span>
                <span className="language-chevron" aria-hidden="true" />
              </button>
              <div className="language-menu" role="menu" aria-label="Choose language">
                {(['gu', 'en', 'hi'] as const).map((code) => {
                  const targetHref = buildPath(code, page);
                  const selected = lang === code;
                  return (
                    <a
                      key={code}
                      href={targetHref}
                      hrefLang={`${code}-IN`}
                      role="menuitem"
                      onClick={(e) => handleLinkClick(e, targetHref)}
                      className={`language-option${selected ? ' is-selected' : ''}`}
                    >
                      <span>{LANG_NAMES[code]}</span>
                      <span className="language-check">✓</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </nav>
        </div>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      {/* Designer Exact Footer */}
      <footer className="footer" id="contact">
        <div className="container footer-grid">
          <div className="footer-about">
            <a
              className="logo footer-logo"
              href={buildPath(lang, 'home')}
              onClick={(e) => handleLinkClick(e, buildPath(lang, 'home'))}
              aria-label="Riseion Solar home"
            >
              <img
                className="logo-img"
                src={SITE_CONFIG.assets.logoWhite}
                alt="Riseion Solar"
                width={640}
                height={252}
                loading="lazy"
              />
            </a>
            <p>{t(UI_COPY.footer.about, lang)}</p>
            <p>
              <a href={SITE_CONFIG.parentWebsite} target="_blank" rel="noopener noreferrer">
                {SITE_CONFIG.parentCompany}
              </a>
            </p>
          </div>

          <div>
            <h3>{t(UI_COPY.footer.quickLinks, lang)}</h3>
            {footerItems.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div>
            <h3>{t(UI_COPY.footer.languages, lang)}</h3>
            <a
              href={buildPath('gu', page)}
              hrefLang="gu-IN"
              onClick={(e) => handleLinkClick(e, buildPath('gu', page))}
            >
              ગુજરાતી (Gujarati)
            </a>
            <a
              href={buildPath('en', page)}
              hrefLang="en-IN"
              onClick={(e) => handleLinkClick(e, buildPath('en', page))}
            >
              English
            </a>
            <a
              href={buildPath('hi', page)}
              hrefLang="hi-IN"
              onClick={(e) => handleLinkClick(e, buildPath('hi', page))}
            >
              हिन्दी (Hindi)
            </a>
          </div>

          <div>
            <h3>{t(UI_COPY.footer.contact, lang)}</h3>
            {SITE_CONFIG.phones.map((p) => (
              <p key={p.tel}>
                <a href={`tel:${p.tel}`}>Phone: {p.display}</a>
              </p>
            ))}
            <address className="footer-address">{t(SITE_CONFIG.address, lang)}</address>
          </div>
        </div>

        <div className="copyright">
          <span>
            © 2026 {SITE_CONFIG.brandName} ({SITE_CONFIG.parentCompany}). All Rights Reserved.
          </span>
          <span aria-hidden="true"> · </span>
          <a
            href="/admin"
            onClick={(e) => handleLinkClick(e, '/admin')}
            style={{ color: 'rgba(255,255,255,0.78)', textDecoration: 'underline' }}
          >
            Admin Console
          </a>
        </div>
      </footer>

      {/* Designer Exact WhatsApp Floating Button */}
      <a
        className="wa-float"
        href={getWhatsAppLink('Hello Riseion Solar Patan, I want to know about solar & UGVCL subsidy.')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.2-.7-2.7-1.1-4.4-3.9-4.5-4.1-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.6.3.1.2.1.8-.1 1.3z" />
        </svg>
      </a>
    </div>
  );
};
