
import React, { useState, useRef, useEffect } from 'react';
import { RouteStep } from '../types';

interface NavigationCardProps {
  steps: RouteStep[];
  onClose: () => void;
  destinationName: string;
}

type SheetState = 'expanded' | 'minimized';

const NavigationCard: React.FC<NavigationCardProps> = ({ steps, onClose, destinationName }) => {
  const [sheetState, setSheetState] = useState<SheetState>('expanded');
  const [offsetY, setOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const currentY = useRef(0);
  
  const SHEET_HEIGHT = window.innerHeight * 0.75;
  const MINIMIZED_OFFSET = SHEET_HEIGHT - 90; // Leave about 90px visible

  const handleTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY;
    currentY.current = offsetY;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const deltaY = e.touches[0].clientY - startY.current;
    const newOffset = Math.max(0, currentY.current + deltaY);
    setOffsetY(newOffset);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    // Snap logic
    if (offsetY > SHEET_HEIGHT / 3) {
      setSheetState('minimized');
      setOffsetY(MINIMIZED_OFFSET);
    } else {
      setSheetState('expanded');
      setOffsetY(0);
    }
  };

  const toggleSheet = () => {
    if (sheetState === 'expanded') {
      setSheetState('minimized');
      setOffsetY(MINIMIZED_OFFSET);
    } else {
      setSheetState('expanded');
      setOffsetY(0);
    }
  };

  return (
    <div 
      className={`absolute inset-x-0 bottom-0 z-[2000] flex flex-col transition-transform ${isDragging ? 'duration-0' : 'duration-500 cubic-bezier(0.16, 1, 0.3, 1)'}`}
      style={{ 
        height: `${SHEET_HEIGHT}px`,
        transform: `translateY(${offsetY}px)`
      }}
    >
      {/* Visual handle for bottom sheet feel */}
      <div 
        className="mx-auto w-12 h-1.5 bg-slate-400/40 rounded-full mb-3 shadow-sm backdrop-blur-md cursor-grab active:cursor-grabbing"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      ></div>
      
      <div className="flex-1 bg-white rounded-t-[2.5rem] shadow-[0_-20px_60px_rgba(0,0,0,0.2)] flex flex-col overflow-hidden border-t border-slate-200/50">
        
        {/* Header - Clickable to toggle */}
        <div 
          onClick={toggleSheet}
          className="bg-blue-600 px-6 py-5 text-white flex justify-between items-center flex-shrink-0 shadow-lg relative z-10 cursor-pointer"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex-1">
            <div className="flex items-center gap-2">
               <h3 className="font-black text-lg leading-tight tracking-tight truncate max-w-[200px]">
                {sheetState === 'minimized' ? `To: ${destinationName}` : `Routing to ${destinationName}`}
              </h3>
              {sheetState === 'minimized' && (
                <span className="bg-white/20 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest">Live</span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1 opacity-90">
              <span className="text-xs font-bold text-blue-100">25 mins • 4.2 km</span>
              <span className="w-1 h-1 bg-blue-300 rounded-full"></span>
              <span className="text-xs font-bold text-blue-200">Optimal Path</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <button 
              onClick={(e) => { e.stopPropagation(); toggleSheet(); }}
              className="bg-white/10 p-2.5 rounded-2xl transition-all active:scale-90"
            >
              <svg className={`w-5 h-5 transition-transform duration-500 ${sheetState === 'minimized' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onClose(); }} 
              className="bg-red-500/20 p-2.5 hover:bg-red-500/40 rounded-2xl transition-all active:scale-90"
            >
              <svg className="w-5 h-5 text-red-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>
        
        {/* Steps List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 scroll-smooth no-scrollbar">
          {steps.map((step, idx) => (
            <div key={idx} className="flex gap-5 items-start group">
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm border-2 transition-transform group-hover:scale-110 ${
                  step.mode === 'WALK' ? 'bg-white text-slate-500 border-slate-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                }`}>
                  {step.mode === 'WALK' ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 2a1 1 0 00-1 1v1a1 1 0 002 0V3a1 1 0 00-1-1zM4 4h3a3 3 0 006 0h3a2 2 0 012 2v9a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm2.5 7a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm6 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" clipRule="evenodd" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" /><path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7h-3v7h3V7z" /></svg>
                  )}
                </div>
                {idx < steps.length - 1 && (
                  <div className="w-0.5 h-12 bg-gradient-to-b from-slate-200 to-transparent my-1 rounded-full opacity-50"></div>
                )}
              </div>
              <div className="flex-1 pt-1.5">
                <p className="text-sm text-slate-800 font-black leading-tight tracking-tight">{step.instruction}</p>
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-1.5">{step.distance} • Estimated 5 mins</p>
              </div>
            </div>
          ))}
          
          {/* Spacer to allow scrolling past the fixed footer */}
          <div className="h-20"></div>
        </div>

        {/* Footer Action - Fixed at bottom of the sheet */}
        <div className="p-5 bg-white border-t border-slate-100 flex-shrink-0 absolute bottom-0 inset-x-0 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          <button 
            onClick={() => alert("Live GPS tracking simulation started!")}
            className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-2xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-95 group"
          >
            <div className="p-1 bg-white/20 rounded-lg group-hover:rotate-12 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            </div>
            Start Live Navigation
          </button>
        </div>
      </div>
    </div>
  );
};

export default NavigationCard;
