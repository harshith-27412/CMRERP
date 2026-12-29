import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useERP } from '../../context/ERPContext';

interface WelcomeScreenProps {
  onComplete: () => void;
}

const DEFAULT_LOGO_URL = '/assets/aistudio/images_4c4008aa.png';

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onComplete }) => {
  const { state } = useERP();
  const [exiting, setExiting] = useState(false);

  const logoSrc = state.settings.logoDataUrl || DEFAULT_LOGO_URL;

  const triggerExit = () => {
    setExiting((prev) => {
      if (prev) return prev;
      window.setTimeout(onComplete, 420);
      return true;
    });
  };

  useEffect(() => {
    const autoTimer = window.setTimeout(triggerExit, 2600);
    return () => window.clearTimeout(autoTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 transition-opacity duration-400 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-label="Welcome to CMR School(kundanpally)"
    >
      {/* Subtle brand top accent line */}
      <div className="absolute top-0 inset-x-0 h-1.5 cmr-gradient" />

      {/* Soft corner ambient brand tints */}
      <div
        className="absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none opacity-60 blur-3xl"
        style={{ background: '#FFF2E4' }}
      />
      <div
        className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full pointer-events-none opacity-60 blur-3xl"
        style={{ background: '#E9F5EC' }}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-xl mx-auto">
        <div className="welcome-fade-up mb-7 p-4 rounded-2xl bg-white shadow-[0_8px_30px_rgba(32,43,54,0.06)] border border-[#E5E8EC]/80">
          <img
            src={logoSrc}
            alt="CMR School(kundanpally) official logo"
            className="w-40 h-40 sm:w-48 sm:h-48 object-contain"
            referrerPolicy="no-referrer"
          />
        </div>

        <h1
          className="welcome-fade-up-delayed text-2xl sm:text-4xl font-extrabold tracking-tight text-[#202B36]"
          style={{ textWrap: 'balance' }}
        >
          Welcome to{' '}
          <span className="text-[#187A45]">CMR School(kundanpally)</span>
        </h1>

        <p className="welcome-fade-up-delayed mt-3 text-sm sm:text-base text-[#5A6875]">
          {state.settings.motto || 'Explore to Invent'} · School Management ERP
        </p>

        {/* Subtle animated loading bar */}
        <div className="mt-8 w-56 h-1 bg-[#EDF0F3] rounded-full overflow-hidden">
          <div className="h-full cmr-gradient welcome-progress-bar rounded-full" />
        </div>

        <button
          type="button"
          onClick={triggerExit}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#187A45] hover:bg-[#126136] rounded-xl transition-colors shadow-xs"
        >
          Continue to Portal
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
