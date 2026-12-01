import { useCallback, useEffect, useState } from 'react';
import { SiteLayout, buildPath, type PageSlug } from './components/NavbarFooter';
import { EnquiryModal, type EnquiryPrefill } from './components/EnquiryModal';
import { CmsSectionRenderer } from './components/CmsSectionRenderer';
import { HomePage } from './pages/HomePage';
import { SubsidyGuidePage } from './pages/SubsidyGuidePage';
import { CalculatorPage } from './pages/CalculatorPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { CustomCmsPage } from './pages/CustomCmsPage';
import { AdminConsolePage } from './pages/AdminConsolePage';
import {
  createDefaultCmsState,
  type CmsPage,
  type CmsState,
  type Lang,
} from './types/cms';

interface ParsedRoute {
  lang: Lang;
  page: PageSlug;
  isAdmin: boolean;
}

function parseClientPath(pathname: string): ParsedRoute {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  let stripped = pathname;
  if (base && stripped.toLowerCase().startsWith(base.toLowerCase())) {
    stripped = stripped.slice(base.length) || '/';
  }
  const clean = stripped.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts[0]?.toLowerCase() === 'admin') {
    return { lang: 'en', page: 'admin', isAdmin: true };
  }

  let lang: Lang = 'gu';
  let rest = parts;

  if (parts[0] === 'gu' || parts[0] === 'en' || parts[0] === 'hi') {
    lang = parts[0];
    rest = parts.slice(1);
  }

  const rawSlug = (rest[0] || '').toLowerCase();
  let page: PageSlug = 'home';
  if (!rawSlug || rawSlug === 'index.html') page = 'home';
  else if (rawSlug === 'calculation.html') page = 'calculator';
  else if (rawSlug === 'projects.html') page = 'projects';
  else page = rawSlug;

  return { lang, page, isAdmin: false };
}

function upsertMetaTag(name: string, content: string): void {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!content) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseClientPath(window.location.pathname));
  const [cmsState, setCmsState] = useState<CmsState>(() => createDefaultCmsState());
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill | undefined>(undefined);

  // Hydrate live CMS pages, sections, and SEO from Express backend (falls back gracefully on static hosting)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/cms');
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return;
        const data = (await res.json()) as CmsState;
        if (active && Array.isArray(data?.pages) && data.pages.length > 0) {
          setCmsState(data);
        }
      } catch {
        // Static-host fallback: keep built-in default pages
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const activeCmsPage: CmsPage | undefined = route.isAdmin
    ? undefined
    : cmsState.pages.find((p) => p.published && p.slug === route.page) ||
      cmsState.pages.find((p) => p.slug === 'home');

  // Sync document.title, meta description, meta keywords, and robots dynamically on every route
  useEffect(() => {
    if (route.isAdmin) {
      document.documentElement.lang = 'en';
      document.title = 'Admin Console | Riseion Solar CMS';
      upsertMetaTag('description', 'Content, pages, sections, and SEO management console for Riseion Solar.');
      upsertMetaTag('keywords', '');
      upsertMetaTag('robots', 'noindex, nofollow');
      return;
    }

    document.documentElement.lang = route.lang;
    const seo = activeCmsPage?.seo?.[route.lang];
    if (seo) {
      document.title = seo.title;
      upsertMetaTag('description', seo.description);
      upsertMetaTag('keywords', seo.keywords || '');
      upsertMetaTag(
        'robots',
        seo.robots === 'noindex, nofollow'
          ? 'noindex, nofollow'
          : 'index, follow, max-snippet:-1, max-image-preview:large'
      );
    }
  }, [route.isAdmin, route.lang, activeCmsPage]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseClientPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
    const fullPath =
      base && !path.toLowerCase().startsWith(base.toLowerCase()) ? `${base}${path.startsWith('/') ? path : `/${path}`}` : path;
    if (window.location.pathname !== fullPath) {
      window.history.pushState({}, '', fullPath);
    }
    setRoute(parseClientPath(fullPath));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openEnquiry = useCallback((prefill?: EnquiryPrefill) => {
    setEnquiryPrefill(prefill);
    setEnquiryOpen(true);
  }, []);

  // Dedicated full-viewport Admin Studio outside the public header/footer
  if (route.isAdmin) {
    return (
      <AdminConsolePage
        onNavigate={navigate}
        onCmsUpdated={(next) => setCmsState(next)}
      />
    );
  }

  const matchedPublishedPage = cmsState.pages.find((p) => p.published && p.slug === route.page);
  const resolvedSlug = matchedPublishedPage ? matchedPublishedPage.slug : 'home';
  const resolvedPage = matchedPublishedPage || cmsState.pages.find((p) => p.slug === 'home');
  const hiddenSections = resolvedPage?.hiddenBuiltInSections || [];
  const beforeSections = (resolvedPage?.sections || []).filter((s) => s.visible && s.placement === 'before');
  const afterSections = (resolvedPage?.sections || []).filter((s) => s.visible && s.placement !== 'before');

  return (
    <SiteLayout
      lang={route.lang}
      page={resolvedSlug}
      cmsPages={cmsState.pages}
      onNavigate={navigate}
      onOpenEnquiry={openEnquiry}
    >
      {/* Custom page created from the Admin Console */}
      {resolvedPage && !resolvedPage.isBuiltIn ? (
        <CustomCmsPage
          page={resolvedPage}
          lang={route.lang}
          onNavigate={navigate}
          onOpenEnquiry={openEnquiry}
        />
      ) : (
        <>
          {beforeSections.length > 0 && (
            <CmsSectionRenderer
              sections={beforeSections}
              lang={route.lang}
              onNavigate={navigate}
              onOpenEnquiry={openEnquiry}
            />
          )}

          {resolvedSlug === 'home' && (
            <HomePage
              lang={route.lang}
              onNavigate={navigate}
              onOpenEnquiry={openEnquiry}
              hiddenSections={hiddenSections}
            />
          )}
          {resolvedSlug === 'subsidy-patan' && (
            <SubsidyGuidePage
              lang={route.lang}
              onNavigate={navigate}
              onOpenEnquiry={openEnquiry}
              hiddenSections={hiddenSections}
            />
          )}
          {resolvedSlug === 'calculator' && (
            <CalculatorPage
              lang={route.lang}
              onOpenEnquiry={openEnquiry}
              hiddenSections={hiddenSections}
            />
          )}
          {resolvedSlug === 'projects' && (
            <ProjectsPage
              lang={route.lang}
              onOpenEnquiry={openEnquiry}
              hiddenSections={hiddenSections}
            />
          )}
          {resolvedSlug === 'privacy-policy' && (
            <PrivacyPolicyPage
              lang={route.lang}
              hiddenSections={hiddenSections}
            />
          )}

          {afterSections.length > 0 && (
            <CmsSectionRenderer
              sections={afterSections}
              lang={route.lang}
              onNavigate={navigate}
              onOpenEnquiry={openEnquiry}
            />
          )}
        </>
      )}

      <EnquiryModal
        open={enquiryOpen}
        lang={route.lang}
        prefill={enquiryPrefill}
        onClose={() => setEnquiryOpen(false)}
        onNavigatePrivacy={(p) => navigate(p || buildPath(route.lang, 'privacy-policy'))}
      />
    </SiteLayout>
  );
}
