import React from 'react';
import { getLocalizedText, type CmsPage, type Lang } from '../types/cms';
import { CmsSectionRenderer } from '../components/CmsSectionRenderer';
import type { EnquiryPrefill } from '../components/EnquiryModal';
import { buildPath } from '../components/NavbarFooter';

interface CustomCmsPageProps {
  page: CmsPage;
  lang: Lang;
  onNavigate: (path: string) => void;
  onOpenEnquiry: (prefill?: EnquiryPrefill) => void;
}

export const CustomCmsPage: React.FC<CustomCmsPageProps> = ({
  page,
  lang,
  onNavigate,
  onOpenEnquiry,
}) => {
  const visibleSections = page.sections.filter((s) => s.visible);
  const title = getLocalizedText(page.navLabel, lang) || page.slug;
  const description = page.seo?.[lang]?.description || '';

  if (visibleSections.length === 0) {
    return (
      <div>
        <section className="page-hero">
          <div className="container">
            <h1>{title}</h1>
            {description && <p>{description}</p>}
            <div className="hero-buttons mt-6">
              <button
                type="button"
                className="btn btn-orange"
                onClick={() => onOpenEnquiry()}
              >
                {lang === 'gu'
                  ? 'મફત સોલાર સલાહ લો'
                  : lang === 'hi'
                    ? 'मुफ्त सोलर सलाह लें'
                    : 'Get Free Solar Consultation'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onNavigate(buildPath(lang, 'home'))}
              >
                {lang === 'gu' ? 'હોમ પેજ પર જાઓ' : lang === 'hi' ? 'होम पेज पर जाएं' : 'Back to Home'}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <CmsSectionRenderer
        sections={visibleSections}
        lang={lang}
        onNavigate={onNavigate}
        onOpenEnquiry={onOpenEnquiry}
      />
    </div>
  );
};
