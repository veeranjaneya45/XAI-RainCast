'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Search, Loader2, MapPin, Globe } from 'lucide-react';

interface MapProps {
  onLocationSelect: (lat: number, lng: number) => void;
  selectedCoords: { lat: number; lng: number } | null;
}

// Indian Languages Registry
const INDIAN_LANGUAGES = [
  { code: 'hi', name: 'Hindi (हिंदी)', example: 'नई दिल्ली / मुंबई' },
  { code: 'ta', name: 'Tamil (தமிழ்)', example: 'சென்னை / மதுரை' },
  { code: 'te', name: 'Telugu (తెలుగు)', example: 'హైదరాబాద్ / విజయవాడ' },
  { code: 'bn', name: 'Bengali (বাংলা)', example: 'কলকাতা / শিলিগুড়ি' },
  { code: 'mr', name: 'Marathi (मराठी)', example: 'पुणे / नागपूर' },
  { code: 'gu', name: 'Gujarati (ગુજરાતી)', example: 'અમદાવાદ / સુરત' },
  { code: 'kn', name: 'Kannada (ಕನ್ನಡ)', example: 'బెంగళూరు / ಮೈಸೂರು' },
  { code: 'ml', name: 'Malayalam (മലയാളം)', example: 'കൊച്ചി / തിരുവനന്തപുരം' },
  { code: 'pa', name: 'Punjabi (ਪੰਜਾਬੀ)', example: 'ਅੰਮ੍ਰਿਤਸਰ / ਲੁਧਿਆਣਾ' },
  { code: 'or', name: 'Odia (ଓଡ଼ିଆ)', example: 'ଭୁବନେଶ୍ୱର / କଟକ' },
  { code: 'as', name: 'Assamese (অসমীয়া)', example: 'গুৱাহাটী / ডিব্ৰুগড়' },
  { code: 'ur', name: 'Urdu (اردو)', example: 'لکھنؤ / حیدرآباد' },
  { code: 'en', name: 'English (India)', example: 'Delhi / Mumbai' },
];

export default function Map({ onLocationSelect, selectedCoords }: MapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [mode, setMode] = useState<'GLOBAL' | 'INDIA'>('INDIA');
  const [selectedLang, setSelectedLang] = useState('hi');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Custom Azure Map Marker Pin
    const mapPinIcon = L.divIcon({
      className: 'custom-light-map-marker',
      html: `
        <div style="
          width: 24px; 
          height: 24px; 
          background: #0284c7; 
          border: 3px solid #ffffff; 
          border-radius: 50%; 
          box-shadow: 0 0 12px rgba(2, 132, 199, 0.6), 0 4px 10px rgba(0,0,0,0.3);
          animation: pulse 1.5s infinite;
        "></div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    // Initialize Map centered over India by default
    const map = L.map(containerRef.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      zoomControl: false,
      minZoom: 2,
      maxBounds: [[-90, -180], [90, 180]]
    });

    // Light Theme Map Tiles (CartoDB Positron)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    // Zoom Controls at Top Right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Initial Marker
    if (selectedCoords) {
      markerRef.current = L.marker([selectedCoords.lat, selectedCoords.lng], { icon: mapPinIcon }).addTo(map);
    }

    // Map Click Handler
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      const formattedLat = Number(lat.toFixed(2));
      const formattedLng = Number(lng.toFixed(2));

      if (markerRef.current) {
        markerRef.current.setLatLng([formattedLat, formattedLng]);
      } else {
        markerRef.current = L.marker([formattedLat, formattedLng], { icon: mapPinIcon }).addTo(map);
      }

      onLocationSelect(formattedLat, formattedLng);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [onLocationSelect, selectedCoords]);

  // Handle India vs Global Mode Switch
  const handleModeSwitch = (newMode: 'GLOBAL' | 'INDIA') => {
    setMode(newMode);
    if (mapRef.current) {
      if (newMode === 'INDIA') {
        mapRef.current.flyTo([20.5937, 78.9629], 5, { duration: 1.5 });
      } else {
        mapRef.current.flyTo([20.0, 0.0], 2, { duration: 1.5 });
      }
    }
  };

  // Multilingual Search Handler
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);

    try {
      // Append countrycodes=in for India Mode to prioritize Indian locations
      const queryParam = mode === 'INDIA' ? `${searchQuery}, India` : searchQuery;
      const langParam = mode === 'INDIA' ? `&accept-language=${selectedLang}` : '';
      const countryCodeParam = mode === 'INDIA' ? '&countrycodes=in' : '';

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryParam)}${countryCodeParam}${langParam}`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const topResult = data[0];
        const lat = Number(parseFloat(topResult.lat).toFixed(2));
        const lng = Number(parseFloat(topResult.lon).toFixed(2));

        if (mapRef.current) {
          mapRef.current.flyTo([lat, lng], 10, { duration: 1.5 });

          const mapPinIcon = L.divIcon({
            className: 'custom-light-map-marker',
            html: `
              <div style="
                width: 24px; 
                height: 24px; 
                background: #0284c7; 
                border: 3px solid #ffffff; 
                border-radius: 50%; 
                box-shadow: 0 0 12px rgba(2, 132, 199, 0.6), 0 4px 10px rgba(0,0,0,0.3);
                animation: pulse 1.5s infinite;
              "></div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          });

          if (markerRef.current) {
            markerRef.current.setLatLng([lat, lng]);
          } else {
            markerRef.current = L.marker([lat, lng], { icon: mapPinIcon }).addTo(mapRef.current);
          }
        }

        onLocationSelect(lat, lng);
      } else {
        setSearchError('Location not found. Try entering district/state name.');
      }
    } catch {
      setSearchError('Geocoding service error. Try clicking directly on the map.');
    } finally {
      setIsSearching(false);
    }
  };

  const currentLangObj = INDIAN_LANGUAGES.find((l) => l.code === selectedLang);

  return (
    <div className="relative w-full h-[85vh] rounded-3xl overflow-hidden border-2 border-slate-200 shadow-2xl">
      
      {/* Top Floating Control Bar */}
      <div className="absolute top-4 left-4 right-16 z-20 flex flex-col sm:flex-row gap-2 max-w-2xl">
        
        {/* Mode Selector (India / Global) */}
        <div className="flex items-center bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-xl border border-slate-300 shrink-0">
          <button
            type="button"
            onClick={() => handleModeSwitch('INDIA')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'INDIA' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" /> 🇮🇳 INDIA
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('GLOBAL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'GLOBAL' ? 'bg-sky-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-3.5 h-3.5" /> 🌐 GLOBAL
          </button>
        </div>

        {/* Indian Language Dropdown (Shown when Mode === INDIA) */}
        {mode === 'INDIA' && (
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="bg-white/95 backdrop-blur-md px-3 py-2 rounded-2xl text-xs font-bold text-slate-800 border border-slate-300 shadow-xl focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer shrink-0"
          >
            {INDIAN_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        )}

        {/* Search Input Bar */}
        <form onSubmit={handleSearch} className="relative flex-1 flex items-center">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              mode === 'INDIA'
                ? `e.g. ${currentLangObj?.example || 'नई दिल्ली / Chennai'}`
                : 'Search any global city or coordinates...'
            }
            className="w-full pl-10 pr-24 py-2.5 bg-white/95 backdrop-blur-md rounded-2xl text-slate-800 text-xs font-medium shadow-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 placeholder:text-slate-400"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />

          <button
            type="submit"
            disabled={isSearching}
            className={`absolute right-1 px-3 py-1.5 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1 disabled:opacity-50 ${
              mode === 'INDIA' ? 'bg-orange-600 hover:bg-orange-700' : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Search'}
          </button>
        </form>
      </div>

      {searchError && (
        <div className="absolute top-20 left-4 z-20 text-xs font-semibold bg-red-500/90 text-white px-3 py-1.5 rounded-lg shadow-md border border-red-400/30">
          {searchError}
        </div>
      )}

      {/* Map Canvas */}
      <div ref={containerRef} className="w-full h-full z-0 bg-slate-100" />

      {/* Helper Banner */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-slate-900/90 text-white backdrop-blur-md px-5 py-2 rounded-full text-xs font-medium shadow-xl border border-slate-700 flex items-center gap-2 pointer-events-none font-mono">
        <span className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-ping" />
        {mode === 'INDIA'
          ? `🇮🇳 Indian Subcontinent Engine (${currentLangObj?.name})`
          : '🌐 Global Rainfall Prediction Mode'}
      </div>
    </div>
  );
}