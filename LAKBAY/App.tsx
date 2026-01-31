
import React, { useState, useEffect } from 'react';
import { AppView, Location, LocationCategory, RouteStep, User, UserRole } from './types';
import { LOCATIONS } from './data/locations';
import { getAIRecommendations } from './services/geminiService';
import MapPlaceholder from './components/MapPlaceholder';
import NavigationCard from './components/NavigationCard';
import AIPlanner from './components/AIPlanner';
import LocationDetails from './components/LocationDetails';
import LandingPage from './components/LandingPage';
import AuthOverlay from './components/AuthOverlay';
import AdminDashboard from './components/AdminDashboard';

const App: React.FC = () => {
  // Session Persistence
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('lakbay_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [activeView, setActiveView] = useState<AppView>(() => {
    return localStorage.getItem('lakbay_user') ? AppView.EXPLORE : AppView.LANDING;
  });

  const [selectedCity, setSelectedCity] = useState<'Antipolo' | 'Angono'>('Antipolo');
  const [filter, setFilter] = useState<LocationCategory | 'All'>('All');
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [detailLocation, setDetailLocation] = useState<Location | null>(null);
  const [showNav, setShowNav] = useState(false);
  const [mood, setMood] = useState('');
  const [aiRec, setAiRec] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [userLoc, setUserLoc] = useState<{lat: number, lng: number, accuracy?: number} | null>(null);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    let watchId: number;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setUserLoc({ 
            lat: pos.coords.latitude, 
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy 
          });
        },
        (err) => {
          console.warn("Geolocation error:", err.message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('lakbay_user', JSON.stringify(u));
    setIsAuthOpen(false);
    setActiveView(AppView.EXPLORE);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('lakbay_user');
    setActiveView(AppView.LANDING);
  };

  const handleContinueAsGuest = () => {
    const guest: User = {
      id: 'guest',
      name: 'Guest Traveler',
      email: '',
      role: UserRole.GUEST
    };
    setUser(guest);
    setIsAuthOpen(false);
    setActiveView(AppView.EXPLORE);
  };

  const handleGetRecs = async () => {
    if (!mood) return;
    setLoadingAI(true);
    const result = await getAIRecommendations(mood, selectedCity);
    setAiRec(result || "No recommendations found.");
    setLoadingAI(false);
  };

  const filteredLocations = LOCATIONS.filter(loc => 
    loc.city === selectedCity && 
    (filter === 'All' || loc.category === filter)
  );

  const mockSteps: RouteStep[] = selectedCity === 'Antipolo' 
    ? [
        { instruction: 'Walk toward the main road', distance: '450m', mode: 'WALK' },
        { instruction: 'Board a local jeepney bound for Antipolo Simbahan', distance: '2.4km', mode: 'JEEP' },
        { instruction: 'Alight at the Cathedral area', distance: '100m', mode: 'WALK' },
        { instruction: 'Short tricycle ride to destination', distance: '1.2km', mode: 'TRICYCLE' },
      ]
    : [
        { instruction: 'Walk to the Angono Municipal Hall', distance: '300m', mode: 'WALK' },
        { instruction: 'Take a tricycle to the Art District', distance: '1.5km', mode: 'TRICYCLE' },
        { instruction: 'Walk through the art gallery street', distance: '200m', mode: 'WALK' },
        { instruction: 'Final walk to the destination', distance: '50m', mode: 'WALK' },
      ];

  const handleSelectLocation = (loc: Location) => {
    setSelectedLocation(loc);
    setActiveView(AppView.MAP);
    setShowNav(true);
  };

  const handleViewDetails = (loc: Location) => {
    setDetailLocation(loc);
    setActiveView(AppView.DETAILS);
  };

  const handleCloseNav = () => {
    setShowNav(false);
    setSelectedLocation(null);
  };

  // Conditional Root Render
  if (activeView === AppView.LANDING) {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden border-x border-slate-200">
        <LandingPage onStart={() => setIsAuthOpen(true)} />
        {isAuthOpen && (
          <AuthOverlay 
            onLogin={handleLogin} 
            onContinueAsGuest={handleContinueAsGuest} 
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden border-x border-slate-200">
      
      {/* Header */}
      {activeView !== AppView.DETAILS && activeView !== AppView.ADMIN && (
        <header className="p-4 bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-200">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">Lakbay Rizal</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{user?.role === UserRole.ADMIN ? 'Admin Mode' : 'Explore Mode'}</p>
            </div>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-full">
            <button 
              onClick={() => setSelectedCity('Antipolo')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${selectedCity === 'Antipolo' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
            >Antipolo</button>
            <button 
              onClick={() => setSelectedCity('Angono')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${selectedCity === 'Angono' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
            >Angono</button>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {/* Explore View */}
        <div className={`absolute inset-0 transition-transform duration-300 ease-in-out ${activeView === AppView.EXPLORE ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="h-full overflow-y-auto p-4 space-y-6 bg-slate-50 pb-24">
            
            {/* User Info Bar */}
            <div className="flex items-center justify-between bg-white px-5 py-3 rounded-[2rem] border border-slate-100 shadow-sm mb-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 overflow-hidden">
                  <img src={user?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'Guest'}`} alt="" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Signed in as</p>
                  <p className="text-xs font-black text-slate-800 truncate">{user?.name}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="text-[10px] font-black text-red-500 uppercase tracking-widest bg-red-50 px-3 py-1.5 rounded-xl">Logout</button>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Discover Categories</h3>
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {['All', ...Object.values(LocationCategory)].map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setFilter(cat as any)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                      filter === cat ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick AI Rec */}
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-5 text-white shadow-xl">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-white/20 p-1 rounded-lg">✨</span>
                <h3 className="font-bold text-sm">AI Recommendation</h3>
              </div>
              <p className="text-xs text-blue-100 mb-4 leading-relaxed">Tell us your mood for instant local suggestions.</p>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="e.g. 'Cozy art vibes'"
                  className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 ring-white/30 placeholder:text-blue-200"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                />
                <button 
                  onClick={handleGetRecs}
                  disabled={loadingAI}
                  className="bg-white text-blue-600 p-2 rounded-xl shadow-lg hover:bg-blue-50 transition-colors disabled:opacity-50"
                >
                  {loadingAI ? (
                    <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent animate-spin rounded-full"></div>
                  ) : (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                  )}
                </button>
              </div>
              {aiRec && (
                <div className="mt-4 bg-white/10 p-4 rounded-2xl text-xs leading-relaxed border border-white/10 whitespace-pre-line animate-in fade-in slide-in-from-top-2">
                  {aiRec}
                </div>
              )}
            </div>

            {/* Location List */}
            <div className="space-y-4">
              <h2 className="font-extrabold text-slate-800 flex items-center gap-2">
                Results in {selectedCity}
                <span className="bg-blue-100 text-blue-600 text-[10px] px-2 py-0.5 rounded-full">{filteredLocations.length}</span>
              </h2>
              {filteredLocations.map(loc => (
                <div 
                  key={loc.id} 
                  onClick={() => handleViewDetails(loc)}
                  className="group bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex gap-4 cursor-pointer hover:border-blue-200 transition-all hover:shadow-md active:scale-[0.98]"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 relative border border-slate-50">
                    <img src={loc.imageUrls[0]} alt={loc.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="flex-1 min-w-0 py-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-slate-800 text-sm truncate">{loc.name}</h4>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{loc.category}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-normal">{loc.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Map View */}
        <div className={`absolute inset-0 transition-transform duration-300 ease-in-out ${activeView === AppView.MAP ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="h-full relative">
            <MapPlaceholder 
              selectedLocation={selectedLocation} 
              userLocation={userLoc} 
              allLocations={LOCATIONS}
              currentCity={selectedCity}
              onLocationSelect={handleSelectLocation}
              onViewDetails={handleViewDetails}
              steps={mockSteps}
              isRouting={showNav}
              activeView={activeView}
              onCityChange={(city) => setSelectedCity(city)}
            />
            {showNav && selectedLocation && (
              <NavigationCard 
                steps={mockSteps} 
                onClose={handleCloseNav} 
                destinationName={selectedLocation.name} 
              />
            )}
          </div>
        </div>

        {/* Details View */}
        <div className={`absolute inset-0 transition-transform duration-300 ease-in-out z-50 ${activeView === AppView.DETAILS ? 'translate-x-0' : 'translate-x-full'}`}>
          {detailLocation && (
            <LocationDetails 
              location={detailLocation} 
              onClose={() => setActiveView(AppView.EXPLORE)} 
              onViewOnMap={(loc) => {
                setSelectedLocation(loc);
                setActiveView(AppView.MAP);
                setShowNav(false);
              }}
              onSetDestination={(loc) => {
                handleSelectLocation(loc);
              }}
              onAddDirections={(loc) => {
                setSelectedLocation(loc);
                setShowNav(true);
              }}
            />
          )}
        </div>

        {/* Admin Dashboard View */}
        <div className={`absolute inset-0 transition-transform duration-300 ease-in-out z-50 ${activeView === AppView.ADMIN ? 'translate-x-0' : 'translate-y-full'}`}>
          <AdminDashboard onClose={() => setActiveView(AppView.EXPLORE)} />
        </div>
      </main>

      {/* Persistent AI Planner Popup */}
      <AIPlanner 
        isOpen={isPlannerOpen} 
        onClose={() => setIsPlannerOpen(false)} 
      />

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center sticky bottom-0 z-50">
        <NavButton 
          active={activeView === AppView.EXPLORE || activeView === AppView.DETAILS} 
          onClick={() => {
            setActiveView(AppView.EXPLORE);
            setIsPlannerOpen(false);
          }} 
          label="Explore" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>} 
        />
        <NavButton 
          active={activeView === AppView.MAP} 
          onClick={() => {
            setActiveView(AppView.MAP);
            setIsPlannerOpen(false);
          }} 
          label="Map" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/></svg>} 
        />
        <NavButton 
          active={isPlannerOpen} 
          onClick={() => setIsPlannerOpen(!isPlannerOpen)} 
          label="Planner" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>} 
        />
        {user?.role === UserRole.ADMIN ? (
          <NavButton 
            active={activeView === AppView.ADMIN} 
            onClick={() => setActiveView(AppView.ADMIN)} 
            label="Admin" 
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>} 
          />
        ) : (
          <NavButton 
            active={false} 
            onClick={() => alert("Profile feature coming soon!")} 
            label="Profile" 
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>} 
          />
        )}
      </nav>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-blue-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
  >
    {icon}
    <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
  </button>
);

export default App;
