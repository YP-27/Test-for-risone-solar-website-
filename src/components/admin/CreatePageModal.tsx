import React, { useState } from 'react';
import { X, Globe, LayoutTemplate, Sparkles } from 'lucide-react';
import {
  emptyLocalized,
  sanitizeSlug,
  validateCustomSlug,
  type CmsSection,
  type Lang,
  type LocalizedSeo,
  type LocalizedString,
} from '../../types/cms';

export type StarterTemplate = 'blank' | 'city-landing' | 'service-offer' | 'faq-guide';

interface CreatePageModalProps {
  open: boolean;
  existingSlugs: string[];
  busy: boolean;
  onClose: () => void;
  onCreate: (payload: {
    slug: string;
    navLabel: LocalizedString;
    published: boolean;
    showInHeader: boolean;
    showInFooter: boolean;
    seo: LocalizedSeo;
    sections: CmsSection[];
  }) => Promise<string | null>;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function buildStarterSections(template: StarterTemplate, pageTitle: string): CmsSection[] {
  const title = pageTitle.trim() || 'Riseion Solar';
  if (template === 'blank') return [];

  if (template === 'city-landing') {
    return [
      {
        id: uid('sec'),
        type: 'hero',
        visible: true,
        placement: 'after',
        background: 'navy',
        heading: emptyLocalized(`${title} — Rooftop Solar & UGVCL Subsidy`),
        subheading: emptyLocalized(
          `Trusted solar panel installation, UGVCL net metering, and 2.18 kWp / PM Surya Ghar subsidy support by Riseion Solar.`
        ),
        body: emptyLocalized(''),
        ctaLabel: emptyLocalized('Book Free Site Visit'),
        ctaHref: '#enquiry',
        secondaryCtaLabel: emptyLocalized('Calculate Solar Savings'),
        secondaryCtaHref: '/calculator',
        imageUrl: '',
        items: [],
      },
      {
        id: uid('sec'),
        type: 'cards',
        visible: true,
        placement: 'after',
        background: 'light',
        heading: emptyLocalized(`Why Choose Riseion Solar for ${title}`),
        subheading: emptyLocalized('Complete local engineering, subsidy paperwork, and long-term maintenance.'),
        body: emptyLocalized(''),
        ctaLabel: emptyLocalized(''),
        ctaHref: '',
        secondaryCtaLabel: emptyLocalized(''),
        secondaryCtaHref: '',
        imageUrl: '',
        items: [
          {
            id: uid('item'),
            value: '01',
            title: emptyLocalized('UGVCL Net Metering Support'),
            description: emptyLocalized('End-to-end portal registration, document check, and net-meter coordination.'),
          },
          {
            id: uid('item'),
            value: '02',
            title: emptyLocalized('2.18 kWp & PM Surya Ghar Subsidy'),
            description: emptyLocalized('Clear guidance on Gujarat State Top-Up and ₹78,000 central subsidy.'),
          },
          {
            id: uid('item'),
            value: '03',
            title: emptyLocalized('DCR Panels & BIS Inverters'),
            description: emptyLocalized('Subsidy-compliant Indian solar panels built for North Gujarat summer heat.'),
          },
        ],
      },
      {
        id: uid('sec'),
        type: 'cta-banner',
        visible: true,
        placement: 'after',
        background: 'navy',
        heading: emptyLocalized('Ready to Cut Your Electricity Bill?'),
        subheading: emptyLocalized('Get a free rooftop inspection and transparent quotation from our Patan team.'),
        body: emptyLocalized(''),
        ctaLabel: emptyLocalized('Request Free Quote'),
        ctaHref: '#enquiry',
        secondaryCtaLabel: emptyLocalized(''),
        secondaryCtaHref: '',
        imageUrl: '',
        items: [],
      },
    ];
  }

  if (template === 'service-offer') {
    return [
      {
        id: uid('sec'),
        type: 'hero',
        visible: true,
        placement: 'after',
        background: 'navy',
        heading: emptyLocalized(title),
        subheading: emptyLocalized('Engineered solar solutions tailored for homes, shops, and industrial roofs.'),
        body: emptyLocalized(''),
        ctaLabel: emptyLocalized('Get Free Consultation'),
        ctaHref: '#enquiry',
        secondaryCtaLabel: emptyLocalized(''),
        secondaryCtaHref: '',
        imageUrl: '',
        items: [],
      },
      {
        id: uid('sec'),
        type: 'rich-text',
        visible: true,
        placement: 'after',
        background: 'white',
        heading: emptyLocalized(`About ${title}`),
        subheading: emptyLocalized('Designed for maximum savings and reliable long-term performance'),
        body: emptyLocalized(
          'Describe your service, ideal customers, warranty coverage, and what makes Riseion Solar the best local choice in Patan and North Gujarat.\n\nYou can add multiple paragraphs here by leaving a blank line between paragraphs.'
        ),
        ctaLabel: emptyLocalized('Talk to Our Team'),
        ctaHref: '#enquiry',
        secondaryCtaLabel: emptyLocalized(''),
        secondaryCtaHref: '',
        imageUrl: '',
        items: [],
      },
    ];
  }

  // faq-guide
  return [
    {
      id: uid('sec'),
      type: 'hero',
      visible: true,
      placement: 'after',
      background: 'navy',
      heading: emptyLocalized(title),
      subheading: emptyLocalized('Clear answers and practical guidance for Patan & North Gujarat solar buyers.'),
      body: emptyLocalized(''),
      ctaLabel: emptyLocalized('Ask a Question'),
      ctaHref: '#enquiry',
      secondaryCtaLabel: emptyLocalized(''),
      secondaryCtaHref: '',
      imageUrl: '',
      items: [],
    },
    {
      id: uid('sec'),
      type: 'faq',
      visible: true,
      placement: 'after',
      background: 'white',
      heading: emptyLocalized('Frequently Asked Questions'),
      subheading: emptyLocalized('Edit these questions and add as many new ones as you need.'),
      body: emptyLocalized(''),
      ctaLabel: emptyLocalized(''),
      ctaHref: '',
      secondaryCtaLabel: emptyLocalized(''),
      secondaryCtaHref: '',
      imageUrl: '',
      items: [
        {
          id: uid('item'),
          title: emptyLocalized('How long does rooftop solar installation take in Patan?'),
          description: emptyLocalized(
            'Physical roof installation usually takes 2 to 3 days, followed by UGVCL net-meter inspection and subsidy filing.'
          ),
        },
        {
          id: uid('item'),
          title: emptyLocalized('Which documents are required for UGVCL solar subsidy?'),
          description: emptyLocalized(
            'Latest UGVCL electricity bill, Aadhaar card, bank passbook or cancelled cheque with matching name, and passport photo.'
          ),
        },
      ],
    },
  ];
}

export const CreatePageModal: React.FC<CreatePageModalProps> = ({
  open,
  existingSlugs,
  busy,
  onClose,
  onCreate,
}) => {
  const [pageName, setPageName] = useState('');
  const [slugInput, setSlugInput] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [template, setTemplate] = useState<StarterTemplate>('city-landing');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');
  const [showInHeader, setShowInHeader] = useState(true);
  const [showInFooter, setShowInFooter] = useState(true);
  const [published, setPublished] = useState(true);
  const [error, setError] = useState('');

  if (!open) return null;

  const cleanSlug = sanitizeSlug(slugInput);
  const slugValidation = validateCustomSlug(cleanSlug);
  const slugDuplicate = Boolean(cleanSlug && existingSlugs.includes(cleanSlug));

  const effectiveTitle = (metaTitle.trim() || (pageName.trim() ? `${pageName.trim()} | Riseion Solar` : '')).slice(0, 120);
  const effectiveDesc =
    metaDesc.trim() ||
    (pageName.trim()
      ? `${pageName.trim()} by Riseion Solar in Patan & North Gujarat (UGVCL). Rooftop solar, subsidy assistance, and free site visits.`
      : '');

  const handleNameChange = (val: string) => {
    setPageName(val);
    if (!slugTouched) {
      setSlugInput(sanitizeSlug(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!pageName.trim()) {
      setError('Please enter a page name (for example: Siddhpur Solar).');
      return;
    }
    if (!slugValidation.valid) {
      setError(slugValidation.error || 'Please enter a valid URL slug.');
      return;
    }
    if (slugDuplicate) {
      setError(`A page with the URL "/${cleanSlug}" already exists. Choose a different URL.`);
      return;
    }

    const navLabel = emptyLocalized(pageName.trim());
    const seoEntry = {
      title: effectiveTitle,
      description: effectiveDesc,
      keywords: metaKeywords.trim() || `${pageName.trim()}, Patan solar, UGVCL solar, Riseion Solar`,
      robots: 'index, follow' as const,
    };

    const seo: LocalizedSeo = {
      gu: { ...seoEntry },
      en: { ...seoEntry },
      hi: { ...seoEntry },
    };

    const err = await onCreate({
      slug: cleanSlug,
      navLabel,
      published,
      showInHeader,
      showInFooter,
      seo,
      sections: buildStarterSections(template, pageName),
    });

    if (err) {
      setError(err);
    } else {
      setPageName('');
      setSlugInput('');
      setSlugTouched(false);
      setMetaTitle('');
      setMetaDesc('');
      setMetaKeywords('');
      setTemplate('city-landing');
      setShowInHeader(true);
      setShowInFooter(true);
      setPublished(true);
      onClose();
    }
  };

  const templates: Array<{ id: StarterTemplate; title: string; desc: string }> = [
    { id: 'city-landing', title: 'City / Area Page', desc: 'Hero, 3 highlight cards & CTA banner (great for Siddhpur, Chanasma, Mehsana)' },
    { id: 'service-offer', title: 'Service / Offer Page', desc: 'Hero banner + detailed story section with CTA buttons' },
    { id: 'faq-guide', title: 'FAQ & Guide Page', desc: 'Hero header + interactive FAQ accordion (adds FAQ schema)' },
    { id: 'blank', title: 'Blank Page', desc: 'Start clean and add sections one by one' },
  ];

  const langHint = (_l: Lang) => '';
  void langHint;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-page-title"
    >
      <div className="bg-white w-full max-w-2xl rounded-xl border border-slate-200 shadow-xl my-6 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="create-page-title" className="text-lg font-semibold text-slate-900">
              Create New Page
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Your page will automatically be live in Gujarati, English, and Hindi URLs and added to sitemap.xml.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Page Name + URL Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Page Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={pageName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Siddhpur Solar"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#123b70]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Page URL Slug <span className="text-red-600">*</span>
              </label>
              <div className="flex items-center rounded-lg border border-slate-300 focus-within:border-[#123b70] overflow-hidden bg-white">
                <span className="px-2.5 py-2.5 text-xs font-mono text-slate-500 bg-slate-50 border-r border-slate-200">
                  /gu/
                </span>
                <input
                  type="text"
                  value={slugInput}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlugInput(e.target.value);
                  }}
                  placeholder="siddhpur-solar"
                  className="w-full px-3 py-2.5 text-sm font-mono focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* Live URL Preview */}
          <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-[#123b70] shrink-0" />
            <span className="font-medium text-slate-700">Live URLs:</span>
            <span className="font-mono text-[#123b70]">
              /gu/{cleanSlug || 'your-url'} · /en/{cleanSlug || 'your-url'} · /hi/{cleanSlug || 'your-url'}
            </span>
            {cleanSlug && (!slugValidation.valid || slugDuplicate) && (
              <span className="text-red-600 font-semibold ml-auto">
                {slugDuplicate ? 'URL already taken' : 'Invalid format'}
              </span>
            )}
          </div>

          {/* Starter Template */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
              <LayoutTemplate className="w-3.5 h-3.5 text-[#123b70]" />
              <span>Choose a Starter Layout</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {templates.map((tpl) => {
                const active = template === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplate(tpl.id)}
                    className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#123b70] bg-blue-50/50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900">{tpl.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{tpl.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Initial SEO Settings */}
          <div className="pt-2 border-t border-slate-200 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Sparkles className="w-3.5 h-3.5 text-[#16a34a]" />
              <span>SEO Metadata (you can customize per language anytime)</span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label className="font-medium text-slate-700">Meta Title (recommended under 60 chars)</label>
                <span
                  className={`font-mono tabular-nums text-[11px] font-medium ${
                    effectiveTitle.length <= 60 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {effectiveTitle.length} / 60 · {effectiveTitle.length <= 60 ? 'Good' : 'Over limit'}
                </span>
              </div>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder={pageName ? `${pageName} | Riseion Solar` : 'Solar Panel Installation in Siddhpur | Riseion Solar'}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#123b70]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label className="font-medium text-slate-700">Meta Description (recommended under 160 chars)</label>
                <span
                  className={`font-mono tabular-nums text-[11px] font-medium ${
                    effectiveDesc.length <= 160 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {effectiveDesc.length} / 160 · {effectiveDesc.length <= 160 ? 'Good' : 'Over limit'}
                </span>
              </div>
              <textarea
                rows={2}
                value={metaDesc}
                onChange={(e) => setMetaDesc(e.target.value)}
                placeholder="Write a concise summary for Google search results..."
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#123b70]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Meta Keywords (comma separated)
              </label>
              <input
                type="text"
                value={metaKeywords}
                onChange={(e) => setMetaKeywords(e.target.value)}
                placeholder="Siddhpur solar panel, UGVCL solar subsidy, Riseion Solar Patan"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#123b70]"
              />
            </div>
          </div>

          {/* Visibility Options */}
          <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-5 text-xs text-slate-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="font-medium">Publish immediately</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showInHeader}
                onChange={(e) => setShowInHeader(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="font-medium">Show in top menu</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showInFooter}
                onChange={(e) => setShowInFooter(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="font-medium">Show in footer links</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Creating...' : 'Create Page'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
