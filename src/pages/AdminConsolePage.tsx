import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  FilePlus2,
  FileText,
  Globe,
  Inbox,
  KeyRound,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  getLocalizedText,
  sanitizeSlug,
  validateCustomSlug,
  type CmsPage,
  type CmsSection,
  type CmsState,
  type Lang,
  type LocalizedSeo,
} from '../types/cms';
import { CreatePageModal } from '../components/admin/CreatePageModal';
import { SectionEditorPanel } from '../components/admin/SectionEditorPanel';
import { SeoManagerTab } from '../components/admin/SeoManagerTab';
import { SITE_CONFIG } from '../config/siteConfig';

type AdminTab = 'pages' | 'seo' | 'leads';

interface AdminEnquiry {
  id: string;
  createdAt: string;
  name: string;
  mobile: string;
  cityArea: string;
  address: string;
  projectType: string;
  monthlyBill?: number;
  estimatedKw?: number;
  message: string;
  status: 'new' | 'contacted' | 'site_visit' | 'quoted' | 'closed';
  notes: string;
}

interface AdminConsolePageProps {
  onNavigate: (path: string) => void;
  onCmsUpdated: (state: CmsState) => void;
}

export const AdminConsolePage: React.FC<AdminConsolePageProps> = ({
  onNavigate,
  onCmsUpdated,
}) => {
  // Auth state (token kept strictly in React memory — never localStorage/sessionStorage)
  const [authLoading, setAuthLoading] = useState(true);
  const [backendOffline, setBackendOffline] = useState(false);
  const [authSource, setAuthSource] = useState<'env' | 'claimed' | 'unclaimed'>('unclaimed');
  const [token, setToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Studio UI state
  const [activeTab, setActiveTab] = useState<AdminTab>('pages');
  const [editLang, setEditLang] = useState<Lang>('en');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cmsState, setCmsState] = useState<CmsState | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string>('home');
  const [draftPage, setDraftPage] = useState<CmsPage | null>(null);
  const [draftSlugInput, setDraftSlugInput] = useState('');
  const [dirty, setDirty] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [deleteConfirmSlug, setDeleteConfirmSlug] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [savingSeoSlug, setSavingSeoSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Leads state
  const [leads, setLeads] = useState<AdminEnquiry[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadStatusFilter, setLeadStatusFilter] = useState('all');
  const [leadSearch, setLeadSearch] = useState('');

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((cur) => (cur?.message === message ? null : cur));
    }, 4000);
  }, []);

  // Check admin auth status on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/status');
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) {
          if (active) setBackendOffline(true);
          return;
        }
        const data = (await res.json()) as { configured: boolean; source: 'env' | 'claimed' | 'unclaimed' };
        if (active) {
          setAuthSource(data.source);
        }
      } catch {
        if (active) setBackendOffline(true);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loadAdminCms = useCallback(
    async (bearer: string) => {
      const res = await fetch('/api/admin/cms', {
        headers: { Authorization: `Bearer ${bearer}` },
      });
      if (res.status === 401) {
        setToken(null);
        showToast('error', 'Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) throw new Error('Could not load website content.');
      const data = (await res.json()) as CmsState;
      setCmsState(data);
      onCmsUpdated({
        ...data,
        pages: data.pages.filter((p) => p.published),
      });
    },
    [onCmsUpdated, showToast]
  );

  const loadLeads = useCallback(
    async (bearer: string, status = leadStatusFilter, search = leadSearch) => {
      setLeadsLoading(true);
      try {
        const params = new URLSearchParams();
        if (status && status !== 'all') params.set('status', status);
        if (search.trim()) params.set('search', search.trim());
        const res = await fetch(`/api/admin/enquiries?${params.toString()}`, {
          headers: { Authorization: `Bearer ${bearer}` },
        });
        if (res.status === 401) {
          setToken(null);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { enquiries: AdminEnquiry[] };
          setLeads(data.enquiries || []);
        }
      } finally {
        setLeadsLoading(false);
      }
    },
    [leadSearch, leadStatusFilter]
  );

  // Sync draftPage whenever selectedSlug or cmsState updates
  useEffect(() => {
    if (!cmsState) return;
    const found = cmsState.pages.find((p) => p.slug === selectedSlug) || cmsState.pages[0];
    if (found) {
      setSelectedSlug(found.slug);
      setDraftPage(JSON.parse(JSON.stringify(found)) as CmsPage);
      setDraftSlugInput(found.slug);
      setDirty(false);
      setDeleteConfirmSlug(null);
    }
  }, [cmsState, selectedSlug]);

  // Load leads when switching to Leads tab
  useEffect(() => {
    if (token && activeTab === 'leads') {
      void loadLeads(token, leadStatusFilter, leadSearch);
    }
  }, [token, activeTab, leadStatusFilter, leadSearch, loadLeads]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authSource === 'unclaimed') {
      if (passcodeInput.trim().length < 8) {
        setAuthError('Choose a passcode with at least 8 characters.');
        return;
      }
      if (passcodeInput !== confirmPasscodeInput) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setAuthBusy(true);
    try {
      const endpoint = authSource === 'unclaimed' ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAuthSource(authSource === 'unclaimed' ? 'claimed' : authSource);
      setToken(data.token as string);
      await loadAdminCms(data.token as string);
    } catch {
      setAuthError('Could not reach the server. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSelectPage = (slug: string) => {
    setSelectedSlug(slug);
    setActiveTab('pages');
    setMobileNavOpen(false);
  };

  const updateDraft = (updater: (cur: CmsPage) => CmsPage) => {
    setDraftPage((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
  };

  const handleSaveCurrentPage = async () => {
    if (!token || !draftPage) return;

    const nextSlug = draftPage.isBuiltIn ? draftPage.slug : sanitizeSlug(draftSlugInput);
    if (!draftPage.isBuiltIn) {
      const check = validateCustomSlug(nextSlug);
      if (!check.valid) {
        showToast('error', check.error || 'Please enter a valid URL slug.');
        return;
      }
    }

    setBusyAction(true);
    try {
      const res = await fetch(`/api/admin/cms/pages/${encodeURIComponent(draftPage.slug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          newSlug: draftPage.isBuiltIn ? undefined : nextSlug,
          navLabel: draftPage.navLabel,
          published: draftPage.published,
          showInHeader: draftPage.showInHeader,
          showInFooter: draftPage.showInFooter,
          seo: draftPage.seo,
          hiddenBuiltInSections: draftPage.hiddenBuiltInSections,
          sections: draftPage.sections,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setToken(null);
        showToast('error', 'Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        showToast('error', data.error || 'Could not save changes.');
        return;
      }
      const nextState = data.state as CmsState;
      setCmsState(nextState);
      setSelectedSlug(data.page.slug);
      setDirty(false);
      onCmsUpdated({ ...nextState, pages: nextState.pages.filter((p) => p.published) });
      showToast('success', 'Changes saved and published live.');
    } catch {
      showToast('error', 'Network error while saving changes.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreatePage = async (payload: {
    slug: string;
    navLabel: { gu: string; en: string; hi: string };
    published: boolean;
    showInHeader: boolean;
    showInFooter: boolean;
    seo: LocalizedSeo;
    sections: CmsSection[];
  }): Promise<string | null> => {
    if (!token) return 'Please sign in again.';
    setBusyAction(true);
    try {
      const res = await fetch('/api/admin/cms/pages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return data.error || 'Could not create page.';
      }
      const nextState = data.state as CmsState;
      setCmsState(nextState);
      setSelectedSlug(data.page.slug);
      setActiveTab('pages');
      onCmsUpdated({ ...nextState, pages: nextState.pages.filter((p) => p.published) });
      showToast('success', `Page "/${data.page.slug}" created.`);
      return null;
    } catch {
      return 'Network error while creating page.';
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeletePage = async (slug: string) => {
    if (!token) return;
    setBusyAction(true);
    try {
      const res = await fetch(`/api/admin/cms/pages/${encodeURIComponent(slug)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Could not remove page.');
        return;
      }
      const nextState = data.state as CmsState;
      setCmsState(nextState);
      setDeleteConfirmSlug(null);
      if (data.action === 'deleted') {
        setSelectedSlug('home');
        showToast('success', `Page "/${slug}" permanently deleted.`);
      } else {
        showToast('success', `Built-in page "/${slug}" removed from live navigation (you can re-publish anytime).`);
      }
      onCmsUpdated({ ...nextState, pages: nextState.pages.filter((p) => p.published) });
    } catch {
      showToast('error', 'Network error while removing page.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveSeoFromTab = async (slug: string, nextSeo: LocalizedSeo) => {
    if (!token) return;
    setSavingSeoSlug(slug);
    try {
      const res = await fetch(`/api/admin/cms/pages/${encodeURIComponent(slug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ seo: nextSeo }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Could not save SEO metadata.');
        return;
      }
      const nextState = data.state as CmsState;
      setCmsState(nextState);
      onCmsUpdated({ ...nextState, pages: nextState.pages.filter((p) => p.published) });
      showToast('success', `SEO updated for "/${slug === 'home' ? editLang : `${editLang}/${slug}`}".`);
    } catch {
      showToast('error', 'Network error while saving SEO.');
    } finally {
      setSavingSeoSlug(null);
    }
  };

  const handleUpdateLeadStatus = async (id: string, status: AdminEnquiry['status']) => {
    if (!token) return;
    const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      showToast('success', 'Lead status updated.');
    }
  };

  const handleExportCsv = async () => {
    if (!token) return;
    const res = await fetch('/api/admin/enquiries/export.csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      showToast('error', 'Could not export CSV.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'riseion-solar-enquiries.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // ---------------------------------------------------------------------------
  // 1. AUTHENTICATION / FIRST-RUN SETUP SCREEN
  // ---------------------------------------------------------------------------
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={SITE_CONFIG.assets.logoColor}
              alt="Riseion Solar"
              className="h-8 w-auto"
            />
            <span className="text-sm font-semibold text-slate-800 whitespace-nowrap">
              Admin Studio
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/gu')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123b70] hover:underline cursor-pointer bg-transparent border-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-8 space-y-6">
            {authLoading ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Checking admin workspace...
              </div>
            ) : backendOffline ? (
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-amber-700" />
                </div>
                <h1 className="text-xl font-semibold text-slate-900">
                  Admin Console Requires Live Server
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  You are currently viewing a static build without the Node.js backend running. Open this app from your Node/Express hosting URL (or AI Studio preview) to create pages, edit sections, and update SEO live.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/gu')}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] cursor-pointer"
                >
                  Return to Website
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
                    <KeyRound className="w-5 h-5 text-[#123b70]" />
                  </div>
                  <h1 className="text-xl font-semibold text-slate-900">
                    {authSource === 'unclaimed' ? 'Set Up Your Admin Passcode' : 'Sign In to Admin Console'}
                  </h1>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {authSource === 'unclaimed'
                      ? 'First-time setup: create a secure passcode (8+ characters) to protect your website editor, SEO settings, and customer enquiries.'
                      : 'Enter your admin passcode to manage website pages, sections, SEO metadata, and customer enquiries.'}
                  </p>
                </div>

                {authError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {authSource === 'unclaimed' ? 'Create Admin Passcode' : 'Admin Passcode'}
                    </label>
                    <input
                      type="password"
                      autoFocus
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="Enter passcode (min 8 characters)"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                      required
                    />
                  </div>

                  {authSource === 'unclaimed' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Confirm Admin Passcode
                      </label>
                      <input
                        type="password"
                        value={confirmPasscodeInput}
                        onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                        placeholder="Re-enter passcode"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                        required
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full py-2.5 text-sm font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {authBusy
                      ? 'Please wait...'
                      : authSource === 'unclaimed'
                        ? 'Save Passcode & Open Console'
                        : 'Sign In'}
                  </button>
                </form>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Tip: You can also configure <code className="font-mono text-slate-600">ADMIN_PASSCODE</code> in server environment variables at any time.
                </p>
              </>
            )}
          </div>
        </main>

        <footer className="py-4 text-center text-xs text-slate-400">
          Riseion Solar Content &amp; SEO Studio · Patan, Gujarat
        </footer>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATED ADMIN CONSOLE WORKSPACE
  // ---------------------------------------------------------------------------
  const pages = cmsState?.pages || [];
  const activeUrlPath = draftPage
    ? draftPage.slug === 'home'
      ? `/${editLang}`
      : `/${editLang}/${draftPage.slug}`
    : `/${editLang}`;

  const draftTitleLen = draftPage?.seo?.[editLang]?.title.length || 0;
  const draftDescLen = draftPage?.seo?.[editLang]?.description.length || 0;

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900">
      {/* Left Sidebar (256px desktop, drawer on mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand lockup */}
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={SITE_CONFIG.assets.logoColor}
              alt="Riseion Solar"
              className="h-7 w-auto shrink-0"
            />
            <span className="text-xs font-semibold text-slate-700 truncate">Studio</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Console Navigation */}
        <div className="p-3 space-y-1 border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setActiveTab('pages');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'pages'
                ? 'bg-[#123b70] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <FileText className="w-4 h-4" /> Pages &amp; Sections
            </span>
            <span className="font-mono tabular-nums opacity-80">{pages.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('seo');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'seo'
                ? 'bg-[#123b70] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <Globe className="w-4 h-4" /> SEO Manager
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('leads');
              setMobileNavOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'leads'
                ? 'bg-[#123b70] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <Inbox className="w-4 h-4" /> Enquiries Inbox
            </span>
          </button>
        </div>

        {/* Quick Page Directory */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="px-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500">Website Pages</span>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#123b70] hover:underline cursor-pointer bg-transparent border-0"
            >
              <Plus className="w-3 h-3" /> New Page
            </button>
          </div>

          <div className="space-y-0.5">
            {pages.map((p) => {
              const selected = activeTab === 'pages' && selectedSlug === p.slug;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPage(p.slug)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-50 text-[#123b70]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-xs font-semibold truncate">
                    {getLocalizedText(p.navLabel, editLang) || p.slug}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                    {p.slug === 'home' ? `/${editLang}` : `/${p.slug}`} · {p.published ? 'Live' : 'Hidden'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Create Page CTA */}
        <div className="p-3 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold text-white bg-[#20a66a] rounded-lg hover:bg-[#147a4b] transition-colors cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" /> Create New Page
          </button>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs sm:text-sm text-slate-500 truncate">
              <span>Admin Studio</span>
              <span className="mx-1.5">/</span>
              <span className="font-semibold text-slate-900">
                {activeTab === 'pages'
                  ? draftPage
                    ? getLocalizedText(draftPage.navLabel, editLang) || draftPage.slug
                    : 'Pages & Sections'
                  : activeTab === 'seo'
                    ? 'SEO Manager'
                    : 'Enquiries Inbox'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Editing Language Segmented Control */}
            {activeTab !== 'leads' && (
              <div className="hidden sm:flex items-center gap-0.5 p-1 bg-slate-100 rounded-lg">
                {([
                  { code: 'gu' as const, label: 'ગુજરાતી' },
                  { code: 'en' as const, label: 'English' },
                  { code: 'hi' as const, label: 'हिन्दी' },
                ]).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setEditLang(item.code)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      editLang === item.code
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => onNavigate(activeUrlPath)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" /> View Live Site
            </button>

            <button
              type="button"
              onClick={() => {
                setToken(null);
                showToast('success', 'Signed out.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </header>

        {/* Mobile language selector bar */}
        {activeTab !== 'leads' && (
          <div className="sm:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Editing language:</span>
            <div className="flex items-center gap-1">
              {(['gu', 'en', 'hi'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setEditLang(code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    editLang === code ? 'bg-[#123b70] text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Floating Feedback Toast */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 max-w-sm">
            <div
              className={`px-4 py-3 rounded-lg border shadow-lg text-xs font-semibold flex items-center gap-2 ${
                toast.type === 'success'
                  ? 'bg-white border-emerald-200 text-emerald-800'
                  : 'bg-white border-red-200 text-red-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {/* Main Scrollable Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* =============================================================== */}
          {/* TAB 1: PAGES & SECTIONS EDITOR                                  */}
          {/* =============================================================== */}
          {activeTab === 'pages' && draftPage && (
            <>
              {/* Page Header + Primary Actions */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold text-slate-900">
                    {getLocalizedText(draftPage.navLabel, editLang) || draftPage.slug}
                  </h1>
                  <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[#123b70]">{activeUrlPath}</span>
                    <span aria-hidden="true">·</span>
                    <span>{draftPage.isBuiltIn ? 'Built-in page' : 'Custom page'}</span>
                    <span aria-hidden="true">·</span>
                    <span className={draftPage.published ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                      {draftPage.published ? 'Published (Live)' : 'Hidden / Draft'}
                    </span>
                    {dirty && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-semibold">Unsaved changes</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate(activeUrlPath)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Preview Page
                  </button>

                  {draftPage.slug !== 'home' && (
                    deleteConfirmSlug === draftPage.slug ? (
                      <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                        <span className="text-xs font-medium text-red-700">
                          {draftPage.isBuiltIn ? 'Hide from live site?' : 'Delete permanently?'}
                        </span>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => handleDeletePage(draftPage.slug)}
                          className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmSlug(null)}
                          className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer bg-transparent border-0"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmSlug(draftPage.slug)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> {draftPage.isBuiltIn ? 'Remove from Site' : 'Delete Page'}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={busyAction || !dirty}
                    onClick={handleSaveCurrentPage}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {busyAction ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>

              {/* Page Settings + URL & Navigation */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-sm font-semibold text-slate-900">Page Settings &amp; URL</h2>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((cur) => {
                        const val = cur.navLabel[editLang] || cur.navLabel.en || cur.navLabel.gu;
                        return { ...cur, navLabel: { gu: val, en: val, hi: val } };
                      })
                    }
                    className="text-xs font-medium text-[#123b70] hover:underline cursor-pointer bg-transparent border-0"
                  >
                    Copy page name to all 3 languages
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Menu / Page Name ({editLang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={draftPage.navLabel[editLang]}
                      onChange={(e) =>
                        updateDraft((cur) => ({
                          ...cur,
                          navLabel: { ...cur.navLabel, [editLang]: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      URL Path {draftPage.isBuiltIn ? '(Built-in URL)' : '(Editable)'}
                    </label>
                    <div className="flex items-center rounded-lg border border-slate-300 overflow-hidden bg-slate-50">
                      <span className="px-2.5 py-2 text-xs font-mono text-slate-500 border-r border-slate-200">
                        /{editLang}/
                      </span>
                      <input
                        type="text"
                        disabled={draftPage.isBuiltIn}
                        value={draftPage.slug === 'home' ? '' : draftSlugInput}
                        onChange={(e) => {
                          setDraftSlugInput(e.target.value);
                          setDirty(true);
                        }}
                        placeholder={draftPage.slug === 'home' ? '(homepage root)' : 'custom-url-slug'}
                        className="w-full px-3 py-2 text-sm font-mono bg-white disabled:bg-slate-50 disabled:text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-1 text-xs text-slate-700">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={draftPage.slug === 'home'}
                      checked={draftPage.published}
                      onChange={(e) => updateDraft((cur) => ({ ...cur, published: e.target.checked }))}
                    />
                    <span className="font-medium">Published (Live on Website)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draftPage.showInHeader}
                      onChange={(e) => updateDraft((cur) => ({ ...cur, showInHeader: e.target.checked }))}
                    />
                    <span className="font-medium">Show in Top Navigation Menu</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draftPage.showInFooter}
                      onChange={(e) => updateDraft((cur) => ({ ...cur, showInFooter: e.target.checked }))}
                    />
                    <span className="font-medium">Show in Footer Quick Links</span>
                  </label>
                </div>
              </div>

              {/* Inline Page SEO Metadata Card */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Page SEO — Meta Title, Description &amp; Keywords ({editLang.toUpperCase()})
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Controls how Google, WhatsApp previews, and AI search engines see this page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('seo')}
                    className="text-xs font-medium text-[#123b70] hover:underline cursor-pointer bg-transparent border-0 whitespace-nowrap"
                  >
                    Open Full SEO Manager →
                  </button>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label className="font-medium text-slate-700">Meta Title</label>
                      <span
                        className={`font-mono tabular-nums font-semibold ${
                          draftTitleLen > 0 && draftTitleLen < 60 ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {draftTitleLen} / 60 · {draftTitleLen > 0 && draftTitleLen < 60 ? 'Good' : 'Check length'}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={draftPage.seo[editLang].title}
                      onChange={(e) =>
                        updateDraft((cur) => ({
                          ...cur,
                          seo: {
                            ...cur.seo,
                            [editLang]: { ...cur.seo[editLang], title: e.target.value },
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label className="font-medium text-slate-700">Meta Description</label>
                      <span
                        className={`font-mono tabular-nums font-semibold ${
                          draftDescLen > 0 && draftDescLen < 160 ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {draftDescLen} / 160 · {draftDescLen > 0 && draftDescLen < 160 ? 'Good' : 'Check length'}
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      value={draftPage.seo[editLang].description}
                      onChange={(e) =>
                        updateDraft((cur) => ({
                          ...cur,
                          seo: {
                            ...cur.seo,
                            [editLang]: { ...cur.seo[editLang], description: e.target.value },
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Meta Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={draftPage.seo[editLang].keywords}
                      onChange={(e) =>
                        updateDraft((cur) => ({
                          ...cur,
                          seo: {
                            ...cur.seo,
                            [editLang]: { ...cur.seo[editLang], keywords: e.target.value },
                          },
                        }))
                      }
                      placeholder="solar panel Patan, UGVCL solar subsidy, Riseion Solar"
                      className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#123b70]"
                    />
                  </div>
                </div>
              </div>

              {/* Section Builder (Built-in Toggles + Custom Visual Sections) */}
              <SectionEditorPanel
                page={draftPage}
                lang={editLang}
                onChangeSections={(nextSections) =>
                  updateDraft((cur) => ({ ...cur, sections: nextSections }))
                }
                onToggleBuiltInSection={(sectionId) =>
                  updateDraft((cur) => {
                    const exists = cur.hiddenBuiltInSections.includes(sectionId);
                    return {
                      ...cur,
                      hiddenBuiltInSections: exists
                        ? cur.hiddenBuiltInSections.filter((id) => id !== sectionId)
                        : [...cur.hiddenBuiltInSections, sectionId],
                    };
                  })
                }
              />

              {/* Bottom Sticky-Feeling Save Reminder Bar when dirty */}
              {dirty && (
                <div className="bg-white rounded-xl border border-slate-300 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                  <span className="text-xs font-medium text-slate-700">
                    You have unsaved changes on <strong>{getLocalizedText(draftPage.navLabel, editLang) || draftPage.slug}</strong>.
                  </span>
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={handleSaveCurrentPage}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Save &amp; Publish Changes
                  </button>
                </div>
              )}
            </>
          )}

          {/* =============================================================== */}
          {/* TAB 2: DEDICATED SEO MANAGER                                    */}
          {/* =============================================================== */}
          {activeTab === 'seo' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold text-slate-900">SEO Manager</h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update Meta Title, Meta Description, Meta Keywords, and Google indexing for every page in Gujarati, English, and Hindi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Page with URL
                </button>
              </div>

              <SeoManagerTab
                pages={pages}
                lang={editLang}
                savingSlug={savingSeoSlug}
                onSaveSeo={handleSaveSeoFromTab}
                onOpenPageUrl={onNavigate}
              />
            </>
          )}

          {/* =============================================================== */}
          {/* TAB 3: ENQUIRIES / LEADS INBOX                                  */}
          {/* =============================================================== */}
          {activeTab === 'leads' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold text-slate-900">Customer Solar Enquiries</h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Track incoming Patan &amp; North Gujarat leads submitted through your website forms.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => token && void loadLeads(token)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#123b70] rounded-lg hover:bg-[#09264b] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download CSV
                  </button>
                </div>
              </div>

              {/* Search & Status Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search name, phone, area, or ID..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#123b70]"
                  />
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  {(['all', 'new', 'contacted', 'site_visit', 'quoted', 'closed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setLeadStatusFilter(st)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                        leadStatusFilter === st
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st === 'all' ? 'All' : st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Leads Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {leadsLoading ? (
                  <div className="p-8 text-center text-sm text-slate-500">Loading enquiries...</div>
                ) : leads.length === 0 ? (
                  <div className="p-10 text-center space-y-1">
                    <p className="text-sm font-medium text-slate-700">No solar enquiries found yet.</p>
                    <p className="text-xs text-slate-500">
                      When visitors submit the Contact or Calculator enquiry form, their details appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Area &amp; Type</th>
                          <th className="py-3 px-4 text-right">Bill / Est. kW</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {leads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900">{lead.name}</div>
                              <div className="text-xs font-mono text-slate-500">{lead.mobile}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-slate-800">{lead.cityArea}</div>
                              <div className="text-xs text-slate-500">{lead.projectType} · {lead.address}</div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700">
                              {lead.monthlyBill ? `₹${lead.monthlyBill.toLocaleString('en-IN')}` : '—'}
                              {lead.estimatedKw ? ` / ${lead.estimatedKw} kW` : ''}
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={lead.status}
                                onChange={(e) =>
                                  void handleUpdateLeadStatus(
                                    lead.id,
                                    e.target.value as AdminEnquiry['status']
                                  )
                                }
                                className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded-md"
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="site_visit">Site Visit</option>
                                <option value="quoted">Quoted</option>
                                <option value="closed">Closed</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-500">
                              {lead.createdAt.slice(0, 10)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Create New Page Modal */}
      <CreatePageModal
        open={createOpen}
        existingSlugs={pages.map((p) => p.slug)}
        busy={busyAction}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreatePage}
      />
    </div>
  );
};
