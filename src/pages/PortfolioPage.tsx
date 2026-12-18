import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';
import { siteConfig, LiveProject, DemoProject } from '../config/site';
import { 
  ExternalLink, 
  CheckCircle2, 
  Eye, 
  ShieldCheck, 
  MapPin,
  Globe
} from 'lucide-react';
import { FinalCta } from '../components/home/FinalCta';
import { ChristmasTreeIcon, ChristmasPageBackdrop } from '../components/common/ChristmasDecor';
import { useLivePortfolio } from '../hooks/useLivePortfolio';

export const PortfolioPage: React.FC = () => {
  const liveProjects = useLivePortfolio(false);

  return (
    <>
      <SeoHead
        title="Our Work, Live Client Websites & Concept Demos"
        description="Explore live client websites built by BuilderBob including LuxevaCare, Detail Monk, BBT Healthcare, and Amma Pastries Bengaluru, along with interactive concept demos."
        keywords={[
          "website portfolio Bangalore",
          "BuilderBob client websites",
          "luxevacare.com",
          "detailmonk.in",
          "bbthealthcare.in",
          "ammapastriesblr.in",
          "concept demo websites"
        ]}
      />

      <div className="pt-40 pb-20 bg-grid-pattern relative overflow-hidden">
        <ChristmasPageBackdrop />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-200 bg-red-500/15 border border-red-400/35 px-4 py-1.5 rounded-full mb-3">
              <ChristmasTreeIcon className="w-4 h-4 -mt-0.5" />
              <span>Full Showcase</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-white mt-2 mb-6">
              Our Work &amp;{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-200 to-emerald-400">
                Live Client Projects
              </span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Browse real client websites we have engineered and shipped across Bengaluru, plus interactive concept prototypes demonstrating our conversion architecture.
            </p>
          </div>

          {/* Live Client Websites Section */}
          <div className="mb-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Verified Live Deployments</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-white mt-3">
                  Live Client Websites
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md">
                Click any project below to visit the live production website in a new tab.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {liveProjects.map((project: LiveProject) => (
                <div
                  key={project.id}
                  className="bg-slate-900/75 border border-emerald-500/25 rounded-3xl overflow-hidden hover:border-emerald-400/50 transition-all flex flex-col justify-between group shadow-xl"
                >
                  {/* Visual Top Bar */}
                  <div className="p-6 sm:p-8 bg-slate-950/90 border-b border-slate-800/80">
                    <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Live Client Site
                      </span>
                      <span className="text-xs text-slate-400">
                        Industry: <strong className="text-slate-300">{project.industry}</strong>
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
                        className="inline-flex items-center gap-1.5 text-xs font-mono text-brand-400 hover:text-brand-300 hover:underline"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>{project.domain}</span>
                      </a>
                    </div>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {project.tagline}
                    </p>
                  </div>

                  {/* Content Body */}
                  <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {project.description}
                    </p>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                        Project Highlights:
                      </span>
                      {project.highlights.map((h, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {project.deliverables.map((del) => (
                        <span
                          key={del}
                          className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-medium text-slate-300"
                        >
                          {del}
                        </span>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-xs text-slate-400 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        {project.location}
                      </span>

                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all shadow-md"
                      >
                        <span>Visit Live Website</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transparency Statement Banner */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-2xl p-6 mb-12 flex items-start gap-4 max-w-4xl mx-auto">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <h3 className="font-bold text-white text-base mb-1">
                BuilderBob’s Transparency Promise
              </h3>
              <p>
                We clearly distinguish our <strong className="text-emerald-400">Live Client Sites</strong> above from our <strong className="text-amber-400">Concept Demos</strong> below. You can visit every client site directly or launch our interactive demos to test UX, enquiry forms, and mobile flows.
              </p>
            </div>
          </div>

          {/* Concept Demos Section Header */}
          <div className="mb-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-500/25 px-3 py-1 rounded-full">
              Interactive Prototypes
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-white mt-3">
              Concept Demos
            </h2>
          </div>

          {/* Demos Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            {siteConfig.demoProjects.map((project: DemoProject) => (
              <div
                key={project.id}
                className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between group shadow-xl"
              >
                {/* Visual Top Bar */}
                <div className="p-6 sm:p-8 bg-slate-950/80 border-b border-slate-800/80">
                  <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 uppercase tracking-wider">
                      {project.type}
                    </span>
                    <span className="text-xs text-slate-400">
                      Industry: <strong className="text-slate-300">{project.industry}</strong>
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold font-display text-white mb-2 group-hover:text-brand-300 transition-colors">
                    {project.name}
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {project.tagline}
                  </p>
                </div>

                {/* Content Body */}
                <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {project.description}
                  </p>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                      Conversion Architecture:
                    </span>
                    {project.highlights.map((h, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>

                  {/* Benchmark Indicators */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                    {project.metricsPreview.map((m, i) => (
                      <div key={i} className="px-1">
                        <div className="text-[10px] text-slate-400 truncate">{m.label}</div>
                        <div className="text-xs font-semibold text-white truncate mt-0.5">{m.value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-brand-400" />
                      {project.demoContent.location.split(',')[0]}
                    </span>

                    <Link
                      to={`/portfolio/${project.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 transition-colors shadow-md"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Launch Interactive Demo</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <FinalCta />
    </>
  );
};
