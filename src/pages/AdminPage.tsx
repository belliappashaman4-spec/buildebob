import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Download,
  MessageSquare,
  PhoneCall,
  Mail,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  Clock,
  Users,
  TrendingUp,
  AlertCircle,
  ExternalLink,
  Save,
  EyeOff,
  Building2,
  Calendar,
  Tag,
  IndianRupee,
  FileText,
  ArrowLeft,
  Database,
  UploadCloud,
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { BrandLogo } from '../components/common/BrandLogo';
import {
  supabase,
  fetchAllInquiries,
  updateInquiryStatus,
  updateInquiryAdminNotes,
  deleteInquiryById,
  submitInquiryToSupabase,
  InquiryRow,
  InquiryStatus,
} from '../lib/supabase';

const STATUS_OPTIONS: { value: InquiryStatus; label: string; color: string }[] = [
  { value: 'new', label: 'New', color: 'bg-sky-500/15 text-sky-300 border-sky-500/35' },
  { value: 'contacted', label: 'Contacted', color: 'bg-amber-500/15 text-amber-300 border-amber-500/35' },
  { value: 'qualified', label: 'Qualified', color: 'bg-purple-500/15 text-purple-300 border-purple-500/35' },
  { value: 'converted', label: 'Converted', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' },
  { value: 'archived', label: 'Archived', color: 'bg-slate-700/40 text-slate-400 border-slate-600/40' },
];

function getStatusBadgeClass(status: string): string {
  const found = STATUS_OPTIONS.find((s) => s.value === status);
  return found ? found.color : 'bg-slate-700/40 text-slate-300 border-slate-600/40';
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

function extractAdminNotes(metadata: InquiryRow['metadata']): string {
  if (metadata && typeof metadata === 'object' && !Array.isArray(metadata)) {
    const val = (metadata as Record<string, unknown>).admin_notes;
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

  // Login Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard Data State
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [activeTab, setActiveTab] = useState<'supabase' | 'local'>('supabase');

  // Detail Drawer / Notes State
  const [selectedLead, setSelectedLead] = useState<InquiryRow | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedToast, setNotesSavedToast] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Local Storage Backups
  const [localLeads, setLocalLeads] = useState<LocalBackupLead[]>([]);
  const [syncingLocalId, setSyncingLocalId] = useState<string | null>(null);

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

  const loadInquiries = async () => {
    setLoadingData(true);
    setDataError(null);
    const { data, error } = await fetchAllInquiries();
    if (error) {
      setDataError(error);
    } else {
      setInquiries(data);
    }
    loadLocalBackups();
    setLoadingData(false);
  };

  useEffect(() => {
    if (session) {
      loadInquiries();
    }
  }, [session]);

  const handleLogin = async (e: React.FormEvent) => {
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

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setInquiries([]);
    setSelectedLead(null);
  };

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    const previous = inquiries;
    setInquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    if (selectedLead?.id === id) {
      setSelectedLead((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }

    const res = await updateInquiryStatus(id, nextStatus);
    if (!res.success) {
      setInquiries(previous);
      setDataError(res.error || 'Could not update lead status.');
    }
  };

  const openLeadDetail = (lead: InquiryRow) => {
    setSelectedLead(lead);
    setNotesDraft(extractAdminNotes(lead.metadata));
    setNotesSavedToast(false);
    setConfirmDeleteId(null);
  };

  const handleSaveNotes = async () => {
    if (!selectedLead) return;
    setSavingNotes(true);
    setNotesSavedToast(false);
    const res = await updateInquiryAdminNotes(selectedLead.id, selectedLead.metadata, notesDraft);
    if (res.success && res.metadata) {
      setInquiries((prev) =>
        prev.map((item) => (item.id === selectedLead.id ? { ...item, metadata: res.metadata! } : item))
      );
      setSelectedLead((prev) => (prev ? { ...prev, metadata: res.metadata! } : null));
      setNotesSavedToast(true);
      setTimeout(() => setNotesSavedToast(false), 2500);
    } else {
      setDataError(res.error || 'Failed to save internal notes.');
    }
    setSavingNotes(false);
  };

  const handleDeleteLead = async (id: string) => {
    setDeletingId(id);
    const res = await deleteInquiryById(id);
    if (res.success) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      if (selectedLead?.id === id) setSelectedLead(null);
      setConfirmDeleteId(null);
    } else {
      setDataError(res.error || 'Failed to delete lead.');
    }
    setDeletingId(null);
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

    if (res.success) {
      const updated = localLeads.map((l) =>
        l.id === lead.id ? { ...l, supabaseSuccess: true } : l
      );
      setLocalLeads(updated);
      try {
        localStorage.setItem('builderbob_leads', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      await loadInquiries();
    } else {
      setDataError(res.error || 'Sync failed.');
    }
    setSyncingLocalId(null);
  };

  // Filtered Inquiries
  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((lead) => {
      if (statusFilter !== 'all' && lead.status !== statusFilter) return false;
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
  }, [inquiries, searchQuery, statusFilter]);

  // Metrics
  const stats = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return {
      total: inquiries.length,
      newCount: inquiries.filter((i) => i.status === 'new').length,
      inProgress: inquiries.filter((i) => i.status === 'contacted' || i.status === 'qualified').length,
      converted: inquiries.filter((i) => i.status === 'converted').length,
      thisWeek: inquiries.filter((i) => new Date(i.created_at).getTime() >= sevenDaysAgo).length,
    };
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
      'Admin Notes',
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
      extractAdminNotes(lead.metadata),
    ]);

    const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `builderbob-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Loading auth state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#090D16] flex items-center justify-center">
        <SeoHead title="Admin Dashboard" noIndex={true} />
        <div className="flex items-center gap-3 text-slate-400 text-sm">
          <RefreshCw className="w-5 h-5 animate-spin text-brand-400" />
          <span>Checking admin session...</span>
        </div>
      </div>
    );
  }

  // Unauthenticated -> Login Screen
  if (!session) {
    return (
      <div className="min-h-screen bg-[#090D16] bg-grid-pattern flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
        <SeoHead title="Admin Login" description="Restricted BuilderBob Admin Portal" noIndex={true} />

        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-brand-600/15 blur-[120px] rounded-full pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-8">
            <Link to="/" className="inline-block mb-4">
              <BrandLogo variant="light" imgClassName="h-11 w-auto mx-auto" />
            </Link>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 text-xs font-semibold mb-3">
              <Lock className="w-3.5 h-3.5 text-brand-400" />
              <span>Admin CRM Portal</span>
            </div>
            <h1 className="text-2xl font-extrabold font-display text-white">
              Sign in to BuilderBob Admin
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
              Manage incoming client enquiries, lead statuses, and WhatsApp follow-ups.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5 backdrop-blur-md"
          >
            {loginError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="admin@builderbob.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-brand-500 text-white placeholder-slate-500 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 pr-11 rounded-xl bg-slate-950 border border-slate-800 focus:border-brand-500 text-white placeholder-slate-500 text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 shadow-lg shadow-brand-600/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loginLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Sign In to Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="text-center mt-6">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to BuilderBob Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated -> Full Admin CRM Dashboard
  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col">
      <SeoHead title="Admin Dashboard" description="BuilderBob Lead Management CRM" noIndex={true} />

      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center">
              <BrandLogo variant="light" imgClassName="h-8 sm:h-9 w-auto" />
            </Link>
            <span className="h-5 w-[1px] bg-slate-800 hidden sm:inline-block" />
            <span className="px-2.5 py-1 rounded-md bg-brand-500/15 border border-brand-500/30 text-brand-300 text-xs font-bold uppercase tracking-wider">
              Admin CRM
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {session.user.email}
            </span>

            <a
              href="https://supabase.com/dashboard/project/nocfaiidocdahsxejjov/editor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Supabase DB</span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </a>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 hover:text-white transition-colors"
            >
              <span>View Site</span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </Link>

            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-300 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
              <span>Total Enquiries</span>
              <Users className="w-4 h-4 text-brand-400" />
            </div>
            <div className="text-3xl font-extrabold font-display text-white">{stats.total}</div>
            <div className="text-[11px] text-slate-500 mt-1">All recorded leads</div>
          </div>

          <div className="bg-slate-900/80 border border-sky-500/30 rounded-2xl p-5">
            <div className="flex items-center justify-between text-sky-300 text-xs font-medium mb-2">
              <span>New / Uncontacted</span>
              <Clock className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-3xl font-extrabold font-display text-white">{stats.newCount}</div>
            <div className="text-[11px] text-sky-300/70 mt-1">Needs follow-up</div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-amber-300 text-xs font-medium mb-2">
              <span>In Progress</span>
              <TrendingUp className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-3xl font-extrabold font-display text-white">{stats.inProgress}</div>
            <div className="text-[11px] text-slate-500 mt-1">Contacted &amp; Qualified</div>
          </div>

          <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-5">
            <div className="flex items-center justify-between text-emerald-300 text-xs font-medium mb-2">
              <span>Converted</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold font-display text-white">{stats.converted}</div>
            <div className="text-[11px] text-emerald-300/70 mt-1">Won projects</div>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
              <span>Last 7 Days</span>
              <Calendar className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-3xl font-extrabold font-display text-white">{stats.thisWeek}</div>
            <div className="text-[11px] text-slate-500 mt-1">Recent momentum</div>
          </div>
        </div>

        {/* Error Banner */}
        {dataError && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <span>{dataError}</span>
            </div>
            <button
              onClick={() => setDataError(null)}
              className="text-rose-300 hover:text-white p-1"
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Source Tabs & Toolbar */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Tabs */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('supabase')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 ${
                  activeTab === 'supabase'
                    ? 'bg-brand-600 text-white shadow'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Live Database ({inquiries.length})</span>
              </button>

              {localLeads.length > 0 && (
                <button
                  onClick={() => setActiveTab('local')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 ${
                    activeTab === 'local'
                      ? 'bg-amber-600 text-white shadow'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Browser Backups ({localLeads.length})</span>
                </button>
              )}
            </div>

            {/* Search & Action Buttons */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search name, business, phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-brand-500 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <button
                onClick={loadInquiries}
                disabled={loadingData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin text-brand-400' : ''}`} />
                <span>Refresh</span>
              </button>

              <button
                onClick={handleExportCsv}
                disabled={filteredInquiries.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/35 text-xs font-semibold text-emerald-300 transition-colors disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Status Filter Pills */}
          {activeTab === 'supabase' && (
            <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-800/80">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-white text-slate-950 border-white font-semibold'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                All ({inquiries.length})
              </button>
              {STATUS_OPTIONS.map((opt) => {
                const count = inquiries.filter((i) => i.status === opt.value).length;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setStatusFilter(opt.value)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      statusFilter === opt.value
                        ? opt.color + ' font-semibold'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {opt.label} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Supabase Live Leads Table */}
        {activeTab === 'supabase' && (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            {loadingData && inquiries.length === 0 ? (
              <div className="p-16 text-center text-slate-400 text-sm flex flex-col items-center gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-brand-400" />
                <span>Loading enquiries from Supabase...</span>
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="p-16 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white">No enquiries found</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {inquiries.length === 0
                    ? 'New submissions from your website contact and demo forms will appear here automatically.'
                    : 'No enquiries match your current search or status filter.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[11px]">
                      <th className="py-3.5 px-4">Ref &amp; Date</th>
                      <th className="py-3.5 px-4">Client &amp; Business</th>
                      <th className="py-3.5 px-4">Services &amp; Budget</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredInquiries.map((lead) => {
                      const waPhone = normalizeWhatsAppPhone(lead.phone);
                      const waMessage = encodeURIComponent(
                        `Hi ${lead.full_name}, thanks for contacting BuilderBob regarding ${lead.business_name} (Ref: ${lead.reference_id}). When is a good time for a quick 10-min call?`
                      );

                      return (
                        <tr
                          key={lead.id}
                          className="hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <div className="font-mono font-bold text-brand-400">{lead.reference_id}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {formatIndianDate(lead.created_at)}
                            </div>
                          </td>

                          <td className="py-4 px-4 align-top">
                            <div className="font-semibold text-white text-sm">{lead.full_name}</div>
                            <div className="text-slate-300 font-medium mt-0.5">{lead.business_name}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{lead.business_type}</div>
                            <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                              <span>{lead.phone}</span>
                              <span>•</span>
                              <span className="truncate max-w-[180px]">{lead.email}</span>
                            </div>
                          </td>

                          <td className="py-4 px-4 align-top">
                            <div className="flex flex-wrap gap-1.5 mb-2 max-w-xs">
                              {(lead.services_interested || []).map((svc) => (
                                <span
                                  key={svc}
                                  className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 text-[11px] text-slate-300"
                                >
                                  {svc}
                                </span>
                              ))}
                            </div>
                            <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                              <IndianRupee className="w-3 h-3" />
                              <span>{lead.budget}</span>
                            </div>
                          </td>

                          <td className="py-4 px-4 align-top">
                            <select
                              value={lead.status}
                              onChange={(e) => handleStatusChange(lead.id, e.target.value as InquiryStatus)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border bg-slate-950 focus:outline-none cursor-pointer ${getStatusBadgeClass(
                                lead.status
                              )}`}
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <a
                                href={`https://wa.me/${waPhone}?text=${waMessage}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Follow up on WhatsApp"
                                className="p-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/30 transition-colors"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </a>
                              <a
                                href={`tel:${lead.phone}`}
                                title="Call client"
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                              >
                                <PhoneCall className="w-4 h-4" />
                              </a>
                              <a
                                href={`mailto:${lead.email}?subject=${encodeURIComponent(
                                  `BuilderBob Consultation — ${lead.business_name} (${lead.reference_id})`
                                )}`}
                                title="Email client"
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                              >
                                <Mail className="w-4 h-4" />
                              </a>
                              <button
                                onClick={() => openLeadDetail(lead)}
                                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-brand-600/20 hover:bg-brand-600/35 text-brand-300 border border-brand-500/30 font-semibold transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Details</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Local Browser Backups Tab */}
        {activeTab === 'local' && (
          <div className="bg-slate-900/70 border border-amber-500/30 rounded-2xl p-6 space-y-4">
            <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/25 rounded-xl p-3.5">
              These enquiries were saved locally in this browser as an offline backup. If any failed to reach Supabase while the database was paused, click <strong>Sync to Supabase</strong>.
            </div>
            <div className="space-y-3">
              {localLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-brand-400">{lead.id}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          lead.supabaseSuccess
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {lead.supabaseSuccess ? 'Synced' : 'Local Only'}
                      </span>
                    </div>
                    <div className="text-white font-semibold mt-1">
                      {lead.name} — {lead.businessName}
                    </div>
                    <div className="text-slate-400 mt-0.5">
                      {lead.phone} • {lead.email} • {lead.budget}
                    </div>
                  </div>
                  {!lead.supabaseSuccess && (
                    <button
                      onClick={() => handleSyncLocalLead(lead)}
                      disabled={syncingLocalId === lead.id}
                      className="px-3.5 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-semibold inline-flex items-center gap-1.5 self-start sm:self-center"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{syncingLocalId === lead.id ? 'Syncing...' : 'Sync to Supabase'}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Lead Detail Slide-Over Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="fixed inset-0" onClick={() => setSelectedLead(null)} />
          <div className="relative z-10 w-full max-w-lg bg-[#0B1120] border-l border-slate-800 h-full overflow-y-auto p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="font-mono text-xs font-bold text-brand-400">
                    {selectedLead.reference_id}
                  </span>
                  <h2 className="text-xl font-bold font-display text-white mt-1">
                    {selectedLead.business_name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Submitted {formatIndianDate(selectedLead.created_at)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Close details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Lead Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleStatusChange(selectedLead.id, opt.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        selectedLead.status === opt.value
                          ? opt.color
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Info */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2.5 text-slate-200">
                  <Users className="w-4 h-4 text-brand-400" />
                  <span className="font-semibold">{selectedLead.full_name}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-300">
                  <Building2 className="w-4 h-4 text-slate-500" />
                  <span>{selectedLead.business_type}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-300">
                  <PhoneCall className="w-4 h-4 text-emerald-400" />
                  <a href={`tel:${selectedLead.phone}`} className="hover:text-white hover:underline">
                    {selectedLead.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2.5 text-slate-300">
                  <Mail className="w-4 h-4 text-sky-400" />
                  <a href={`mailto:${selectedLead.email}`} className="hover:text-white hover:underline">
                    {selectedLead.email}
                  </a>
                </div>
                <div className="flex items-center gap-2.5 text-emerald-300 font-semibold">
                  <IndianRupee className="w-4 h-4 text-emerald-400" />
                  <span>Budget: {selectedLead.budget}</span>
                </div>
              </div>

              {/* Services */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-brand-400" />
                  <span>Services Interested In</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(selectedLead.services_interested || []).map((svc) => (
                    <span
                      key={svc}
                      className="px-2.5 py-1 rounded-lg bg-brand-500/10 border border-brand-500/25 text-brand-300 text-xs font-medium"
                    >
                      {svc}
                    </span>
                  ))}
                </div>
              </div>

              {/* Client Requirements */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-brand-400" />
                  <span>Client Requirements / Notes</span>
                </div>
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selectedLead.requirements || 'No additional requirements provided.'}
                </div>
              </div>

              {/* Internal Admin Notes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Internal Admin Notes
                  </label>
                  {notesSavedToast && (
                    <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                    </span>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add call notes, quote sent, follow-up date..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-brand-500 text-xs text-white placeholder-slate-500 focus:outline-none resize-none"
                />
                <button
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition-colors disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingNotes ? 'Saving...' : 'Save Notes'}</span>
                </button>
              </div>
            </div>

            {/* Footer Actions inside Drawer */}
            <div className="pt-6 mt-8 border-t border-slate-800 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`https://wa.me/${normalizeWhatsAppPhone(selectedLead.phone)}?text=${encodeURIComponent(
                    `Hi ${selectedLead.full_name}, thanks for contacting BuilderBob regarding ${selectedLead.business_name} (Ref: ${selectedLead.reference_id}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Client</span>
                </a>
                <a
                  href={`tel:${selectedLead.phone}`}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call Client</span>
                </a>
              </div>

              {confirmDeleteId === selectedLead.id ? (
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30">
                  <span className="text-xs text-rose-200 font-medium">Permanently delete this lead?</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDeleteLead(selectedLead.id)}
                      disabled={deletingId === selectedLead.id}
                      className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                    >
                      {deletingId === selectedLead.id ? 'Deleting...' : 'Confirm Delete'}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDeleteId(selectedLead.id)}
                  className="w-full py-2 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Enquiry</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
