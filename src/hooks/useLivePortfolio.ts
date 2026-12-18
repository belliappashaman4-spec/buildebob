import { useEffect, useState } from 'react';
import { siteConfig, LiveProject } from '../config/site';
import { supabase } from '../lib/supabase';

export function useLivePortfolio(featuredOnly = false): LiveProject[] {
  const [projects, setProjects] = useState<LiveProject[]>(siteConfig.liveProjects);

  useEffect(() => {
    let active = true;
    supabase
      .from('portfolio_projects')
      .select('*')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active || error || !data || data.length === 0) return;
        const mapped: LiveProject[] = data
          .filter((row) => (!featuredOnly ? true : row.featured))
          .map((row) => ({
            id: row.id,
            name: row.name,
            domain: row.domain,
            url: row.url,
            category: row.category,
            industry: row.industry,
            location: row.location,
            tagline: row.tagline,
            description: row.description,
            highlights: row.highlights || [],
            deliverables: row.deliverables || [],
            accentColor: row.accent_color || '#10B981',
          }));
        if (mapped.length > 0) setProjects(mapped);
      });

    return () => {
      active = false;
    };
  }, [featuredOnly]);

  return projects;
}
