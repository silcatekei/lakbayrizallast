import React from 'react';

interface LandingPageProps {
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="h-full w-full relative overflow-hidden bg-slate-900 flex flex-col">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1518173946687-a4c8a9ba332f?auto=format&fit=crop&q=80&w=1000" 
          className="w-full h-full object-cover opacity-60 scale-105 animate-pulse-slow"
          style={{ animationDuration: '20s' }}
          alt="Rizal Scenery"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/40 to-slate-900" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col justify-end p-8 pb-24 space-y-8 max-w-md mx-auto w-full">
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-10 duration-1000">
          <div className="inline-flex items-center gap-2 bg-blue-600/20 backdrop-blur-md border border-blue-400/30 px-4 py-2 rounded-full">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Proudly Rizaleno</span>
          </div>
          <h1 className="text-6xl font-black text-white leading-[0.9] tracking-tighter">
            Explore <br />
            <span className="text-blue-500">Highlands.</span>
          </h1>
          <p className="text-slate-300 text-lg font-medium leading-relaxed max-w-[90%]">
            Your premium guide to the art, culture, and nature of Antipolo & Angono.
          </p>
        </div>

        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
          <button 
            onClick={onStart}
            className="w-full bg-white text-slate-900 font-black py-5 rounded-3xl shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all hover:bg-slate-50"
          >
            Get Started
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </div>
      
      <style>{`
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1.05); }
          50% { transform: scale(1.15); }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;