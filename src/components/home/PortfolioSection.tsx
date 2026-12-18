import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ArrowRight, CheckCircle2, Eye, Globe, MapPin } from 'lucide-react';
import { siteConfig, LiveProject, DemoProject } from '../../config/site';
import { ChristmasTreeIcon, SnowflakeMotif } from '../common/ChristmasDecor';
import { useLivePortfolio } from '../../hooks/useLivePortfolio';

export const PortfolioSection: React.FC = () => {
  const liveProjects = useLivePortfolio(true);

  return (
    <section id="portfolio" className="py-24 bg-[#0B1120] relative overflow-hidden border-t border-emerald-500/20">
      <div className="absolute -top-32 -left-32 w-96 h-96 text-sky-200/10 pointer-events-none">
        <SnowflakeMotif className="w-full h-full animate-spin-slow" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-200 bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-1.5 rounded-full mb-3">
              <ChristmasTreeIcon className="w-4 h-4 -mt-0.5" />
              <span>Live Client Work &amp; Portfolio</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-white mb-4">
              Websites We&apos;ve Built &amp; Shipped Live.
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              Explore live client websites launched for Bengaluru businesses across interior architecture, automotive care, healthcare, and artisan bakeries — plus our interactive concept demos.
            </p>
          </div>

          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors self-start md:self-end"
          >
            <span>View Full Portfolio &amp; Demos</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Live Client Websites Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {liveProjects.map((project: LiveProject) => (
            <div
              key={project.id}
              className="bg-slate-900/80 border border-emerald-500/25 rounded-2xl overflow-hidden hover:border-emerald-400/50 transition-all flex flex-col justify-between group shadow-xl"
            >
              {/* Card Header */}
              <div className="p-6 sm:p-7 border-b border-slate-800/80 bg-gradient-to-r from-slate-950/90 to-slate-900/70">
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Client Site
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {project.category}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-3 flex-wrap mb-2">
                  <h3 className="text-2xl font-bold font-display text-white group-hover:text-emerald-300 transition-colors">
                    {project.name}
                  </h3>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-brand-400 hover:text-brand-300 hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{project.domain}</span>
                  </a>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {project.tagline}
                </p>
              </div>

              {/* Body Content */}
              <div className="p-6 sm:p-7 space-y-5 flex-1 flex flex-col justify-between">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {project.description}
                </p>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Key Highlights:
                  </div>
                  {project.highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.deliverables.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-medium text-slate-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-xs text-slate-400 inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{project.location}</span>
                  </span>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all shadow-md"
                  >
                    <span>Visit Live Site</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Concept Demos Sub-Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pt-10 border-t border-slate-800/80 gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-500/25 px-3 py-1 rounded-full">
              Interactive Concept Demos
            </span>
            <h3 className="text-2xl font-bold font-display text-white mt-3">
              Test Our Industry Prototypes
            </h3>
          </div>
          <Link
            to="/portfolio"
            className="text-xs font-semibold text-brand-400 hover:text-brand-300 inline-flex items-center gap-1"
          >
            <span>Explore All 4 Concept Demos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {siteConfig.demoProjects.slice(0, 2).map((project: DemoProject) => (
            <div
              key={project.id}
              className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between group shadow-xl"
            >
              {/* Card Header & Visual Preview Banner */}
              <div className="p-6 sm:p-7 border-b border-slate-800/80 bg-gradient-to-r from-slate-950/80 to-slate-900/60">
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 uppercase tracking-wider">
                    {project.type}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {project.category}
                  </span>
                </div>

                <h3 className="text-2xl font-bold font-display text-white mb-2 group-hover:text-brand-300 transition-colors">
                  {project.name}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {project.tagline}
                </p>
              </div>

              {/* Body Content */}
              <div className="p-6 sm:p-7 space-y-6 flex-1 flex flex-col justify-between">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {project.description}
                </p>

                {/* Key Highlights */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Conversion Architecture:
                  </div>
                  {project.highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                {/* Metrics / Strategy Preview Grid */}
                <div className="grid grid-cols-3 gap-2 bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
                  {project.metricsPreview.map((m, i) => (
                    <div key={i} className="px-1">
                      <div className="text-[10px] text-slate-400 truncate">{m.label}</div>
                      <div className="text-xs font-semibold text-white truncate mt-0.5">{m.value}</div>
                    </div>
                  ))}
                </div>

                {/* Card CTA: Opens dedicated Interactive Demo Page */}
                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Location: <strong className="text-slate-300">{project.demoContent.location.split(',')[0]}</strong>
                  </span>
                  <Link
                    to={`/portfolio/${project.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-colors shadow-md"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Open Live Demo Page</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
