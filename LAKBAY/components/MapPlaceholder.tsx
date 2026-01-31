import React, { useState, useEffect, useRef } from 'react';
import { Location, AppView, RouteStep } from '../types';

declare const L: any;

interface MapPlaceholderProps {
  selectedLocation: Location | null;
  userLocation: { lat: number; lng: number; accuracy?: number } | null;
  allLocations: Location[];
  currentCity: 'Antipolo' | 'Angono';
  onLocationSelect: (loc: Location) => void;
  onViewDetails: (loc: Location) => void;
  steps?: RouteStep[];
  isRouting?: boolean;
  activeView?: AppView;
  onCityChange: (city: 'Antipolo' | 'Angono') => void;
}

const CITY_CENTERS = {
  Antipolo: { lat: 14.5891, lng: 121.1764, name: 'Antipolo Center' },
  Angono: { lat: 14.5248, lng: 121.1492, name: 'Angono Center' }
};

const CITY_BOUNDS = {
  Antipolo: { minLat: 14.55, maxLat: 14.63, minLng: 121.14, maxLng: 121.22 },
  Angono: { minLat: 14.50, maxLat: 14.55, minLng: 121.13, maxLng: 121.17 }
};

const MODE_STLYES: Record<string, { color: string; dash?: string; icon: string }> = {
  'WALK': { 
    color: '#94a3b8', 
    dash: '1, 12', 
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2V15.5L13 13.5l.6-3c1.3 1.5 3.3 2.5 5.4 2.5v-2c-1.5 0-3-1-3.5-2.5l-.9-4.4c-.3-.7-1-1.1-1.7-1.1-.3 0-.6.1-.9.2L7 4.7v5.3h2V6.1l2.4-.8-1.6 3.6z"/></svg>' 
  },
  'JEEP': { 
    color: '#16a34a', 
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>' 
  },
  'TRICYCLE': { 
    color: '#f59e0b', 
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-11 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm2.5-1.78c.84-.28 1.5-.96 1.78-1.8L15.36 9H18V7h-3.41l-.71-2.12c-.28-.84-.96-1.5-1.8-1.78L9 2H5v2h3.41l.71 2.12c.28.84.96 1.5 1.8 1.78L12.5 9h-2.14L9 13.5v.5c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-.5l-1.5-4.5H11.5l1-3.22z"/></svg>' 
  },
  'BUS': { 
    color: '#2563eb', 
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM18 11H6V6h12v5z"/></svg>' 
  }
};

const CACHE_NAME = 'lakbay-map-tiles-v1';

const MapPlaceholder: React.FC<MapPlaceholderProps> = ({ 
  selectedLocation, 
  userLocation, 
  allLocations, 
  currentCity,
  onLocationSelect,
  onViewDetails,
  steps = [],
  isRouting = false,
  activeView,
  onCityChange
}) => {
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const cityMarkerRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const userAccuracyCircleRef = useRef<any>(null);
  const routeLayersRef = useRef<any[]>([]);
  
  const [activeMarker, setActiveMarker] = useState<Location | null>(null);
  const [highlightedMarkerId, setHighlightedMarkerId] = useState<string | null>(null);
  const [isMapMoved, setIsMapMoved] = useState(false);
  
  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackIndex, setPlaybackIndex] = useState(-1);

  // Offline/Caching State
  const [isOfflineMenuOpen, setIsOfflineMenuOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadStatus, setDownloadStatus] = useState('');

  // Tile Math Helpers
  const lng2tile = (lon: number, zoom: number) => Math.floor((lon + 180) / 360 * Math.pow(2, zoom));
  const lat2tile = (lat: number, zoom: number) => Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom));

  const downloadTiles = async (mode: 'current' | 'antipolo' | 'angono') => {
    if (isDownloading) return;
    
    setIsDownloading(true);
    setDownloadProgress(0);
    setIsOfflineMenuOpen(false);
    
    let bounds: any;
    const zoomLevels = [13, 14, 15]; 

    if (mode === 'current' && mapRef.current) {
      const b = mapRef.current.getBounds();
      bounds = {
        minLat: b.getSouth(),
        maxLat: b.getNorth(),
        minLng: b.getWest(),
        maxLng: b.getEast()
      };
    } else if (mode === 'antipolo') {
      bounds = CITY_BOUNDS.Antipolo;
    } else {
      bounds = CITY_BOUNDS.Angono;
    }

    setDownloadStatus(`Preparing ${mode} map area...`);
    
    const tileUrls: string[] = [];
    zoomLevels.forEach(z => {
      const xStart = lng2tile(bounds.minLng, z);
      const xEnd = lng2tile(bounds.maxLng, z);
      const yStart = lat2tile(bounds.maxLat, z);
      const yEnd = lat2tile(bounds.minLat, z);

      for (let x = xStart; x <= xEnd; x++) {
        for (let y = yStart; y <= yEnd; y++) {
          tileUrls.push(`https://a.tile.openstreetmap.org/${z}/${x}/${y}.png`);
          tileUrls.push(`https://b.tile.openstreetmap.org/${z}/${x}/${y}.png`);
          tileUrls.push(`https://c.tile.openstreetmap.org/${z}/${x}/${y}.png`);
        }
      }
    });

    const uniqueUrls = Array.from(new Set(tileUrls));
    const total = uniqueUrls.length;
    let completed = 0;

    setDownloadStatus(`Downloading ${total} map tiles...`);

    const cache = await caches.open(CACHE_NAME);
    
    const batchSize = 10;
    for (let i = 0; i < uniqueUrls.length; i += batchSize) {
      const batch = uniqueUrls.slice(i, i + batchSize);
      await Promise.all(batch.map(async (url) => {
        try {
          const response = await fetch(url, { mode: 'cors' });
          if (response.ok) {
            await cache.put(url, response);
          }
        } catch (e) {
          console.warn(`Failed to cache tile: ${url}`);
        }
        completed++;
        setDownloadProgress(Math.floor((completed / total) * 100));
      }));
    }

    setDownloadStatus('Map ready for offline use!');
    setTimeout(() => {
      setIsDownloading(false);
      setDownloadProgress(0);
      setDownloadStatus('');
    }, 3000);
  };

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current) return;

    const center = CITY_CENTERS[currentCity];

    mapRef.current = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([center.lat, center.lng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: true
    }).addTo(mapRef.current);

    mapRef.current.on('movestart', () => setIsMapMoved(true));

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync Markers and City Hub
  useEffect(() => {
    if (!mapRef.current) return;

    Object.values(markersRef.current).forEach((marker: any) => marker.remove());
    markersRef.current = {};
    if (cityMarkerRef.current) cityMarkerRef.current.remove();

    const cityLocations = allLocations.filter(l => l.city === currentCity);

    const hub = CITY_CENTERS[currentCity];
    const hubIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div class="flex flex-col items-center" role="img" aria-label="${currentCity} City Center Hub">
          <div class="w-14 h-14 bg-white rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.3)] flex items-center justify-center border-4 border-slate-900 relative">
            <svg class="w-7 h-7 text-slate-900" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <div class="absolute -top-1 -right-1 w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-sm"></div>
          </div>
          <div class="bg-slate-900 text-white text-[10px] font-black px-3 py-1 rounded-full mt-2 whitespace-nowrap shadow-xl border border-white/20">
            ${currentCity.toUpperCase()} HUB
          </div>
        </div>
      `,
      iconSize: [56, 75],
      iconAnchor: [28, 75]
    });

    cityMarkerRef.current = L.marker([hub.lat, hub.lng], { icon: hubIcon, zIndexOffset: -100 })
      .addTo(mapRef.current)
      .on('click', () => {
        mapRef.current.flyTo([hub.lat, hub.lng], 16, { duration: 1.5 });
      });

    cityLocations.forEach((loc, idx) => {
      const isSelected = selectedLocation?.id === loc.id;
      const isActive = activeMarker?.id === loc.id || isSelected;
      const isHighlighted = highlightedMarkerId === loc.id;
      
      const icon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div class="flex flex-col items-center marker-entrance transition-all duration-500 ease-out ${isActive ? 'scale-[1.3] z-[1000]' : 'scale-100'} ${isHighlighted ? 'marker-ping' : ''}" 
               style="animation-delay: ${idx * 75}ms"
               role="button"
               tabindex="0"
               aria-label="Location: ${loc.name}. Category: ${loc.category}. Rating: ${loc.rating} stars.">
            <div class="w-11 h-11 rounded-full shadow-2xl flex items-center justify-center border-4 relative transition-all duration-300 cursor-pointer ${isActive ? 'border-blue-600 bg-white ring-8 ring-blue-500/20 shadow-[0_0_25px_rgba(37,99,235,0.4)]' : 'border-white bg-white hover:bg-blue-50 hover:scale-[1.12] hover:border-blue-100 shadow-md hover:shadow-xl'}">
              ${isActive ? '<div class="marker-selected-ring"></div>' : ''}
              <svg class="w-5 h-5 transition-colors duration-300 ${isActive ? 'text-blue-600' : 'text-slate-500'}" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
              </svg>
            </div>
          </div>
        `,
        iconSize: [44, 55],
        iconAnchor: [22, 50]
      });

      const marker = L.marker([loc.lat, loc.lng], { icon, zIndexOffset: isActive ? 1000 : 0 })
        .addTo(mapRef.current)
        .on('click', (e: any) => {
          L.DomEvent.stopPropagation(e);
          setActiveMarker(loc);
          mapRef.current.flyTo([loc.lat, loc.lng], 16, { duration: 1 });
          setIsMapMoved(false);
        });

      markersRef.current[loc.id] = marker;
    });

    if (!selectedLocation && !isRouting && cityLocations.length > 0) {
      const bounds = L.latLngBounds(cityLocations.map(l => [l.lat, l.lng]));
      bounds.extend([hub.lat, hub.lng]);
      mapRef.current.fitBounds(bounds, { padding: [80, 80], animate: true, duration: 1.5 });
      setIsMapMoved(false);
    }
  }, [allLocations, currentCity, selectedLocation, activeMarker, highlightedMarkerId]);

  useEffect(() => {
    if (!mapRef.current || !userLocation) return;
    
    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
      const userIcon = L.divIcon({
        className: 'user-location-marker',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
        html: `<div role="img" aria-label="Your current location"></div>`
      });
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon, zIndexOffset: 2000 }).addTo(mapRef.current);
    }

    if (userLocation.accuracy) {
      if (userAccuracyCircleRef.current) {
        userAccuracyCircleRef.current.setLatLng([userLocation.lat, userLocation.lng]);
        userAccuracyCircleRef.current.setRadius(userLocation.accuracy);
      } else {
        userAccuracyCircleRef.current = L.circle([userLocation.lat, userLocation.lng], {
          radius: userLocation.accuracy,
          color: '#3b82f6',
          fillColor: '#3b82f6',
          fillOpacity: 0.15,
          weight: 1
        }).addTo(mapRef.current);
      }
    }
  }, [userLocation]);

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setPlaybackIndex(prev => {
          if (prev < steps.length - 1) return prev + 1;
          setIsPlaying(false);
          return prev;
        });
      }, 1200); 
    }
    return () => clearInterval(interval);
  }, [isPlaying, steps.length]);

  useEffect(() => {
    if (!mapRef.current) return;
    routeLayersRef.current.forEach(layer => layer.remove());
    routeLayersRef.current = [];

    if (isRouting && userLocation && selectedLocation && steps.length > 0) {
      const totalSteps = steps.length;
      
      const getPointAt = (t: number): [number, number] => {
        const midLat = (userLocation.lat + selectedLocation.lat) / 2 + (selectedLocation.lng - userLocation.lng) * 0.1;
        const midLng = (userLocation.lng + selectedLocation.lng) / 2 + (userLocation.lat - selectedLocation.lat) * 0.1;
        
        if (t <= 0.5) {
          const localT = t * 2;
          return [
            userLocation.lat + (midLat - userLocation.lat) * localT,
            userLocation.lng + (midLng - userLocation.lng) * localT
          ];
        } else {
          const localT = (t - 0.5) * 2;
          return [
            midLat + (selectedLocation.lat - midLat) * localT,
            midLng + (selectedLocation.lng - midLng) * localT
          ];
        }
      };

      const stepsToDraw = (isPlaying || playbackIndex >= 0) 
        ? steps.slice(0, playbackIndex + 1) 
        : steps;

      stepsToDraw.forEach((step, idx) => {
        const startPoint = getPointAt(idx / totalSteps);
        const endPoint = getPointAt((idx + 1) / totalSteps);
        const segmentPoints = [startPoint, endPoint];
        const style = MODE_STLYES[step.mode] || MODE_STLYES.WALK;

        const glowPolyline = L.polyline(segmentPoints, {
          color: style.color,
          weight: 12,
          opacity: 0.15
        }).addTo(mapRef.current);
        routeLayersRef.current.push(glowPolyline);

        const polyline = L.polyline(segmentPoints, { 
          color: style.color, 
          weight: 6, 
          opacity: 1, 
          dashArray: style.dash || 'none',
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(mapRef.current);
        routeLayersRef.current.push(polyline);

        const transitionIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `
            <div class="flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 shadow-lg marker-entrance" 
                 style="border-color: ${style.color}; color: ${style.color}"
                 role="img" aria-label="Route step: ${step.mode}">
              <div class="w-5 h-5">${style.icon}</div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const marker = L.marker(startPoint, { 
          icon: transitionIcon, 
          zIndexOffset: 1500 
        }).addTo(mapRef.current);
        routeLayersRef.current.push(marker);
      });

      if (!isMapMoved && !isPlaying && playbackIndex === -1) {
        const bounds = L.latLngBounds([[userLocation.lat, userLocation.lng], [selectedLocation.lat, selectedLocation.lng]]);
        mapRef.current.fitBounds(bounds, { padding: [120, 120] });
      }
      
      if (isPlaying && playbackIndex >= 0) {
        const currentPos = getPointAt((playbackIndex + 1) / totalSteps);
        mapRef.current.panTo(currentPos, { animate: true, duration: 1 });
      }
    }
  }, [isRouting, userLocation, selectedLocation, isMapMoved, steps, isPlaying, playbackIndex]);

  useEffect(() => {
    if (!isRouting) {
      setIsPlaying(false);
      setPlaybackIndex(-1);
    }
  }, [isRouting]);

  useEffect(() => {
    if (activeView === AppView.MAP && selectedLocation && mapRef.current) {
      setActiveMarker(selectedLocation);
      mapRef.current.flyTo([selectedLocation.lat, selectedLocation.lng], 16, { duration: 1.5 });
      setIsMapMoved(false);
      
      setHighlightedMarkerId(selectedLocation.id);
      const timer = setTimeout(() => {
        setHighlightedMarkerId(null);
      }, 1500);
      
      return () => clearTimeout(timer);
    }
  }, [activeView, selectedLocation]);

  const togglePlayback = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (playbackIndex === steps.length - 1) {
        setPlaybackIndex(-1);
      }
      setIsPlaying(true);
    }
  };

  const showFullRoute = () => {
    setIsPlaying(false);
    setPlaybackIndex(-1);
    setIsMapMoved(false);
  };

  return (
    <div className="relative w-full h-full bg-slate-100 overflow-hidden" role="main" aria-label={`Interactive map of ${currentCity}`}>
      {isDownloading && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-slate-100 z-[2000] overflow-hidden">
          <div 
            className="h-full bg-blue-600 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(37,99,235,0.5)]" 
            style={{ width: `${downloadProgress}%` }}
            role="progressbar"
            aria-valuenow={downloadProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Map tile download progress"
          />
        </div>
      )}

      <div ref={containerRef} className="absolute inset-0 grayscale-[10%] opacity-95" aria-hidden="true" />

      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-[300px] px-4">
        <div className="bg-white/95 backdrop-blur-lg p-1.5 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-slate-200/50 flex overflow-hidden ring-1 ring-black/5" role="group" aria-label="City Selector">
          <button 
            onClick={() => onCityChange('Antipolo')}
            aria-pressed={currentCity === 'Antipolo'}
            aria-label="View Antipolo map"
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-[2rem] text-[11px] font-black uppercase tracking-widest transition-all duration-500 ${currentCity === 'Antipolo' ? 'bg-blue-600 text-white shadow-xl scale-[1.03]' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
            Antipolo
          </button>
          <button 
            onClick={() => onCityChange('Angono')}
            aria-pressed={currentCity === 'Angono'}
            aria-label="View Angono map"
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-[2rem] text-[11px] font-black uppercase tracking-widest transition-all duration-500 ${currentCity === 'Angono' ? 'bg-blue-600 text-white shadow-xl scale-[1.03]' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            Angono
          </button>
        </div>
      </div>

      {downloadStatus && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[1500] bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl animate-in fade-in slide-in-from-top-4 flex items-center gap-3" role="alert">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-[11px] font-black uppercase tracking-widest">{downloadStatus}</span>
        </div>
      )}

      <div className="absolute top-28 right-4 flex flex-col gap-4 z-[1000]">
        <div className="bg-white p-1.5 rounded-[1.5rem] shadow-2xl border border-slate-200 flex flex-col" role="group" aria-label="Map Zoom Controls">
          <button onClick={() => mapRef.current?.zoomIn()} aria-label="Zoom In" className="p-3.5 text-slate-600 active:scale-90 transition-transform hover:text-blue-600"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg></button>
          <div className="h-px bg-slate-100 mx-2" aria-hidden="true" />
          <button onClick={() => mapRef.current?.zoomOut()} aria-label="Zoom Out" className="p-3.5 text-slate-600 active:scale-90 transition-transform hover:text-blue-600"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M20 12H4"/></svg></button>
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setIsOfflineMenuOpen(!isOfflineMenuOpen)}
            aria-label="Offline map caching options"
            aria-expanded={isOfflineMenuOpen}
            className={`bg-white p-4 rounded-[1.5rem] shadow-2xl border border-slate-200 active:scale-90 transition-all ${isOfflineMenuOpen ? 'text-blue-600 ring-2 ring-blue-500/10' : 'text-slate-600'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
          </button>

          {isOfflineMenuOpen && (
            <div className="absolute right-0 top-16 w-56 bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-2 space-y-1 animate-in slide-in-from-right-4 zoom-in-95 duration-300" role="menu">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 py-2 mt-2" role="presentation">Offline Cache</p>
              <button 
                onClick={() => downloadTiles('current')}
                role="menuitem"
                className="w-full text-left px-4 py-3 rounded-2xl hover:bg-slate-50 transition-colors flex items-center justify-between group"
              >
                <span className="text-xs font-bold text-slate-700">Current View</span>
                <svg className="w-4 h-4 text-slate-300 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
              </button>
              <button 
                onClick={() => downloadTiles('antipolo')}
                role="menuitem"
                className="w-full text-left px-4 py-3 rounded-2xl hover:bg-slate-50 transition-colors flex items-center justify-between group"
              >
                <span className="text-xs font-bold text-slate-700">Antipolo City</span>
                <svg className="w-4 h-4 text-slate-300 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
              </button>
              <button 
                onClick={() => downloadTiles('angono')}
                role="menuitem"
                className="w-full text-left px-4 py-3 rounded-2xl hover:bg-slate-50 transition-colors flex items-center justify-between group"
              >
                <span className="text-xs font-bold text-slate-700">Angono City</span>
                <svg className="w-4 h-4 text-slate-300 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 14l-7 7m0 0l-7-7m7 7V3"/></svg>
              </button>
            </div>
          )}
        </div>

        {isRouting && (
          <div className="flex flex-col gap-3" role="group" aria-label="Route Navigation Controls">
            {!isPlaying && playbackIndex !== -1 && (
              <button 
                onClick={showFullRoute}
                aria-label="Display full route path overview"
                className="flex items-center gap-2 px-5 py-4 rounded-[1.8rem] shadow-2xl border border-slate-200 bg-white text-slate-700 active:scale-95 transition-all animate-in slide-in-from-right-4 duration-300"
              >
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
                <span className="text-[10px] font-black uppercase tracking-[0.15em] whitespace-nowrap pr-1">
                  Full Route
                </span>
              </button>
            )}

            <button 
              onClick={togglePlayback}
              aria-label={isPlaying ? "Pause route journey simulation" : "Start route journey simulation"}
              className={`flex items-center gap-2 px-5 py-4 rounded-[1.8rem] shadow-2xl border border-slate-200 active:scale-95 transition-all ${isPlaying ? 'bg-blue-600 text-white border-blue-500' : 'bg-white text-blue-600'}`}
            >
              {isPlaying ? (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              ) : (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
              )}
              <span className="text-[10px] font-black uppercase tracking-[0.15em] whitespace-nowrap pr-1">
                {isPlaying ? 'Pause' : 'Play Route'}
              </span>
            </button>
          </div>
        )}

        <button 
          onClick={() => userLocation && mapRef.current?.flyTo([userLocation.lat, userLocation.lng], 16, { duration: 1.5 })}
          aria-label="Center map on my location"
          className={`bg-white p-4 rounded-[1.5rem] shadow-2xl border border-slate-200 active:scale-90 transition-all ${userLocation ? 'text-blue-600 ring-2 ring-blue-500/10' : 'text-slate-300'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
        </button>
      </div>

      {(isPlaying || (playbackIndex >= 0 && isRouting)) && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[1001] bg-white/95 backdrop-blur-md px-5 py-3 rounded-[2rem] border border-blue-100 shadow-2xl animate-in fade-in slide-in-from-top-4 flex items-center gap-3 ring-1 ring-blue-500/10"
             role="status" aria-live="polite">
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse shadow-[0_0_8px_rgba(37,99,235,0.6)]" aria-hidden="true"></div>
          <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
            {playbackIndex === steps.length - 1 ? 'Destination Reached' : `Step ${playbackIndex + 1}: ${steps[playbackIndex]?.instruction || 'Initializing...'}`}
            <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-lg text-[9px] font-black">{playbackIndex + 1} / {steps.length}</span>
          </p>
        </div>
      )}

      {activeMarker && !isRouting && (
        <div className="absolute bottom-6 left-4 right-4 z-[1000] sheet-entrance" role="dialog" aria-labelledby="location-details-title">
          <div className="bg-white rounded-[2.5rem] shadow-[0_30px_70px_-15px_rgba(0,0,0,0.35)] border border-slate-200/50 overflow-hidden ring-1 ring-black/5">
            <div className="p-5 flex gap-5">
              <div className="w-24 h-24 rounded-[1.8rem] overflow-hidden bg-slate-100 flex-shrink-0 shadow-inner border border-slate-100">
                <img src={activeMarker.imageUrls[0]} alt="" className="w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div>
                  <div className="flex justify-between items-start">
                    <h4 id="location-details-title" className="font-black text-slate-900 truncate tracking-tight text-lg leading-tight">{activeMarker.name}</h4>
                    <button onClick={() => setActiveMarker(null)} aria-label="Close location info sheet" className="text-slate-300 hover:text-slate-500 p-1 -mt-1 -mr-1 transition-colors"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"/></svg></button>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] text-blue-600 font-black uppercase tracking-[0.2em] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">{activeMarker.category}</span>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                      <span className="text-[10px] font-black">{activeMarker.rating}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button onClick={() => onViewDetails(activeMarker)} className="flex-1 bg-slate-50 text-slate-700 text-xs font-black py-3.5 rounded-2xl border border-slate-200 hover:bg-white transition-all shadow-sm">Details</button>
                  <button onClick={() => onLocationSelect(activeMarker)} className="flex-1 bg-blue-600 text-white text-xs font-black py-3.5 rounded-2xl shadow-xl shadow-blue-200 active:scale-95 transition-all hover:bg-blue-700">Get Directions</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPlaceholder;