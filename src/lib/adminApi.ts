import { supabase } from './supabase';
import type { Database, Json } from '../types/supabase';

export type PortfolioProjectRow = Database['public']['Tables']['portfolio_projects']['Row'];
export type PortfolioProjectInsert = Database['public']['Tables']['portfolio_projects']['Insert'];
export type SiteCmsRow = Database['public']['Tables']['site_cms']['Row'];
export type AuditLogRow = Database['public']['Tables']['admin_audit_logs']['Row'];

/* ---------------- Audit Logging ---------------- */
export async function logAdminAction(
  actorEmail: string,
  action: string,
  entityType: string,
  entityId?: string,
  details?: Record<string, unknown>
): Promise<void> {
  try {
    await supabase.from('admin_audit_logs').insert({
      actor_email: actorEmail,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      details: (details || {}) as Json,
    });
  } catch {
    // Non-blocking audit log
  }
}

export async function fetchAuditLogs(limit = 50): Promise<{ data: AuditLogRow[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('admin_audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) return { data: [], error: error.message };
    return { data: data || [], error: null };
  } catch (err: any) {
    return { data: [], error: err?.message || 'Failed to load audit logs.' };
  }
}

/* ---------------- Portfolio CMS ---------------- */
export async function fetchPortfolioProjects(): Promise<{ data: PortfolioProjectRow[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('portfolio_projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error) return { data: [], error: error.message };
    return { data: data || [], error: null };
  } catch (err: any) {
    return { data: [], error: err?.message || 'Failed to load portfolio projects.' };
  }
}

export async function savePortfolioProject(
  project: PortfolioProjectInsert & { id?: string },
  actorEmail: string
): Promise<{ data: PortfolioProjectRow | null; error: string | null }> {
  try {
    const payload = {
      slug: project.slug,
      name: project.name,
      domain: project.domain,
      url: project.url,
      category: project.category,
      industry: project.industry,
      location: project.location || 'Bengaluru, Karnataka',
      tagline: project.tagline || '',
      description: project.description || '',
      highlights: project.highlights || [],
      deliverables: project.deliverables || [],
      accent_color: project.accent_color || '#10B981',
      status: project.status || 'published',
      featured: project.featured ?? true,
      sort_order: project.sort_order ?? 0,
      seo_title: project.seo_title || null,
      seo_description: project.seo_description || null,
      updated_at: new Date().toISOString(),
    };

    if (project.id) {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .update(payload)
        .eq('id', project.id)
        .select()
        .single();
      if (error) return { data: null, error: error.message };
      await logAdminAction(actorEmail, 'Updated portfolio project', 'portfolio', data.slug, { name: data.name });
      return { data, error: null };
    } else {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .insert(payload)
        .select()
        .single();
      if (error) return { data: null, error: error.message };
      await logAdminAction(actorEmail, 'Created portfolio project', 'portfolio', data.slug, { name: data.name });
      return { data, error: null };
    }
  } catch (err: any) {
    return { data: null, error: err?.message || 'Failed to save portfolio project.' };
  }
}

export async function deletePortfolioProject(
  id: string,
  name: string,
  actorEmail: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('portfolio_projects').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    await logAdminAction(actorEmail, 'Deleted portfolio project', 'portfolio', id, { name });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to delete project.' };
  }
}

/* ---------------- Site CMS & Global Settings ---------------- */
export async function fetchAllSiteCms(): Promise<{ data: Record<string, SiteCmsRow>; error: string | null }> {
  try {
    const { data, error } = await supabase.from('site_cms').select('*');
    if (error) return { data: {}, error: error.message };
    const map: Record<string, SiteCmsRow> = {};
    (data || []).forEach((row) => {
      map[row.key] = row;
    });
    return { data: map, error: null };
  } catch (err: any) {
    return { data: {}, error: err?.message || 'Failed to load CMS content.' };
  }
}

export async function upsertSiteCms(
  key: string,
  section: string,
  dataObj: Record<string, unknown>,
  actorEmail: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('site_cms').upsert({
      key,
      section,
      data: dataObj as Json,
      updated_by: actorEmail,
      updated_at: new Date().toISOString(),
    });
    if (error) return { success: false, error: error.message };
    await logAdminAction(actorEmail, `Updated ${section} (${key})`, 'cms', key);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save CMS section.' };
  }
}

/* ---------------- Lead Assignment + Notes Update ---------------- */
export async function updateLeadMetadataFields(
  id: string,
  currentMetadata: Json,
  patch: Record<string, unknown>,
  actorEmail: string,
  referenceId: string
): Promise<{ success: boolean; metadata?: Json; error?: string }> {
  try {
    const baseMeta =
      currentMetadata && typeof currentMetadata === 'object' && !Array.isArray(currentMetadata)
        ? { ...currentMetadata }
        : {};
    const updatedMeta: Json = {
      ...baseMeta,
      ...patch,
      updated_by: actorEmail,
      notes_updated_at: new Date().toISOString(),
    } as Json;

    const { error } = await supabase
      .from('inquiries')
      .update({ metadata: updatedMeta, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    await logAdminAction(actorEmail, 'Updated enquiry notes/assignment', 'inquiry', referenceId, patch);
    return { success: true, metadata: updatedMeta };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update enquiry.' };
  }
}
