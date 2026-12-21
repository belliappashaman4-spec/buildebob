import React from 'react';
import { SeoHead } from '../components/common/SeoHead';
import { PricingSection } from '../components/home/PricingSection';
import { FaqSection } from '../components/home/FaqSection';
import { FinalCta } from '../components/home/FinalCta';
import { siteConfig } from '../config/site';
import { useLeadModal } from '../context/LeadModalContext';
import { Check, X, ShieldAlert, Sparkles, HelpCircle, ArrowRight } from 'lucide-react';
import { HollyIcon, ChristmasPageBackdrop } from '../components/common/ChristmasDecor';

export const PricingPage: React.FC = () => {
  const { openDemoModal } = useLeadModal();

  const comparisonFeatures = [
    { feature: "Target Turnaround Time", starter: "5–7 Days", business: "10–14 Days", auto: "14–20 Days" },
    { feature: "Standard Pages Included", starter: "1 Long Page", business: "Up to 5 Pages", auto: "Up to 7 Pages" },
    { feature: "Mobile-Responsive Layout", starter: true, business: true, auto: true },
    { feature: "WhatsApp Click-to-Chat Button", starter: true, business: true, auto: true },
    { feature: "Lead Capture Form", starter: "1 Form", business: "1-2 Forms", auto: "Multi-Step / Dynamic" },
    { feature: "On-Page SEO Foundations", starter: "Basic", business: "Complete Meta & Headings", auto: "Comprehensive + Local Schema" },
    { feature: "Interactive Portfolio / Service Gallery", starter: "Basic", business: "Filterable Grid", auto: "Full Showcase + Case Studies" },
    { feature: "Structured Revision Rounds", starter: "1 Round", business: "2 Rounds", auto: "2 Rounds + Polish" },
    { feature: "Google Sheets / Webhook Lead Routing", starter: false, business: "Optional Add-on", auto: true },
    { feature: "Automated WhatsApp / Email Acknowledgment", starter: false, business: "Optional Add-on", auto: true },
    { feature: "Appointment Enquiry Workflow", starter: false, business: "Basic Link", auto: "Integrated Scheduling" },
    { feature: "Analytics & Search Console Verification", starter: false, business: "Guidance", auto: true },
  ];

  return (
    <>
      <SeoHead
        title="Christmas Offer Pricing — Flat 50% OFF Packages (INR)"
        description="Limited-time Christmas Sale: Flat 50% OFF on Business Website Development (₹24,999), Lead Generation Websites (₹22,499), and AI Business Automation (₹35,049)."
        keywords={[
          "affordable business website development India",
          "website pricing Bangalore",
          "small business website cost India",
          "website development packages in INR",
          "Christmas website offer Bangalore"
        ]}
      />

      <div className="pt-40 pb-12 bg-grid-pattern relative overflow-hidden">
        <ChristmasPageBackdrop />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-200 bg-gradient-to-r from-red-600/25 via-emerald-600/20 to-red-600/25 border border-amber-300/45 px-4 py-1.5 rounded-full">
              <HollyIcon className="w-4 h-4 -mt-0.5" />
              <span>🎄 Christmas Sale — Flat 50% OFF All Packages</span>
              <HollyIcon className="w-4 h-4 -mt-0.5" />
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-white mt-4 mb-6">
              Clear Pricing.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-200 to-emerald-400">
                No Ambiguity.
              </span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Every package is designed to deliver immediate digital credibility, frictionless WhatsApp enquiries, and measurable return on investment.
            </p>
          </div>

          {/* Pricing Cards */}
          <PricingSection />

          {/* Detailed Feature Comparison Matrix */}
          <div className="mt-20 max-w-5xl mx-auto bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
            <div className="mb-8 text-center sm:text-left">
              <h2 className="text-2xl font-bold font-display text-white mb-2">
                Detailed Package Comparison Matrix
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Compare side-by-side what is included in each proposed starting tier.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[11px]">
                    <th className="py-4 px-3">Feature / Capability</th>
                    <th className="py-4 px-3 text-center">
                      Business Website<br />
                      <span className="line-through text-slate-500 mr-1">₹49,999</span>
                      <span className="text-emerald-400 font-bold">₹24,999</span>
                    </th>
                    <th className="py-4 px-3 text-center text-amber-300 font-bold">
                      Lead Generation<br />
                      <span className="line-through text-slate-500 mr-1 font-normal">₹44,999</span>
                      <span className="text-amber-200 font-bold">₹22,499</span>
                    </th>
                    <th className="py-4 px-3 text-center text-emerald-300 font-bold">
                      AI &amp; Automation<br />
                      <span className="line-through text-slate-500 mr-1 font-normal">₹70,099</span>
                      <span className="text-emerald-400 font-bold">₹35,049</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {comparisonFeatures.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-3 font-medium text-white">{row.feature}</td>
                      <td className="py-3.5 px-3 text-center">
                        {typeof row.starter === 'boolean' ? (
                          row.starter ? <Check className="w-4 h-4 text-emerald-400 mx-auto" /> : <X className="w-4 h-4 text-slate-600 mx-auto" />
                        ) : (
                          <span>{row.starter}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-center bg-brand-500/5">
                        {typeof row.business === 'boolean' ? (
                          row.business ? <Check className="w-4 h-4 text-emerald-400 mx-auto" /> : <X className="w-4 h-4 text-slate-600 mx-auto" />
                        ) : (
                          <span className="font-semibold text-white">{row.business}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-center bg-accent-500/5">
                        {typeof row.auto === 'boolean' ? (
                          row.auto ? <Check className="w-4 h-4 text-emerald-400 mx-auto" /> : <X className="w-4 h-4 text-slate-600 mx-auto" />
                        ) : (
                          <span className="font-semibold text-white">{row.auto}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                Need a tailored combination or custom integrations?
              </span>
              <button
                onClick={() => openDemoModal()}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-md"
              >
                Request Custom Proposal
              </button>
            </div>
          </div>
        </div>
      </div>

      <FaqSection />
      <FinalCta />
    </>
  );
};
