export type Lang = 'gu' | 'en' | 'hi';

export interface LocalizedString {
  gu: string;
  en: string;
  hi: string;
}

export interface PageSeoEntry {
  title: string;
  description: string;
  keywords: string;
  robots: 'index, follow' | 'noindex, nofollow';
}

export type LocalizedSeo = Record<Lang, PageSeoEntry>;

export type SectionType = 'hero' | 'rich-text' | 'cards' | 'stats' | 'cta-banner' | 'faq';

export interface CmsSectionItem {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  value?: string;
}

export interface CmsSection {
  id: string;
  type: SectionType;
  visible: boolean;
  placement: 'before' | 'after';
  background: 'white' | 'light' | 'navy' | 'green';
  heading: LocalizedString;
  subheading: LocalizedString;
  body: LocalizedString;
  ctaLabel: LocalizedString;
  ctaHref: string;
  secondaryCtaLabel: LocalizedString;
  secondaryCtaHref: string;
  imageUrl: string;
  items: CmsSectionItem[];
}

export interface CmsPage {
  id: string;
  slug: string;
  isBuiltIn: boolean;
  published: boolean;
  showInHeader: boolean;
  showInFooter: boolean;
  navLabel: LocalizedString;
  seo: LocalizedSeo;
  hiddenBuiltInSections: string[];
  sections: CmsSection[];
  updatedAt: string;
}

export interface CmsState {
  version: number;
  updatedAt: string;
  pages: CmsPage[];
}

export interface BuiltInSectionDefinition {
  id: string;
  label: string;
  description: string;
}

export const BUILT_IN_SLUGS = ['home', 'subsidy-patan', 'calculator', 'projects', 'privacy-policy'] as const;
export type BuiltInSlug = (typeof BUILT_IN_SLUGS)[number];

export const BUILT_IN_SECTIONS_MAP: Record<BuiltInSlug, BuiltInSectionDefinition[]> = {
  home: [
    { id: 'hero', label: 'Hero Banner', description: 'Main rooftop solar headline, subtitle, and primary buttons' },
    { id: 'stats', label: 'Key Metrics Bar', description: '4-column solar & subsidy highlight figures' },
    { id: 'about', label: 'About Riseion Solar', description: 'Local Patan office overview and photo' },
    { id: 'services', label: 'Solar Solutions Grid', description: 'Residential, Commercial & Industrial service cards' },
    { id: 'subsidy-banner', label: '2.18 kWp Subsidy Banner', description: 'Promotional highlight for Gujarat top-up & PM Surya Ghar' },
    { id: 'process', label: '4-Step Installation Process', description: 'Site visit, portal filing, installation & net meter steps' },
    { id: 'why-riseion', label: 'Why Choose Us & Service Areas', description: '4 key advantages + North Gujarat coverage strip' },
    { id: 'reviews', label: 'Customer Reviews', description: 'Testimonials from Patan & North Gujarat customers' },
    { id: 'faq', label: 'FAQ Accordion', description: 'Common questions on UGVCL & solar subsidies' },
  ],
  'subsidy-patan': [
    { id: 'hero', label: 'Page Hero', description: 'Patan UGVCL 2026 Subsidy Guide header' },
    { id: 'comparison', label: '2.18 kWp vs PM Surya Ghar Table', description: 'Full benchmark & customer contribution table' },
    { id: 'rules', label: 'Key Rules & Required Documents', description: '3-year lock-in rule and Aadhaar/UGVCL checklist' },
    { id: 'cta', label: 'Subsidy Support CTA', description: 'Free eligibility check call-to-action banner' },
  ],
  calculator: [
    { id: 'hero', label: 'Calculator Hero', description: 'Solar & UGVCL subsidy calculator headline' },
    { id: 'tool', label: 'Interactive Solar Calculator', description: 'Bill/unit sizing, savings & 2.18 kWp top-up estimator' },
  ],
  projects: [
    { id: 'hero', label: 'Projects Hero', description: 'Patan & North Gujarat installations header' },
    { id: 'stats', label: 'Key Metrics Bar', description: '4-column project & warranty summary strip' },
    { id: 'portfolio', label: 'Filterable Projects Grid', description: 'Residential, Commercial & Industrial case cards' },
  ],
  'privacy-policy': [
    { id: 'hero', label: 'Privacy Policy Hero', description: 'Effective date & DPDP compliance header' },
    { id: 'content', label: 'Privacy Policy Clauses', description: 'Data collection, usage & grievance contact clauses' },
  ],
};

export const RESERVED_SLUGS = new Set([
  'home',
  'admin',
  'api',
  'assets',
  'gu',
  'en',
  'hi',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'seo-hub',
  'index.html',
  'calculation.html',
  'projects.html',
]);

export function emptyLocalized(initial = ''): LocalizedString {
  return { gu: initial, en: initial, hi: initial };
}

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

export function validateCustomSlug(slug: string): { valid: boolean; error?: string } {
  if (!slug || slug.length < 2) {
    return { valid: false, error: 'URL slug must be at least 2 characters (letters, numbers, hyphens).' };
  }
  if (slug.length > 64) {
    return { valid: false, error: 'URL slug must be 64 characters or fewer.' };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { valid: false, error: 'Use only lowercase letters, numbers, and hyphens (e.g. siddhpur-solar).' };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return { valid: false, error: `The URL "${slug}" is reserved by the website.` };
  }
  return { valid: true };
}

export function isSafeHref(raw: string): boolean {
  const val = raw.trim();
  if (!val || val === '#enquiry') return true;
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  if (/^https?:\/\//i.test(val)) return true;
  if (/^(tel|mailto):/i.test(val)) return true;
  return false;
}

export function isSafeImageUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return true;
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  if (/^https?:\/\//i.test(val)) return true;
  return false;
}

export function getLocalizedText(obj: LocalizedString | undefined, lang: Lang): string {
  if (!obj) return '';
  return (obj[lang] || obj.en || obj.gu || obj.hi || '').trim();
}

export function createDefaultCmsState(): CmsState {
  const now = '2026-12-01T00:00:00.000Z';
  return {
    version: 1,
    updatedAt: now,
    pages: [
      {
        id: 'page-home',
        slug: 'home',
        isBuiltIn: true,
        published: true,
        showInHeader: true,
        showInFooter: true,
        navLabel: { gu: 'હોમ', en: 'Home', hi: 'होम' },
        seo: {
          gu: {
            title: 'પાટણમાં સોલાર પેનલ અને સબસિડી | Riseion Solar',
            description:
              'પાટણ અને ઉત્તર ગુજરાત (UGVCL) માં ઘર, દુકાન અને ફેક્ટરી માટે રૂફટોપ સોલાર. 2.18 kWp ટોપ-અપ અને PM સૂર્ય ઘર સબસિડી સહાય.',
            keywords: 'પાટણ સોલાર પેનલ, પાટણ સોલાર સબસિડી, UGVCL સોલાર, 2.18 kWp ગુજરાત સોલાર, PM સૂર્ય ઘર પાટણ, Riseion Solar',
            robots: 'index, follow',
          },
          en: {
            title: 'Solar Panel Installation in Patan, Gujarat | Riseion Solar',
            description:
              'Rooftop solar for homes, shops & factories in Patan & North Gujarat (UGVCL). Get 2.18 kWp top-up & PM Surya Ghar subsidy support by Riseion Solar.',
            keywords: 'solar panel installation Patan, rooftop solar Patan Gujarat, UGVCL solar company, 2.18 kWp Gujarat solar subsidy, PM Surya Ghar Patan, Riseion Solar',
            robots: 'index, follow',
          },
          hi: {
            title: 'पाटन में सोलर पैनल और सब्सिडी | Riseion Solar',
            description:
              'पाटन और उत्तर गुजरात (UGVCL) में घर, दुकान व फैक्ट्री के लिए रूफटॉप सोलर। 2.18 kWp टॉप-अप और पीएम सूर्य घर सब्सिडी सहायता।',
            keywords: 'पाटन सोलर पैनल, UGVCL सोलर सब्सिडी, 2.18 kWp गुजरात सोलर, पीएम सूर्य घर योजना पाटन, Riseion Solar',
            robots: 'index, follow',
          },
        },
        hiddenBuiltInSections: [],
        sections: [],
        updatedAt: now,
      },
      {
        id: 'page-subsidy-patan',
        slug: 'subsidy-patan',
        isBuiltIn: true,
        published: true,
        showInHeader: true,
        showInFooter: true,
        navLabel: { gu: 'પાટણ સબસિડી ગાઇડ', en: 'Patan Subsidy Guide', hi: 'पाटन सब्सिडी गाइड' },
        seo: {
          gu: {
            title: 'પાટણ UGVCL સોલાર સબસિડી 2026: 2.18 kWp ગાઇડ | Riseion',
            description:
              'પાટણ (UGVCL) માં 2.18 kWp ગુજરાત ટોપ-અપ (₹10,810 જનરલ / ₹5,405 SC-ST) અને PM સૂર્ય ઘર ₹78,000 સબસિડી નિયમો અને દસ્તાવેજો.',
            keywords: '2.18 kWp સોલાર સબસિડી ગુજરાત, પાટણ UGVCL સબસિડી, PM સૂર્ય ઘર 78000, ગુજરાત સોલાર ટોપ-અપ નિયમો',
            robots: 'index, follow',
          },
          en: {
            title: 'Patan UGVCL Solar Subsidy 2026: 2.18 kWp | Riseion Solar',
            description:
              'Verified Gujarat 2.18 kWp state top-up (₹10,810 General / ₹5,405 SC-ST) vs PM Surya Ghar ₹78,000 subsidy, UGVCL net metering steps & documents.',
            keywords: '2.18 kWp solar subsidy Gujarat, Patan UGVCL solar subsidy 2026, PM Surya Ghar 78000 subsidy, Gujarat state top-up solar rules',
            robots: 'index, follow',
          },
          hi: {
            title: 'पाटन UGVCL सोलर सब्सिडी 2026: 2.18 kWp | Riseion Solar',
            description:
              'पाटन (UGVCL) में 2.18 kWp गुजरात टॉप-अप (₹10,810 सामान्य / ₹5,405 SC-ST) और पीएम सूर्य घर ₹78,000 सब्सिडी के नियम व दस्तावेज़।',
            keywords: 'पाटन UGVCL सोलर सब्सिडी 2026, 2.18 kWp गुजरात टॉप-अप, पीएम सूर्य घर 78000 सब्सिडी, सोलर नेट मीटरिंग नियम',
            robots: 'index, follow',
          },
        },
        hiddenBuiltInSections: [],
        sections: [],
        updatedAt: now,
      },
      {
        id: 'page-calculator',
        slug: 'calculator',
        isBuiltIn: true,
        published: true,
        showInHeader: true,
        showInFooter: true,
        navLabel: { gu: 'કેલ્ક્યુલેટર', en: 'Calculator', hi: 'कैलकुलेटर' },
        seo: {
          gu: {
            title: 'પાટણ સોલાર કેલ્ક્યુલેટર: 2.18 kWp બચત | Riseion Solar',
            description:
              'તમારા UGVCL વીજ બિલ પરથી જરૂરી સોલાર kW, પેનલ સંખ્યા, માસિક બચત અને 2.18 kWp કે PM સૂર્ય ઘર સબસિડીની ગણતરી કરો.',
            keywords: 'સોલાર કેલ્ક્યુલેટર ગુજરાત, UGVCL વીજ બિલ સોલાર ગણતરી, 2.18 kWp બચત કેલ્ક્યુલેટર, પાટણ સોલાર ભાવ',
            robots: 'index, follow',
          },
          en: {
            title: 'Patan UGVCL Solar & 2.18 kWp Calculator | Riseion Solar',
            description:
              'Calculate rooftop solar kW size, panel count, monthly savings, PM Surya Ghar subsidy & Gujarat 2.18 kWp top-up for UGVCL homes, shops & factories.',
            keywords: 'UGVCL solar calculator, Patan solar savings calculator, 2.18 kWp subsidy calculator Gujarat, rooftop solar kW estimator',
            robots: 'index, follow',
          },
          hi: {
            title: 'पाटन सोलर कैलकुलेटर: 2.18 kWp बचत | Riseion Solar',
            description:
              'अपने UGVCL बिजली बिल या यूनिट से सही सोलर kW, पैनल संख्या, मासिक बचत और 2.18 kWp या पीएम सूर्य घर सब्सिडी का अनुमान लगाएं।',
            keywords: 'सोलर कैलकुलेटर गुजरात, UGVCL सोलर बचत, 2.18 kWp सब्सिडी कैलकुलेटर, पाटन सोलर खर्च',
            robots: 'index, follow',
          },
        },
        hiddenBuiltInSections: [],
        sections: [],
        updatedAt: now,
      },
      {
        id: 'page-projects',
        slug: 'projects',
        isBuiltIn: true,
        published: true,
        showInHeader: true,
        showInFooter: true,
        navLabel: { gu: 'પ્રોજેક્ટ્સ', en: 'Projects', hi: 'प्रोजेक्ट्स' },
        seo: {
          gu: {
            title: 'પાટણ અને ઉત્તર ગુજરાત સોલાર પ્રોજેક્ટ્સ | Riseion Solar',
            description:
              'પાટણ, સિદ્ધપુર, ચાણસ્મા, રાધનપુર અને પાટણ GIDC માં ઘર, દુકાન અને ફેક્ટરી સોલાર પ્રોજેક્ટ્સ તથા 4-પગલાંની UGVCL પ્રક્રિયા.',
            keywords: 'પાટણ સોલાર પ્રોજેક્ટ્સ, પાટણ GIDC સોલાર ફેક્ટરી, સિદ્ધપુર સોલાર, ચાણસ્મા સોલાર, ઉત્તર ગુજરાત રૂફટોપ સોલાર',
            robots: 'index, follow',
          },
          en: {
            title: 'Solar Projects in Patan & North Gujarat | Riseion Solar',
            description:
              'Explore home, shop & Patan GIDC factory rooftop solar projects across Patan, Siddhpur, Chanasma & North Gujarat with our 4-step UGVCL workflow.',
            keywords: 'solar projects Patan, Patan GIDC industrial solar, Siddhpur rooftop solar, Chanasma commercial solar, North Gujarat EPC',
            robots: 'index, follow',
          },
          hi: {
            title: 'पाटन और उत्तर गुजरात सोलर प्रोजेक्ट्स | Riseion Solar',
            description:
              'पाटन, सिद्धपुर, चाणस्मा, राधनपुर और पाटन GIDC में घर, दुकान व फैक्ट्री सोलर प्रोजेक्ट्स और हमारी 4-चरण UGVCL प्रक्रिया देखें।',
            keywords: 'पाटन सोलर प्रोजेक्ट्स, पाटन GIDC फैक्ट्री सोलर, सिद्धपुर सोलर, उत्तर गुजरात सोलर इंस्टॉलेशन',
            robots: 'index, follow',
          },
        },
        hiddenBuiltInSections: [],
        sections: [],
        updatedAt: now,
      },
      {
        id: 'page-privacy-policy',
        slug: 'privacy-policy',
        isBuiltIn: true,
        published: true,
        showInHeader: false,
        showInFooter: true,
        navLabel: { gu: 'પ્રાઇવસી પોલિસી', en: 'Privacy Policy', hi: 'प्राइवेसी पॉलिसी' },
        seo: {
          gu: {
            title: 'પ્રાઇવસી પોલિસી (Privacy Policy) | Riseion Solar પાટણ',
            description:
              'Riseion Solar (Riseion Technologies, પાટણ) વેબસાઇટ ફોર્મ, સોલાર કેલ્ક્યુલેટર અને Meta Lead Ads માટે ગ્રાહક ડેટા સુરક્ષા નીતિ.',
            keywords: 'Riseion Solar પ્રાઇવસી પોલિસી, Riseion Technologies પાટણ, ડેટા સુરક્ષા',
            robots: 'index, follow',
          },
          en: {
            title: 'Privacy Policy | Riseion Solar Patan, Gujarat',
            description:
              'Official Privacy Policy of Riseion Solar (Riseion Technologies, Patan) covering website enquiry forms, solar calculator, WhatsApp & Meta Lead Ads.',
            keywords: 'Riseion Solar privacy policy, Riseion Technologies Patan, Meta Lead Ads privacy policy',
            robots: 'index, follow',
          },
          hi: {
            title: 'प्राइवेसी पॉलिसी (Privacy Policy) | Riseion Solar पाटन',
            description:
              'Riseion Solar (Riseion Technologies, पाटन) वेबसाइट पूछताछ फॉर्म, सोलर कैलकुलेटर और Meta Lead Ads के लिए गोपनीयता नीति।',
            keywords: 'Riseion Solar प्राइवेसी पॉलिसी, Riseion Technologies पाटन, डेटा सुरक्षा नीति',
            robots: 'index, follow',
          },
        },
        hiddenBuiltInSections: [],
        sections: [],
        updatedAt: now,
      },
    ],
  };
}
