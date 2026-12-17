import { createClient } from '@supabase/supabase-js';
import { Database, Json } from '../types/supabase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://nocfaiidocdahsxejjov.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vY2ZhaWlkb2NkYWhzeGVqam92Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMwODY2MTYsImV4cCI6MjEwODY2MjYxNn0.BTyE5NYooVES1ZhCZQAPMOpu0P5QxklgdVldXMUB2Cc';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

export type InquiryRow = Database['public']['Tables']['inquiries']['Row'];
export type InquiryStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'archived';

export interface InquirySubmissionPayload {
  reference_id: string;
  full_name: string;
  business_name: string;
  phone: string;
  email: string;
  business_type: string;
  services_interested: string[];
  budget: string;
  requirements?: string;
  source?: string;
  metadata?: Record<string, any>;
}

/**
 * Submit an inquiry directly to the Supabase backend.
 * Uses anon key with INSERT permission under Row Level Security.
 */
export async function submitInquiryToSupabase(payload: InquirySubmissionPayload) {
  try {
    const { error } = await supabase
      .from('inquiries')
      .insert({
        reference_id: payload.reference_id,
        full_name: payload.full_name,
        business_name: payload.business_name,
        phone: payload.phone,
        email: payload.email,
        business_type: payload.business_type,
        services_interested: payload.services_interested,
        budget: payload.budget,
        requirements: payload.requirements || null,
        source: payload.source || 'website_lead_form',
        metadata: payload.metadata || {},
      });

    if (error) {
      console.error('[Supabase Insert Error]:', error);
      return { success: false, error: error.message };
    }

    return { 
      success: true, 
      data: { reference_id: payload.reference_id } 
    };
  } catch (err: any) {
    console.error('[Supabase Network/Runtime Exception]:', err);
    return { success: false, error: err?.message || 'Network error occurred while contacting backend.' };
  }
}

/**
 * Admin helpers — require an authenticated Supabase session under RLS.
 */
export async function fetchAllInquiries(): Promise<{ data: InquiryRow[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], error: error.message };
    }
    return { data: data || [], error: null };
  } catch (err: any) {
    return { data: [], error: err?.message || 'Failed to load inquiries from Supabase.' };
  }
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('inquiries')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update status.' };
  }
}

export async function updateInquiryAdminNotes(
  id: string,
  currentMetadata: Json,
  notes: string
): Promise<{ success: boolean; metadata?: Json; error?: string }> {
  try {
    const baseMeta =
      currentMetadata && typeof currentMetadata === 'object' && !Array.isArray(currentMetadata)
        ? { ...currentMetadata }
        : {};
    const updatedMeta: Json = {
      ...baseMeta,
      admin_notes: notes,
      notes_updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('inquiries')
      .update({ metadata: updatedMeta, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    return { success: true, metadata: updatedMeta };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save notes.' };
  }
}

export async function deleteInquiryById(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('inquiries').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to delete inquiry.' };
  }
}
