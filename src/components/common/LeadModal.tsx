import React from 'react';
import { X } from 'lucide-react';
import { useLeadModal } from '../../context/LeadModalContext';
import { LeadForm } from './LeadForm';
import { HollyIcon, SnowflakeMotif } from './ChristmasDecor';

export const LeadModal: React.FC = () => {
  const { isOpen, closeDemoModal, preselectedData } = useLeadModal();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/80 backdrop-blur-sm animate-fadeIn">
      {/* Background click to close */}
      <div className="fixed inset-0" onClick={closeDemoModal} />

      <div className="relative w-full max-w-2xl bg-[#0B1120] border border-emerald-500/35 rounded-2xl shadow-2xl shadow-emerald-950/40 p-6 sm:p-8 z-10 max-h-[92vh] overflow-y-auto overflow-x-hidden">
        {/* Subtle Snowflake watermark */}
        <div className="absolute -top-24 -right-24 w-64 h-64 text-sky-200/10 pointer-events-none">
          <SnowflakeMotif className="w-full h-full animate-spin-slow" />
        </div>

        {/* Close Button */}
        <button
          onClick={closeDemoModal}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors z-10"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/15 border border-red-400/30 text-red-200 text-xs font-semibold mb-2">
            <HollyIcon className="w-4 h-4 -mt-0.5" />
            <span>Season&apos;s Greetings • Get Your Free Website Demo &amp; Consultation</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            Let&apos;s Build Something Great for Your Business.
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Share a few details below. We&apos;ll examine your requirement and propose the most effective website and lead structure.
          </p>
        </div>

        <LeadForm
          initialService={preselectedData.service}
          initialBudget={preselectedData.budget}
          onSuccess={() => {
            // Modal stays open with confirmation screen
          }}
          isCompact={true}
        />
      </div>
    </div>
  );
};
