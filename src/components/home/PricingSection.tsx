import React from 'react';
import { Check, Sparkles, ArrowRight, HelpCircle, ShieldAlert } from 'lucide-react';
import { siteConfig, PricingTier } from '../../config/site';
import { useLeadModal } from '../../context/LeadModalContext';
import { HollyIcon, SnowflakeMotif } from '../common/ChristmasDecor';

export const PricingSection: React.FC = () => {
  const { openDemoModal } = useLeadModal();

  return (
    <section id="pricing" className="py-24 bg-[#090D16] relative overflow-hidden border-t border-emerald-500/20">
      {/* Festive Winter Glow & Snowflakes */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[340px] bg-gradient-to-r from-red-600/10 via-emerald-500/12 to-sky-400/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute -top-36 -right-36 w-[400px] h-[400px] text-sky-200/12 pointer-events-none">
        <SnowflakeMotif className="w-full h-full animate-spin-slow" />
      </div>
      <div className="absolute -bottom-36 -left-36 w-[400px] h-[400px] text-emerald-300/12 pointer-events-none">
        <SnowflakeMotif className="w-full h-full animate-spin-slow" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-200 bg-gradient-to-r from-red-600/25 via-emerald-600/20 to-red-600/25 border border-amber-300/45 px-4 py-1.5 rounded-full shadow-lg shadow-red-950/20">
            <HollyIcon className="w-4 h-4 -mt-0.5" />
            <span>Limited-Time Christmas Offer — Flat 50% OFF</span>
            <HollyIcon className="w-4 h-4 -mt-0.5" />
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-white mt-4 mb-4">
            Festive Christmas Pricing for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-300 via-amber-200 to-emerald-300">
              Meaningful Growth.
            </span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed">
            Celebrate this holiday season by upgrading your business online at <strong className="text-amber-200">50% OFF</strong> our regular rates. No hidden clauses or surprise invoices.
          </p>
        </div>

        {/* Pricing Tiers Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch mb-12">
          {siteConfig.pricingTiers.map((tier: PricingTier) => {
            const isFeatured = tier.highlighted;

            return (
              <div
                key={tier.id}
                className={`relative rounded-3xl p-7 lg:p-8 flex flex-col justify-between transition-all duration-300 ${
                  isFeatured
                    ? 'bg-gradient-to-b from-slate-900 to-[#0B1120] border-2 border-emerald-500/80 shadow-2xl shadow-emerald-500/15 lg:-translate-y-2'
                    : 'bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40'
                }`}
              >
                {/* Badge if featured */}
                {tier.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-red-600 to-emerald-600 shadow-md border border-amber-300/25">
                      <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                      {tier.badge}
                    </span>
                  </div>
                )}

                <div>
                  <div className="mb-4">
                    {tier.offerBadge && (
                      <span className="inline-block text-[11px] font-bold text-amber-200 bg-red-600/25 border border-red-400/40 px-2.5 py-0.5 rounded-md mb-2.5">
                        {tier.offerBadge}
                      </span>
                    )}
                    <h3 className="text-xl font-bold font-display text-white">
                      {tier.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {tier.tagline}
                    </p>
                  </div>

                  <div className="py-4 border-y border-slate-800 mb-6">
                    {tier.originalPrice && (
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-sm font-medium text-slate-500 line-through">
                          Regular: {tier.originalPrice}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 rounded">
                          Save 50%
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold font-display text-white">
                        {tier.price}
                      </span>
                      <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                        Christmas Offer ({tier.cadence})
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-slate-400 mt-2">
                      <span>⏱️ {tier.turnaroundTime}</span>
                      <span>🔄 {tier.revisions}</span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-8">
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                      Package Inclusions:
                    </span>
                    {tier.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                        <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80">
                  <button
                    onClick={() => openDemoModal({ service: tier.name, packageTier: tier.name, budget: `${tier.price} (Christmas 50% OFF)` })}
                    className={`w-full py-3.5 px-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                      isFeatured
                        ? 'bg-gradient-to-r from-red-600 via-rose-600 to-emerald-600 hover:from-red-500 hover:via-rose-500 hover:to-emerald-500 text-white shadow-lg shadow-red-600/25'
                        : 'bg-emerald-600/90 hover:bg-emerald-500 text-white shadow-md'
                    }`}
                  >
                    <span>Claim 50% Christmas Offer</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="text-[11px] text-slate-500 text-center mt-2.5">
                    Best for: {tier.suitableFor}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Required Pricing Scope & Billing Transparency Note */}
        <div className="max-w-4xl mx-auto bg-slate-900/80 border border-slate-800 rounded-2xl p-6 text-slate-400 text-xs sm:text-sm leading-relaxed flex items-start gap-4">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex-shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-white font-semibold mb-1">
              Scope & Billing Transparency
            </h4>
            <p>
              {siteConfig.pricingDisclaimer}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
