import { findCmsPageBySlug, getPublicCmsState } from './cmsStore.ts';
import { getLocalizedText, type CmsPage } from '../src/types/cms.ts';

export type SupportedLang = 'gu' | 'en' | 'hi';

export interface RouteSeoMeta {
  lang: SupportedLang;
  locale: string;
  pageKey: string;
  canonicalPath: string;
  title: string;
  description: string;
  keywords: string;
  robots: string;
  pageName: string;
  isAdmin?: boolean;
  includeFaqSchema?: boolean;
  includeCalculatorSchema?: boolean;
  customFaqItems?: Array<{ q: string; a: string }>;
}

const NORTH_GUJARAT_AREAS = [
  'Patan, Gujarat',
  'Siddhpur, Gujarat',
  'Chanasma, Gujarat',
  'Radhanpur, Gujarat',
  'Harij, Gujarat',
  'Sami, Gujarat',
  'Sankheshwar, Gujarat',
  'Patan GIDC, Gujarat',
  'Mehsana, Gujarat',
  'Unjha, Gujarat',
  'Banaskantha, Gujarat',
  'Palanpur, Gujarat',
  'Deesa, Gujarat',
  'North Gujarat, India',
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parseRouteInfo(pathname: string): {
  lang: SupportedLang;
  pageKey: string;
  canonicalPath: string;
  isAdmin: boolean;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts[0] === 'admin') {
    return { lang: 'en', pageKey: 'admin', canonicalPath: '/admin', isAdmin: true };
  }

  let lang: SupportedLang = 'gu';
  let rest = parts;

  if (parts[0] === 'gu' || parts[0] === 'en' || parts[0] === 'hi') {
    lang = parts[0];
    rest = parts.slice(1);
  }

  const rawSlug = (rest[0] || '').toLowerCase();
  let pageKey = 'home';
  if (rawSlug === 'calculator' || rawSlug === 'calculation.html') pageKey = 'calculator';
  else if (rawSlug === 'subsidy-patan') pageKey = 'subsidy-patan';
  else if (rawSlug === 'projects' || rawSlug === 'projects.html') pageKey = 'projects';
  else if (rawSlug === 'privacy-policy') pageKey = 'privacy-policy';
  else if (rawSlug) {
    const custom = findCmsPageBySlug(rawSlug, false);
    pageKey = custom ? custom.slug : 'home';
  }

  const canonicalPath = pageKey === 'home' ? `/${lang}` : `/${lang}/${pageKey}`;
  return { lang, pageKey, canonicalPath, isAdmin: false };
}

function extractCustomFaqItems(page: CmsPage | undefined, lang: SupportedLang): Array<{ q: string; a: string }> {
  if (!page) return [];
  const items: Array<{ q: string; a: string }> = [];
  for (const sec of page.sections) {
    if (!sec.visible || sec.type !== 'faq') continue;
    for (const entry of sec.items) {
      const q = getLocalizedText(entry.title, lang);
      const a = getLocalizedText(entry.description, lang);
      if (q && a) items.push({ q, a });
    }
  }
  return items;
}

export function resolveRouteSeo(pathname: string): RouteSeoMeta {
  const { lang, pageKey, canonicalPath, isAdmin } = parseRouteInfo(pathname);
  const locale = lang === 'gu' ? 'gu_IN' : lang === 'hi' ? 'hi_IN' : 'en_IN';

  if (isAdmin) {
    return {
      lang: 'en',
      locale: 'en_IN',
      pageKey: 'admin',
      canonicalPath: '/admin',
      title: 'Admin Console | Riseion Solar CMS',
      description: 'Content, pages, sections, and SEO management console for Riseion Solar.',
      keywords: '',
      robots: 'noindex, nofollow',
      pageName: 'Admin Console',
      isAdmin: true,
    };
  }

  const page = findCmsPageBySlug(pageKey, false) || findCmsPageBySlug('home', true);
  const seoEntry = page?.seo?.[lang] || {
    title: 'Riseion Solar | Rooftop Solar in Patan, Gujarat',
    description: 'Rooftop solar panels, UGVCL net metering, and subsidy support in Patan & North Gujarat.',
    keywords: 'Patan solar, UGVCL solar, Riseion Solar',
    robots: 'index, follow' as const,
  };

  const pageName = page ? getLocalizedText(page.navLabel, lang) || page.slug : 'Riseion Solar';
  const customFaqItems = extractCustomFaqItems(page, lang);
  const robotsDirective =
    seoEntry.robots === 'noindex, nofollow'
      ? 'noindex, nofollow'
      : 'index, follow, max-snippet:-1, max-image-preview:large';

  return {
    lang,
    locale,
    pageKey,
    canonicalPath,
    title: seoEntry.title,
    description: seoEntry.description,
    keywords: seoEntry.keywords || '',
    robots: robotsDirective,
    pageName,
    includeFaqSchema: pageKey === 'home' || pageKey === 'subsidy-patan' || customFaqItems.length > 0,
    includeCalculatorSchema: pageKey === 'calculator',
    customFaqItems,
  };
}

export function buildJsonLdScripts(baseUrl: string, meta: RouteSeoMeta): string {
  if (meta.isAdmin) return '';

  const cleanBase = baseUrl.replace(/\/$/, '');
  const fullUrl = `${cleanBase}${meta.canonicalPath}`;

  const localBusiness = {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
    '@id': `${cleanBase}/#business`,
    name: 'Riseion Solar',
    alternateName: ['રાઇઝિયન સોલાર', 'राइज़ियन सोलर'],
    url: `${cleanBase}/gu`,
    logo: `${cleanBase}/assets/aistudio/logo_545a85a7.png`,
    image: `${cleanBase}/assets/aistudio/og-image_e3ca4065.png`,
    description:
      'Rooftop solar panel systems, UGVCL net metering, PM Surya Ghar & 2.18 kWp Gujarat state subsidy paperwork, installation, and maintenance for homes, shops, and factories in Patan and North Gujarat.',
    telephone: '+91-75677-76876',
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+91-75677-76876',
        contactType: 'sales',
        areaServed: 'IN-GJ',
        availableLanguage: ['Gujarati', 'Hindi', 'English'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+91-75678-76776',
        contactType: 'customer support',
        areaServed: 'IN-GJ',
        availableLanguage: ['Gujarati', 'Hindi', 'English'],
      },
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'FF-124, Krushnam Skyline Complex, Near Padmanabh Chokdi, Chanasma Highway Road',
      addressLocality: 'Patan',
      addressRegion: 'Gujarat',
      postalCode: '384266',
      addressCountry: 'IN',
    },
    areaServed: NORTH_GUJARAT_AREAS.map((name) => ({
      '@type': 'AdministrativeArea',
      name,
    })),
    knowsLanguage: ['gu-IN', 'en-IN', 'hi-IN'],
    parentOrganization: {
      '@type': 'Organization',
      name: 'Riseion Technologies',
      url: 'https://riseion.com',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Rooftop Solar Services in Patan & North Gujarat',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Residential Rooftop Solar with 2.18 kWp Gujarat Top-Up & PM Surya Ghar Support',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Commercial Rooftop Solar for Shops, Showrooms & Offices in Patan',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Industrial Rooftop Solar for Patan GIDC & North Gujarat Factories',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Solar Panel Cleaning, AMC & Inverter Maintenance',
          },
        },
      ],
    },
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Riseion Solar',
        item: `${cleanBase}/${meta.lang}`,
      },
      ...(meta.pageKey !== 'home'
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: meta.pageName,
              item: fullUrl,
            },
          ]
        : []),
    ],
  };

  const blocks: unknown[] = [localBusiness, breadcrumb];

  if (meta.includeCalculatorSchema) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Riseion Solar Patan UGVCL Subsidy & Size Calculator',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      url: fullUrl,
      inLanguage: ['gu-IN', 'en-IN', 'hi-IN'],
      description:
        'Estimate rooftop solar kW capacity, panel count, monthly savings, PM Surya Ghar central subsidy, and Gujarat 2.18 kWp state top-up for UGVCL consumers.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    });
  }

  if (meta.includeFaqSchema) {
    const builtInFaqs =
      meta.pageKey === 'home' || meta.pageKey === 'subsidy-patan'
        ? meta.lang === 'gu'
          ? [
              {
                q: 'પાટણ (UGVCL) માં 2.18 kWp સોલાર સબસિડી યોજનામાં ગ્રાહકે કેટલા રૂપિયા ભરવાના હોય છે?',
                a: 'ગુજરાત સરકારની 2.18 kWp સુધીની રહેણાંક ટોપ-અપ યોજના મુજબ MNRE બેન્ચમાર્ક ખર્ચ ₹1,08,100 ગણાય છે. તેમાં ₹63,240 કેન્દ્રીય સબસિડી મળે છે. જનરલ ગ્રાહકે 10% એટલે ₹10,810 (રાજ્ય ટોપ-અપ ₹34,050) અને SC/ST ગ્રાહકે 5% એટલે ₹5,405 (રાજ્ય ટોપ-અપ ₹39,455) ભરવાના થાય છે. આ યોજના લેનાર 3 વર્ષ સુધી ક્ષમતા વધારી શકતા નથી.',
              },
              {
                q: 'PM સૂર્ય ઘર યોજનામાં 1 kW, 2 kW અને 3 kW પર કેટલી સબસિડી મળે છે?',
                a: 'PM સૂર્ય ઘર: મફત વીજળી યોજનામાં રહેણાંક છત માટે 1 kW પર ₹30,000, 2 kW પર ₹60,000 અને 3 kW કે તેથી વધુ પર મહત્તમ ₹78,000 કેન્દ્રીય સબસિડી મળે છે. 2.18 kWp થી મોટી સિસ્ટમ પર ગુજરાત સ્ટેટ ટોપ-અપ લાગુ પડતો નથી.',
              },
              {
                q: 'પાટણમાં UGVCL સોલાર નેટ મીટરિંગ માટે કયા દસ્તાવેજો જોઈએ?',
                a: 'તાજેતરનું UGVCL વીજ બિલ, આધાર કાર્ડ, કેન્સલ ચેક અથવા બેંક પાસબુક (વીજ બિલ, આધાર અને બેંકમાં નામ એકસરખું હોવું જરૂરી), પાસપોર્ટ ફોટો અને પ્રોપર્ટી ટેક્સ બિલ. DCR પેનલ અને BIS ઇન્વર્ટર ફરજિયાત છે.',
              },
              {
                q: 'શું દુકાન અને પાટણ GIDC ફેક્ટરી માટે સરકારી સબસિડી મળે છે?',
                a: 'ના. PM સૂર્ય ઘર અને 2.18 kWp ગુજરાત ટોપ-અપ ફક્ત રહેણાંક (ઘરેલુ) કનેક્શન માટે છે. દુકાનો અને ફેક્ટરીઓને ઊંચા વ્યાપારી ટેરિફ પર સીધી બિલ બચત, GERC નેટ મીટરિંગ અને ટેક્સ ડેપ્રિસિએશનનો લાભ મળે છે.',
              },
            ]
          : meta.lang === 'hi'
            ? [
                {
                  q: 'पाटन (UGVCL) में 2.18 kWp गुजरात सोलर सब्सिडी योजना में ग्राहक को कितना भुगतान करना होता है?',
                  a: 'गुजरात की 2.18 kWp तक की घरेलू टॉप-अप नीति में MNRE बेंचमार्क लागत ₹1,08,100 है। ₹63,240 केंद्रीय सब्सिडी के बाद सामान्य श्रेणी के उपभोक्ता 10% (₹10,810; राज्य टॉप-अप ₹34,050) और SC/ST उपभोक्ता 5% (₹5,405; राज्य टॉप-अप ₹39,455) देते हैं। इसमें 3 वर्ष तक क्षमता बढ़ाने पर रोक रहती है।',
                },
                {
                  q: 'पीएम सूर्य घर योजना में 1 kW, 2 kW और 3 kW पर कितनी केंद्रीय सब्सिडी मिलती है?',
                  a: 'घरेलू रूफटॉप सोलर पर 1 kW के लिए ₹30,000, 2 kW के लिए ₹60,000 और 3 kW या उससे अधिक पर अधिकतम ₹78,000 केंद्रीय सब्सिडी DBT से बैंक खाते में आती है।',
                },
                {
                  q: 'UGVCL पाटन में सोलर नेट मीटरिंग और सब्सिडी की प्रक्रिया क्या है?',
                  a: 'साइट विज़िट के बाद pmsuryaghar.gov.in पर UGVCL के अंतर्गत आवेदन, DCR पैनल और BIS इन्वर्टर इंस्टॉलेशन, UGVCL निरीक्षण व नेट मीटर स्थापना, और कमिशनिंग रिपोर्ट के बाद DBT सब्सिडी प्राप्त होती है।',
                },
              ]
            : [
                {
                  q: 'How much does a customer pay under Gujarat 2.18 kWp rooftop solar top-up in Patan (UGVCL)?',
                  a: 'Under Gujarat residential top-up rules (up to 2.18 kWp), MNRE benchmark cost is ₹1,08,100 with ₹63,240 PM Surya Ghar central subsidy. General category consumers pay 10% (₹10,810; ₹34,050 state top-up) and SC/ST consumers pay 5% (₹5,405; ₹39,455 state top-up). A 3-year capacity expansion restriction applies.',
                },
                {
                  q: 'What is the PM Surya Ghar subsidy for 1 kW, 2 kW, and 3 kW home solar in Patan?',
                  a: 'Residential rooftop systems under UGVCL receive ₹30,000 for 1 kW, ₹60,000 for 2 kW, and up to ₹78,000 maximum cap for 3 kW and above via DBT. Systems above 2.18 kWp receive central subsidy only.',
                },
                {
                  q: 'What is the UGVCL net metering and installation process in Patan?',
                  a: '1) Site inspection and UGVCL bill review, 2) Online application on pmsuryaghar.gov.in with matching Aadhaar/UGVCL/bank names, 3) Installation using DCR panels and BIS inverter by an empanelled vendor, 4) UGVCL inspection and bi-directional net meter, 5) Direct Bank Transfer subsidy release.',
                },
                {
                  q: 'Do shops and factories in Patan GIDC get PM Surya Ghar subsidy?',
                  a: 'No. PM Surya Ghar and 2.18 kWp Gujarat state top-up are for residential homes only. Shops and factories save directly against higher commercial tariffs via GERC net metering and eligible business depreciation.',
                },
              ]
        : [];

    const combinedFaqs = [...builtInFaqs, ...(meta.customFaqItems || [])];
    if (combinedFaqs.length > 0) {
      blocks.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: combinedFaqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      });
    }
  }

  return blocks
    .map(
      (obj) =>
        `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n    ');
}

export function buildSeoHeadMarkup(baseUrl: string, pathname: string): { lang: SupportedLang; headHtml: string } {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const meta = resolveRouteSeo(pathname);
  const fullUrl = `${cleanBase}${meta.canonicalPath}`;
  const ogImage = `${cleanBase}/assets/aistudio/og-image_e3ca4065.png`;

  if (meta.isAdmin) {
    return {
      lang: 'en',
      headHtml: [
        `<title>${escapeHtml(meta.title)}</title>`,
        `<meta name="description" content="${escapeHtml(meta.description)}" />`,
        `<meta name="robots" content="noindex, nofollow" />`,
      ].join('\n    '),
    };
  }

  const slugSuffix = meta.pageKey === 'home' ? '' : `/${meta.pageKey}`;
  const hreflangTags = [
    `<link rel="alternate" hreflang="gu-IN" href="${escapeHtml(cleanBase)}/gu${slugSuffix}" />`,
    `<link rel="alternate" hreflang="en-IN" href="${escapeHtml(cleanBase)}/en${slugSuffix}" />`,
    `<link rel="alternate" hreflang="hi-IN" href="${escapeHtml(cleanBase)}/hi${slugSuffix}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(cleanBase)}/gu${slugSuffix}" />`,
  ].join('\n    ');

  const headHtml = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    meta.keywords ? `<meta name="keywords" content="${escapeHtml(meta.keywords)}" />` : '',
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(fullUrl)}" />`,
    hreflangTags,
    `<meta property="og:site_name" content="Riseion Solar" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${escapeHtml(meta.locale)}" />`,
    `<meta property="og:url" content="${escapeHtml(fullUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    buildJsonLdScripts(cleanBase, meta),
  ]
    .filter(Boolean)
    .join('\n    ');

  return { lang: meta.lang, headHtml };
}

export function buildSitemapXml(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const state = getPublicCmsState();
  const entries: string[] = [];

  for (const page of state.pages) {
    if (!page.published) continue;
    const slug = page.slug === 'home' ? '' : `/${page.slug}`;
    const lastmod = (page.updatedAt || '2026-12-01').slice(0, 10);
    const basePriority =
      page.slug === 'home'
        ? 1.0
        : page.slug === 'subsidy-patan'
          ? 0.95
          : page.slug === 'calculator'
            ? 0.9
            : page.slug === 'projects'
              ? 0.85
              : page.slug === 'privacy-policy'
                ? 0.4
                : 0.8;
    const changefreq = page.slug === 'privacy-policy' ? 'yearly' : 'weekly';

    const alternates = `
    <xhtml:link rel="alternate" hreflang="gu-IN" href="${escapeHtml(cleanBase)}/gu${escapeHtml(slug)}" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="${escapeHtml(cleanBase)}/en${escapeHtml(slug)}" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="${escapeHtml(cleanBase)}/hi${escapeHtml(slug)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(cleanBase)}/gu${escapeHtml(slug)}" />`;

    for (const lang of ['gu', 'en', 'hi'] as const) {
      if (page.seo?.[lang]?.robots === 'noindex, nofollow') continue;
      entries.push(`  <url>
    <loc>${escapeHtml(cleanBase)}/${lang}${escapeHtml(slug)}</loc>
    <lastmod>${escapeHtml(lastmod)}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${lang === 'gu' ? basePriority.toFixed(2) : Math.max(0.4, basePriority - 0.05).toFixed(2)}</priority>${alternates}
  </url>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
}

export function buildRobotsTxt(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return `# Riseion Solar (Patan & North Gujarat) - Search & AI Crawler Directives
User-agent: *
Allow: /
Disallow: /api/
Disallow: /seo-hub
Disallow: /admin

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${cleanBase}/sitemap.xml
`;
}
