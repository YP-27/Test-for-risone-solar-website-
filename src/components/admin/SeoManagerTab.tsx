import React, { useState } from 'react';
import { ExternalLink, Globe, Plus, Save, Search, X } from 'lucide-react';
import { getLocalizedText, type CmsPage, type Lang, type LocalizedSeo } from '../../types/cms';

interface SeoManagerTabProps {
  pages: CmsPage[];
  lang: Lang;
  savingSlug: string | null;
  onSaveSeo: (slug: string, nextSeo: LocalizedSeo) => Promise<void>;
  onOpenPageUrl: (path: string) => void;
}

export const SeoManagerTab: React.FC<SeoManagerTabProps> = ({
  pages,
  lang,
  savingSlug,
  onSaveSeo,
  onOpenPageUrl,
}) => {
  const [selectedSlug, setSelectedSlug] = useState<string>(pages[0]?.slug || 'home');
  const [search, setSearch] = useState('');
  const [draftSeoMap, setDraftSeoMap] = useState<Record<string, LocalizedSeo>>({});
  const [keywordInput, setKeywordInput] = useState('');

  const filteredPages = pages.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const label = getLocalizedText(p.navLabel, lang).toLowerCase();
    return (
      p.slug.toLowerCase().includes(q) ||
      label.includes(q) ||
      (p.seo[lang]?.title || '').toLowerCase().includes(q)
    );
  });

  const activePage = pages.find((p) => p.slug === selectedSlug) || pages[0];
  const currentSeo: LocalizedSeo | undefined = activePage
    ? draftSeoMap[activePage.slug] || activePage.seo
    : undefined;
  const activeEntry = currentSeo?.[lang];

  const updateActiveSeoField = (
    field: 'title' | 'description' | 'keywords' | 'robots',
    value: string
  ) => {
    if (!activePage || !currentSeo) return;
    setDraftSeoMap((prev) => ({
      ...prev,
      [activePage.slug]: {
        ...currentSeo,
        [lang]: {
          ...currentSeo[lang],
          [field]: value,
        },
      },
    }));
  };

  const keywordList = (activeEntry?.keywords || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  const addKeyword = () => {
    const clean = keywordInput.trim().replace(/,+/g, ' ').trim();
    if (!clean) return;
    const next = Array.from(new Set([...keywordList, clean])).join(', ');
    updateActiveSeoField('keywords', next);
    setKeywordInput('');
  };

  const removeKeyword = (kw: string) => {
    const next = keywordList.filter((item) => item !== kw).join(', ');
    updateActiveSeoField('keywords', next);
  };

  const handleSave = async () => {
    if (!activePage || !currentSeo) return;
    await onSaveSeo(activePage.slug, currentSeo);
    setDraftSeoMap((prev) => {
      const next = { ...prev };
      delete next[activePage.slug];
      return next;
    });
  };

  const isDirty = Boolean(activePage && draftSeoMap[activePage.slug]);
  const titleLen = activeEntry?.title.length || 0;
  const descLen = activeEntry?.description.length || 0;
  const activeUrlPath = activePage ? (activePage.slug === 'home' ? `/${lang}` : `/${lang}/${activePage.slug}`) : `/${lang}`;

  return (
    <div className="space-y-6">
      {/* Top summary row & quick crawler links */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter pages by name or URL..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#123b70]"
          />
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#123b70] hover:underline"
          >
            Live sitemap.xml <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#123b70] hover:underline"
          >
            Live robots.txt <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* SEO Overview Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Page &amp; URL</th>
                <th className="py-3 px-4">Meta Title ({lang.toUpperCase()})</th>
                <th className="py-3 px-4 text-right">Title</th>
                <th className="py-3 px-4 text-right">Desc</th>
                <th className="py-3 px-4 text-right">Keywords</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPages.map((p) => {
                const seo = (draftSeoMap[p.slug] || p.seo)[lang];
                const tLen = (seo?.title || '').length;
                const dLen = (seo?.description || '').length;
                const kwCount = (seo?.keywords || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean).length;
                const selected = activePage?.slug === p.slug;
                const url = p.slug === 'home' ? `/${lang}` : `/${lang}/${p.slug}`;

                return (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedSlug(p.slug)}
                    className={`cursor-pointer transition-colors ${
                      selected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">
                        {getLocalizedText(p.navLabel, lang) || p.slug}
                      </div>
                      <div className="text-xs font-mono text-slate-500">
                        {url} · {p.published ? 'Live' : 'Draft'}
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-700">{seo?.title || '—'}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                      <span className={tLen > 0 && tLen < 60 ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                        {tLen}/60
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                      <span className={dLen > 0 && dLen < 160 ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                        {dLen}/160
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600">
                      {kwCount}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSlug(p.slug);
                        }}
                        className="text-xs font-semibold text-[#123b70] hover:underline cursor-pointer bg-transparent border-0"
                      >
                        {selected ? 'Editing' : 'Edit SEO'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Page Detailed SEO Editor + Live Google Preview */}
      {activePage && activeEntry && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Form Inputs */}
          <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Edit SEO — {getLocalizedText(activePage.navLabel, lang) || activePage.slug}
                </h3>
                <p className="text-xs font-mono text-slate-500 mt-0.5">
                  URL: {activeUrlPath} · Language: {lang === 'gu' ? 'ગુજરાતી (GU)' : lang === 'hi' ? 'हिन्दी (HI)' : 'English (EN)'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSave}
                disabled={savingSlug === activePage.slug || !isDirty}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                {savingSlug === activePage.slug ? 'Saving...' : 'Save SEO Changes'}
              </button>
            </div>

            {/* Meta Title */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label className="font-semibold text-slate-700">Meta Title</label>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    titleLen > 0 && titleLen < 60 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {titleLen} / 60 chars · {titleLen === 0 ? 'Missing' : titleLen < 60 ? 'Good' : 'Over 60'}
                </span>
              </div>
              <input
                type="text"
                value={activeEntry.title}
                onChange={(e) => updateActiveSeoField('title', e.target.value)}
                placeholder="Keep under 60 characters for clean Google display..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
              />
            </div>

            {/* Meta Description */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label className="font-semibold text-slate-700">Meta Description</label>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    descLen > 0 && descLen < 160 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {descLen} / 160 chars · {descLen === 0 ? 'Missing' : descLen < 160 ? 'Good' : 'Over 160'}
                </span>
              </div>
              <textarea
                rows={3}
                value={activeEntry.description}
                onChange={(e) => updateActiveSeoField('description', e.target.value)}
                placeholder="Write a clear summary under 160 characters..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
              />
            </div>

            {/* Meta Keywords */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Meta Keywords
              </label>
              <div className="flex gap-2 mb-2.5">
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addKeyword();
                    }
                  }}
                  placeholder="Type a keyword and press Enter (e.g. Patan solar subsidy)"
                  className="flex-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <textarea
                rows={2}
                value={activeEntry.keywords}
                onChange={(e) => updateActiveSeoField('keywords', e.target.value)}
                placeholder="Comma-separated keywords..."
                className="w-full px-3.5 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#123b70]"
              />
              {keywordList.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-slate-600">
                  {keywordList.map((kw) => (
                    <span key={kw} className="inline-flex items-center gap-1">
                      <span>{kw}</span>
                      <button
                        type="button"
                        onClick={() => removeKeyword(kw)}
                        aria-label={`Remove keyword ${kw}`}
                        className="text-slate-400 hover:text-red-600 cursor-pointer bg-transparent border-0 p-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Search Indexing Directive */}
            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-700">Google Search Visibility</div>
                <div className="text-[11px] text-slate-500">
                  Control whether Google indexes this page and includes it in sitemap.xml.
                </div>
              </div>
              <select
                value={activeEntry.robots}
                onChange={(e) =>
                  updateActiveSeoField(
                    'robots',
                    e.target.value === 'noindex, nofollow' ? 'noindex, nofollow' : 'index, follow'
                  )
                }
                className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-800"
              >
                <option value="index, follow">Index &amp; Show on Google</option>
                <option value="noindex, nofollow">Hide from Google (noindex)</option>
              </select>
            </div>
          </div>

          {/* Right: Live Google Search Result Preview */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Live Google Search Preview</span>
                <button
                  type="button"
                  onClick={() => onOpenPageUrl(activeUrlPath)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#123b70] hover:underline cursor-pointer bg-transparent border-0"
                >
                  Open Page <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Globe className="w-3.5 h-3.5 text-[#123b70] shrink-0" />
                  <span className="font-medium text-slate-800">Riseion Solar</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] truncate">
                    riseionsolar.com{activeUrlPath}
                  </span>
                </div>
                <div className="text-[17px] leading-snug font-medium text-[#1a0dab] break-words">
                  {activeEntry.title || 'Add a Meta Title...'}
                </div>
                <div className="text-xs leading-relaxed text-[#4d5156] break-words">
                  {activeEntry.description || 'Add a Meta Description to control how your page appears on Google Search.'}
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 pt-2">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span>Title Length Target</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    Under 60 chars ({titleLen})
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span>Description Length Target</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    Under 160 chars ({descLen})
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span>Keywords Configured</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {keywordList.length} terms
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span>Sitemap Inclusion</span>
                  <span className="font-medium text-slate-900">
                    {activePage.published && activeEntry.robots === 'index, follow' ? 'Included' : 'Excluded'}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Changes update both the server-rendered HTML head tags (seen by Google, Bing, WhatsApp, and AI crawlers) and browser navigation immediately.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
