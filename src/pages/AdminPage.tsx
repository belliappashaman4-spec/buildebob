import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  LayoutDashboard,
  Inbox,
  Briefcase,
  Layers,
  FileEdit,
  Search as SearchIcon,
  Settings,
  ShieldCheck,
  LogOut,
  RefreshCw,
  Download,
  MessageSquare,
  PhoneCall,
  Mail,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Save,
  Bell,
  Menu,
  X,
  ArrowRight,
  UploadCloud,
  Database,
  Globe,
  TrendingUp,
  Users,
  Clock,
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { BrandLogo } from '../components/common/BrandLogo';
import {
  supabase,
  fetchAllInquiries,
  updateInquiryStatus,
  deleteInquiryById,
  submitInquiryToSupabase,
  InquiryRow,
  InquiryStatus,
} from '../lib/supabase';
import {
  fetchPortfolioProjects,
  fetchAllSiteCms,
  fetchAuditLogs,
  logAdminAction,
  updateLeadMetadataFields,
  PortfolioProjectRow,
  SiteCmsRow,
  AuditLogRow,
} from '../lib/adminApi';
import {
  PortfolioCmsPanel,
  ServicesCmsPanel,
  WebsiteContentCmsPanel,
  SeoManagementPanel,
  WebsiteSettingsPanel,
  UsersAuditPanel,
} from '../components/admin/AdminCmsPanels';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'projects'
  | 'services'
  | 'content'
  | 'seo'
  | 'settings'
  | 'users';

const STATUS_OPTIONS: { value: InquiryStatus; label: string; badge: string }[] = [
  { value: 'new', label: 'New', badge: 'border-sky-900/20 bg-sky-50 text-sky-950' },
  { value: 'contacted', label: 'Contacted', badge: 'border-amber-900/20 bg-amber-50 text-amber-950' },
  { value: 'qualified', label: 'Qualified', badge: 'border-purple-900/20 bg-purple-50 text-purple-950' },
  { value: 'converted', label: 'Converted', badge: 'border-emerald-900/20 bg-emerald-50 text-emerald-950' },
  { value: 'archived', label: 'Archived', badge: 'border-slate-300 bg-slate-100 text-slate-600' },
];

function getStatusBadge(status: string): string {
  return STATUS_OPTIONS.find((s) => s.value === status)?.badge || 'border-slate-300 bg-slate-100 text-slate-700';
}

function formatIndianDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function getMetaField(metadata: InquiryRow['metadata'], key: string): string {
  if (metadata && typeof metadata === 'object' && !Array.isArray(metadata)) {
    const val = (metadata as Record<string, unknown>)[key];
    return typeof val === 'string' ? val : '';
  }
  return '';
}

interface LocalBackupLead {
  id: string;
  createdAt: string;
  supabaseSuccess?: boolean;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  businessType: string;
  servicesInterested: string[];
  budget: string;
  requirements?: string;
}

export const AdminPage: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Login & Account Recovery State (matching LuxevaCare split-screen portal)
  const [authMode, setAuthMode] = useState<'signin' | 'recovery'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [recoverySent, setRecoverySent] = useState(false);

  // Workspace Navigation & UI State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  // Data State
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [portfolioProjects, setPortfolioProjects] = useState<PortfolioProjectRow[]>([]);
  const [cmsMap, setCmsMap] = useState<Record<string, SiteCmsRow>>({});
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [localLeads, setLocalLeads] = useState<LocalBackupLead[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // CRM Split-View State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [businessTypeFilter, setBusinessTypeFilter] = useState<string>('all');
  const [crmView, setCrmView] = useState<'live' | 'local'>('live');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [assigneeDraft, setAssigneeDraft] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [syncingLocalId, setSyncingLocalId] = useState<string | null>(null);

  const actorEmail = session?.user?.email || 'admin@builderbob.in';

  const showToast = (msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setAuthLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession);
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadLocalBackups = () => {
    try {
      const raw = localStorage.getItem('builderbob_leads');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setLocalLeads(parsed);
      }
    } catch {
      setLocalLeads([]);
    }
  };

  const loadAllPortalData = async () => {
    setLoadingData(true);
    const [inqRes, portRes, cmsRes, auditRes] = await Promise.all([
      fetchAllInquiries(),
      fetchPortfolioProjects(),
      fetchAllSiteCms(),
      fetchAuditLogs(40),
    ]);

    if (inqRes.error) showToast(inqRes.error, true);
    else setInquiries(inqRes.data);

    if (!portRes.error) setPortfolioProjects(portRes.data);
    if (!cmsRes.error) setCmsMap(cmsRes.data);
    if (!auditRes.error) setAuditLogs(auditRes.data);

    loadLocalBackups();
    setLoadingData(false);
  };

  useEffect(() => {
    if (session) {
      loadAllPortalData();
    }
  }, [session]);

  const selectedLead = useMemo(
    () => inquiries.find((i) => i.id === selectedLeadId) || inquiries[0] || null,
    [inquiries, selectedLeadId]
  );

  useEffect(() => {
    if (selectedLead) {
      setNotesDraft(getMetaField(selectedLead.metadata, 'admin_notes'));
      setAssigneeDraft(getMetaField(selectedLead.metadata, 'assigned_to'));
      setConfirmDeleteId(null);
    }
  }, [selectedLead?.id]);

  /* ---------------- Auth Handlers ---------------- */
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setLoginError(error.message);
    }
    setLoginLoading(false);
  };

  const handlePasswordRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin`,
    });
    setLoginLoading(false);
    if (error) {
      setLoginError(error.message);
    } else {
      setRecoverySent(true);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setInquiries([]);
    setSelectedLeadId(null);
  };

  /* ---------------- CRM Handlers ---------------- */
  const handleStatusChange = async (lead: InquiryRow, nextStatus: InquiryStatus) => {
    const prev = inquiries;
    setInquiries((list) =>
      list.map((item) => (item.id === lead.id ? { ...item, status: nextStatus } : item))
    );
    const res = await updateInquiryStatus(lead.id, nextStatus);
    if (!res.success) {
      setInquiries(prev);
      showToast(res.error || 'Failed to update lead status.', true);
    } else {
      await logAdminAction(actorEmail, `Changed enquiry status to ${nextStatus}`, 'inquiry', lead.reference_id);
      showToast(`Status updated to ${nextStatus}.`);
      const audit = await fetchAuditLogs(40);
      if (!audit.error) setAuditLogs(audit.data);
    }
  };

  const handleSaveNotesAndAssignment = async () => {
    if (!selectedLead) return;
    setSavingMeta(true);
    const res = await updateLeadMetadataFields(
      selectedLead.id,
      selectedLead.metadata,
      {
        admin_notes: notesDraft,
        assigned_to: assigneeDraft.trim(),
      },
      actorEmail,
      selectedLead.reference_id
    );
    setSavingMeta(false);
    if (res.success && res.metadata) {
      setInquiries((list) =>
        list.map((item) => (item.id === selectedLead.id ? { ...item, metadata: res.metadata! } : item))
      );
      showToast('Notes & assignment saved.');
      const audit = await fetchAuditLogs(40);
      if (!audit.error) setAuditLogs(audit.data);
    } else {
      showToast(res.error || 'Failed to save notes.', true);
    }
  };

  const handleDeleteLead = async (lead: InquiryRow) => {
    const res = await deleteInquiryById(lead.id);
    if (res.success) {
      await logAdminAction(actorEmail, `Deleted enquiry ${lead.reference_id}`, 'inquiry', lead.reference_id, {
        business: lead.business_name,
      });
      setInquiries((list) => list.filter((i) => i.id !== lead.id));
      setSelectedLeadId(null);
      setConfirmDeleteId(null);
      showToast(`Deleted enquiry ${lead.reference_id}.`);
      const audit = await fetchAuditLogs(40);
      if (!audit.error) setAuditLogs(audit.data);
    } else {
      showToast(res.error || 'Failed to delete enquiry.', true);
    }
  };

  const handleSyncLocalLead = async (lead: LocalBackupLead) => {
    setSyncingLocalId(lead.id);
    const res = await submitInquiryToSupabase({
      reference_id: lead.id,
      full_name: lead.name,
      business_name: lead.businessName,
      phone: lead.phone,
      email: lead.email,
      business_type: lead.businessType,
      services_interested: lead.servicesInterested || [],
      budget: lead.budget,
      requirements: lead.requirements,
      source: 'local_backup_sync',
      metadata: { synced_from_local_backup: true, original_created_at: lead.createdAt },
    });
    setSyncingLocalId(null);
    if (res.success) {
      const updated = localLeads.map((l) =>
        l.id === lead.id ? { ...l, supabaseSuccess: true } : l
      );
      setLocalLeads(updated);
      try {
        localStorage.setItem('builderbob_leads', JSON.stringify(updated));
      } catch {
        // ignore
      }
      showToast(`Synced ${lead.id} to Supabase.`);
      await loadAllPortalData();
    } else {
      showToast(res.error || 'Sync failed.', true);
    }
  };

  /* ---------------- Analytics & Derived Lists ---------------- */
  const businessTypes = useMemo(() => {
    const set = new Set<string>();
    inquiries.forEach((i) => {
      if (i.business_type) set.add(i.business_type);
    });
    return Array.from(set).sort();
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((lead) => {
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
      if (businessTypeFilter !== 'all' && lead.business_type !== businessTypeFilter) return false;
      if (!q) return true;
      return (
        lead.full_name.toLowerCase().includes(q) ||
        lead.business_name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.reference_id.toLowerCase().includes(q) ||
        lead.business_type.toLowerCase().includes(q) ||
        (lead.services_interested || []).some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [inquiries, searchQuery, statusFilter, businessTypeFilter]);

  const stats = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return {
      total: inquiries.length,
      newCount: inquiries.filter((i) => i.status === 'new').length,
      inProgress: inquiries.filter((i) => i.status === 'contacted' || i.status === 'qualified').length,
      converted: inquiries.filter((i) => i.status === 'converted').length,
      thisWeek: inquiries.filter((i) => new Date(i.created_at).getTime() >= sevenDaysAgo).length,
      publishedPortfolio: portfolioProjects.filter((p) => p.status === 'published').length,
    };
  }, [inquiries, portfolioProjects]);

  const last7DaysChart = useMemo(() => {
    const days: { label: string; iso: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit' });
      const count = inquiries.filter((item) => item.created_at.slice(0, 10) === iso).length;
      days.push({ label, iso, count });
    }
    const max = Math.max(1, ...days.map((d) => d.count));
    return { days, max };
  }, [inquiries]);

  const topServices = useMemo(() => {
    const counts: Record<string, number> = {};
    inquiries.forEach((lead) => {
      (lead.services_interested || []).forEach((s) => {
        counts[s] = (counts[s] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [inquiries]);

  const handleExportCsv = () => {
    const headers = [
      'Reference ID',
      'Date',
      'Status',
      'Full Name',
      'Business Name',
      'Business Type',
      'Phone',
      'Email',
      'Budget',
      'Services Interested',
      'Requirements',
      'Assigned To',
      'Internal Notes',
    ];
    const escapeCell = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = filteredInquiries.map((lead) => [
      lead.reference_id,
      formatIndianDate(lead.created_at),
      lead.status,
      lead.full_name,
      lead.business_name,
      lead.business_type,
      lead.phone,
      lead.email,
      lead.budget,
      (lead.services_interested || []).join('; '),
      lead.requirements || '',
      getMetaField(lead.metadata, 'assigned_to'),
      getMetaField(lead.metadata, 'admin_notes'),
    ]);
    const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `builderbob-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ---------------- Auth Checking Screen ---------------- */
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] text-[#1A1D24] flex items-center justify-center">
        <SeoHead title="Agency Admin Portal" noIndex={true} />
        <div className="text-center space-y-3">
          <RefreshCw className="w-5 h-5 animate-spin text-[#9A742F] mx-auto" />
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#5A5F6B]">
            Loading agency intelligence...
          </p>
        </div>
      </div>
    );
  }

  /* ============================================================================
     UNAUTHENTICATED: LUXEVACARE-STYLE SPLIT-SCREEN EDITORIAL LOGIN
     ============================================================================ */
  if (!session) {
    return (
      <main className="grid min-h-screen bg-[#F7F5F0] text-[#1A1D24] lg:grid-cols-12">
        <SeoHead title="Agency Admin Portal" description="Protected BuilderBob Operations Portal" noIndex={true} />

        {/* Left 5-Column Obsidian Editorial Showcase Panel */}
        <div className="relative hidden bg-[#0E1117] lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-12 lg:text-[#F7F5F0] overflow-hidden">
          {/* Subtle architectural grid & warm bronze glow */}
          <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
          <div className="absolute -bottom-28 -right-28 w-96 h-96 bg-[#B68D40]/20 blur-[130px] rounded-full pointer-events-none" />
          <div className="absolute -top-24 -left-24 w-80 h-80 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandLogo variant="light" imgClassName="h-9 w-auto" />
            </Link>
            <span className="border border-[#B68D40]/40 bg-[#B68D40]/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#E5C687]">
              Agency Operations Portal
            </span>
          </div>

          <div className="relative z-10 space-y-6 my-auto py-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E5C687]">
              Protected Agency Access
            </p>
            <h1 className="font-serif text-4xl xl:text-5xl font-medium leading-[1.15] text-[#F7F5F0]">
              Manage client leads, live portfolio sites, services, and SEO.
            </h1>
            <p className="text-sm text-[#A4ABB8] leading-relaxed max-w-md">
              Unified command center for BuilderBob Digital Growth Services — engineered for fast WhatsApp follow-ups, structured portfolio CMS publishing, and real-time security auditing.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/10 max-w-sm">
              <div>
                <div className="font-serif text-2xl text-[#E5C687]">Supabase RLS</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-[#8E96A5] mt-1">
                  Enforced Security
                </div>
              </div>
              <div>
                <div className="font-serif text-2xl text-[#E5C687]">ap-south-1</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-[#8E96A5] mt-1">
                  Mumbai Cloud DB
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-[#8E96A5] border-t border-white/10 pt-6">
            <Link to="/" className="hover:text-[#F7F5F0] transition-colors">
              ← Return to Website
            </Link>
            <span className="text-[10px] uppercase tracking-[0.2em]">Bengaluru, IN</span>
          </div>
        </div>

        {/* Right 7-Column Warm Ivory Sign-In Form */}
        <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-12 lg:p-16">
          <div className="flex items-center justify-between lg:justify-end">
            <Link to="/" className="lg:hidden">
              <BrandLogo variant="dark" imgClassName="h-8 w-auto" />
            </Link>
            <Link
              to="/"
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5A5F6B] hover:text-[#1A1D24] transition-colors"
            >
              ← Return to Website
            </Link>
          </div>

          <div className="w-full max-w-md mx-auto my-auto py-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9A742F]">
              {authMode === 'signin' ? 'Agency Admin' : 'Account Recovery'}
            </p>
            <h2 className="font-serif text-4xl font-medium text-[#1A1D24] mt-2">
              {authMode === 'signin' ? 'Sign in to BuilderBob' : 'Reset Admin Password'}
            </h2>
            <p className="text-sm text-[#5A5F6B] mt-2 mb-8">
              {authMode === 'signin'
                ? 'Enter your authorized BuilderBob credentials to access the operations portal.'
                : 'Enter your registered admin email to receive a password recovery link.'}
            </p>

            {loginError && (
              <div className="mb-6 border border-red-900/20 bg-red-50 px-4 py-3 text-xs text-red-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            {recoverySent && authMode === 'recovery' && (
              <div className="mb-6 border border-emerald-900/20 bg-emerald-50 px-4 py-3 text-xs text-emerald-950 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-700" />
                <span>Password reset link sent to {email}. Check your inbox.</span>
              </div>
            )}

            {authMode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5F6B] mb-2">
                    Agency Email
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="admin@builderbob.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#1A1D24]/20 bg-white px-4 py-3 text-sm text-[#1A1D24] placeholder-[#9CA3AF] focus:border-[#B68D40] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5F6B]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('recovery');
                        setLoginError(null);
                        setRecoverySent(false);
                      }}
                      className="text-[11px] font-medium text-[#9A742F] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border border-[#1A1D24]/20 bg-white px-4 py-3 pr-11 text-sm text-[#1A1D24] placeholder-[#9CA3AF] focus:border-[#B68D40] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#1A1D24]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-[#1A1D24] px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F7F5F0] hover:bg-[#9A742F] transition-colors disabled:opacity-50"
                >
                  {loginLoading ? 'Authenticating...' : 'Sign In to Portal'}
                </button>
              </form>
            ) : (
              <form onSubmit={handlePasswordRecovery} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5F6B] mb-2">
                    Registered Agency Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="admin@builderbob.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#1A1D24]/20 bg-white px-4 py-3 text-sm text-[#1A1D24] placeholder-[#9CA3AF] focus:border-[#B68D40] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-[#1A1D24] px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F7F5F0] hover:bg-[#9A742F] transition-colors disabled:opacity-50"
                >
                  {loginLoading ? 'Sending Recovery Link...' : 'Send Reset Link'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setLoginError(null);
                  }}
                  className="w-full text-center text-xs text-[#5A5F6B] hover:text-[#1A1D24] py-2"
                >
                  ← Back to Sign In
                </button>
              </form>
            )}

            <p className="mt-8 pt-6 border-t border-[#1A1D24]/12 text-[11px] text-[#7A7F8A] text-center">
              No public admin registration. Authorized BuilderBob personnel only.
            </p>
          </div>

          <div className="text-center lg:text-right text-[10px] uppercase tracking-[0.2em] text-[#8A8F99]">
            BuilderBob Digital Growth Services • Bengaluru
          </div>
        </div>
      </main>
    );
  }

  /* ============================================================================
     AUTHENTICATED: LUXEVACARE-STYLE FIXED OBSIDIAN SIDEBAR + IVORY WORKSPACE
     ============================================================================ */
  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<any>; badge?: number }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'enquiries', label: 'Enquiries CRM', icon: Inbox, badge: stats.newCount || undefined },
    { id: 'projects', label: 'Portfolio CMS', icon: Briefcase, badge: portfolioProjects.length || undefined },
    { id: 'services', label: 'Services & Pricing', icon: Layers },
    { id: 'content', label: 'Website Content', icon: FileEdit },
    { id: 'seo', label: 'SEO Management', icon: SearchIcon },
    { id: 'settings', label: 'Website Settings', icon: Settings },
    { id: 'users', label: 'Admin Users & Audit', icon: ShieldCheck },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1A1D24] flex">
      <SeoHead title="Agency Admin Portal" description="BuilderBob Operations & CRM Portal" noIndex={true} />

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Fixed Obsidian Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0E1117] text-[#F7F5F0] flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Sidebar Brand Header */}
          <div className="px-6 py-6 border-b border-white/10 flex items-center justify-between">
            <div>
              <BrandLogo variant="light" imgClassName="h-8 w-auto" />
              <div className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#E5C687] mt-2">
                Agency Admin Portal
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white p-1"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sidebar Nav Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium transition-colors border-l-2 ${
                    isActive
                      ? 'border-[#B68D40] bg-white/10 text-[#F7F5F0] font-semibold'
                      : 'border-transparent text-[#9AA2B1] hover:bg-white/5 hover:text-[#F7F5F0]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#E5C687]' : 'text-[#737C8C]'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-bold ${
                        item.id === 'enquiries'
                          ? 'bg-[#B68D40] text-[#0E1117]'
                          : 'bg-white/10 text-[#D1D5DB]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="px-2 pb-2">
            <div className="text-[9px] uppercase tracking-[0.2em] text-[#737C8C]">Signed in as</div>
            <div className="text-[11px] text-[#E5E7EB] truncate mt-0.5">{actorEmail}</div>
          </div>

          <Link
            to="/"
            className="w-full flex items-center justify-between px-3 py-2 bg-white/5 hover:bg-white/10 text-[#E5E7EB] transition-colors text-[11px]"
          >
            <span>View Live Site</span>
            <span>→</span>
          </Link>

          <a
            href="https://supabase.com/dashboard/project/nocfaiidocdahsxejjov/editor"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-3 py-2 bg-white/5 hover:bg-white/10 text-[#9AA2B1] hover:text-white transition-colors text-[11px]"
          >
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              Supabase Studio
            </span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-red-400/25 text-red-300 hover:bg-red-500/15 transition-colors text-[11px] uppercase tracking-[0.16em] font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Right Main Ivory Workspace */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Top Header Bar */}
        <header className="sticky top-0 z-30 bg-[#F7F5F0]/95 backdrop-blur-md border-b border-[#1A1D24]/12 px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 border border-[#1A1D24]/15 bg-white text-[#1A1D24]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#9A742F]">
                BuilderBob Admin
              </div>
              <div className="text-sm font-semibold text-[#1A1D24]">{activeNavLabel}</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadAllPortalData}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 border border-[#1A1D24]/15 bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A1D24] hover:border-[#B68D40] transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin text-[#9A742F]' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 border border-[#1A1D24]/15 bg-white text-[#1A1D24] hover:border-[#B68D40] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {stats.newCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#B68D40] text-[#0E1117] text-[9px] font-bold flex items-center justify-center">
                    {stats.newCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 border border-[#1A1D24]/15 bg-white shadow-xl z-40">
                  <div className="px-4 py-3 border-b border-[#1A1D24]/10 flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1A1D24]">
                      New Enquiries ({stats.newCount})
                    </span>
                    <button onClick={() => setNotifOpen(false)} className="text-[#7A7F8A] hover:text-[#1A1D24]">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-[#1A1D24]/10">
                    {inquiries.filter((i) => i.status === 'new').length === 0 ? (
                      <p className="p-4 text-xs text-[#7A7F8A]">No unread enquiries right now.</p>
                    ) : (
                      inquiries
                        .filter((i) => i.status === 'new')
                        .slice(0, 6)
                        .map((lead) => (
                          <button
                            key={lead.id}
                            onClick={() => {
                              setSelectedLeadId(lead.id);
                              setActiveTab('enquiries');
                              setNotifOpen(false);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-[#F7F5F0] transition-colors"
                          >
                            <div className="text-xs font-semibold text-[#1A1D24]">
                              {lead.full_name} — {lead.business_name}
                            </div>
                            <div className="text-[11px] text-[#7A7F8A] mt-0.5">
                              {lead.budget} • {formatIndianDate(lead.created_at)}
                            </div>
                          </button>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Global Toast Banner */}
        {toast && (
          <div className="px-4 sm:px-8 pt-4">
            <div
              className={`border px-4 py-3 text-xs flex items-center justify-between ${
                toast.isError
                  ? 'border-red-900/20 bg-red-50 text-red-900'
                  : 'border-emerald-900/20 bg-emerald-50 text-emerald-950'
              }`}
            >
              <span className="flex items-center gap-2 font-medium">
                {toast.isError ? (
                  <AlertCircle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                )}
                {toast.msg}
              </span>
              <button onClick={() => setToast(null)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Active Module Content */}
        <div className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
          {/* ================================================================
              TAB 1: DASHBOARD OVERVIEW (EXECUTIVE SUMMARY)
              ================================================================ */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="border-b border-[#1A1D24]/12 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9A742F]">
                    Executive Summary
                  </p>
                  <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D24] mt-1">
                    BuilderBob Agency Overview
                  </h1>
                </div>
                <button
                  onClick={() => setActiveTab('enquiries')}
                  className="inline-flex items-center gap-2 bg-[#1A1D24] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F7F5F0] hover:bg-[#9A742F] transition-colors self-start sm:self-auto"
                >
                  <span>Open Lead Pipeline</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Enquiries', value: stats.total, sub: 'All captured leads', icon: Users },
                  { label: 'New / Unread', value: stats.newCount, sub: 'Awaiting first reply', icon: Clock, accent: true },
                  { label: 'In Pipeline', value: stats.inProgress, sub: 'Contacted & Qualified', icon: TrendingUp },
                  { label: 'Converted', value: stats.converted, sub: 'Closed projects', icon: CheckCircle2 },
                  { label: 'Live Portfolio', value: stats.publishedPortfolio, sub: 'Published client sites', icon: Globe },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className={`border bg-white p-5 ${
                        kpi.accent ? 'border-[#B68D40]' : 'border-[#1A1D24]/12'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
                        <span>{kpi.label}</span>
                        <Icon className="w-4 h-4 text-[#9A742F]" />
                      </div>
                      <div className="font-serif text-4xl font-medium text-[#1A1D24] mt-3">
                        {kpi.value}
                      </div>
                      <div className="text-[11px] text-[#7A7F8A] mt-1">{kpi.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Charts & Breakdown Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 7-Day Enquiries Chart */}
                <div className="lg:col-span-7 border border-[#1A1D24]/12 bg-white p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A742F]">
                        Enquiry Velocity
                      </p>
                      <h3 className="font-serif text-2xl text-[#1A1D24] mt-0.5">
                        Incoming Enquiries (Last 7 Days)
                      </h3>
                    </div>
                    <span className="border border-[#B68D40]/35 bg-[#B68D40]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8C6623]">
                      {stats.thisWeek} this week
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-t border-[#1A1D24]/10">
                    {last7DaysChart.days.map((d) => {
                      const pct = Math.max(8, Math.round((d.count / last7DaysChart.max) * 100));
                      return (
                        <div key={d.iso} className="flex flex-col items-center justify-end h-full gap-2">
                          <span className="text-[11px] font-semibold text-[#1A1D24]">{d.count}</span>
                          <div className="w-full bg-[#F7F5F0] h-28 flex items-end overflow-hidden border border-[#1A1D24]/8">
                            <div
                              style={{ height: `${d.count === 0 ? 6 : pct}%` }}
                              className={`w-full transition-all ${
                                d.count > 0 ? 'bg-[#1A1D24] hover:bg-[#B68D40]' : 'bg-[#E5E2DA]'
                              }`}
                            />
                          </div>
                          <span className="text-[10px] text-[#6B7280] text-center">{d.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Most Requested Services */}
                <div className="lg:col-span-5 border border-[#1A1D24]/12 bg-white p-6 space-y-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A742F]">
                      Demand Insights
                    </p>
                    <h3 className="font-serif text-2xl text-[#1A1D24] mt-0.5">
                      Most Requested Services
                    </h3>
                  </div>

                  {topServices.length === 0 ? (
                    <p className="text-xs text-[#7A7F8A] py-10 text-center border border-dashed border-[#1A1D24]/15">
                      Data populates automatically as visitors submit consultation forms.
                    </p>
                  ) : (
                    <div className="space-y-4 pt-2">
                      {topServices.map(([name, count]) => {
                        const pct = Math.round((count / Math.max(1, stats.total)) * 100);
                        return (
                          <div key={name} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-[#1A1D24]">{name}</span>
                              <span className="font-mono text-[#6B7280]">
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 w-full bg-[#F7F5F0] border border-[#1A1D24]/8">
                              <div
                                style={{ width: `${pct}%` }}
                                className="h-full bg-[#B68D40]"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Activity & Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 border border-[#1A1D24]/12 bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl text-[#1A1D24]">Recent Agency Activity</h3>
                    <button
                      onClick={() => setActiveTab('users')}
                      className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A742F] hover:underline"
                    >
                      Full Audit Log →
                    </button>
                  </div>
                  {auditLogs.length === 0 ? (
                    <p className="text-xs text-[#7A7F8A] py-8 text-center border border-dashed border-[#1A1D24]/15">
                      Recent admin actions will appear here.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#1A1D24]/10">
                      {auditLogs.slice(0, 6).map((log) => (
                        <div key={log.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                          <div>
                            <span className="font-medium text-[#1A1D24]">{log.action}</span>
                            <span className="text-[#7A7F8A] ml-2">({log.actor_email})</span>
                          </div>
                          <span className="text-[10px] text-[#8A8F99] whitespace-nowrap">
                            {formatIndianDate(log.created_at)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      tab: 'projects' as AdminTab,
                      eyebrow: 'Portfolio CMS',
                      title: 'Manage Client Sites',
                      desc: `${portfolioProjects.length} live websites configured`,
                    },
                    {
                      tab: 'services' as AdminTab,
                      eyebrow: 'Catalog',
                      title: 'Services & Pricing',
                      desc: 'Edit packages & deliverables',
                    },
                    {
                      tab: 'content' as AdminTab,
                      eyebrow: 'Website CMS',
                      title: 'Hero & Seasonal Theme',
                      desc: 'Update copy & festive banner',
                    },
                    {
                      tab: 'seo' as AdminTab,
                      eyebrow: 'Visibility',
                      title: 'SEO & Analytics',
                      desc: 'Meta tags, GA4 & Search Console',
                    },
                  ].map((card) => (
                    <button
                      key={card.tab}
                      onClick={() => setActiveTab(card.tab)}
                      className="border border-[#1A1D24]/12 bg-white p-5 text-left hover:border-[#B68D40] transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9A742F]">
                          {card.eyebrow}
                        </p>
                        <h4 className="font-serif text-xl text-[#1A1D24] mt-1">{card.title}</h4>
                        <p className="text-xs text-[#6B7280] mt-1.5">{card.desc}</p>
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1A1D24] mt-4 inline-flex items-center gap-1">
                        Open <ArrowRight className="w-3 h-3 text-[#9A742F]" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 2: CRM & LEAD PIPELINE (LUXEVACARE SPLIT-VIEW CRM)
              ================================================================ */}
          {activeTab === 'enquiries' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1D24]/12 pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A742F]">
                    CRM &amp; Lead Pipeline
                  </p>
                  <h2 className="font-serif text-3xl font-medium text-[#1A1D24] mt-1">
                    Client Enquiries &amp; Follow-Ups
                  </h2>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {localLeads.length > 0 && (
                    <button
                      onClick={() => setCrmView(crmView === 'live' ? 'local' : 'live')}
                      className="inline-flex items-center gap-1.5 border border-[#B68D40]/40 bg-[#B68D40]/10 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C6623]"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>
                        {crmView === 'live'
                          ? `Browser Backups (${localLeads.length})`
                          : `Live Database (${inquiries.length})`}
                      </span>
                    </button>
                  )}
                  <button
                    onClick={handleExportCsv}
                    disabled={filteredInquiries.length === 0}
                    className="inline-flex items-center gap-2 bg-[#1A1D24] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7F5F0] hover:bg-[#9A742F] transition-colors disabled:opacity-40"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {crmView === 'local' ? (
                <div className="border border-[#1A1D24]/12 bg-white p-6 space-y-4">
                  <p className="text-xs text-[#5A5F6B]">
                    Offline browser-saved leads (`localStorage`). Click <strong>Sync to Supabase</strong> on any un-synced item.
                  </p>
                  <div className="divide-y divide-[#1A1D24]/10">
                    {localLeads.map((lead) => (
                      <div key={lead.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-mono font-bold text-[#9A742F]">{lead.id}</div>
                          <div className="font-semibold text-[#1A1D24] text-sm mt-0.5">
                            {lead.name} — {lead.businessName}
                          </div>
                          <div className="text-[#6B7280] mt-0.5">
                            {lead.phone} • {lead.email} • {lead.budget}
                          </div>
                        </div>
                        {lead.supabaseSuccess ? (
                          <span className="border border-emerald-900/20 bg-emerald-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-900 self-start">
                            Synced
                          </span>
                        ) : (
                          <button
                            onClick={() => handleSyncLocalLead(lead)}
                            disabled={syncingLocalId === lead.id}
                            className="bg-[#1A1D24] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F7F5F0] hover:bg-[#9A742F] self-start"
                          >
                            {syncingLocalId === lead.id ? 'Syncing...' : 'Sync to Supabase'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {/* Filter Bar */}
                  <div className="border border-[#1A1D24]/12 bg-white p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                    <div className="relative flex-1">
                      <SearchIcon className="w-4 h-4 text-[#8A8F99] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search client, business, phone, email, or BB-Ref..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full border border-[#1A1D24]/15 bg-[#F7F5F0]/50 pl-9 pr-3 py-2 text-xs text-[#1A1D24] placeholder-[#8A8F99] focus:border-[#B68D40] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | InquiryStatus)}
                      className="border border-[#1A1D24]/15 bg-white px-3 py-2 text-xs text-[#1A1D24] focus:border-[#B68D40] focus:outline-none"
                    >
                      <option value="all">All Statuses ({inquiries.length})</option>
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label} ({inquiries.filter((i) => i.status === s.value).length})
                        </option>
                      ))}
                    </select>

                    <select
                      value={businessTypeFilter}
                      onChange={(e) => setBusinessTypeFilter(e.target.value)}
                      className="border border-[#1A1D24]/15 bg-white px-3 py-2 text-xs text-[#1A1D24] focus:border-[#B68D40] focus:outline-none"
                    >
                      <option value="all">All Business Types</option>
                      {businessTypes.map((bt) => (
                        <option key={bt} value={bt}>
                          {bt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* LuxevaCare Split-View CRM Grid (7 cols Table + 5 cols Live Inspector) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left 7 Columns: Lead Table */}
                    <div className="lg:col-span-7 border border-[#1A1D24]/12 bg-white overflow-hidden">
                      {filteredInquiries.length === 0 ? (
                        <div className="p-12 text-center text-xs text-[#7A7F8A]">
                          No enquiries found matching filters.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-[#1A1D24]/12 bg-[#F7F5F0] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5A5F6B]">
                                <th className="py-3 px-4">Client</th>
                                <th className="py-3 px-4">Business &amp; Budget</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 px-4">Date</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#1A1D24]/10">
                              {filteredInquiries.map((lead) => {
                                const isSelected = selectedLead?.id === lead.id;
                                return (
                                  <tr
                                    key={lead.id}
                                    onClick={() => setSelectedLeadId(lead.id)}
                                    className={`cursor-pointer transition-colors ${
                                      isSelected
                                        ? 'bg-[#B68D40]/10'
                                        : 'hover:bg-[#F7F5F0]/70'
                                    }`}
                                  >
                                    <td className="py-3.5 px-4 align-top">
                                      <div className="font-semibold text-[#1A1D24]">{lead.full_name}</div>
                                      <div className="text-[11px] text-[#6B7280] mt-0.5">{lead.phone}</div>
                                      <div className="font-mono text-[10px] text-[#9A742F] mt-0.5">
                                        {lead.reference_id}
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4 align-top">
                                      <div className="font-medium text-[#1A1D24]">{lead.business_name}</div>
                                      <div className="text-[11px] text-[#6B7280] mt-0.5">{lead.business_type}</div>
                                      <div className="text-[11px] font-semibold text-emerald-800 mt-0.5">
                                        {lead.budget}
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4 align-top">
                                      <span
                                        className={`inline-block border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${getStatusBadge(
                                          lead.status
                                        )}`}
                                      >
                                        {lead.status}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-4 align-top text-[11px] text-[#6B7280] whitespace-nowrap">
                                      {formatIndianDate(lead.created_at)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Right 5 Columns: Live Lead Inspector */}
                    <div className="lg:col-span-5 border border-[#1A1D24]/12 bg-white p-6 space-y-5">
                      {!selectedLead ? (
                        <div className="py-16 text-center text-xs text-[#7A7F8A]">
                          Select an enquiry from the list to inspect details, update status, or log notes.
                        </div>
                      ) : (
                        <>
                          <div className="pb-4 border-b border-[#1A1D24]/10 flex items-start justify-between gap-3">
                            <div>
                              <span className="font-mono text-[11px] font-semibold text-[#9A742F]">
                                {selectedLead.reference_id}
                              </span>
                              <h3 className="font-serif text-2xl font-medium text-[#1A1D24] mt-0.5">
                                {selectedLead.business_name}
                              </h3>
                              <p className="text-xs text-[#5A5F6B] mt-0.5">
                                {selectedLead.full_name} • {selectedLead.business_type}
                              </p>
                            </div>
                            <span
                              className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${getStatusBadge(
                                selectedLead.status
                              )}`}
                            >
                              {selectedLead.status}
                            </span>
                          </div>

                          {/* Quick Contact Actions */}
                          <div className="grid grid-cols-3 gap-2">
                            <a
                              href={`https://wa.me/${normalizeWhatsAppPhone(selectedLead.phone)}?text=${encodeURIComponent(
                                `Hi ${selectedLead.full_name}, thanks for contacting BuilderBob regarding ${selectedLead.business_name} (Ref: ${selectedLead.reference_id}). When is a good time for a quick call?`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center gap-1.5 border border-emerald-900/20 bg-emerald-50 py-2 text-[11px] font-semibold text-emerald-950 hover:bg-emerald-100 transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>
                            <a
                              href={`tel:${selectedLead.phone}`}
                              className="flex items-center justify-center gap-1.5 border border-[#1A1D24]/15 bg-[#F7F5F0] py-2 text-[11px] font-semibold text-[#1A1D24] hover:border-[#B68D40] transition-colors"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>Call</span>
                            </a>
                            <a
                              href={`mailto:${selectedLead.email}?subject=${encodeURIComponent(
                                `BuilderBob Consultation — ${selectedLead.business_name} (${selectedLead.reference_id})`
                              )}`}
                              className="flex items-center justify-center gap-1.5 border border-[#1A1D24]/15 bg-[#F7F5F0] py-2 text-[11px] font-semibold text-[#1A1D24] hover:border-[#B68D40] transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Email</span>
                            </a>
                          </div>

                          {/* Key Info Grid */}
                          <div className="grid grid-cols-2 gap-3 bg-[#F7F5F0] border border-[#1A1D24]/10 p-3.5 text-xs">
                            <div>
                              <div className="text-[9px] uppercase tracking-[0.16em] text-[#7A7F8A]">Phone</div>
                              <div className="font-medium text-[#1A1D24] mt-0.5">{selectedLead.phone}</div>
                            </div>
                            <div>
                              <div className="text-[9px] uppercase tracking-[0.16em] text-[#7A7F8A]">Estimated Budget</div>
                              <div className="font-semibold text-emerald-900 mt-0.5">{selectedLead.budget}</div>
                            </div>
                            <div className="col-span-2">
                              <div className="text-[9px] uppercase tracking-[0.16em] text-[#7A7F8A]">Email</div>
                              <div className="font-medium text-[#1A1D24] mt-0.5 break-all">{selectedLead.email}</div>
                            </div>
                            <div className="col-span-2">
                              <div className="text-[9px] uppercase tracking-[0.16em] text-[#7A7F8A]">Services Requested</div>
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {(selectedLead.services_interested || []).map((s) => (
                                  <span
                                    key={s}
                                    className="border border-[#B68D40]/35 bg-[#B68D40]/10 px-2 py-0.5 text-[10px] font-semibold text-[#8C6623]"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Customer Message */}
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5F6B] mb-1.5">
                              Customer Message
                            </div>
                            <div className="border border-[#1A1D24]/12 bg-[#F7F5F0]/60 p-3 text-xs text-[#1A1D24] leading-relaxed whitespace-pre-wrap">
                              {selectedLead.requirements || 'No additional requirements provided.'}
                            </div>
                          </div>

                          {/* Lead Status Selector */}
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5F6B] mb-1.5">
                              Lead Status
                            </label>
                            <select
                              value={selectedLead.status}
                              onChange={(e) =>
                                handleStatusChange(selectedLead, e.target.value as InquiryStatus)
                              }
                              className="w-full border border-[#1A1D24]/15 bg-white px-3 py-2 text-xs font-semibold text-[#1A1D24] focus:border-[#B68D40] focus:outline-none"
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Assigned Team Member */}
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5F6B] mb-1.5">
                              Assigned Team Member
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Shaman / Sales Lead"
                              value={assigneeDraft}
                              onChange={(e) => setAssigneeDraft(e.target.value)}
                              className="w-full border border-[#1A1D24]/15 bg-white px-3 py-2 text-xs text-[#1A1D24] placeholder-[#9CA3AF] focus:border-[#B68D40] focus:outline-none"
                            />
                          </div>

                          {/* Internal Agency Notes */}
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5A5F6B] mb-1.5">
                              Internal Agency Notes
                            </label>
                            <textarea
                              rows={3}
                              placeholder="Log discovery call notes, proposal amount, follow-up date..."
                              value={notesDraft}
                              onChange={(e) => setNotesDraft(e.target.value)}
                              className="w-full border border-[#1A1D24]/15 bg-white px-3 py-2 text-xs text-[#1A1D24] placeholder-[#9CA3AF] focus:border-[#B68D40] focus:outline-none resize-none"
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1A1D24]/10">
                            {confirmDeleteId === selectedLead.id ? (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleDeleteLead(selectedLead)}
                                  className="bg-red-700 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-red-800"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="border border-[#1A1D24]/20 px-2.5 py-2 text-[10px] uppercase text-[#5A5F6B]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setConfirmDeleteId(selectedLead.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-red-800 hover:underline"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            )}

                            <button
                              onClick={handleSaveNotesAndAssignment}
                              disabled={savingMeta}
                              className="inline-flex items-center gap-1.5 bg-[#1A1D24] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F7F5F0] hover:bg-[#9A742F] transition-colors disabled:opacity-50"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>{savingMeta ? 'Saving...' : 'Save Notes & Assignment'}</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: PORTFOLIO CMS */}
          {activeTab === 'projects' && (
            <PortfolioCmsPanel
              projects={portfolioProjects}
              actorEmail={actorEmail}
              onRefresh={loadAllPortalData}
              onNotify={showToast}
            />
          )}

          {/* TAB 4: SERVICES & PRICING CMS */}
          {activeTab === 'services' && (
            <ServicesCmsPanel
              cmsMap={cmsMap}
              actorEmail={actorEmail}
              onRefresh={loadAllPortalData}
              onNotify={showToast}
            />
          )}

          {/* TAB 5: WEBSITE CONTENT CMS */}
          {activeTab === 'content' && (
            <WebsiteContentCmsPanel
              cmsMap={cmsMap}
              actorEmail={actorEmail}
              onRefresh={loadAllPortalData}
              onNotify={showToast}
            />
          )}

          {/* TAB 6: SEO MANAGEMENT */}
          {activeTab === 'seo' && (
            <SeoManagementPanel
              cmsMap={cmsMap}
              actorEmail={actorEmail}
              onRefresh={loadAllPortalData}
              onNotify={showToast}
            />
          )}

          {/* TAB 7: WEBSITE SETTINGS */}
          {activeTab === 'settings' && (
            <WebsiteSettingsPanel
              cmsMap={cmsMap}
              actorEmail={actorEmail}
              onRefresh={loadAllPortalData}
              onNotify={showToast}
            />
          )}

          {/* TAB 8: ADMIN USERS & SECURITY AUDIT LOG */}
          {activeTab === 'users' && (
            <UsersAuditPanel actorEmail={actorEmail} auditLogs={auditLogs} />
          )}
        </div>
      </div>
    </div>
  );
};
