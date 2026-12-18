export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      inquiries: {
        Row: {
          budget: string
          business_name: string
          business_type: string
          created_at: string
          email: string
          full_name: string
          id: string
          metadata: Json
          phone: string
          reference_id: string
          requirements: string | null
          services_interested: string[]
          source: string
          status: string
          updated_at: string
        }
        Insert: {
          budget: string
          business_name: string
          business_type: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          metadata?: Json
          phone: string
          reference_id: string
          requirements?: string | null
          services_interested?: string[]
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          budget?: string
          business_name?: string
          business_type?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          metadata?: Json
          phone?: string
          reference_id?: string
          requirements?: string | null
          services_interested?: string[]
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      portfolio_projects: {
        Row: {
          id: string
          slug: string
          name: string
          domain: string
          url: string
          category: string
          industry: string
          location: string
          tagline: string
          description: string
          highlights: string[]
          deliverables: string[]
          accent_color: string
          status: string
          featured: boolean
          sort_order: number
          seo_title: string | null
          seo_description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          domain: string
          url: string
          category: string
          industry: string
          location?: string
          tagline?: string
          description?: string
          highlights?: string[]
          deliverables?: string[]
          accent_color?: string
          status?: string
          featured?: boolean
          sort_order?: number
          seo_title?: string | null
          seo_description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          domain?: string
          url?: string
          category?: string
          industry?: string
          location?: string
          tagline?: string
          description?: string
          highlights?: string[]
          deliverables?: string[]
          accent_color?: string
          status?: string
          featured?: boolean
          sort_order?: number
          seo_title?: string | null
          seo_description?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_cms: {
        Row: {
          key: string
          section: string
          data: Json
          updated_by: string | null
          updated_at: string
        }
        Insert: {
          key: string
          section?: string
          data?: Json
          updated_by?: string | null
          updated_at?: string
        }
        Update: {
          key?: string
          section?: string
          data?: Json
          updated_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          id: string
          actor_email: string
          action: string
          entity_type: string
          entity_id: string | null
          details: Json
          created_at: string
        }
        Insert: {
          id?: string
          actor_email: string
          action: string
          entity_type: string
          entity_id?: string | null
          details?: Json
          created_at?: string
        }
        Update: {
          id?: string
          actor_email?: string
          action?: string
          entity_type?: string
          entity_id?: string | null
          details?: Json
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
