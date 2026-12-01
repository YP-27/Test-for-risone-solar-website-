import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  BUILT_IN_SLUGS,
  createDefaultCmsState,
  isSafeHref,
  isSafeImageUrl,
  sanitizeSlug,
  validateCustomSlug,
  type CmsPage,
  type CmsSection,
  type CmsSectionItem,
  type CmsState,
  type LocalizedSeo,
  type LocalizedString,
  type SectionType,
} from '../src/types/cms.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CMS_FILE = path.join(DATA_DIR, 'cms.json');
const VALID_SECTION_TYPES = new Set<SectionType>(['hero', 'rich-text', 'cards', 'stats', 'cta-banner', 'faq']);
const VALID_BACKGROUNDS = new Set<CmsSection['background']>(['white', 'light', 'navy', 'green']);

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function cleanSingleLine(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function cleanMultiLine(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeLocalized(raw: unknown, maxLen: number, multiline = false): LocalizedString {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const fn = multiline ? cleanMultiLine : cleanSingleLine;
  return {
    gu: fn(src.gu, maxLen),
    en: fn(src.en, maxLen),
    hi: fn(src.hi, maxLen),
  };
}

function sanitizeSeo(raw: unknown, fallback?: LocalizedSeo): LocalizedSeo {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, Record<string, unknown>>;
  const out = {} as LocalizedSeo;
  for (const lang of ['gu', 'en', 'hi'] as const) {
    const entry = src[lang] || {};
    const fb = fallback?.[lang];
    const robotsRaw = typeof entry.robots === 'string' ? entry.robots.trim() : fb?.robots || 'index, follow';
    out[lang] = {
      title: cleanSingleLine(entry.title ?? fb?.title ?? '', 120),
      description: cleanSingleLine(entry.description ?? fb?.description ?? '', 300),
      keywords: cleanSingleLine(entry.keywords ?? fb?.keywords ?? '', 400),
      robots: robotsRaw === 'noindex, nofollow' ? 'noindex, nofollow' : 'index, follow',
    };
  }
  return out;
}

function sanitizeSectionItem(raw: unknown): CmsSectionItem {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const id = cleanSingleLine(src.id, 64) || `item-${crypto.randomBytes(4).toString('hex')}`;
  return {
    id,
    title: sanitizeLocalized(src.title, 200),
    description: sanitizeLocalized(src.description, 1500, true),
    value: cleanSingleLine(src.value, 40) || undefined,
  };
}

function sanitizeSection(raw: unknown): CmsSection | null {
  if (!raw || typeof raw !== 'object') return null;
  const src = raw as Record<string, unknown>;
  const type = VALID_SECTION_TYPES.has(src.type as SectionType) ? (src.type as SectionType) : 'rich-text';
  const background = VALID_BACKGROUNDS.has(src.background as CmsSection['background'])
    ? (src.background as CmsSection['background'])
    : 'white';
  const placement = src.placement === 'before' ? 'before' : 'after';

  const ctaHrefRaw = cleanSingleLine(src.ctaHref, 260);
  const secondaryCtaHrefRaw = cleanSingleLine(src.secondaryCtaHref, 260);
  const imageUrlRaw = cleanSingleLine(src.imageUrl, 320);

  const itemsRaw = Array.isArray(src.items) ? src.items.slice(0, 24) : [];

  return {
    id: cleanSingleLine(src.id, 64) || `sec-${crypto.randomBytes(4).toString('hex')}`,
    type,
    visible: src.visible !== false,
    placement,
    background,
    heading: sanitizeLocalized(src.heading, 240),
    subheading: sanitizeLocalized(src.subheading, 400),
    body: sanitizeLocalized(src.body, 5000, true),
    ctaLabel: sanitizeLocalized(src.ctaLabel, 80),
    ctaHref: isSafeHref(ctaHrefRaw) ? ctaHrefRaw : '',
    secondaryCtaLabel: sanitizeLocalized(src.secondaryCtaLabel, 80),
    secondaryCtaHref: isSafeHref(secondaryCtaHrefRaw) ? secondaryCtaHrefRaw : '',
    imageUrl: isSafeImageUrl(imageUrlRaw) ? imageUrlRaw : '',
    items: itemsRaw.map(sanitizeSectionItem),
  };
}

function mergeWithBuiltInDefaults(state: CmsState): CmsState {
  const defaults = createDefaultCmsState();
  const bySlug = new Map<string, CmsPage>();
  for (const page of state.pages) {
    if (page && typeof page.slug === 'string') {
      bySlug.set(page.slug, page);
    }
  }

  // Ensure every built-in page always exists in the registry
  const mergedPages: CmsPage[] = [];
  for (const defPage of defaults.pages) {
    const existing = bySlug.get(defPage.slug);
    if (existing) {
      mergedPages.push({
        ...defPage,
        ...existing,
        isBuiltIn: true,
        slug: defPage.slug,
        seo: sanitizeSeo(existing.seo, defPage.seo),
        navLabel: sanitizeLocalized(existing.navLabel ?? defPage.navLabel, 80),
        hiddenBuiltInSections: Array.isArray(existing.hiddenBuiltInSections)
          ? existing.hiddenBuiltInSections.filter((s): s is string => typeof s === 'string').slice(0, 30)
          : [],
        sections: Array.isArray(existing.sections)
          ? existing.sections.map(sanitizeSection).filter((s): s is CmsSection => s !== null).slice(0, 40)
          : [],
      });
      bySlug.delete(defPage.slug);
    } else {
      mergedPages.push(defPage);
    }
  }

  // Append custom pages in order
  for (const page of bySlug.values()) {
    const slug = sanitizeSlug(page.slug);
    const check = validateCustomSlug(slug);
    if (!check.valid) continue;
    mergedPages.push({
      id: cleanSingleLine(page.id, 64) || `page-${crypto.randomBytes(4).toString('hex')}`,
      slug,
      isBuiltIn: false,
      published: page.published !== false,
      showInHeader: Boolean(page.showInHeader),
      showInFooter: page.showInFooter !== false,
      navLabel: sanitizeLocalized(page.navLabel, 80),
      seo: sanitizeSeo(page.seo),
      hiddenBuiltInSections: [],
      sections: Array.isArray(page.sections)
        ? page.sections.map(sanitizeSection).filter((s): s is CmsSection => s !== null).slice(0, 40)
        : [],
      updatedAt: typeof page.updatedAt === 'string' ? page.updatedAt : new Date().toISOString(),
    });
  }

  return {
    version: 1,
    updatedAt: state.updatedAt || new Date().toISOString(),
    pages: mergedPages,
  };
}

function writeCmsState(state: CmsState): void {
  ensureDataDir();
  const tempFile = `${CMS_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tempFile, CMS_FILE);
}

export function readCmsState(): CmsState {
  ensureDataDir();
  if (!fs.existsSync(CMS_FILE)) {
    const initial = createDefaultCmsState();
    writeCmsState(initial);
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(CMS_FILE, 'utf8')) as Partial<CmsState>;
    if (!parsed || !Array.isArray(parsed.pages)) {
      const initial = createDefaultCmsState();
      writeCmsState(initial);
      return initial;
    }
    return mergeWithBuiltInDefaults({
      version: 1,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      pages: parsed.pages as CmsPage[],
    });
  } catch {
    return createDefaultCmsState();
  }
}

export function getPublicCmsState(): CmsState {
  const full = readCmsState();
  return {
    ...full,
    pages: full.pages.filter((page) => page.published),
  };
}

export function findCmsPageBySlug(slug: string, includeDrafts = false): CmsPage | undefined {
  const state = includeDrafts ? readCmsState() : getPublicCmsState();
  return state.pages.find((p) => p.slug === slug);
}

export interface CreatePageInput {
  slug: string;
  navLabel: LocalizedString;
  published?: boolean;
  showInHeader?: boolean;
  showInFooter?: boolean;
  seo?: Partial<LocalizedSeo>;
  sections?: CmsSection[];
}

export function createCmsPage(input: CreatePageInput): { ok: true; page: CmsPage } | { ok: false; error: string } {
  const slug = sanitizeSlug(input.slug || '');
  const validation = validateCustomSlug(slug);
  if (!validation.valid) {
    return { ok: false, error: validation.error || 'Invalid URL slug.' };
  }

  const state = readCmsState();
  if (state.pages.some((p) => p.slug === slug)) {
    return { ok: false, error: `A page with the URL "/${slug}" already exists.` };
  }

  const navLabel = sanitizeLocalized(input.navLabel, 80);
  if (!navLabel.en && !navLabel.gu && !navLabel.hi) {
    return { ok: false, error: 'Please enter a page name.' };
  }
  const fallbackLabel = navLabel.en || navLabel.gu || navLabel.hi;
  const filledNavLabel: LocalizedString = {
    gu: navLabel.gu || fallbackLabel,
    en: navLabel.en || fallbackLabel,
    hi: navLabel.hi || fallbackLabel,
  };

  const defaultSeo: LocalizedSeo = {
    gu: {
      title: `${filledNavLabel.gu} | Riseion Solar`,
      description: `${filledNavLabel.gu} — પાટણ અને ઉત્તર ગુજરાત (UGVCL) માં Riseion Solar દ્વારા વિશ્વસનીય સોલાર સેવા.`,
      keywords: `${filledNavLabel.gu}, પાટણ સોલાર, Riseion Solar`,
      robots: 'index, follow',
    },
    en: {
      title: `${filledNavLabel.en} | Riseion Solar Patan`,
      description: `${filledNavLabel.en} by Riseion Solar in Patan & North Gujarat (UGVCL). Rooftop solar, subsidy assistance, and free site visits.`,
      keywords: `${filledNavLabel.en}, Patan solar, Riseion Solar`,
      robots: 'index, follow',
    },
    hi: {
      title: `${filledNavLabel.hi} | Riseion Solar पाटन`,
      description: `${filledNavLabel.hi} — पाटन और उत्तर गुजरात (UGVCL) में Riseion Solar द्वारा विश्वसनीय सोलर समाधान।`,
      keywords: `${filledNavLabel.hi}, पाटन सोलर, Riseion Solar`,
      robots: 'index, follow',
    },
  };

  const now = new Date().toISOString();
  const page: CmsPage = {
    id: `page-${crypto.randomBytes(5).toString('hex')}`,
    slug,
    isBuiltIn: false,
    published: input.published !== false,
    showInHeader: Boolean(input.showInHeader),
    showInFooter: input.showInFooter !== false,
    navLabel: filledNavLabel,
    seo: sanitizeSeo(input.seo, defaultSeo),
    hiddenBuiltInSections: [],
    sections: Array.isArray(input.sections)
      ? input.sections.map(sanitizeSection).filter((s): s is CmsSection => s !== null).slice(0, 40)
      : [],
    updatedAt: now,
  };

  state.pages.push(page);
  state.updatedAt = now;
  writeCmsState(state);
  return { ok: true, page };
}

export interface UpdatePageInput {
  newSlug?: string;
  navLabel?: LocalizedString;
  published?: boolean;
  showInHeader?: boolean;
  showInFooter?: boolean;
  seo?: LocalizedSeo;
  hiddenBuiltInSections?: string[];
  sections?: CmsSection[];
}

export function updateCmsPage(
  currentSlug: string,
  patch: UpdatePageInput
): { ok: true; page: CmsPage } | { ok: false; error: string } {
  const state = readCmsState();
  const idx = state.pages.findIndex((p) => p.slug === currentSlug);
  if (idx === -1) {
    return { ok: false, error: 'Page not found.' };
  }

  const existing = state.pages[idx];
  let nextSlug = existing.slug;

  // Custom pages may rename their URL slug
  if (!existing.isBuiltIn && typeof patch.newSlug === 'string' && patch.newSlug.trim() !== existing.slug) {
    const candidate = sanitizeSlug(patch.newSlug);
    const check = validateCustomSlug(candidate);
    if (!check.valid) {
      return { ok: false, error: check.error || 'Invalid URL slug.' };
    }
    if (state.pages.some((p, i) => i !== idx && p.slug === candidate)) {
      return { ok: false, error: `Another page already uses "/${candidate}".` };
    }
    nextSlug = candidate;
  }

  const nextPublished = existing.slug === 'home' ? true : patch.published !== undefined ? Boolean(patch.published) : existing.published;
  const nextNavLabel = patch.navLabel ? sanitizeLocalized(patch.navLabel, 80) : existing.navLabel;
  const fallbackNav = nextNavLabel.en || nextNavLabel.gu || nextNavLabel.hi || existing.slug;

  const updated: CmsPage = {
    ...existing,
    slug: nextSlug,
    published: nextPublished,
    showInHeader: patch.showInHeader !== undefined ? Boolean(patch.showInHeader) : existing.showInHeader,
    showInFooter: patch.showInFooter !== undefined ? Boolean(patch.showInFooter) : existing.showInFooter,
    navLabel: {
      gu: nextNavLabel.gu || fallbackNav,
      en: nextNavLabel.en || fallbackNav,
      hi: nextNavLabel.hi || fallbackNav,
    },
    seo: patch.seo ? sanitizeSeo(patch.seo, existing.seo) : existing.seo,
    hiddenBuiltInSections:
      existing.isBuiltIn && Array.isArray(patch.hiddenBuiltInSections)
        ? patch.hiddenBuiltInSections.filter((s): s is string => typeof s === 'string').slice(0, 30)
        : existing.hiddenBuiltInSections,
    sections: Array.isArray(patch.sections)
      ? patch.sections.map(sanitizeSection).filter((s): s is CmsSection => s !== null).slice(0, 40)
      : existing.sections,
    updatedAt: new Date().toISOString(),
  };

  state.pages[idx] = updated;
  state.updatedAt = updated.updatedAt;
  writeCmsState(state);
  return { ok: true, page: updated };
}

export function deleteCmsPage(slug: string): { ok: true; action: 'deleted' | 'unpublished' } | { ok: false; error: string } {
  const state = readCmsState();
  const idx = state.pages.findIndex((p) => p.slug === slug);
  if (idx === -1) {
    return { ok: false, error: 'Page not found.' };
  }

  const page = state.pages[idx];
  if (page.slug === 'home') {
    return { ok: false, error: 'The Home page cannot be deleted. You can edit its SEO or hide individual sections instead.' };
  }

  if (page.isBuiltIn || (BUILT_IN_SLUGS as readonly string[]).includes(page.slug)) {
    // Built-in pages are safely unpublished and hidden from navigation so they can be restored anytime
    state.pages[idx] = {
      ...page,
      published: false,
      showInHeader: false,
      showInFooter: false,
      updatedAt: new Date().toISOString(),
    };
    state.updatedAt = state.pages[idx].updatedAt;
    writeCmsState(state);
    return { ok: true, action: 'unpublished' };
  }

  state.pages.splice(idx, 1);
  state.updatedAt = new Date().toISOString();
  writeCmsState(state);
  return { ok: true, action: 'deleted' };
}

export function resetBuiltInCmsDefaults(): CmsState {
  const current = readCmsState();
  const defaults = createDefaultCmsState();
  const customPages = current.pages.filter((p) => !p.isBuiltIn);
  const next: CmsState = {
    version: 1,
    updatedAt: new Date().toISOString(),
    pages: [...defaults.pages, ...customPages],
  };
  writeCmsState(next);
  return next;
}
