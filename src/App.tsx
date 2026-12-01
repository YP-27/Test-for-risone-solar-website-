import { useCallback, useEffect, useState } from 'react';
import { SiteLayout, type PageSlug } from './components/NavbarFooter';
import { EnquiryModal, type EnquiryPrefill } from './components/EnquiryModal';
import { HomePage } from './pages/HomePage';
import { SubsidyGuidePage } from './pages/SubsidyGuidePage';
import { CalculatorPage } from './pages/CalculatorPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import type { Lang } from './config/siteConfig';

interface ParsedRoute {
  lang: Lang;
  page: PageSlug;
}

function parseClientPath(pathname: string): ParsedRoute {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  let stripped = pathname;
  if (base && stripped.toLowerCase().startsWith(base.toLowerCase())) {
    stripped = stripped.slice(base.length) || '/';
  }
  const clean = stripped.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);
  let lang: Lang = 'gu';
  let rest = parts;

  if (parts[0] === 'gu' || parts[0] === 'en' || parts[0] === 'hi') {
    lang = parts[0];
    rest = parts.slice(1);
  }

  const slug = rest[0] || '';
  let page: PageSlug = 'home';
  if (slug === 'subsidy-patan') page = 'subsidy-patan';
  else if (slug === 'calculator' || slug === 'calculation.html') page = 'calculator';
  else if (slug === 'projects' || slug === 'projects.html') page = 'projects';
  else if (slug === 'privacy-policy') page = 'privacy-policy';

  return { lang, page };
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseClientPath(window.location.pathname));
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill | undefined>(undefined);

  useEffect(() => {
    document.documentElement.lang = route.lang;
    const titles: Record<PageSlug, Record<Lang, string>> = {
      home: {
        gu: 'પાટણ અને ઉત્તર ગુજરાતમાં સોલાર પેનલ ઇન્સ્ટોલેશન | Riseion Solar',
        en: 'Solar Panel Installation in Patan & North Gujarat (UGVCL) | Riseion Solar',
        hi: 'पाटन और उत्तर गुजरात में सोलर पैनल इंस्टॉलेशन (UGVCL) | Riseion Solar',
      },
      'subsidy-patan': {
        gu: 'પાટણ UGVCL સોલાર સબસિડી ગાઇડ 2026 | Riseion Solar',
        en: 'Patan & North Gujarat UGVCL Solar Subsidy Guide 2026 | Riseion Solar',
        hi: 'पाटन UGVCL सोलर सब्सिडी गाइड 2026 | Riseion Solar',
      },
      calculator: {
        gu: 'સોલાર કેલ્ક્યુલેટર પાટણ | Riseion Solar',
        en: 'Patan UGVCL Solar Calculator | Riseion Solar',
        hi: 'सोलर कैलकुलेटर पाटन | Riseion Solar',
      },
      projects: {
        gu: 'સોલાર પ્રોજેક્ટ્સ પાટણ અને ઉત્તર ગુજરાત | Riseion Solar',
        en: 'Solar Installations in Patan & North Gujarat | Riseion Solar',
        hi: 'पाटन और उत्तर गुजरात सोलर प्रोजेक्ट्स | Riseion Solar',
      },
      'privacy-policy': {
        gu: 'પ્રાઇવસી પોલિસી | Riseion Solar પાટણ',
        en: 'Privacy Policy | Riseion Solar Patan',
        hi: 'प्राइवेसी पॉलिसी | Riseion Solar पाटन',
      },
    };
    document.title = titles[route.page][route.lang];
  }, [route.lang, route.page]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseClientPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parseClientPath(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openEnquiry = useCallback((prefill?: EnquiryPrefill) => {
    setEnquiryPrefill(prefill);
    setEnquiryOpen(true);
  }, []);

  return (
    <SiteLayout
      lang={route.lang}
      page={route.page}
      onNavigate={navigate}
      onOpenEnquiry={openEnquiry}
    >
      {route.page === 'home' && (
        <HomePage lang={route.lang} onNavigate={navigate} onOpenEnquiry={openEnquiry} />
      )}
      {route.page === 'subsidy-patan' && (
        <SubsidyGuidePage lang={route.lang} onNavigate={navigate} onOpenEnquiry={openEnquiry} />
      )}
      {route.page === 'calculator' && (
        <CalculatorPage lang={route.lang} onOpenEnquiry={openEnquiry} />
      )}
      {route.page === 'projects' && (
        <ProjectsPage lang={route.lang} onOpenEnquiry={openEnquiry} />
      )}
      {route.page === 'privacy-policy' && <PrivacyPolicyPage lang={route.lang} />}

      <EnquiryModal
        open={enquiryOpen}
        lang={route.lang}
        prefill={enquiryPrefill}
        onClose={() => setEnquiryOpen(false)}
        onNavigatePrivacy={navigate}
      />
    </SiteLayout>
  );
}
