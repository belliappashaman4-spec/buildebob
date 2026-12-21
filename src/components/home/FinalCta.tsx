import React from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { useLeadModal } from '../../context/LeadModalContext';
import { siteConfig } from '../../config/site';
import { ChristmasTreeIcon, HollyIcon, SnowflakeMotif } from '../common/ChristmasDecor';

export const FinalCta: React.FC = () => {
  const { openDemoModal } = useLeadModal();

  return (
    <section className="py-24 relative overflow-hidden bg-gradient-to-b from-[#090D16] via-[#071412] to-slate-950 border-t border-emerald-500/30">
      {/* Festive Winter Decorative Glow & Crystal Snowflake */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-r from-red-600/15 via-emerald-500/15 to-sky-400/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] text-sky-200/12 pointer-events-none">
        <SnowflakeMotif className="w-full h-full animate-spin-slow" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/20 border border-amber-300/45 text-amber-200 text-xs font-bold uppercase tracking-wider mb-6 shadow-lg shadow-red-950/20">
          <HollyIcon className="w-4 h-4 -mt-0.5" />
          <span>Merry Christmas Sale • Flat 50% OFF All Packages</span>
          <HollyIcon className="w-4 h-4 -mt-0.5" />
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight mb-6">
          This Christmas, Gift Your Business a{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-200 to-emerald-400">
            Website at 50% OFF
          </span>
        </h2>

        <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          Celebrate the holiday season with a fast, modern website, WhatsApp enquiry capture, and smart AI automations — now at half price for a limited Christmas window.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => openDemoModal()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-red-600 via-rose-600 to-emerald-600 hover:from-red-500 hover:via-rose-500 hover:to-emerald-500 shadow-xl shadow-red-600/25 border border-amber-300/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <ChristmasTreeIcon className="w-5 h-5 -mt-0.5" />
            <span>Claim 50% Christmas Offer</span>
            <ArrowRight className="w-5 h-5 text-white/80" />
          </button>

          <a
            href={`https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(siteConfig.contact.defaultWhatsAppMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl text-base font-semibold text-emerald-300 bg-emerald-950/50 hover:bg-emerald-900/50 border border-emerald-500/35 transition-all"
          >
            <MessageSquare className="w-5 h-5 text-emerald-400" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>

        <p className="text-xs text-emerald-200/65 mt-6">
          🎄 Wishing you &amp; your team a Merry Christmas &amp; Prosperous New Year • Serving Bengaluru &amp; all of India
        </p>
      </div>
    </section>
  );
};
