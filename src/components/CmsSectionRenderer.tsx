import React from 'react';
import {
  getLocalizedText,
  isSafeHref,
  isSafeImageUrl,
  type CmsSection,
  type Lang,
} from '../types/cms';
import { buildPath } from './NavbarFooter';
import type { EnquiryPrefill } from './EnquiryModal';

interface CmsSectionRendererProps {
  sections: CmsSection[];
  lang: Lang;
  onNavigate: (path: string) => void;
  onOpenEnquiry: (prefill?: EnquiryPrefill) => void;
}

export const CmsSectionRenderer: React.FC<CmsSectionRendererProps> = ({
  sections,
  lang,
  onNavigate,
  onOpenEnquiry,
}) => {
  const visibleSections = sections.filter((s) => s.visible);
  if (visibleSections.length === 0) return null;

  const renderActionButton = (label: string, rawHref: string, className: string) => {
    if (!label) return null;
    const href = (rawHref || '').trim();
    if (!href || href === '#enquiry') {
      return (
        <button type="button" className={className} onClick={() => onOpenEnquiry()}>
          {label}
        </button>
      );
    }
    if (!isSafeHref(href)) return null;

    if (href.startsWith('/')) {
      const clean = href.replace(/^\/+/, '');
      const target =
        clean === 'admin' || /^(gu|en|hi)(\/|$)/.test(clean)
          ? `/${clean}`
          : buildPath(lang, clean);
      return (
        <a
          href={target}
          className={className}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(target);
          }}
        >
          {label}
        </a>
      );
    }

    if (/^(tel|mailto):/i.test(href)) {
      return (
        <a href={href} className={className}>
          {label}
        </a>
      );
    }

    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {label}
      </a>
    );
  };

  return (
    <>
      {visibleSections.map((sec) => {
        const heading = getLocalizedText(sec.heading, lang);
        const subheading = getLocalizedText(sec.subheading, lang);
        const bodyText = getLocalizedText(sec.body, lang);
        const paragraphs = bodyText
          ? bodyText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
          : [];
        const ctaLabel = getLocalizedText(sec.ctaLabel, lang);
        const secondaryLabel = getLocalizedText(sec.secondaryCtaLabel, lang);
        const safeImg = isSafeImageUrl(sec.imageUrl) ? sec.imageUrl.trim() : '';

        if (sec.type === 'hero') {
          const isGreen = sec.background === 'green';
          const isLight = sec.background === 'light' || sec.background === 'white';
          return (
            <section
              key={sec.id}
              className={isLight ? 'section light-section' : 'page-hero'}
              style={
                isGreen
                  ? { background: 'linear-gradient(135deg, #147a4b 0%, #20a66a 100%)' }
                  : undefined
              }
            >
              <div className="container">
                {heading && (
                  <h1 className={isLight ? 'text-3xl sm:text-4xl font-extrabold text-[#09264b] mb-4' : ''}>
                    {heading}
                  </h1>
                )}
                {subheading && (
                  <p className={isLight ? 'text-[#4f5d70] max-w-2xl mb-6' : ''}>{subheading}</p>
                )}
                {paragraphs.map((p, idx) => (
                  <p key={idx} className={isLight ? 'text-[#26364a] max-w-3xl mb-4' : ''}>
                    {p}
                  </p>
                ))}
                {(ctaLabel || secondaryLabel) && (
                  <div className="hero-buttons mt-6">
                    {renderActionButton(ctaLabel, sec.ctaHref, 'btn btn-orange')}
                    {renderActionButton(
                      secondaryLabel,
                      sec.secondaryCtaHref,
                      isLight ? 'btn btn-blue' : 'btn btn-outline'
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (sec.type === 'stats') {
          return (
            <section key={sec.id} className="stats-section">
              <div className="container">
                {heading && (
                  <h2 className="text-center text-xl font-extrabold text-[#09264b] mb-6">{heading}</h2>
                )}
                <div className="stats-grid">
                  {sec.items.map((item) => (
                    <div key={item.id} className="stat-box">
                      <h2>{item.value || getLocalizedText(item.title, lang)}</h2>
                      <p>{getLocalizedText(item.description, lang) || getLocalizedText(item.title, lang)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (sec.type === 'cta-banner') {
          const bgStyle =
            sec.background === 'green'
              ? { background: 'linear-gradient(135deg, #147a4b 0%, #20a66a 100%)' }
              : undefined;
          return (
            <section key={sec.id} className="calculator-banner" style={bgStyle}>
              <div className="container banner-content">
                <div>
                  {heading && <h2>{heading}</h2>}
                  {subheading && <p>{subheading}</p>}
                  {paragraphs.map((p, idx) => (
                    <p key={idx} className="mt-3">
                      {p}
                    </p>
                  ))}
                  {(ctaLabel || secondaryLabel) && (
                    <div className="hero-buttons mt-6">
                      {renderActionButton(ctaLabel, sec.ctaHref, 'btn btn-orange')}
                      {renderActionButton(secondaryLabel, sec.secondaryCtaHref, 'btn btn-outline')}
                    </div>
                  )}
                </div>
                {safeImg && (
                  <img
                    src={safeImg}
                    alt={heading || 'Riseion Solar'}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
            </section>
          );
        }

        if (sec.type === 'cards') {
          const sectionClass = sec.background === 'light' ? 'section light-section' : 'section';
          return (
            <section key={sec.id} className={sectionClass}>
              <div className="container">
                {(heading || subheading) && (
                  <div className="section-heading">
                    {heading && <h2>{heading}</h2>}
                    {subheading && <p>{subheading}</p>}
                  </div>
                )}
                <div className="feature-grid">
                  {sec.items.map((item, idx) => (
                    <div key={item.id} className="feature-card">
                      <span className="feature-symbol">
                        {item.value || String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3>{getLocalizedText(item.title, lang)}</h3>
                      <p>{getLocalizedText(item.description, lang)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (sec.type === 'faq') {
          const sectionClass = sec.background === 'light' ? 'section light-section faq-section' : 'section faq-section';
          return (
            <section key={sec.id} className={sectionClass}>
              <div className="container">
                {(heading || subheading) && (
                  <div className="section-heading">
                    {heading && <h2>{heading}</h2>}
                    {subheading && <p>{subheading}</p>}
                  </div>
                )}
                <div className="faq-list">
                  {sec.items.map((item, idx) => (
                    <details key={item.id} className="faq-item" open={idx === 0}>
                      <summary>{getLocalizedText(item.title, lang)}</summary>
                      <p>{getLocalizedText(item.description, lang)}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        // Default: 'rich-text' section (supports optional side image + justified paragraphs + CTAs)
        const sectionClass = sec.background === 'light' ? 'section light-section' : 'section';
        return (
          <section key={sec.id} className={sectionClass}>
            <div className={safeImg ? 'container about-grid' : 'container max-w-4xl'}>
              {safeImg && (
                <div className="about-image">
                  <img
                    src={safeImg}
                    alt={heading || 'Riseion Solar'}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
              <div className="about-content space-y-4">
                {heading && (
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#09264b]">{heading}</h2>
                )}
                {subheading && (
                  <p className="text-base font-semibold text-[#123b70]">{subheading}</p>
                )}
                {paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[#26364a] leading-relaxed">
                    {p}
                  </p>
                ))}
                {(ctaLabel || secondaryLabel) && (
                  <div className="hero-buttons pt-3">
                    {renderActionButton(ctaLabel, sec.ctaHref, 'btn btn-blue')}
                    {renderActionButton(secondaryLabel, sec.secondaryCtaHref, 'btn btn-green')}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
};
