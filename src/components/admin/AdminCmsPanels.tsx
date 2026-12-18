import React, { useState, useEffect } from 'react';
import {
  Plus,
  Save,
  Trash2,
  ExternalLink,
  Globe,
  CheckCircle2,
  Shield,
  Clock,
  FileCode2,
  Star,
  AlertCircle,
} from 'lucide-react';
import { siteConfig } from '../../config/site';
import {
  PortfolioProjectRow,
  SiteCmsRow,
  AuditLogRow,
  savePortfolioProject,
  deletePortfolioProject,
  upsertSiteCms,
} from '../../lib/adminApi';

const inputCls =
  'w-full border border-[#1A1D24]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1D24] placeholder-[#8A8F99] focus:border-[#B68D40] focus:outline-none transition-colors';
const labelCls = 'block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5F6B] mb-1.5';
const primaryBtnCls =
  'inline-flex items-center justify-center gap-2 bg-[#1A1D24] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F5F0] hover:bg-[#9A742F] transition-colors disabled:opacity-50 cursor-pointer';
const secondaryBtnCls =
  'inline-flex items-center justify-center gap-2 border border-[#1A1D24]/20 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1A1D24] hover:border-[#B68D40] hover:text-[#9A742F] transition-colors cursor-pointer';

function formatDateShort(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

/* ============================================================================
   1. PORTFOLIO CMS PANEL (LuxevaCare-style Split Editor)
   ============================================================================ */
interface PortfolioCmsProps {
  projects: PortfolioProjectRow[];
  actorEmail: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export const PortfolioCmsPanel: React.FC<PortfolioCmsProps> = ({
  projects,
  actorEmail,
  onRefresh,
  onNotify,
}) => {
  const [selectedId, setSelectedId] = useState<string | 'new'>(projects[0]?.id || 'new');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    id: '' as string | undefined,
    name: '',
    slug: '',
    domain: '',
    url: '',
    category: '',
    industry: '',
    location: 'Bengaluru, Karnataka',
    tagline: '',
    description: '',
    highlightsText: '',
    deliverablesText: '',
    accent_color: '#10B981',
    status: 'published' as 'published' | 'draft',
    featured: true,
    sort_order: 0,
    seo_title: '',
    seo_description: '',
  });

  useEffect(() => {
    if (selectedId === 'new') {
      setForm({
        id: undefined,
        name: '',
        slug: '',
        domain: '',
        url: 'https://',
        category: '',
        industry: '',
        location: 'Bengaluru, Karnataka',
        tagline: '',
        description: '',
        highlightsText: '',
        deliverablesText: 'Custom Website\nWhatsApp Integration\nLocal SEO',
        accent_color: '#10B981',
        status: 'published',
        featured: true,
        sort_order: projects.length + 1,
        seo_title: '',
        seo_description: '',
      });
      return;
    }

    const found = projects.find((p) => p.id === selectedId);
    if (found) {
      setForm({
        id: found.id,
        name: found.name,
        slug: found.slug,
        domain: found.domain,
        url: found.url,
        category: found.category,
        industry: found.industry,
        location: found.location,
        tagline: found.tagline,
        description: found.description,
        highlightsText: (found.highlights || []).join('\n'),
        deliverablesText: (found.deliverables || []).join('\n'),
        accent_color: found.accent_color || '#10B981',
        status: (found.status === 'draft' ? 'draft' : 'published'),
        featured: found.featured,
        sort_order: found.sort_order,
        seo_title: found.seo_title || '',
        seo_description: found.seo_description || '',
      });
    } else if (projects.length > 0) {
      setSelectedId(projects[0].id);
    }
  }, [selectedId, projects]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.domain.trim()) {
      onNotify('Project Title and Domain are required.', true);
      return;
    }
    setSaving(true);
    const cleanSlug =
      form.slug.trim() ||
      form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const cleanUrl = form.url.trim().startsWith('http')
      ? form.url.trim()
      : `https://${form.domain.trim()}`;

    const res = await savePortfolioProject(
      {
        id: form.id,
        name: form.name.trim(),
        slug: cleanSlug,
        domain: form.domain.trim(),
        url: cleanUrl,
        category: form.category.trim() || 'Business Website',
        industry: form.industry.trim() || 'Local Business',
        location: form.location.trim() || 'Bengaluru, Karnataka',
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        highlights: form.highlightsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        deliverables: form.deliverablesText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        accent_color: form.accent_color,
        status: form.status,
        featured: form.featured,
        sort_order: Number(form.sort_order) || 0,
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
      },
      actorEmail
    );

    setSaving(false);
    if (res.error) {
      onNotify(res.error, true);
    } else {
      onNotify(`Saved "${form.name}" to live Portfolio CMS.`);
      await onRefresh();
      if (res.data) setSelectedId(res.data.id);
    }
  };

  const handleDelete = async () => {
    if (!form.id) return;
    setDeleting(true);
    const res = await deletePortfolioProject(form.id, form.name, actorEmail);
    setDeleting(false);
    if (!res.success) {
      onNotify(res.error || 'Could not delete project.', true);
    } else {
      onNotify(`Deleted "${form.name}" from Portfolio CMS.`);
      await onRefresh();
      setSelectedId('new');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1D24]/12 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A742F]">
            Portfolio CMS
          </p>
          <h2 className="font-serif text-3xl font-medium text-[#1A1D24] mt-1">
            Live Client Websites &amp; Case Studies
          </h2>
        </div>
        <button type="button" onClick={() => setSelectedId('new')} className={primaryBtnCls}>
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Project</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Project List */}
        <div className="lg:col-span-4 space-y-2.5">
          {projects.map((p) => {
            const active = selectedId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full text-left border p-4 transition-all ${
                  active
                    ? 'border-[#B68D40] bg-white shadow-sm'
                    : 'border-[#1A1D24]/12 bg-white/70 hover:bg-white hover:border-[#1A1D24]/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] border ${
                      p.status === 'published'
                        ? 'border-emerald-900/20 bg-emerald-50 text-emerald-900'
                        : 'border-amber-900/20 bg-amber-50 text-amber-900'
                    }`}
                  >
                    {p.status}
                  </span>
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#9A742F] font-semibold">
                      <Star className="w-3 h-3 fill-[#B68D40] text-[#B68D40]" /> Featured
                    </span>
                  )}
                </div>
                <div className="font-serif text-lg font-semibold text-[#1A1D24]">{p.name}</div>
                <div className="text-xs font-mono text-[#5A5F6B] mt-0.5 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-[#9A742F]" />
                  <span>{p.domain}</span>
                </div>
                <div className="text-[11px] text-[#7A7F8A] mt-1">{p.category}</div>
              </button>
            );
          })}
        </div>

        {/* Right Structured CMS Editor */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 border border-[#1A1D24]/12 bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-[#1A1D24]/10">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A742F]">
                {form.id ? 'Editing Live Deployment' : 'New Portfolio Entry'}
              </span>
              <h3 className="font-serif text-2xl text-[#1A1D24] mt-0.5">
                {form.name || 'Untitled Project'}
              </h3>
            </div>
            {form.url && form.url.startsWith('http') && form.domain && (
              <a
                href={form.url}
                target="_blank"
                rel="noopener noreferrer"
                className={secondaryBtnCls}
              >
                <span>Open Live Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Project Title *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. LuxevaCare"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>SEO URL Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="luxevacare"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Live Domain *</label>
              <input
                type="text"
                required
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                placeholder="luxevacare.com"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Full Live URL *</label>
              <input
                type="url"
                required
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://luxevacare.com"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Interior Architecture & Smart Homes"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Industry</label>
              <input
                type="text"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="Interior Design & Turnkey Execution"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as 'published' | 'draft' })
                  }
                  className={inputCls}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft (Unpublished)</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Order</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#1A1D24] cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="accent-[#9A742F]"
            />
            <span className="font-medium">Feature on Homepage Portfolio Section</span>
          </label>

          <div>
            <label className={labelCls}>Tagline / Summary</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Full Project Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Project Highlights (one per line)</label>
              <textarea
                rows={4}
                value={form.highlightsText}
                onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Deliverables / Tags (one per line)</label>
              <textarea
                rows={4}
                value={form.deliverablesText}
                onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#1A1D24]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>SEO Title (Optional)</label>
              <input
                type="text"
                value={form.seo_title}
                onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>SEO Meta Description (Optional)</label>
              <input
                type="text"
                value={form.seo_description}
                onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#1A1D24]/10 flex items-center justify-between gap-3 flex-wrap">
            {form.id ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 border border-red-900/20 bg-red-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-red-900 hover:bg-red-100 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? 'Deleting...' : 'Delete Project'}</span>
              </button>
            ) : (
              <span />
            )}

            <button type="submit" disabled={saving} className={primaryBtnCls}>
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Portfolio Project'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================================
   2. SERVICES & PRICING CMS PANEL
   ============================================================================ */
interface CmsPanelProps {
  cmsMap: Record<string, SiteCmsRow>;
  actorEmail: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export const ServicesCmsPanel: React.FC<CmsPanelProps> = ({
  cmsMap,
  actorEmail,
  onRefresh,
  onNotify,
}) => {
  const savedServices = (cmsMap['services_catalog']?.data as any)?.items;
  const initialServices = Array.isArray(savedServices) ? savedServices : siteConfig.services;

  const [services, setServices] = useState(
    initialServices.map((s: any) => ({
      ...s,
      available: s.available !== false,
    }))
  );
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [saving, setSaving] = useState(false);

  const current = services[selectedIdx] || services[0];

  const updateCurrent = (patch: Record<string, any>) => {
    setServices((prev: any[]) =>
      prev.map((item, i) => (i === selectedIdx ? { ...item, ...patch } : item))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await upsertSiteCms('services_catalog', 'Services CMS', { items: services }, actorEmail);
    setSaving(false);
    if (!res.success) {
      onNotify(res.error || 'Could not save services.', true);
    } else {
      onNotify('Service offerings & pricing saved to Supabase CMS.');
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1D24]/12 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A742F]">
            Agency Capabilities
          </p>
          <h2 className="font-serif text-3xl font-medium text-[#1A1D24] mt-1">
            Service Offerings &amp; Availability
          </h2>
        </div>
        <button onClick={handleSave} disabled={saving} className={primaryBtnCls}>
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Publish Service Changes'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2">
          {services.map((s: any, i: number) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedIdx(i)}
              className={`w-full text-left border p-4 transition-all ${
                selectedIdx === i
                  ? 'border-[#B68D40] bg-white shadow-sm'
                  : 'border-[#1A1D24]/12 bg-white/70 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-base font-semibold text-[#1A1D24]">{s.title}</span>
                <span
                  className={`text-[9px] uppercase tracking-[0.14em] px-2 py-0.5 border ${
                    s.available
                      ? 'border-emerald-900/20 bg-emerald-50 text-emerald-900'
                      : 'border-slate-300 bg-slate-100 text-slate-600'
                  }`}
                >
                  {s.available ? 'Active' : 'Hidden'}
                </span>
              </div>
              <div className="text-xs text-[#9A742F] font-semibold mt-1">
                {s.startingPrice || 'Custom Scope'}
              </div>
            </button>
          ))}
        </div>

        {current && (
          <div className="lg:col-span-8 border border-[#1A1D24]/12 bg-white p-6 sm:p-8 space-y-5">
            <label className="inline-flex items-center gap-2.5 text-xs text-[#1A1D24] cursor-pointer pb-3 border-b border-[#1A1D24]/10 w-full">
              <input
                type="checkbox"
                checked={current.available}
                onChange={(e) => updateCurrent({ available: e.target.checked })}
                className="accent-[#9A742F]"
              />
              <span className="font-semibold uppercase tracking-[0.14em] text-[11px]">
                Service Available Publicly
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Service Name</label>
                <input
                  type="text"
                  value={current.title}
                  onChange={(e) => updateCurrent({ title: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Starting Price (INR)</label>
                <input
                  type="text"
                  value={current.startingPrice || ''}
                  onChange={(e) => updateCurrent({ startingPrice: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Summary</label>
              <textarea
                rows={2}
                value={current.shortDescription}
                onChange={(e) => updateCurrent({ shortDescription: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Detailed Description</label>
              <textarea
                rows={3}
                value={current.fullDescription}
                onChange={(e) => updateCurrent({ fullDescription: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Deliverables (one per line)</label>
              <textarea
                rows={4}
                value={(current.deliverables || []).join('\n')}
                onChange={(e) =>
                  updateCurrent({
                    deliverables: e.target.value
                      .split('\n')
                      .map((v) => v.trim())
                      .filter(Boolean),
                  })
                }
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   3. WEBSITE CONTENT CMS PANEL
   ============================================================================ */
const CONTENT_SECTIONS = [
  { key: 'homepage_hero', label: 'Homepage Hero' },
  { key: 'homepage_cta', label: 'Consultation CTA' },
  { key: 'seasonal_theme', label: 'Seasonal Theme & Banner' },
  { key: 'about_content', label: 'About Page' },
  { key: 'footer_content', label: 'Footer Content' },
];

export const WebsiteContentCmsPanel: React.FC<CmsPanelProps> = ({
  cmsMap,
  actorEmail,
  onRefresh,
  onNotify,
}) => {
  const [sectionKey, setSectionKey] = useState('homepage_hero');
  const [heroHeadline, setHeroHeadline] = useState('Your Business Deserves More Than Just a Website.');
  const [heroSubheadline, setHeroSubheadline] = useState(
    'We build professional websites, lead generation systems, and AI-powered automations that help local businesses attract customers and grow with confidence.'
  );
  const [seasonalMode, setSeasonalMode] = useState<'christmas' | 'default' | 'diwali'>('christmas');
  const [bannerMessage, setBannerMessage] = useState(
    'Merry Christmas & Happy Holidays! Wishing you & your business a joyful festive season from the BuilderBob team.'
  );
  const [jsonDraft, setJsonDraft] = useState('{}');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const existing = cmsMap[sectionKey]?.data as Record<string, any> | undefined;
    if (sectionKey === 'homepage_hero') {
      const data = existing || {
        headline: heroHeadline,
        subheadline: heroSubheadline,
        primaryCta: 'Get Your Free Demo',
        secondaryCta: 'Explore Our Services',
      };
      setHeroHeadline(data.headline || '');
      setHeroSubheadline(data.subheadline || '');
      setJsonDraft(JSON.stringify(data, null, 2));
    } else if (sectionKey === 'seasonal_theme') {
      const data = existing || {
        activeTheme: 'christmas',
        announcementBanner: bannerMessage,
        discountActive: false,
      };
      setSeasonalMode(data.activeTheme || 'christmas');
      setBannerMessage(data.announcementBanner || '');
      setJsonDraft(JSON.stringify(data, null, 2));
    } else {
      const defaults: Record<string, Record<string, unknown>> = {
        homepage_cta: {
          heading: 'This Christmas, Gift Your Business a Modern Online Presence',
          primaryCta: 'Get Your Free Demo',
          whatsappCta: 'Chat on WhatsApp',
        },
        about_content: {
          heading: 'We Build Digital Experiences That Help Businesses Move Forward.',
          location: siteConfig.location,
        },
        footer_content: {
          legalName: siteConfig.legalName,
          serviceAreas: 'Bengaluru & Pan-India Remote Delivery',
        },
      };
      setJsonDraft(JSON.stringify(existing || defaults[sectionKey] || {}, null, 2));
    }
    setJsonError(null);
  }, [sectionKey, cmsMap]);

  const handleSave = async () => {
    setJsonError(null);
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(jsonDraft);
    } catch (err: any) {
      setJsonError(`Invalid JSON: ${err.message}`);
      return;
    }

    if (sectionKey === 'homepage_hero') {
      parsed = { ...parsed, headline: heroHeadline, subheadline: heroSubheadline };
    } else if (sectionKey === 'seasonal_theme') {
      parsed = { ...parsed, activeTheme: seasonalMode, announcementBanner: bannerMessage };
    }

    setSaving(true);
    const res = await upsertSiteCms(sectionKey, 'Website Content', parsed, actorEmail);
    setSaving(false);
    if (!res.success) {
      onNotify(res.error || 'Failed to save content.', true);
    } else {
      onNotify(`Saved "${sectionKey}" structured content.`);
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1D24]/12 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A742F]">
            Live Website CMS
          </p>
          <h2 className="font-serif text-3xl font-medium text-[#1A1D24] mt-1">
            Website Content Management
          </h2>
        </div>
        <button onClick={handleSave} disabled={saving} className={primaryBtnCls}>
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save Section Content'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-2">
          {CONTENT_SECTIONS.map((sec) => (
            <button
              key={sec.key}
              type="button"
              onClick={() => setSectionKey(sec.key)}
              className={`w-full text-left border px-4 py-3.5 transition-all ${
                sectionKey === sec.key
                  ? 'border-[#B68D40] bg-white font-semibold text-[#1A1D24]'
                  : 'border-[#1A1D24]/12 bg-white/70 text-[#5A5F6B] hover:bg-white hover:text-[#1A1D24]'
              }`}
            >
              <div className="text-sm">{sec.label}</div>
              <div className="text-[10px] font-mono text-[#8A8F99] mt-0.5">{sec.key}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 border border-[#1A1D24]/12 bg-white p-6 sm:p-8 space-y-5">
          {sectionKey === 'homepage_hero' && (
            <>
              <div>
                <label className={labelCls}>Quick Edit: Hero Headline</label>
                <input
                  type="text"
                  value={heroHeadline}
                  onChange={(e) => {
                    setHeroHeadline(e.target.value);
                    try {
                      const obj = JSON.parse(jsonDraft);
                      setJsonDraft(JSON.stringify({ ...obj, headline: e.target.value }, null, 2));
                    } catch {
                      // ignore
                    }
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Quick Edit: Hero Supporting Copy</label>
                <textarea
                  rows={2}
                  value={heroSubheadline}
                  onChange={(e) => {
                    setHeroSubheadline(e.target.value);
                    try {
                      const obj = JSON.parse(jsonDraft);
                      setJsonDraft(JSON.stringify({ ...obj, subheadline: e.target.value }, null, 2));
                    } catch {
                      // ignore
                    }
                  }}
                  className={inputCls}
                />
              </div>
            </>
          )}

          {sectionKey === 'seasonal_theme' && (
            <>
              <div>
                <label className={labelCls}>Active Seasonal Theme</label>
                <select
                  value={seasonalMode}
                  onChange={(e) => setSeasonalMode(e.target.value as any)}
                  className={inputCls}
                >
                  <option value="christmas">Christmas Theme (Snowfall &amp; Fairy Lights)</option>
                  <option value="default">Standard BuilderBob Theme</option>
                  <option value="diwali">Diwali Theme</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Top Announcement Ribbon Copy</label>
                <input
                  type="text"
                  value={bannerMessage}
                  onChange={(e) => setBannerMessage(e.target.value)}
                  className={inputCls}
                />
              </div>
            </>
          )}

          <div>
            <label className={`${labelCls} flex items-center gap-1.5`}>
              <FileCode2 className="w-3.5 h-3.5 text-[#9A742F]" />
              <span>Structured Content Editor (JSON)</span>
            </label>
            <textarea
              rows={10}
              value={jsonDraft}
              onChange={(e) => setJsonDraft(e.target.value)}
              className={`${inputCls} font-mono text-xs leading-relaxed`}
            />
            {jsonError && (
              <p className="mt-2 text-xs text-red-700 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" /> {jsonError}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. SEO MANAGEMENT PANEL
   ============================================================================ */
export const SeoManagementPanel: React.FC<CmsPanelProps> = ({
  cmsMap,
  actorEmail,
  onRefresh,
  onNotify,
}) => {
  const existing = (cmsMap['seo_global']?.data as Record<string, any>) || {};
  const [form, setForm] = useState({
    seoTitle: existing.seoTitle || siteConfig.seo.defaultTitle,
    metaDescription: existing.metaDescription || siteConfig.seo.defaultDescription,
    keywords: existing.keywords || siteConfig.seo.keywords.join(', '),
    canonicalUrl: existing.canonicalUrl || 'https://www.builderbob.in/',
    ogImage: existing.ogImage || 'https://www.builderbob.in/logo.png',
    ogImageAlt: existing.ogImageAlt || 'BuilderBob — We Build. You Grow.',
    gaMeasurementId: existing.gaMeasurementId || '',
    gscVerification: existing.gscVerification || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await upsertSiteCms('seo_global', 'SEO Management', form, actorEmail);
    setSaving(false);
    if (!res.success) onNotify(res.error || 'Failed to save SEO config.', true);
    else {
      onNotify('SEO metadata & verification tokens saved.');
      await onRefresh();
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1D24]/12 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A742F]">
            Search Optimization
          </p>
          <h2 className="font-serif text-3xl font-medium text-[#1A1D24] mt-1">
            SEO Management
          </h2>
        </div>
        <button type="submit" disabled={saving} className={primaryBtnCls}>
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save SEO Settings'}</span>
        </button>
      </div>

      <div className="border border-[#1A1D24]/12 bg-white p-6 sm:p-8 space-y-5 max-w-4xl">
        <div>
          <label className={labelCls}>SEO Title</label>
          <input
            type="text"
            value={form.seoTitle}
            onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Meta Description</label>
          <textarea
            rows={3}
            value={form.metaDescription}
            onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Target Keywords (comma separated)</label>
          <textarea
            rows={2}
            value={form.keywords}
            onChange={(e) => setForm({ ...form, keywords: e.target.value })}
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Canonical URL</label>
            <input
              type="url"
              value={form.canonicalUrl}
              onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Open Graph Image URL</label>
            <input
              type="url"
              value={form.ogImage}
              onChange={(e) => setForm({ ...form, ogImage: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>OG Image Alt Text</label>
            <input
              type="text"
              value={form.ogImageAlt}
              onChange={(e) => setForm({ ...form, ogImageAlt: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Google Analytics Measurement ID (G-...)</label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={form.gaMeasurementId}
              onChange={(e) => setForm({ ...form, gaMeasurementId: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Google Search Console Verification Token</label>
          <input
            type="text"
            placeholder="google-site-verification token"
            value={form.gscVerification}
            onChange={(e) => setForm({ ...form, gscVerification: e.target.value })}
            className={inputCls}
          />
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   5. GLOBAL WEBSITE SETTINGS PANEL
   ============================================================================ */
export const WebsiteSettingsPanel: React.FC<CmsPanelProps> = ({
  cmsMap,
  actorEmail,
  onRefresh,
  onNotify,
}) => {
  const existing = (cmsMap['global_settings']?.data as Record<string, any>) || {};
  const [form, setForm] = useState({
    brand_name: existing.brand_name || siteConfig.name,
    tagline: existing.tagline || siteConfig.tagline,
    phone: existing.phone || siteConfig.contact.phone,
    email: existing.email || siteConfig.contact.email,
    support_email: existing.support_email || siteConfig.contact.supportEmail,
    whatsapp_number: existing.whatsapp_number || siteConfig.contact.whatsappNumber,
    address: existing.address || siteConfig.fullLocation,
    hours: existing.hours || siteConfig.contact.hours,
    instagram_url: existing.instagram_url || siteConfig.socials.instagram,
    linkedin_url: existing.linkedin_url || siteConfig.socials.linkedin,
    twitter_url: existing.twitter_url || siteConfig.socials.twitter,
    github_url: existing.github_url || siteConfig.socials.github,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await upsertSiteCms('global_settings', 'Website Settings', form, actorEmail);
    setSaving(false);
    if (!res.success) onNotify(res.error || 'Failed to save settings.', true);
    else {
      onNotify('Global website configuration saved.');
      await onRefresh();
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1D24]/12 pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A742F]">
            Global Configuration
          </p>
          <h2 className="font-serif text-3xl font-medium text-[#1A1D24] mt-1">
            Website Settings
          </h2>
        </div>
        <button type="submit" disabled={saving} className={primaryBtnCls}>
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
        </button>
      </div>

      <div className="border border-[#1A1D24]/12 bg-white p-6 sm:p-8 space-y-5 max-w-4xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Brand Name</label>
            <input
              type="text"
              value={form.brand_name}
              onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Brand Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phone Number</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Number (with country code)</label>
            <input
              type="text"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Business Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Support Email</label>
            <input
              type="email"
              value={form.support_email}
              onChange={(e) => setForm({ ...form, support_email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Agency Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Working Hours</label>
            <input
              type="text"
              value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Instagram URL</label>
            <input
              type="url"
              value={form.instagram_url}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   6. ADMIN USERS & SECURITY AUDIT LOG PANEL
   ============================================================================ */
interface AuditPanelProps {
  actorEmail: string;
  auditLogs: AuditLogRow[];
}

export const UsersAuditPanel: React.FC<AuditPanelProps> = ({ actorEmail, auditLogs }) => (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1D24]/12 pb-5">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A742F]">
          Access Control &amp; Governance
        </p>
        <h2 className="font-serif text-3xl font-medium text-[#1A1D24] mt-1">
          Admin Users &amp; Security Audit Log
        </h2>
      </div>
      <a
        href="https://supabase.com/dashboard/project/nocfaiidocdahsxejjov/auth/users"
        target="_blank"
        rel="noopener noreferrer"
        className={primaryBtnCls}
      >
        <span>Manage Auth Users in Supabase</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 border border-[#1A1D24]/12 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#1A1D24]">
          <Shield className="w-4 h-4 text-[#9A742F]" />
          <span>Active Administrator Session</span>
        </div>

        <div className="border border-emerald-900/20 bg-emerald-50 p-4 text-xs text-emerald-950 space-y-1">
          <div className="flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>Authenticated via Supabase Auth (RLS Enforced)</span>
          </div>
          <div className="font-mono text-[11px] text-emerald-900/80 pl-5">{actorEmail}</div>
        </div>

        <div className="text-xs text-[#5A5F6B] leading-relaxed space-y-2 pt-2 border-t border-[#1A1D24]/10">
          <p>
            <strong className="text-[#1A1D24]">Zero Public Registration:</strong> Public admin sign-ups are disabled in this portal. Only users provisioned in Supabase Auth can view leads, update statuses, or publish CMS updates.
          </p>
          <p>
            <strong className="text-[#1A1D24]">Row-Level Security:</strong> Public website visitors can only submit new enquiries (`INSERT`). Reading, editing, and deleting enquiries require a verified admin session.
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 border border-[#1A1D24]/12 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1A1D24]">
            Security &amp; Operations Audit Log
          </span>
          <span className="text-[11px] text-[#7A7F8A]">{auditLogs.length} events</span>
        </div>

        {auditLogs.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#7A7F8A] border border-dashed border-[#1A1D24]/15">
            Recent admin actions will appear here as you update leads, portfolio items, or settings.
          </div>
        ) : (
          <div className="divide-y divide-[#1A1D24]/10 max-h-[420px] overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium text-[#1A1D24]">{log.action}</div>
                  <div className="text-[11px] text-[#7A7F8A] mt-0.5">
                    {log.actor_email} • <span className="uppercase">{log.entity_type}</span>
                    {log.entity_id ? ` (${log.entity_id})` : ''}
                  </div>
                </div>
                <span className="text-[10px] text-[#8A8F99] whitespace-nowrap flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDateShort(log.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
);
