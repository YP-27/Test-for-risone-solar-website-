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
    const meta: Record<PageSlug, Record<Lang, { title: string; description: string }>> = {
      home: {
        gu: {
          title: 'પાટણમાં સોલાર પેનલ અને સબસિડી | Riseion Solar',
          description:
            'પાટણ અને ઉત્તર ગુજરાત (UGVCL) માં ઘર, દુકાન અને ફેક્ટરી માટે રૂફટોપ સોલાર. 2.18 kWp ટોપ-અપ અને PM સૂર્ય ઘર સબસિડી સહાય.',
        },
        en: {
          title: 'Solar Panel Installation in Patan, Gujarat | Riseion Solar',
          description:
            'Rooftop solar for homes, shops & factories in Patan & North Gujarat (UGVCL). Get 2.18 kWp top-up & PM Surya Ghar subsidy support by Riseion Solar.',
        },
        hi: {
          title: 'पाटन में सोलर पैनल और सब्सिडी | Riseion Solar',
          description:
            'पाटन और उत्तर गुजरात (UGVCL) में घर, दुकान व फैक्ट्री के लिए रूफटॉप सोलर। 2.18 kWp टॉप-अप और पीएम सूर्य घर सब्सिडी सहायता।',
        },
      },
      'subsidy-patan': {
        gu: {
          title: 'પાટણ UGVCL સોલાર સબસિડી 2026: 2.18 kWp ગાઇડ | Riseion',
          description:
            'પાટણ (UGVCL) માં 2.18 kWp ગુજરાત ટોપ-અપ (₹10,810 જનરલ / ₹5,405 SC-ST) અને PM સૂર્ય ઘર ₹78,000 સબસિડી નિયમો અને દસ્તાવેજો.',
        },
        en: {
          title: 'Patan UGVCL Solar Subsidy 2026: 2.18 kWp | Riseion Solar',
          description:
            'Verified Gujarat 2.18 kWp state top-up (₹10,810 General / ₹5,405 SC-ST) vs PM Surya Ghar ₹78,000 subsidy, UGVCL net metering steps & documents.',
        },
        hi: {
          title: 'पाटन UGVCL सोलर सब्सिडी 2026: 2.18 kWp | Riseion Solar',
          description:
            'पाटन (UGVCL) में 2.18 kWp गुजरात टॉप-अप (₹10,810 सामान्य / ₹5,405 SC-ST) और पीएम सूर्य घर ₹78,000 सब्सिडी के नियम व दस्तावेज़।',
        },
      },
      calculator: {
        gu: {
          title: 'પાટણ સોલાર કેલ્ક્યુલેટર: 2.18 kWp બચત | Riseion Solar',
          description:
            'તમારા UGVCL વીજ બિલ પરથી જરૂરી સોલાર kW, પેનલ સંખ્યા, માસિક બચત અને 2.18 kWp કે PM સૂર્ય ઘર સબસિડીની ગણતરી કરો.',
        },
        en: {
          title: 'Patan UGVCL Solar & 2.18 kWp Calculator | Riseion Solar',
          description:
            'Calculate rooftop solar kW size, panel count, monthly savings, PM Surya Ghar subsidy & Gujarat 2.18 kWp top-up for UGVCL homes, shops & factories.',
        },
        hi: {
          title: 'पाटन सोलर कैलकुलेटर: 2.18 kWp बचत | Riseion Solar',
          description:
            'अपने UGVCL बिजली बिल या यूनिट से सही सोलर kW, पैनल संख्या, मासिक बचत और 2.18 kWp या पीएम सूर्य घर सब्सिडी का अनुमान लगाएं।',
        },
      },
      projects: {
        gu: {
          title: 'પાટણ અને ઉત્તર ગુજરાત સોલાર પ્રોજેક્ટ્સ | Riseion Solar',
          description:
            'પાટણ, સિદ્ધપુર, ચાણસ્મા, રાધનપુર અને પાટણ GIDC માં ઘર, દુકાન અને ફેક્ટરી સોલાર પ્રોજેક્ટ્સ તથા 4-પગલાંની UGVCL પ્રક્રિયા.',
        },
        en: {
          title: 'Solar Projects in Patan & North Gujarat | Riseion Solar',
          description:
            'Explore home, shop & Patan GIDC factory rooftop solar projects across Patan, Siddhpur, Chanasma & North Gujarat with our 4-step UGVCL workflow.',
        },
        hi: {
          title: 'पाटन और उत्तर गुजरात सोलर प्रोजेक्ट्स | Riseion Solar',
          description:
            'पाटन, सिद्धपुर, चाणस्मा, राधनपुर और पाटन GIDC में घर, दुकान व फैक्ट्री सोलर प्रोजेक्ट्स और हमारी 4-चरण UGVCL प्रक्रिया देखें।',
        },
      },
      'privacy-policy': {
        gu: {
          title: 'પ્રાઇવસી પોલિસી (Privacy Policy) | Riseion Solar પાટણ',
          description:
            'Riseion Solar (Riseion Technologies, પાટણ) વેબસાઇટ ફોર્મ, સોલાર કેલ્ક્યુલેટર અને Meta Lead Ads માટે ગ્રાહક ડેટા સુરક્ષા નીતિ.',
        },
        en: {
          title: 'Privacy Policy | Riseion Solar Patan, Gujarat',
          description:
            'Official Privacy Policy of Riseion Solar (Riseion Technologies, Patan) covering website enquiry forms, solar calculator, WhatsApp & Meta Lead Ads.',
        },
        hi: {
          title: 'प्राइवेसी पॉलिसी (Privacy Policy) | Riseion Solar पाटन',
          description:
            'Riseion Solar (Riseion Technologies, पाटन) वेबसाइट पूछताछ फॉर्म, सोलर कैलकुलेटर और Meta Lead Ads के लिए गोपनीयता नीति।',
        },
      },
    };

    const current = meta[route.page][route.lang];
    document.title = current.title;
    let descTag = document.querySelector('meta[name="description"]');
    if (!descTag) {
      descTag = document.createElement('meta');
      descTag.setAttribute('name', 'description');
      document.head.appendChild(descTag);
    }
    descTag.setAttribute('content', current.description);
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
