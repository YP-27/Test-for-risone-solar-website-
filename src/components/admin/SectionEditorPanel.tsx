import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  LayoutGrid,
  Megaphone,
  Plus,
  Sparkles,
  BarChart3,
  FileText,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  BUILT_IN_SECTIONS_MAP,
  emptyLocalized,
  type BuiltInSlug,
  type CmsPage,
  type CmsSection,
  type CmsSectionItem,
  type Lang,
  type SectionType,
} from '../../types/cms';

interface SectionEditorPanelProps {
  page: CmsPage;
  lang: Lang;
  onChangeSections: (sections: CmsSection[]) => void;
  onToggleBuiltInSection: (sectionId: string) => void;
}

const SECTION_CATALOG: Array<{
  type: SectionType;
  label: string;
  desc: string;
  icon: React.ReactNode;
}> = [
  {
    type: 'hero',
    label: 'Hero Banner',
    desc: 'Top headline, subtitle & main action buttons',
    icon: <Sparkles className="w-4 h-4 text-[#123b70]" />,
  },
  {
    type: 'rich-text',
    label: 'Text & Story',
    desc: 'Heading, paragraphs, optional photo & buttons',
    icon: <FileText className="w-4 h-4 text-[#123b70]" />,
  },
  {
    type: 'cards',
    label: 'Feature Cards',
    desc: '2 to 4 structured cards for benefits or services',
    icon: <LayoutGrid className="w-4 h-4 text-[#123b70]" />,
  },
  {
    type: 'stats',
    label: 'Key Numbers',
    desc: 'Highlight bar for stats, savings & warranty',
    icon: <BarChart3 className="w-4 h-4 text-[#123b70]" />,
  },
  {
    type: 'cta-banner',
    label: 'Call-to-Action Banner',
    desc: 'Bold navy or green banner with quote button',
    icon: <Megaphone className="w-4 h-4 text-[#123b70]" />,
  },
  {
    type: 'faq',
    label: 'FAQ Accordion',
    desc: 'Expandable Q&As (auto-adds Google FAQ schema)',
    icon: <HelpCircle className="w-4 h-4 text-[#123b70]" />,
  },
];

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function createBlankSection(type: SectionType): CmsSection {
  if (type === 'hero') {
    return {
      id: uid('sec'),
      type,
      visible: true,
      placement: 'after',
      background: 'navy',
      heading: emptyLocalized('New Hero Headline'),
      subheading: emptyLocalized('Write a clear 1–2 sentence introduction for visitors.'),
      body: emptyLocalized(''),
      ctaLabel: emptyLocalized('Book Free Site Visit'),
      ctaHref: '#enquiry',
      secondaryCtaLabel: emptyLocalized(''),
      secondaryCtaHref: '',
      imageUrl: '',
      items: [],
    };
  }
  if (type === 'cards') {
    return {
      id: uid('sec'),
      type,
      visible: true,
      placement: 'after',
      background: 'light',
      heading: emptyLocalized('Key Benefits'),
      subheading: emptyLocalized('Highlight your top features or service points.'),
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
          title: emptyLocalized('Benefit One'),
          description: emptyLocalized('Explain how this helps Patan & North Gujarat customers.'),
        },
        {
          id: uid('item'),
          value: '02',
          title: emptyLocalized('Benefit Two'),
          description: emptyLocalized('Add a second clear advantage or service detail.'),
        },
      ],
    };
  }
  if (type === 'stats') {
    return {
      id: uid('sec'),
      type,
      visible: true,
      placement: 'after',
      background: 'light',
      heading: emptyLocalized(''),
      subheading: emptyLocalized(''),
      body: emptyLocalized(''),
      ctaLabel: emptyLocalized(''),
      ctaHref: '',
      secondaryCtaLabel: emptyLocalized(''),
      secondaryCtaHref: '',
      imageUrl: '',
      items: [
        { id: uid('item'), value: '25 Yr', title: emptyLocalized('Panel Warranty'), description: emptyLocalized('Performance warranty support') },
        { id: uid('item'), value: '₹78,000', title: emptyLocalized('PM Surya Ghar'), description: emptyLocalized('Max central residential subsidy') },
        { id: uid('item'), value: 'UGVCL', title: emptyLocalized('Net Metering'), description: emptyLocalized('Complete local paperwork') },
      ],
    };
  }
  if (type === 'cta-banner') {
    return {
      id: uid('sec'),
      type,
      visible: true,
      placement: 'after',
      background: 'navy',
      heading: emptyLocalized('Need a Free Solar Quote in Patan?'),
      subheading: emptyLocalized('Speak with our local engineers for honest kW sizing and UGVCL subsidy help.'),
      body: emptyLocalized(''),
      ctaLabel: emptyLocalized('Request Free Site Visit'),
      ctaHref: '#enquiry',
      secondaryCtaLabel: emptyLocalized(''),
      secondaryCtaHref: '',
      imageUrl: '',
      items: [],
    };
  }
  if (type === 'faq') {
    return {
      id: uid('sec'),
      type,
      visible: true,
      placement: 'after',
      background: 'white',
      heading: emptyLocalized('Frequently Asked Questions'),
      subheading: emptyLocalized('Answer common customer questions clearly.'),
      body: emptyLocalized(''),
      ctaLabel: emptyLocalized(''),
      ctaHref: '',
      secondaryCtaLabel: emptyLocalized(''),
      secondaryCtaHref: '',
      imageUrl: '',
      items: [
        {
          id: uid('item'),
          title: emptyLocalized('Write your question here?'),
          description: emptyLocalized('Write a clear, helpful answer here.'),
        },
      ],
    };
  }

  return {
    id: uid('sec'),
    type: 'rich-text',
    visible: true,
    placement: 'after',
    background: 'white',
    heading: emptyLocalized('New Content Section'),
    subheading: emptyLocalized('Optional short subtitle'),
    body: emptyLocalized('Write your paragraph here.\n\nLeave a blank line to start a new paragraph.'),
    ctaLabel: emptyLocalized(''),
    ctaHref: '#enquiry',
    secondaryCtaLabel: emptyLocalized(''),
    secondaryCtaHref: '',
    imageUrl: '',
    items: [],
  };
}

export const SectionEditorPanel: React.FC<SectionEditorPanelProps> = ({
  page,
  lang,
  onChangeSections,
  onToggleBuiltInSection,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(page.sections[0]?.id || null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const builtInList = page.isBuiltIn
    ? BUILT_IN_SECTIONS_MAP[page.slug as BuiltInSlug] || []
    : [];

  const updateSection = (id: string, updater: (sec: CmsSection) => CmsSection) => {
    onChangeSections(page.sections.map((s) => (s.id === id ? updater(s) : s)));
  };

  const handleAddSection = (type: SectionType) => {
    const next = createBlankSection(type);
    onChangeSections([...page.sections, next]);
    setExpandedId(next.id);
    setPickerOpen(false);
  };

  const handleRemoveSection = (id: string) => {
    onChangeSections(page.sections.filter((s) => s.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= page.sections.length) return;
    const copy = [...page.sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChangeSections(copy);
  };

  const handleDuplicate = (sec: CmsSection) => {
    const clone: CmsSection = {
      ...JSON.parse(JSON.stringify(sec)),
      id: uid('sec'),
    };
    clone.items = clone.items.map((it) => ({ ...it, id: uid('item') }));
    onChangeSections([...page.sections, clone]);
    setExpandedId(clone.id);
  };

  const copySectionLangToAll = (sec: CmsSection) => {
    const fill = (loc: { gu: string; en: string; hi: string }) => {
      const val = loc[lang] || loc.en || loc.gu || loc.hi;
      return { gu: val, en: val, hi: val };
    };
    updateSection(sec.id, (cur) => ({
      ...cur,
      heading: fill(cur.heading),
      subheading: fill(cur.subheading),
      body: fill(cur.body),
      ctaLabel: fill(cur.ctaLabel),
      secondaryCtaLabel: fill(cur.secondaryCtaLabel),
      items: cur.items.map((it) => ({
        ...it,
        title: fill(it.title),
        description: fill(it.description),
      })),
    }));
  };

  const updateItem = (secId: string, itemId: string, updater: (item: CmsSectionItem) => CmsSectionItem) => {
    updateSection(secId, (sec) => ({
      ...sec,
      items: sec.items.map((it) => (it.id === itemId ? updater(it) : it)),
    }));
  };

  const addItem = (sec: CmsSection) => {
    const nextItem: CmsSectionItem = {
      id: uid('item'),
      value: sec.type === 'cards' ? String(sec.items.length + 1).padStart(2, '0') : sec.type === 'stats' ? '100%' : undefined,
      title: emptyLocalized(sec.type === 'faq' ? 'New Question?' : 'New Item'),
      description: emptyLocalized(sec.type === 'faq' ? 'Write the answer here.' : 'Add short supporting text.'),
    };
    updateSection(sec.id, (cur) => ({ ...cur, items: [...cur.items, nextItem] }));
  };

  const removeItem = (secId: string, itemId: string) => {
    updateSection(secId, (cur) => ({
      ...cur,
      items: cur.items.filter((it) => it.id !== itemId),
    }));
  };

  const sectionTypeLabel = (type: SectionType) =>
    SECTION_CATALOG.find((c) => c.type === type)?.label || type;

  return (
    <div className="space-y-6">
      {/* 1. Built-In Sections Toggle List (for built-in pages only) */}
      {page.isBuiltIn && builtInList.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Built-In Page Sections</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Turn any built-in section off to remove it from the live page, or switch it back on anytime.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
              {builtInList.length - page.hiddenBuiltInSections.length} / {builtInList.length} visible
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {builtInList.map((sec) => {
              const hidden = page.hiddenBuiltInSections.includes(sec.id);
              return (
                <div
                  key={sec.id}
                  className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 flex items-center gap-2">
                      <span className={hidden ? 'line-through text-slate-400' : ''}>{sec.label}</span>
                      <span className={`text-xs font-medium ${hidden ? 'text-slate-400' : 'text-emerald-700'}`}>
                        · {hidden ? 'Hidden' : 'Visible'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">{sec.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBuiltInSection(sec.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                      hidden
                        ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-700'
                    }`}
                  >
                    {hidden ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Show Section
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Remove / Hide
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Custom Visual Sections List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {page.isBuiltIn ? 'Added Custom Sections' : 'Page Sections'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {page.isBuiltIn
                ? 'Add new banners, announcements, feature grids, or FAQs above or below this page.'
                : 'Add, edit, reorder, or remove sections to build this page — no coding required.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPickerOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Section
          </button>
        </div>

        {/* Visual Section Block Picker */}
        {pickerOpen && (
          <div className="p-5 bg-slate-50 border-b border-slate-200">
            <div className="text-xs font-semibold text-slate-700 mb-3">
              Pick a section type to add:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {SECTION_CATALOG.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => handleAddSection(item.type)}
                  className="text-left p-3.5 rounded-lg bg-white border border-slate-200 hover:border-[#123b70] transition-colors cursor-pointer flex items-start gap-3"
                >
                  <div className="mt-0.5 shrink-0">{item.icon}</div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{item.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {page.sections.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              {page.isBuiltIn ? 'No extra custom sections added yet.' : 'This page has no sections yet.'}
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Click “Add Section” to insert a Hero Banner, Text Block, Feature Cards, Stats Strip, CTA Banner, or FAQ Accordion.
            </p>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#123b70] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add First Section
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {page.sections.map((sec, idx) => {
              const isOpen = expandedId === sec.id;
              const previewHeading =
                sec.heading[lang] || sec.heading.en || sec.heading.gu || sectionTypeLabel(sec.type);

              return (
                <div key={sec.id} className="bg-white">
                  {/* Section Summary Row */}
                  <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : sec.id)}
                      className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer bg-transparent border-0 p-0"
                    >
                      <span className="font-mono tabular-nums text-xs text-slate-400 w-5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {previewHeading}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <span>{sectionTypeLabel(sec.type)}</span>
                          <span aria-hidden="true">·</span>
                          <span className={sec.visible ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                            {sec.visible ? 'Visible' : 'Hidden'}
                          </span>
                          {page.isBuiltIn && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{sec.placement === 'before' ? 'Top of page' : 'Bottom of page'}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        title="Move section up"
                        className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === page.sections.length - 1}
                        title="Move section down"
                        className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSection(sec.id, (cur) => ({ ...cur, visible: !cur.visible }))}
                        title={sec.visible ? 'Hide section' : 'Show section'}
                        className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                      >
                        {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(sec)}
                        title="Duplicate section"
                        className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSection(sec.id)}
                        title="Remove section"
                        className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : sec.id)}
                        className="ml-1 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer"
                      >
                        {isOpen ? (
                          <>
                            Close <ChevronUp className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            Edit <ChevronDown className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Inline Section Editor */}
                  {isOpen && (
                    <div className="px-5 pb-5 pt-4 bg-slate-50/70 border-t border-slate-100 space-y-4">
                      {/* Controls row: style, placement, copy-to-all-langs */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="text-xs font-medium text-slate-600 flex items-center gap-2">
                            Background
                            <select
                              value={sec.background}
                              onChange={(e) =>
                                updateSection(sec.id, (cur) => ({
                                  ...cur,
                                  background: e.target.value as CmsSection['background'],
                                }))
                              }
                              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-800"
                            >
                              <option value="white">White</option>
                              <option value="light">Soft Light Gray</option>
                              <option value="navy">Riseion Navy Blue</option>
                              <option value="green">Solar Emerald Green</option>
                            </select>
                          </label>

                          {page.isBuiltIn && (
                            <label className="text-xs font-medium text-slate-600 flex items-center gap-2">
                              Position
                              <select
                                value={sec.placement}
                                onChange={(e) =>
                                  updateSection(sec.id, (cur) => ({
                                    ...cur,
                                    placement: e.target.value === 'before' ? 'before' : 'after',
                                  }))
                                }
                                className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-800"
                              >
                                <option value="before">Above Built-In Content</option>
                                <option value="after">Below Built-In Content</option>
                              </select>
                            </label>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => copySectionLangToAll(sec)}
                          className="text-xs font-medium text-[#123b70] hover:underline cursor-pointer bg-transparent border-0"
                        >
                          Copy {lang.toUpperCase()} text to all 3 languages
                        </button>
                      </div>

                      {/* Heading & Subheading */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Section Heading ({lang.toUpperCase()})
                          </label>
                          <input
                            type="text"
                            value={sec.heading[lang]}
                            onChange={(e) =>
                              updateSection(sec.id, (cur) => ({
                                ...cur,
                                heading: { ...cur.heading, [lang]: e.target.value },
                              }))
                            }
                            placeholder="Enter section headline..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Subtitle / Intro Line ({lang.toUpperCase()})
                          </label>
                          <input
                            type="text"
                            value={sec.subheading[lang]}
                            onChange={(e) =>
                              updateSection(sec.id, (cur) => ({
                                ...cur,
                                subheading: { ...cur.subheading, [lang]: e.target.value },
                              }))
                            }
                            placeholder="Optional short supporting line..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                          />
                        </div>
                      </div>

                      {/* Body text for hero / rich-text / cta-banner */}
                      {(sec.type === 'rich-text' || sec.type === 'hero' || sec.type === 'cta-banner') && (
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Paragraph Content ({lang.toUpperCase()}) — leave a blank line for a new paragraph
                          </label>
                          <textarea
                            rows={sec.type === 'rich-text' ? 5 : 2}
                            value={sec.body[lang]}
                            onChange={(e) =>
                              updateSection(sec.id, (cur) => ({
                                ...cur,
                                body: { ...cur.body, [lang]: e.target.value },
                              }))
                            }
                            placeholder="Write clear paragraphs for visitors..."
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                          />
                        </div>
                      )}

                      {/* Optional Image URL for rich-text & cta-banner */}
                      {(sec.type === 'rich-text' || sec.type === 'cta-banner') && (
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Optional Image URL (starts with / or https://)
                          </label>
                          <input
                            type="text"
                            value={sec.imageUrl}
                            onChange={(e) =>
                              updateSection(sec.id, (cur) => ({ ...cur, imageUrl: e.target.value }))
                            }
                            placeholder="/src/assets/images/solar_residential_gujarat_1795602726428.jpg"
                            className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                          />
                        </div>
                      )}

                      {/* CTA Buttons for hero / rich-text / cta-banner */}
                      {(sec.type === 'hero' || sec.type === 'rich-text' || sec.type === 'cta-banner') && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-slate-200/80">
                          <div className="space-y-2">
                            <label className="block text-xs font-medium text-slate-700">
                              Primary Button Text ({lang.toUpperCase()})
                            </label>
                            <input
                              type="text"
                              value={sec.ctaLabel[lang]}
                              onChange={(e) =>
                                updateSection(sec.id, (cur) => ({
                                  ...cur,
                                  ctaLabel: { ...cur.ctaLabel, [lang]: e.target.value },
                                }))
                              }
                              placeholder="e.g. Book Free Site Visit"
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                            />
                            <input
                              type="text"
                              value={sec.ctaHref}
                              onChange={(e) =>
                                updateSection(sec.id, (cur) => ({ ...cur, ctaHref: e.target.value }))
                              }
                              placeholder="#enquiry (opens form) or /calculator"
                              className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="block text-xs font-medium text-slate-700">
                              Secondary Button Text ({lang.toUpperCase()}) — optional
                            </label>
                            <input
                              type="text"
                              value={sec.secondaryCtaLabel[lang]}
                              onChange={(e) =>
                                updateSection(sec.id, (cur) => ({
                                  ...cur,
                                  secondaryCtaLabel: { ...cur.secondaryCtaLabel, [lang]: e.target.value },
                                }))
                              }
                              placeholder="e.g. View Subsidy Guide"
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                            />
                            <input
                              type="text"
                              value={sec.secondaryCtaHref}
                              onChange={(e) =>
                                updateSection(sec.id, (cur) => ({ ...cur, secondaryCtaHref: e.target.value }))
                              }
                              placeholder="/subsidy-patan or https://..."
                              className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                            />
                          </div>
                        </div>
                      )}

                      {/* Repeating items editor for cards / stats / faq */}
                      {(sec.type === 'cards' || sec.type === 'stats' || sec.type === 'faq') && (
                        <div className="pt-2 border-t border-slate-200/80 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-700">
                              {sec.type === 'faq'
                                ? 'Questions & Answers'
                                : sec.type === 'stats'
                                  ? 'Stat Metrics'
                                  : 'Feature Cards'}
                            </span>
                            <button
                              type="button"
                              onClick={() => addItem(sec)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#123b70] bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Add Item
                            </button>
                          </div>

                          <div className="space-y-2.5">
                            {sec.items.map((item, itemIdx) => (
                              <div
                                key={item.id}
                                className="p-3.5 bg-white rounded-lg border border-slate-200 space-y-2.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-mono text-slate-400">
                                    #{itemIdx + 1}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => removeItem(sec.id, item.id)}
                                    className="text-xs text-slate-500 hover:text-red-600 inline-flex items-center gap-1 cursor-pointer bg-transparent border-0"
                                  >
                                    <Trash2 className="w-3 h-3" /> Remove
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                  {(sec.type === 'stats' || sec.type === 'cards') && (
                                    <div>
                                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                        {sec.type === 'stats' ? 'Big Number (e.g. 25 Yr)' : 'Number / Tag (e.g. 01)'}
                                      </label>
                                      <input
                                        type="text"
                                        value={item.value || ''}
                                        onChange={(e) =>
                                          updateItem(sec.id, item.id, (cur) => ({ ...cur, value: e.target.value }))
                                        }
                                        className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md"
                                      />
                                    </div>
                                  )}

                                  <div className={sec.type === 'faq' ? 'sm:col-span-3' : 'sm:col-span-2'}>
                                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                      {sec.type === 'faq'
                                        ? `Question (${lang.toUpperCase()})`
                                        : sec.type === 'stats'
                                          ? `Short Title (${lang.toUpperCase()})`
                                          : `Card Title (${lang.toUpperCase()})`}
                                    </label>
                                    <input
                                      type="text"
                                      value={item.title[lang]}
                                      onChange={(e) =>
                                        updateItem(sec.id, item.id, (cur) => ({
                                          ...cur,
                                          title: { ...cur.title, [lang]: e.target.value },
                                        }))
                                      }
                                      className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                                    {sec.type === 'faq'
                                      ? `Answer (${lang.toUpperCase()})`
                                      : `Description (${lang.toUpperCase()})`}
                                  </label>
                                  <textarea
                                    rows={2}
                                    value={item.description[lang]}
                                    onChange={(e) =>
                                      updateItem(sec.id, item.id, (cur) => ({
                                        ...cur,
                                        description: { ...cur.description, [lang]: e.target.value },
                                      }))
                                    }
                                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
