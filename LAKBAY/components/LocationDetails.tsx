import React, { useState, useEffect } from 'react';
import { Location } from '../types';

interface LocationDetailsProps {
  location: Location;
  onClose: () => void;
  onViewOnMap: (loc: Location) => void;
  onSetDestination: (loc: Location) => void;
  onAddDirections: (loc: Location) => void;
}

const LocationDetails: React.FC<LocationDetailsProps> = ({ 
  location, 
  onClose, 
  onViewOnMap, 
  onSetDestination,
  onAddDirections
}) => {
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [isAdded, setIsAdded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isContentLoading, setIsContentLoading] = useState(true);
  const [loadedImages, setLoadedImages] = useState<Record<number, boolean>>({});

  // Reset states when location changes
  useEffect(() => {
    setCurrentImgIndex(0);
    setIsAdded(false);
    setIsProcessing(false);
    setIsContentLoading(true);
    setLoadedImages({});
    
    // Simulate initial content fetch for skeleton feel
    const timer = setTimeout(() => setIsContentLoading(false), 800);
    return () => clearTimeout(timer);
  }, [location.id]);

  const nextImage = () => {
    setCurrentImgIndex((prev) => (prev + 1) % location.imageUrls.length);
  };

  const prevImage = () => {
    setCurrentImgIndex((prev) => (prev - 1 + location.imageUrls.length) % location.imageUrls.length);
  };

  const handleImageLoad = (index: number) => {
    setLoadedImages(prev => ({ ...prev, [index]: true }));
  };

  const handleAddDirections = () => {
    if (isProcessing || isAdded) return;
    
    setIsProcessing(true);
    // Simulate a brief API call/processing delay
    setTimeout(() => {
      setIsProcessing(false);
      setIsAdded(true);
      onAddDirections(location);
      // Reset success state after a delay
      setTimeout(() => setIsAdded(false), 2000);
    }, 600);
  };

  return (
    <div className="h-full flex flex-col bg-white overflow-hidden animate-in slide-in-from-right duration-500 cubic-bezier(0.16, 1, 0.3, 1)">
      {/* Image Carousel with Shimmer Placeholder */}
      <div className="relative h-80 flex-shrink-0 bg-slate-100 overflow-hidden group/carousel">
        <div 
          className="absolute inset-0 flex transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]" 
          style={{ transform: `translateX(-${currentImgIndex * 100}%)` }}
        >
          {location.imageUrls.map((url, idx) => (
            <div key={idx} className="w-full h-full flex-shrink-0 relative bg-slate-200">
              {!loadedImages[idx] && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-100 animate-pulse">
                   <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                </div>
              )}
              <img 
                src={url} 
                alt={`${location.name} - ${idx + 1}`} 
                onLoad={() => handleImageLoad(idx)}
                className={`w-full h-full object-cover transition-all duration-[1s] ease-out ${currentImgIndex === idx ? 'scale-100 opacity-100' : 'scale-110 opacity-0'}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            </div>
          ))}
        </div>

        {/* Carousel Navigation Overlay */}
        {location.imageUrls.length > 1 && (
          <>
            <button 
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md text-white rounded-2xl hover:bg-white/20 transition-all z-10 active:scale-90 border border-white/10 opacity-0 group-hover/carousel:opacity-100 md:opacity-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"/></svg>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md text-white rounded-2xl hover:bg-white/20 transition-all z-10 active:scale-90 border border-white/10 opacity-0 group-hover/carousel:opacity-100 md:opacity-100"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"/></svg>
            </button>
          </>
        )}

        {/* Header Overlay */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-20">
          <button 
            onClick={onClose}
            className="p-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all border border-white/20 active:scale-90 shadow-lg"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"/></svg>
          </button>
        </div>

        {/* Carousel Indicators */}
        {location.imageUrls.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 p-1.5 bg-black/10 backdrop-blur-sm rounded-full border border-white/10">
            {location.imageUrls.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImgIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-500 ease-out ${currentImgIndex === idx ? 'bg-white w-8 shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'bg-white/40 w-1.5 hover:bg-white/60'}`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main Content with Skeleton Screens */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-white no-scrollbar pb-32">
        
        {/* Title & Basic Info Skeleton */}
        {isContentLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="flex gap-2">
              <div className="h-6 w-20 bg-slate-100 rounded-lg"></div>
              <div className="h-6 w-12 bg-slate-100 rounded-lg"></div>
            </div>
            <div className="space-y-2">
              <div className="h-10 w-3/4 bg-slate-100 rounded-xl"></div>
              <div className="h-4 w-1/3 bg-slate-100 rounded-lg"></div>
            </div>
          </div>
        ) : (
          <section className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-700">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] bg-blue-50 px-3 py-1 rounded-lg border border-blue-100/50">
                {location.category}
              </span>
              <div className="flex items-center gap-1 text-amber-500 bg-amber-50 px-2 py-1 rounded-lg border border-amber-100/50">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                <span className="text-[11px] font-black">{location.rating}</span>
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-black text-slate-900 leading-tight tracking-tight">{location.name}</h2>
              <div className="flex items-center gap-1.5 mt-1 text-slate-500 font-bold">
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                <p className="text-sm">{location.city}, Rizal</p>
              </div>
            </div>
          </section>
        )}

        {/* Stats Skeleton */}
        {isContentLoading ? (
          <div className="grid grid-cols-2 gap-3 animate-pulse">
            <div className="h-24 bg-slate-100 rounded-3xl"></div>
            <div className="h-24 bg-slate-100 rounded-3xl"></div>
          </div>
        ) : (
          <section className="grid grid-cols-2 gap-3 animate-in fade-in duration-1000">
            <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col gap-2 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                <p className="text-xs font-black text-green-600 flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                  Open Now
                </p>
              </div>
            </div>
            <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col gap-2 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Crowd Level</p>
                <p className="text-xs font-black text-slate-700 mt-0.5">Moderate</p>
              </div>
            </div>
          </section>
        )}

        {/* Overview Skeleton */}
        {isContentLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 w-24 bg-slate-100 rounded"></div>
            <div className="h-20 bg-slate-100 rounded-2xl"></div>
          </div>
        ) : (
          <section className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Overview</h3>
              <div className="h-px flex-1 bg-slate-100" />
            </div>
            <p className="text-slate-600 leading-relaxed text-[15px] font-medium">
              {location.description}
            </p>
          </section>
        )}
      </div>

      {/* Sticky Bottom Actions */}
      <div className="p-5 bg-white border-t border-slate-100 sticky bottom-0 z-50 flex flex-col gap-3 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <button 
          onClick={handleAddDirections}
          disabled={isProcessing}
          className={`w-full font-black py-4 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 group relative overflow-hidden ${
            isProcessing ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 
            isAdded ? 'bg-green-600 text-white' : 
            'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          {isProcessing ? (
            <>
              <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-500 animate-spin rounded-full"></div>
              Processing...
            </>
          ) : isAdded ? (
            <>
              <svg className="w-5 h-5 animate-in zoom-in duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
              Added!
            </>
          ) : (
            <>
              <svg className="w-5 h-5 text-blue-400 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
              Add Directions
            </>
          )}
        </button>
        
        <div className="flex gap-3">
          <button 
            onClick={() => onViewOnMap(location)}
            className="flex-1 bg-slate-50 text-slate-700 font-black py-4 rounded-2xl border border-slate-200 hover:bg-slate-100 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            Map
          </button>
          <button 
            onClick={() => onSetDestination(location)}
            className="flex-[1.5] bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Navigate
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationDetails;